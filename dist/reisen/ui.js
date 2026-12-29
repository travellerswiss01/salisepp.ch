'use strict';
const places=[
 {name:'London',country:'Grossbritannien',lat:51.51,lon:-.12},{name:'Rom',country:'Italien',lat:41.90,lon:12.5},{name:'Barcelona',country:'Spanien',lat:41.39,lon:2.17},
 {name:'Porto',country:'Portugal',lat:41.15,lon:-8.61,img:'porto',alt:'Häuser der Ribeira am Douro',desc:'Am Douro entlang durch die Gassen der Ribeira.'},
 {name:'Manarola',country:'Italien',lat:44.11,lon:9.73,img:'cinque-terre',alt:'Farbige Häuser von Manarola über dem Meer',desc:'Ein Küstendorf der Cinque Terre mit Blick auf das Ligurische Meer.'},
 {name:'Merzouga',country:'Marokko',lat:31.1,lon:-4.01,img:'sahara',alt:'Sanddünen als Themenbild',desc:'Ein Ausgangspunkt für die Dünen des Erg Chebbi. Das Bild zeigt eine Wüstenlandschaft als Inspiration.'},
 {name:'Málaga',country:'Spanien',lat:36.72,lon:-4.42},{name:'Marrakesch',country:'Marokko',lat:31.63,lon:-8},{name:'Lissabon',country:'Portugal',lat:38.72,lon:-9.14},
 {name:'Rio de Janeiro',country:'Brasilien',lat:-22.91,lon:-43.17},{name:'Tokio',country:'Japan',lat:35.68,lon:139.69},
 {name:'Kapstadt',country:'Südafrika',lat:-33.92,lon:18.42},{name:'New York',country:'USA',lat:40.71,lon:-74},{name:'Sydney',country:'Australien',lat:-33.87,lon:151.21}
];
const el=id=>document.getElementById(id);
function tag(name,value,cls){const node=document.createElement(name);if(value)node.textContent=value;if(cls)node.className=cls;return node;}
function icon(id){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),use=document.createElementNS(svg.namespaceURI,'use');svg.setAttribute('aria-hidden','true');use.setAttribute('href','#'+id);svg.append(use);return svg;}
function button(label,action,cls){const b=tag('button',label,cls);b.type='button';b.addEventListener('click',action);return b;}
function link(label,url){const a=tag('a',label);a.href=url;if(/^https:\/\//.test(url)){a.target='_blank';a.rel='noopener noreferrer';a.append(icon('up'));}return window.TravelLinks.apply(a);}
function read(key){try{return JSON.parse(localStorage.getItem(key));}catch{return null;}}
function names(key){const v=read(key);return new Set(Array.isArray(v)?v.filter(n=>typeof n==='string'):[]);}
const savedKey='salisepp.reisen.saved.v1',visitedKey='salisepp.reisen.visited.v1';
const saved=names(savedKey),visited=names(visitedKey);
const legacy=null;
const oldTrip=legacy&&typeof legacy.to==='string'&&legacy.to.trim()?legacy:null;
let current=places.find(t=>t.name==="Porto");
function toggle(set,key,name){if(set.has(name))set.delete(name);else set.add(name);try{localStorage.setItem(key,JSON.stringify([...set]));}catch{el('map-status').textContent='Speicherung auf diesem Gerät ist deaktiviert.';}renderCards();renderMap();}
function renderCards(){el('saved-count').textContent=saved.size;el('cards').replaceChildren();for(const p of places.filter(p=>p.img)){const card=tag('article',null,'card'),show=button('',()=>details(p));show.setAttribute('aria-label',p.name+' entdecken');const img=tag('img');img.src='assets/'+p.img+'.jpg';img.alt=p.alt;img.loading='lazy';const copy=tag('div',null,'card-text');copy.append(tag('small',p.country.toUpperCase()),tag('strong',p.name));show.append(img,tag('div',null,'card-shade'),copy);const save=button('',()=>toggle(saved,savedKey,p.name),'save-card');save.append(icon('save'));save.setAttribute('aria-pressed',String(saved.has(p.name)));save.setAttribute('aria-label',p.name+' merken');card.append(show,save);el('cards').append(card);}}
function modal(title,kicker){el('detail-content').replaceChildren(tag('h2',title));el('detail-kicker').textContent=kicker;if(!el('detail').open)el('detail').showModal();return el('detail-content');}
function useWish(text){el('wish').value=text;el('concierge').scrollIntoView();el('wish').focus({preventScroll:true});}
function goPlan(p){el('detail').close();useWish('Von Zürich nach '+p.name);el('trip').requestSubmit();}
function details(p){if(!p)return;const body=modal(p.name,p.country.toUpperCase());if(p.desc)body.append(tag('p',p.desc));const a=tag('div',null,'actions');a.append(button('Reise planen',()=>goPlan(p),'primary'),button(saved.has(p.name)?'Aus Merkliste entfernen':'Ziel merken',()=>{toggle(saved,savedKey,p.name);details(p);}),button(visited.has(p.country)?'Besuchsmarkierung entfernen':'Land als besucht markieren',()=>{toggle(visited,visitedKey,p.country);details(p);}));body.append(a);}
function showSaved(){const body=modal('Deine Merkliste','AUF DIESEM GERÄT');if(!saved.size&&!oldTrip)body.append(tag('p','Tippe auf das Lesezeichen eines Reiseziels, um es hier wiederzufinden.'));for(const n of saved){const row=tag('div',null,'list-row');const p=places.find(x=>x.name===n);row.append(button(n,()=>p?details(p):goPlan({name:n})),button('Entfernen',()=>{toggle(saved,savedKey,n);showSaved();}));body.append(row);}if(oldTrip){const a=button('Früheren Reiseplan öffnen',()=>{el('detail').close();useWish('Von '+String(oldTrip.from||'Zürich')+' nach '+oldTrip.to+(oldTrip.budget?' für '+oldTrip.budget+' CHF':''));el('trip').requestSubmit();});body.append(a);}}
function renderMap(){const layer=el('layer').value;const currentFares=layer==='deals'?window.ReisePreise.current().sort((a,b)=>a.price-b.price):[];const filtered=layer==='deals'?[...new Set(currentFares.map(f=>places.find(p=>p.name===f.city)).filter(Boolean))]:places.filter(p=>layer==='saved'?saved.has(p.name):layer==='visited'?visited.has(p.country):true);if(!filtered.includes(current))current=filtered[0];el('map').querySelectorAll('button').forEach(n=>n.remove());el('place').replaceChildren();for(const p of filtered){const b=button('',()=>{current=p;renderMap();if(layer==='all'||layer==='saved'||layer==='visited')details(p);},'marker'+(current===p?' active':''));b.title=p.name;b.setAttribute('aria-label',p.name);b.style.left=(p.lon+180)/360*100+'%';b.style.top=(85-p.lat)/160*100+'%';el('map').append(b);const o=tag('option',p.name+' · '+p.country);o.value=p.name;el('place').append(o);}if(current)el('place').value=current.name;el('map-open').disabled=!current;el('place').disabled=!current;el('map-status').textContent=filtered.length?filtered.length+' Reiseziele · Kartengrundlage Natural Earth':layer==='deals'?'Aktuell keine Preisbeobachtung im Prüfzeitraum.':'Für diese Ebene hast du noch keine Einträge.';renderAtlasLayer(layer,current);}
function drawResult(plan){const root=el('result');root.hidden=false;root.replaceChildren(tag('h3',plan.title||'Deine Reiseplanung'));if(plan.summary)root.append(tag('p',plan.summary));for(const p of plan.destinations){const box=tag('div',null,'result-place');box.append(tag('h4',p.name),tag('p',p.reason));const a=tag('div',null,'actions');for(const l of p.links)a.append(link(l.label,l.url));box.append(a);root.append(box);}const notes=tag('ul',null,'notes');for(const n of plan.notes)notes.append(tag('li',n));root.append(notes);if(plan.destinations.length){const a=tag('div',null,'actions');for(const l of plan.sources)a.append(link(l.label,l.url));a.append(link('Budget prüfen',plan.budget?'budget?budget='+encodeURIComponent((plan.budget/(plan.group||1)).toFixed(2)):'budget'));a.append(link('Sparangebote durchsuchen','#angebote'));root.append(a);}root.scrollIntoView({block:'nearest'});}
el('trip').addEventListener('submit',e=>{e.preventDefault();drawResult(window.Salisepp.plan(el('wish').value));});
document.querySelectorAll('[data-prompt]').forEach(b=>b.onclick=()=>useWish(b.dataset.prompt));el('saved-nav').onclick=showSaved;el('close').onclick=()=>el('detail').close();el('map-open').onclick=()=>details(current);el('layer').onchange=renderMap;el('place').onchange=()=>{current=places.find(p=>p.name===el('place').value);renderMap();};renderCards();renderMap();

document.querySelector('#copy-brief').addEventListener('click', async () => {
  const request = document.querySelector('#wish').value.trim();
  const status = document.querySelector('#copy-status');
  const fallback = document.querySelector('#manual-copy');
  fallback.hidden = true;
  if (!request) {
    status.textContent = 'Gib zuerst deinen Reisewunsch ein.';
    document.querySelector('#wish').focus();
    return;
  }
  const plan = globalThis.Salisepp.plan(request);
  const brief = [request, plan.destinations.length ? 'Suchvorschlag von Salisepp: ' + plan.summary : '',
    'Recherchiere passende Verbindungen und Unterkünfte. Nenne konkrete Reisedaten, Gesamtpreis in CHF, Gepäck, Quelle und Zeitpunkt der Abfrage. Kennzeichne fehlende Angaben. Bitte nichts buchen.'].filter(Boolean).join('\n\n');
  try {
    await navigator.clipboard.writeText(brief);
    status.textContent = 'Reiseauftrag kopiert. Du kannst ihn jetzt bei ChatGPT einfügen.';
  } catch {
    fallback.value = brief;
    fallback.hidden = false;
    fallback.focus();
    fallback.select();
    status.textContent = 'Markierten Text über das Menü deines Geräts kopieren.';
  }
});
