(() => {
 'use strict';
 const links=[...document.querySelectorAll('#sprachen nav a[href]')];
 const languages=new Set(['/','/en/','/fr/','/it/','/es/','/ar/','/pt/','/tr/']);
 const key='salisepp-language-position';
 function refresh(){for(const a of links){const p=new URL(a.href,location.href);if(p.origin===location.origin&&languages.has(p.pathname))a.href=p.pathname+location.hash;}}
 refresh();
 addEventListener('hashchange',refresh);
 for(const a of links)a.addEventListener('click',e=>{
  if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  const next=new URL(a.href,location.href); if(!languages.has(next.pathname)||next.pathname===location.pathname)return;
  const sections=[...document.querySelectorAll('main section[id]')].filter(n=>n.getBoundingClientRect().height>0);
  const section=sections.filter(n=>n.getBoundingClientRect().top<=110).at(-1);
  try{sessionStorage.setItem(key,JSON.stringify({to:next.pathname,at:Date.now(),section:section?.id||'',y:scrollY,tab:document.querySelector('#project-tabs [aria-selected="true"]')?.id||''}));}catch{}
 });
 try{
  const old=JSON.parse(sessionStorage.getItem(key)||'null');
  if(old&&old.to===location.pathname&&Date.now()-old.at<18000){
   sessionStorage.removeItem(key);
   addEventListener('DOMContentLoaded',()=>{
    if(/^project-tab-[a-z]+$/.test(old.tab))document.getElementById(old.tab)?.click();
    if(location.hash)return;
    requestAnimationFrame(()=>{const s=document.getElementById(old.section);if(s)s.scrollIntoView({block:'start',behavior:'instant'});else if(Number.isFinite(old.y))scrollTo({top:old.y,behavior:'instant'});});
   },{once:true});
  }
 }catch{}
})();
