// Run from the project root using Node 24+: node tests/chantal-connect.mjs
// Test the real Pages routes in memory. All identities and purchases are synthetic.
// The only fetch implementation seen by the application is the simulator below.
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
const origin='https://www.salisepp.ch', base=origin+'/api/chantal/';
const now=()=>Math.floor(Date.now()/1000);
const key='C'.repeat(32);
const fixture='OfflineConnectFixtureOnly';
const env={
  CHANTAL_DB:db,
  CHANTAL_CARD_SHA256:createHash('sha256').update(key).digest('hex'),
  CHANTAL_CONNECT_CLIENT_ID:'ca_'+fixture,
  CHANTAL_CONNECT_RK:['rk','live',fixture].join('_'),
  CHANTAL_CONNECT_WEBHOOK_SECRET:'whsec_'+fixture,
  CHANTAL_TERMS_URL:'https://artist.example/terms',
  CHANTAL_SELLER:'Test Artist, Example Street 1, 1234 Example, CH'
};
const accountId='acct_ArtistFixture', otherId='acct_DifferentArtist';
const merchant={
  id:accountId,country:'CH',business_profile:{name:'Example Artist'},type:'standard',
  controller:{stripe_dashboard:{type:'full'},fees:{payer:'account'},losses:{payments:'stripe'}},
  charges_enabled:true,payouts_enabled:true,details_submitted:true,
  capabilities:{card_payments:'active',twint_payments:'active'}
};
const method=()=>({available:true,display_preference:{value:'on'}});
const pmc={id:'pmc_demo',parent:'pmc_parent',application:env.CHANTAL_CONNECT_CLIENT_ID,is_default:true,active:true,livemode:true,card:method(),twint:method()};
const authCode='ac_'+fixture;
const tokenData={livemode:true,scope:'read_write',stripe_user_id:accountId,token_type:'bearer',
  access_token:'synthetic-access-marker',refresh_token:'synthetic-refresh-marker'};
const privateMarkers=[tokenData.access_token,tokenData.refresh_token,authCode,env.CHANTAL_CONNECT_RK,env.CHANTAL_CONNECT_WEBHOOK_SECRET];
const sessions=new Map(),paidSessions=new Map(),errors=[];
let tokenOverrides={},exchanges=0,expandedReads=0,purchases=0,serial=0;
const realFetch=globalThis.fetch;
const realNow=Date.now;

