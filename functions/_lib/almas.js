// Cloudflare Pages and the private preview run the same pilot. The clock is server-side.
const SOURCES = ['instagram','facebook','whatsapp','directo','otro'];
const TRIPS = ['monarca','merida','holbox','isla','taxco','zipolite'];
const STATES = ['click','received','reserved','paid','cancelled'];
const zone = new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'});
const localDay = () => zone.format(new Date());
const dateValid = d => typeof d==='string' && /^\d{4}-\d\d-\d\d$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10)===d;
const addDays = (d,n) => new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
const money = n => typeof n==='number' && n>=0 && n<=99999999.99 && Math.abs(n*100-Math.round(n*100))<.00001;
const integer = (n,a=0,b=10000000) => Number.isInteger(n) && n>=a && n<=b;
const reply = (data,status=200) => Response.json(data,{status,headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'}});
const fail = (error='Revisa los datos.',status=400) => reply({error},status);
const conflict = () => fail('Otro cambio ya se guardó. Actualiza el panel e inténtalo de nuevo.',409);
const offline = () => fail('El panel aún no está conectado. La vista previa no guarda datos.',503);
const uuid = /^[a-f0-9]{32}$/;
export function period(row,today=localDay()){
 const start=row?.start||'',end=start?addDays(start,59):'';
 const status=!start?'ready':today>end?'ended':row.paused?'paused':today<start?'scheduled':'active';
 return {start,end,today,status};
}
async function authorized(request,env){
 const key=env.ALMA_PANEL_KEY;
 if(typeof key!=='string'||key.length<32)return false;
 const secret=request.headers.get('Authorization')||'';
 if(!secret.startsWith('Bearer ')||secret.length>300)return false;
 const digest=async x=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x)));
 const [a,b]=await Promise.all([digest(secret.slice(7)),digest(key)]);
 let diff=0; for(let i=0;i<a.length;i++)diff|=a[i]^b[i];
 return diff===0;
}
async function readJson(request){
 if(!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type')||''))return null;
 if(Number(request.headers.get('Content-Length'))>1500||!request.body)return null;
 const reader=request.body.getReader(),decoder=new TextDecoder();
 let size=0,txt='';
 try{
  for(;;){
   const {value,done}=await reader.read(); if(done)break;
   if((size+=value.length)>1500){await reader.cancel();return null}
   txt+=decoder.decode(value,{stream:true});
  }
  const data=JSON.parse(txt+decoder.decode());
  return data && typeof data==='object' && !Array.isArray(data)?data:null;
 }catch{return null}
}
async function report(db,window,row){
 const [days,refs]=await db.batch([
  db.prepare("SELECT day,tour,source,campaign,sum(kind='visit') visits,sum(kind='view') views,sum(kind='click') clicks FROM av_events GROUP BY day,tour,source,campaign ORDER BY day DESC"),
  db.prepare("SELECT ref,day,tour,source,campaign,people,date,pickup,status,cents/100.0 paid,version FROM av_events WHERE kind='click' ORDER BY day DESC,rowid DESC")
 ]);
 return reply({...window,baseline:{visits:0,bookings:0,paid:0,days:0,...JSON.parse(row?.baseline||'{}')},daily:days.results,leads:refs.results});
}
async function action(db,window,p){
 const {today,start,status}=window;
 let result;
 switch(p.action){
  case 'start':
   if(start)return conflict();
   if(!dateValid(p.start)||p.start<today||p.start>addDays(today,365))return fail('Elige hoy o una fecha dentro de los próximos 365 días.');
   result=await db.prepare("INSERT INTO av_config(id,start) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET start=excluded.start WHERE av_config.start=''").bind(p.start).run();
   break;
  case 'pause':
  case 'resume': {
   const pause=Number(p.action==='pause');
   if(!start||status==='ended')return conflict();
   result=await db.prepare('UPDATE av_config SET paused=? WHERE id=1 AND paused<>?').bind(pause,pause).run();
   break;
  }
  case 'baseline': {
   const {visits,bookings,days,paid}=p;
   if(!integer(visits)||!integer(bookings)||!integer(days,1,365)||!money(paid))return fail();
   result=await db.prepare('INSERT INTO av_config(id,baseline) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET baseline=excluded.baseline').bind(JSON.stringify({visits,bookings,days,paid})).run();
   break;
  }
  case 'lead':{
   const {ref,version,people,status:next,paid}=p;
   if(typeof ref!=='string'||!/^AV-[0-9A-F]{12}$/.test(ref)||!integer(version,1)||!integer(people,1,30)||!STATES.includes(next)||!money(paid)||(next==='paid')!==(paid>0))return fail('Verifica folio, estado, personas e importe cobrado.');
   [result]=await db.batch([
    db.prepare("UPDATE av_events SET status=?,cents=?,people=?,version=version+1 WHERE ref=? AND version=? AND kind='click'").bind(next,Math.round(100*paid),people,ref,version),
    db.prepare('INSERT INTO av_changes(ref,version,day,status,cents,people) SELECT ref,version,?,status,cents,people FROM av_events WHERE ref=? AND version=? AND changes()=1').bind(today,ref,version+1)
   ]);
   break;
  }
  default:return fail();
 }
 return result.meta.changes===1?reply({ok:true}):conflict();
}
async function record(db,w,p){
 if(w.status!=='active')return fail('El piloto no está activo.',409);
 const {kind,tour,source,campaign}=p;
 if(p.consent!==true||!['visit','view','click'].includes(kind)||(!TRIPS.includes(tour)&&!(kind==='visit'&&tour==='catalogo'))||
 !SOURCES.includes(source)||typeof campaign!=='string'||!/^[a-z0-9_-]{1,36}$/.test(campaign)||typeof p.id!=='string'||!uuid.test(p.id))return fail();
 let ref=null, people=null,date=null,pickup=null;
 if(kind==='click'){
  ({people,date,pickup}=p);
  if(!integer(people,1,30)||!(date===''||dateValid(date)&&date>=w.today&&date<=addDays(w.today,730))||
    !(pickup===''||tour==='monarca'&&['Metro Oceanía','Metro San Cosme'].includes(pickup)))return fail();
  ref='AV-'+p.id.slice(0,12).toUpperCase();
 }
 // One anonymous event ID per stage. Retries can never mutate a confirmed record.
 const result=await db.prepare(`INSERT INTO av_events(id,day,kind,tour,source,campaign,ref,people,date,pickup,status)
 SELECT ?,?,?,?,?,?,?,?,?,?,? FROM av_config WHERE id=1 AND paused=0 AND start=? ON CONFLICT DO NOTHING`).bind(p.id,w.today,kind,tour,source,campaign,ref,people,date,pickup,ref?'click':null,w.start).run();
 return reply({ok:true,recorded:result.meta.changes===1,ref});
}
export async function handle(request,env,panel=false,owner=false){
 const url=new URL(request.url);
 if(!['GET','POST'].includes(request.method))return fail('Método no permitido.',405);
 if(request.headers.has('origin')&&request.headers.get('origin')!==url.origin)return fail('Origen no permitido.',403);
 if(request.method==='POST'&&request.headers.get('sec-fetch-site')==='cross-site')return fail('Origen no permitido.',403);
 if(panel && !owner && !(await authorized(request,env)))return fail('Acceso restringido. Verifica tu clave.',401);
 const db=env.ALMA_DB;
 if(!db)return !panel&&request.method==='GET'?reply({status:'preview'}):offline();
 try{
  const row=await db.prepare('SELECT * FROM av_config WHERE id=1').first();
  const w=period(row);
  if(request.method==='GET')return panel?await report(db,w,row):reply({status:w.status,today:w.today});
  const p=await readJson(request);
  if(!p)return fail();
  return panel?await action(db,w,p):await record(db,w,p);
 }catch{return offline()}
}
