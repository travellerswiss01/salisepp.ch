// Private handover for the two people using the studio card. No public media URLs.
// Large originals stay with SwissTransfer. The small test inbox has a fixed ceiling.
const LIMIT=64000000, CAP=96000000, PART=480000, DAY=86400000;
const table='CREATE TABLE IF NOT EXISTS chantal_drop_v1 (id TEXT PRIMARY KEY, label TEXT NOT NULL, bytes INTEGER NOT NULL, url TEXT UNIQUE, made INTEGER NOT NULL, expires INTEGER NOT NULL, done INTEGER NOT NULL DEFAULT 0)';
const data='CREATE TABLE IF NOT EXISTS chantal_chunk_v1 (id TEXT NOT NULL, n INTEGER NOT NULL, part TEXT NOT NULL, PRIMARY KEY (id,n))';
const token=/^[a-f0-9]{32}$/;
const uuid=()=>crypto.randomUUID().replaceAll('-','');
const validUrl=/^https:\/\/(?:www\.)?swisstransfer\.com\/(?:[a-z]{2}\/)?d\/[a-z\d_-]{16,128}\/?$/i;
const validName=/^[^\/\\<>\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]{1,140}\.(?:insv|lrv|mp4|mov|m4v|webm|wav|aac|mp3|m4a|flac|360|osv|mkv|avi|aiff?)$/i;
function response(bytes,code=200){
 return new Response(bytes,{status:code,headers:{'Content-Type':'application/octet-stream','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Disposition':'attachment','Cross-Origin-Resource-Policy':'same-origin'}})
}
async function bounded(req,max){
 const len=req.headers.get('content-length');
 if(!req.body || (len!==null&&(!/^\d+$/.test(len)||Number(len)>max)))return;
 const reader=req.body.getReader(), out=new Uint8Array(len===null?max:Number(len));
 let i=0;
 for(;;){
  const {done,value}=await reader.read();
  if(done)return len===null?out.subarray(0,i):i===out.byteLength?out:null;
  if(i+value.length>out.length){await reader.cancel();return}
  out.set(value,i);i+=value.length
 }
}
function encode(buf){
 let raw='';
 for(let i=0;i<buf.length;i+=16000)raw+=String.fromCharCode(...buf.subarray(i,i+16000));
 return btoa(raw)
}
const decode=part=>Uint8Array.from(atob(part),c=>c.charCodeAt(0));
export async function upload(req,db,reply){
 const fail=(status,error)=>reply({error},status);
 const url=new URL(req.url),now=Date.now();
 if(req.method!=='POST'||req.headers.get('Origin')!==url.origin||req.headers.get('X-Atelier')!=='1')return fail(403,'origin');
 const mode=url.searchParams.get('do');
 const type=req.headers.get('Content-Type')?.split(';')[0];
 const st=(q,...args)=>args.length?db.prepare(q).bind(...args):db.prepare(q);
 if(!['list','add','begin','put','finish','get','remove'].includes(mode))return fail(400,'action');
 const binary=mode==='put';
 if(type!==(binary?'application/octet-stream':'application/json'))return fail(415,'type');
 const bytes=await bounded(req,binary?PART:2048);
 if(!bytes)return fail(413,'limit');
 let body={};
 if(!binary)try{body=JSON.parse(new TextDecoder().decode(bytes));if(!body||typeof body!=='object')throw Error()}catch{return fail(400,'json')}
 if(['list','add','begin'].includes(mode)){
  await db.batch([st(table),st(data),
   st('DELETE FROM chantal_chunk_v1 WHERE id IN (SELECT id FROM chantal_drop_v1 WHERE expires<=?)',now),
   st('DELETE FROM chantal_drop_v1 WHERE expires<=?',now)]);
  if(mode==='list'){
   const {results}=await st('SELECT id,label,bytes,url,made,expires FROM chantal_drop_v1 WHERE done=1 AND expires>? ORDER BY made DESC',now).all();
   return reply({items:results,limit:LIMIT,part:PART})
  }
  const id=uuid();
  if(mode==='add'){
   if(typeof body.url!=='string'||!validUrl.test(body.url))return fail(422,'link');
   await st("INSERT OR IGNORE INTO chantal_drop_v1 (id,label,bytes,url,made,expires,done) SELECT ?,'Konzertaufnahme',0,?,?,?,1 WHERE (SELECT COUNT(*) FROM chantal_drop_v1 WHERE url IS NOT NULL)<32",id,body.url,now,now+7*DAY).run();
   const saved=await st('SELECT id FROM chantal_drop_v1 WHERE url=? AND done=1',body.url).first();
   return saved?reply({ok:true,id:saved.id}):fail(409,'full')
  }
  if(typeof body.name!=='string'||!validName.test(body.name)||!Number.isSafeInteger(body.size)||body.size<1||body.size>LIMIT)return fail(422,'file');
  const res=await st('INSERT INTO chantal_drop_v1 (id,label,bytes,made,expires) SELECT ?,?,?,?,? WHERE (SELECT coalesce(sum(bytes),0) FROM chantal_drop_v1)<=? AND (SELECT count(*) FROM chantal_drop_v1 WHERE url IS NULL)<40',id,body.name,body.size,now,now+3600000,CAP-body.size).run();
  return res.meta.changes?reply({id,part:PART}):fail(409,'full')
 }
 const id=binary?req.headers.get('X-Clip'):body.id;
 if(typeof id!=='string'||!token.test(id))return fail(422,'id');
 const file=await st('SELECT * FROM chantal_drop_v1 WHERE id=? AND expires>?',id,now).first();
 if(!file)return fail(404,'missing');
 if(mode==='remove'){
  await db.batch([st('DELETE FROM chantal_chunk_v1 WHERE id=?',id),st('DELETE FROM chantal_drop_v1 WHERE id=?',id)]);
  return reply({ok:true})
 }
 if(file.url)return fail(409,'link');
 const count=Math.ceil(file.bytes/PART);
 if(mode==='finish'){
  const r=await st('UPDATE chantal_drop_v1 SET done=1,expires=? WHERE id=? AND done=0 AND (SELECT count(*) FROM chantal_chunk_v1 WHERE id=?)=?',now+7*DAY,id,id,count).run();
  return file.done||r.meta.changes?reply({ok:true}):fail(409,'incomplete')
 }
 const n=binary?Number(req.headers.get('X-Part')??-1):body.n;
 if(!Number.isSafeInteger(n)||n<0||n>=count)return fail(422,'part');
 if(mode==='get'){
  if(!file.done)return fail(409,'incomplete');
  const row=await st('SELECT part FROM chantal_chunk_v1 WHERE id=? AND n=?',id,n).first();
  return row?response(decode(row.part)):fail(404,'missing')
 }
 if(file.done||bytes.length!==Math.min(PART,file.bytes-n*PART))return fail(422,'part');
 const r=await st('INSERT OR REPLACE INTO chantal_chunk_v1 (id,n,part) SELECT ?,?,? WHERE EXISTS (SELECT 1 FROM chantal_drop_v1 WHERE id=? AND done=0 AND expires>?)',id,n,encode(bytes),id,now).run();
 return r.meta.changes?reply({ok:true}):fail(409,'missing')
}
