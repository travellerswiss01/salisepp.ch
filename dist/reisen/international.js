'use strict';
const copy = {
 de:['Reise planen','Vergleiche bei den Anbietern. Sie zeigen dir aktuelle Preise und Verfügbarkeit.','Startort','Reiseziel','Abreise','Rückreise','Erwachsene','Suche vorbereiten','Flüge','Unterkünfte','ÖV-Route','Die Rückreise muss nach der Abreise liegen.'],
 en:['Plan your trip','Compare options on the providers’ websites for current prices and availability.','From','Destination','Departure','Return','Adults','Prepare search','Flights','Stays','Public transport','Return must be after departure.'],
 fr:['Prépare ton voyage','Consulte les sites des prestataires pour comparer les prix et les disponibilités.','Départ de','Destination','Date de départ','Date de retour','Adultes','Préparer la recherche','Vols','Hébergements','Transports publics','Le retour doit suivre le départ.'],
 it:['Organizza il tuo viaggio','Confronta prezzi e disponibilità aggiornati sui siti dei fornitori.','Partenza da','Destinazione','Data di partenza','Data di ritorno','Adulti','Prepara la ricerca','Voli','Alloggi','Trasporti pubblici','Il ritorno deve essere successivo alla partenza.'],
 es:['Planifica tu viaje','Compara precios y disponibilidad actualizados en las páginas de los proveedores.','Origen','Destino','Salida','Regreso','Adultos','Preparar búsqueda','Vuelos','Alojamiento','Transporte público','El regreso debe ser posterior a la salida.']
};
const byId=id=>document.getElementById(id);
const form=document.querySelector('form');
const fields=form.elements;
const locale=byId('lang');
const requested=new URLSearchParams(location.search).get('lang');
locale.value=Object.hasOwn(copy,requested)?requested:'de';
const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zurich'}).format(new Date());
fields.start.min=today;
function renderLanguage(){
 document.documentElement.lang=locale.value;
 const words=copy[locale.value];
 ['title','intro','from','to','leave','back','people','submit'].forEach((id,index)=>byId(id).textContent=words[index]);
 document.title='Salisepp · '+words[0];
 byId('answer').replaceChildren();fields.end.setCustomValidity('');
}
locale.addEventListener('change',renderLanguage);
form.addEventListener('input',()=>{byId('answer').replaceChildren();fields.end.setCustomValidity('');fields.end.min=fields.start.value||today;});
form.addEventListener('submit',event=>{
 event.preventDefault();
 const words=copy[locale.value];
 if(fields.end.value<=fields.start.value){fields.end.setCustomValidity(words[11]);fields.end.reportValidity();return;}
 const from=fields.origin.value.trim(),to=fields.destination.value.trim();
 if(!from||!to){const missing=!from?fields.origin:fields.destination;missing.value='';missing.reportValidity();return;}
 const start=fields.start.value,end=fields.end.value,count=fields.travelers.value;
 const links=[
 ['https://www.google.com/travel/flights',{q:'Flights from '+from+' to '+to+' on '+start+' returning '+end+' for '+count+' adults',curr:'CHF',hl:locale.value}],
 ['https://www.booking.com/searchresults.html',{ss:to,checkin:start,checkout:end,group_adults:count,no_rooms:'1',selected_currency:'CHF',lang:locale.value}],
 ['https://www.google.com/maps/dir/',{api:'1',origin:from,destination:to,travelmode:'transit'}]
 ];
 const answer=byId('answer');answer.replaceChildren();
 const summary=document.createElement('h2');summary.textContent=from+' → '+to;answer.append(summary);
 links.forEach(([base,parameters],index)=>{const a=document.createElement('a');a.textContent=words[8+index];a.href=base+'?'+new URLSearchParams(parameters);a.target='_blank';a.rel='noopener noreferrer';answer.append(window.TravelLinks.apply(a));});
 const calendarLabels={de:'Reisedaten im Kalender speichern',en:'Save travel dates to calendar',fr:'Enregistrer les dates dans le calendrier',it:'Salva le date nel calendario',es:'Guardar fechas en el calendario'};
 const calendar=document.createElement('button');calendar.type='button';calendar.textContent=calendarLabels[locale.value];
 calendar.addEventListener('click',()=>{
  const next=new Date(end+'T12:00:00Z');next.setUTCDate(next.getUTCDate()+1);
  const escapeIcs=value=>value.replace(/\\/g,'\\\\').replace(/[,;]/g,match=>'\\'+match).replace(/[\r\n]+/g,' ');
  const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  const content=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Salisepp//Travel Plan//DE','BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@salisepp.ch','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+start.replaceAll('-',''),'DTEND;VALUE=DATE:'+next.toISOString().slice(0,10).replaceAll('-',''),'SUMMARY:'+escapeIcs(from+' → '+to),'STATUS:TENTATIVE','END:VEVENT','END:VCALENDAR',''].join('\r\n');
  const blob=URL.createObjectURL(new Blob([content],{type:'text/calendar;charset=utf-8'}));const save=document.createElement('a');save.href=blob;save.download='salisepp.reisen.ics';save.click();setTimeout(()=>URL.revokeObjectURL(blob),1000);
 });answer.append(calendar);
});
renderLanguage();
