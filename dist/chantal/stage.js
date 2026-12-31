window.Stage=(()=>{
'use strict';
const $=id=>document.getElementById(id);
const esc=value=>String(value??'').replace(/[<>"'&]/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[s]);
const params=new URLSearchParams(location.search), code='CHANTAL-GOLD', words=['de','en','fr','it'];
let lang=words.includes(params.get('lang'))?params.get('lang'):'de';
const t=(...values)=>values[words.indexOf(lang)]??values[0];
const ref=(params.get('ref')||'').trim().toUpperCase(),valid=ref===code||ref==='CHANTAL360';
const slug='';
const langTag={de:'de-CH',en:'en-GB',fr:'fr-CH',it:'it-CH'}[lang];
document.documentElement.lang=langTag;
const langLabel=t('Sprache','Language','Langue','Lingua'),share=t('Einladung teilen','Share invitation','Partager l’invitation','Condividi invito'),copy=t('Link kopieren','Copy link','Copier le lien','Copia link');
const studio=t('Künstlerbereich','Artist access','Espace artiste','Area artista'), invite=t('Einladung','Invitation','Invitation','Invito'), tickets=t('Tickets kaufen','Buy tickets','Billetterie','Acquista biglietti');
const nav={home:t('Start','Home','Accueil','Inizio'),music:t('Musik','Music','Musique','Musica'),klavier:t('Klavier','Piano','Piano','Piano'),concert:t('Konzerte','Concerts','Concerts','Concerti'),offers:t('Anfragen','Booking','Contact','Richieste'),invite,studio,live:'360° & VIP'};
const paths={home:'start',music:'musik',klavier:'klavier',concert:'konzerte',offers:'anfragen',invite:'einladung',studio:'studio',live:'360'};
const findView=()=>Object.entries(paths).find(([,v])=>v===new URLSearchParams(location.search).get('view'))?.[0]||((valid||params.has('ref'))?'invite':'home');
const first=findView();
const btn=(v,text,cls='')=>`<button type="button" class="cs-button ${cls}" data-act="tab" data-val="${v}">${text}</button>`;
const sub=t('Klavier · Komposition · Konzert','Piano · Composition · Concert','Piano · Composition · Concert','Piano · Composizione · Concerto');
const actionAsk=t('Unverbindlich anfragen','Enquire without obligation','Demander des informations','Chiedi informazioni');
const editorRef='';
const launchName=(new URLSearchParams(location.hash.slice(1)).get('for')||'').replace(/[\x00-\x1f\u202a-\u202e]/g,'').trim().slice(0,40);
const upcoming=()=>Season.shows.filter(s=>Date.parse(s.end)>Date.now());
const liveHeading=t('Von zu Hause','From home','Depuis chez vous','Da casa');
const isFestival=s=>s.kind==='festival';
function timed(s) {
 const tz={timeZone:'Europe/Zurich'};
 if(isFestival(s)) {
  const fmt=new Intl.DateTimeFormat(langTag,{...tz,day:'numeric',month:'long',year:'numeric'});
  const dates=[s.fromDay,s.toDay].map(day=>new Date(day+'T12:00Z'));
  return fmt.formatRange?.(...dates) || dates.map(date=>fmt.format(date)).join(' – ');
 }
 return new Intl.DateTimeFormat(langTag,{...tz,weekday:'short',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(s.date));
}
const sale=s=>!isFestival(s)&&Date.now()<Date.parse(s.until);
const external=(href,label,cl='cs-gold')=>`<a href="${esc(href)}" class="cs-button ${cl}" target="_blank" rel="noopener noreferrer">${label}</a>`;
const shop=s=>isFestival(s)
 ?external(s.href,t('Festivalprogramm','Festival programme','Programme du festival','Programma del festival'),'')
 :external(s.href,sale(s)?t('Tickets bei ','Tickets at ','Billets sur ','Biglietti su ')+s.shop:t('Zum Veranstalter','Event information','Infos concert','Info evento'),sale(s)?'cs-gold':'');
const desc={
 planet:t('Klavier und mobiles Planetarium','Piano and mobile planetarium','Piano et planétarium mobile','Pianoforte e planetario mobile'),
 cello:t('Mit Florian Rohn am Cello','With Florian Rohn on cello','Avec Florian Rohn au violoncelle','Con Florian Rohn al violoncello'),
 festival:t('Chantal ist im Hauptprogramm. Ihr genauer Auftrittstermin ist noch offen.','Chantal is in the main programme. Her exact performance date is yet to be announced.','Chantal figure au programme principal. La date de son concert reste à préciser.','Chantal è nel programma principale. La data della sua esibizione è ancora da definire.'),
 basel:'Classic bis Pop · Spalenberg 12 · CHF 35 / 45'
};
const notice=s=>isFestival(s)?'':s.kind==='basel'
 ?`<a href="tel:+41612612610">${t('Theaterkasse','Box office','Billetterie','Biglietteria')} · +41 61 261 26 10</a>`
 :sale(s)?'Klosterstrasse 14 · '+t('Einlass ab 19.00 Uhr','Doors open at 19:00','Ouverture à 19 h','Ingresso dalle 19:00')+'<br>A · CHF 48  /  B · CHF 32<br>TWINT · Visa · Mastercard'
 :t('Vorverkauf beendet','Presale closed','Prévente terminée','Prevendita terminata');
const shareEvent=t('Termin teilen','Share event','Partager la date','Condividi evento');
function concertCard(s){
 const info=notice(s);
 const date=isFestival(s)?`<div class="cs-code">${timed(s)}</div>`:`<time datetime="${s.date}">${timed(s)}</time>`;
 return `<article><img src="${esc(s.photo)}" alt=""><div class="cs-inside">${date}
 <h2>${esc(s.title)}</h2><p>${esc(s.place)}<br>${desc[s.kind]}</p>
 <div class="cs-sale">${shop(s)}${info?`<small>${info}</small>`:''}
 <button type="button" class="cs-share-event" data-share-show="${s.kind}" data-show-link="${esc(s.href)}" aria-label="${esc(shareEvent+' · '+s.title)}">${shareEvent}</button>
 <div class="cs-share-result" role="status"></div></div></div></article>`;
}
function attachSharing(){
 document.querySelectorAll('[data-share-show]').forEach(button=>{
  const show=Season.shows.find(s=>s.href===button.dataset.showLink);
  if(!show)return;
  button.onclick=async()=>{
   const title='Chantal Largier · '+show.title;
   const text=[title,timed(show),show.place,desc[show.kind]].join('\n');
   const out=button.nextElementSibling;
   out.textContent='';
   if(navigator.share){
    try{await navigator.share({title,text,url:show.href});return}
    catch(err){if(err.name==='AbortError')return}
   }
   await clip(text+'\n'+show.href,out);
  };
 });
}
const topTitle=t('Jetzt im Vorverkauf','Tickets on sale','Billets en vente','Prevendita aperta');
function next(){
 const s=upcoming()[0];
 return s?`<section class="cs-next"><img src="${esc(s.photo)}" alt=""><div><span class="cs-over">${isFestival(s)?'Festival':sale(s)?topTitle:nav.concert}</span><h2>${s.title}</h2><p>${timed(s)}<span class="show-city"> · ${s.place.split(' · ').pop()}</span></p></div>${btn('concert',t('Konzerte','Concerts','Concerts','Concerti'))}</section>`:'';
}
const accessLabel=t('360° erleben','Explore 360°','Découvrir la 360°','Scopri il 360°');
function options(){
 return `<section class="cs-rows"><div><span class="cs-over">${liveHeading}</span><h2>360° & VIP</h2>${btn('live',accessLabel)}</div><div><span class="cs-over">Chantal Largier</span><h2>${t('Für dich','For you','Pour toi','Per te')}</h2>${btn('invite',t('Einladung öffnen','Open invitation','Ouvrir l’invitation','Apri invito'))}</div><div><span class="cs-over">Chantal Studio</span><h2>${studio}</h2><a class="cs-button" href="/chantal/atelier/">${t('Anmelden','Sign in','Connexion','Accedi')}</a></div></section>`
}
function concerts(film){
 const list=upcoming();
 const intro=t('Konzerte vor Ort','In concert','En concert','Dal vivo');
 return `<section class="cs-section"><div class="cs-line"><div><span class="cs-over">${t('Vor Ort · Schweizer Zeit','In person · Swiss time','En salle · Heure suisse','In sala · Ora svizzera')}</span><h1>${intro}</h1></div>${btn('live','360° & VIP')}</div>
 <div class="cs-events">${list.map(concertCard).join('')||`<p>${t('Neue Termine folgen.','New dates coming soon.','Dates à venir.','Nuove date in arrivo.')}</p>`}</div>
 <p class="cs-muted">${t('Preis, Plätze und Zahlung siehst du im jeweiligen Ticketshop. Das Saalticket enthält keinen digitalen Zugang.','See each box office for prices, seats and payment. Venue tickets do not include online access.','Prix, places et paiement auprès de chaque billetterie. Le billet en salle ne comprend pas l’accès en ligne.','Prezzi, posti e pagamento in biglietteria. Il biglietto in sala non include l’accesso online.')}</p></section>
 ${film}<div class="cs-next cs-sky"><div><span class="cs-over">${liveHeading}</span><h2>${t('Eine andere Perspektive','Another perspective','Une autre perspective','Un’altra prospettiva')}</h2><p>${t('Interesse an 360°, einer Aufzeichnung oder einem VIP-Erlebnis?','Interested in 360°, a replay or VIP?','Intéressé par la 360°, un replay ou une expérience VIP ?','Ti interessa il 360°, il replay o un’esperienza VIP?')}</p></div>${btn('live','360° & VIP')}</div>`
}
const types={
 live:[t('360° live','360° live','Direct à 360°','Diretta a 360°'),t('Den Blick im Konzert selbst lenken.','Choose your own viewing angle.','Choisis ton angle de vue.','Scegli il tuo punto di vista.')],
 replay:[t('Live und Replay','Live and replay','Direct et replay','Diretta e replay'),t('Das Konzert auch später nochmals sehen.','Watch again after the concert.','Revoir le concert plus tard.','Rivedi il concerto in seguito.')],
 vip:[t('VIP mit Videogruss','VIP video message','Message vidéo VIP','Videomessaggio VIP'),t('Eine persönliche Widmung von Chantal anfragen.','Ask for a personal dedication from Chantal.','Demande une dédicace de Chantal.','Chiedi una dedica personale a Chantal.')]
};
let edition='live', cleanSphere=null, priceOffline=false;
function action(){
 const item=Season.offers[edition],href=item?.url;
 return href&&/^https:\/\//.test(href)?external(href,t('Zum Shop','Open shop','Boutique','Negozio')+' · CHF '+esc(item.price)):`<button class="cs-button cs-gold" data-ask="${edition}">${actionAsk}</button>`;
}
function live(){
 return `<section class="cs-section"><div class="cs-line"><div><span class="cs-over">${liveHeading}</span><h1>360° & VIP</h1></div>${btn('concert',nav.concert)}</div>
 <div class="cs-theatre"><div><div class="cs-sky cs-show"><div class="cs-orbit" aria-hidden="true">${Array.from({length:7},(_,i)=>`<i style="transform:rotate(${i*25.71}deg)"></i>`).join('')}</div><span class="cs-over">Chantal Studio</span><h2>${Season.public360?accessLabel:t('Dein Konzerterlebnis','Your concert experience','Ton expérience du concert','Il tuo concerto')}</h2></div>
 <details id="cs-player-box" ${Season.public360?'open':''}><summary>${Season.public360?accessLabel:t('360°-Player mit eigenem Video testen','Try your own 360° video','Essayer votre propre vidéo 360°','Prova un tuo video a 360°')}</summary><div id="cs-sphere-host"></div></details></div>
 <div class="cs-choice"><p class="cs-over">${t('Dein Wunsch','Your choice','Ton choix','La tua scelta')}</p>${Object.entries(types).map(([k,[name,msg]])=>`<button data-edition="${k}" aria-pressed="${edition===k}"><b>${name}<small class="cs-cost"></small></b><span>${msg}</span></button>`).join('')}
 <div id="cs-buy">${action()}</div><p class="cs-muted" id="cs-availability">${availability()}</p></div></div></section>`
}
function availability(){
 if(priceOffline)return t('Preise sind gerade nicht abrufbar. Du kannst direkt bei Chantal anfragen.','Prices are temporarily unavailable. You can contact Chantal directly.','Tarifs indisponibles. Contacte directement Chantal.','Prezzi non disponibili. Scrivi direttamente a Chantal.');
 return Season.offers[edition]?.url?new URL(Season.offers[edition].url).hostname+' · '+t('Verfügbarkeit und Bedingungen im Shop.','Check availability and terms in the shop.','Disponibilité et conditions en boutique.','Disponibilità e condizioni nel negozio.'):t('Unverbindlicher Wunsch. Termin, Preis und Verfügbarkeit sind offen. Keine Zahlung.','Enquiry only. Date, price and availability are unconfirmed. No payment.','Demande sans engagement. Date, tarif et disponibilité à confirmer. Aucun paiement.','Richiesta senza impegno. Data, prezzo e disponibilità da confermare. Nessun pagamento.')
}

let refreshId=0,timer;
async function refresh(){
 if(!$('cs-buy')||document.hidden)return;
 const generation=++refreshId;
 let matrix={},online=false;
 const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),9000);
 try{
  const r=await fetch('/api/chantal/offers',{cache:'no-store',credentials:'omit',signal:abort.signal});
  if(!r.ok)throw Error();
  const data=await r.json();if(!data.offers)throw Error();online=true;
  for(const key of Object.keys(types)){
   const v=data.offers?.[key];if(!v||!/^\d{1,7}\.\d{2}$/.test(v.price)||Number(v.price)<=0)continue;
   if(typeof v.url!=='string'||!/^https:\/\//i.test(v.url))continue;
   let dest;try{dest=new URL(v.url)}catch{continue}
   if(dest.protocol==='https:'&&!dest.username&&!dest.password)matrix[key]={price:v.price,url:dest.href}
  }
 }catch{matrix={};online=false}finally{clearTimeout(timeout)}
 if(generation!==refreshId||!$('cs-buy'))return;
 const prev=Season.offers[edition];Season.offers=matrix;priceOffline=!online;
 document.querySelectorAll('[data-edition]').forEach(b=>{
  const price=b.querySelector('small');const current=matrix[b.dataset.edition];
  if(price)price.textContent=current?'CHF '+current.price:online?t('Auf Anfrage','Enquire','Sur demande','Su richiesta'):'';
 });
 const status=$('cs-availability');
 status.textContent=availability();
 if(prev?.price!==matrix[edition]?.price||prev?.url!==matrix[edition]?.url){
  $('cs-buy').innerHTML=action();
 }
}
document.addEventListener('visibilitychange',refresh);window.addEventListener('pageshow',refresh);
function setupPlayer(){
 const box=$('cs-player-box');if(!box)return;
 const sync=()=>{if(box.open&&!cleanSphere)cleanSphere=SphereStudio.mount($('cs-sphere-host'),{lang,src:Season.public360,title:'Chantal Studio · 360°'});else if(!box.open)closeSphere()};
 box.addEventListener('toggle',sync);sync();
}
function closeSphere(){if(cleanSphere){cleanSphere();cleanSphere=null}}
function unmount(){clearInterval(timer);refreshId++;Season.offers={};priceOffline=false;closeSphere()}
const chooseName=t('Für wen ist die Einladung?','Who is the invitation for?','À qui est destinée l’invitation ?','Per chi è l’invito?');
const greeting=n=>t('Für ','For ','Pour ','Per ')+esc(n||t('dich','you','toi','te'));
const personalLink=name=>location.origin+'/chantal/?ref='+code+'&lang='+lang+(name?'#for='+encodeURIComponent(name):'');
const chosen=()=>($('cs-recipient')?.value.trim()||'').slice(0,40);
const okCopy=t('Kopiert','Copied','Copié','Copiato');
const cap=t('Persönliche Einladung','Personal invitation','Invitation personnelle','Invito personale');
function invitation(){
 return `<section class="cs-invite"><div class="cs-portrait"><img src="https://chantallargier.com/images/chantal_1.jpg" alt="Chantal Largier"></div><div class="cs-letter">
 <div class="cs-over">${cap}</div><h1 id="cs-greeting">${greeting(launchName)}</h1>
 <p>${t('Entdecke meine Musik, spiel ein paar Töne und finde deinen Platz beim nächsten Konzert.','Discover my music, play a few notes and find your seat at the next concert.','Découvre ma musique, joue quelques notes et trouve ta place au prochain concert.','Scopri la mia musica, suona qualche nota e trova il tuo posto al prossimo concerto.')}</p>
 <div class="cs-sign">Chantal Largier</div><div class="cs-seal"><strong>${code}</strong><small>${t('Persönlicher Empfehlungscode','Personal referral code','Code de parrainage','Codice di invito')}</small></div>
 <div class="cs-actions">${btn('concert',tickets,'cs-gold')}${btn('music',t('Musik entdecken','Discover music','Écouter','Ascolta'))}</div>
 <p class="cs-muted">${t('Freier Einstieg ohne Konto. Der Code ist kein Ticket und gewährt keinen Rabatt.','No account needed. The code is not a ticket or a discount.','Accès libre sans compte. Ce code ne vaut ni billet ni réduction.','Accesso senza account. Il codice non è un biglietto né uno sconto.')}</p>
 </div></section><div class="cs-compose"><div><h2>${share}</h2><label for="cs-recipient">${chooseName}</label><input id="cs-recipient" type="text" autocomplete="off" maxlength="40" placeholder="${t('Vorname, optional','First name, optional','Prénom, facultatif','Nome, facoltativo')}" value="${esc(launchName)}"><div class="cs-actions"><button class="cs-button cs-gold" id="cs-share">${share}</button><button class="cs-button" id="cs-copy">${copy}</button></div><div id="cs-copy-result" role="status"></div></div><div><h2>${t('Dein Anlass','Your event','Ton événement','Il tuo evento')}</h2><p>${t('Ein Privatkonzert, ein eigenes Stück oder ein besonderer Abend mit Chantal.','Ask about a private concert, composition or event.','Un concert privé, une composition ou une soirée avec Chantal.','Un concerto privato, una composizione o una serata con Chantal.')}</p>${btn('offers',actionAsk)}</div></div>`
}
async function clip(txt,out){
 try{await navigator.clipboard.writeText(txt);out.textContent=okCopy}catch{const a=document.createElement('textarea');a.readOnly=true;a.value=txt;a.setAttribute('aria-label',copy);out.replaceChildren(a);a.focus();a.select()}
}
const bookingTypes=[
 t('Privatkonzert','Private concert','Concert privé','Concerto privato'),
 t('Individuelle Komposition','Original composition','Composition sur mesure','Composizione su misura'),
 t('Veranstaltung','Event','Événement','Evento'),
 ...Object.values(types).map(v=>v[0])
];
const bookingNotes=[
 t('Klaviermusik in deinem Wohnzimmer','Piano music in your living room','Un piano dans ton salon','Pianoforte nel tuo salotto'),
 t('Ein Musikstück für einen besonderen Anlass','A piece for a special occasion','Une œuvre pour une occasion spéciale','Un brano per un’occasione speciale'),
 t('Klaviermusik für deinen Anlass','Live piano at your event','Du piano pour ton événement','Pianoforte per il tuo evento'),
 ...Object.values(types).map(v=>v[1])
];
const dayPrompts=[
 t('Wähle ein Datum für dein Privatkonzert.','Choose a date for your private concert.','Choisis une date pour ton concert privé.','Scegli una data per il tuo concerto privato.'),
 t('Wann soll dein Stück fertig sein?','When would you like the piece to be ready?','Pour quand souhaites-tu recevoir le morceau ?','Quando vorresti ricevere il brano?'),
 t('Wähle das Datum deiner Veranstaltung.','Choose the date of your event.','Choisis la date de ton événement.','Scegli la data del tuo evento.')
];
let intent=0;
const drafts=Array.from({length:bookingTypes.length},()=>({}));
function requestType(index) {
 intent=index;
 saved=drafts[index];
}
function openEnquiry(index){
 requestType(index ?? (intent<3?intent:0));
}
const address='info@chantallargier.com';
const swissDay=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zurich'}).format(new Date());
const labels=[t('Name','Name','Nom','Nome'),t('Wunschdatum','Preferred date','Date souhaitée','Data desiderata'),t('Ort','Location','Lieu','Luogo'),t('Deine Nachricht','Your message','Ton message','Messaggio')], names=['guest','day','place','note'];
let saved=drafts[0];
const preview=t('Anfrage prüfen','Review enquiry','Vérifier la demande','Controlla la richiesta');
const help=t('Du entscheidest in deiner Mail-App, ob du die Anfrage an Chantal sendest.','You decide whether to send your enquiry to Chantal in your email app.','À toi de décider si tu souhaites envoyer la demande à Chantal dans ta messagerie.','Decidi tu se inviare la richiesta a Chantal nella tua app di posta.');
const occasion=t('Chantal für deinen Anlass.','Chantal for your occasion.','Chantal pour ton événement.','Chantal per il tuo evento.');
const moreDetails=t('Details ergänzen','Add details','Ajouter des détails','Aggiungi dettagli');
const lessDetails=t('Details ausblenden','Hide details','Masquer les détails','Nascondi dettagli');
const localTypes=t('Konzerte & Komposition','Concerts & composition','Concerts et composition','Concerti e composizione');
function enquiryChoices(){
 const digital=intent>=3;
 const first=digital?3:0;
 return bookingTypes.slice(first,first+3).map((label,i)=>{
  const k=first+i;
  return `<button class="booking-type" type="button" aria-controls="cs-form" aria-pressed="${intent===k}" data-enquiry="${k}"><strong>${label}</strong><small>${bookingNotes[k]}</small></button>`;
 }).join('');
}
function booking(){
 const expanded=!!(saved.guest||saved.note||saved.place);
 return `<section class="cs-section cs-enquiry" aria-labelledby="cs-occasion">
 <h1 id="cs-occasion">${intent>=3?nav.live:occasion}</h1>
 <div class="cs-form"><div><div class="booking-types" id="cs-choices" role="group" aria-labelledby="cs-occasion">${enquiryChoices()}</div>
 <img class="cs-book-img" src="https://chantallargier.com/images/private-concerts-2.png" alt="Chantal Largier"></div>
 <div><form id="cs-form">
 <div aria-live="polite" aria-atomic="true"><h2 id="cs-intent">${bookingTypes[intent]}</h2><p id="cs-prompt">${dayPrompts[intent]||bookingNotes[intent]}</p></div>
 <div class="cs-day"><label for="cs-day">${labels[1]}</label><button id="cs-details-toggle" type="button" aria-expanded="${expanded}" aria-controls="cs-extra">${expanded?lessDetails:moreDetails}</button></div>
 <input id="cs-day" type="date" name="day" min="${swissDay()}" value="${esc(saved.day)}">
 <div id="cs-extra" ${expanded?'':'hidden'}>
 <label>${labels[0]}<input autocomplete="name" name="guest" maxlength="80" value="${esc(saved.guest)}"></label>
 <label id="cs-location" ${intent>=3?'hidden':''}>${labels[2]}<input name="place" maxlength="80" value="${esc(saved.place)}"></label>
 <label>${labels[3]}<textarea name="note" rows="3" maxlength="480">${esc(saved.note)}</textarea></label>
 </div>
 ${valid?`<p class="cs-code">${code}</p>`:''}
 <button class="cs-button cs-gold" type="submit">${preview}</button>
 <small>${t('Noch keine Reservierung.','No reservation yet.','Aucune réservation à ce stade.','Nessuna prenotazione effettuata.')}</small></form>
 <div id="cs-review" hidden><h2 tabindex="-1" id="cs-review-title">${preview}</h2><p id="cs-body"></p><small>${help}</small>
 <a href="mailto:${address}">${address}</a>
 <div class="cs-actions"><a class="cs-button cs-gold" id="cs-send">${t('Mail-App öffnen','Open email app','Ouvrir la messagerie','Apri email')}</a><button class="cs-button" id="cs-copy-msg">${t('Text kopieren','Copy message','Copier le texte','Copia testo')}</button><button class="cs-button" id="cs-back">${t('Ändern','Edit','Modifier','Modifica')}</button></div><div id="cs-copy-status" role="status"></div></div></div></div>
 <button type="button" id="cs-other-options">${intent>=3?localTypes:nav.live}</button></section>`
}
function handleForm(){
 const f=$('cs-form');if(!f)return;
 const update=()=>{Object.assign(saved,Object.fromEntries(new FormData(f)))};
 f.oninput=update;f.onchange=update;
 const details=$('cs-details-toggle');
 details.onclick=()=>{
  const extra=$('cs-extra');extra.hidden=!extra.hidden;
  details.setAttribute('aria-expanded',String(!extra.hidden));
  details.textContent=extra.hidden?moreDetails:lessDetails;
 };
 const edit=()=>{
  f.hidden=false;$('cs-review').hidden=true;$('cs-copy-status').textContent='';
  $('cs-body').textContent='';$('cs-send').removeAttribute('href');
 };
 const choices=$('cs-choices');
 function choose(k){
  update();requestType(k);edit();
  for(const name of names)f.elements.namedItem(name).value=saved[name]||'';
  const expanded=!!(saved.guest||saved.place||saved.note);
  $('cs-extra').hidden=!expanded;
  details.setAttribute('aria-expanded',String(expanded));
  details.textContent=expanded?lessDetails:moreDetails;
  for(const button of choices.children)button.setAttribute('aria-pressed',String(Number(button.dataset.enquiry)===intent));
  $('cs-location').hidden=intent>=3;
  $('cs-intent').textContent=bookingTypes[intent];
  $('cs-prompt').textContent=dayPrompts[intent]||bookingNotes[intent];
 }
 choices.onclick=e=>{
  const button=e.target.closest('[data-enquiry]');if(!button)return;
  choose(Number(button.dataset.enquiry));
 };
 $('cs-other-options').onclick=()=>{
  choose(intent>=3?0:3);
  $('cs-occasion').textContent=intent>=3?nav.live:occasion;
  $('cs-other-options').textContent=intent>=3?localTypes:nav.live;
  choices.innerHTML=enquiryChoices();choices.firstElementChild.focus();
  $('cs-occasion').scrollIntoView({block:'start'});
 };
 f.onsubmit=e=>{
  e.preventDefault();update();
  const subject='Chantal Studio · '+bookingTypes[intent];
  const intros=[
   t('Ich würde dich gerne für ein Privatkonzert anfragen.','I would love to invite you to play a private concert.','J’aimerais t’inviter à donner un concert privé.','Mi piacerebbe invitarti a suonare per un concerto privato.'),
   t('Ich würde gerne ein Stück von dir komponieren lassen.','I would love to commission a piece from you.','J’aimerais te commander une composition.','Mi piacerebbe commissionarti un brano.'),
   t('Hättest du Lust, bei meinem Anlass Klavier zu spielen?','Would you be interested in playing at my event?','Aimerais-tu jouer du piano lors de mon événement ?','Ti andrebbe di suonare al mio evento?')
  ];
  const intro=intros[intent]||t('Könntest du mir mehr über «','Could you tell me more about “','Pourrais-tu m’en dire plus sur « ','Potresti dirmi di più su «')+bookingTypes[intent]+t('» erzählen?','”?',' » ?','»?');
  const body=[t('Hallo Chantal,','Hello Chantal,','Bonjour Chantal,','Ciao Chantal,'),'',intro,'',...names.flatMap((k,i)=>!saved[k].trim()||intent>=3&&k==='place'?[]:[labels[i]+' · '+(k==='day'?new Intl.DateTimeFormat(langTag,{dateStyle:'long',timeZone:'Europe/Zurich'}).format(new Date(saved[k]+'T12:00Z')):saved[k].trim())]),valid?'\n'+code:''].join('\n').trim();
  $('cs-body').textContent=body;$('cs-send').href='mailto:'+address+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  f.hidden=true;$('cs-review').hidden=false;$('cs-review-title').focus();
  $('cs-copy-msg').onclick=()=>clip(body,$('cs-copy-status'));
  $('cs-back').onclick=()=>{edit();$('cs-day').focus()};
 }
}
const column={invite:invitation,live,concert:concerts,offers:booking,studio:()=>'<div id="cs-artist"></div>'};
const photo=()=>btn('invite',valid?code:invite,'cs-nav-invite');
const page=(v,film='')=>Object.hasOwn(column,v)?column[v](film):'';
function go(v){
 const u=new URL(location.href);u.searchParams.set('view',paths[v]);
 if(v==='invite'&&!valid)u.searchParams.set('ref',code);
 if(v==='studio'&&(!editorRef||editorRef===code))u.searchParams.set('ref',code);
 if(v!=='invite')u.hash='';
 if(u.href!==location.href)history.pushState(null,'',u.href);
}
function connect(tab,switchTab){
 if(tab==='concert')attachSharing();
 if(tab==='studio'){location.replace('/chantal/atelier/');return}
 if(tab==='live'){
  setupPlayer();refresh();timer=setInterval(refresh,45000);
  document.querySelectorAll('[data-edition]').forEach(x=>x.onclick=()=>{edition=x.dataset.edition;document.querySelectorAll('[data-edition]').forEach(b=>b.setAttribute('aria-pressed',String(b===x)));$('cs-buy').innerHTML=action();$('cs-availability').textContent=availability()});
  $('cs-buy').onclick=e=>{if(!e.target.closest('[data-ask]'))return;switchTab('offers',true,Object.keys(types).indexOf(edition)+3)};
 }
 if(tab==='offers')handleForm();
 if(tab==='invite'){
  $('cs-recipient').oninput=()=>{$('cs-greeting').textContent=t('Für ','For ','Pour ','Per ')+(chosen()||t('dich','you','toi','te'));$('cs-copy-result').textContent=''};
  $('cs-copy').onclick=()=>clip(personalLink(chosen()),$('cs-copy-result'));
  $('cs-share').onclick=async()=>{if(navigator.share){try{await navigator.share({title:'Chantal Studio',text:cap+' · Chantal Largier',url:personalLink(chosen())});return}catch(e){if(e.name==='AbortError')return}}$('cs-copy').click()};
 }
}
function init(){
 const publicArtist=!!slug;
 document.body.classList.toggle('cs-independent',publicArtist);
 if(publicArtist){document.title=studio;return}
 $('cs-head').innerHTML=`<label class="cs-language"><select aria-label="${langLabel}">${words.map(x=>`<option ${x===lang?'selected':''} value="${x}">${x.toUpperCase()}</option>`).join('')}</select></label><a class="cs-header-link" href="/chantal/?view=einladung&ref=${code}&lang=${lang}">${valid?code:invite}</a>`;
 $('cs-head').querySelector('select').onchange=e=>{const u=new URL(location.href);u.searchParams.set('lang',e.target.value);location.assign(u.href)};
 $('installBtn').textContent=t('Installieren','Install','Installer','Installa');$('fullBtn').textContent=t('Vollbild','Full screen','Plein écran','Schermo intero');
 $('subtitle').textContent=sub;
 $('cs-footer').innerHTML=`<a href="/chantal/atelier/">${studio}</a><a href="/chantal/?view=360&lang=${lang}${valid?'&ref='+code:''}">360° & VIP</a><a href="https://chantallargier.com/" target="_blank" rel="noopener">chantallargier.com</a><a href="https://instagram.com/chantal_largier_" target="_blank" rel="noopener noreferrer">Instagram</a><button type="button" id="cs-mobile-install" class="cs-button">${$('installBtn').textContent}</button>`;
 $('cs-mobile-install').onclick=()=>$('installBtn').click();
}
return {first,nav,t,lang,go,init,openEnquiry,page,next,options,connect,findView,unmount,slug,valid,code};
})();
