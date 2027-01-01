'use strict';
const one = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const header = one('header'), toggle=one('.navtoggle'), gallery=one('#gallery');
const photos=all('.photo'), thumbs=all('[data-thumb]');
const labels=all('img[data-alt]').map(img=>({img,it:img.alt,en:img.dataset.alt,ne:img.dataset.ne}));
const text = {
  it:{
    title:document.title,
    description:one('meta[name=description]').content,
    languages:'Lingua',gallery:'Galleria',menu:'Categorie del menù'
  },
  en:{
    title:'New India · Indian & Nepali cuisine in Pisa | Preview',
    description:'New India, Via Antonio Ceci 56, Pisa. Discover Nepali momos, Indian tandoori dishes and the menu. A preview by SALISEPP.',
    languages:'Language',gallery:'Photo gallery',menu:'Menu categories'
  },
  ne:{
    title:'New India · पिसामा भारतीय र नेपाली परिकार | पूर्वावलोकन',
    description:'New India, Via Antonio Ceci 56, Pisa। नेपाली मःम, भारतीय तन्दुरी परिकार र पूरा मेनु हेर्नुहोस्। SALISEPP ले तयार पारेको पूर्वावलोकन।',
    languages:'भाषा',gallery:'तस्बिरहरू',menu:'परिकारका प्रकार'
  }
};

