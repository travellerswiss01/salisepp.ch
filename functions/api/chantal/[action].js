import {upload} from '../../../lib/chantal-upload.js';
import {configured,beginConnect,finishConnect,resolveAccount,setProfile} from '../../../lib/chantal-connect.js';
import {enabled,merchantStatus,merchantReady,seller,readyToSell,startCheckout,checkOrder,webhook,artistOrders} from '../../../lib/chantal-commerce.js';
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
const empty=()=>Object.fromEntries(ids.map(k=>[k,{price:'',url:'',active:false,native:false,title:'',delivery:'',salesEnd:''}]));
const vipDelivery=n=>'Dein Video kommt innerhalb von '+n+(n===1?' Tag':' Tagen')+' per E-Mail. Die Widmung klären wir per E-Mail.';
function quickVip(current,input){
 if(!input||!['pause','draft','publish'].includes(input.action))return;
 if(input.action==='pause')return {...current,active:false};
 const active=input.action==='publish';
 if(!active&&current.active)return;
 const {native,days}=input, price=typeof input.price==='string'&&money(input.price);
 if(typeof native!=='boolean'||typeof input.url!=='string'||!Number.isInteger(days)||days<1||days>90||
    !price||Number(price)<.50||Number(price)>5000||active&&input.confirmed!==true)return;
 const url=shop(input.url);
 if((native&&input.url)||(!native&&((active&&!url)||(input.url&&(!url||!/^https:\/\/buy\.stripe\.com\/[A-Za-z0-9]+\/?$/.test(input.url))))))return;
 return {price,days,active,native,url,title:'Persönlicher Videogruss',delivery:vipDelivery(days),salesEnd:''}
}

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
      if (u.hostname==='checkout.stripe.com' ||
          (u.hostname==='buy.stripe.com' && (!/^\/[A-Za-z0-9]+\/?$/.test(u.pathname) || /^\/test_/i.test(dest)))) return '';
      if (/(?:^|[\/?&#;])(?:access[_-]?token|token|key|secret|password|passwd|api[_-]?key|session(?:[_-]?id)?|auth(?:orization)?|bearer|client[_-]?secret|signature|sig|jwt|x-amz-[\w-]+|x-goog-[\w-]+|refresh[_-]?token|private[_-]?key|ticket[_-]?token|passcode|auth[_-]?token)(?:=|\/|$)/i.test(dest) ||
          /(?:sk|rk)_(?:live|test)_|_secret_|eyJ[\w-]{12,}\.[\w-]+\.|[\r\n]/i.test(dest)) return '';
      return u.href;
    } catch { return ''; }
  }
  const isPublic = s => !/(?:@|[a-z][a-z0-9+.-]*:\/\/|www\.|\b[a-z0-9-]+\.[a-z]{2,}\b|(?:sk|rk|pk)_(?:live|test)_|whsec_|_secret_|[\u0000-\u001f])/i.test(s);
