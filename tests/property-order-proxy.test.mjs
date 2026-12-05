import test from 'node:test';
import assert from 'node:assert/strict';
import { handleOrder, normalizeOrder } from '../functions/api/immobilien-bestellung.js';
const endpoint='https://www.salisepp.ch/api/immobilien-bestellung';
const destination='https://salisepp-group-control-center.biottoslaedeli.chatgpt.site/api/property-orders';
const token='LOCAL-TEST-VALUE-NOT-A-REAL-CREDENTIAL';
const env={SALISEPP_ORDERS_SERVICE_TOKEN:token};
const fixture={reference:'S360-20261203-TEST00AB1234',createdAt:'2026-12-03T22:00:00Z',packageId:'wohnung',customer:{name:'TEST Kunde',company:'',email:'qa@example.com',phone:'',street:'Musterstrasse',houseNumber:'10',postalCode:'8500',city:'Frauenfeld',country:'CH'},property:{street:'Musterstrasse',houseNumber:'10',postalCode:'8500',city:'Frauenfeld',country:'CH',area:100},preferredTiming:'',notes:'',paymentMethod:'bank',termsVersion:'2026-12-03-2',termsAccepted:true,_honey:''};
const copy=()=>structuredClone(fixture);
function request(data=copy(),url=endpoint,headers={}){return new Request(url,{method:'POST',headers:{Origin:new URL(url).origin,'Content-Type':'application/json',...headers},body:typeof data==='string'?data:JSON.stringify(data)});}
const ack=(extra={})=>({success:true,orderId:fixture.reference,amountCents:118000,paymentStatus:'pending',...extra});
const response=(data=ack(),status=200)=>new Response(JSON.stringify(data),{status});
function stub(make=()=>response()){
  const calls=[];
  const send=async(url,init)=>{calls.push({url,init,body:JSON.parse(init.body)});return make();};
  return {send,calls};
}

