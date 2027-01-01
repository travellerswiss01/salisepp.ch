'use strict';
const $ = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];
const encode = encodeURIComponent;
const localised = all('[data-en]');
localised.forEach(el => {el.dataset.it = el.textContent});
let lang = 'it';
const say = (it, en, de) => ({it,en,de})[lang];
const toSepp = text => 'https://wa.me/41762552256?text=' + encode(text);
const photos = all('.landscape img');
let scene = 0;
function switchScene(){
  scene = 1-scene;
  photos.forEach((photo,i)=>photo.classList.toggle('visible',i===scene));
  $('place').textContent = ['Piazza dei Miracoli','Lungarni · Ponte Solferino'][scene];
}
$('prev').onclick = $('nextPhoto').onclick = switchScene;
const tabs = all('[role="tab"]');
function showStep(n,go=false,deepLink=false){
  tabs.forEach((tab,i)=>{
    const chosen = i===n;
    tab.setAttribute('aria-selected',String(chosen));
    tab.tabIndex = chosen ? 0 : -1;
    $('panel'+i).hidden = !chosen;
  });
  if(deepLink)return;
  tabs[n].focus({preventScroll:true});
  if(go || $('schede').getBoundingClientRect().top < -5 || $('schede').getBoundingClientRect().top > innerHeight*.38) $('schede').scrollIntoView();
}
tabs.forEach((tab,i)=>{
  tab.onclick = ()=>showStep(i);
  tab.onkeydown = event=>{
    const dest = {ArrowLeft:(i+3)%4,ArrowRight:(i+1)%4,Home:0,End:3}[event.key];
    if(dest!==undefined){event.preventDefault();showStep(dest)}
  };
});
all('[data-step]').forEach(btn=>btn.onclick = ()=>showStep(Number(btn.dataset.step),true));
for(let i=30;i<=48;i++){
  const time=String(Math.floor(i/2)%24).padStart(2,'0') + (i%2===0 ? ':00' : ':30');
  $('eta').add(new Option(time,time));
}
$('eta').value='18:30';
function updateArrival(){
  const time=$('eta').value;
  $('arrival').textContent = say(
    'Ciao Khushal e Suliman, ho una prenotazione per oggi. Arriverò '+(time==='00:00'?'verso mezzanotte':'verso le '+time)+'. Come posso ritirare le chiavi? Grazie!',
    'Hi Khushal and Suliman, I have a reservation for today. I’ll be there around '+time+'. How can I collect the keys? Thank you!',
    'Hallo Khushal und Suliman, ich habe für heute reserviert und komme gegen '+time+' Uhr an. Wie bekomme ich die Schlüssel? Vielen Dank!');
}
$('eta').onchange=updateArrival;
const start=$('from'), end=$('to');
const today = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
function plusDays(date, n) {
  const d=new Date(date+'T12:00:00Z');
  d.setUTCDate(d.getUTCDate()+n);
  return d.toISOString().slice(0,10);
}
start.min=today;
start.value=plusDays(today,1);
end.min=plusDays(today,2);
end.value=plusDays(today,3);
function pretty(d){
  return new Date(d+'T12:00:00Z').toLocaleDateString(say('it-IT','en-GB','de-CH'),{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Rome'});
}
function updateRequest(){
  const valid = start.validity.valid && end.validity.valid && start.value < end.value;
  const target=$('enquiry');
  if(!valid){
    target.textContent=say('Scegli un arrivo da oggi in poi e una partenza successiva.','Choose an arrival from today onwards and a later departure.','Wähle die Anreise ab heute und ein späteres Abreisedatum.');
    return;
  }
  const a=pretty(start.value),b=pretty(end.value),n=$('guests').value;
  const guests=n==='1'?say('una persona','one person','eine Person'):n+say(' persone',' people',' Personen');
  target.textContent=say(
    'Buongiorno, avete disponibilità per '+guests+' dal '+a+' al '+b+'? Quanto costerebbe il soggiorno in totale? Grazie!',
    'Hello, do you have availability for '+guests+' from '+a+' to '+b+'? What would the total price be? Thank you!',
    'Guten Tag, habt ihr vom '+a+' bis '+b+' Platz für '+guests+'? Wie viel kostet der Aufenthalt insgesamt? Vielen Dank!');
}
start.oninput=()=>{
  if(start.value && start.validity.valid){
    end.min=plusDays(start.value,1);
    if(end.value && end.value<end.min)end.value=end.min;
  }
  updateRequest();
};
end.oninput=$('guests').onchange=updateRequest;
function chosenPlan(){
  const radio=document.querySelector('[name="plan"]:checked');
  const box=radio.closest('label');
  const title=box.querySelector('b').textContent,description=box.querySelector('.opt span').textContent;
  const cost={guide:290,site:490,tour:390,all:890}[radio.value]+' €';
  const frequency=say('Una tantum','One-time fee','Einmalig');
  const monthly=radio.value==='all'?say(' + 49 €/mese',' + 49 €/month',' + 49 €/Monat'):'';
  const fee=frequency+monthly;
  return {title,description,cost,fee,full:cost+' '+fee.toLowerCase(),tour:['all','tour'].includes(radio.value)};
}
function updateChoice(){
  const p=chosenPlan();
  $('selection').textContent=p.title;
  $('frequency').textContent=p.fee;
  $('sum').textContent=p.cost;
  $('example').hidden=!p.tour;
  $('example').href='/360/biottos/?lang='+lang+'&geschenkplakat=0#station-4';
  $('ask').href=toSepp(say('Ciao Sepp, siamo di Luna di Pisa. Ho una domanda sulla tua proposta','Hi Sepp, I’m contacting you from Luna di Pisa. I have a question about your offer','Hoi Sepp, ich melde mich von Luna di Pisa. Ich habe eine Frage zu deiner Offerte')+' («'+p.title+'», '+p.full+').');
}
$('plans').onchange=updateChoice;
const order=$('order');
function prepareReview(show){
  $('verification').hidden=show;
  $('review').hidden=!show;
  order.scrollTop=0;
  if(show)$('message').focus({preventScroll:true});
}
$('accept').onclick=()=>{
  const p=chosenPlan();
  $('summarytitle').textContent=p.title;
  $('description').textContent=p.description;
  $('orderprice').textContent=p.full;
  $('authorized').checked=false;
  prepareReview(false);
  order.showModal();
};
$('confirm').onsubmit=event=>{
  event.preventDefault();
  const who=$('name').value.trim().replace(/\s+/gu,' ');
  if(!who || !$('authorized').checked)return;
  const p=chosenPlan();
  const text=say(
    'Ciao Sepp, sono '+who+'. A nome di Luna di Pisa confermo l’incarico a SALISEPP per «'+p.title+'» al prezzo di '+p.full+'.',
    'Hi Sepp, I’m '+who+'. On behalf of Luna di Pisa I confirm the order with SALISEPP for “'+p.title+'” at '+p.full+'.',
    'Hoi Sepp, ich bin '+who+'. Im Namen von Luna di Pisa erteile ich SALISEPP den Auftrag für «'+p.title+'» zum Preis von '+p.full+'.'
  )+'\n\n'+p.description+'\n\n'+say('Sono autorizzato/a a conferire questo incarico.','I am authorised to place this order.','Ich bin zur Auftragserteilung berechtigt.')+'\nhttps://www.salisepp.ch/luna-di-pisa/#proposta';
  $('message').value=text;
  $('wa').href=toSepp(text);
  $('email').href='mailto:sepp@salisepp.ch?subject='+encode('Luna di Pisa · '+p.title+' · '+p.full)+'&body='+encode(text);
  prepareReview(true);
};
$('edit').onclick=()=>{prepareReview(false);$('name').focus()};
$('copy').onclick=async()=>{
  try{
    await navigator.clipboard.writeText($('message').value);
    $('copy').textContent=say('Copiato','Copied','Kopiert');
  }catch{
    $('message').focus();$('message').select();
    $('copy').textContent=say('Testo selezionato','Text selected','Text ausgewählt');
  }
  setTimeout(()=>{$('copy').textContent=$('copy').dataset[lang]},2200);
};
order.onclose=()=>{
  $('confirm').reset();
  $('message').value='';
  ['wa','email'].forEach(id=>$(id).removeAttribute('href'));
};
$('sources').onclick=()=>$('about').showModal();
$('enlarge').onclick=()=>$('detail').showModal();
all('.close').forEach(button=>button.onclick=()=>button.closest('dialog').close());
function setLanguage(code){
  lang=code;
  document.documentElement.lang=lang;
  $('lang').value=lang;
  document.querySelector('.code').textContent=lang.toUpperCase();
  localised.forEach(el=>{el.textContent=el.dataset[lang]});
  all('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
  all('.close').forEach(b=>b.setAttribute('aria-label',say('Chiudi','Close','Schliessen')));
  $('prev').setAttribute('aria-label',say('Foto precedente','Previous photo','Vorheriges Foto'));
  $('nextPhoto').setAttribute('aria-label',say('Foto successiva','Next photo','Nächstes Foto'));
  updateArrival();updateRequest();updateChoice();
}
$('lang').onchange=()=>setLanguage($('lang').value);
all('[data-lang]').forEach(b=>b.onclick=()=>setLanguage(b.dataset.lang));
const initial=new URLSearchParams(location.search).get('lang');
setLanguage(['it','de','en'].includes(initial)?initial:'it');

// Entrance close-up and on-demand Google Street View.
function setZoom(zoom){
  $('zoomNotice').setAttribute('aria-pressed',String(zoom));
  $('zoomText').textContent=zoom?say('Foto intera','Full photo','Ganzes Foto'):say('Vedi dettaglio','Zoom in','Detail ansehen');
}
$('zoomNotice').onclick=()=>setZoom($('zoomNotice').getAttribute('aria-pressed')!=='true');
$('detail').onclose=()=>setZoom(false);
$('street').onclick=()=>{
  const frame=document.createElement('iframe');
  frame.title='Google Street View · Viale Francesco Bonaini, Pisa';
  frame.allowFullscreen=true;
  frame.referrerPolicy='strict-origin-when-cross-origin';
  frame.src='https://www.google.com/maps/embed?pb=!4v1798823321845!6m8!1m7!1sJWViaFEcscUHwcY_XpxhvQ!2m2!1d43.70996874834986!2d10.40155333768024!3f22.727712644365283!4f0.8738575725086406!5f1.6715533031636123';
  $('facade').showModal();
  $('streetLoading').hidden=false;
  frame.addEventListener('load',()=>{$('streetLoading').hidden=true},{once:true});
  $('streetFrame').replaceChildren(frame);
};
$('facade').onclose=()=>$('streetFrame').replaceChildren();
$('toNotice').onclick=()=>{$('facade').close();$('detail').showModal()};
function entranceLink(){
  if(location.hash!=='#ingresso')return;
  showStep(1,false,true);
  $('schede').scrollIntoView({block:'start',behavior:'instant'});
}
window.addEventListener('hashchange',entranceLink);
if(location.hash==='#ingresso'){
  entranceLink();
  document.fonts.ready.then(entranceLink);
}