function validated(payload){
 if(!payload||!Number.isSafeInteger(payload.version)||payload.version<0||!payload.offers)return;
 const out=empty();
 for(const k of ids){
  const v=payload.offers[k];
  if(!v||typeof v.active!=='boolean'||typeof v.price!=='string'||typeof v.url!=='string')return;
  const price=money(v.price),url=shop(v.url);
  const {native,active}=v;
  if(typeof native!=='boolean'||typeof v.title!=='string'||typeof v.delivery!=='string'||typeof v.salesEnd!=='string')return;
  const title=v.title.trim(),delivery=v.delivery.trim(),salesEnd=v.salesEnd;
  if(title.length>100||delivery.length>220||!isPublic(title)||!isPublic(delivery))return;
  if(salesEnd&&(!Number.isFinite(Date.parse(salesEnd))||new Date(salesEnd).toISOString()!==salesEnd))return;
  if((v.price&&!price)||(v.url&&!url)||(native&&url)||(native&&price&&(Number(price)<.50||Number(price)>5000)))return;
  if(active&&(payload.confirmed!==true||!price||!title||!delivery||(!native&&!url)||(salesEnd&&Date.parse(salesEnd)<=Date.now())))return;
  out[k]={price,url,active,native,title,delivery,salesEnd};
  if(k==='vip'&&title==='Persönlicher Videogruss'){
   const n=Number(delivery.match(/\d+/)?.[0]);
   if(n>=1&&n<=90&&delivery===vipDelivery(n))out[k].days=n
  }
  if(active&&native&&!readyToSell(out[k],k))return;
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
  const production=url.protocol==='https:'&&['salisepp.ch','www.salisepp.ch'].includes(url.hostname);
  if(production&&path==='callback'&&get)return await finishConnect(req,db,env,grant);
  const source=env;
  if(production&&['offers','webhook','checkout','payment-status'].includes(path))env=await resolveAccount(db,source);
  if(get&&path==='offers'){
   await db.prepare(setup).run();
   const r=await offers(db);
   const visible={};
   const canSell=production&&ids.some(k=>readyToSell(r.offers[k],k))&&await merchantReady(env);
   for(const k of ids){
    const v=r.offers[k];if(!v?.active||!money(v.price)||!v.title||!v.delivery)continue;
    if(v.salesEnd&&Date.parse(v.salesEnd)<=Date.now())continue;
    const info={price:v.price,title:v.title,delivery:v.delivery,salesEnd:v.salesEnd};
    if(v.native){
     if(canSell&&readyToSell(v,k))visible[k]={...info,native:true,seller:seller(env)};
    }else if(shop(v.url))visible[k]={...info,url:v.url}
   }
   return reply({version:r.version,offers:visible,...(production&&seller(env)?{seller:seller(env)}:{})})
  }
  if(!production)return reply({error:'domain'},403);
  if(path==='aufnahme'){
   if(req.method!=='POST'||req.headers.get('origin')!==url.origin||req.headers.get('x-atelier')!=='1')return reply({error:'origin'},403);
   if(!await auth(req,db,grant))return reply({error:'denied'},401);
   return await upload(req,db,reply)
  }
  if(!['session','login','save','logout','checkout','payment-status','webhook','orders','delivered','connect','vip','profile'].includes(path))return reply({error:'missing'},404);
  if(req.method!==(['session','orders'].includes(path)?'GET':'POST'))return reply({error:'method'},405);
  if(path==='webhook')return await webhook(db,env,req,reply);
  let input;
  if(!get){
   if(req.headers.get('origin')!==url.origin||req.headers.get('content-type')?.split(';')[0]!=='application/json'||req.headers.get('x-atelier')!=='1')return reply({error:'origin'},403);
   if(Number(req.headers.get('content-length'))>15000)return reply({error:'body'},413);
   const raw=await req.text();if(raw.length>15000)return reply({error:'body'},413);
   try{input=JSON.parse(raw)}catch{return reply({error:'json'},400)}
  }
  if(path==='checkout'){
   if(!enabled(env))return reply({error:'not_configured'},503);
   return await startCheckout(db,env,input,await offers(db),reply)
  }
  if(path==='payment-status')return await checkOrder(db,env,input,reply);
  const state=async(status)=>{
   const stripe=status||await merchantStatus(env);
   return {...await offers(db),stripe,checkoutReady:stripe.issue==='ready',hasOrders:!!env.CHANTAL_STRIPE_ACCOUNT_ID}
  };
  if(path==='login'){
   const token=String(input?.key||'').toUpperCase().replace(/[-\s]/g,'');
   if(!/^[A-Z2-7]{32}$/.test(token)||await hash(token)!==grant)return reply({error:'denied'},401);
   const value=hex(crypto.getRandomValues(new Uint8Array(32)));
   await db.prepare(authTable).run();
   await db.prepare(setup).run();
   await db.batch([db.prepare('DELETE FROM chantal_v1_sessions WHERE expires<=? OR grantHash<>?').bind(Date.now(),grant),
    db.prepare('INSERT INTO chantal_v1_sessions (digest,expires,grantHash) VALUES (?,?,?)').bind(await hash(value),Date.now()+1000*ttl,grant)]);
   env=await resolveAccount(db,source);
   return reply(await state(),200,value)
  }
  const session=await auth(req,db,grant);
  if(path==='logout'){
   if(session)await db.prepare('DELETE FROM chantal_v1_sessions WHERE digest=?').bind(session).run();
   return reply({ok:true},200,'')
  }
  if(!session)return reply({error:'denied',...(path==='session'?{canLink:configured(source)}:{})},401);
  if(path==='connect')return await beginConnect(db,source,session,url.origin,reply);
  if(path==='profile'){
   if(!configured(source)||source.CHANTAL_SELLER||source.CHANTAL_TERMS_URL)return reply({error:'setup'},409);
   const legal=typeof input?.legal==='string'?input.legal.trim().replace(/\s+/g,' '):'';
   const terms=typeof input?.terms==='string'&&shop(input.terms);
   if(input?.confirmed!==true||!terms||!legal||legal.length<15||legal.length>280||
    !isPublic(legal)||/[<>]/.test(legal)||/[?#]/.test(terms)||new URL(terms).hostname.endsWith('stripe.com'))return reply({error:'fields'},422);
   await setProfile(db,legal,terms)
  }
  env=await resolveAccount(db,source);
  if(path==='orders'||path==='delivered')return await artistOrders(db,env,input,reply);
  if(get||path==='profile')return reply(await state());
  if(!Number.isSafeInteger(input?.version)||input.version<0)return reply({error:'fields'},422);
  let values;
  if(path==='vip'){
   const current=await offers(db);
   if(current.version!==input.version)return reply({error:'conflict'},409);
   const vip=quickVip(current.offers.vip,input);
   if(vip)values={...current.offers,vip}
  }else if(path==='save')values=validated(input);
  if(!values)return reply({error:'fields'},422);
  const stripe=await merchantStatus(env);
  if(stripe.issue!=='ready'&&(path==='vip'?[values.vip]:Object.values(values)).some(item=>item.native&&item.active))
   return reply({error:'merchant'},503);
  const q=input.version===0?
    db.prepare('INSERT OR IGNORE INTO chantal_v1_offers(id,version,data,updated) VALUES(1,1,?,?)').bind(JSON.stringify(values),Date.now()):
    db.prepare('UPDATE chantal_v1_offers SET version=version+1,data=?,updated=? WHERE id=1 AND version=?').bind(JSON.stringify(values),Date.now(),input.version);
  const result=await q.run();
  if(result.meta?.changes!==1)return reply({error:'conflict'},409);
  return reply({version:input.version+1,offers:values,checkoutReady:stripe.issue==='ready',stripe,hasOrders:!!env.CHANTAL_STRIPE_ACCOUNT_ID})
 }catch{return reply({error:'unavailable'},503)}
}

