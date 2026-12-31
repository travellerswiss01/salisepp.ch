// Connect OAuth for one existing artist account. Only the account ID is retained.
// No API token, refresh token or authorisation code is persisted or sent to the studio.
const linkTable='CREATE TABLE IF NOT EXISTS chantal_stripe_artist (id INTEGER PRIMARY KEY CHECK(id=1), account TEXT NOT NULL, client TEXT NOT NULL, linked INTEGER NOT NULL, revoked INTEGER NOT NULL DEFAULT 0)';
const flowTable='CREATE TABLE IF NOT EXISTS chantal_stripe_flow (nonce TEXT PRIMARY KEY, proof TEXT NOT NULL, session TEXT NOT NULL UNIQUE, expires INTEGER NOT NULL)';
const profileTable='CREATE TABLE IF NOT EXISTS chantal_stripe_legal (id INTEGER PRIMARY KEY CHECK(id=1), legal TEXT NOT NULL, terms TEXT NOT NULL)';
const flowCookie='__Secure-chantal_return';
const connectPath='/api/chantal/callback';
const hex=b=>Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('');
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const hash=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
const accountId=id=>/^acct_[a-zA-Z0-9]+$/.test(id||'');
const proofCookie=(token='')=>flowCookie+'='+token+'; Path='+connectPath+'; Secure; HttpOnly; SameSite=Lax; Max-Age='+(token?600:0);
export const configured=e=>/^ca_[a-zA-Z0-9]{10,}$/.test(e.CHANTAL_CONNECT_CLIENT_ID||'')&&
 /^rk_live_[a-zA-Z0-9]{12,}$/.test(e.CHANTAL_CONNECT_RK||'')&&
 /^whsec_[a-zA-Z0-9]{12,}$/.test(e.CHANTAL_CONNECT_WEBHOOK_SECRET||'');

