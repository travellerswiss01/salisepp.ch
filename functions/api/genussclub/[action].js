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
async function authorized(request,env){
 const key=request.headers.get('Authorization')||'';
 if(!/^Bearer [a-f0-9]{64}$/.test(key))return false;
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key.slice(7)));
 const digest=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
 return digest===(env.GENUSSCLUB_KEY_HASH||ACCESS)
}
async function initialize(db){
 await db.prepare(`CREATE TABLE IF NOT EXISTS ${TABLE} (
 id INTEGER PRIMARY KEY AUTOINCREMENT, art TEXT NOT NULL, mail TEXT NOT NULL, zeit TEXT NOT NULL, einwilligung TEXT NOT NULL,
 betrieb TEXT DEFAULT '', ort TEXT DEFAULT '', person TEXT DEFAULT '', telefon TEXT DEFAULT '', branche TEXT DEFAULT '',
 projekt TEXT DEFAULT '', angebot TEXT DEFAULT '', status TEXT DEFAULT 'neu', datum TEXT DEFAULT '', schritt TEXT DEFAULT '',
 revision INTEGER NOT NULL DEFAULT 0, verlauf TEXT DEFAULT '[]', UNIQUE(art, mail))`).run()
}
async function register(db,d){
 const type=d.art,mail=str(d.email,254).toLowerCase(),projekt=str(d.projekt,120),angebot=str(d.angebot,700);
 if(d.ok!==true||d.website!==''||!email(mail)||!['Partneranfrage','Genussbrief','Service'].includes(type))return fail(400)
 const partner=type==='Partneranfrage',service=type==='Service';
 const person=str(d.person,100),betrieb=str(d.betrieb,120),ort=str(d.ort,85),telefon=str(d.telefon,40),branche=str(d.branche,60)
 if(partner&&([person,betrieb,ort].some(v=>v.length<2)||!['Hofladen','Käserei','Mosterei','Weingut','Gastronomie','Manufaktur','Rösterei','Bäckerei','Brennerei','Sonstiges'].includes(branche)||!['Betriebsporträt','Geschenkbox','Degustation','Genussbrief','Eigene Idee'].includes(projekt)||!/^[0-9+() .\/-]*$/.test(telefon)))return fail(400)
 if(service&&!['Kontakt','Genussbrief abbestellen','Datenauskunft','Daten löschen'].includes(projekt))return fail(400)
 const art=service?'Service '+crypto.randomUUID():type
 const consent=partner?'Unverbindliche Partneranfrage mit Kontaktaufnahme, CHF 49 pro Monat.':service?'Anliegen bearbeiten.':'Monatlicher Genussbrief per E-Mail.'
 const values=[art,mail,now(),consent,partner?betrieb:service?projekt:'',partner?ort:'',partner?person:'',partner?telefon:'',partner?branche:'',service||partner?projekt:'',service||partner?angebot:'',partner?'Anfrage persönlich beantworten':service?'Anliegen bearbeiten':'']
 await db.prepare(`INSERT INTO ${TABLE} (art,mail,zeit,einwilligung,betrieb,ort,person,telefon,branche,projekt,angebot,schritt) VALUES (?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(art,mail) DO NOTHING`).bind(...values).run()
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
export async function onRequest({request,env,params}){
 try{
 const {action}=params
 const url=new URL(request.url)
 if(!['status','anmelden','intern'].includes(action))return fail(404)
 if(request.headers.get('Sec-Fetch-Site')==='cross-site'||request.headers.has('Origin')&&request.headers.get('Origin')!==url.origin)return fail(403)
 if(action==='intern'&&!await authorized(request,env))return fail(401)
 const db=env.GENUSSCLUB_DB||env.HOUSE_SHORT_DB
 if(!db)return fail(503)
 if(action==='status'&&request.method==='GET'){
 await db.prepare('SELECT 1').first()
 return ok()
 }
 if(action==='intern'&&request.method==='GET'){
 await initialize(db)
 const {results}=await db.prepare(`SELECT id,art,zeit,${columns.join(',')},verlauf,revision FROM ${TABLE} WHERE art!='Genussbrief' ORDER BY id DESC`).all()
 return reply(results)
 }
 if(request.method!=='POST'||action==='status')return fail(405)
 if(!request.headers.get('Content-Type')?.startsWith('application/json'))return fail(415)
 const max=action==='intern'?16000:6000
 if(Number(request.headers.get('Content-Length'))>max)return fail(413)
 const body=await request.text();if(body.length>max)return fail(413)
 let d;try{d=JSON.parse(body)}catch{return fail(400)}
 if(!d||typeof d!=='object')return fail(400)
 await initialize(db)
 return action==='intern'?await save(db,d):await register(db,d)
 }catch{return fail(503)}
}
