import {operator,tours} from './catalog.mjs?v=7';
import {photos,withPhoto,loadPhoto} from './photos.mjs';
import {KEY,today,dateOK,initial,departure,available,saveSlot,addRequest,setStatus,waMessage} from './model.mjs';
const $=id=>document.getElementById(id), create=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt)x.textContent=txt;return x};
const find=id=>tours.find(t=>t.id===id);
const block=(txt)=>create('p','empty',txt);
const button=(txt,cls,fn)=>{const b=create('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b};
const pretty=d=>new Intl.DateTimeFormat('es-MX',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));
const clean=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
let categories=['Todos'];
const ready=new Map();
let photoLoading=true;
let category='Todos', limit=9, selected;
function load(){try{const parsed=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(parsed?.slots)&&Array.isArray(parsed?.requests))return parsed}catch{} return initial()}
let state=load();
function persist(next){localStorage.setItem(KEY,JSON.stringify(next));state=next}
function feedback(id,msg,error=false){$(id).textContent=msg;$(id).classList.toggle('error',error)}
function render(){
  const q=clean($('search').value.trim());
  const matches=withPhoto(tours,ready).filter(t=>(category==='Todos'||category===t.category)&&clean([t.title,t.location,t.description].join(' ')).includes(q));
  $('count').textContent=photoLoading?'Cargando fotos…':matches.length+' '+(matches.length===1?'opción':'opciones');
  $('more').hidden=matches.length<=limit;
  $('cards').replaceChildren(...matches.slice(0,limit).map(t=>{
    const card=create('article','card'), art=create('figure','tour-photo'), body=create('div','card-body');
    const pic=ready.get(t.id);
    art.append(pic);
    body.append(create('span','tag',[t.location,t.duration].filter(Boolean).join(' · ')),create('h3','',t.title),create('p','',t.description),button('Ver viaje','tour-open',()=>open(t)));
    card.append(art,body);return card;
  }));
  if(!matches.length)$('cards').append(block(photoLoading?'Estamos cargando las fotos de los destinos.':ready.size?'No encontramos viajes. Prueba con otro destino o categoría.':'Las fotos no se pudieron cargar. Vuelve a cargar la página.'));
}
function setCategory(c){category=c;limit=9;for(const b of $('filters').children)b.setAttribute('aria-pressed',String(b.textContent===c));render()}
function renderFilters(){ $('filters').replaceChildren(...categories.map(c=>button(c,'chip',()=>setCategory(c))));setCategory(category); }
$('more').addEventListener('click',()=>{limit+=9;render()});
$('search').addEventListener('input',()=>{limit=9;render()});
$('profile').href=operator.profile;

// Public fixed-total deposit links only. Verify agency, MXN total, capacity,
// provider expiry and terms before publishing. Never use demo inventory.
// Fields: tour, date (YYYY-MM-DD), people, centavos, expires (ISO), url.
// No private references, customer data or API keys. Reconcile at provider.
const deposits=[];
function approvedDeposit(entries,tour,date,people,now){
  const matches=entries.filter(d=>d.tour===tour && d.date===date && d.people===people);
  if(matches.length!==1 || !Number.isInteger(people) || people<1 || people>30)return null;
  const d=matches[0];
  if(!Number.isSafeInteger(d.centavos)||d.centavos<=0||!(Date.parse(d.expires)>now))return null;
  try{
    const url=new URL(d.url);
    if(url.protocol!=='https:'||url.port||url.username||url.password||url.pathname==='/'||
      !['mpago.la','link.mercadopago.com.mx','conekta.link'].includes(url.hostname))return null;
    return {href:url.href,host:url.hostname,centavos:d.centavos};
  }catch{return null}
}
const paymentBox=document.querySelector('#request-form .payment-mini');
const method=create('select');
method.id='deposit-method';
for(const label of ['Tarjeta de crédito o débito','Transferencia SPEI','Efectivo en OXXO']){
  method.append(new Option(label,label));
}
const methodLabel=create('label','','¿Cómo te gustaría pagar?');
methodLabel.htmlFor=method.id;
const instructions=create('p');
instructions.setAttribute('aria-live','polite');
const checkout=button('','primary',()=>{
  const entry=currentDeposit();
  if(!entry){renderPayment();return}
  if(confirm('Verifica el cupo con la agencia antes de pagar. Revisa el beneficiario y el importe en '+entry.host+'. ¿Continuar por '+pesos(entry.centavos)+' MXN?'))location.assign(entry.href);
});
const pesos=n=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(n/100);
function currentDeposit(){
  const date=$('trip-date').value;
  return selected&&dateOK(date)&&date>=today()?approvedDeposit(deposits,selected.id,date,$('people').valueAsNumber,Date.now()):null;
}
function renderPayment(){
  const entry=currentDeposit();
  const guide=[
    'Una vez confirmado el cupo, pagarías el anticipo en la página del proveedor. Nunca envíes los datos de tu tarjeta por WhatsApp.',
    'La agencia te indicaría el importe y la referencia para tu transferencia.',
    'Recibirías una referencia para pagar en efectivo en OXXO. La referencia por sí sola no confirma el pago.'
  ];
  instructions.textContent=entry?'Anticipo total para el grupo. Comprueba los métodos disponibles con el proveedor. La agencia confirma tu reserva al verificar el pago.':'Demo sin cobro. '+guide[method.selectedIndex];
  checkout.hidden=!entry;
  checkout.style.display=entry?'':'none';
  checkout.textContent=entry?'Pagar anticipo · '+pesos(entry.centavos)+' MXN':'';
  $('message-preview').hidden=true;
}
paymentBox.setAttribute('aria-label','Preferencia de pago en MXN');
paymentBox.replaceChildren(methodLabel,method,instructions,checkout);
for(const field of [method,$('trip-date'),$('people')])field.addEventListener('input',renderPayment);