export async function resolveAccount(db,env){
 // If Connect is being set up, never fall back to a different merchant.
 if(!(env.CHANTAL_CONNECT_CLIENT_ID||env.CHANTAL_CONNECT_RK||env.CHANTAL_CONNECT_WEBHOOK_SECRET))return env;
 const e={...env,connectMode:true,CHANTAL_STRIPE_RK:'',CHANTAL_STRIPE_ACCOUNT_ID:'',CHANTAL_STRIPE_WEBHOOK_SECRET:''};
 if(!configured(env))return e;
 await db.prepare(linkTable).run();
 const row=await db.prepare('SELECT * FROM chantal_stripe_artist WHERE id=1').first();
 if(row&&accountId(row.account)&&row.client===env.CHANTAL_CONNECT_CLIENT_ID&&(!env.CHANTAL_STRIPE_ACCOUNT_ID||env.CHANTAL_STRIPE_ACCOUNT_ID===row.account)){
  e.CHANTAL_STRIPE_RK=env.CHANTAL_CONNECT_RK;
  e.CHANTAL_STRIPE_ACCOUNT_ID=row.account;
  e.CHANTAL_STRIPE_WEBHOOK_SECRET=env.CHANTAL_CONNECT_WEBHOOK_SECRET;
  e.revoked=!!row.revoked
 }
 if(!env.CHANTAL_SELLER&&!env.CHANTAL_TERMS_URL){
  await db.prepare(profileTable).run();
  const profile=await db.prepare('SELECT legal,terms FROM chantal_stripe_legal WHERE id=1').first();
  if(profile){e.CHANTAL_SELLER=profile.legal;e.CHANTAL_TERMS_URL=profile.terms;e.profile=profile}
 }
 return e
}
export async function setProfile(db,legal,terms){
 await db.prepare(profileTable).run();
 await db.batch([
  db.prepare('INSERT INTO chantal_stripe_legal VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET legal=excluded.legal,terms=excluded.terms').bind(legal,terms),
  db.prepare('UPDATE chantal_v1_offers SET version=version+1,updated=? WHERE id=1').bind(Date.now())
 ])
}
export async function beginConnect(db,env,session,origin,reply){
 if(!configured(env))return reply({error:'setup'},503);
 const state=random(),proof=random();
 await db.prepare(flowTable).run();
 await db.batch([
  db.prepare('DELETE FROM chantal_stripe_flow WHERE expires<=? OR session=?').bind(Date.now(),session),
  db.prepare('INSERT INTO chantal_stripe_flow VALUES(?,?,?,?)').bind(await hash(state),await hash(proof),session,Date.now()+600000)
 ]);
 const params=new URLSearchParams({response_type:'code',client_id:env.CHANTAL_CONNECT_CLIENT_ID,
  scope:'read_write',redirect_uri:origin+connectPath,state,'stripe_user[country]':'CH'});
 const response=reply({url:'https://connect.stripe.com/oauth/authorize?'+params});
 response.headers.set('set-cookie',proofCookie(proof));
 return response
}
async function exchange(env,code){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000);
 try{
  // One attempt only. Replaying a code can revoke a successful connection.
  const r=await fetch('https://connect.stripe.com/oauth/token',{method:'POST',redirect:'error',signal:controller.signal,
   headers:{'Content-Type':'application/x-www-form-urlencoded'},
   body:new URLSearchParams({grant_type:'authorization_code',code,client_secret:env.CHANTAL_CONNECT_RK})});
  if(!r.ok)return '';
  const token=await r.json();
  return token.livemode===true&&token.scope==='read_write'&&accountId(token.stripe_user_id)?token.stripe_user_id:''
 }finally{clearTimeout(timer)}
}
export async function finishConnect(req,db,env,grant){
 const url=new URL(req.url),q=url.searchParams;
 const back=status=>new Response(null,{status:303,headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer',
  'X-Robots-Tag':'noindex, nofollow','Set-Cookie':proofCookie(),Location:url.origin+'/chantal/atelier/?stripe='+status}});
 try{
  const proof=(req.headers.get('Cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(flowCookie+'='))?.slice(flowCookie.length+1);
  const state=q.get('state');
  if(!configured(env)||q.getAll('state').length!==1||![proof,state].every(v=>/^[a-f0-9]{64}$/.test(v||'')))return back('expired');
  // The main studio cookie stays Strict. Only the short-lived callback cookie is Lax.
  await db.prepare(flowTable).run();
  const nonce=await hash(state),digest=await hash(proof);
  const flow=await db.prepare('SELECT session FROM chantal_stripe_flow WHERE nonce=? AND proof=?').bind(nonce,digest).first();
  if(!flow)return back('expired');
  const valid=' AND EXISTS (SELECT 1 FROM chantal_v1_sessions WHERE digest=? AND expires>? AND grantHash=?)';
  const consumed=await db.prepare('DELETE FROM chantal_stripe_flow WHERE nonce=? AND proof=? AND session=? AND expires>?'+valid)
   .bind(nonce,digest,flow.session,Date.now(),flow.session,Date.now(),grant).run();
  if(consumed.meta.changes!==1)return back('expired');
  if(q.has('error'))return back(q.get('error')==='access_denied'?'cancelled':'failed');
  const code=q.get('code');
  if(q.getAll('code').length!==1||!code||code.length>1024||/[\s\x00-\x1f]/.test(code))return back('failed');
  const account=await exchange(env,code);
  if(!account)return back('failed');
  if(env.CHANTAL_STRIPE_ACCOUNT_ID&&env.CHANTAL_STRIPE_ACCOUNT_ID!==account)return back('different');
  await db.prepare(linkTable).run();
  // First link pins the recipient. Reauthorisation cannot move existing sales.
  const result=await db.prepare('INSERT INTO chantal_stripe_artist(id,account,client,linked,revoked) SELECT 1,?,?,?,0 WHERE 1'+valid+
    ' ON CONFLICT(id) DO UPDATE SET linked=excluded.linked,revoked=0 WHERE account=excluded.account AND client=excluded.client')
    .bind(account,env.CHANTAL_CONNECT_CLIENT_ID,Date.now(),flow.session,Date.now(),grant).run();
  return back(result.meta.changes===1?'connected':'different')
 }catch{return back('failed')}
}
