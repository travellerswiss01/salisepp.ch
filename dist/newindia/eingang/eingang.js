'use strict';
(() => {
  const el=id=>document.getElementById(id),token=location.hash.slice(1);
  const stamp=d=>new Intl.DateTimeFormat('de-CH',{dateStyle:'long',timeStyle:'medium',timeZone:'Europe/Zurich'}).format(new Date(d));
  async function refresh(){
    if(el('refresh').disabled) return;
    el('data').hidden=true;
    el('refresh').disabled=true;
    el('last').textContent='';
    el('state').textContent='Eingang wird geprüft …';
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),15000);
    try{
      if(!/^[A-Za-z0-9_-]{32}$/.test(token))throw new Error('key');
      const response=await fetch('/api/newindia-ordine',{cache:'no-store',credentials:'omit',
        headers:{Authorization:'Bearer '+token,'X-NI-View':'owner'},redirect:'error',signal:controller.signal});
      if([401,403].includes(response.status))throw new Error('key');
      if(!response.ok)throw new Error();
      const body=await response.json(),o=body.order;
      if(!body.ok||o===undefined||(o&&(!o.email||o.version!=='NI-490-1')))throw new Error();
      if(o){
        el('ref').textContent=o.reference;
        el('stamp').textContent=stamp(o.createdAt);
        el('contact').textContent=o.name;
        el('email').textContent=o.email;
        el('terms').textContent=o.terms;
        el('consent').textContent=o.acceptance;
        el('data').hidden=false;
      }
      el('state').textContent=o?'Auftrag eingegangen':'Noch kein Auftrag eingegangen';
      el('last').textContent='Geprüft am '+stamp(Date.now())+' · Schweizer Zeit';
    }catch(error){
      el('state').textContent=error.message==='key'?'Bitte den vollständigen privaten Link öffnen.':'Abruf fehlgeschlagen. Bitte erneut versuchen.';
    }finally{clearTimeout(timer);el('refresh').disabled=false}
  }
  el('refresh').onclick=refresh;
  el('print').onclick=()=>window.print();
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
  refresh();
  // The URL in printed headers must not carry a private access link.
  const link=location.href;
  window.addEventListener('beforeprint',()=>history.replaceState(null,'',location.pathname));
  window.addEventListener('afterprint',()=>history.replaceState(null,'',link));
})();
