import {configured} from './chantal-connect.js';
// Server-only. Direct sales from the artist's Stripe account. No platform fees,
// third-party transfers, stored payment methods, private video links or buyer data.
const names = {live:'360° live', replay:'360° live + Replay', vip:'VIP-Videogruss'};
const refOK = ref => typeof ref==='string' && /^[a-f0-9]{32}$/.test(ref);
const idOK = id => typeof id==='string' && /^cs_live_[a-zA-Z0-9]+$/.test(id);
const piOK = id => typeof id==='string' && /^pi_[a-zA-Z0-9]+$/.test(id);
const one = (db,sql,...args)=>db.prepare(sql).bind(...args).first();
const run = (db,sql,...args)=>db.prepare(sql).bind(...args).run();
const cents = price=>/^\d{1,7}\.\d\d$/.test(price)?Number(price.replace('.','')):0;
const table = `CREATE TABLE IF NOT EXISTS chantal_checkout_v1(
 ref TEXT PRIMARY KEY, merchant TEXT NOT NULL, edition TEXT NOT NULL, rev INTEGER NOT NULL,
 amount INTEGER NOT NULL, title TEXT NOT NULL, delivery TEXT NOT NULL, locale TEXT NOT NULL,
 created INTEGER NOT NULL, expires INTEGER NOT NULL, state TEXT NOT NULL DEFAULT 'open',
 session TEXT UNIQUE, intent TEXT UNIQUE, paid INTEGER, fulfilled INTEGER)`;
const init = db=>db.prepare(table).run();
const readOrder=(db,ref,account)=>one(db,'SELECT * FROM chantal_checkout_v1 WHERE ref=? AND merchant=?',ref,account);
const sec=()=>Math.floor(Date.now()/1000);
const urlOK=value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!u.search&&!u.hash}catch{return false}};
export function seller(env){
 const legal=env.CHANTAL_SELLER, terms=env.CHANTAL_TERMS_URL;
 if(typeof legal!=='string'||legal.trim().length<15||legal.length>280||!urlOK(terms))return null;
 return {legal,terms}
}
const webhookSecretOK=secret=>/^whsec_[a-zA-Z0-9]{12,}$/.test(secret||'');
const accountOK=e=>/^acct_[a-zA-Z0-9]+$/.test(e.CHANTAL_STRIPE_ACCOUNT_ID||'') &&
 /^rk_live_[a-zA-Z0-9]{12,}$/.test(e.CHANTAL_STRIPE_RK||'') &&
 webhookSecretOK(e.CHANTAL_STRIPE_WEBHOOK_SECRET);
