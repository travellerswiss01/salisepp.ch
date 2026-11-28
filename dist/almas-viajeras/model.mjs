export const KEY='almas-reservas-demo-v1';
export const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export function dateOK(d,min=today()) {return typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&!!Date.parse(d)&&new Date(d).toISOString().slice(0,10)===d&&d>=min}
export const initial=()=>({slots:[],requests:[]});
export const available=(s,slot)=>slot.capacity-s.requests.filter(r=>r.operatorId===slot.operatorId&&r.tourId===slot.tourId&&r.date===slot.date&&r.status==='confirmed').reduce((n,r)=>n+r.people,0);
export const departure=(s,operatorId,tourId,date)=>s.slots.find(d=>d.operatorId===operatorId&&d.tourId===tourId&&d.date===date);
export function saveSlot(s,slot,min=today()){
  if(!dateOK(slot.date,min)||!Number.isInteger(slot.capacity)||slot.capacity<1||slot.capacity>500)throw Error('Elige una fecha válida y un cupo de 1 a 500.');
  const existing=departure(s,slot.operatorId,slot.tourId,slot.date);
  if(available(s,slot)<0)throw Error('El cupo no puede bajar de las plazas confirmadas.');
  return {...s,slots:existing?s.slots.map(x=>x===existing?slot:x):[...s.slots,slot]};
}
export function addRequest(s,r,min=today()){
  if(!dateOK(r.date,min)||!Number.isInteger(r.people)||r.people<1||r.people>30)throw Error('Elige una fecha válida y de 1 a 30 personas.');
  const slot=departure(s,r.operatorId,r.tourId,r.date);
  if(slot&&available(s,slot)<r.people)throw Error('No hay suficientes plazas de prueba para esta fecha.');
  const existing=s.requests.find(x=>x.operatorId===r.operatorId&&x.tourId===r.tourId&&x.date===r.date&&x.people===r.people&&x.status==='pending');
  if(existing)return [s,existing];
  return [{...s,requests:[{...r,status:'pending'},...s.requests]},{...r,status:'pending'}];
}
export function setStatus(s,operatorId,id,status,min=today()){
  const r=s.requests.find(x=>x.operatorId===operatorId&&x.id===id);
  if(!r||!['pending','confirmed','cancelled'].includes(status))throw Error('Solicitud no disponible.');
  if(r.status===status)return s;
  if(status==='confirmed'){
    if(!dateOK(r.date,min))throw Error('La fecha ya pasó.');
    const slot=departure(s,operatorId,r.tourId,r.date);
    if(!slot)throw Error('Agrega primero una salida de prueba para esta fecha.');
    if(available(s,slot)<r.people)throw Error('No hay cupo suficiente para confirmar.');
  }
  return {...s,requests:s.requests.map(x=>x===r?{...x,status}:x)};
}
export function waMessage(tour,date,people){
  return 'Hola, me interesa '+tour.title+'. ¿Hay disponibilidad y cuál es el precio vigente para '+people+(people===1?' persona':' personas')+' el '+date+'? Gracias.';
}
