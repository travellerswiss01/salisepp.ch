// Run with Node 24+: node tests/chantal-commerce.mjs
// Local SQLite, synthetic checkout data and a strict in-process fetch substitute.
// No network, environment secrets or writes to the production database.
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { createHash, createHmac } from 'node:crypto';

const sql = new DatabaseSync(':memory:');
const db = {
  prepare(statement) {
    const stmt = sql.prepare(statement);
    let params = [];
    return {
      bind(...values) { params = values; return this; },
      async first() { return stmt.get(...params) ?? null; },
      async run() { return { success: true, meta: stmt.run(...params) }; },
      async all() { return { success: true, results: stmt.all(...params) }; }
    };
  },
  async batch(statements) {
    sql.exec('BEGIN');
    try {
      const results = [];
      for (const statement of statements) results.push(await statement.run());
      sql.exec('COMMIT');
      return results;
    } catch (error) { sql.exec('ROLLBACK'); throw error; }
  }
};
const now = () => Math.floor(Date.now()/1000);
const deadline = minutes => new Date(Date.now()+minutes*60000).toISOString();
const fixture = 'OfflineFixtureOnly';
const env = {
  CHANTAL_DB: db,
  CHANTAL_STRIPE_RK: ['rk','live',fixture].join('_'),
  CHANTAL_STRIPE_ACCOUNT_ID: 'acct_'+fixture,
  CHANTAL_STRIPE_WEBHOOK_SECRET: 'whsec_'+fixture,
  CHANTAL_TERMS_URL: 'https://artist.example/terms',
  CHANTAL_SELLER: 'Test Artist, Example Street 1, 1234 Example, CH'
};
const other = {...env, CHANTAL_STRIPE_ACCOUNT_ID:'acct_OtherSeller'};
const merchant = {id:env.CHANTAL_STRIPE_ACCOUNT_ID, country:'CH', charges_enabled:true, payouts_enabled:true,
  capabilities:{card_payments:'active',twint_payments:'active'}};
const method = () => ({available:true,display_preference:{value:'on'}});
const pmc = {id:'pmc_demo',is_default:true,active:true,livemode:true,card:method(),twint:method()};
const prices = {live:'14.95',replay:'21.50',vip:'80.00'};
const amounts = {live:1495,replay:2150,vip:8000};
const menu = {version:4,offers:{}};
for (const [edition,price] of Object.entries(prices)) {
  menu.offers[edition]={price,title:'Test '+edition,delivery:'Test delivery '+edition,active:true,native:true,url:'',salesEnd:deadline(55)};
}
sql.exec('CREATE TABLE chantal_v1_offers (id INTEGER PRIMARY KEY, version INTEGER, data TEXT, updated INTEGER)');
sql.prepare('INSERT INTO chantal_v1_offers VALUES(1,?,?,?)').run(menu.version,JSON.stringify(menu.offers),Date.now());
const reply = (body,status=200) => ({...body, status});
let seq=0, posts=0, expandedReads=0;
const input = (edition='live') => ({edition,ref:(++seq).toString(16).padStart(32,'0'),price:prices[edition],locale:'de',version:menu.version});
const sessions = new Map(), payments = new Map(), fields = new Map();
const realFetch=globalThis.fetch;
globalThis.fetch = async (endpoint,opts={}) => {
  const u = new URL(endpoint), headers = new Headers(opts.headers);
  assert.equal(u.origin,'https://api.stripe.com');
  assert.equal(headers.get('Authorization'),'Bearer '+env.CHANTAL_STRIPE_RK);
  assert.equal(opts.redirect,'error');
  if (u.pathname==='/v1/account') return Response.json(merchant);
  if (u.pathname==='/v1/payment_method_configurations') return Response.json({data:[pmc]});
  if (u.pathname==='/v1/checkout/sessions' && opts.method==='POST') {
    posts++;
    const p = new URLSearchParams(opts.body), ref=p.get('client_reference_id');
    assert.equal(headers.get('Idempotency-Key'),'chantal-v1-'+ref);
    assert.deepEqual([p.get('allowed_payment_method_types[0]'),p.get('allowed_payment_method_types[1]')],['card','twint']);
    assert.equal(p.get('payment_method_configuration'),pmc.id);
    assert.equal(p.get('line_items[0][quantity]'),'1');
    assert.equal(p.get('mode'),'payment');
    const id = 'cs_live_'+ref;
    const metadata = Object.fromEntries(['order','version','shop','edition','delivery'].map(k=>[k,p.get('metadata['+k+']')]));
    const s = {id,livemode:true,mode:p.get('mode'),currency:p.get('line_items[0][price_data][currency]'),
      amount_total:Number(p.get('line_items[0][price_data][unit_amount]')),client_reference_id:ref,metadata,
      status:'open',payment_status:'unpaid',url:'https://checkout.stripe.com/c/pay/'+id};
    fields.set(ref,p);
    sessions.set(id,s);
    return Response.json(s);
  }
  if (u.pathname.startsWith('/v1/checkout/sessions/') && opts.method==='GET') {
    const id=u.pathname.split('/').pop(), expand=u.searchParams.get('expand[]');
    if(expand){assert.equal(expand,'payment_intent.latest_charge');expandedReads++;}
    const source=(expand?payments:sessions).get(id);
    assert(source,'Unknown mock session');
    return Response.json(source);
  }
  assert.fail('Unexpected provider request '+u.pathname);
};

