(()=>{
'use strict';
const app=document.getElementById('app');
let remove=null;
const fromCard=new URLSearchParams(location.hash.slice(1)).get('karte');
if(location.hash)history.replaceState(null,'',location.pathname);
async function request(path,data){
 const r=await fetch('/api/chantal/'+path,{method:data?'POST':'GET',credentials:'same-origin',cache:'no-store',headers:data?{'Content-Type':'application/json','X-Atelier':'1'}:{},body:data?JSON.stringify(data):undefined});
 if(!r.ok||!r.headers.get('content-type')?.includes('application/json'))throw Object.assign(new Error('Status '+r.status),{status:r.ok?503:r.status});
 return r.json()
}
function mount(initial){
 remove?.();
 remove=Atelier.mount(app,{initial,fanUrl:location.origin+'/chantal/?view=360',save:async state=>{
  return request('save',state)
 },logout:async()=>{await request('logout',{});login('Du bist abgemeldet.')}});
}
function login(note='',key=''){
 remove?.();remove=null;
 app.replaceChildren(document.getElementById('welcome').content.cloneNode(true));
 const form=app.querySelector('form'),input=app.querySelector('input'),out=app.querySelector('output'),button=app.querySelector('button');
 input.value=key;out.textContent=note;
 form.onsubmit=async ev=>{ev.preventDefault();button.disabled=true;out.textContent='Anmeldung läuft …';
  try{const state=await request('login',{key:input.value});input.value='';mount(state)}
  catch(e){out.textContent=e.status===401?'Prüfe den Schlüssel auf deiner privaten Zugangskarte.':'Die Verbindung zum Studio ist gerade unterbrochen. Versuche es nochmals.';button.disabled=false}
 }
}
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
request('session').then(mount).catch(e=>login(e.status===401?'':'Aktuell keine Verbindung zum Studio.',fromCard||''));
})();
