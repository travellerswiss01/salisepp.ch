// Cloudflare Pages Function. This digest identifies a randomly generated, private access card.
// Only the card holder may publish. Contact or referral codes are never login credentials.
const cardDigest='07c3d890e641b5895a8354635360174a1b20c7c7bd2b86823ab2e36fe859a4de';
const ids=['live','replay','vip'], ttl=14*24*60*60;
const cookie='__Secure-chantal_atelier';
function reply(value,status=200,session) {
 const h={'content-type':'application/json; charset=utf-8','cache-control':'private, no-store, max-age=0','x-content-type-options':'nosniff','x-robots-tag':'noindex, nofollow'};
 if(session!==undefined) h['set-cookie']=cookie+'='+session+'; Path=/api/chantal/; Secure; HttpOnly; SameSite=Strict; Max-Age='+(session?ttl:0);
 return new Response(JSON.stringify(value),{status,headers:h});
}
const hex=b=>Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('');
const hash=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
const empty=()=>Object.fromEntries(ids.map(k=>[k,{price:'',url:'',active:false}]));
const setup='CREATE TABLE IF NOT EXISTS chantal_v1_offers (id INTEGER PRIMARY KEY CHECK(id=1), version INTEGER NOT NULL, data TEXT NOT NULL, updated INTEGER NOT NULL)';
const authTable='CREATE TABLE IF NOT EXISTS chantal_v1_sessions (digest TEXT PRIMARY KEY, expires INTEGER NOT NULL, grantHash TEXT NOT NULL)';
async function offers(db){
 const row=await db.prepare("SELECT version,data FROM chantal_v1_offers WHERE id=1").first();
 return row?{version:row.version,offers:JSON.parse(row.data)}:{version:0,offers:empty()}
}
async function auth(req,db,grant){
 const raw=(req.headers.get('Cookie')||'').split(';').map(x=>x.trim()).find(s=>s.startsWith(cookie+'='))?.slice(cookie.length+1);
 if(!raw||!/^[a-f0-9]{64}$/.test(raw))return '';
 const digest=await hash(raw);
 await db.prepare(authTable).run();
 return (await db.prepare('SELECT digest FROM chantal_v1_sessions WHERE digest=? AND expires>? AND grantHash=?').bind(digest,Date.now(),grant).first())?digest:''
}
  const money = raw => {
    const s = String(raw ?? '').trim().replace(',', '.');
    if (!/^\d{1,7}(?:\.\d{1,2})?$/.test(s) || Number(s) <= 0) return '';
    return Number(s).toFixed(2);
  };
  function shop(raw) {
    const str = String(raw || '').trim();
    if (!/^https:\/\//i.test(str) || /[\s\\]/.test(str) || str.length > 2048) return '';
    try {
      const u = new URL(str);
      const names = u.hostname.split('.');
      if (u.protocol !== 'https:' || u.port || u.username || u.password ||
          names.length < 2 || u.hostname.length > 253 ||
          !names.every(n => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(n)) ||
          !/^(?:[a-z]{2,63}|xn--[a-z0-9-]{2,59})$/i.test(names.at(-1)) ||
          /(^|\.)(?:localhost|local|internal|invalid|lan|home|test|example|onion|example\.com|example\.org|example\.net|localdomain|nip\.io|sslip\.io)$/i.test(u.hostname)) return '';
      const dest = decodeURIComponent(u.pathname + u.search + u.hash);
      if (/(?:^|[\/?&#;])(?:access[_-]?token|token|key|secret|password|passwd|api[_-]?key|session(?:[_-]?id)?|auth(?:orization)?|bearer|client[_-]?secret|signature|sig|jwt|x-amz-[\w-]+|x-goog-[\w-]+|refresh[_-]?token|private[_-]?key|ticket[_-]?token|passcode|auth[_-]?token)(?:=|\/|$)/i.test(dest) ||
          /(?:sk|rk)_(?:live|test)_|_secret_|eyJ[\w-]{12,}\.[\w-]+\.|[\r\n]/i.test(dest)) return '';
      return u.href;
    } catch { return ''; }
  }
function validated(payload){
 if(!payload||!Number.isSafeInteger(payload.version)||payload.version<0||!payload.offers)return;
 const out=empty();
 for(const k of ids){
  const v=payload.offers[k];
  if(!v||typeof v.active!=='boolean'||typeof v.price!=='string'||typeof v.url!=='string')return;
  const price=money(v.price),url=shop(v.url);
  if((v.active&&(!price||!url))||(v.price&&!price)||(v.url&&!url))return;
  out[k]={price,url,active:v.active}
 }
 return out
}
export async function onRequest({request:req,params,env}){
 try{
  const path=params.action, url=new URL(req.url);
  const grant=env.CHANTAL_CARD_SHA256||cardDigest;
  const db=env.CHANTAL_DB||env.HOUSE_SHORT_DB||env.GENUSSCLUB_DB;
  const get=req.method==='GET';
  if(!db)return reply({error:'storage'},503);
  if(get&&path==='offers'){
   await db.prepare(setup).run();
   const r=await offers(db);
   const visible={};
   for(const k of ids){const v=r.offers[k];if(v?.active&&money(v.price)&&shop(v.url))visible[k]={url:v.url,price:v.price}}
   return reply({version:r.version,offers:visible})
  }
  if(!['session','login','save','logout'].includes(path))return reply({error:'missing'},404);
  if(!['salisepp.ch','www.salisepp.ch'].includes(url.hostname)||url.protocol!=='https:')return reply({error:'domain'},403);
  if(get?path!=='session':req.method!=='POST'||path==='session')return reply({error:'method'},405);
  let input;
  if(!get){
   if(req.headers.get('origin')!==url.origin||req.headers.get('content-type')?.split(';')[0]!=='application/json'||req.headers.get('x-atelier')!=='1')return reply({error:'origin'},403);
   if(Number(req.headers.get('content-length'))>15000)return reply({error:'body'},413);
   const raw=await req.text();if(raw.length>15000)return reply({error:'body'},413);
   try{input=JSON.parse(raw)}catch{return reply({error:'json'},400)}
  }
  if(path==='login'){
   const token=String(input?.key||'').toUpperCase().replace(/[-\s]/g,'');
   if(!/^[A-Z2-7]{32}$/.test(token)||await hash(token)!==grant)return reply({error:'denied'},401);
   const value=hex(crypto.getRandomValues(new Uint8Array(32)));
   await db.prepare(authTable).run();
   await db.prepare(setup).run();
   await db.batch([db.prepare('DELETE FROM chantal_v1_sessions WHERE expires<=? OR grantHash<>?').bind(Date.now(),grant),
    db.prepare('INSERT INTO chantal_v1_sessions (digest,expires,grantHash) VALUES (?,?,?)').bind(await hash(value),Date.now()+1000*ttl,grant)]);
   return reply(await offers(db),200,value)
  }
  const session=await auth(req,db,grant);
  if(path==='logout'){
   if(session)await db.prepare('DELETE FROM chantal_v1_sessions WHERE digest=?').bind(session).run();
   return reply({ok:true},200,'')
  }
  if(!session)return reply({error:'denied'},401);
  if(get)return reply(await offers(db));
  const values=validated(input);if(!values)return reply({error:'fields'},422);
  const q=input.version===0?
    db.prepare('INSERT OR IGNORE INTO chantal_v1_offers(id,version,data,updated) VALUES(1,1,?,?)').bind(JSON.stringify(values),Date.now()):
    db.prepare('UPDATE chantal_v1_offers SET version=version+1,data=?,updated=? WHERE id=1 AND version=?').bind(JSON.stringify(values),Date.now(),input.version);
  const result=await q.run();
  if(result.meta?.changes!==1)return reply({error:'conflict'},409);
  return reply({version:input.version+1,offers:values})
 }catch{return reply({error:'unavailable'},503)}
}
