import { tours } from '../catalog.mjs';

const $ = id => document.getElementById(id);
const labels = new Map([['catalogo','Catálogo'], ['monarca','Mariposa monarca y Angangueo'], ...tours.map(t => [t.id,t.title])]);
const channels = new Map([['instagram','Instagram'],['facebook','Facebook'],['whatsapp','WhatsApp'],['directo','Directo'],['otro','Otro']]);
const stages = new Map([['click','Solo clic'],['received','Recibida'],['reserved','Reservada'],['paid','Con pago'],['cancelled','Cancelada']]);
const states = new Map([['ready','Sin iniciar'],['scheduled','Programado'],['active','En curso'],['ended','Finalizado'],['paused','En pausa']]);
const money = amount => Number(amount).toLocaleString('es-MX',{style:'currency',currency:'MXN'});
const number = n => Number(n).toLocaleString('es-MX');
const asDay = day => day ? new Date(day+'T12:00:00Z').toLocaleDateString('es-MX',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'}) : 'Fecha por definir';
const pct = (n,d) => d ? (n/d).toLocaleString('es-MX',{style:'percent',maximumFractionDigits:2}) : '—';
const amount = n => Math.round(Number(n)*100)/100;
const title = id => labels.get(id) || id;
const source = id => channels.get(id) || id;
const newEl = (tag,value) => {
  const el = document.createElement(tag);
  if (value != null) el.textContent = value;
  return el;
};
const options = (id,map,all) => {
  const items = Array.from(map, ([key,text]) => new Option(text,key));
  if (all) items.unshift(new Option(all,''));
  $(id).replaceChildren(...items);
};
options('trip',labels,'Todos los viajes');
options('channel',channels,'Todos los canales');
options('stage',stages,'Todos los estados');
options('state',stages);
options('landing',new Map([...labels].filter(([id])=>id!=='catalogo')));
options('medium',channels);
$('landing').value='monarca';

let secret='', model, active, tab='overview', visible=30, busy=false, revision=0;
let dismiss;
function report(message='',error=false) {
  clearTimeout(dismiss);
  $('notice').classList.toggle('error',error);
  $('notice').textContent=message;
  if (message && !error) dismiss=setTimeout(()=>report(),5200);
}
function signOut() {
  revision++;
  secret=''; model=null; active=null;
  $('editor').close();
  $('desk').hidden=true;
  $('session').hidden=true;
  $('login').hidden=false;
  for (const form of document.forms) form.reset();
  for (const id of ['rows','funnel','sources','detail','folio','comparison','period','sum','bookings','seats','rate','snapshot','matches','dates','pilotState','copied','editError']) {
    $(id).replaceChildren();
  }
  $('landing').value='monarca';
  show('overview');
  report();
  $('key').focus();
}
async function api(action,key) {
  const headers={Authorization:'Bearer '+key};
  const init={method:'GET',headers,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000)};
  if (action) {
    headers['Content-Type']='application/json';
    init.method='POST';
    init.body=JSON.stringify(action);
  }
  let response;
  try {response=await fetch('/api/almas-panel',init);}
  catch {throw Error('No se pudo conectar. Actualiza el panel antes de repetir la operación.');}
  const result=await response.json().catch(()=>null);
  if (!response.ok || !result || (action ? !result.ok : !Array.isArray(result.daily) || !Array.isArray(result.leads))) {
    const reason = response.status===401 || response.status===403;
    if (reason && secret===key) signOut();
    throw Error(result?.error || (reason ? 'Revisa la clave de acceso.' : 'El panel no está disponible en este momento.'));
  }
  return result;
}
async function sync(action=null) {
  if (busy || !secret) return;
  const ticket=revision, key=secret;
  busy=true;
  $('desk').inert=true;
  $('editor').inert=true;
  $('access').inert=true;
  $('refresh').disabled=true;
  $('editError').textContent='';
  report(action?'Guardando…':'Consultando datos…');
  let saved=false;
  try {
    if (action) {
      await api(action,key);
      saved=true;
      if(ticket!==revision)return;
      $('editor').close();
      active=null;
    }
    const response=await api(null,key);
    if(ticket!==revision)return;
    model=response;
    $('login').hidden=true;
    $('desk').hidden=false;
    $('session').hidden=false;
    renderPilot();
    draw();
    report(saved?'Cambios guardados.':'');
  } catch (error) {
    if(ticket!==revision && secret) return;
    if(!model)secret='';
    if(saved) {
      signOut();
      report('Los cambios se guardaron. Vuelve a entrar para ver los resultados.',true);
    } else if ($('editor').open) {
      report();
      $('editError').textContent=error.message;
    } else report(error.message,true);
  } finally {
    busy=false;
    $('desk').inert=false;
    $('editor').inert=false;
    $('access').inert=false;
    $('refresh').disabled=false;
  }
}
$('access').onsubmit=e=>{
  e.preventDefault();
  secret=$('key').value.trim();
  $('key').value='';
  if (secret) sync();
  else report('Escribe tu clave de acceso.',true);
};
$('refresh').onclick=()=>sync();
$('logout').onclick=signOut;
window.addEventListener('pagehide',signOut);