test('GET readiness without Origin returns only secret availability, no upstream calls',async()=>{
  const s=stub();
  for(const [runtime,ready] of [[{},false],[{SALISEPP_ORDERS_SERVICE_TOKEN:''},false],[{SALISEPP_ORDERS_SERVICE_TOKEN:'  '},false],[{SALISEPP_ORDERS_SERVICE_TOKEN:123},false],[env,true]]){
    const r=await handleOrder(new Request(endpoint),runtime,s.send);
    assert.equal(r.status,200);assert.deepEqual(await r.json(),{acceptingOrders:ready});
    assert.equal(r.headers.get('Cache-Control'),'no-store');
  }
  assert.equal(s.calls.length,0);
});
test('missing secret blocks POST and never creates payment-ready response',async()=>{
  const s=stub();
  for(const runtime of [{},{SALISEPP_ORDERS_SERVICE_TOKEN:''},{SALISEPP_ORDERS_SERVICE_TOKEN:' \t '}]){
    const r=await handleOrder(request(),runtime,s.send),body=await r.json();
    assert.equal(r.status,503);assert.equal(body.success,false);assert.equal(body.code,'orders_unavailable');
    assert.match(body.error,/keine Bestellung übermittelt.*noch nicht bezahlen/);assert.equal(body.paymentStatus,undefined);
  }
  assert.equal(s.calls.length,0);
});
test('valid POST uses fixed destination, runtime bearer header and redirect:error',async()=>{
  const s=stub(),r=await handleOrder(request(),env,s.send);
  assert.equal(r.status,200);assert.deepEqual(await r.json(),ack());assert.equal(s.calls.length,1);
  const c=s.calls[0];assert.equal(c.url,destination);assert.equal(c.init.method,'POST');assert.equal(c.init.redirect,'error');
  assert.equal(c.init.headers['OAI-Sites-Authorization'],`Bearer ${token}`);assert.equal(c.init.headers['Content-Type'],'application/json');
  assert.ok(c.init.signal instanceof AbortSignal);assert.deepEqual(c.body,fixture);
  assert.ok(!c.url.includes(token));assert.ok(!c.init.body.includes(token));
});
test('success and conflict responses never leak secret, upstream extras or customer email',async()=>{
  for(const [status,data] of [[200,ack({token,customer:fixture.customer})],[409,{error:token,customer:fixture.customer}]]){
    const s=stub(()=>response(data,status)),r=await handleOrder(request(),env,s.send),text=await r.text();
    assert.equal(r.status,status);assert.ok(!text.includes(token));assert.ok(!text.includes(fixture.customer.email));
  }
});
test('customer amount overrides cannot change fixed catalog prices or pending acknowledgement',async()=>{
  const s=stub(),r=await handleOrder(request({...copy(),amountCents:1,amount:0.01,paymentStatus:'paid'}),env,s.send);
  assert.equal(r.status,200);assert.deepEqual(await r.json(),ack());
  for(const [packageId,cents] of [['wohnung',118000],['haus',158000],['praesentation',298000]])assert.equal(normalizeOrder({...copy(),packageId,amountCents:1}).amountCents,cents);
});
test('all three package acknowledgements require matching catalog centimes',async()=>{
  for(const [packageId,amountCents] of [['wohnung',118000],['haus',158000],['praesentation',298000]]){
    const s=stub(()=>response(ack({amountCents}))),r=await handleOrder(request({...copy(),packageId}),env,s.send);
    assert.equal(r.status,200);assert.equal((await r.json()).amountCents,amountCents);
  }
});
test('invalid/prototype packages and out-of-scope areas fail before storage',async()=>{
  const s=stub();
  for(const packageId of ['unknown','__proto__','constructor'])assert.equal((await handleOrder(request({...copy(),packageId}),env,s.send)).status,400);
  for(const area of [0,121,'100',null,Infinity]){const data=copy();data.property.area=area;assert.equal((await handleOrder(request(data),env,s.send)).status,400);}
  assert.equal(s.calls.length,0);
});
test('unsupported TWINT cannot create a payable order',async()=>{
  const s=stub(),r=await handleOrder(request({...copy(),paymentMethod:'twint'}),env,s.send);
  assert.equal(r.status,400);assert.match((await r.json()).error,/TWINT.*E-Banking/);assert.equal(s.calls.length,0);
});
test('POST Origin is required and must match actual HTTPS origin exactly',async()=>{
  const s=stub();
  for(const origin of ['','null','http://www.salisepp.ch','https://attacker.example','https://www.salisepp.ch.attacker.example','https://salisepp.ch'])assert.equal((await handleOrder(request(copy(),endpoint,{Origin:origin}),env,s.send)).status,403);
  assert.equal(s.calls.length,0);
});
test('HTTP and lookalike request hosts are rejected on GET and POST',async()=>{
  const s=stub();
  for(const url of ['http://www.salisepp.ch/api/immobilien-bestellung','https://salisepp-ch.pages.dev.attacker.example/api/immobilien-bestellung','https://unrelated.pages.dev/api/immobilien-bestellung']){
    assert.equal((await handleOrder(new Request(url),env,s.send)).status,403);assert.equal((await handleOrder(request(copy(),url),env,s.send)).status,403);
  }
  assert.equal(s.calls.length,0);
});
test('root, www and project/deployment HTTPS origins remain supported',async()=>{
  const s=stub();
  for(const host of ['www.salisepp.ch','salisepp.ch','salisepp-ch.pages.dev','b7e16e1f.salisepp-ch.pages.dev'])assert.equal((await handleOrder(request(copy(),`https://${host}/api/immobilien-bestellung`),env,s.send)).status,200);
});
test('wrong method and content type never reach storage',async()=>{
  const s=stub();assert.equal((await handleOrder(new Request(endpoint,{method:'DELETE'}),env,s.send)).status,405);
  assert.equal((await handleOrder(request(copy(),endpoint,{'Content-Type':'text/plain'}),env,s.send)).status,415);assert.equal(s.calls.length,0);
});
test('body limit uses actual UTF-8 bytes despite a false smaller Content-Length',async()=>{
  const s=stub();assert.equal((await handleOrder(request({...copy(),notes:'é'.repeat(9000)},endpoint,{'Content-Length':'100'}),env,s.send)).status,400);
  assert.equal((await handleOrder(request(copy(),endpoint,{'Content-Length':'20000'}),env,s.send)).status,400);assert.equal(s.calls.length,0);
});
test('malformed JSON and UTF-8 are rejected before storage',async()=>{
  const s=stub();assert.equal((await handleOrder(request('{"bad":'),env,s.send)).status,400);
  const r=new Request(endpoint,{method:'POST',headers:{Origin:new URL(endpoint).origin,'Content-Type':'application/json'},body:new Uint8Array([0x22,0xc3,0x28,0x22])});
  assert.equal((await handleOrder(r,env,s.send)).status,400);assert.equal(s.calls.length,0);
});
test('control injection, false consent and unsupported terms fail; legacy requires both old confirmations',async()=>{
  const legacy={...copy(),termsVersion:'2026-12-03',withinRadius:true,scopeConfirmed:true};
  const s=stub(),cases=[{...copy(),reference:'S360-abcd\r\nBcc: bad@example.com'},{...copy(),_honey:'bot'},{...copy(),termsAccepted:'true'},{...copy(),termsAccepted:false},{...copy(),termsVersion:'2025-01-01'},{...copy(),termsVersion:'2026-12-03'},{...legacy,withinRadius:false},{...legacy,scopeConfirmed:false},{...legacy,withinRadius:undefined},{...legacy,scopeConfirmed:undefined}];
  const data=copy();data.customer.email='qa@example.com\r\nBcc: bad@example.com';cases.push(data);
  for(const c of cases)assert.equal((await handleOrder(request(c),env,s.send)).status,400);assert.equal(s.calls.length,0);
  assert.equal(normalizeOrder(copy()).termsVersion,'2026-12-03-2');
  assert.equal(normalizeOrder(legacy).termsVersion,'2026-12-03');
  const accepted=await handleOrder(request(legacy),env,s.send);
  assert.equal(accepted.status,200);assert.equal(s.calls.length,1);
  assert.deepEqual(s.calls[0].body,legacy);
});
test('wrong ID/amount/status/success type and incomplete acknowledgements fail closed',async()=>{
  for(const body of [ack({orderId:'OTHER'}),ack({amountCents:1}),ack({amountCents:'118000'}),ack({paymentStatus:'paid'}),ack({paymentStatus:'unpaid'}),ack({success:'true'}),ack({success:false}),{success:true},null]){
    const s=stub(()=>response(body)),r=await handleOrder(request(),env,s.send),result=await r.json();
    assert.equal(r.status,502);assert.equal(result.success,false);assert.equal(result.orderId,fixture.reference);assert.equal(result.code,'storage_unconfirmed');
    assert.equal(result.paymentStatus,undefined);assert.match(result.error,/noch nicht bezahlen/);
  }
});
test('redirects and non-2xx response cannot yield payment-ready acknowledgement',async()=>{
  for(const status of [302,400,401,403,404,429,500,503]){const s=stub(()=>response(ack(),status)),r=await handleOrder(request(),env,s.send);assert.equal(r.status,502);assert.equal((await r.json()).success,false);}
});
test('upstream 409 is sanitized, preserves ID and instructs not to pay',async()=>{
  const s=stub(()=>response({error:token},409)),r=await handleOrder(request(),env,s.send),body=await r.json();
  assert.equal(r.status,409);assert.equal(body.orderId,fixture.reference);assert.equal(body.code,'order_conflict');assert.match(body.error,/bezahlen Sie noch nicht/);assert.ok(!JSON.stringify(body).includes(token));
});
test('network and JSON errors retain reference without exposing upstream contents',async()=>{
  for(const make of [()=>{throw new Error(token);},()=>new Response(`<html>${token}</html>`)] ){
    const s=stub(make),r=await handleOrder(request(),env,s.send),text=await r.text();assert.equal(r.status,502);assert.ok(!text.includes(token));assert.ok(text.includes(fixture.reference));
  }
});
test('configured 15-second abort produces storage_timeout without a real wait',async()=>{
  const realSetTimeout=globalThis.setTimeout;let delaySeen;
  globalThis.setTimeout=(callback,delay,...args)=>{if(delay===15000){delaySeen=delay;return realSetTimeout(callback,0,...args);}return realSetTimeout(callback,delay,...args);};
  try{
    const send=async(_url,init)=>new Promise((_resolve,reject)=>init.signal.addEventListener('abort',()=>reject(new DOMException('Local simulated abort','AbortError')),{once:true}));
    const r=await handleOrder(request(),env,send),body=await r.json();assert.equal(delaySeen,15000);assert.equal(r.status,502);assert.equal(body.code,'storage_timeout');assert.equal(body.orderId,fixture.reference);assert.match(body.error,/noch nicht bezahlen/);
  }finally{globalThis.setTimeout=realSetTimeout;}
});
test('retry keeps stable reference for private durable idempotency; gateway invents no local dedupe',async()=>{
  const s=stub(),results=await Promise.all([handleOrder(request(),env,s.send),handleOrder(request(),env,s.send)]);
  assert.equal(s.calls.length,2);assert.equal(s.calls[0].body.reference,s.calls[1].body.reference);assert.deepEqual(await results[0].json(),await results[1].json());
});
