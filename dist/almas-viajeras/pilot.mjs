// Official contact as published by @almasviajerasalmundo. No business API or automated send.
export const monarca={
 id:'monarca',title:'Mariposa monarca y Angangueo',location:'Michoacán',duration:'1 día',category:'Escapadas',
 description:'Camina con un guía por el santuario El Rosario y descubre el centro de Angangueo. La comida corre por tu cuenta.',
 referenceDate:'20 de febrero · año y cupo por confirmar',referencePrice:'$1,150 MXN por persona · anticipo de $500 MXN',
 source:'https://www.instagram.com/almasviajerasalmundo/'
};
export const pickupList=['Metro Oceanía','Metro San Cosme'];
export const currency=n=>'$'+n.toLocaleString('es-MX')+' MXN';
export function incoming(query,trips){
 const params=new URLSearchParams(query),id=params.get('viaje'),campaign=(params.get('utm_campaign')||'').toLowerCase();
 const raw=(params.get('utm_source')||'directo').toLowerCase();
 return {tour:trips.find(t=>t.id===id)?.id||'catalogo',
  source:['instagram','facebook','whatsapp','directo'].includes(raw)?raw:'otro',
  campaign:/^[a-z0-9_-]{1,36}$/.test(campaign)&&!/[0-9]{7}/.test(campaign)?campaign:'organico'};
}
export const fresh=()=>crypto.randomUUID().replaceAll('-','');
export const folio=id=>'AV-'+id.slice(0,12).toUpperCase();
export function message(t,people,date,pickup,ref=''){
 const when=date?' para el '+new Intl.DateTimeFormat('es-MX',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z')):t.id==='monarca'?' para la salida anunciada del 20 de febrero':' para la próxima salida';
 const count=people===1?'un lugar':people+' lugares';
 return '¡Hola, Almas Viajeras! Me interesa el viaje «'+t.title+'». ¿Tienen '+count+when+(pickup?', saliendo de '+pickup:'')+'? ¿Me confirman la fecha, el precio y el anticipo? Gracias.'+(ref?' · Folio '+ref:'');
}
export const chatURL=text=>'https://wa.me/5215534946067?text='+encodeURIComponent(text);
