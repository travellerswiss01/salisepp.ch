'use strict';
const q=(sel,root=document)=>root.querySelector(sel);
const all=(sel,root=document)=>[...root.querySelectorAll(sel)];
const icons={
  compass:'<circle cx="12" cy="12" r="9.5"/><path d="M16.5 7.5 14 14l-6.5 2.5L10 10Z"/><path d="m10 10 6.5-2.5L14 14Z" fill="currentColor"/>',
  repeat:'<path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  search:'<circle cx="10.6" cy="10.6" r="7.1"/><path d="m16 16 5.3 5.3"/>',
  bag:'<path d="M5 7.5h14l1.1 12.3A1.55 1.55 0 0 1 18.5 21.5h-13a1.55 1.55 0 0 1-1.6-1.7L5 7.5Z"/><path d="M8.2 8V6.2a3.8 3.8 0 0 1 7.6 0V8"/>',
  heart:'<path d="M12 20.8 4 13.2C-2 7.2 6.1-.6 11.6 5.5l.4.45.4-.45C17.9-.6 26 7.2 20 13.2Z"/>',
  close:'<path d="m5 5 14 14m0-14L5 19"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
  menu:'<path d="M3 5.5h18M3 12h18M3 18.5h18"/>',
  sort:'<path d="M3 5.5h18M6 12h12m-9 6.5h6"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  remove:'<path d="M3.5 6h17M9 6V3h6v3m-10 0 1.15 14A1.1 1.1 0 0 0 7.3 21h9.4a1.1 1.1 0 0 0 1.15-1L19 6M10 10v7m4-7v7"/>'
};
const svg=key=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg>`;
all('[data-icon]').forEach(x=>x.innerHTML=svg(x.dataset.icon));
const panel=q('#panel');
const active=()=>panel.open;
let kind='',category=0,selection={},draft='',lastSearch='',notifyTimer;
function notify(msg){
  q('#status').textContent=msg;clearTimeout(notifyTimer);
  notifyTimer=setTimeout(()=>q('#status').textContent='',1700);
}
function badge(button,label,n){
  const b=q('.count',button);
  if(b)b.remove();
  if(n)button.insertAdjacentHTML('beforeend',`<span class="count">${n}</span>`);
  button.setAttribute('aria-label',n?label+' ('+n+')':label);
}
function sync(){
  badge(q('.head [data-do=cart]'),'Warenkorb',lines.reduce((s,l)=>s+l.count,0));
  badge(q('.head [data-do=saved]'),'Merkliste',favourites.length);
  all('[data-do=like]').forEach(b=>{
    const p=product(b.dataset.id),saved=favourites.includes(p.id);
    b.classList.toggle('loved',saved);
    b.setAttribute('aria-pressed',String(saved));
    b.setAttribute('aria-label',p.name+(saved?' von der Merkliste entfernen':' merken'));
  });
}
// Echte Aufnahmen im Koordinatensystem des jeweiligen Originalfotos.
const cuts={"0":[1376,916,505,129,364,603],"1":[1376,916,519,142,341,564],"2":[1376,916,443,269,453,387],"3":[1800,1350,413,260,937,846],"4":[1800,1350,384,235,1018,901],"5":[1376,916,443,269,453,387],"6":[1376,916,471,184,373,505],"7":[1800,1350,510,99,720,995],"8":[1376,916,513,176,336,531],"9":[1376,916,186,87,1020,754]};
function ausgeschnitten(p,alt=''){
  const [w,h,x,y,ww,hh]=cuts[p.id];
  const src=p.id===2?product(5).photo:p.photo;
  return `<span class="stillLife" style="--prop:${ww/hh}"><svg class="originalCut" xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${ww} ${hh}" ${alt?'role="img" aria-label="'+alt+'"':'aria-hidden="true"'}><image width="${w}" height="${h}" href="${src}" clip-path="url(#laib-${p.id})"/></svg></span>`;
}
function photo(p,alt=''){
  if(p.angebot)return angebotBild(p.id);
  return `<span class="photo cleanPic">${ausgeschnitten(p,alt)}</span>`;
}
function alpMark(){
  const path='bilder/appenzeller.svg';
  return `<img class="alpMark" src="${typeof localAsset==='function'?localAsset(path):path}" width="170" height="45" alt="Appenzeller®">`;
}
function alpLink(){
  return `<a class="alpLink" href="https://www.appenzeller.ch/de-ch/" target="_blank" rel="noopener noreferrer">${alpMark()}</a>`;
}
function pricing(p,i=0){
  if(p.id===11)return `<span class="price">CHF 39.90 <span class="unit">${L("pro Monat","per month","par mois","al mese")}</span></span>`;
  const [unit,cost]=p.options[i];
  return `<span class="price">${price(cost)}<span class="unit"><span class="divider"> · </span>${unit}</span></span>`;
}
const kosttext=['Zum Zmorge mit Ruchbrot.','Fein zu Gschwellti.','Fürs Znünibrettli.','Zu Roggenbrot und Essiggürkli.','Zum Apéro mit Radiesli.','Für heisse Chässchnitten.','Kräftig zu Birne und Nuss.','Für Chäshörnli mit Röstzwiebeln.','Mild zum Sonntagszopf.','Ein Gruss aus Grub.'];
function card(p){
  return `<article class="card">
   <button class="cardbody" data-do="item" data-id="${p.id}">${photo(p)}<span class="productname">${p.name}</span><span class="kostprobe">${kosttext[p.id]||""}</span>${pricing(p)}</button>
   <button class="ico like" data-do="like" data-id="${p.id}">${svg('heart')}</button>
   <button class="direktKauf" aria-label="${p.name}, ${p.options[0][0]} direkt in den Warenkorb" data-do="add" data-id="${p.id}">${svg('bag')}<span>In den Warenkorb</span></button>
  </article>`;
}
function showCatalog(){
  q('#facets').innerHTML=categories.map((s,i)=>`<button data-do="filter" data-id="${i}" aria-pressed="${category===i}">${i===3?alpMark():s}</button>`).join('');
  const sort=q('#sort').value;
  const list=products.filter(p=>!p.angebot&&(!category||p.cat===category));
  q("#shopWahl").hidden=!!category&&category!==4;
  if(category===4)angebotWechsel(10);
  if(sort==='az')list.sort((a,b)=>a.name.localeCompare(b.name,'de-CH'));
  if(sort==='asc'||sort==='desc')list.sort((a,b)=>(a.options[0][1]-b.options[0][1])*(sort==='asc'?1:-1));
  q('#products').innerHTML=list.map(card).join('');
  sync();
}
function navigate(hash,initial=false){
  if(q('#loupe').open)q('#loupe').close();
  if(active())panel.close();
  if(cinema.open && hash!=='#trailer')cinema.close();
  const catalog=hash==='#sortiment';
  const recipes=hash.match(/^#rezepte(?:-(appenzell|bern))?(?:-([0-8]))?$/),compass=hash.match(/^#kompass(?:-([0-8]))?$/);
  const press=hash==='#presse';
  q('#presse').hidden=!press;
  const lex=hash.match(/^#(?:kaeselexikon|lexikon)(?:\/((?:suche\/)?[a-z0-9-]+))?$/);
  q('#kaeselexikon').hidden=!lex;
  if(lex&&typeof openCheeseIndex==='function')openCheeseIndex(lex[1]);
  const priceCheck=hash==='#preischeck' && !!q('#preischeck');
  if(q('#preischeck'))q('#preischeck').hidden=!priceCheck;
  q('#handel').hidden=priceCheck;
  const dedicated=priceCheck||!!lex||press||catalog||!!recipes||!!compass;
  q('#home').hidden=dedicated;
  q('#more').hidden=dedicated;
  q('#rezepte').hidden=!recipes;
  q('#kompass').hidden=!compass;
  if(recipes)renderRecipes(recipes[2]??null,recipes[1]??'alle');
  if(compass)openCompass(compass[1]);
  q('#catalog').hidden=!catalog;
  if(catalog) showCatalog();
  all('nav.wide a').forEach(el=>{
    if(el.hash===(lex?"#kaeselexikon":compass?"#kompass":recipes?"#rezepte":hash))el.setAttribute('aria-current','page');
    else el.removeAttribute('aria-current');
  });
  document.title=(catalog?'Sortiment':'Chääs-Lädeli')+' · Käserei Graf in Grub AR';
  if(priceCheck)document.title='Ladenpreise · Käserei Graf in Grub AR';
  else if(lex)document.title=q('#lex-title').textContent+' · Käserei Graf AG';
  else if(press)document.title=pressName+' · Käserei Graf AG';
  else if(recipes||compass)document.title=tr(recipes?'Rezepte':'Käsekompass')+' · Käserei Graf AG';
  else if(ix)document.title=tr(document.title);
  const special={'#genusskorb':10,'#chaes-abo':11,'#mutschli-trio':12,'#fondue-set':13}[hash];
  if(special)angebotWechsel(special);
  const target=special?q('#hausWahl'):hash==='#fondue'?q('#fondueabend'):hash==='#geheimrezept'?q('#mutschli'):['#biottos','#mutschli','#schmelz','#raclette','#fondueabend','#genusswelt','#kaeseschule','#milchprodukte','#kaeseplatten','#besichtigung','#degustation','#schriftzug','#handel','#geschenke','#kaeserei','#kontakt','#salisepp','#inhalt'].includes(hash)?q(hash):['#beispiel','#firmengeschenke'].includes(hash)?q('#geschenke'):null;
  if(hash==='#trailer'&&!cinema.open)startCinema();
  if(hash==='#beispiel')document.dispatchEvent(new Event('graf:example'));
  if(hash==='#firmengeschenke')q('#firmengeschenke').click();
  if(target) target.scrollIntoView({behavior:initial?'instant':'auto',block:'start'});
  else window.scrollTo({top:0,behavior:'instant'});
  shopMotion.sync();
  if(hash==='#kaeseplatten') {
    const openPlatter=()=>{
      if(location.hash===hash && !panel.open) q('#kaeseplatten [data-enquiry="platter"]').click();
    };
    if(document.readyState==='loading' || initial && document.readyState==='interactive')
      document.addEventListener('DOMContentLoaded',openPlatter,{once:true});
    else openPlatter();
  }
}
window.addEventListener('hashchange',()=>navigate(location.hash||'#start'));
q('#sort').addEventListener('change',showCatalog);
function present(type,title,inside,below='',above=''){
  kind=type;
  panel.className=type==='item'?'modal':'';
  panel.innerHTML=`<div class="top"><h2 id="paneltitle">${title}</h2><button class="ico" data-do="close" aria-label="Schliessen">${svg('close')}</button></div>${above}
  <div class="scroll ${type==='item'?'detail':''}">${inside}</div>${below?'<div class="bottom">'+below+'</div>':''}`;
  if(!active())panel.showModal();
  q('.top .ico',panel).focus({preventScroll:true});
  sync();
}
panel.addEventListener('click',e=>{
  if(e.target!==panel)return;
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();
});
const keepBrowsing='<a class="btn dark" href="#sortiment">Sortiment entdecken</a>';
const empty=(icon,title,desc)=>`<div class="empty">${svg(icon)}<h3>${title}</h3><p>${desc}</p>${keepBrowsing}</div>`;
function row(p,saved=false){
  return `<div class="row"><button class="photoButton" aria-label="Produktdetails anzeigen" data-do="item" data-id="${p.id}" tabindex="-1">${photo(p)}</button>
   <div class="meta"><button data-do="item" data-id="${p.id}">${p.name}</button>${pricing(p)}</div>
   ${saved?`<button class="ico" data-do="like" data-id="${p.id}">${svg('heart')}</button>`:''}
   <button class="ico" data-do="${p.angebot?'item':'add'}" data-id="${p.id}" aria-label="${p.angebot?tr(p.name):p.name+' in den Warenkorb'}">${svg(p.angebot?'search':'bag')}</button></div>`;
}
function savedList(){
  const list=favourites.map(product);
  present('saved','Merkliste',list.length?list.map(p=>row(p,true)).join(''):empty('heart','Deine Merkliste ist leer.','Tippe auf das Herz bei einem Produkt, um es hier zu speichern.'),list.length?keepBrowsing:'');
}
function search(){
  const prompt=L('Käse, Fondue, Geschenke …','Cheese, fondue, gifts …','Fromages, fondue, cadeaux …','Formaggi, fondue, regali …');
  present('search','Suche','','',`<div class="find"><input type="search" enterkeyhint="search" autocomplete="off" placeholder="${prompt}" aria-label="${tr('Suche')}" aria-controls="searchResults"></div>`);
  const results=q('.scroll',panel);
  results.id='searchResults';
  const guides=[
    ['raclette','Raclette','raclettekäse raclette käse cheese fromage à formaggio pfännli'],
    ['fondue','Fondue','käsefondue fonduemischung fondue käse cheese fromage au formaggio fonduta miscela caquelon'],
    ['kaeseplatten','Käseplatten','platte käseplatte vorbestellen platter cheese board plateau de fromages tagliere di formaggi'],
    ['geschenke','Geschenkkörbe','geschenkkorb geschenke korb körbe gift basket panier garni gourmand cadeau cesto regalo'],
    ['firmengeschenke','Firmengeschenke','firma corporate gifts cadeaux entreprise regali aziendali'],
    ['milchprodukte','Milchprodukte','milch joghurt jogurt yoghurt yogurt milk dairy lait yaourt yogourt latte'],
    ['besichtigung','Käsereibesichtigung & Degustation','besichtigung führung besuch degustation degustazione verkostung tasting visit tour visite dégustation visita assaggio'],
    ['rezepte','Rezepte','kochen rezept recipes recettes ricette'],
    ['rezepte-appenzell',L('Rezepte aus dem Appenzellerland','Appenzell recipes','Recettes d’Appenzell','Ricette appenzellesi'),'appenzell appenzellerland appenzeller region'],
    ['rezepte-bern',L('Rezepte aus dem Kanton Bern','Recipes from Bern','Recettes de Berne','Ricette di Berna'),'bern berner bärner kanton region emmental'],
    ['kaeselexikon',L('Käselexikon','Cheese guide','Guide des fromages','Guida ai formaggi'),'käse lexikon kaeselexikon käselexikon sorten käseverzeichnis'],
    ['kompass','Käsekompass','kompass cheese compass boussole bussola'],
    ['biottos',L('Biottos Lädeli · Essig & Balsamico','Biottos Lädeli · Vinegar & balsamic','Biottos Lädeli · Vinaigre et balsamique','Biottos Lädeli · Aceto e balsamico'),'biottoslädeli.ch birne birnenbalsamico apfelbalsamico apfelessig balsamico essig apple cider vinegar balsamic pomme vinaigre balsamique mela mele aceto'],
    ['kontakt','Kontakt','öffnungszeiten adresse telefon opening hours contact horaires adresse contatti orari indirizzo']
  ];
  const key=s=>norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/([aou])e/g,'$1').replace(/[^a-z0-9]+/g,' ').trim();
  const input=q('input',panel);input.value=lastSearch;input.focus();input.select();
  function find(){
    lastSearch=input.value;
    const term=key(lastSearch), words=term.split(' ');
    const hits=match(lastSearch);
    const list=products.filter(p=>hits.includes(p)||words.every(w=>key(p.name+' '+tr(p.name)).includes(w)));
    const links=term.length<2?[]:guides.filter(([,label,tags])=>{
      const terms=key(label+' '+tr(label)+' '+tags).split(' ');
      return words.every(w=>terms.some(t=>t.startsWith(w)));
    });
    const destinations=links.map(([id,label])=>`<a class="shopResult" href="#${id}">${tr(label)}</a>`).join('');
    const matches=term.length<3?[]:Object.keys(rezeptBuch).map(Number).filter(n=>{
      const wordsOfDish=key(grafRecipes[n].title+' '+grafRecipes[n].ids.map(id=>tr(product(id).name)).join(' ')+' rezept '+({13:'käsefladen käsekuchen chäsfladen',12:'makkaroni chäsmagronen chäsmageroone',4:'hörnli',15:'käsespätzle chäsknöpfli',16:'roesti berner',17:'käseschnitte berner',18:'zwiebelkuchen berner zibelemärit',19:'käsesuppe',20:'butterzopf berner zopf züpfe'}[n]||'')).split(' ');
      return words.every(w=>wordsOfDish.some(t=>t.startsWith(w)));
    });
    const rezHits=matches.map(n=>`<a class="shopResult" ${rezeptZiel(n)}>${grafRecipes[n].title}</a>`).join('');
    const cards=list.map(p=>row(p)).join('');
    // Der erste sichtbare Treffer ist gleichzeitig das Ziel der Eingabetaste.
    const primary=links.some(([,label])=>[key(label),key(tr(label))].includes(term));
    const lexHits=term.length<2||links.some(([id])=>id==='kaeselexikon')||typeof openCheeseIndex!=='function'?'':openCheeseIndex.result(lastSearch);
    results.innerHTML=((primary?destinations+cards:cards+destinations)+lexHits+rezHits)||empty('search','Kein Treffer','Versuche es mit «Mutschli» oder «Gruber».');
    results.scrollTop=0;
  }
  input.addEventListener('input',find);
  input.addEventListener('keydown',e=>{
    if(e.key!=='Enter'||e.isComposing||!input.value.trim())return;
    e.preventDefault();
    q('a.shopResult,button[data-do="item"]',results)?.click();
  });
  find();
}
function step(n,i=-1){
  return `<div class="step ${i>=0?'compact':''}">
  <button data-do="minus" data-id="${i}" aria-label="Menge verringern" ${n<=1?'disabled':''}>${svg('minus')}</button>
  <span aria-live="polite">${n}</span><button data-do="plus" data-id="${i}" aria-label="Menge erhöhen" ${n>=99?'disabled':''}>${svg('plus')}</button></div>`;
}
function detail(p){
  if(p.angebot){angebotDetails(p.id);return}
  selection={id:p.id,variant:0,n:1};
  const choices=p.options.length>1?`<span class="fieldname">Gewicht</span><div class="choices" role="group" aria-label="Gewicht">${p.options.map((o,i)=>`<button data-do="variant" data-id="${i}" aria-pressed="${i===0}">${o[0]}</button>`).join('')}</div>`:'';
  present('item',p.name,`<button class="full-photo" data-do="zoom" data-id="${p.id}" aria-label="Grossansicht">${photo(p,p.name)}<span aria-hidden="true">${svg('search')}</span></button>
  <div class="info"><div class="detailHeading">${p.cat===3?alpLink():'<span class="eyebrow">'+categories[p.cat]+'</span>'}<div id="amount" aria-live="polite">${pricing(p)}</div></div>
  <p>${p.id===4?L('Frisches Bauernbrot, ein paar Radiesli und ein Mutschli, das den Abend nicht überlebt.','Fresh farmhouse bread, radishes and a cheese that will be gone by bedtime.','Du pain de campagne, quelques radis et un Mutschli qui ne passera pas la soirée.','Pane casereccio, qualche ravanello e un Mutschli che finirà prima di sera.'):p.description}</p>${p.id===8?articleRef(3,"news-link medal-source",undefined,true):""}<div class="item-links">${p.id===9?'<button class="under" data-enquiry="basket">Geschenkkorb anfragen</button>':recipeLink(p.id)+'<a href="#kompass-'+p.id+'" class="under">Käsekompass</a>'}<a href="#biottos" data-bio-cheese="${p.id}" class="under">${L('Dazu von Biottos','Pair with Biottos','Accord Biottos','Da Biottos')}</a></div>${choices}
  <div class="qty"><span class="fieldname">Anzahl</span>${step(1)}</div>
  <div class="actions"><button class="btn dark" data-do="put">${svg('bag')}In den Warenkorb</button>
  <button class="ico" data-do="like" data-id="${p.id}">${svg('heart')}</button></div>
  <p class="note">Preis und Verfügbarkeit bestätigen wir auf Anfrage.</p>${p.id<9?beilage(p.id):""}</div>`);
}
function unitText(unit,n){
  if(n===1)return tr(unit);
  if(unit==='1 Laib')return n+' '+L('Laibe','wheels','meules','forme');
  if(unit==='1 Box')return n+' '+L('Boxen','boxes','coffrets','confezioni');
  return n+' × '+tr(unit);
}
function updateDetail(){
  const {id,variant,n}=selection,p=product(id);
  all('.choices button',panel).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===variant)));
  q('#amount',panel).innerHTML=n===1?pricing(p,variant):`<span class="price">${price(p.options[variant][1]*n)}<span class="unit"> · ${unitText(p.options[variant][0],n)}</span></span>`;
  q('.step span',panel).textContent=n;
  q('.step [data-do=minus]',panel).disabled=n<=1;
  q('.step [data-do=plus]',panel).disabled=n>=99;
}
function showCart(maintain=false){
  if(!lines.some(l=>l.id===10))kundenWunsch.firma='';
  if(!lines.some(l=>l.id===10||l.id===11))kundenWunsch.gruss='';
  const pos=maintain?q('.scroll',panel)?.scrollTop||0:0;
  if(!lines.length){
    draft='';
    present('cart','Warenkorb',empty('bag','Dein Warenkorb ist leer.','Hier findest du deine Auswahl für eine Anfrage beim Chääs-Lädeli.'));
    return;
  }
  present('cart','Warenkorb',lines.map((l,i)=>{
    const p=product(l.id);
    return `<div class="row cartrow">${photo(p)}
      <div class="meta"><button data-do="item" data-id="${p.id}">${p.name}</button>
      <span class="price">${zeilenPreis(l)}</span>
      <div class="qty">${step(l.count,i)}<button class="under" data-do="remove" data-id="${i}" aria-label="${p.name} entfernen">Entfernen</button></div></div></div>`;
  }).join('')+warenkorbTipp(),warenkorbFuss());
  panel.classList.add('warenPanel');
  q('.scroll',panel).scrollTop=pos;
}
function prepare(){gastBestellung()}
async function copyRequest(btn){
  const txt=q('#letter').textContent;
  try{await navigator.clipboard.writeText(txt);btn.textContent='Text kopiert'}
  catch{
    const el=q('#letter');
    if(!el)return;
    const range=document.createRange();range.selectNodeContents(el);
    const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
    let ok=false;
    try{ok=document.execCommand('copy')}catch{}
    btn.textContent=ok?'Text kopiert':'Text markiert – bitte kopieren';
  }
}
function info(){
  present('about','Hinweise und Bildquellen',`<h3>Bestellung und Abholung</h3>
   <p>Preise und Mengen sind unverbindlich. Die Käserei bestätigt Sortiment, genaue Mengen, Preise und Abholzeit persönlich. Im Shop wird keine Zahlung oder verbindliche Bestellung ausgelöst.</p>
   <h3>Deine Auswahl</h3><p>Dieser Shop speichert Merkliste und Warenkorb nur in diesem Browser. Die Anfrage wird erst in deiner E-Mail-App versendet, wenn du dort auf «Senden» tippst.</p>
   <h3>Fotos und Angaben</h3>
   <p><a target="_blank" rel="noopener noreferrer" href="https://biottoslaedeli.ch/">Biottos Lädeli</a> · ${L('Logo und Produktfotos','Logo and product photos','Logo et photos des produits','Logo e foto dei prodotti')}</p>
   <p><a target="_blank" rel="noopener noreferrer" href="https://www.schweizerkaese.ch/storyroom/tipps-tricks/kaeseplatten">Schweizer Käse · © hurrah.ch</a><br>${L('Käseplatten im Film, bei der Vorbestellung und in der Käseschule.','Cheese boards in the film, pre-orders and cheese guide.','Plateaux de fromages dans le film, les précommandes et le guide.','Taglieri nel film, nelle prenotazioni e nella guida.')}</p>
   <p>Swissmilk · <a target="_blank" rel="noopener noreferrer" href="https://www.swissmilk.ch/de/rezepte-kochideen/rezepte/BK_VS2000_050/walliser-raclette/">Raclette</a> · <a target="_blank" rel="noopener noreferrer" href="https://www.swissmilk.ch/de/rezepte-kochideen/tipps-tricks/fondue-selber-machen/">Fondue</a> · <a target="_blank" rel="noopener noreferrer" href="https://www.swissmilk.ch/de/rezepte-kochideen/rezepte/SM2026_DIVE_02/joghurt-bowl/">${L('Jogurt','Yogurt','Yogourt','Yogurt')}</a></p>
   <p>${L('Die Bilder zeigen mögliche Anrichtungen. Der Dampf über dem Fondue und das rollende Mutschli sind animiert.','The images show serving ideas. The fondue steam and the rolling wheel are animated.','Les images présentent des idées de dressage. La vapeur de la fondue et le Mutschli roulant sont animés.','Le immagini mostrano idee per servire i piatti. Il vapore della fondue e il Mutschli che rotola sono animati.')}</p>
   <p>${L('Mengen pro Person','Portions per guest','Quantités par personne','Dosi a persona')} · Swissmilk · <a target="_blank" rel="noopener noreferrer" href="https://www.swissmilk.ch/de/rezepte-kochideen/tipps-tricks/raclette-pro-person/">Raclette</a> · <a target="_blank" rel="noopener noreferrer" href="https://www.swissmilk.ch/de/rezepte-kochideen/tipps-tricks/fondue-mengen-pro-person/">Fondue</a></p>
   <details class="recipeSources"><summary>${L('Rezeptfotos','Recipe photos','Photos de recettes','Foto delle ricette')}</summary>${grafRecipes.map(r=>'<a href="'+r.url+'" target="_blank" rel="noopener noreferrer">'+r.title+' · '+r.source+'</a>').join('')}</details>
   <p><span>Vorlage für die Logokonturen</span> · <a target="_blank" rel="noopener noreferrer" href="https://gewerbevereingrubeggersriet.clubdesk.ch/mitglieder">Gewerbeverein Grub-Eggersriet</a></p>
   <p><a target="_blank" rel="noopener noreferrer" href="https://www.kaeserei-grub.ch/Produkte.htm">Käserei Graf AG</a> · Produktfotos, Geschenkkorb und Sortiment. Die Fotos der Theke und der Käselaibe stammen von der <a target="_blank" rel="noopener noreferrer" href="https://www.kaeserei-grub.ch/">Website der Käserei</a>.</p>
   <p><a target="_blank" rel="noopener noreferrer" href="https://appenzellerland.ch/de/">Appenzellerland Tourismus AR</a> · Landschaftsaufnahmen aus dem Appenzellerland. Die Weide bei Urnäsch und das Hügelland zeigen die Region.</p>
   <p><a target="_blank" rel="noopener noreferrer" href="https://www.kaeserei-grub.ch/Ueber-Uns.htm">Angaben zum Betrieb</a> und <a target="_blank" rel="noopener noreferrer" href="https://www.kaeserei-grub.ch/Produktanfrage.htm">offizielle Produktanfrage</a> der Käserei Graf AG.</p>`);
}
function changeSaved(id){
  const i=favourites.indexOf(id);
  if(i<0)favourites.push(id);else favourites.splice(i,1);
  saveList('saved',favourites);sync();
  if(active()&&kind==='saved')savedList();
  else if(!active())notify(i<0?'Auf der Merkliste gespeichert':'Von der Merkliste entfernt');
}
document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]');
  if(link&&!(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)){
    e.preventDefault();
    if(active())panel.close();
    if(link.hasAttribute('data-lex-catalog'))category=0;
    if(location.hash===link.hash)navigate(link.hash);
    else location.hash=link.hash;
    return;
  }
  const b=e.target.closest('button[data-do]');
  if(!b||b.disabled)return;
  const id=Number(b.dataset.id);
  switch(b.dataset.do){
    case 'menu':openGrafMenu();break;
    case 'close':panel.close();break;
    case 'zoom':showLarge(product(id));break;
    case 'item':{
      if(b.hasAttribute('data-gift-abo')){angebotDetails(11,false,true);break}
      const k=b.closest('.kochFenster');
      if(!k){detail(product(id));break}
      const n=Number(k.dataset.herd),pos=q('.scroll',k).scrollTop;
      detail(product(id));
      const back=document.createElement('div');
      back.className='kochZurueck';
      back.innerHTML='<span>'+gruberDosis(n,id)+' fürs Rezept</span><button class="under">Zurück zum Rezept</button>';
      q('.detailHeading',panel).after(back);
      q('button',back).onclick=()=>{rezeptAnzeigen(n);q('.scroll',panel).scrollTop=pos};
      break;
    }
    case 'search':search();break;
    case 'saved':savedList();break;
    case 'like':changeSaved(id);break;
    case 'filter':
      category=id;showCatalog();
      if(id===4)q('#shopWahl').scrollIntoView({block:'start',behavior:'instant'});
      else q('#facets').scrollIntoView({block:'start',behavior:'instant'});
      q('#facets [aria-pressed=true]').focus({preventScroll:true});break;
    case 'cart':showCart();break;
    case 'variant':selection.variant=id;updateDetail();break;
    case 'put':put(selection.id,selection.variant,selection.n);showCart();break;
    case 'add':if(id===11){angebotDetails(11);break}put(id,0,1);showCart();break;
    case 'minus':case 'plus':{
      const amount=b.dataset.do==='minus'?-1:1;
      if(id<0){
        selection.n=Math.min(99,Math.max(1,selection.n+amount));updateDetail();
      }else{
        changeLine(id,lines[id].count+amount);showCart(true);
        q(`[data-do="${b.dataset.do}"][data-id="${id}"]`,panel)?.focus({preventScroll:true});
      }break;
    }
    case 'remove':changeLine(id,0);showCart(true);break;
    case 'prepare':prepare();break;
    case 'copy':copyRequest(b);break;
    case 'about':info();break;
  }
});
q('#featured').innerHTML=[0,4,8,9].map(n=>card(product(n))).join('');
sync();

