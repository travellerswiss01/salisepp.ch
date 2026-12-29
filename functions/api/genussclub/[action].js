const ACCESS='a381c21a82714fc93f2ecfc5a73977c9a3a2a5150f398ead1be98b47c2c3c886';
const TABLE='genussclub_v1';
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'}});
const fail=(s,error='')=>reply({ok:false,error},s);
const ok=()=>reply({ok:true});
const now=()=>new Date().toISOString();
const columns=['betrieb','ort','person','mail','telefon','branche','projekt','angebot','status','datum','schritt'];
const sizes=[120,85,100,254,40,60,120,1200,24,10,350];
const str=(v,n)=>typeof v==='string'&&v.trim().length<=n?v.trim():'';
const email=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const SYNC_HASH='df2299a55b9a630b600be79398492e4c7bedc0e5b25a9a1d633fb9e2616fd715';
async function authorized(request,env,sync=false){
 const key=request.headers.get('Authorization')||'';
 const expected=sync?(env.GENUSSCLUB_SYNC_HASH||SYNC_HASH):(env.GENUSSCLUB_KEY_HASH||ACCESS)
 if(sync){
  if(!/^Bearer [a-zA-Z0-9_-]{43,128}$/.test(key)||!/^[a-f0-9]{64}$/.test(expected))return false
  if(expected===ACCESS||expected===env.GENUSSCLUB_KEY_HASH)return false
 }else if(!/^Bearer [a-f0-9]{64}$/.test(key))return false;
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key.slice(7)));
 const digest=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
 return digest===expected
}
// Only original, unedited visitor submissions. No CRM data or notes, even if a
// private contact happens to use the same address. This route never writes.
async function inbox(db,url){
 const after=url.searchParams.get('after')??'0'
 if(!/^\d{1,16}$/.test(after)||!Number.isSafeInteger(Number(after)))return fail(400)
 const existing=await db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name=?").bind(TABLE).first()
 if(!existing)return reply([])
 const result=await db.prepare(`SELECT id,art,zeit,einwilligung,mail,betrieb,ort,person,telefon,branche,projekt,angebot
  FROM ${TABLE} WHERE id>? AND revision=0
   AND (art IN ('Partneranfrage','Genussbrief') OR art GLOB 'Service *')
  ORDER BY id ASC LIMIT 20`).bind(Number(after)).all()
 if(!Array.isArray(result.results)||result.success===false)return fail(503)
 return reply(result.results)
}
async function initialize(db){
 await db.prepare(`CREATE TABLE IF NOT EXISTS ${TABLE} (
 id INTEGER PRIMARY KEY AUTOINCREMENT, art TEXT NOT NULL, mail TEXT NOT NULL, zeit TEXT NOT NULL, einwilligung TEXT NOT NULL,
 betrieb TEXT DEFAULT '', ort TEXT DEFAULT '', person TEXT DEFAULT '', telefon TEXT DEFAULT '', branche TEXT DEFAULT '',
 projekt TEXT DEFAULT '', angebot TEXT DEFAULT '', status TEXT DEFAULT 'neu', datum TEXT DEFAULT '', schritt TEXT DEFAULT '',
 revision INTEGER NOT NULL DEFAULT 0, verlauf TEXT DEFAULT '[]', UNIQUE(art, mail))`).run()
}
const branches=['Hofladen','Käserei','Mosterei','Weingut','Gastronomie','Manufaktur','Rösterei','Bäckerei','Brennerei','Sonstiges'];
const topics=['Betriebsporträt','Geschenkbox','Degustation','Genussbrief','Eigene Idee'];
const services=['Kontakt','Genussbrief abbestellen','Datenauskunft','Daten löschen'];
const invalid=()=>fail(400,'Bitte Eingaben und Einwilligung prüfen.');
function validMail(mail){
 const [local,domain,...extra]=mail.split('@')
 return !!local && !!domain && !extra.length && local.length<=64 &&
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(local) && !/^\.|\.\.|\.$/.test(local) &&
  domain.includes('.') && domain.split('.').every(part=>/^[\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?$/u.test(part))
}
function validField(value,limit,multiline=false){
 if(value===undefined)return true
 if(typeof value!=='string'||value.trim().length>limit)return false
 return !/[\x00-\x1f\x7f-\x9f\u2028\u2029\u202a-\u202e\u2066-\u2069]/u.test(multiline?value.replace(/[\r\n\t]/g,''):value)
}
async function register(db,d){
 const type=d.art,partner=type==='Partneranfrage',service=type==='Service'
 if(!partner&&!service&&type!=='Genussbrief'||d.ok!==true||d.website!==''||!validField(d.email,254))return invalid()
 const mail=str(d.email,254).toLowerCase()
 if(!validMail(mail))return fail(400,'Bitte eine gültige E-Mail-Adresse eingeben.')
 if((partner||service)&&(!validField(d.projekt,120)||!validField(d.angebot,700,true)))return invalid()
 const projekt=str(d.projekt,120),angebot=str(d.angebot,700)
 const person=str(d.person,100),betrieb=str(d.betrieb,120),ort=str(d.ort,85),telefon=str(d.telefon,40),branche=str(d.branche,60)
 if(partner){
  if(!validField(d.person,100)||!validField(d.betrieb,120)||!validField(d.ort,85)||!validField(d.telefon,40)||!validField(d.branche,60))return invalid()
  if([person,betrieb,ort].some(v=>v.length<2)||!branches.includes(branche)||!topics.includes(projekt))return invalid()
  if(telefon&&(!/^[0-9+() .\/-]+$/.test(telefon)||telefon.replace(/\D/g,'').length<5))return fail(400,'Bitte die Telefonnummer prüfen oder das Feld leer lassen.')
 }
 if(service&&!services.includes(projekt))return invalid()
 const art=service?'Service '+crypto.randomUUID():type
 const consent=partner?'Unverbindliche Partneranfrage mit Kontaktaufnahme. CHF 49 pro Monat bei Abschluss. Keine Bestellung oder Zahlung.':service?'Anliegen bearbeiten.':'Monatlicher Genussbrief per E-Mail.'
 const values=[art,mail,now(),consent,partner?betrieb:service?projekt:'',partner?ort:'',partner?person:'',partner?telefon:'',partner?branche:'',service||partner?projekt:'',service||partner?angebot:'',partner?'Anfrage persönlich beantworten':service?'Anliegen bearbeiten':'']
 await initialize(db)
 // Never overwrite an earlier request or reveal whether the address is known.
 // A retry of the same service request should not create multiple tasks.
 const insert='INSERT INTO '+TABLE+' (art,mail,zeit,einwilligung,betrieb,ort,person,telefon,branche,projekt,angebot,schritt)'
 const result=service
  ?await db.prepare(insert+' SELECT ?,?,?,?,?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM '+TABLE+" WHERE art LIKE 'Service %' AND mail=? AND projekt=? AND angebot=? AND zeit>=?)").bind(...values,mail,projekt,angebot,new Date(Date.now()-120000).toISOString()).run()
  :await db.prepare(insert+' VALUES (?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(art,mail) DO NOTHING').bind(...values).run()
 if(result.success===false)throw new Error('D1')
 return ok()
}
async function save(db,d){
 const {id,revision}=d;
 if(!Number.isSafeInteger(id)||!Number.isSafeInteger(revision)||id< -10)return fail(400)
 const p=Object.fromEntries(columns.map((k,i)=>[k,str(d[k],sizes[i])]))
 p.mail=p.mail.toLowerCase()
 if(p.betrieb.length<2||p.mail&&!email(p.mail)||!/^[0-9+() .\/-]*$/.test(p.telefon)||!['neu','Im Gespräch','Kontaktiert','Partner','Angebot','Später','Absage','Erledigt'].includes(p.status))return fail(400,'Bitte die Kontaktdaten prüfen.')
 if(p.datum&&(!/^\d{4}-\d{2}-\d{2}$/.test(p.datum)||!p.schritt))return fail(400,'Bitte einen nächsten Schritt zum Datum angeben.')
 const before=id>0?await db.prepare(`SELECT * FROM ${TABLE} WHERE id=? AND art!='Genussbrief'`).bind(id).first():null
 const conflict=()=>fail(409,'Der Kontakt wurde schon erfasst oder geändert. Bitte neu laden.')
 if(id>0&&(!before||before.revision!==revision))return conflict()
 const history=JSON.parse(before?.verlauf||'[]')
 const time=now(),note=[!before?'Erfasst · '+p.status:before.status!==p.status?'Status · '+p.status:'',(before?.schritt||'')!==p.schritt||(before?.datum||'')!==p.datum?(p.schritt?'Nächster Schritt · '+p.schritt+' '+p.datum:'Schritt abgeschlossen'):'',str(d.notiz,2500)].filter(Boolean).join('\n')
 if(note)history.unshift({date:time,text:note})
 const v=columns.map(k=>p[k])
 if(before){
 const result=await db.prepare(`UPDATE ${TABLE} SET ${columns.map(k=>k+'=?').join(',')},verlauf=?,revision=revision+1 WHERE id=? AND revision=? AND art!='Genussbrief'`).bind(...v,JSON.stringify(history),id,revision).run()
 return result.meta.changes?reply({id}):conflict()
 }
 if(p.mail&&await db.prepare(`SELECT id FROM ${TABLE} WHERE mail=? AND art!='Genussbrief'`).bind(p.mail).first())return conflict()
 const art=id<0?'Vorschlag'+id:'Kontakt '+crypto.randomUUID()
 const inserted=await db.prepare(`INSERT INTO ${TABLE} (${columns.join(',')},art,zeit,einwilligung,verlauf,revision) VALUES (${columns.map(()=>'?').join(',')},?,?,?,?,1) ON CONFLICT(art,mail) DO NOTHING`).bind(...v,art,time,'Intern erfasst',JSON.stringify(history)).run()
 return inserted.meta.changes?reply({id:inserted.meta.last_row_id}):conflict()
}
// Enforce the byte limit even on streamed requests without Content-Length.
async function readJson(request,max){
 if(Number(request.headers.get('Content-Length'))>max)return fail(413)
 if(!request.body)return invalid()
 const reader=request.body.getReader(),bytes=new Uint8Array(max)
 let length=0
 try{
  while(true){
   const {done,value}=await reader.read()
   if(done)break
   if(value.length>max-length){await reader.cancel();return fail(413)}
   bytes.set(value,length)
   length+=value.length
  }
  const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,length)))
  return data&&typeof data==='object'&&!Array.isArray(data)?data:invalid()
 }catch{return invalid()}finally{reader.releaseLock()}
}
export async function onRequest({request,env,params}){
 try{
  const {action}=params
  const url=new URL(request.url)
  if(!['status','anmelden','intern','eingang'].includes(action))return fail(404)
  if(request.headers.get('Sec-Fetch-Site')==='cross-site'||request.headers.has('Origin')&&request.headers.get('Origin')!==url.origin)return fail(403)
  if(action==='intern'&&!await authorized(request,env))return fail(401)
  if(action==='eingang'&&!await authorized(request,env,true))return fail(401)
  const db=env.GENUSSCLUB_DB||env.HOUSE_SHORT_DB
  if(!db)return fail(503)
  if(action==='eingang')return request.method==='GET'?await inbox(db,url):fail(405)
  if(action==='status'&&request.method==='GET'){
   await db.prepare('SELECT 1').first()
   return ok()
  }
  if(action==='intern'&&request.method==='GET'){
   await initialize(db)
   const {results}=await db.prepare(`SELECT id,art,zeit,einwilligung,${columns.join(',')},verlauf,revision FROM ${TABLE} WHERE art!='Genussbrief' ORDER BY id DESC`).all()
   return reply(results)
  }
  if(request.method!=='POST'||action==='status')return fail(405)
  if(request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json')return fail(415)
  const data=await readJson(request,action==='intern'?16000:6000)
  if(data instanceof Response)return data
  if(action==='anmelden')return await register(db,data)
  await initialize(db)
  return await save(db,data)
 }catch{return fail(503,'Speichern oder Abrufen zurzeit nicht möglich. Bitte später nochmals versuchen.')}
}
