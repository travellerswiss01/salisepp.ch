'use strict';
(()=>{
 const get=id=>document.getElementById(id);
 // A local copy of each credited photograph also works when the CDN is blocked.
 document.querySelectorAll('img[data-backup]').forEach(img=>{
  const fallback=()=>{
   if(!img.dataset.backup) return;
   const parent=img.parentNode;if(parent.tagName==='PICTURE') {const source=parent.querySelector('source');if(source)source.remove()}
   img.removeAttribute('srcset');img.src=img.dataset.backup;
   img.removeAttribute('data-backup');
  };
  img.addEventListener('error',fallback,{once:true});
  if(img.complete&&!img.naturalWidth) fallback();
 });
 const modal=get('gallery'), trigger=get('mini'), output=get('large-shot'),scale=get('scale');
 const tabset=Array.from(document.querySelectorAll('[data-path]'));
 const tabs=Array.from(modal.querySelectorAll('[data-large]'));
 const photos=Array.from(trigger.querySelectorAll('img'));
 const resetZoom=()=>{
   modal.classList.remove('enlarged');
   scale.textContent='Vergrössern';scale.setAttribute('aria-pressed','false');
   output.parentElement.scrollLeft=0;output.parentElement.scrollTop=0;
 };
 const show=i=>{
   const shot=photos[i];
   output.src=shot.src;output.alt=shot.alt;
   tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
   trigger.setAttribute('aria-label',(i?'Direktlink':'Heutiger Weg')+' · Bildschirmaufnahme vergrössern');
 };
 const open=()=>{
   resetZoom();show(trigger.classList.contains('direct')?1:0);
   if(!modal.showModal){window.open(output.src,'_blank','noopener,noreferrer');return}
   modal.showModal();document.documentElement.classList.add('gallery-open');
 };
 tabset.forEach((b,i)=>b.addEventListener('click',()=>{if(modal.open)show(i);
  else trigger.setAttribute('aria-label',(i?'Direktlink':'Heutiger Weg')+' · Bildschirmaufnahme vergrössern')}));
 tabs.forEach((b,i)=>b.onclick=()=>tabset[i].click());
 modal.addEventListener('close',()=>document.documentElement.classList.remove('gallery-open'));
 trigger.onclick=open;get('enlarge').onclick=open;
 modal.querySelector('.cancel').onclick=()=>modal.close();
 modal.addEventListener('click',e=>{if(e.target===modal) modal.close()});
 modal.addEventListener('keydown',e=>{
   if(modal.classList.contains('enlarged')) return;
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();const i=e.key==='ArrowRight'?1:0;tabs[i].click(); tabs[i].focus();
   }
 });
 scale.onclick=()=>{
  if(modal.classList.contains('enlarged')){resetZoom();return}
  modal.classList.add('enlarged');scale.textContent='Einpassen';scale.setAttribute('aria-pressed','true');
  const box=output.parentElement;
  box.scrollTop=Math.max(0,box.scrollHeight*.33-box.clientHeight*.35);
  box.scrollLeft=Math.max(0,box.scrollWidth*.12-box.clientWidth*.07);
 };
 // Early Android WebViews ignore scroll-padding on links within the page.
 if(!window.CSS||!CSS.supports('scroll-padding-top','50px')){
   function fitAnchor(){
     const el=document.getElementById(location.hash.slice(1));
     if(!el||location.hash==='#oben')return;
     const nav=document.querySelector('nav');
     const delta=el.getBoundingClientRect().top;
     if(delta>=-1&&delta<nav.offsetHeight)window.scrollBy(0,delta-nav.offsetHeight-8);
   }
   function afterJump(){requestAnimationFrame(()=>requestAnimationFrame(fitAnchor))}
   addEventListener('hashchange',afterJump);addEventListener('load',afterJump);
   document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',afterJump));
 }
 const path=document.querySelector('.travel');
 let busy=false;
 function draw(){
  busy=false;
  path.style.transform='scaleX('+Math.min(1,Math.max(0,window.scrollY/Math.max(document.documentElement.scrollHeight-innerHeight,1)))+')';
 }
 function progress(){if(!busy){busy=true;requestAnimationFrame(draw)}}
 addEventListener('scroll',progress,{passive:true});addEventListener('resize',progress);
 if('ResizeObserver' in window) new ResizeObserver(progress).observe(document.body);
 draw();
})();