export const enabled=e=>!!(accountOK(e)&&!e.revoked&&seller(e));
export function readyToSell(item,edition){
 if(!item?.active||!item.native||!item.title||!item.delivery||item.url)return false;
 const n=cents(item.price);
 return n>=50&&n<=500000&&((edition==='vip'&&item.salesEnd==='')||Date.parse(item.salesEnd)>Date.now()+35*60000);
}
// Cloudflare Pages uses Web Fetch without a Node runtime or npm dependencies.
class StripeClient{
 constructor(env){if(!accountOK(env))throw Error('configuration');this.env=env}
 async request(path,fields,idempotencyKey){
  const headers={Authorization:'Bearer '+this.env.CHANTAL_STRIPE_RK,'Stripe-Version':'2026-12-16.endive'};
  if(this.env.connectMode)headers['Stripe-Account']=this.env.CHANTAL_STRIPE_ACCOUNT_ID;
  if(fields){headers['Content-Type']='application/x-www-form-urlencoded';headers['Idempotency-Key']=idempotencyKey}
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000);
  try{
   const r=await fetch('https://api.stripe.com/v1/'+path,{method:fields?'POST':'GET',headers,
    body:fields?new URLSearchParams(fields):undefined,signal:controller.signal,redirect:'error'});
   if(!r.ok)throw Error('provider');
   return await r.json()
  } finally {clearTimeout(timer)}
 }
 async account(){
  const env=this.env;
  // Existing accounts connected with OAuth specifically require the Accounts v1 API.
  const acct=await this.request('account');
  if(acct.id!==env.CHANTAL_STRIPE_ACCOUNT_ID||acct.country!=='CH')return {issue:'account'};
  const ctrl=acct.controller;
  if(env.connectMode&&(ctrl?.fees?.payer!=='account'||ctrl?.losses?.payments!=='stripe'||
     ctrl?.stripe_dashboard?.type!=='full'))return {issue:'account'};
  const payouts=acct.payouts_enabled===true;
  const app=env.connectMode?env.CHANTAL_CONNECT_CLIENT_ID:'';
  const settings=await this.request('payment_method_configurations?limit=100'+(app?'&application='+encodeURIComponent(app):''));
  const p=settings.data.find(x=>x.is_default&&x.livemode===true&&x.active===true&&
     (!app||(!x.application||x.application===app)));
  // Connect direct charges select the parent of the connected merchant configuration.
  const config=app?p?.parent:p?.id;
  const available=k=>acct.capabilities?.[k+'_payments']==='active'&&
   p?.[k]?.available===true&&p[k].display_preference?.value==='on';
  const card=available('card'),twint=available('twint');
  const issue=!acct.charges_enabled||!payouts?'account':
    !card||!twint||!/^pmc_[a-zA-Z0-9]+$/.test(config||'')?'methods':!seller(env)?'details':'ready';
  return {issue,card,twint,payouts,config}
 }
}
export async function merchantStatus(env){
 const connected=accountOK(env)&&!env.revoked;
 const data={configured:configured(env),connected,card:false,twint:false,payouts:false,details:!!seller(env),
  label:connected?'Stripe · …'+env.CHANTAL_STRIPE_ACCOUNT_ID.slice(-5):'',issue:configured(env)?'connect':'setup'};
 if(env.profile)data.profile=env.profile;
 if(!connected)return data;
 try{
  const {config,...status}=await new StripeClient(env).account();
  return {...data,...status}
 }catch{return {...data,issue:'unavailable'}}
}
export async function merchantReady(env){
 return enabled(env)&&(await merchantStatus(env)).issue==='ready'
}
const vendorOrigin='https://www.salisepp.ch';
const returnPath=order=>vendorOrigin+'/chantal/?view=360&lang='+order.locale+'&angebot='+order.edition;
const orderLabel=order=>'Chantal Largier · '+names[order.edition]+' · '+order.title;
function sessionFields(order,config){
 const amount=String(order.amount),ref=order.ref;
 const tag=ref.slice(0,8).split('').map(x=>String.fromCharCode(97+parseInt(x,16))).join('');
 const params={
  mode:'payment',locale:order.locale,client_reference_id:ref,
  'allowed_payment_method_types[0]':'card','allowed_payment_method_types[1]':'twint',
  payment_method_configuration:config,'adaptive_pricing[enabled]':'false',
  integration_identifier:'chantal_studio_'+tag,
  'line_items[0][price_data][currency]':'chf','line_items[0][price_data][unit_amount]':amount,
  'line_items[0][price_data][product_data][name]':orderLabel(order),
  'line_items[0][price_data][product_data][description]':order.delivery,
  'line_items[0][quantity]':'1','payment_intent_data[description]':orderLabel(order),
  success_url:returnPath(order)+'#purchase='+ref,cancel_url:returnPath(order)+'#cancel='+ref,
  expires_at:String(order.expires)
 };
 if(order.edition==='vip'){
  // Keep the buyer's personal message and names out of Stripe custom fields.
  const [title,...labels]={
   de:['Anlass für den Gruss','Geburtstag','Dankeschön','Feier','Anderer Anlass'],
   fr:['Occasion','Anniversaire','Remerciement','Fête','Autre occasion'],
   en:['Occasion','Birthday','Thank you','Celebration','Other occasion'],
   it:['Occasione','Compleanno','Ringraziamento','Festa','Altra occasione']
  }[order.locale];
  const root='custom_fields[0]';
  params[root+'[key]']='anlass';
  params[root+'[label][type]']='custom';
  params[root+'[label][custom]']=title;
  params[root+'[type]']='dropdown';
  params[root+'[optional]']='false';
  ['birthday','thanks','celebration','other'].forEach((value,i)=>{
   const key=root+'[dropdown][options]['+i+']';
   params[key+'[value]']=value;
   params[key+'[label]']=labels[i]
  })
 }
 // The Dashboard payment is also the artist's delivery record if the buyer
 // closes the browser before returning. Stripe collects the checkout email.
 for(const field of ['metadata','payment_intent_data[metadata]']){
  for(const [key,value] of Object.entries({shop:'chantal-v1',order:ref,edition:order.edition,delivery:order.delivery,version:String(order.rev)}))
   params[field+'['+key+']']=value
 }
 return params
}
function sameSession(s,o){
 return idOK(s?.id)&&s.livemode===true&&s.mode==='payment'&&s.currency==='chf'&&
  s.amount_total===o.amount&&s.client_reference_id===o.ref&&s.metadata?.shop==='chantal-v1'&&
  s.metadata.order===o.ref&&s.metadata.edition===o.edition&&s.metadata.version===String(o.rev)
}
export async function startCheckout(db,env,input,menu,reply){
 if(!enabled(env))return reply({error:'not_configured'},503);
 const {edition,version,ref,locale}=input||{};
 if(!refOK(ref)||typeof edition!=='string'||!Object.hasOwn(names,edition)||!['de','en','fr','it'].includes(locale))return reply({error:'fields'},422);
 const item=menu.offers[edition];
 if(menu.version!==version||!readyToSell(item,edition)||input.price!==item.price)return reply({error:'changed'},409);
 const account=env.CHANTAL_STRIPE_ACCOUNT_ID,client=new StripeClient(env);
 const status=await client.account();
 if(status.issue!=='ready')return reply({error:'merchant'},503);
 const conf=status.config;
 await init(db);
 const now=sec(),end=item.salesEnd?Math.min(now+3600,Math.floor(Date.parse(item.salesEnd)/1000)):now+3600;
 if(end-now<=1800)return reply({error:'expired'},409);
 await run(db,`INSERT OR IGNORE INTO chantal_checkout_v1
  (ref,merchant,edition,rev,amount,title,delivery,locale,created,expires) VALUES(?,?,?,?,?,?,?,?,?,?)`,
  ref,account,edition,version,cents(item.price),item.title,item.delivery,locale,now,end);
 const o=await readOrder(db,ref,account);
 if(!o||o.rev!==version||o.edition!==edition||o.amount!==cents(item.price)||o.state!=='open'||o.expires<=now)
  return reply({error:'changed'},409);
 const s=o.session?await client.request('checkout/sessions/'+o.session):
    await client.request('checkout/sessions',sessionFields(o,conf),'chantal-v1-'+ref);
 if(!sameSession(s,o)||s.status!=='open'||s.payment_status!=='unpaid'||!s.url||
   new URL(s.url).origin!=='https://checkout.stripe.com'||(o.session&&o.session!==s.id))return reply({error:'provider'},503);
 const recorded=await run(db,`UPDATE chantal_checkout_v1 SET session=? WHERE ref=? AND state='open'
   AND (session IS NULL OR session=?) AND EXISTS (SELECT 1 FROM chantal_v1_offers WHERE id=1 AND version=?)`,s.id,ref,s.id,version);
 if(!recorded.meta.changes)return reply({error:'changed'},409);
 return reply({url:s.url})
}
export async function checkOrder(db,env,input,reply){
 if(!accountOK(env)||!refOK(input?.ref))return reply({error:'unknown'},404);
 await init(db);
 const order=await readOrder(db,input.ref,env.CHANTAL_STRIPE_ACCOUNT_ID);
 if(!order||!order.session)return reply({error:'unknown'},404);
 return reply({state:order.state,edition:order.edition,rev:order.rev,
  ...(order.state==='paid'?{title:order.title,delivery:order.delivery,amount:order.amount,fulfilled:!!order.fulfilled}:{})})
}
async function authentic(header,body,secret){
 const parts=header.split(',').map(p=>p.trim().split('='));
 const timestamp=parts.find(([key])=>key==='t')?.[1];
 if(!/^\d{10}$/.test(timestamp)||Math.abs(sec()-Number(timestamp))>300)return false;
 const enc=new TextEncoder(),key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);
 const data=enc.encode(timestamp+'.'+body);
 for(const [tag,sig] of parts){
  if(tag==='v1'&&/^[a-f\d]{64}$/i.test(sig)){
   const bytes=Uint8Array.from(sig.match(/../g),v=>parseInt(v,16));
   if(await crypto.subtle.verify('HMAC',key,bytes,data))return true
  }
 }
 return false
}
export async function webhook(db,env,req,reply){
 // The Connect destination receives events for all merchants, even before OAuth.
 // Authenticate with the destination secret, never a fallback merchant secret.
 const secret=env.connectMode?env.CHANTAL_CONNECT_WEBHOOK_SECRET:env.CHANTAL_STRIPE_WEBHOOK_SECRET;
 if(!webhookSecretOK(secret)||(!env.connectMode&&!accountOK(env)))return reply({error:'not_configured'},503);
 const signature=req.headers.get('stripe-signature')||'';
 if(!signature||Number(req.headers.get('content-length'))>256000)return reply({error:'signature'},400);
 const raw=await req.text();
 if(raw.length>256000||!await authentic(signature,raw,secret))return reply({error:'signature'},400);
 let evt;try{evt=JSON.parse(raw)}catch{return reply({error:'payload'},400)}
 const accepted=()=>reply({received:true}),acct=env.CHANTAL_STRIPE_ACCOUNT_ID;
 if(!accountOK(env)||env.revoked||evt?.livemode!==true||!evt.data?.object)return accepted();
 if(env.connectMode?evt.account!==acct:evt.account&&evt.account!==acct)return accepted();
 const x=evt.data.object;
 if(env.connectMode&&evt.type==='account.application.deauthorized'&&x.id===env.CHANTAL_CONNECT_CLIENT_ID){
  const cutoff=(Number(evt.created)||0)*1000+999;
  const args=[acct,x.id,cutoff];
  const match='account=? AND client=? AND linked<=? AND revoked=0';
  // Pause only native offers. Ignore old and repeated revocations.
  const updates=['live','replay','vip'].map(k=>
   "'$."+k+".active',json(CASE WHEN json_extract(data,'$."+k+".native')=1 OR NOT json_extract(data,'$."+k+".active') THEN 'false' ELSE 'true' END)").join(',');
  await db.batch([
   db.prepare('UPDATE chantal_v1_offers SET version=version+1,data=json_set(data,'+updates+') WHERE id=1 AND EXISTS (SELECT 1 FROM chantal_stripe_artist WHERE '+match+')').bind(...args),
   db.prepare('UPDATE chantal_stripe_artist SET revoked=1 WHERE '+match).bind(...args)
  ]);
  return accepted()
 }
 if(['charge.refunded','charge.dispute.created'].includes(evt.type)){
  // Disputes can omit shop metadata. Always match both the merchant and the recorded intent.
  if(x.metadata?.shop!==undefined&&x.metadata.shop!=='chantal-v1')return accepted();
  if(piOK(x.payment_intent)){
   await init(db);
   await run(db,`UPDATE chantal_checkout_v1 SET state='review' WHERE merchant=? AND intent=?`,acct,x.payment_intent);
  }
  return accepted()
 }
 if(!['checkout.session.completed','checkout.session.async_payment_succeeded',
 'checkout.session.async_payment_failed','checkout.session.expired'].includes(evt.type)||
    x.metadata?.shop!=='chantal-v1'||!refOK(x.client_reference_id)||!idOK(x.id))return accepted();
 await init(db);
 const o=await readOrder(db,x.client_reference_id,acct);
 if(!o||o.session!==x.id||!sameSession(x,o))return reply({error:'mismatch'},409);
 if(evt.type.endsWith('.expired')||evt.type.endsWith('_failed')){
  await run(db,`UPDATE chantal_checkout_v1 SET state='closed' WHERE ref=? AND state='open'`,o.ref);
  return accepted()
 }
 if(x.payment_status!=='paid'||x.status!=='complete'||o.state==='review'||o.state==='paid')return accepted();
 const s=await new StripeClient(env).request('checkout/sessions/'+o.session+'?expand[]=payment_intent.latest_charge');
 const pi=s.payment_intent, charge=pi?.latest_charge;
 if(!sameSession(s,o)||s.id!==o.session||s.payment_status!=='paid'||s.status!=='complete'||
    !piOK(pi?.id)||pi.id!==x.payment_intent||pi.currency!=='chf'||pi.amount_received!==o.amount||pi.status!=='succeeded'||
    pi.metadata?.shop!=='chantal-v1'||pi.metadata.order!==o.ref||!charge?.paid||charge.currency!=='chf'||charge.amount!==o.amount||
    !['twint','card'].includes(charge.payment_method_details?.type)||!s.customer_details?.email)
   return reply({error:'verification'},409);
 const state=charge.refunded||charge.disputed||charge.amount_refunded>0?'review':'paid';
 await run(db,`UPDATE chantal_checkout_v1 SET state=?,intent=?,paid=? WHERE ref=? AND state IN ('open','closed')`,state,pi.id,Date.now(),o.ref);
 return accepted()
}
export async function artistOrders(db,env,input,reply){
 if(!accountOK(env))return reply({orders:[]});
 await init(db);
 const acct=env.CHANTAL_STRIPE_ACCOUNT_ID;
 if(input!==undefined){
  if(!refOK(input?.ref))return reply({error:'fields'},422);
  const updated=await run(db,"UPDATE chantal_checkout_v1 SET fulfilled=? WHERE merchant=? AND ref=? AND state='paid' AND fulfilled IS NULL",Date.now(),acct,input.ref);
  if(!updated.meta.changes)return reply({error:'changed'},409)
 }
 const r=await db.prepare(`SELECT ref,title,edition,delivery,amount,paid,intent,state,fulfilled FROM chantal_checkout_v1
  WHERE merchant=? AND state IN ('paid','review') ORDER BY (state='paid' AND fulfilled IS NULL) DESC,paid DESC LIMIT 100`).bind(acct).all();
 return reply({orders:r.results})
}

