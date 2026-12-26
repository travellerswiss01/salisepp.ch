// Run with Node 24: node --test tests/almas.test.mjs
// All requests stay in memory. Only the provider's D1 interface is adapted.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {handle,period} from '../functions/_lib/almas.js';
import {onRequest as visitor} from '../functions/api/almas.js';
import {onRequest as operator} from '../functions/api/almas-panel.js';

const schema=readFileSync(new URL('../database/almas.sql',import.meta.url),'utf8');
const origin='https://almas.invalid';
const epoch=Date.parse('2026-12-26T06:00:00Z'); // Midnight in Mexico City.
const day=86400000;
const add=n=>new Date(epoch+n*day).toISOString().slice(0,10);
const id=n=>n.toString(16).padStart(12,'0')+'b'.repeat(20);
const event=(kind,n,extra={})=>({
  consent:true,id:id(n),kind,tour:'monarca',source:'instagram',campaign:'monarca20',
  ...(kind==='click'?{people:2,date:'2027-02-20',pickup:'Metro Oceanía'}:{}),...extra,
});

function adapt(sqlite) {
  function prepare(sql) {
    const stmt=sqlite.prepare(sql);
    let args=[];
    return {
      bind(...values){ args=values; return this; },
      async first(){return stmt.get(...args)??null;},
      async run(){
        if(stmt.columns().length) return {results:stmt.all(...args),meta:{changes:0}};
        const {changes}=stmt.run(...args);
        return {results:[],meta:{changes}};
      }
    };
  }
  async function batch(list) {
    sqlite.exec('BEGIN IMMEDIATE');
    try {
      const out=[];
      for(const item of list)out.push(await item.run());
      sqlite.exec('COMMIT');
      return out;
    } catch(err) {
      sqlite.exec('ROLLBACK');
      throw err;
    }
  }
  return {prepare,batch};
}

function fixture(t) {
  t.mock.timers.enable({apis:['Date'],now:epoch});
  const db=new DatabaseSync(':memory:');
  db.exec(schema);
  t.after(()=>db.close());
  const env={ALMA_DB:adapt(db),ALMA_PANEL_KEY:crypto.randomUUID()};
  const clock=(n,offset=0)=>t.mock.timers.setTime(epoch+n*day+offset);
  const query=(sql,...args)=>db.prepare(sql).all(...args).map(r=>({...r}));
  async function call(panel,body,expect=200,params={}) {
    const headers=new Headers({'Content-Type':'application/json',Origin:origin});
    if(panel)headers.set('Authorization','Bearer '+env.ALMA_PANEL_KEY);
    for(const [name,value] of Object.entries(params.headers||{})) {
      if(value===null)headers.delete(name); else headers.set(name,value);
    }
    const request=new Request(origin+(panel?'/api/almas-panel':'/api/almas'),{
      method:params.method??(body===undefined?'GET':'POST'),headers,
      body:body===undefined?undefined:typeof body==='string'?body:JSON.stringify(body)
    });
    const response=await (panel?operator:visitor)({request,env});
    const data=await response.json();
    assert.equal(response.status,expect,JSON.stringify(data));
    assert.match(response.headers.get('cache-control')||'',/no-store/);
    assert.equal(response.headers.get('referrer-policy'),'no-referrer');
    if(expect>=400)assert.deepEqual(Object.keys(data),['error']);
    return data;
  }
  const admin=(...args)=>call(true,...args);
  const web=(...args)=>call(false,...args);
  const start=(n=0,expect=200)=>admin({action:'start',start:add(n)},expect);
  return {env,db,clock,admin,web,start,query};
}

test('Mexico City clock, 60 inclusive calendar days and leap day',t=>{
  assert.deepEqual(period(null,'2026-12-26'),{start:'',end:'',today:'2026-12-26',status:'ready'});
  assert.equal(period({start:'2028-01-01'},'2028-02-29').end,'2028-02-29');
  assert.equal(period({start:'2028-01-01'},'2028-03-01').status,'ended');
  fixture(t);
  assert.equal(period(null).today,'2026-12-26');
  t.mock.timers.setTime(epoch-1);
  assert.equal(period(null).today,'2026-12-25');
});

test('read-only preview when the database is unavailable, no invented live totals',async t=>{
  const {env,admin,web}=fixture(t);
  delete env.ALMA_DB;
  assert.deepEqual(await web(),{status:'preview'});
  await web(event('visit',1),503);
  await admin(undefined,503);
  await admin({action:'start',start:add(0)},503);
  env.ALMA_DB={prepare(){throw Error('internal diagnostic');}};
  const data=await admin(undefined,503);
  assert.doesNotMatch(data.error,/internal diagnostic/);
});