const loupe=q('#loupe'), fullFrame=q('.loupe-frame',loupe), enlarge=q('.enlarge',loupe);
function zoomLevel(on,x=.5,y=.5){
 enlarge.classList.toggle('magnified',on);
 enlarge.setAttribute('aria-label',tr(on?'Bild verkleinern':'Bild vergrössern'));
 fullFrame.scrollLeft=x*fullFrame.scrollWidth-fullFrame.clientWidth/2;
 fullFrame.scrollTop=y*fullFrame.scrollHeight-fullFrame.clientHeight/2;
}
function showLarge(p){
 enlarge.innerHTML=ausgeschnitten(p,tr(p.name));
 loupe.showModal();
 zoomLevel(false);
 q('.ico',loupe).focus({preventScroll:true})
}
q('.ico',loupe).onclick=()=>loupe.close();
loupe.onclick=e=>{if(e.target===loupe||e.target===fullFrame)loupe.close()};
enlarge.onclick=e=>{
 const b=enlarge.getBoundingClientRect();
 zoomLevel(!enlarge.classList.contains('magnified'),e.detail?(e.clientX-b.left)/b.width:.5,e.detail?(e.clientY-b.top)/b.height:.5);
};
loupe.addEventListener('keydown',e=>{
 if(!enlarge.classList.contains('magnified')||!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(e.key))return;
 e.preventDefault();
 fullFrame.scrollBy(({ArrowLeft:-80,ArrowRight:80})[e.key]||0,({ArrowUp:-80,ArrowDown:80})[e.key]||0);
});