function show(name) {
  tab=name;
  for(const item of document.querySelectorAll('[data-tab]')) {
    if(item.dataset.tab===name)item.setAttribute('aria-current','page');
    else item.removeAttribute('aria-current');
    $(item.dataset.tab).hidden=item.dataset.tab!==name;
  }
  $('filters').hidden=!['overview','requests'].includes(name);
  $('rangeError').hidden=true;
  draw();
}
for (const item of document.querySelectorAll('[data-tab]')) item.onclick=()=>show(item.dataset.tab);
const validRange=()=>!$('from').value || !$('to').value || $('from').value<=$('to').value;
const inRange=(r)=> (!$('from').value || r.day>=$('from').value) && (!$('to').value || r.day<=$('to').value) &&
  (!$('channel').value || r.source===$('channel').value) && (!$('trip').value || r.tour===$('trip').value);
function data(){
  return [model.daily.filter(inRange),model.leads.filter(inRange)];
}
function leads(){
  const q=$('search').value.trim().toLowerCase();
  return model.leads.filter(r=>inRange(r) && r.ref.toLowerCase().includes(q) && (!$('stage').value || r.status===$('stage').value))
    .sort((a,b)=>b.day.localeCompare(a.day));
}
function draw(){
  if(!model || $('filters').hidden)return;
  $('rangeError').hidden=validRange();
  $(tab).hidden=!validRange();
  if(!validRange())return;
  if(tab==='overview')overview(...data());
  if(tab==='requests')requests();
}
function filter(){visible=30;draw();}
$('filters').onsubmit=e=>e.preventDefault();
$('filters').onchange=filter;
$('search').oninput=filter;
$('stage').onchange=filter;
$('clear').onclick=()=>{
  $('filters').reset(); $('search').value=''; $('stage').value=''; filter();
};
$('more').onclick=()=>{visible+=30;draw();};

