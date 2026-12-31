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
const nav={home:t('Start','Home','Accueil','Inizio'),music:t('Musik','Music','Musique','Musica'),klavier:t('Klavier','Piano','Piano','Piano'),concert:t('Tickets','Tickets','Billets','Biglietti'),offers:t('Anfragen','Booking','Contact','Richieste'),invite,studio,live:'360° & VIP'};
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
function concertCard(s,index){
 const main=index===0, festival=isFestival(s), onSale=sale(s);
 const artwork={
  planet:'https://res.eventfrog.net/chantal-konzertreihe-03-februar-13-i-ZYLWWSPJ.webp',
  cello:'https://res.eventfrog.net/chantal-konzertreihe-04-10-april-ope-T3Z8MZ9G.webp'
 }[s.kind]||s.photo;
 const city=s.place.split(' · ').pop(), venue=s.place.split(' · ').slice(0,-1).join(' · ');
 const physical=s.kind==='cello'||s.kind==='planet';
 const street=physical?'Klosterstrasse 14':s.kind==='basel'?'Spalenberg 12':'';
 const details={
  planet:t('Klavier im mobilen Planetarium','Piano in a mobile planetarium','Piano sous un planétarium mobile','Pianoforte in un planetario mobile'),
  cello:desc.cello,
  festival:t('Auftrittstag noch offen','Performance date to be confirmed','Jour de passage à confirmer','Data di esibizione da confermare'),
  basel:t('Von Klassik bis Pop','From classical to pop','De la musique classique à la pop','Dalla classica al pop')
 };
 const stamp=festival?null:new Date(s.date);
 const local=options=>new Intl.DateTimeFormat(langTag,{timeZone:'Europe/Zurich',...options}).format(stamp);
 const day=festival?timed(s):local({day:'numeric',month:'long',year:'numeric'});
 const clock=festival?'':local({hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 const date=festival?`<div class="tour-date cs-code">${esc(day)}</div>`:
  `<time class="tour-date" datetime="${esc(s.date)}"><span>${esc(day)}</span><span class="tour-hour">${clock}</span></time>`;
 const svg=path=>`<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
 const sendIcon=svg('<path d="M12 15V3m-4.5 4.5L12 3l4.5 4.5M7 10H4v10.5h16V10h-3"/>');
 const arrow=svg('<path d="M5 19 18.5 5.5M6.5 5.5h12v12"/>');
 const door=physical?t('Einlass 19.00 Uhr','Doors 19:00','Ouverture à 19 h','Ingresso 19:00'):'';
 const pricing=physical?'A  CHF 48  ·  B  CHF 32':s.kind==='basel'?'CHF 35  /  45':'';
 const info=festival?'':s.kind==='basel'?`${pricing}<a href="tel:+41612612610">${t('Theaterkasse','Box office','Billetterie','Biglietteria')} +41 61 261 26 10</a>`:onSale?pricing:t('Vorverkauf beendet','Presale closed','Prévente terminée','Prevendita terminata');
 const buy=festival?t('Festivalprogramm','Festival programme','Programme du festival','Programma del festival'):onSale?t('Tickets bei ','Tickets at ','Billets sur ','Biglietti su ')+s.shop:t('Zum Veranstalter','Event information','Infos concert','Info evento');
 const title=esc(s.title);
 return `<article class="tour-show ${main?'tour-feature':'tour-row'}" aria-labelledby="tour-name-${index}" data-concert="${esc(s.kind)}">
  ${main?`<div class="tour-art"><img alt="" src="${esc(artwork)}" decoding="async" fetchpriority="high" referrerpolicy="no-referrer"></div>`:''}
  ${date}
  <div class="tour-title"><h2 id="tour-name-${index}">${title}</h2><p>${esc(details[s.kind]||desc[s.kind]||'')}</p></div>
  <div class="tour-place"><div><strong>${esc(city)}</strong><span>${esc(venue)}</span></div>${street?`<div class="tour-address">${esc(street)}${door?' · '+door:''}</div>`:''}</div>
  <div class="cs-sale tour-sale">
   <a class="cs-button tour-buy${onSale?' cs-gold':''}" href="${esc(s.href)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(buy)} · ${title}">${esc(buy)} ${arrow}</a>
   <button type="button" class="tour-share" data-share-show="${esc(s.kind)}" data-show-link="${esc(s.href)}" aria-label="${esc(shareEvent+' · '+s.title)}" title="${esc(shareEvent)}">${sendIcon}</button>
   <div class="cs-share-result" role="status"></div>
   ${info?`<small>${info}</small>`:''}
   ${showcase(s)?`<button type="button" class="in-detail" data-preview-kind="${esc(s.kind)}">${t('Konzertkarte ansehen','View concert card','Voir la carte','Vedi la carta')} <span aria-hidden="true">↻</span></button>`:''}
  </div>
 </article>`;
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
const showcase=s=>sale(s)&&['planet','cello','basel'].includes(s.kind)&&window.Edition;
function gate(s){
 const price=s.kind==='basel'?35:32;
 return `<a class="in-buy" href="${esc(s.href)}" target="_blank" rel="noopener noreferrer" data-buy-kind="${esc(s.kind)}">
 <span>${tickets}</span><small>${t('ab','from','dès','da')} CHF ${price}</small>
 <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg></a>`;
}
function boxOffice(s){
 const city=s.place.split(' · ').pop(), venue=s.place.split(' · ').slice(0,-1).join(' · ');
 const stars=t('Klavier unter dem Sternenhimmel','Piano under the stars','Piano sous les étoiles','Pianoforte sotto le stelle');
 const caption=s.kind==='planet'?stars:s.kind==='basel'?t('Von Klassik bis Pop','From classical to pop','De la musique classique à la pop','Dalla classica al pop'):desc.cello;
 const all=t('Alle Konzerte','All concerts','Tous les concerts','Tutti i concerti');
 return `<section class="in-scene" aria-labelledby="in-title">
 <div class="in-copy"><div class="in-line">Chantal Largier</div>
 <h1 id="in-title" class="${s.title.length>10?'in-long':''}">${esc(s.title)}</h1>
 <p class="in-theme">${esc(caption)}</p>
 <div class="in-place"><time datetime="${esc(s.date)}">${timed(s)}</time><span>${esc(venue)} · <b>${esc(city)}</b></span></div></div>
 <div class="in-object"><div class="in-orbit" aria-hidden="true"></div>${window.Edition.art(s,lang)}</div>
 <div class="in-cart">${gate(s)}<div class="in-links"><span>${esc(s.shop)}</span><button type="button" data-act="tab" data-val="concert">${all}<span aria-hidden="true"> →</span></button></div></div>
 </section>`;
}
let releaseCard,releaseDialog;
function bindEditions(tab,switchTab){
 const root=$('root');
 releaseCard=window.Edition?.mount(root);
 const guard=event=>{
  const a=event.target.closest?.('[data-buy-kind]');
  if(!a)return;
  const show=Season.shows.find(s=>s.kind===a.dataset.buyKind);
  if(!show||!sale(show)){event.preventDefault();switchTab('concert')}
 };
 root.addEventListener('click',guard);
 let dialog,dispose;
 function dismiss(){dispose?.();dispose=null;dialog?.remove();dialog=null}
 root.querySelectorAll('[data-preview-kind]').forEach(button=>button.onclick=()=>{
  const s=Season.shows.find(x=>x.kind===button.dataset.previewKind);
  if(!s||!showcase(s)){switchTab('concert');return}
  dismiss();
  dialog=document.createElement('dialog');
  dialog.className='in-preview';
  dialog.setAttribute('aria-label',s.title+' · '+s.shop);
  dialog.innerHTML=`<button class="in-close" type="button" aria-label="${t('Schliessen','Close','Fermer','Chiudi')}">×</button><div class="in-paper">${window.Edition.art(s,lang)}</div>${gate(s)}`;
  root.appendChild(dialog);
  dispose=window.Edition.mount(dialog);
  dialog.querySelector('.in-close').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  dialog.onclose=dismiss;
  dialog.showModal();
 });
 releaseDialog=()=>{root.removeEventListener('click',guard);dismiss()};
}

function next(){
 const s=upcoming()[0];
 if(s&&showcase(s))return boxOffice(s);
 return s?`<section class="cs-next"><img src="${esc(s.photo)}" alt=""><div><span class="cs-over">${isFestival(s)?'Festival':sale(s)?topTitle:nav.concert}</span><h2>${s.title}</h2><p>${timed(s)}<span class="show-city"> · ${s.place.split(' · ').pop()}</span></p></div>${btn('concert',t('Konzerte','Concerts','Concerts','Concerti'))}</section>`:'';
}
const accessLabel=t('360° erleben','Explore 360°','Découvrir la 360°','Scopri il 360°');
function options(){
 return `<section class="visit-hall"><button type="button" data-act="tab" data-val="live">
 <img loading="lazy" src="/chantal/hall-poster.webp" alt="">
 <span>${t('Konzertsaal in 360°','The hall in 360°','La salle à 360°','La sala a 360°')}</span>
 ${drawIcon('<path d="M3 12h17m-6-6 6 6-6 6"/>')}</button></section>`
}
function archive(){
 const date=new Intl.DateTimeFormat(langTag,{dateStyle:'long',timeZone:'Europe/Zurich'}).format(new Date('2026-12-12T12:00Z'));
 return `<section class="tour-memory" aria-labelledby="past-concert">
  <figure><img alt="" src="https://res.eventfrog.net/chantal-konzertreihe-01-dezember-12--35TK9POS.webp" loading="lazy" decoding="async" referrerpolicy="no-referrer" width="784" height="480"><figcaption>© Stefanie Rittler</figcaption></figure>
  <div><span>${t('Rückblick','From the archive','Souvenir','Ricordi')}</span>
  <h2 id="past-concert">Snowflakes</h2>
  <p>Brunnen · <time datetime="2026-12-12">${date}</time></p>
  <a href="https://eventfrog.ch/en/p/concerts/other-music-genres/snowflakes-brunnen-7516524723582279510.html" target="_blank" rel="noopener noreferrer">${t('Abendprogramm','Concert programme','Programme du concert','Programma del concerto')} <span aria-hidden="true">↗</span></a>
  </div></section>`
}
function concerts(){
 const list=upcoming(), years=new Set(list.map(s=>(s.date||s.fromDay).slice(0,4)));
 const year=years.size===1?[...years][0]:'';
 return `<section class="cs-tour" aria-labelledby="tour-heading">
  <div class="cs-line tour-heading">
   <h1 id="tour-heading">${nav.concert}${year?` <em>${year}</em>`:''}</h1>
   <button type="button" class="tour-room" data-act="tab" data-val="live">360° &amp; VIP <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg></button>
  </div>
  <div class="cs-events tour-events">${list.map(concertCard).join('')||`<div class="tour-empty"><p>${t('Neue Termine folgen.','New dates coming soon.','Nouvelles dates à venir.','Nuove date in arrivo.')}</p>${btn('music',nav.music)}</div>`}</div>
  ${archive()}
 </section>`;
}
const types={
 live:[t('360° live','Live 360°','Direct 360°','Diretta 360°'),t('Verfolge das Konzert von zu Hause und wähle selbst, wohin du schaust.','Watch from home and turn your view as the concert unfolds.','Assiste au concert depuis chez toi et choisis ton angle de vue.','Segui il concerto da casa e scegli dove guardare.')],
 replay:[t('Mit Replay','With replay','Avec replay','Con replay'),t('Erlebe das Konzert live und schau dir deine Lieblingsmomente später noch einmal an.','Watch live and revisit your favourite moments later.','Suis le direct et revis tes moments préférés plus tard.','Segui la diretta e rivivi i tuoi momenti preferiti.')],
 vip:[t('VIP-Videogruss','VIP video message','Vidéo VIP','Video VIP'),t('Überrasche jemanden mit einer persönlichen Videobotschaft von Chantal.','Surprise someone with a personal video message from Chantal.','Offre un message vidéo personnel de Chantal.','Regala un videomessaggio personale di Chantal.')]
};
const selectedFormat=()=>new URLSearchParams(location.search).get('angebot');
let edition=Object.hasOwn(types,selectedFormat())?selectedFormat():'live', cleanSphere=null, priceOffline=false;
let publicSeller=null, receiptPending=false;
const drawIcon=paths=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const iconButton=(key,title,path)=>`<button type="button" class="view-key" data-hall="${key}" title="${title}" aria-label="${title}">${drawIcon(path)}</button>`;
let buying=false,confirmTimer;
const resultHash=/^#(purchase|cancel)=([a-f0-9]{32})$/.exec(location.hash);
const purchaseRef=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
const holding=new Map();
const savedRef=(k,forget=false)=>{
 let ref=holding.get(k);
 try{ref ||= sessionStorage.getItem('chantal-order-'+k)}catch{}
 if(forget){holding.delete(k);try{sessionStorage.removeItem('chantal-order-'+k)}catch{}return}
 if(!/^[a-f0-9]{32}$/.test(ref||''))ref=purchaseRef();
 holding.set(k,ref);try{sessionStorage.setItem('chantal-order-'+k,ref)}catch{}
 return ref
};
function action(){
 if(receiptPending)return '';
 const item=Season.offers[edition],href=item?.url;
 const ask=`<button type="button" class="cs-button cs-gold" data-ask="${edition}">${t('Chantal anfragen','Ask Chantal','Contacter Chantal','Contatta Chantal')} ${drawIcon('<path d="M3 12h17m-6-6 6 6-6 6"/>')}</button>`;
 if(!item||item.end&&Date.now()>=item.end)return ask;
 if(item.native){
  const pay=t('Zur Kasse','Checkout','Payer','Paga');
  return `<button type="button" data-buy="${edition}" class="cs-button cs-gold" ${buying?'disabled':''}>${pay} · CHF ${esc(item.price)}</button>`
 }
 return href?external(href,(new URL(href).hostname==='buy.stripe.com'?t('Zur Kasse','Checkout','Payer','Paga'):t('Zum Shop','Open shop','Boutique','Negozio'))+' · CHF '+esc(item.price)):ask
}
function showDeal(){
 displayFormat();
 const v=Season.offers[edition];
 const item=(!v?.end||Date.now()<v.end)?v:null;
 const target=$('cs-buy');if(!target||buying)return;
 const html=action();
 if(target.dataset.rendered!==html){target.innerHTML=html;target.dataset.rendered=html}
 $('cs-availability').textContent=receiptPending?'':availability(item);
 const title=$('cs-offer-title'),copy=$('hall-description');
 title.hidden=!item?.title;title.textContent=item?.title||'';
 copy.textContent=item?.delivery||types[edition][1];
 const terms=$('cs-seller'), profile=item?.seller||publicSeller;
 terms.hidden=!profile;
 if(profile){
  terms.querySelector('span').textContent=profile.legal;
  terms.querySelector('[data-terms]').href=profile.terms
 }else{terms.querySelector('span').textContent='';terms.querySelector('[data-terms]').removeAttribute('href')}
}
async function shopPost(endpoint,body){
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),22000);
 try{
  const r=await fetch('/api/chantal/'+endpoint,{method:'POST',credentials:'omit',cache:'no-store',signal:ctrl.signal,
   headers:{'Content-Type':'application/json','X-Atelier':'1'},body:JSON.stringify(body)});
  if(!r.ok)throw Object.assign(Error('checkout'),{status:r.status});
  return await r.json()
 }finally{clearTimeout(timeout)}
}
async function buy(button){
 const chosen=button.dataset.buy,offer=Season.offers[chosen];
 if(receiptPending||buying||!offer?.native||chosen!==edition||!button.isConnected)return;
 if(offer.end&&offer.end<=Date.now()){showDeal();refresh();return}
 const key=chosen+'-'+offer.rev;
 buying=true;button.disabled=true;
 const status=$('cs-availability');
 status.textContent=t('Kasse wird geöffnet …','Opening checkout …','Ouverture du paiement …','Apertura pagamento …');
 try{
  const ref=savedRef(key);
  const out=await shopPost('checkout',{ref,version:offer.rev,price:offer.price,edition:chosen,locale:lang});
  const destination=new URL(out.url);
  if(destination.origin!=='https://checkout.stripe.com'||destination.username||destination.password)throw Error('origin');
  if(button.isConnected&&chosen===edition&&Season.offers[chosen]?.rev===offer.rev)location.assign(out.url);else if(button.isConnected)throw Object.assign(Error('Changed'),{status:409})
 }catch(e){
  if(e.status===409)savedRef(key,true);
  if(button.isConnected){
   status.textContent=e.status===409
    ?t('Angebot aktualisiert. Bitte erneut prüfen.','Offer updated. Please check again.','Offre mise à jour. Vérifie le prix.','Offerta aggiornata. Controlla il prezzo.')
    :t('Kasse nicht erreichbar. Bitte später nochmals versuchen.','Checkout unavailable. Please try later.','Paiement indisponible. Réessaie plus tard.','Pagamento non disponibile. Riprova più tardi.');
   if(e.status===409){Season.offers={};buying=false;showDeal();refresh()}
  }
 }finally{buying=false;button.disabled=false;if($('cs-buy'))for(const b of $('cs-buy').querySelectorAll('[data-buy]'))b.disabled=false}
}
function receipt(){
 const note=$('cs-receipt');
 if(!note||!resultHash||location.hash!==resultHash[0])return;
 receiptPending=true;showDeal();
 const lockChoices=value=>{for(const b of document.querySelectorAll('[data-edition]'))b.disabled=value};
 lockChoices(true);
 const [,route,ref]=resultHash;
 const paint=(heading,body,showRetry=false)=>{
  if(!note.isConnected)return;
  note.hidden=false;note.querySelector('h2').textContent=heading;note.querySelector('p').textContent=body;
  note.querySelector('[data-recheck]').hidden=!showRetry
 };
 const retry=note.querySelector('[data-recheck]');
 const prompt=t('Wir prüfen deine Zahlung','Checking your payment','Vérification du paiement','Verifica del pagamento');
 const wait=t('Bitte nicht nochmals bezahlen. Die Bestätigung von Stripe steht noch aus.','Please do not pay again. Waiting for Stripe confirmation.','Ne paie pas une seconde fois. Confirmation Stripe en attente.','Non pagare di nuovo. In attesa della conferma di Stripe.');
 const poll=async (n=0)=>{
  clearTimeout(confirmTimer);retry.disabled=true;
  let r;
  try{r=await shopPost('payment-status',{ref})}catch{}
  if(!note.isConnected)return;
  retry.disabled=false;
  receiptPending=!(r?.state==='closed'||route==='cancel'&&r?.state==='open');
  lockChoices(receiptPending);
  if(r&&Object.hasOwn(types,r.edition)){
   if(['paid','closed'].includes(r.state)&&Number.isSafeInteger(r.rev))savedRef(r.edition+'-'+r.rev,true);
   edition=r.edition;
   for(const b of document.querySelectorAll('[data-edition]'))b.setAttribute('aria-pressed',String(b.dataset.edition===edition));
   showDeal()
  }
  if(r?.state==='paid'){
   paint(t('Zahlung bestätigt','Payment confirmed','Paiement confirmé','Pagamento confermato')+' · CHF '+(r.amount/100).toFixed(2),r.title+' · '+r.delivery);
   if(r.edition==='vip'&&!r.fulfilled){
    const contact=note.querySelector('a');
    contact.textContent=t('Widmung per E-Mail vereinbaren','Arrange the dedication by email','Préciser la dédicace par e-mail','Concorda la dedica via e-mail');
    contact.href='mailto:info@chantallargier.com?subject='+encodeURIComponent('VIP · '+ref.slice(0,10))+'&body='+encodeURIComponent(t(
      'Liebe Chantal, mein Videogruss ist für …','Hello Chantal, my greeting is for …','Bonjour Chantal, mon message est pour …','Ciao Chantal, il mio saluto è per …'
    ))
   }
  }else if(r?.state==='review'){
   paint(t('Rückfrage zur Zahlung','Payment under review','Paiement en révision','Pagamento in verifica'),t('Bitte wende dich an Chantal.','Please contact Chantal.','Contacte Chantal.','Contatta Chantal.'));
  }else if(r?.state==='closed'||route==='cancel'&&r?.state==='open'){
   paint(t('Kasse geschlossen','Checkout closed','Paiement interrompu','Pagamento interrotto'),t('Keine Zahlung bestätigt.','No payment confirmed.','Aucun paiement confirmé.','Nessun pagamento confermato.'));
  }else{
   paint(prompt,wait,n>=4);
   if(n<4)confirmTimer=setTimeout(()=>poll(n+1),1800*(n+1))
  }
 };
 retry.onclick=()=>poll();
 paint(prompt,wait);poll()
}

function hall(){
 const label=t('Blick in den Konzertsaal','Inside the concert hall','Dans la salle de concert','Nella sala da concerto');
 const move=t('Zum Umsehen ziehen','Drag to look around','Fais glisser pour explorer','Trascina per esplorare');
 return `<section class="recital" aria-label="${label}" id="cs-player-box" aria-roledescription="Panorama">
 <img src="/chantal/hall-poster.webp" alt="${label}" class="hall-still" fetchpriority="high">
 <canvas tabindex="0" role="application" aria-label="${label} · ${t('Mit Pfeiltasten drehen','Use arrow keys to turn','Flèches pour tourner','Ruota con le frecce')}"></canvas>
 <div class="hall-top">
   <h1>${drawIcon('<path d="M13 18c5.1-.2 9-2.6 9-5.8C22 9 17.5 6 12 6S2 9 2 12.2c0 2.4 2.4 4.5 6 5.3M5.5 14.3l3 3.3-3.8 1.8"/><circle cx="12" cy="12" r="2"/>')}${t('360° · Saalvorschau','360° · Hall preview','360° · Aperçu de la salle','360° · Anteprima della sala')}</h1>
   ${iconButton('expand',t('Vollbild','Full screen','Plein écran','Schermo intero'),'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>')}
 </div>
 <div class="hall-bottom">
 <div class="hall-turn">
 ${iconButton('left',t('Nach links','Look left','À gauche','A sinistra'),'<path d="m15 6-6 6 6 6"/>')}
 <span class="hall-guide">${move}</span>
 ${iconButton('right',t('Nach rechts','Look right','À droite','A destra'),'<path d="m9 6 6 6-6 6"/>')}
 </div>
 <div class="hall-tools">
 ${iconButton('out',t('Verkleinern','Zoom out','Zoom arrière','Riduci'),'<path d="M5 12h14"/>')}
 ${iconButton('in',t('Vergrössern','Zoom in','Zoom avant','Ingrandisci'),'<path d="M5 12h14m-7-7v14"/>')}
 ${iconButton('home',t('Zur Bühne','Face the stage','Vers la scène','Verso il palco'),'<path d="M3 4v6h6M3.3 9.5A9 9 0 1 1 4 16"/>')}
 </div></div></section>`
}
function displayFormat(){
 const banner=$('cs-vip'),hall=$('cs-player-box'),vip=edition==='vip';
 if(!banner||!hall)return;
 banner.hidden=!vip;hall.hidden=vip;
 const credit=$('cs-photo-credit');if(credit)credit.hidden=vip;
 $('cs-concert-heading').hidden=vip;
 $('cs-gift-heading').hidden=!vip;
 if(!vip&&!cleanSphere)setupPlayer()
}
function live(){
 const title=t('Dein Platz','Your seat','Ta place','Il tuo posto');
 return `<div class="hall-page">
 <section id="cs-receipt" role="status" hidden><h2></h2><p></p><button type="button" data-recheck>${t('Erneut prüfen','Check again','Vérifier','Verifica')}</button> <a href="mailto:info@chantallargier.com">info@chantallargier.com</a> · <a href="/chantal/?view=start&amp;lang=${lang}">${nav.home}</a></section>
 <section class="vip-portrait" id="cs-vip" hidden>
  <div><p>Chantal Largier</p>
  <h1>${t('Ein Gruss','A message','Un message','Un saluto')} <em>${t('nur für dich.','just for you.','rien que pour toi.','solo per te.')}</em></h1>
  <span>${t('Zum Geburtstag, als Dankeschön oder einfach so. Chantal nimmt ein persönliches Video für deinen Lieblingsmenschen auf.','For a birthday, a thank you or just because. Chantal records a personal video for someone you love.','Un anniversaire, un merci ou une simple attention. Chantal enregistre une vidéo pour la personne de ton choix.','Un compleanno, un grazie o un pensiero speciale. Chantal registra un video per la persona che ami.')}</span></div>
 </section>
 ${Season.public360?'<div id="cs-player-box"><div id="cs-sphere-host"></div></div>':hall()}
 <div class="concierge">
  <div class="concierge-title"><h2 id="cs-gift-heading" hidden>${t("Dein","Your","Ta","Il tuo")} <em>${t("Videogruss","video greeting","vidéo VIP","video VIP")}</em></h2><h2 id="cs-concert-heading">${title} <em>${t('zu Hause','at home','à la maison','a casa')}</em></h2></div>
  <div class="editions">
  <div class="ed-tabs" role="group" aria-label="${t('Konzertformat','Concert format','Format du concert','Formato del concerto')}">${Object.entries(types).map(([k,[name]])=>`<button type="button" data-edition="${k}" aria-label="${esc(name)}" aria-pressed="${edition===k}"><span>${name}</span><span class="short-name">${['360° Live','Replay','VIP'][Object.keys(types).indexOf(k)]}</span></button>`).join('')}</div>
  <strong id="cs-offer-title" hidden></strong><p id="hall-description" aria-live="polite">${types[edition][1]}</p></div>
  <div class="concierge-action"><div id="cs-buy">${action()}</div><p id="cs-availability" role="status">${availability()}</p></div>
 </div>
 <div id="cs-seller" hidden><span></span> · <a href="mailto:info@chantallargier.com">info@chantallargier.com</a> · <a data-terms target="_blank" rel="noopener noreferrer">${t('Geschäftsbedingungen','Terms of sale','Conditions de vente','Condizioni di vendita')}</a></div>
 ${Season.public360?'':`<div class="hall-credit" id="cs-photo-credit">${t('Saalfoto','Hall photo','Photographie','Foto')} · <a target="_blank" rel="noopener noreferrer" href="https://polyhaven.com/a/music_hall_01">Music Hall 01 · Sergej Majboroda</a></div>`}</div>`
}
function availability(item){
 if(item?.native)return t('Karte oder TWINT · Lieferung per E-Mail','Card or TWINT · Email delivery','Carte ou TWINT · Envoi par e-mail','Carta o TWINT · Invio via e-mail');
 if(item?.url&&new URL(item.url).hostname==='buy.stripe.com')return t('Zahlung bei Stripe · Lieferung per E-Mail','Stripe checkout · Email delivery','Paiement Stripe · Envoi par e-mail','Pagamento Stripe · Invio via e-mail');
 if(priceOffline)return t('Preise aktuell auf Anfrage','Contact for pricing','Tarifs sur demande','Prezzi su richiesta');
 return item?.url?new URL(item.url).hostname:t('Unverbindlich · kein Kauf','Enquiry only','Sans engagement','Senza impegno')
}

let refreshId=0,timer;
async function refresh(){
 if(!$('cs-buy')||document.hidden)return;
 const generation=++refreshId;
 let matrix={},online=false,publicInfo=null;
 const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),15500);
 try{
  const r=await fetch('/api/chantal/offers',{cache:'no-store',credentials:'omit',signal:abort.signal});
  if(!r.ok)throw Error();
  const data=await r.json();if(!data.offers)throw Error();online=true;
  if(data.seller?.legal&&/^https:\/\//.test(data.seller.terms||''))publicInfo=data.seller;
  for(const key of Object.keys(types)){
   const v=data.offers?.[key];if(!v||!/^\d{1,7}\.\d{2}$/.test(v.price)||Number(v.price)<=0)continue;
   const title=String(v.title||''),delivery=String(v.delivery||'');
   const end=v.salesEnd?Date.parse(v.salesEnd)-(v.native?35*60000:0):0;
   if(v.salesEnd&&(!Number.isFinite(end)||end<=Date.now()))continue;
   const basic={title,delivery,price:v.price,end,rev:data.version};
   if(v.native===true){
    if(title&&delivery&&(end||key==='vip')&&Number.isSafeInteger(data.version)&&v.seller?.legal&&/^https:\/\//.test(v.seller?.terms||'')){
     matrix[key]={...basic,native:true,seller:v.seller}
    }
    continue
   }
   if(typeof v.url!=='string'||!/^https:\/\//i.test(v.url))continue;
   let dest;try{dest=new URL(v.url)}catch{continue}
   if(dest.protocol==='https:'&&!dest.username&&!dest.password&&dest.hostname!=='checkout.stripe.com'&&!(dest.hostname==='buy.stripe.com'&&/^\/test_/i.test(dest.pathname)))matrix[key]={...basic,url:dest.href}
  }
 }catch{matrix={};online=false}finally{clearTimeout(timeout)}
 if(generation!==refreshId||!$('cs-buy'))return;
 Season.offers=matrix;publicSeller=publicInfo;priceOffline=!online;
 showDeal();

}
document.addEventListener('visibilitychange',refresh);window.addEventListener('pageshow',refresh);
function setupPlayer(){
 const box=$('cs-player-box');if(!box||box.hidden||cleanSphere)return;
 if(!Season.public360) {
  cleanSphere=window.ConcertHall?.mount(box,{t})||null;
 }else cleanSphere=SphereStudio.mount($('cs-sphere-host'),{lang,src:Season.public360,title:'Infinity · 360°'});
}
function closeSphere(){if(cleanSphere){cleanSphere();cleanSphere=null}}
function unmount(){releaseCard?.();releaseDialog?.();releaseCard=releaseDialog=null;clearInterval(timer);clearTimeout(confirmTimer);refreshId++;Season.offers={};priceOffline=false;publicSeller=null;receiptPending=false;closeSphere()}
const chooseName=t('Für wen ist die Einladung?','Who is the invitation for?','À qui est destinée l’invitation ?','Per chi è l’invito?');
const greeting=n=>t('Für ','For ','Pour ','Per ')+esc(n||t('dich','you','toi','te'));
const personalLink=name=>location.origin+'/chantal/?ref='+code+'&lang='+lang+(name?'#for='+encodeURIComponent(name):'');
const chosen=()=>($('cs-recipient')?.value.trim()||'').slice(0,40);
const okCopy=t('Kopiert','Copied','Copié','Copiato');
const cap=t('Persönliche Einladung','Personal invitation','Invitation personnelle','Invito personale');
function invitation(){
 return `<section class="cs-invite"><div class="cs-portrait"><img src="/chantal/atelier/portrait.jpg" alt="Chantal Largier"></div><div class="cs-letter">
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
 t('Ein Klavierabend bei dir zu Hause.','A piano recital in your living room.','Un concert de piano chez toi.','Una serata al piano a casa tua.'),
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
const help=t('Sende deine Anfrage über deine Mail-App an','Send your request by email to','Envoie ta demande par e-mail à','Invia la tua richiesta via email a');
const occasion=t('Chantal anfragen','Contact Chantal','Contacter Chantal','Contatta Chantal');
const compactTypes=[
 t('Privatkonzert','Recital','Récital','Concerto'),
 t('Komposition','Composition','Composition','Composizione'),
 t('Anlass','Event','Événement','Evento'),
 '360°','Replay','VIP'
];
const localTypes=t('Konzerte & Komposition','Concerts & composition','Concerts et composition','Concerti e composizione');
function enquiryChoices(){
 const digital=intent>=3;
 const first=digital?3:0;
 return bookingTypes.slice(first,first+3).map((label,i)=>{
  const k=first+i;
  return `<button class="booking-type" type="button" aria-controls="cs-form" aria-pressed="${intent===k}" data-enquiry="${k}" aria-label="${esc(label)}"><strong><span>${label}</span><span class="short-name">${compactTypes[k]}</span></strong><small>${bookingNotes[k]}</small></button>`;
 }).join('');
}
function booking(){
 return `<section class="cs-section cs-enquiry" aria-labelledby="cs-occasion">
 <h1 id="cs-occasion">${intent>=3?nav.live:occasion}</h1>
 <div class="cs-form"><div><div class="booking-types" id="cs-choices" role="group" aria-labelledby="cs-occasion">${enquiryChoices()}</div>
 <img class="cs-book-img" src="/chantal/portrait.jpg" alt="Chantal Largier"></div>
 <div><form id="cs-form">
 <div aria-live="polite" aria-atomic="true"><h2 id="cs-intent">${bookingTypes[intent]}</h2><p id="cs-prompt">${dayPrompts[intent]||bookingNotes[intent]}</p></div>
 <div class="cs-day"><label for="cs-day">${labels[1]}</label></div>
 <input id="cs-day" type="date" name="day" min="${swissDay()}" value="${esc(saved.day)}">
 <div id="cs-extra">
 <label>${labels[0]}<input autocomplete="name" name="guest" maxlength="80" value="${esc(saved.guest)}"></label>
 <label id="cs-location" ${intent>=3?'hidden':''}>${labels[2]}<input name="place" maxlength="80" value="${esc(saved.place)}"></label>
 <label>${labels[3]}<textarea name="note" rows="2" maxlength="480">${esc(saved.note)}</textarea></label>
 </div>
 ${valid?`<p class="cs-code">${code}</p>`:''}
 <button class="cs-button cs-gold" type="submit">${preview}</button>
 <small>${t('Alle Angaben sind freiwillig.','All fields are optional.','Tous les champs sont facultatifs.','Tutti i campi sono facoltativi.')}</small></form>
 <div id="cs-review" hidden><h2 tabindex="-1" id="cs-review-title">${preview}</h2><p id="cs-body"></p><small>${help}</small>
 <a href="mailto:${address}">${address}</a>
 <div class="cs-actions"><a class="cs-button cs-gold" id="cs-send">${t('Mail-App öffnen','Open email app','Ouvrir la messagerie','Apri email')}</a><button class="cs-button" id="cs-copy-msg">${t('Text kopieren','Copy message','Copier le texte','Copia testo')}</button><button class="cs-button" id="cs-back">${t('Ändern','Edit','Modifier','Modifica')}</button></div><div id="cs-copy-status" role="status"></div></div></div></div>
 <button type="button" id="cs-other-options">${intent>=3?localTypes:nav.live}</button></section>`
}
function handleForm(){
 const f=$('cs-form');if(!f)return;
 const update=()=>{Object.assign(saved,Object.fromEntries(new FormData(f)))};
 f.oninput=update;f.onchange=update;
 const edit=()=>{
  f.hidden=false;$('cs-review').hidden=true;$('cs-copy-status').textContent='';
  $('cs-body').textContent='';$('cs-send').removeAttribute('href');
 };
 const choices=$('cs-choices');
 function choose(k){
  update();requestType(k);edit();
  for(const name of names)f.elements.namedItem(name).value=saved[name]||'';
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
  const subject='Infinity · '+bookingTypes[intent];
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

const page=(v,film='')=>Object.hasOwn(column,v)?column[v](film):'';
function go(v){
 const u=new URL(location.href);u.searchParams.set('view',paths[v]);
 if(v==='invite'&&!valid)u.searchParams.set('ref',code);
 if(v==='studio'&&(!editorRef||editorRef===code))u.searchParams.set('ref',code);
 if(v!=='invite')u.hash='';
 if(v!=='live')u.searchParams.delete('angebot');
 else if(edition!=='live')u.searchParams.set('angebot',edition);
 if(u.href!==location.href)history.pushState(null,'',u.href);
}
function connect(tab,switchTab){
 if(tab==='concert')attachSharing();
 if(tab==='concert'||tab==='home')bindEditions(tab,switchTab);
 if(tab==='studio'){location.replace('/chantal/atelier/');return}
 if(tab==='live'){
  if(Object.hasOwn(types,selectedFormat()))edition=selectedFormat();
  showDeal();refresh();receipt();timer=setInterval(refresh,45000);
  document.querySelectorAll('[data-edition]').forEach(x=>x.onclick=()=>{
   if(buying||receiptPending)return;
   edition=x.dataset.edition;
   const dest=new URL(location.href);
   dest.searchParams.set('angebot',edition);
   history.replaceState(null,'',dest.href);
   document.querySelectorAll('[data-edition]').forEach(b=>b.setAttribute('aria-pressed',String(b===x)));
   showDeal()
  });
  $('cs-buy').onclick=e=>{
   const button=e.target.closest('[data-buy]');
   if(button)return buy(button);
   if(e.target.closest('[data-ask]'))switchTab('offers',true,Object.keys(types).indexOf(edition)+3)
  };
 }
 if(tab==='offers')handleForm();
 if(tab==='invite'){
  $('cs-recipient').oninput=()=>{$('cs-greeting').textContent=t('Für ','For ','Pour ','Per ')+(chosen()||t('dich','you','toi','te'));$('cs-copy-result').textContent=''};
  $('cs-copy').onclick=()=>clip(personalLink(chosen()),$('cs-copy-result'));
  $('cs-share').onclick=async()=>{if(navigator.share){try{await navigator.share({title:'Infinity',text:cap+' · Chantal Largier',url:personalLink(chosen())});return}catch(e){if(e.name==='AbortError')return}}$('cs-copy').click()};
 }
}
function init(){
 const publicArtist=!!slug;
 document.body.classList.toggle('cs-independent',publicArtist);
 if(publicArtist){document.title=studio;return}
 $('cs-head').innerHTML=`<label class="cs-language"><select aria-label="${langLabel}">${words.map(x=>`<option ${x===lang?'selected':''} value="${x}">${x.toUpperCase()}</option>`).join('')}</select>${drawIcon('<path d="m6 9 6 6 6-6"/>')}</label>`;
 $('cs-head').querySelector('select').onchange=e=>{const u=new URL(location.href);u.searchParams.set('lang',e.target.value);location.assign(u.href)};
 $('installBtn').textContent=t('Installieren','Install','Installer','Installa');$('fullBtn').textContent=t('Vollbild','Full screen','Plein écran','Schermo intero');
 $('subtitle').textContent=sub;
 $('cs-footer').innerHTML=`<a href="https://chantallargier.com/" target="_blank" rel="noopener">chantallargier.com</a><a href="https://instagram.com/chantal_largier_" target="_blank" rel="noopener noreferrer">Instagram</a><a href="/chantal/?view=einladung&ref=${code}&lang=${lang}">${invite}</a><a href="/chantal/atelier/">${studio}</a>`;
}
return {first,nav,t,lang,go,init,openEnquiry,page,next,options,connect,findView,unmount,slug,valid,code};
})();
