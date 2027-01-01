// One private invitation, one commission. Only the two grant digests are public.
// Rotate a link by setting its replacement SHA-256 digest in the Pages environment.
const clientDigest = '48689e9bce405449681c210190c8248b377e2449f4dfff3ac0df22254d5be813';
const ownerDigest = 'a3113324f42c2e03c7d0829aa312394747d573f77f272d50e97d2f6f47e5c5cb';
// The first offer is retired. Never change an existing V1 record.
const table = 'salisepp_newindia_v1';
const ddl = `CREATE TABLE IF NOT EXISTS ${table} (
  id INTEGER PRIMARY KEY CHECK(id=1), reference TEXT NOT NULL, createdAt TEXT NOT NULL,
  requestId TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL,
  version TEXT NOT NULL, amountCents INTEGER NOT NULL CHECK(amountCents=49000),
  currency TEXT NOT NULL CHECK(currency='EUR'), terms TEXT NOT NULL, acceptance TEXT NOT NULL
)`;
// One row per invitation. Publication inserts the row once, acceptance changes
// its empty order columns once. Store the exact terms at publication time.
const current = 'salisepp_newindia_v2';
const createCurrent = `CREATE TABLE IF NOT EXISTS ${current} (
  id INTEGER PRIMARY KEY CHECK(id=1), publishedAt TEXT NOT NULL, version TEXT NOT NULL,
  amountCents INTEGER NOT NULL CHECK(amountCents BETWEEN 0 AND 48900 AND amountCents % 100=0),
  currency TEXT NOT NULL CHECK(currency='EUR'),
  languages TEXT NOT NULL CHECK(languages IN ('ne','tharu','both','it-en')),
  terms TEXT NOT NULL, acceptance TEXT NOT NULL,
  reference TEXT, createdAt TEXT, requestId TEXT, name TEXT, email TEXT,
  CHECK((reference IS NULL AND createdAt IS NULL AND requestId IS NULL AND name IS NULL AND email IS NULL)
    OR (reference IS NOT NULL AND createdAt IS NOT NULL AND requestId IS NOT NULL AND name IS NOT NULL AND email IS NOT NULL))
)`;
const languageTerms = {
  ne: 'Menù anche in nepalese incluso.',
  tharu: 'Menù anche in nepalese e saluto in tharu concordato insieme inclusi.',
  both: 'Sito anche in nepalese e tharu incluso, con la collaborazione di New India.',
  'it-en': 'Altre lingue da concordare separatamente.'
};
function publication({amountCents,languages}) {
  const euros=amountCents/100;
  const version=`NI-2-${euros}-${languages}`;
  const price=euros===0 ? 'Offerta gratuita (0 EUR)' : `Totale ${euros} EUR una tantum su fattura`;
  const terms=`New India, Via Antonio Ceci 56, Pisa. Sito in italiano e inglese. ${languageTerms[languages]} Foto, menù e prezzi confermati, riepilogo al tavolo, richiesta da asporto via e-mail, orari, telefono, mappa e link a TheFork. Collegamento a ristorantenewindiapisa.com se disponibile e accessibile. Contenuti e data di consegna da concordare. Pubblicazione dopo approvazione. ${price}, nessun canone SALISEPP. Rinnovo dominio e servizi di terzi esclusi.`;
  const consent=euros===0 ? 'a titolo gratuito (0 €).' : `e mi impegno a pagare ${euros} €.`;
  const acceptance=`Confermo di poter rappresentare New India. Accetto il preventivo ${version} ${consent}`;
  return {version,terms,acceptance,amountCents,languages};
}
const reply = (data,status=200) => Response.json(data,{status,headers:{
  'Cache-Control':'private, no-store', 'X-Robots-Tag':'noindex, nofollow',
  'X-Content-Type-Options':'nosniff', 'Cross-Origin-Resource-Policy':'same-origin',
  'Vary':'Authorization, X-NI-View'
}});
const fail = status => reply({ok:false},status);
const hosts = new Set(['https://www.salisepp.ch','https://salisepp.ch']);
async function grant(request,env) {
  const auth = request.headers.get('Authorization');
  if(auth === null) return 'guest';
  const token = /^Bearer ([A-Za-z0-9_-]{32})$/.exec(auth)?.[1];
  if(!token) return '';
  const bytes = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));
  const hash = Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
  if(hash === (env.NI_CUSTOMER_SHA256 || clientDigest)) return 'client';
  if(hash === (env.NI_OWNER_SHA256 || ownerDigest)) return 'owner';
  return '';
}
async function requestData(request,role) {
  const reader = request.body?.getReader();
  if(!reader) return null;
  try {
    let n=0;
    const bytes=new Uint8Array(3072);
    for(;;) {
      const {done,value}=await reader.read();
      if(done) break;
      if(n + value.length > bytes.length){await reader.cancel();return null}
      bytes.set(value,n);n+=value.length;
    }
    const input=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,n)));
    if(!input || typeof input!=='object' || Array.isArray(input)) return null;
    if(role==='owner'){
      const {amountCents,languages}=input;
      if(input.publish!==true || Object.keys(input).some(k=>!['publish','amountCents','languages'].includes(k))
        || !Number.isInteger(amountCents) || amountCents<0 || amountCents>48900 || amountCents%100!==0
        || typeof languages!=='string' || !Object.hasOwn(languageTerms,languages)) return null;
      return publication({amountCents,languages});
    }
    if(typeof input.version!=='string' || input.accepted!==true || input.companyWebsite!=='' ||
       Object.keys(input).some(k=>!['version','accepted','requestId','name','email','companyWebsite'].includes(k))) return null;
    const {name,email,requestId}=input;
    if(typeof name!=='string' || typeof email!=='string' || typeof requestId!=='string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId) ||
      /[<>\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(name+email) ||
      name.trim().length<2 || name.length>100 || !/\p{L}/u.test(name) ||
      email.length>180 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/u.test(email.trim())) return null;
    return {version:input.version,name:name.trim().normalize('NFC'),email:email.trim(),requestId};
  } catch {return null} finally {reader.releaseLock()}
}
function result(row,role,status=200){
  if(!row) return reply({ok:true,offer:null,order:null},status);
  const {reference,createdAt,amountCents,currency,version}=row;
  const offer={version,amountCents,currency,languages:row.languages??'it-en'};
  const order=reference ? {reference,createdAt,amountCents,currency,version} : null;
  if(order && role==='owner') Object.assign(order,{name:row.name,email:row.email,terms:row.terms,acceptance:row.acceptance});
  return reply({ok:true,offer,order},status);
}
export async function onRequest({request,env}) {
  try {
    const {origin}=new URL(request.url);
    const header=request.headers.get('Origin');
    if(!hosts.has(origin) || (header!==null && header!==origin) ||
       request.headers.get('Sec-Fetch-Site')==='cross-site') return fail(403);
    if(!['POST','GET'].includes(request.method)) return fail(405);
    const role=await grant(request,env);
    if(!role) return fail(401);
    if(request.headers.has('X-NI-View') && request.headers.get('X-NI-View')!==role) return fail(403);
    const post=request.method==='POST';
    if(post && (role==='guest' || header!==origin)) return fail(403);
    if(post && role==='owner' && request.headers.get('X-NI-View')!=='owner') return fail(403);
    const db=env.GENUSSCLUB_DB || env.HOUSE_SHORT_DB;
    if(!db) return fail(503);
    if(role==='guest'){
      await db.prepare('SELECT 1').first();
      return reply({ok:true});
    }
    if(post && request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json') return fail(415);
    if(post && Number(request.headers.get('Content-Length'))>3072) return fail(413);
    const data=post ? await requestData(request,role) : null;
    if(post && !data) return fail(400);
    if((await db.prepare(ddl).run()).success===false) return fail(503);
    const previous=await db.prepare(`SELECT * FROM ${table} WHERE id=1`).first();
    if(previous) return post ? fail(409) : result(previous,role);
    if((await db.prepare(createCurrent).run()).success===false) return fail(503);
    const read=()=>db.prepare(`SELECT * FROM ${current} WHERE id=1`).first();
    if(!post) return result(await read(),role);
    if(role==='owner'){
      const stored=await db.prepare(`INSERT INTO ${current}
         (id,publishedAt,version,amountCents,currency,languages,terms,acceptance)
         SELECT 1,?,?,?,'EUR',?,?,? WHERE NOT EXISTS(SELECT 1 FROM ${table} WHERE id=1)
         ON CONFLICT(id) DO NOTHING`)
        .bind(new Date().toISOString(),data.version,data.amountCents,data.languages,data.terms,data.acceptance).run();
      if(stored.success===false) return fail(503);
      const row=await read();
      if(!row || row.version!==data.version) return fail(409);
      return result(row,role,stored.meta?.changes===1?201:200);
    }
    const reference='NI-'+crypto.randomUUID().slice(0,8).toUpperCase();
    const saved=await db.prepare(`UPDATE ${current}
        SET reference=?,createdAt=?,requestId=?,name=?,email=?
        WHERE id=1 AND version=? AND reference IS NULL AND NOT EXISTS(SELECT 1 FROM ${table} WHERE id=1)`)
      .bind(reference,new Date().toISOString(),data.requestId,data.name,data.email,data.version).run();
    if(saved.success===false) return fail(503);
    const row=await read();
    if(!row || row.version!==data.version || row.requestId!==data.requestId ||
        row.name!==data.name || row.email!==data.email) return fail(409);
    return result(row,role,saved.meta?.changes===1?201:200);
  } catch {return fail(503)}
}