test('panel operations require the server key, public responses have no report or schedule',async t=>{
  const {env,admin,web}=fixture(t);
  for(const value of [null,'Basic example','Bearer '+crypto.randomUUID(),'Bearer '+'a'.repeat(310)]) {
    const opts={headers:{Authorization:value}};
    await admin(undefined,401,opts);
    await admin({action:'start',start:add(0)},401,opts);
  }
  const key=env.ALMA_PANEL_KEY;
  env.ALMA_PANEL_KEY='short';
  await admin(undefined,401);
  delete env.ALMA_PANEL_KEY;
  await admin(undefined,401);
  env.ALMA_PANEL_KEY=key;
  const req=new Request(origin+'/api/almas-panel?owner=true');
  assert.equal((await handle(req,env,true)).status,401);
  assert.deepEqual(await web(),{status:'ready',today:add(0)});
  assert.equal((await admin()).start,'');
  await web({action:'start',start:add(0)},409);
  assert.equal((await admin()).status,'ready');
});

test('unsafe origins, unsupported methods and malformed JSON fail closed',async t=>{
  const {web,admin,start}=fixture(t);
  const foreign={headers:{Origin:'https://another.invalid'}};
  await admin(undefined,403,foreign);
  await admin({action:'start',start:add(0)},403,foreign);
  await web(undefined,405,{method:'DELETE'});
  await admin(undefined,405,{method:'PATCH'});
  await start();
  await web(event('visit',1),403,foreign);
  await web(event('visit',1),403,{headers:{Origin:null,'Sec-Fetch-Site':'cross-site'}});
  await web(event('visit',1),400,{headers:{'Content-Type':'text/plain'}});
  await web(event('visit',1),400,{headers:{'Content-Length':'1501'}});
  for(const body of ['null','[]','{','false','""','',JSON.stringify({...event('visit',1),other:'ñ'.repeat(900)})]) await web(body,400);
  await admin({action:'clear'},400);
  assert.deepEqual((await admin()).daily,[]);
});

test('start is one-time and bounded, no data before launch, in a pause, or after expiry',async t=>{
  const {admin,web,start,clock}=fixture(t);
  await admin({action:'pause'},409);
  await admin({action:'resume'},409);
  await start(-1,400);await start(366,400);
  for(const start of ['2027-02-29','2027-01-04T00:00:00Z','',null])await admin({action:'start',start},400);
  await web(event('visit',1),409);
  await start(1);
  await start(1,409);
  await start(15,409);
  const scheduled=await admin();
  assert.equal(scheduled.status,'scheduled');
  assert.equal(scheduled.end,add(60));
  clock(1,-1);
  await web(event('visit',1),409);
  clock(1);
  assert.equal((await web()).status,'active');
  await web(event('visit',1));
  await admin({action:'pause'});
  await admin({action:'pause'},409);
  assert.equal((await web()).status,'paused');
  await web(event('click',2),409);
  clock(59);
  await admin({action:'resume'});
  await admin({action:'resume'},409);
  assert.equal((await admin()).end,scheduled.end);
  clock(61,-1);
  await web(event('view',3));
  clock(61);
  assert.equal((await web()).status,'ended');
  await web(event('click',4,{date:''}),409);
  await admin({action:'resume'},409);
  await admin({action:'pause'},409);
  await start(1,409);
  const report=await admin();
  assert.deepEqual(report.daily.map(x=>x.day),[add(60),add(1)]);
  assert.deepEqual(report.leads,[]);
});

test('consent, campaign, known tour, passenger, departure and pickup validation',async t=>{
  const {start,web,admin}=fixture(t);
  await start();
  for (const patch of [
    {consent:'true'},{consent:false},{consent:undefined},{kind:'paid'},{tour:'catalogo'},
    {tour:'unknown'},{source:'email'},{campaign:''},{campaign:'A'},{campaign:'a'.repeat(37)},
    {campaign:'nombre@dominio.mx'},{campaign:'<b>'},{id:'AV-123'},{id:'A'.repeat(32)},
    {people:0},{people:3.2},{people:'2'},{people:31},{date:'2027-02-30'},
    {date:add(-1)},{date:add(731)},{pickup:'home'},{tour:'isla'},{pickup:null}
  ])await web(event('click',1,patch),400);
  await web(event('view',1,{tour:'catalogo'}),400);
  assert.deepEqual((await admin()).daily,[]);
  await web(event('visit',1,{tour:'catalogo',source:'directo'}));
  await web(event('click',2,{pickup:'Metro San Cosme',people:30,date:add(730)}));
  await web(event('click',3,{tour:'holbox',people:1,pickup:'',date:'',campaign:'otra_1-2'}));
  assert.equal((await admin()).leads.length,2);
});

