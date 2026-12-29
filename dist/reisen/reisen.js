(() => {
 'use strict';
 const engine=window.ReisePreise,grid=el('offers'),count=el('count'),air=el('air'),filters=document.querySelectorAll('button[data-category]');
 el('excursions').querySelectorAll('a').forEach(a=>window.TravelLinks.apply(a));
 let chosen='all',loaded=false;
 function draw(){
  grid.replaceChildren();
  const selection=engine.all().filter(x=>chosen==='all'||x.kind===chosen);
  const data=selection.filter(x=>x.id!=='flugtipps');
  const hints=selection.find(x=>x.id==='flugtipps');
  const target=el('flightnews');
  target.replaceChildren();target.hidden=!hints;
  if(hints){
   target.append(tag('h3','Neue Flughinweise'),tag('p','Diese externen Beiträge erwähnen die Schweiz oder einen Schweizer Flughafen. Flugrichtung, Preis und Verfügbarkeit sind ungeprüft. Vergleiche die Konditionen direkt bei der Fluggesellschaft.'));
   const list=tag('ul');
   hints.links.forEach((news,i)=>{
    const item=tag('li');
    item.append(link(news.cities.join(' · ')+' · '+engine.nice(news.day)+' · '+new URL(news.url).hostname.replace(/^www\./,'')+' (Beitrag '+(i+1)+')',news.url));
    list.append(item);
   });
   target.append(list,tag('small','Automatische Suche vom '+engine.nice(hints.checked)+' · keine Preiszusage'));
  }
  count.textContent=!loaded?'Preisstand konnte nicht geladen werden. Die direkte Suche ist verfügbar.':data.length?data.length+(data.length===1?' Angebot':' Angebote')+' · zuletzt geprüft am '+engine.nice(data.map(x=>x.checked).sort().pop()):'Hier gibt es gerade kein bestätigtes Angebot. Du kannst direkt beim Anbieter suchen.';
  for(const entry of data){
   const box=tag('article',null,'offer'),label=tag('div',null,'label');
   label.append(tag('span',entry.source),tag('strong',entry.headline));
   const a=link('Bei '+entry.source+' prüfen',entry.href);
   box.append(label,tag('h3',entry.title),tag('p',entry.info),tag('small','Geprüft am '+engine.nice(entry.checked)),a);
   if(entry.places){
    const more=tag('details'),list=tag('ul');
    more.append(tag('summary','Vergünstigungen anzeigen'),list);
    for(const [name,discount] of entry.places)list.append(tag('li',name+' · '+(discount===100?'Eintritt mit Karte inbegriffen':discount+' % Rabatt')));
    more.append(link('Zürich Tourismus · www.zuerich.com','https://www.zuerich.com/en/open-data-version-20'),tag('small','Auswahl und Kürzung der offenen Daten'),link('CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'));
    box.insertBefore(more,a);
   }
   grid.append(box);
  }
  if(chosen==='flight'||!data.length)air.open=true;
  if(el('layer').value==='deals'||el('layer').value==='flights')renderMap();
 }
 filters.forEach(btn=>btn.addEventListener('click',()=>{
  chosen=btn.dataset.category;
  filters.forEach(other=>other.setAttribute('aria-pressed',String(other===btn)));
  if(chosen==='flight'&&!air.open&&engine.all().some(r=>r.id==='easyjet')){el('airsearch').elements.origin.value='Genf';el('airsearch').elements.destination.value='London';el('airlinks').replaceChildren()}
  draw();
 }));
 async function refresh(){
  try{
   const r=await fetch('preise.json',{cache:'no-cache',signal:globalThis.AbortSignal?.timeout?.(8500)});
   if(!r.ok)throw Error('Stand fehlt');
   const data=await r.json();if(!Array.isArray(data))throw Error('Format');
   engine.set(data);loaded=true;
  }catch{loaded=false}
  draw();
 }
 refresh();
 let last=engine.date(new Date());
 function update(){const now=engine.date(new Date());if(now!==last){last=now;draw();refresh()}}
 window.addEventListener('pageshow',update);document.addEventListener('visibilitychange',update);setInterval(update,60000);
 const f=el('airsearch'),fields=f.elements,airlinks=el('airlinks');
 const today=engine.date(new Date()),d=new Date(today+'T12:00:00Z');
 const plus=n=>new Date(+d+n*86400000).toISOString().slice(0,10);
 fields.start.min=today;fields.start.value=plus(14);fields.end.min=plus(15);fields.end.value=plus(18);
 f.oninput=()=>{airlinks.replaceChildren();fields.end.min=fields.start.value?new Date(Date.parse(fields.start.value)+86400000).toISOString().slice(0,10):today;};
 f.onsubmit=e=>{
  e.preventDefault();airlinks.replaceChildren();
  const {origin:from,destination:dest,start,end}=Object.fromEntries(new FormData(f));
  if(!start||start<engine.date(new Date())||!end||end<=start){airlinks.textContent='Wähle ein gültiges Reisedatum und einen späteren Rückflug.';return;}
  const options=tag('div',null,'actions');
  for(const city of [from,...['Zürich','Basel','Genf'].filter(c=>c!==from)]){
   const params=new URLSearchParams({q:'Flights from '+city+' to '+dest+' on '+start+' returning '+end+' for 1 adult',hl:'de',curr:'CHF'});
   options.append(link('Ab '+city,'https://www.google.com/travel/flights?'+params));
  }
  const swiss={'Zürich':{Porto:'zuerich-porto',London:'zuerich-london','Málaga':'zuerich-malaga',Rom:'zuerich-rom',Barcelona:'zuerich-barcelona'},Genf:{Lissabon:'genf-lissabon'}};
  const route=swiss[from]?.[dest];
  if(route)options.append(link('Strecke bei SWISS','https://www.swiss.com/lhg/ch/de/o-d/cy-cy/'+route));
  options.append(link('Unterkunft bei Booking.com','https://www.booking.com/searchresults.de.html?'+new URLSearchParams({ss:dest,checkin:start,checkout:end,group_adults:'1',no_rooms:'1',selected_currency:'CHF'})));
  airlinks.append(tag('h3',dest+' · '+engine.nice(start)+' bis '+engine.nice(end)),tag('p','Google Flights für eine Person öffnen.'+(route?' Bei der Fluggesellschaft wählst du die Daten nochmals aus.':'')),options);
 };
 const form=el('abo'),box=el('letter'),msg=el('mailcopy'),copied=el('copied');
 form.oninput=()=>{box.hidden=true;msg.value='';el('openmail').removeAttribute('href');copied.textContent='';};
 form.onsubmit=e=>{
  e.preventDefault();
  const data=new FormData(form),route=data.get('route').trim(),period=data.get('period').trim(),limit=Number(data.get('limit'));
  if(!route||!period||!(limit>0))return;
  msg.value=['Grüezi Sepp','','Ich interessiere mich für Salisepp Reisen Premium für CHF 9.90 pro Monat auf Rechnung, monatlich kündbar.','Meine Route ist '+route+'.','Reisezeitraum '+period+'.','Mein Budget beträgt CHF '+limit+' pro Person für die Hin- und Rückreise.','','Bitte sende mir ein unverbindliches Angebot mit Startdatum und Bedingungen. Diese Anfrage löst keine Bestellung aus.','','Freundliche Grüsse'].join('\n');
  el('openmail').href='mailto:sepp@salisepp.ch?subject='+encodeURIComponent('Anfrage Salisepp Reisen Premium')+'&body='+encodeURIComponent(msg.value);
  box.hidden=false;el('openmail').focus();
 };
 el('copyletter').onclick=async()=>{try{await navigator.clipboard.writeText(msg.value);copied.textContent='Kopiert. Du kannst den Text in deine E-Mail einfügen.'}catch{msg.focus();msg.select();copied.textContent='Kopiere den markierten Text.'}};
})();