// Short bilingual drafts, not sentence-level translations. Keep the English
// descriptions alongside regional vocabulary and transliterated dish names.
const tharuWords = {
  tharu:{name:'Tharu',greeting:'राम राम',food:'खाना',cuisine:'भारत · नेपाल'},
  thl:{
    name:'Dangaura', greeting:'Ka ba halkhabar?', address:'कहाँ बा?',
    food:'खाना', chicken:'मुरगा', tomato:'टमाटर', sauce:'झोर',
    potato:'आलु', onion:'प्याज', veg:'तरकारी'
  },
  thr:{
    name:'Rana', greeting:'रामराम', address:'कहाँ',
    food:'खानवारे चिज', chicken:'मुरगा', veg:'चरखना',
    cuisine:'भारतीय अरु नेपाली खानवारे चिज', milk:'दुध'
  },
  tkt:{
    name:'Kathariya', greeting:'राम राम', food:'खैना',
    potato:'आलु', onion:'प्याज', milk:'दुध'
  },
  the:{
    name:'Chitwania', greeting:'Daule daule?', food:'खाना',
    veg:'तरकारी', milk:'दूध', water:'पानी'
  },
  thq:{
    name:'Kochila', greeting:'Gor lagachhiya?', address:'हमर ठिकान',
    food:'खाना', kitchen:'हमर भंसा', room:'भोजनालय', chicken:'मुर्गी',
    potato:'अलु', onion:'पियोज', butter:'माखन', honey:'मह', coconut:'नारियल'
  }
};
const tharuDialog=one('#tharu'), tharuOpen=one('#tharu-open'), tharuNote=one('#tharu-note');
const tharuClose=one('#tharu-close'), tharuOptions=all('#tharu-options a');
const tharuSlots=all('[data-th-term]');
const tharuGuide={
  it:['Bozze bilingui con saluti e parole regionali. Le descrizioni sono in inglese. I testi in tharu sono da verificare con parlanti madrelingua.','Chiudi'],
  en:['Bilingual drafts with regional greetings and food words. Full descriptions are in English. The Tharu wording still needs review by local speakers.','Close'],
  ne:['स्थानीय अभिवादन र खानाका शब्दसहितका दुईभाषे मस्यौदा। विस्तृत विवरण अङ्ग्रेजीमा छ। थारू शब्दहरू स्थानीय वक्ताले जाँच्न बाँकी छ।','बन्द गर्नुहोस्']
};
function tharuCopy(w) {
  const list=(...words)=>words.filter(Boolean).join(' · ');
  const chicken=w.chicken||'चिकेन';
  const veg=w.veg||'भेज';
  return {
    greeting:w.greeting, food:w.food, address:w.address||'Pisa',
    room:w.room||'फोटो', dining:w.room||'New India · Pisa',
    book:'बुकिङ', table:'टेबल बुकिङ', booking:'TheFork · बुकिङ',
    menu:'Menu & order', kitchen:w.kitchen||w.food, cuisine:w.cuisine||'भारत · नेपाल',
    nepal:'नेपाल', india:'भारत', vegetarian:'शाकाहारी', delivery:'डेलिभरी',
    vegMomo:'भेज मोमो', vegMomoWords:list(veg,'मसला',w.sauce||'चटनी'),
    chickenMomo:'चिकेन मोमो', chickenMomoWords:list(chicken,'मसला'),
    chowMein:'नेपाली चाउमिन', chowMeinWords:list(veg,'मसला'),
    paniPuri:'पानीपुरी', paniPuriWords:list(w.potato,'चना',w.water,'इमली'),
    tandoori:'तन्दुरी चिकेन', tandooriWords:list(chicken,'दही','मसला'),
    butter:'बटर चिकेन', butterWords:list(chicken,w.tomato,w.butter,'काजु',w.honey),
    paneer:'पनीर टिक्का', paneerWords:list('पनीर',veg),
    korma:'कोकोनट भेज कोर्मा', kormaWords:list(veg,w.coconut||'नारियल',w.milk,w.onion,'मसला')
  };
}
function language(lang) {
  const w=Object.prototype.hasOwnProperty.call(tharuWords,lang)?tharuWords[lang]:null;
  const base=w?'en':lang, v=text[base];
  document.documentElement.lang=lang==='tharu'?'und':lang;
  document.documentElement.classList.toggle('th-mode',!!w);
  document.title=w?'New India · '+w.name+(lang==='tharu'?'':' Tharu')+' + English | Pisa · Draft':v.title;
  one('meta[name=description]').content=v.description;
  one('.lang').setAttribute('aria-label',v.languages);
  one('.tabs').setAttribute('aria-label',v.menu);
  gallery.setAttribute('aria-label',v.gallery);
  for (const t of all('.lang [data-lang]')) t.setAttribute('aria-pressed',String(t.dataset.lang===lang));
  for (const t of labels){
    t.img.alt=t[base];
    t.img.lang=base;
  }
  tharuDialog.lang=base;
  one('#tharu-intro').textContent=tharuGuide[base][0];
  tharuClose.setAttribute('aria-label',tharuGuide[base][1]);
  tharuOpen.setAttribute('aria-pressed',String(!!w));
  tharuNote.hidden=!w;
  for (const a of tharuOptions) {
    if(a.hreflang===lang) a.setAttribute('aria-current','true');
    else a.removeAttribute('aria-current');
  }
  if(w) {
    tharuNote.textContent=w.name+(lang==='tharu'?'':' Tharu')+' + English · Draft';
    const copy=tharuCopy(w);
    for(const slot of tharuSlots) slot.textContent=copy[slot.dataset.thTerm];
  }
  document.dispatchEvent(new CustomEvent('newindia:language',{detail:{lang}}));
}
function updateURL(lang) {
  const u=new URL(location.href);
  if(lang==='it') u.searchParams.delete('lang'); else u.searchParams.set('lang',lang);
  history.replaceState(history.state,'',u.href);
}
function pickLanguage(lang) {
  updateURL(lang);
  language(lang);
  if(tharuDialog.open) tharuDialog.close();
}
function showTharu(){
  showNav(false);
  if(!tharuDialog.open) tharuDialog.showModal();
}
function fromURL() {
  const lang=new URLSearchParams(location.search).get('lang');
  const valid=Object.prototype.hasOwnProperty.call(tharuWords,lang)||lang==='en'||lang==='ne';
  language(valid?lang:'it');
  if(lang==='varianti') showTharu();
  else if(tharuDialog.open) tharuDialog.close();
}
for(const btn of all('.lang [data-lang]')) btn.addEventListener('click',()=>pickLanguage(btn.dataset.lang));
for(const a of tharuOptions) a.addEventListener('click',ev=>{
  if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey||ev.button!==0) return;
  ev.preventDefault();
  pickLanguage(a.hreflang);
});
tharuOpen.addEventListener('click',()=>{ if(tharuOpen.getAttribute('aria-pressed')==='true')showTharu(); else pickLanguage('tharu'); });
tharuNote.addEventListener('click',showTharu);
tharuClose.addEventListener('click',()=>tharuDialog.close());
tharuDialog.addEventListener('click',ev=>{
  if(ev.target!==tharuDialog) return;
  const box=tharuDialog.getBoundingClientRect();
  if(ev.clientX<box.left||ev.clientX>box.right||ev.clientY<box.top||ev.clientY>box.bottom) tharuDialog.close();
});
tharuDialog.addEventListener('close',()=>{
  if(new URLSearchParams(location.search).get('lang')==='varianti') updateURL(document.documentElement.lang);
});
fromURL();
window.addEventListener('popstate',fromURL);
function showNav(active){
  header.classList.toggle('show',active);
  toggle.setAttribute('aria-expanded',String(active));
}
toggle.addEventListener('click',()=>showNav(!header.classList.contains('show')));
document.addEventListener('click',ev=>{
  if(!header.contains(ev.target) || ev.target.closest('a')) showNav(false);
});
document.addEventListener('keydown',ev=>{
  if(ev.key==='Escape' && header.classList.contains('show')){showNav(false);toggle.focus()}
});
header.addEventListener('focusout',ev=>{
  if(ev.relatedTarget && !header.contains(ev.relatedTarget)) showNav(false);
});
const groups=all('[data-picks]'), dishes=all('#food li');
function filter(active){
  groups.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===active)));
  const list=active.dataset.picks.split(' ').map(Number);
  dishes.forEach((dish,i)=>dish.hidden=!list.includes(i));
}
groups.forEach(btn=>btn.addEventListener('click',()=>filter(btn)));
filter(groups[0]);
const large=one('.large');
let current=0,start=null;
function select(index) {
  current=(index+thumbs.length)%thumbs.length;
  const image=thumbs[current].querySelector('img').cloneNode();
  image.loading='eager';
  large.replaceChildren(image);
  thumbs.forEach((t,i)=>t.setAttribute('aria-pressed',String(i===current)));
}
photos.forEach(btn=>btn.addEventListener('click',()=>{
  select(Number(btn.dataset.img));
  gallery.showModal();
}));
thumbs.forEach((t,i)=>t.addEventListener('click',()=>select(i)));
one('#close').addEventListener('click',()=>gallery.close());
gallery.addEventListener('click',ev=>{if(ev.target===one('.canvas')) gallery.close()});
gallery.addEventListener('keydown',ev=>{
  if(ev.key==='ArrowRight')select(current+1);
  if(ev.key==='ArrowLeft')select(current-1);
});
large.addEventListener('touchstart',ev=>{start=ev.touches.length===1?ev.touches[0]:null},{passive:true});
large.addEventListener('touchend',ev=>{
  if(!start) return;
  const dx=ev.changedTouches[0].clientX-start.clientX;
  const dy=ev.changedTouches[0].clientY-start.clientY;
  if(Math.abs(dx)>48 && Math.abs(dx)>1.3*Math.abs(dy)) select(current+(dx<0?1:-1));
  start=null;
},{passive:true});