async function provider(endpoint,opts={}) {
  const u=new URL(endpoint), headers=new Headers(opts.headers);
  const fields=new URLSearchParams(opts.body);
  if(u.href==='https://connect.stripe.com/oauth/token'){
    assert.equal(opts.method,'POST');
    assert.equal(fields.get('grant_type'),'authorization_code');
    assert.equal(fields.get('code'),authCode);
    const basic='Basic '+Buffer.from(env.CHANTAL_CONNECT_RK+':').toString('base64');
    assert(fields.get('client_secret')===env.CHANTAL_CONNECT_RK||headers.get('authorization')===basic);
    exchanges++;
    return Response.json({...tokenData,...tokenOverrides});
  }
  assert.equal(u.origin,'https://api.stripe.com');
  assert.equal(headers.get('Authorization'),'Bearer '+env.CHANTAL_CONNECT_RK);
  assert.equal(headers.get('Stripe-Account'),accountId,'No operation may fall back to the platform account');
  if(u.pathname==='/v1/account')return Response.json(merchant);
  if(u.pathname==='/v1/payment_method_configurations'){
    assert.equal(u.searchParams.get('application'),env.CHANTAL_CONNECT_CLIENT_ID);
    return Response.json({data:[pmc]});
  }
  if(u.pathname==='/v1/checkout/sessions'&&opts.method==='POST'){
    purchases++;
    const ref=fields.get('client_reference_id'),id='cs_live_'+ref;
    assert.equal(fields.get('payment_method_configuration'),pmc.parent);
    assert.deepEqual(fields.getAll('allowed_payment_method_types[0]'),['card']);
    assert.deepEqual(fields.getAll('allowed_payment_method_types[1]'),['twint']);
    assert(![...fields.keys()].some(k=>/transfer_data|application_fee|on_behalf_of/.test(k)));
    assert.equal(fields.get('line_items[0][price_data][currency]'),'chf');
    assert.equal(fields.get('line_items[0][quantity]'),'1');
    assert.equal(fields.get('mode'),'payment');
    const expires=Number(fields.get('expires_at'));
    assert(expires>now()+1750&&expires<now()+86401,'VIP sessions require a bounded checkout deadline');
    const metadata=Object.fromEntries(['order','version','shop','edition','delivery'].map(k=>[k,fields.get('metadata['+k+']')]));
    for(const [field,fragment] of [['success_url','purchase'],['cancel_url','cancel']]){
      const target=new URL(fields.get(field));
      assert.equal(target.origin+target.pathname,origin+'/chantal/');
      assert.equal(target.searchParams.get('view'),'360');
      assert.equal(target.searchParams.get('angebot'),metadata.edition);
      assert.equal(target.hash,'#'+fragment+'='+ref);
    }
    if(metadata.edition==='vip') {
      assert.equal(fields.get('custom_fields[0][key]'),'anlass');
      assert.equal(fields.get('custom_fields[0][type]'),'dropdown');
      const options=[...fields].filter(([k])=>/^custom_fields\[0\]\[dropdown\]\[options\]\[\d+\]\[value\]$/.test(k)).map(([,v])=>v);
      assert.deepEqual(options.sort(),['birthday','celebration','other','thanks']);
      assert(![...fields.keys()].some(k=>k.startsWith('custom_fields[1]')));
      assert.notEqual(fields.get('custom_fields[0][optional]'),'true');
      assert.equal(fields.get('line_items[0][price_data][unit_amount]'),'2705');
    } else assert(!fields.has('custom_fields[0][key]'));
    const s={id,livemode:true,mode:'payment',currency:'chf',
      amount_total:Number(fields.get('line_items[0][price_data][unit_amount]')),
      client_reference_id:ref,metadata,status:'open',payment_status:'unpaid',url:'https://checkout.stripe.com/c/pay/'+id};
    sessions.set(id,s);
    return Response.json(s);
  }
  if(u.pathname.startsWith('/v1/checkout/sessions/')&&opts.method==='GET'){
    const id=u.pathname.split('/').pop(),expand=u.searchParams.get('expand[]');
    if(expand){assert.equal(expand,'payment_intent.latest_charge');expandedReads++;}
    const source=(expand?paidSessions:sessions).get(id);
    assert(source,'Expected an existing session');
    return Response.json(source);
  }
  assert.fail('Unexpected provider request '+u.pathname);
}
globalThis.fetch=async(...args)=>{
  try{return await provider(...args)}
  catch(e){errors.push(e);throw e}
};
function assertPrivate(value){
  for(const marker of privateMarkers)assert(!String(value).includes(marker),'Server-only data was exposed or persisted');
}
try{
  const {onRequest}=await import('../functions/api/chantal/[action].js');
  async function route(action,body,cookie='',headers={},settings=env,query=''){
    const req=new Request(base+action+query,{
      method:body===undefined?'GET':'POST',
      headers:{...(body===undefined?{}:{'content-type':'application/json','x-atelier':'1',origin}),cookie,...headers},
      body:typeof body==='string'?body:JSON.stringify(body)
    });
    const res=await onRequest({request:req,params:{action},env:settings});
    if(errors.length)throw errors[0];
    const raw=await res.text();
    assertPrivate(raw);assertPrivate(JSON.stringify([...res.headers]));
    return {status:res.status,headers:res.headers,body:raw&&res.headers.get('content-type')?.includes('json')?JSON.parse(raw):raw};
  }
  async function ok(...args){
    const res=await route(...args);
    assert.equal(res.status,200,args[0]+' '+JSON.stringify(res.body));
    return res.body;
  }
  async function login(settings=env){
    const res=await route('login',{key},'',{},settings);
    assert.equal(res.status,200);
    const cookie=res.headers.get('set-cookie');
    assert.match(cookie,/SameSite=Strict/i);
    return cookie.split(';')[0];
  }
  // A deployment with only D1 and the test card digest can use an artist-owned Payment Link.
  // Never request an external link. Check only the route's saved values and visible catalogue.
  const bare={CHANTAL_DB:db,CHANTAL_CARD_SHA256:env.CHANTAL_CARD_SHA256};
  const hook=async(type,object,override={},settings=env,secret=env.CHANTAL_CONNECT_WEBHOOK_SECRET)=>{
    const raw=JSON.stringify({id:'evt_fixture'+(++serial),account:accountId,type,livemode:true,data:{object},...override});
    const time=now();
    const sig=createHmac('sha256',secret).update(time+'.'+raw).digest('hex');
    return route('webhook',raw,'',{'stripe-signature':'t='+time+',v1='+sig},settings);
  };
  // A Connect destination can be installed before the OAuth credentials or artist link.
  // Only authenticate with its own secret, even when legacy credentials also exist.
  const partial={...bare,CHANTAL_CONNECT_WEBHOOK_SECRET:env.CHANTAL_CONNECT_WEBHOOK_SECRET,
    CHANTAL_STRIPE_ACCOUNT_ID:accountId,CHANTAL_STRIPE_RK:env.CHANTAL_CONNECT_RK,
    CHANTAL_STRIPE_WEBHOOK_SECRET:'whsec_OtherFixtureOnly'};
  const refund='charge.refunded',charge={payment_intent:'pi_Unlinked'};
  assert.equal((await hook(refund,charge,{},bare)).status,503);
  assert.equal((await hook(refund,charge,{}, {...partial,CHANTAL_CONNECT_WEBHOOK_SECRET:'',CHANTAL_CONNECT_RK:env.CHANTAL_CONNECT_RK})).status,503);
  for(const settings of [partial,env]){
    assert.equal((await hook(refund,charge,{livemode:false},settings,partial.CHANTAL_STRIPE_WEBHOOK_SECRET)).status,400);
    for(const override of [{livemode:false},{account:otherId},{account:undefined},{}]){
      assert.deepEqual((await hook(refund,charge,override,settings)).body,{received:true});
    }
  }
  assert.equal(sql.prepare("SELECT name FROM sqlite_master WHERE name='chantal_checkout_v1'").get(),undefined);
  const linkAuth=await login(bare);
  const local=(action,body)=>route(action,body,linkAuth,{},bare);
  const localOffers=async()=>await ok('offers',undefined,'',{},bare);
  const initial=await ok('session',undefined,linkAuth,{},bare);
  assert.equal(initial.stripe.configured,false);
  assert.equal(initial.hasOrders,false);
  assert.equal(initial.checkoutReady,false);
  assert.equal((await local('connect',{})).status,503);
  const draftInput={version:initial.version,action:'draft',price:'35.00',days:3,native:false,url:'',confirmed:false};
  const transfer=await ok('vip',draftInput,linkAuth,{},bare);
  assert.equal(transfer.offers.vip.active,false);
  assert.equal(transfer.offers.vip.url,'');
  assert.equal(transfer.offers.vip.days,3);
  assert.deepEqual((await localOffers()).offers,{});
  const link='https://buy.stripe.com/MockLocalCheckout123';
  const linkInput={...draftInput,version:transfer.version,action:'publish',url:link,confirmed:true};
  for(const url of ['', 'https://buy.stripe.com/test_MockLocalCheckout123',
    'https://buy.stripe.com/MockLocalCheckout123?key=private', 'https://checkout.stripe.com/c/pay/Mock',
    'https://buy.stripe.com.other.ch/MockLocalCheckout123','https://shop.something.ch/vip']){
    assert.equal((await local('vip',{...linkInput,url})).status,422);
    assert.deepEqual((await localOffers()).offers,{});
  }
  assert.equal((await local('vip',{...linkInput,native:true,url:''})).status,503);
  assert.equal((await local('vip',{...linkInput,confirmed:false})).status,422);
  const published=await ok('vip',linkInput,linkAuth,{},bare);
  assert.equal(published.checkoutReady,false);
  assert.equal(published.offers.vip.active,true);
  const listed=await localOffers();
  assert.equal(listed.offers.vip.url,link);
  assert.equal(listed.offers.vip.price,'35.00');
  assert.equal((await local('vip',{...draftInput,version:published.version})).status,422);
  assert.equal((await local('vip',{action:'pause',version:transfer.version})).status,409);
  assert.equal((await localOffers()).offers.vip.url,link);
  const linkPaused=await ok('vip',{action:'pause',version:published.version},linkAuth,{},bare);
  assert.equal(linkPaused.offers.vip.active,false);
  assert.equal(linkPaused.offers.vip.url,link);
  assert.deepEqual((await localOffers()).offers,{});
  assert.equal((await local('vip',linkInput)).status,409);
  assert.deepEqual((await localOffers()).offers,{});
  assert.equal((await local('logout',{})).status,200);
  assert.equal(purchases+exchanges,0);

  let auth=await login();
  const state=()=>ok('session',undefined,auth);
  const offers=()=>ok('offers');
  async function start(){
    const res=await route('connect',{},auth);
    assert.equal(res.status,200,JSON.stringify(res.body));
    const cookie=res.headers.get('set-cookie');
    for(const pattern of [/SameSite=Lax/i,/HttpOnly/i,/Secure/i,/Path=\/api\/chantal\/callback/i])assert.match(cookie,pattern);
    const link=new URL(res.body.url),p=link.searchParams;
    assert.equal(link.origin+link.pathname,'https://connect.stripe.com/oauth/authorize');
    assert.equal(p.get('response_type'),'code');
    assert.equal(p.get('client_id'),env.CHANTAL_CONNECT_CLIENT_ID);
    assert.equal(p.get('scope'),'read_write');
    assert.equal(p.get('redirect_uri'),base+'callback');
    assert(p.get('state')?.length>=24);
    assert(!cookie.includes(p.get('state')),'Callback proof and public state must be independent');
    return {state:p.get('state'),cookie:cookie.split(';')[0]};
  }
  // Real cross-site return includes only the narrow Lax callback cookie.
  async function callback(flow,expected,extra={code:authCode}){
    const qs='?'+new URLSearchParams({state:flow.state,...extra});
    const res=await route('callback',undefined,flow.cookie,{},env,qs);
    assert.equal(res.status,303);
    assert.match(res.headers.get('cache-control'),/no-store/);
    assert.match(res.headers.get('set-cookie'),/Max-Age=0/);
    assert.equal(res.headers.get('referrer-policy'),'no-referrer');
    const redirect=new URL(res.headers.get('location'),origin);
    assert.equal(redirect.href,origin+'/chantal/atelier/?stripe='+expected);
  }
  const vip={version:0,action:'publish',price:'27.05',days:7,native:true,url:'',confirmed:true};
  assert.equal((await route('connect',{})).status,401);
  assert.equal((await route('vip',vip)).status,401);
  assert.equal((await route('connect',{},auth,{origin:'https://unknown.invalid'})).status,403);
  const before=await state();
  assert.equal(before.checkoutReady,false);
  assert.equal(before.stripe.configured,true);
  assert.equal(before.stripe.connected,false);
  assert.equal((await route('vip',{...vip,version:before.version},auth)).status,503);
  assert.deepEqual((await offers()).offers,{});

  const cancelled=await start();
  await callback(cancelled,'cancelled',{error:'access_denied'});
  await callback(cancelled,'expired');
  const mismatch=await start();
  await callback({...mismatch,state:'f'.repeat(mismatch.state.length)},'expired');
  await callback({...await start(),cookie:''},'expired');
  const overwritten=await start();
  const recent=await start();
  await callback(overwritten,'expired');
  await callback({...recent,cookie:overwritten.cookie},'expired');
  await callback(recent,'failed',{code:''});
  const timeout=await start();
  Date.now=()=>realNow()+60*60*1000;
  await callback(timeout,'expired');
  Date.now=realNow;
  const revoked=await start();
  await ok('logout',{},auth);
  await callback(revoked,'expired');
  assert.equal(exchanges,0);
  auth=await login();
  for(const overrides of [{scope:'read_only'},{livemode:false},{stripe_user_id:'invalid'}]){
    tokenOverrides=overrides;
    const flow=await start();
    await callback(flow,'failed');
    assert.equal((await state()).stripe.connected,false);
  }
  tokenOverrides={};
  const flow=await start(),calls=exchanges;
  await callback(flow,'connected');
  await callback(flow,'expired');
  assert.equal(exchanges,calls+1);
  const seller={legal:'Chantal Beispiel, Einzelfirma, Musterweg 1, 1234 Beispiel',
    terms:'https://shop.something.ch/terms',confirmed:true};
  delete env.CHANTAL_SELLER;
  delete env.CHANTAL_TERMS_URL;
  assert.equal((await route('profile',seller)).status,401);
  assert((await route('profile',{...seller,confirmed:false},auth)).status>=400);
  assert((await route('profile',{...seller,terms:'http://shop.something.ch/terms'},auth)).status>=400);
  const profile=await ok('profile',seller,auth);
  assert(profile.stripe.connected);
  assert(profile.offers);
  assert(Number.isInteger(profile.version));
  const connected=await state();
  assert.equal(connected.stripe.connected,true);
  for(const field of ['card','twint','payouts','details'])assert.equal(connected.stripe[field],true,field);
  assert.equal(connected.checkoutReady,true);
  tokenOverrides={stripe_user_id:otherId};
  await callback(await start(),'different');
  tokenOverrides={};
  assert.equal((await state()).checkoutReady,true);

  // The artist can save a VIP draft without changing existing live or replay entries.
  const concert=(title,price)=>({title,price,delivery:'Delivery by email',url:'',active:true,native:true,
    salesEnd:new Date(Date.now()+4*3600000).toISOString()});
  const save={version:connected.version,confirmed:true,offers:{
    live:concert('Concert A','9.90'),replay:concert('Concert B','15.50'),
    vip:{price:'',title:'',delivery:'',url:'',active:false,native:false,salesEnd:''}
  }};
  const baseline=await ok('save',save,auth);
  const requestVip=(payload)=>ok('vip',payload,auth);
  const draft=await requestVip({...vip,version:baseline.version,action:'draft',confirmed:false});
  assert.equal(draft.offers.vip.active,false);
  assert.deepEqual(draft.offers.live,save.offers.live);
  assert.deepEqual(draft.offers.replay,save.offers.replay);
  assert(!(await offers()).offers.vip);
  vip.version=draft.version;
  for(const change of [{days:0},{days:91},{days:1.75},{price:'0.49'},{confirmed:false},{version:baseline.version}]){
    assert((await route('vip',{...vip,...change},auth)).status>=400);
  }
  for(const [object,k,invalid] of [[merchant,'country','GB'],[merchant,'id',otherId],
    [merchant.controller.stripe_dashboard,'type','express'],[merchant.controller.fees,'payer','application'],
    [merchant.controller.losses,'payments','application'],[merchant.capabilities,'twint_payments','pending'],
    [merchant,'payouts_enabled',false],[pmc.card,'available',false],[pmc,'livemode',false],
    [pmc,'application','ca_NotThePlatform'],[pmc,'parent',null]]){
    const initial=object[k];object[k]=invalid;
    assert.equal((await state()).checkoutReady,false,k);
    assert((await route('vip',vip,auth)).status>=400,k);
    assert(!(await offers()).offers.vip);
    object[k]=initial;
  }
  const live=await requestVip(vip);
  assert.equal(live.offers.vip.active,true);
  assert(!live.offers.vip.salesEnd);
  assert.equal(live.offers.vip.price,'27.05');
  for(const settings of [
    {...env,CHANTAL_CONNECT_WEBHOOK_SECRET:''},
    {...env,CHANTAL_CONNECT_CLIENT_ID:'ca_AnotherConnectFixture'},
    {...env,CHANTAL_STRIPE_ACCOUNT_ID:otherId}
  ]){
    const masked=await ok('offers',undefined,'',{},settings);
    assert(!masked.offers.vip,'Never sell through a different or incomplete account');
  }
  const visible=await offers();
  assert.equal(visible.offers.vip.native,true);
  assert.equal(visible.seller.legal,seller.legal);
  assert.equal(visible.seller.terms,seller.terms);
  const input=edition=>({edition,ref:(++serial).toString(16).padStart(32,'0'),
    version:visible.version,price:visible.offers[edition].price,locale:'de'});
  const status=ref=>ok('payment-status',{ref});
  for(const [edition,type] of [['live','card'],['replay','twint'],['vip','twint'],['vip','card']]){
    const i=input(edition), count=purchases;
    const checkout=await ok('checkout',i);
    const s=sessions.get('cs_live_'+i.ref);
    assert.equal(checkout.url,s.url);
    assert.equal((await ok('checkout',i)).url,s.url);
    assert.equal(purchases,count+1);
    const intent='pi_'+i.ref;
    const paid={...s,status:'complete',payment_status:'paid',payment_intent:intent,
      custom_fields:edition==='vip'?[{key:'anlass',type:'dropdown',dropdown:{value:'birthday'}}]:[]};
    const pi={id:intent,currency:'chf',status:'succeeded',amount_received:s.amount_total,metadata:s.metadata,
      latest_charge:{paid:true,currency:'chf',amount:s.amount_total,refunded:false,amount_refunded:0,disputed:false,payment_method_details:{type}}};
    paidSessions.set(s.id,{...paid,payment_intent:pi,customer_details:{email:'test@example.invalid'}});
    const event='checkout.session.completed',reads=expandedReads;
    for(const override of [{account:undefined},{account:otherId},{livemode:false}]){
      assert.equal((await hook(event,paid,override)).status,200);
      assert.equal((await status(i.ref)).state,'open');
    }
    assert.equal((await hook(event,paid,{},partial)).status,200);
    assert.equal((await hook(event,paid,{}, {...env,CHANTAL_STRIPE_ACCOUNT_ID:otherId})).status,200);
    assert.equal((await hook(event,{...paid,metadata:{...paid.metadata,shop:'other'}})).status,200);
    assert.equal((await status(i.ref)).state,'open');
    assert.equal(expandedReads,reads);
    if(edition==='live'){
      const saved=pi.metadata;
      pi.metadata={...saved,shop:'other'};
      assert.equal((await hook(event,paid)).status,409);
      assert.equal((await status(i.ref)).state,'open');
      pi.metadata=saved;
    }
    const verifiedReads=expandedReads;
    assert.equal((await hook(event,paid)).status,200);
    assert.equal((await hook(event,paid)).status,200);
    assert.equal(expandedReads,verifiedReads+1);
    const info=await status(i.ref);
    assert.equal(info.state,'paid');
    assert(!JSON.stringify(info).includes('test@example.invalid'));
    await hook('charge.refunded',{payment_intent:intent},{account:otherId});
    for(const type of ['charge.refunded','charge.dispute.created']){
      assert.equal((await hook(type,{payment_intent:intent,metadata:{shop:'other'}})).status,200);
    }
    assert.equal((await status(i.ref)).state,'paid');
  }
  assert.equal((await ok('orders',undefined,auth)).orders.length,4);
  const [first,second]=[...sessions.values()];
  for(const [type,session] of [['charge.refunded',first],['charge.dispute.created',second]]){
    const ref=session.client_reference_id;
    assert.equal((await hook(type,{payment_intent:'pi_'+ref})).status,200);
    assert.equal((await status(ref)).state,'review');
  }
  const paused=await requestVip({action:'pause',version:live.version});
  assert.equal(paused.offers.vip.active,false);
  assert.deepEqual(paused.offers.live,save.offers.live);
  assert.deepEqual(paused.offers.replay,save.offers.replay);
  assert(!(await offers()).offers.vip);
  assert.equal((await route('checkout',input('vip'))).status,409);
  const revoke=(created,account=accountId)=>hook('account.application.deauthorized',
    {id:env.CHANTAL_CONNECT_CLIENT_ID},{created,account});
  await revoke(now(),otherId);
  await revoke(now()-3600);
  assert.equal((await state()).stripe.connected,true);
  assert((await offers()).offers.live);
  assert.equal((await revoke(now())).status,200);
  assert.equal((await state()).stripe.connected,false);
  assert.deepEqual((await offers()).offers,{});
  const lastRef=[...sessions.values()].at(-1).client_reference_id;
  assert.equal((await hook('charge.refunded',{payment_intent:'pi_'+lastRef})).status,200);
  assert.equal((await status(lastRef)).state,'paid');
  await callback(await start(),'connected');
  assert.equal((await state()).checkoutReady,true);
  assert.deepEqual((await offers()).offers,{},'New authorization must not reopen previously paused sales');
  for(const {name} of sql.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'chantal_%'").all()){
    const data=JSON.stringify(sql.prepare('SELECT * FROM "'+name+'"').all());
    assertPrivate(data);
  }
  console.log('Offline Connect tests passed: D1-only Payment Links, authorization, account scope, webhook isolation, 4 checkout paths, VIP draft, publish and pause.');
}finally{
  globalThis.fetch=realFetch;
  Date.now=realNow;
  sql.close();
}
