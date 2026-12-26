import {tours,operator} from './catalog.mjs';
import {photos} from './photos.mjs';
import {today,dateOK} from './model.mjs';
import {monarca,currency,incoming,fresh,folio,message,chatURL} from './pilot.mjs';
const $=id=>document.getElementById(id);
const el=(tag,cls,txt)=>{const a=document.createElement(tag);a.className=cls;if(txt)a.textContent=txt;return a};
const tidy=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const trips=[monarca,...tours],entry=incoming(location.search,trips);
let status='preview', selected=null, category='Todos', busy=false;
const api='/api/almas';
const cache=new Map();
const save=(k,v)=>{cache.set(k,v);try{sessionStorage.setItem('av1:'+k,v)}catch{}};
const read=k=>{try{return sessionStorage.getItem('av1:'+k)||cache.get(k)}catch{return cache.get(k)}};
const consent=()=>status==='active' && read('consent')==='yes';
function eventId(k){
 const key=entry.source+'|'+entry.campaign+'|'+entry.tour+'|'+k;
 const old=read(key);
 if(old&&/^[a-f0-9]{32}$/.test(old))return old;
 const id=fresh();save(key,id);return id;
}
async function record(kind,tour,extra={},key=kind+'|'+tour){
 if(!consent())return false;
 try{
  const id=eventId(key);
  if(read('ok:'+id))return true;
  const resp=await fetch(api,{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({...entry,tour,id,kind,consent:true,...extra}),keepalive:true,signal:AbortSignal.timeout(4500)});
  if(resp.ok&&(await resp.json()).ok){save('ok:'+id,'1');return true}
 }catch{}
 return false;
}
function measurement(){
 $('rechoose').hidden=status!=='active';
 if(consent()){void record('visit',entry.tour);if(selected)void record('view',selected.id)}
 const box=$('detail').open?$('inside'):$('banner');
 $('banner').replaceChildren();$('inside').replaceChildren();
 if(status==='active'&&!read('consent')){
  box.append($('optin').content.cloneNode(true));
  box.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{save('consent',b.dataset.choice);measurement();recalc()});
 }
}
$('rechoose').onclick=()=>{save('consent','');measurement();$('banner').scrollIntoView({block:'center'})};
const makePhoto=t=>{
 if(t.id==='monarca')return $('monarch').content.cloneNode(true);
 const pic=el('img','');pic.alt=photos[t.id].alt;pic.loading='lazy';pic.src='./media/'+photos[t.id].file;
 pic.onerror=()=>pic.parentElement?.replaceChildren(el('span','fallback',t.location));return pic;
};
function render(){
 const q=tidy($('search').value.trim());
 const visible=trips.filter(t=>(category==='Todos'||t.category===category)&&tidy([t.title,t.description,t.location].join(' ')).includes(q));
 $('cards').replaceChildren(...visible.map(t=>{
  const card=el('article','card'),fig=el('figure','tour-photo'),body=el('div','card-body'),button=el('button','tour-open','Ver viaje');
  button.type='button';button.setAttribute('aria-label','Ver viaje · '+t.title);button.onclick=()=>openTrip(t);
  fig.append(makePhoto(t));
  body.append(el('span','tag',t.location+' · '+t.duration),el('h3','',t.title),el('p','',t.description));
  if(t===monarca)body.append(el('span','price-monarca','$1,150 MXN por persona · 20 de febrero, por confirmar'));
  body.append(button);card.append(fig,body);return card;
 }));
 $('count').textContent=visible.length+(visible.length===1?' opción':' opciones');
 if(!visible.length)$('cards').append(el('p','empty','Prueba con otro destino o categoría.'));
}
for(const c of new Set(['Todos',...trips.map(t=>t.category)])){
 const b=el('button','chip',c);b.type='button';b.setAttribute('aria-pressed',String(c===category));
 b.onclick=()=>{category=c;for(const btn of $('filters').children)btn.setAttribute('aria-pressed',String(btn===b));render()};
 $('filters').append(b);
}
$('search').oninput=render;
$('profile').href=operator.profile;
function openTrip(t){
 selected=t;
 const special=t===monarca;
 $('detail-meta').textContent=t.location+' · '+t.duration;
 $('detail-title').textContent=t.title;
 $('detail-desc').textContent=t.description;
 $('trip-plan').hidden=$('pickup-wrap').hidden=$('cost').hidden=!special;
 $('detail-photo').hidden=$('date-wrap').hidden=special;
 $('detail-image').replaceChildren();
 if(!special){
  const {author,source,license,licenseURL}=photos[t.id];
  const a=el('a','',author), l=el('a','',license);
  a.href=source;l.href=licenseURL;
  for(const link of [a,l]){link.target='_blank';link.rel='noopener noreferrer'}
  $('detail-image').append(makePhoto(t));
  $('detail-credit').replaceChildren('Foto del destino de ',a,' · ',l,' · Adaptada a WebP.');
 }
 $('detail-price').textContent=t.referencePrice;$('detail-date').textContent=t.referenceDate||'Fecha por confirmar.';
 $('detail-source').href=t.source;$('detail-source').textContent=special?'Instagram de la agencia':'Ver anuncio original';
 $('trip-date').min=today();$('trip-date').value='';$('people').value='2';$('pickup').value='';
 $('detail').showModal();$('detail').scrollTop=0;
 measurement();recalc();
}
$('close').onclick=()=>$('detail').close();
$('detail').onclose=()=>{selected=null;measurement();const u=new URL(location.href);u.searchParams.delete('viaje');history.replaceState(null,'',u)};
function getData(){
 const people=$('people').valueAsNumber,pickup=selected===monarca?$('pickup').value:'',date=selected===monarca?'':$('trip-date').value;
 if(!Number.isInteger(people)||people<1||people>30||date&&(!dateOK(date)||Date.parse(date)>Date.parse(today())+730*86400000))return null;
 const key=['click',selected.id,people,pickup,date].join('|');
 const ref=consent()&&read('ok:'+eventId(key))?folio(eventId(key)):'';
 return {people,pickup,date,key,text:message(selected,people,date,pickup,ref)};
}
function recalc(){
 if(!selected)return;
 const d=getData(),active=status==='active';
 $('request-feedback').textContent='';
 $('sample-message').value=d?.text||'Verifica la cantidad y la fecha (máximo dos años).';
 $('cost').replaceChildren();
 if(d&&selected===monarca){
  for(const [name,price] of [['Total estimado',1150],['Anticipo incluido',500],['Restaría',650]]){
   const box=el('div','');box.append(el('span','',name),el('b','',currency(price*d.people)));$('cost').append(box)
  }
 }
 $('real').disabled=$('copy-text').disabled=!d||busy;
 $('real').textContent=busy?'Preparando…':active?'Abrir WhatsApp':'Comprobar enlace';
 $('less').disabled=!(d?.people>1);$('plus').disabled=!(d?.people<30);
 $('wa-info').textContent=active?'WhatsApp abre un borrador. Si aceptas la medición, añadimos un folio. Tú decides si lo envías.':'Vista previa. La consulta se comprueba aquí sin abrir WhatsApp ni enviar mensajes.';
}
for(const id of ['people','pickup','trip-date'])$(id).oninput=recalc;
$('less').onclick=()=>{$('people').stepDown();recalc()};
$('plus').onclick=()=>{$('people').stepUp();recalc()};
$('copy-text').onclick=async()=>{
 try{await navigator.clipboard.writeText($('sample-message').value);$('request-feedback').textContent='Texto copiado.'}
 catch{$('sample-message').select();$('request-feedback').textContent='Puedes copiar la consulta seleccionada.'}
};
async function refresh(){
 try{
  const r=await fetch(api,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(4500)});
  if(!r.ok)throw Error();
  status=(await r.json()).status;
 }catch{status='preview'}
 $('mode').textContent=({active:'Escapadas en México',ended:'Piloto finalizado',paused:'Piloto en pausa',scheduled:'Próximamente'})[status]||'Vista previa';
 measurement();recalc();
}
$('request-form').onsubmit=async e=>{
 e.preventDefault();
 if(!selected||busy||!getData())return;
 if(status!=='active'){
  const link=new URL(chatURL(getData().text));
  $('request-feedback').textContent='Destino del enlace: '+link.hostname+link.pathname+' · Sin envío.';return;
 }
 busy=true;const t=selected,d=getData();recalc();
 const current=()=>selected===t&&$('detail').open&&d.key===getData()?.key;
 try{
  await refresh();
  if(status!=='active'||!current())return;
  const {people,pickup,date,key}=d;
  const saved=await record('click',t.id,{people,pickup,date},key);
  if(!current())return;
  const text=message(t,people,date,pickup,saved?folio(eventId(key)):'');
  location.assign(chatURL(text));
 }finally{busy=false;recalc()}
};
const films=[...document.querySelectorAll('.films video')];
for(const video of films)video.onplay=()=>{for(const other of films)if(other!==video)other.pause()};
for(const link of document.querySelectorAll('a[href="#creditos"]'))link.onclick=()=>$('creditos').open=true;
render();
const destination=trips.find(t=>t.id===entry.tour);
if(destination)openTrip(destination);
void refresh();
window.addEventListener('pageshow',e=>{if(e.persisted)void refresh()});
