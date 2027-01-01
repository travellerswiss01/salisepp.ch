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
function language(lang) {
  const v=text[lang];
  document.documentElement.lang=lang;
  document.title=v.title;
  one('meta[name=description]').content=v.description;
  one('.lang').setAttribute('aria-label',v.languages);
  one('.tabs').setAttribute('aria-label',v.menu);
  gallery.setAttribute('aria-label',v.gallery);
  for (const t of all('[data-lang]')) t.setAttribute('aria-pressed',String(t.dataset.lang===lang));
  for (const t of labels) t.img.alt=t[lang];
}
function fromURL() {
  const lang=new URLSearchParams(location.search).get('lang');
  language(lang==='ne'||lang==='en'?lang:'it');
}
for (const btn of all('[data-lang]')) btn.addEventListener('click',()=>{
  const lang=btn.dataset.lang;
  language(lang);
  const u=new URL(location.href);
  if(lang==='it') u.searchParams.delete('lang'); else u.searchParams.set('lang',lang);
  history.replaceState(null,'',u.href);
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