try {
  const {startCheckout,checkOrder,merchantReady,webhook,artistOrders,readyToSell} = await import('../lib/chantal-commerce.js');
  const start = (i,m=menu,e=env)=>startCheckout(db,e,i,m,reply);
  const check = (i,e=env)=>checkOrder(db,e,i,reply);
  const orders = (i,e=env)=>artistOrders(db,e,i,reply);
  const session = i=>sessions.get('cs_live_'+i.ref);
  const sign = (raw,t=now())=>'t='+t+',v1='+createHmac('sha256',env.CHANTAL_STRIPE_WEBHOOK_SECRET).update(t+'.'+raw).digest('hex');
  const send = (raw,signature=sign(raw))=>webhook(db,env,new Request('https://www.salisepp.ch/api/chantal/webhook',
    {method:'POST',headers:{'stripe-signature':signature},body:raw}),reply);
  const event = (type,object,override={})=>send(JSON.stringify({id:'evt_fixture'+(++seq),type,livemode:true,data:{object},...override}));
  const completed = 'checkout.session.completed', succeeded='checkout.session.async_payment_succeeded';
  function payment(i,type){
    const s=session(i), intent='pi_'+i.ref;
    const checkout={...s,status:'complete',payment_status:'paid',payment_intent:intent};
    const pi={id:intent,currency:'chf',status:'succeeded',amount_received:s.amount_total,metadata:{...s.metadata},
      latest_charge:{paid:true,amount:s.amount_total,currency:'chf',refunded:false,disputed:false,amount_refunded:0,payment_method_details:{type}}};
    payments.set(s.id,{...checkout,customer_details:{email:'test@example.invalid'},payment_intent:pi});
    return checkout;
  }

  assert.equal(await merchantReady(env),true);
  assert.equal(await merchantReady(other),false);
  assert.equal(await merchantReady({...env,CHANTAL_SELLER:''}),false);
  assert.equal((await start(input(),menu,{})).status,503);
  for(const [obj,key,value] of [[merchant,'payouts_enabled',false],[merchant,'country','GB'],
    [merchant.capabilities,'twint_payments','pending'],[pmc,'livemode',false],[pmc.card,'available',false],
    [pmc.twint.display_preference,'value','off']]){
    const before=obj[key];obj[key]=value;
    assert.equal(await merchantReady(env),false,key);
    obj[key]=before;
  }
  for(const price of ['0.49','5000.01','-1.00','1.2']) assert(!readyToSell({...menu.offers.live,price}));
  for(const price of ['0.50','5000.00']) assert(readyToSell({...menu.offers.live,price}));
  for(const salesEnd of [deadline(-60),deadline(30),'invalid']){
    const live={...menu.offers.live,salesEnd};
    assert.equal((await start(input(),{...menu,offers:{live}})).status,409);
  }
  for(const [payload,status] of [[{ref:'bad'},422],[{edition:'unknown'},422],[{price:'1.00'},409],[{version:3},409]]){
    assert.equal((await start({...input(),...payload})).status,status);
  }
  assert.equal(posts,0);
  assert.equal((await send('{}','')).status,400);
  assert.equal((await send('{}',sign('different body'))).status,400);
  assert.equal((await send('{}',sign('{}',now()-360))).status,400);
  assert.equal((await send('invalid JSON')).status,400);
  assert.equal((await check(input())).status,404);

  const purchased=[];
  for(const edition of Object.keys(prices))for(const type of ['card','twint']){
    const i=input(edition), count=posts;
    const checkout=await start(i), s=session(i), p=fields.get(i.ref);
    assert.equal(checkout.status,200);
    assert.equal(checkout.url,s.url);
    assert.equal(s.currency,'chf');
    assert.equal(s.amount_total,amounts[edition]);
    assert.equal(s.metadata.edition,edition);
    assert.equal(p.get('payment_intent_data[metadata][order]'),i.ref);
    assert(Number(p.get('expires_at'))<=Math.floor(Date.parse(menu.offers[edition].salesEnd)/1000));
    assert.equal((await start(i)).url,checkout.url);
    assert.equal(posts,count+1);
    assert.equal((await check(i,other)).status,404);
    assert.equal((await orders(i)).status,409);
    const paid=payment(i,type);
    await event(completed,paid,{account:other.CHANTAL_STRIPE_ACCOUNT_ID});
    await event(completed,paid,{livemode:false});
    await event(completed,{...paid,payment_status:'unpaid'});
    assert.equal((await check(i)).state,'open');
    assert.equal((await event(completed,{...paid,amount_total:1})).status,409);
    assert.equal((await event(completed,{...paid,currency:'eur'})).status,409);
    const success=type==='twint'?succeeded:completed;
    const reads=expandedReads;
    assert.equal((await event(success,paid)).status,200);
    assert.equal((await event(success,paid)).status,200);
    assert.equal(expandedReads,reads+1);
    await event('checkout.session.expired',paid);
    const info=await check(i);
    assert.equal(info.state,'paid');
    assert.equal(info.amount,amounts[edition]);
    assert.equal(info.edition,edition);
    assert.equal(info.delivery,menu.offers[edition].delivery);
    assert(!JSON.stringify(info).includes('test@example.invalid'));
    assert.equal((await start(i)).status,409);
    purchased.push(i);
  }
  assert.equal((await orders()).orders.length,6);
  assert.equal((await orders(undefined,other)).orders.length,0);
  assert.equal((await orders(purchased[0])).status,200);
  assert.equal((await check(purchased[0])).fulfilled,true);
  assert.equal((await orders(purchased[0])).status,409);
  for(const [idx,name] of ['charge.refunded','charge.dispute.created'].entries()){
    const i=purchased[idx], payment_intent='pi_'+i.ref;
    await event(name,{payment_intent});
    await event(completed,payment(i,'card'));
    const info=await check(i);
    assert.equal(info.state,'review');
    assert(!info.delivery);
    assert.equal((await orders(i)).status,409);
  }
  for(const name of ['checkout.session.expired','checkout.session.async_payment_failed']){
    const i=input();await start(i);await event(name,session(i));
    assert.equal((await check(i)).state,'closed');
  }
  const i=input('replay');await start(i);
  const paid=payment(i,'card'), verified=payments.get(paid.id), pi=verified.payment_intent;
  for(const [target,key,value] of [[verified,'customer_details',null],[pi,'amount_received',1],
      [pi.latest_charge,'amount',1],[pi.latest_charge.payment_method_details,'type','unsupported']]){
    const original=target[key];target[key]=value;
    assert.equal((await event(completed,paid)).status,409);
    assert.equal((await check(i)).state,'open');
    target[key]=original;
  }
  pi.latest_charge.amount_refunded=1;
  await event(completed,paid);
  assert.equal((await check(i)).state,'review');
  const {onRequest} = await import('../functions/api/chantal/[action].js');
  const origin='https://www.salisepp.ch';
  const key='A'.repeat(32);
  env.CHANTAL_CARD_SHA256=createHash('sha256').update(key).digest('hex');
  function api(action,body,cookie='',headers={},settings=env){
    const req=new Request(origin+'/api/chantal/'+action,{
      method:body===undefined?'GET':'POST',
      headers:{'content-type':'application/json','x-atelier':'1',origin,cookie,...headers},
      body:body===undefined?undefined:JSON.stringify(body)
    });
    return onRequest({request:req,params:{action},env:settings});
  }
  assert.equal((await api('orders')).status,401);
  assert.equal((await api('delivered',purchased[2])).status,401);
  assert.equal((await api('login',{key:'B'.repeat(32)})).status,401);
  assert.equal((await api('login',{key},'',{origin:'https://test.invalid'})).status,403);
  const auth=await api('login',{key});
  assert.equal(auth.status,200);
  assert.equal((await auth.json()).checkoutReady,true);
  const header=auth.headers.get('set-cookie');
  assert.match(header,/HttpOnly/);
  assert.match(header,/SameSite=Strict/);
  const cookie=header.split(';')[0];
  const queue=await api('orders',undefined,cookie);
  assert.equal(queue.status,200);
  assert.match(queue.headers.get('cache-control'),/no-store/);
  assert.equal((await queue.json()).orders.length,7);
  assert.equal((await api('delivered',purchased[2],cookie,{'x-atelier':'0'})).status,403);
  assert.equal((await api('delivered',purchased[2],cookie)).status,200);
  assert.equal((await api('delivered',purchased[2],cookie)).status,409);
  const publicInfo=await api('payment-status',{ref:purchased[2].ref});
  assert.equal((await publicInfo.json()).fulfilled,true);
  const noAccount={CHANTAL_DB:db};
  assert.deepEqual((await (await api('offers',undefined,'',{},noAccount)).json()).offers,{});
  assert.equal((await api('checkout',input(),'',{},noAccount)).status,503);
  assert.equal((await api('checkout',input(),'',{},other)).status,503);
  assert.equal((await api('checkout',input(),'',{origin:'https://test.invalid'})).status,403);
  // The actual editor payload and sale routes, without a real login or payment.
  const edits=structuredClone(menu);
  assert.equal((await api('save',edits,cookie)).status,422);
  edits.confirmed=true;
  const trial=structuredClone(edits);
  trial.offers.live.delivery='https://private.invalid/access';
  assert.equal((await api('save',trial,cookie)).status,422);
  trial.offers.live={...edits.offers.live,native:false,url:'https://buy.stripe.com/test_excluded'};
  assert.equal((await api('save',trial,cookie)).status,422);
  const external=structuredClone(edits);
  external.offers.vip={...edits.offers.vip,native:false,url:'https://buy.stripe.com/externalFixtureOnly'};
  const published=await api('save',external,cookie);assert.equal(published.status,200);
  assert.equal((await api('save',edits,cookie)).status,409);
  const visible=(await (await api('offers')).json());
  assert.equal(visible.offers.vip.url,external.offers.vip.url);
  assert.equal(visible.offers.live.seller.legal,env.CHANTAL_SELLER);
  assert.deepEqual(Object.keys((await (await api('offers',undefined,'',{},noAccount)).json()).offers),['vip']);
  const purchase={...input('live'),version:visible.version};
  const go=await api('checkout',purchase);
  assert.equal(go.status,200);assert.equal(new URL((await go.json()).url).hostname,'checkout.stripe.com');
  assert.equal((await api('checkout',{...purchase,edition:'vip'})).status,409);
  const pause={...external,version:visible.version,confirmed:false};
  for(const item of Object.values(pause.offers))item.active=false;
  assert.equal((await api('save',pause,cookie)).status,200);
  assert.deepEqual((await (await api('offers')).json()).offers,{});
  assert.equal((await api('checkout',purchase)).status,409);
  assert.equal((await api('logout',{},cookie)).status,200);
  assert.equal((await api('orders',undefined,cookie)).status,401);
  assert.equal((await api('delivered',purchased[3],cookie)).status,401);
  sql.exec('UPDATE chantal_v1_offers SET version=version+1');
  assert.equal((await start(input())).status,409);
  console.log('Offline commerce tests passed: 6 edition/method combinations, idempotency, async status, refunds, merchant, price and authenticated delivery checks.');
} finally {
  globalThis.fetch=realFetch;
  sql.close();
}