function open(t){
  if(!ready.has(t.id))return;
  selected=t;
  const pic=ready.get(t.id).cloneNode();
  $('detail-image').replaceChildren(pic);
  const {source,author,license,licenseURL}=photos[t.id];
  const a=create('a','',author), l=create('a','',license);
  a.href=source;l.href=licenseURL;
  for(const el of [a,l]){el.target='_blank';el.rel='noopener noreferrer'}
  $('detail-credit').replaceChildren('Foto del destino: ',a,' · ',l,' · Adaptación a WebP. No confirma el itinerario.');
  $('detail-meta').textContent=[t.category,t.location].join(' · ');
  $('detail-title').textContent=t.title;$('detail-desc').textContent=t.description;
  $('detail-price').textContent=t.referencePrice||'Precio no publicado en la referencia.';
  $('detail-date').textContent=t.referenceDate||'La publicación no indica fecha.';
  $('detail-source').href=t.source;
  $('trip-date').min=today();$('trip-date').value='';$('people').value='2';
  feedback('request-feedback','');$('message-preview').hidden=true;showAvailability();method.selectedIndex=0;renderPayment();$('detail').showModal();
}
$('close').addEventListener('click',()=>$('detail').close());
function showAvailability(){
  if(!selected)return;
  const d=departure(state,operator.id,selected.id,$('trip-date').value);
  $('availability').textContent=d?'Cupo ficticio de esta fecha: '+available(state,d)+' lugares.':'La disponibilidad real se consulta con la agencia.';
}
$('trip-date').addEventListener('input',showAvailability);
$('request-form').addEventListener('submit',e=>{
  e.preventDefault(); if(!selected)return;
  const date=$('trip-date').value,people=$('people').valueAsNumber;
  try{
    if(!dateOK(date)||!Number.isInteger(people)||people<1||people>30)throw Error('Elige una fecha válida y de 1 a 30 personas.');
    if(e.submitter?.value==='whatsapp'){
      $('sample-message').value=waMessage(selected,date,people)+'\nMe gustaría pagar con '+method.value+'. ¿Me confirman el cupo, el anticipo en MXN y cómo pagarlo?';
      $('message-preview').hidden=false;
      feedback('request-feedback','Mensaje de ejemplo. No se envió.');
      $('sample-message').focus();return;
    }
    $('message-preview').hidden=true;
    const id=crypto.randomUUID().replaceAll('-','').slice(0,10).toUpperCase();
    const [next,r]=addRequest(state,{id,operatorId:operator.id,tourId:selected.id,date,people});
    if(next!==state)persist(next);
    feedback('request-feedback', 'Solicitud de prueba '+r.id+' guardada. No se envió a la agencia.');
    renderPanel();
  }catch(error){feedback('request-feedback',error.message||'No se pudo guardar en este navegador.',true)}
});
function switchView(isOperator){
  if(isOperator)for(const video of $('guest-view').querySelectorAll('video'))video.pause();
  $('guest-view').hidden=isOperator;$('operator-view').hidden=!isOperator;
  $('guest').setAttribute('aria-pressed',String(!isOperator));$('operator').setAttribute('aria-pressed',String(isOperator));
  if(isOperator){$('slot-date').min=today();renderPanel()}
}
$('guest').addEventListener('click',()=>switchView(false));$('operator').addEventListener('click',()=>switchView(true));
function renderTourOptions(){ const select=$('slot-tour');const value=select.value;
  select.replaceChildren(...withPhoto(tours,ready).map(t=>{const o=create('option','',t.title);o.value=t.id;return o}));
  if(ready.has(value))select.value=value;
  $('slot-submit').disabled=!ready.size;
}
$('slot-date').min=today();
$('slot-form').addEventListener('submit',e=>{e.preventDefault();try{
  const trip=find($('slot-tour').value);if(!trip||!ready.has(trip.id))throw Error('Elige un viaje con foto disponible.');
  persist(saveSlot(state,{operatorId:operator.id,tourId:trip.id,date:$('slot-date').value,capacity:$('slot-capacity').valueAsNumber}));
  feedback('feedback','Salida de prueba guardada.');renderPanel();
}catch(error){feedback('feedback',error.message,true)}});
const labels={pending:'Pendiente',confirmed:'Confirmada',cancelled:'Cancelada'};
function renderPanel(){
  $('slots').replaceChildren();$('requests').replaceChildren();
  const slots=state.slots.filter(d=>d.operatorId===operator.id).sort((a,b)=>a.date.localeCompare(b.date));
  for(const d of slots){
    const row=create('div','list-row'),x=create('div'),t=find(d.tourId);
    x.append(create('strong','',t?.title),create('span','row-meta',pretty(d.date)+' · '+available(state,d)+' de '+d.capacity+' lugares disponibles'));
    row.append(x); if(ready.has(d.tourId))row.append(button('Editar cupo','secondary',()=>{$('slot-tour').value=d.tourId;$('slot-date').value=d.date;$('slot-capacity').value=d.capacity;$('slot-capacity').focus()}));$('slots').append(row);
  }
  if(!slots.length)$('slots').append(block('Todavía no hay salidas. Agrega una fecha ficticia para probar los cupos.'));
  const filter=$('status-filter').value;
  const requests=state.requests.filter(r=>r.operatorId===operator.id&&(!filter||r.status===filter));
  for(const r of requests){
    const row=create('div','list-row'),x=create('div'),actions=create('div','row-actions');
    x.append(create('strong','',find(r.tourId)?.title),create('span','row-meta',pretty(r.date)+' · '+r.people+' pers. · '+labels[r.status]),create('span','row-meta','Folio '+r.id));
    const change=(st)=>{try{persist(setStatus(state,operator.id,r.id,st));feedback('feedback','Solicitud '+r.id+': '+labels[st].toLowerCase()+'.');renderPanel()}catch(error){feedback('feedback',error.message,true)}};
    if(r.status==='pending')actions.append(button('Confirmar','primary',()=>change('confirmed')));
    if(r.status!=='cancelled')actions.append(button('Cancelar','secondary',()=>change('cancelled')));
    if(r.status==='cancelled')actions.append(button('Reabrir','secondary',()=>change('pending')));
    row.append(x,actions);$('requests').append(row);
  }
  if(!requests.length)$('requests').append(block('No hay solicitudes con este filtro. En Viajeros, elige un viaje y pulsa «Probar solicitud».'));
}
$('status-filter').addEventListener('change',renderPanel);
window.addEventListener('storage',e=>{if(e.key===KEY){state=load();showAvailability();renderPanel()}});
renderFilters();
renderTourOptions();
await Promise.all(Object.keys(photos).map(async id=>{const img=await loadPhoto(id); if(img)ready.set(id,img)}));
photoLoading=false;
categories=['Todos',...new Set(withPhoto(tours,ready).map(t=>t.category))];
renderFilters();
renderTourOptions();
renderPanel();

const films=[...document.querySelectorAll('.films video')];
for(const video of films)video.addEventListener('play',()=>{for(const other of films)if(other!==video)other.pause()});
for(const link of document.querySelectorAll('a[href="#creditos"]'))link.addEventListener('click',()=>{$('creditos').open=true});