function totals(daily,entries){
  const out={visits:0,views:0,clicks:0,received:0,reserved:0,bookings:0,seats:0,paid:0,cancelled:0};
  for(const d of daily)for(const k of ['visits','views','clicks'])out[k]+=Number(d[k]||0);
  for(const r of entries){
    if(['received','reserved','paid'].includes(r.status))out.received++;
    if(r.status==='reserved')out.reserved++;
    if(r.status==='cancelled')out.cancelled++;
    if(r.status==='paid' && r.paid>0){
      out.bookings++;
      out.seats+=Number(r.people);
      out.paid+=Math.round(r.paid*100);
    }
  }
  out.paid/=100;
  return out;
}
function grouped(daily,entries,keys){
  const buckets=new Map();
  function append(r,index) {
    const cols=keys.map(k=>r[k]||'');
    const id=JSON.stringify(cols);
    if(!buckets.has(id))buckets.set(id,{cols,lists:[[],[]]});
    buckets.get(id).lists[index].push(r);
  }
  daily.forEach(r=>append(r,0));
  entries.forEach(r=>append(r,1));
  return Array.from(buckets.values(),b=>({cols:b.cols,...totals(...b.lists)}));
}
function pair(top,bottom){
  const d=newEl('div');d.append(newEl('strong',top),newEl('small',bottom));return d;
}
function overview(daily,entries){
  const t=totals(daily,entries);
  $('sum').textContent=money(t.paid);
  $('bookings').textContent=number(t.bookings);
  $('seats').textContent=number(t.seats);
  $('rate').textContent=pct(t.bookings,t.clicks);
  const bars=[['Visitas',t.visits],['Vistas de viajes',t.views],['Clics a WhatsApp',t.clicks],['Solicitudes vigentes',t.received],['Reservas con pago',t.bookings]];
  const peak=Math.max(1,...bars.map(a=>a[1]));
  $('funnel').replaceChildren(...bars.map(([name,n])=>{
    const line=newEl('div');line.className='metric';
    const graph=newEl('progress');graph.max=peak;graph.value=n;graph.setAttribute('aria-hidden','true');
    line.append(newEl('span',name),newEl('b',number(n)),graph);return line;
  }));
  const comp=$('comparison'), b=model.baseline;
  comp.replaceChildren();
  if(!b?.days)comp.append(newEl('p','En Piloto puedes guardar las cifras de un periodo anterior para comparar resultados por día.'));
  else if(['channel','trip','from','to'].some(id=>$(id).value))comp.append(newEl('p','Limpia los filtros para comparar el periodo completo con la referencia histórica.'));
  else if(!model.start || model.today<model.start)comp.append(newEl('p','Referencia de '+b.days+' días guardada. La comparación estará disponible al iniciar el piloto.'));
  else {
    const days=1+(Date.parse(model.today<model.end?model.today:model.end)-Date.parse(model.start))/86400000;
    comp.append(newEl('small',number(days)+' días del piloto · '+number(b.days)+' días de referencia. Incluye las pausas y el día en curso.'));
    for(const [name,now,then,format] of [
      ['Visitas por día',t.visits/days,b.visits/b.days,n=>n.toLocaleString('es-MX',{maximumFractionDigits:2})],
      ['Reservas con pago por día',t.bookings/days,b.bookings/b.days,n=>n.toLocaleString('es-MX',{maximumFractionDigits:3})],
      ['Cobrado por día',t.paid/days,b.paid/b.days,money]
    ]){
      const row=newEl('div');row.className='metric';
      row.append(newEl('span',name),newEl('strong',format(now)),newEl('small','Antes '+format(then)+(then?' · '+(now>then?'+':'')+pct(now-then,then):'')));
      comp.append(row);
    }
  }
  const groups=grouped(daily,entries,['source','campaign']).sort((a,b)=>b.paid-a.paid || b.clicks-a.clicks || b.visits-a.visits);
  $('sources').replaceChildren(...groups.map(g=>{
    const row=newEl('div');row.className='list';
    row.append(pair(source(g.cols[0]),g.cols[1]||'Sin campaña'),pair(number(g.visits),'Visitas'),pair(number(g.clicks),'Clics'),pair(number(g.bookings),'Con pago'),pair(money(g.paid),'Cobrado en MXN'));
    return row;
  }));
  if(!groups.length)$('sources').append(newEl('p','Sin actividad registrada para esta selección.'));
}
function requests(){
  const items=leads();
  $('matches').textContent=number(items.length)+(items.length===1?' folio':' folios');
  $('rows').replaceChildren(...items.slice(0,visible).map(r=>{
    const row=newEl('div');row.className='list';
    const edit=newEl('button','Actualizar folio');
    edit.type='button';edit.onclick=()=>editLead(r);
    edit.setAttribute('aria-label','Actualizar folio '+r.ref);
    row.append(pair(r.ref,asDay(r.day)),pair(title(r.tour),asDay(r.date)+' · '+r.people+' pers.'),pair(source(r.source),r.campaign||'Sin campaña'),
      pair(stages.get(r.status),r.status==='paid'?money(r.paid)+' MXN':'—'),edit);
    return row;
  }));
  $('more').hidden=items.length<=visible;
  if(!items.length)$('rows').append(newEl('p','No hay folios con estos filtros.'));
}
function paidFields(){
  const yes=$('state').value==='paid';
  $('amountLabel').hidden=!yes;
  $('amount').disabled=!yes;
  $('payNote').hidden=!yes;
}
function editLead(r) {
  active=r;
  $('folio').textContent=r.ref;
  $('detail').textContent=[title(r.tour),asDay(r.date),r.pickup,source(r.source),r.campaign].filter(Boolean).join(' · ');
  $('state').value=r.status;
  $('amount').value=r.paid>0?r.paid:'';
  $('people').value=r.people;
  $('editError').textContent='';
  paidFields();
  $('editor').showModal();
}
$('state').onchange=paidFields;
$('close').onclick=()=>$('editor').close();
$('edit').onsubmit=e=>{
  e.preventDefault();
  if(!active)return;
  const status=$('state').value;
  const paid=status==='paid'?amount($('amount').valueAsNumber):0;
  if(active.paid>paid && !confirm('Se reducirá el cobro registrado de '+money(active.paid)+' a '+money(paid)+' MXN. ¿Confirmas la corrección?'))return;
  sync({action:'lead',ref:active.ref,status,paid,version:active.version,people:$('people').valueAsNumber});
};