test('ID and folio retries leave one intent and cannot forge confirmations, dates or personal fields',async t=>{
  const {admin,web,start,query}=fixture(t);
  await start();
  const intent=event('click',0xabc,{status:'paid',paid:999,version:8,day:'1999-01-01',name:'Ignored',ref:'AV-INCORRECT'});
  const ref='AV-000000000ABC';
  for(const kind of ['visit','view']){
    const item=event(kind,kind==='visit'?1:2);
    assert.equal((await web(item)).recorded,true);
    assert.equal((await web(item)).recorded,false);
  }
  assert.deepEqual(await web(intent),{ok:true,recorded:true,ref});
  assert.equal((await web({...intent,people:12,source:'otro'})).recorded,false);
  assert.equal((await web({...intent,id:intent.id.slice(0,12)+'c'.repeat(20)})).recorded,false);
  const r=await admin();
  const base={day:add(0),tour:'monarca',source:'instagram',campaign:'monarca20'};
  assert.deepEqual(r.daily,[{...base,visits:1,views:1,clicks:1}]);
  assert.deepEqual(r.leads,[{...base,ref,people:2,date:'2027-02-20',pickup:'Metro Oceanía',status:'click',paid:0,version:1}]);
  assert.equal(JSON.stringify(query('SELECT * FROM av_events')).includes('Ignored'),false);
  assert.deepEqual(await web(),{status:'active',today:add(0)});
});

test('reference period is explicit, independent of scheduling and retained on invalid edits',async t=>{
  const {admin,start}=fixture(t);
  const {baseline}=await admin();
  assert.equal(baseline?.days||0,0,'No historical comparison should exist before setup.');
  const reference={visits:540,bookings:5,days:30,paid:5678.90};
  await admin({action:'baseline',...reference});
  const draft=await admin();
  assert.equal(draft.status,'ready');
  assert.deepEqual(draft.baseline,reference);
  await start(365);
  for(const patch of [{days:0},{days:366},{visits:10000001},{bookings:-1},{visits:null},{bookings:2.5},{paid:1.001},{paid:'1'},{paid:-1},{paid:100000000}])
    await admin({action:'baseline',...reference,...patch},400);
  assert.deepEqual((await admin()).baseline,reference);
  await admin({action:'baseline',...reference,paid:99999999.99});
  assert.equal((await admin()).start,add(365));
});

test('operator receipts are cumulative, versioned, reversible and separate from visitor clicks',async t=>{
  const {admin,web,start,query,clock}=fixture(t);
  await start();
  const click=event('click',9);
  const {ref}=await web(click);
  const edit={action:'lead',ref,status:'received',people:2,paid:0,version:1};
  for(const patch of [{people:0},{people:31},{paid:100},{status:'paid'},{status:'unknown'},{status:'paid',paid:1.001},{ref:'unknown'},{version:0}])
    await admin({...edit,...patch},400);
  await admin({...edit,ref:'AV-000000000000'},409);
  await admin(edit);
  await admin(edit,409);
  await admin({...edit,status:'reserved',version:2});
  await admin({...edit,status:'paid',paid:500.01,version:3});
  clock(1);
  await admin({...edit,status:'paid',paid:2300.05,people:3,version:4});
  await admin({...edit,status:'paid',paid:112,version:4},409);
  assert.equal((await web(click)).recorded,false);
  const rows=(await admin()).leads;
  assert.equal(rows.length,1);
  assert.equal(rows[0].paid,2300.05);
  assert.equal(rows[0].people,3);
  assert.equal(rows[0].day,add(0));
  assert.equal(rows[0].version,5);
  await admin({...edit,status:'cancelled',paid:1,version:5},400);
  await admin({...edit,status:'cancelled',version:5});
  const report=await admin();
  assert.equal(report.leads[0].paid,0);
  assert.equal(report.leads[0].status,'cancelled');
  assert.equal(report.daily[0].clicks,1);
  assert.deepEqual(query('SELECT version,day,status,cents FROM av_changes WHERE ref=? ORDER BY version',ref),[
    {version:2,day:add(0),status:'received',cents:0},
    {version:3,day:add(0),status:'reserved',cents:0},
    {version:4,day:add(0),status:'paid',cents:50001},
    {version:5,day:add(1),status:'paid',cents:230005},
    {version:6,day:add(1),status:'cancelled',cents:0}
  ]);
});

test('a failed change log insert rolls the entire D1 batch back',async t=>{
  const {start,admin,web,db}=fixture(t);
  await start();
  const {ref}=await web(event('click',4));
  db.exec("CREATE TRIGGER reject_change BEFORE INSERT ON av_changes BEGIN SELECT RAISE(ABORT,'simulated storage failure'); END;");
  await admin({action:'lead',ref,version:1,status:'paid',people:2,paid:100},503);
  const [lead]=(await admin()).leads;
  assert.equal(lead.version,1);
  assert.equal(lead.status,'click');
  assert.equal(lead.paid,0);
});
