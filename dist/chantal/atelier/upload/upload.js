(()=>{
'use strict';
const q=s=>document.querySelector(s), get=id=>document.getElementById(id);
const show=(id,on)=>{get(id).hidden=!on};
const set=(id,txt='',error=false)=>{get(id).textContent=txt;get(id).classList.toggle('bad',error)};
let limit=64000000,part=480000,work=false,stop=false,signed=false,epoch=0;
const size=n=>new Intl.NumberFormat('de-CH',{maximumFractionDigits:2}).format(n/1000000)+' MB';
const type=/\.(insv|lrv|mp4|mov|m4v|webm|wav|aac|mp3|m4a|flac|360|osv|mkv|avi|aiff?)$/i;
const fail=msg=>Object.assign(new Error(msg),{human:true});
const errors={link:'Bitte den vollständigen Download-Link von SwissTransfer einfügen.',full:'Das Testfach ist voll. Sichere vorhandene Aufnahmen oder nutze SwissTransfer.',missing:'Dieser Eintrag ist abgelaufen oder wurde entfernt.',file:'Wähle eine Video- oder Tondatei mit gültigem Namen.',limit:'Dieser Teil ist zu gross. Nutze «Konzert» für die Originale.'};
const report=e=>{if(signed)set('status',e.human?e.message:'Die Verbindung ist unterbrochen. Prüfe den Eingang und versuche es erneut.',true)};
const supplied=new URLSearchParams(location.hash.slice(1)).get('karte');
if(location.hash||location.search)history.replaceState(null,'',location.pathname);
if(supplied)get('key').value=supplied;
async function api(action,body,extra={}){
 const isAuth=['login','session','logout'].includes(action);
 const bin=action==='put', method=action==='session'?'GET':'POST';
 const headers=method==='POST'?{'Content-Type':bin?'application/octet-stream':'application/json','X-Atelier':'1',...extra}:{};
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),90000);
 try{
  const res=await fetch('/api/chantal/'+(isAuth?action:'aufnahme?do='+action),{method,body:method==='GET'?undefined:bin?body:JSON.stringify(body||{}),headers,credentials:'same-origin',cache:'no-store',redirect:'error',signal:controller.signal});
  if(res.status===401){
   if(signed)reset('Dein Studio ist geschlossen. Melde dich nochmals an.');
   throw Object.assign(new Error('auth'),{status:401})
  }
  if(action==='get'&&res.ok&&res.headers.get('content-type')?.includes('application/octet-stream'))return res.arrayBuffer();
  if(!res.headers.get('content-type')?.includes('application/json'))throw Error('offline');
  const data=await res.json();
  if(!res.ok){
   if(data.error==='full'&&action==='add')throw fail('Der Eingang ist voll. Entferne zuerst einen gesicherten Link.');
   if(errors[data.error])throw fail(errors[data.error]);
   throw Error('unavailable')
  }
  return data
 } finally {clearTimeout(timeout)}
}
function selectFiles(){
 const fileList=Array.from(get('files').files),total=fileList.reduce((n,f)=>n+f.size,0);
 const invalid=fileList.some(f=>!f.size||!type.test(f.name));
 const extra=total>limit||fileList.length>20;
 set('chosen',!fileList.length?'':extra?'Wähle «Konzert» für diese Aufnahme.':invalid?'Bitte nur Video- und Audiodateien auswählen.':(fileList.length===1?fileList[0].name:fileList.length+' Dateien')+' · '+size(total),invalid||extra);
 q('#sendFiles button').disabled=work||!total||extra||invalid;
 return {fileList,total,valid:!invalid&&!extra&&total>0}
}
function busy(value){
 work=value;
 for(const el of document.querySelectorAll('#studio button:not(#cancel),#studio input,#leave'))el.disabled=value;
 if(!value)selectFiles()
}
function reset(message=''){
 signed=false;epoch++;stop=true;
 get('items').replaceChildren();get('sendFiles').reset();get('sendLink').reset();get('key').value='';
 get('inbox').open=false;show('studio',false);show('leave',false);show('enter',true);
 document.body.classList.remove('active');q('#login button').disabled=false;
 set('status');set('loginStatus',message,!!message);busy(false)
}
function render(items){
 const host=get('items');host.replaceChildren();
 set('count','('+items.length+')');
 if(!items.length){host.textContent='Noch keine Aufnahmen.';return}
 for(const item of items){
  const row=document.createElement('article');
  const line=document.createElement('div'),action=document.createElement(item.url?'a':'button'),erase=document.createElement('button');
  const info=document.createElement('div');
  info.textContent=new Date(item.made).toLocaleString('de-CH',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+' · '+item.label+(item.bytes?' · '+size(item.bytes):'');
  row.append(info);
  if(item.url){
   const u=new URL(item.url);
   if(u.protocol!=='https:'||!['www.swisstransfer.com','swisstransfer.com'].includes(u.host))continue;
   action.href=u.href;action.target='_blank';action.rel='noopener noreferrer';action.textContent='SwissTransfer öffnen'
  }else{
   action.className='link';action.textContent='Herunterladen';action.onclick=()=>download(item)
  }
  erase.className='link del';erase.textContent='Entfernen';erase.disabled=work;
  erase.onclick=async()=>{
   if(work||!confirm(item.url?'Nur den Link aus dem Studio entfernen? Die Dateien bei SwissTransfer bleiben bestehen.':'Diese Testdatei aus dem Studio löschen? Prüfe zuerst deine Sicherung.'))return;
   busy(true);
   try{await api('remove',{id:item.id});await list();set('status','Eintrag entfernt.')}catch(e){report(e)}finally{busy(false)}
  };
  line.className='row';line.append(action,erase);row.append(line);host.append(row)
 }
}
async function list(){
 const before=epoch;
 const data=await api('list');
 if(!signed||before!==epoch)return;
 if(!Array.isArray(data.items))throw Error('offline');
 part=data.part;limit=data.limit;render(data.items)
}
async function refresh(){
 if(work||!signed)return;
 busy(true);set('status');
 try{await list()}catch(e){report(e)}finally{busy(false)}
}
async function open(){
 epoch++;signed=true;get('key').value='';show('enter',false);show('studio',true);show('leave',true);
 document.body.classList.add('active');mode(true);show('mainFlow',true);show('success',false);await refresh()
}
function mode(large){
 if(work)return;
 for(const [id,value] of [['big',large],['small',!large]])get(id).setAttribute('aria-pressed',String(value));
 show('large',large);show('clip',!large);set('status')
}
get('big').onclick=()=>mode(true);get('small').onclick=()=>mode(false);
get('files').onchange=()=>{set('status');selectFiles()};
get('refresh').onclick=refresh;
get('cancel').onclick=()=>{stop=true;set('status','Abbruch läuft …')};
async function done(txt){
 get('sendLink').reset();get('sendFiles').reset();
 set('receipt',txt);set('status');show('success',true);show('mainFlow',false);get('inbox').open=false;
 get('success').scrollIntoView({block:'nearest'});
 try{await list()}catch{if(signed)set('status','Gespeichert. Die Liste konnte nicht aktualisiert werden.',true)}
}
get('more').onclick=()=>{show('success',false);show('mainFlow',true);set('status');mode(true)};
get('sendLink').onsubmit=async e=>{
 e.preventDefault();if(work)return;
 const url=get('url').value.trim();
 busy(true);set('status','Link wird abgelegt …');
 try{
  const r=await api('add',{url});
  if(r.ok!==true||!r.id)throw Error('link');
  await done('Dein Link liegt im Studio. Die Dateien bleiben bei SwissTransfer. Falls du ein Passwort gesetzt hast, gib es Sepp separat.')
 }catch(err){report(err)}finally{busy(false)}
};
get('sendFiles').onsubmit=async e=>{
 e.preventDefault();if(work)return;
 const {fileList,total,valid}=selectFiles();if(!valid)return;
 busy(true);stop=false;let written=0,finished=0,pending=null;
 const bar=q('progress');bar.hidden=false;bar.value=0;show('cancel',true);
 try{
  for(const file of fileList){
   set('status','Datei '+(finished+1)+' von '+fileList.length+' · Bitte offen lassen.');
   const {id,part:chunk}=await api('begin',{name:file.name,size:file.size});
   pending=id;
   for(let at=0,n=0;at<file.size;at+=chunk,n++){
    if(stop)throw fail('Abgebrochen.');
    const piece=file.slice(at,at+chunk);
    const ok=await api('put',piece,{'X-Clip':id,'X-Part':String(n)});
    if(!ok.ok)throw Error('put');
    written+=piece.size;bar.value=Math.min(99,100*written/total)
   }
   if(stop)throw fail('Abgebrochen.');
   pending=null;
   if(!(await api('finish',{id})).ok)throw Error('finish');
   finished++
  }
  bar.value=100;await done(finished===1?'Deine Testdatei liegt im Studio.':finished+' Testdateien liegen im Studio.')
 }catch(err){
  if(pending&&signed)await api('remove',{id:pending}).catch(()=>{});
  if(signed){
   await list().catch(()=>{});
   report(err);
   if(signed&&finished)get('status').append(' Schon gespeichert: '+finished+' von '+fileList.length+'. Wähle nur die fehlenden Dateien erneut.')
  }
 }finally{busy(false);bar.hidden=true;show('cancel',false)}
};
async function download(item){
 if(work)return;
 busy(true);const parts=[];
 try{
  for(let n=0,at=0;at<item.bytes;n++,at+=part){
   set('status','Download · '+Math.floor(100*at/item.bytes)+' %');
   const block=await api('get',{id:item.id,n});
   if(block.byteLength!==Math.min(part,item.bytes-at))throw Error('size');
   parts.push(block)
  }
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob(parts,{type:'application/octet-stream'}));
  link.download=item.label;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000);
  set('status','Download gestartet. Prüfe die Datei vor dem Löschen.')
 }catch(err){report(err)}finally{busy(false)}
}
get('login').onsubmit=async e=>{
 e.preventDefault();
 const b=q('#login button');if(b.disabled)return;
 b.disabled=true;set('loginStatus','Studio wird geöffnet …');
 try{await api('login',{key:get('key').value});await open()}
 catch(err){set('loginStatus',err.status===401?'Prüfe den Schlüssel auf deiner Studiokarte.':'Das Studio ist gerade nicht erreichbar. Versuche es nochmals.',true)}
 finally{b.disabled=false}
};
get('leave').onclick=async()=>{
 if(work)return;busy(true);
 try{await api('logout');reset();set('loginStatus','Du bist abgemeldet.')}
 catch(err){report(err)}finally{busy(false)}
};
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
addEventListener('pagehide',()=>{if(signed)reset()});
api('session').then(open).catch(e=>{q('#login button').disabled=false;set('loginStatus',e.status===401?'':'Verbindung fehlgeschlagen. Versuche es nochmals.',e.status!==401)});
})();