function renderPilot(){
  const {today,baseline,start,end,status}=model;
  $('status').textContent=states.get(status);
  $('status').classList.toggle('good',status==='active');
  $('period').textContent=start?asDay(start)+' – '+asDay(end):'60 días · Aún sin fecha';
  $('snapshot').textContent='Actualizado '+new Date().toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit',timeZone:'America/Mexico_City'})+' · CDMX';
  $('pilotState').textContent=states.get(status)+' · '+$('period').textContent;
  $('schedule').hidden=status!=='ready';
  $('start').min=today;
  $('start').value=today;
  scheduleLabel();
  $('pause').hidden=!['active','paused','scheduled'].includes(status) || end<today;
  $('pause').textContent=status==='paused'?'Reanudar piloto':'Pausar piloto';
  for(const [id,key] of [['days','days'],['visits','visits'],['sales','bookings'],['money','paid']])$(id).value=baseline?.days?baseline[key]:'';
  $('linkNote').textContent=status==='active'?'La medición está activa para las sesiones con consentimiento.':'La medición está inactiva. Copiar el enlace no inicia el piloto.';
  link();
}
function scheduleLabel(){
  const d=$('start').valueAsNumber;
  if(!Number.isFinite(d) || !$('start').validity.valid){$('dates').textContent='Revisa la fecha.';return;}
  const end=new Date(d+59*86400000).toISOString().slice(0,10);
  $('dates').textContent=asDay($('start').value)+' – '+asDay(end)+' · 60 días';
  $('launch').textContent=$('start').value===model.today?'Iniciar piloto hoy':'Programar piloto';
}
$('start').oninput=scheduleLabel;
$('schedule').onsubmit=e=>{
  e.preventDefault();
  if(!confirm('¿Confirmas estas fechas para iniciar el piloto? '+$('dates').textContent))return;
  if(!confirm('La fecha de inicio quedará fija. ¿La agencia ya autorizó activar el piloto en esa fecha?'))return;
  sync({action:'start',start:$('start').value});
};
$('pause').onclick=()=>{
  const resume=model.status==='paused';
  if(confirm((resume?'¿Reanudar':'¿Pausar')+' el piloto? La fecha final sigue siendo el '+asDay(model.end)+'.'))sync({action:resume?'resume':'pause'});
};
$('baseline').onsubmit=e=>{
  e.preventDefault();
  sync({action:'baseline',days:$('days').valueAsNumber,visits:$('visits').valueAsNumber,bookings:$('sales').valueAsNumber,paid:amount($('money').valueAsNumber)});
};

function link(){
  const campaign=$('campaign').value;
  const valid=/^[a-z0-9_-]{1,36}$/.test(campaign) && !/[0-9]{7}/.test(campaign);
  const url=new URL('https://www.salisepp.ch/almas-viajeras/');
  url.searchParams.set('viaje',$('landing').value);
  url.searchParams.set('utm_source',$('medium').value);
  url.searchParams.set('utm_campaign',campaign);
  $('url').value=valid?url.href:'';
  $('copy').disabled=!valid;
  $('copied').textContent=valid?'':'Revisa la campaña. Usa hasta seis dígitos seguidos.';
}
$('landing').onchange=$('medium').onchange=$('campaign').oninput=link;
$('copy').onclick=async()=>{
  try{
    await navigator.clipboard.writeText($('url').value);
    $('copied').textContent='Enlace copiado.';
  }catch{
    $('url').focus();$('url').select();
    $('copied').textContent='Selecciona Copiar en tu dispositivo.';
  }
};

function csv(name,rows) {
  const cell=x=>{
    const raw=String(x??'').replace(/[\r\n\t]/g,' ');
    return '"'+(/^\s*[=+@-]/.test(raw)?"'":'')+raw.replaceAll('"','""')+'"';
  };
  const text=rows.map(r=>r.map(cell).join(',')).join('\r\n');
  const file=new Blob(['\uFEFF',text],{type:'text/csv;charset=utf-8;'});
  const a=newEl('a');a.href=URL.createObjectURL(file);a.download='Almas-'+name+'-'+model.today+'.csv';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
}
$('exportDaily').onclick=()=>{
  const groups=grouped(...data(),['day','tour','source','campaign']).sort((a,b)=>a.cols[0].localeCompare(b.cols[0]));
  csv('diario',[['Día CDMX','Viaje','Canal','Campaña','Visitas','Vistas','Clics','Solicitudes vigentes','Reservadas sin pago','Con pago','Lugares con pago','Cobrado MXN','Canceladas'],
    ...groups.map(r=>[...r.cols,r.visits,r.views,r.clicks,r.received,r.reserved,r.bookings,r.seats,r.paid.toFixed(2),r.cancelled])]);
};
$('exportLeads').onclick=()=>csv('folios',[['Folio','Día del clic CDMX','Viaje','Canal','Campaña','Personas','Fecha solicitada','Salida','Estado','Cobrado MXN'],
  ...leads().map(r=>[r.ref,r.day,r.tour,r.source,r.campaign,r.people,r.date,r.pickup,stages.get(r.status),Number(r.paid||0).toFixed(2)])]);
