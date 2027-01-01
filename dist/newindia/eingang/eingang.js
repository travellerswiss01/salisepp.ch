'use strict';
(() => {
  const el=id=>document.getElementById(id);
  const token=location.hash.slice(1);
  const stamp=d=>new Intl.DateTimeFormat('de-CH',{dateStyle:'long',timeStyle:'medium',timeZone:'Europe/Zurich'}).format(new Date(d));
  const options={
    'ne':'Website auf Italienisch und Englisch, Menü zusätzlich auf Nepali.',
    'tharu':'Website auf Italienisch und Englisch, Menü zusätzlich auf Nepali und ein gemeinsam abgestimmter Tharu-Gruss.',
    'both':'Website auf Italienisch, Englisch, Nepali und Tharu. Das Restaurant hilft bei der Tharu-Fassung mit.',
    'it-en':'Website auf Italienisch und Englisch. Weitere Sprachen nach Absprache.'
  };
  const presets=[...document.querySelectorAll('input[name="price"]')];
  const languages=[...document.querySelectorAll('input[name="languages"]')];
  const price=el('custom'),check=el('confirm'),publish=el('publish');
  const label=cents=>cents===0?'0 € · kostenlos':(cents/100)+' € einmalig';
  let editable=false,busy=false,reviewed='';
  function selection(){
    const value=price.value!==''?price.value:presets.find(x=>x.checked)?.value;
    const valid=typeof value==='string' && /^\d{1,3}$/.test(value) && Number(value)<=489;
    const languagesValue=languages.find(x=>x.checked)?.value;
    return {amountCents:valid?Number(value)*100:null,languages:languagesValue};
  }
  function review(changed=true){
    if(changed){check.checked=false;reviewed=''}
    const {amountCents,languages:lang}=selection();
    const complete=editable&&!busy&&amountCents!==null&&Object.hasOwn(options,lang);
    const invalid=price.value!==''&&amountCents===null;
    el('range').hidden=!invalid;
    price.setAttribute('aria-invalid',String(invalid));
    el('price').textContent=amountCents===null?'Preis noch offen':label(amountCents);
    el('scope').textContent=options[lang]||'Wähle die Sprachen für die Website.';
    el('confirmText').textContent=amountCents===0
      ?'Ich biete die gewählte Leistung bewusst kostenlos an und gebe die Offerte frei.'
      :'Ich habe Preis und Leistung geprüft und gebe die Offerte frei.';
    check.disabled=!complete;
    publish.disabled=!complete||!check.checked||reviewed!==JSON.stringify(selection());
    publish.textContent=amountCents===null?'Offerte freigeben':amountCents===0?'Kostenlos freigeben':'Für '+(amountCents/100)+' € freigeben';
  }
  function clear(){
    price.value='';
    [...presets,...languages].forEach(input=>input.checked=false);
    review();
  }
  presets.forEach(input=>input.onchange=()=>{if(input.checked)price.value='';review()});
  languages.forEach(input=>input.onchange=()=>review());
  price.oninput=()=>{presets.forEach(x=>x.checked=false);review()};
  check.onchange=()=>{reviewed=check.checked?JSON.stringify(selection()):'';review(false)};
  async function request(payload){
    const headers={Authorization:'Bearer '+token,'X-NI-View':'owner'};
    if(payload)headers['Content-Type']='application/json';
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),15000);
    try{
      const response=await fetch('/api/newindia-ordine',{
        method:payload?'POST':'GET',headers,body:payload?JSON.stringify(payload):undefined,
        mode:'same-origin',referrerPolicy:'same-origin',cache:'no-store',credentials:'omit',
        redirect:'error',signal:controller.signal
      });
      if([401,403].includes(response.status))throw new Error('key');
      if(!response.ok)throw new Error('status');
      if(!payload)return await response.json();
    }finally{clearTimeout(timer)}
  }
  const validAmount=o=>o && typeof o.version==='string' && o.version && o.currency==='EUR' &&
    Number.isSafeInteger(o.amountCents)&&o.amountCents>=0&&o.amountCents%100===0;
  function show(body){
    if(body?.ok!==true)throw new Error();
    const {offer,order}=body;
    if(order===null && offer===null){
      el('state').textContent='Entwurf · Noch kein Preis freigegeben';
      editable=true;
      el('draft').hidden=false;
      return;
    }
    const o=order||offer;
    if(!validAmount(o))throw new Error();
    if(order!==null){
      if(!order?.reference||!order.email||!order.name||!order.terms||!order.acceptance)throw new Error();
      el('ref').textContent=order.reference;
      el('stamp').textContent=stamp(order.createdAt);
      el('contact').textContent=order.name;
      el('email').textContent=order.email;
      el('terms').textContent=order.terms;
      el('consent').textContent=order.acceptance;
      el('data').hidden=false;
      el('state').textContent='Auftrag eingegangen';
      el('next').textContent='Prüfe vor Arbeitsbeginn mit dem Restaurant, wer den Auftrag erteilt hat und wer es vertreten darf.';
    }else{
      if(!Object.hasOwn(options,offer.languages)||offer.amountCents>48900)throw new Error();
      el('state').textContent='Offerte freigegeben · Noch kein Auftrag';
      el('next').textContent='Die Offerte ist über den bisherigen Kundenlink verfügbar. Die Freigabe verschickt keine Nachricht.';
    }
    el('version').textContent='Offerte '+o.version;
    el('finalPrice').textContent=label(o.amountCents);
    const language=o.languages||(offer?.version===o.version?offer.languages:null);
    el('finalScope').textContent=options[language]||'Die Leistungen stehen in der angenommenen Offerte.';
    el('active').hidden=false;
  }
  async function refresh(payload=null){
    if(busy)return;
    busy=true;editable=false;
    el('draft').hidden=el('active').hidden=el('data').hidden=el('notice').hidden=true;
    el('refresh').disabled=true;
    el('last').textContent='';
    el('state').textContent=payload?'Freigabe wird geprüft …':'Eingang wird geprüft …';
    if(payload)el('state').scrollIntoView({block:'center'});
    clear();
    try{
      if(!/^[A-Za-z0-9_-]{32}$/.test(token))throw new Error('key');
      // Never retry a write. Read the stored state even if the response was lost.
      if(payload)try{await request(payload)}catch{}
      const body=await request();
      show(body);
      if(payload&&!body.order&&(!body.offer||body.offer.amountCents!==payload.amountCents||body.offer.languages!==payload.languages)){
        el('notice').textContent=body.offer?'Eine andere Offerte ist bereits aktiv. Prüfe die angezeigten Angaben.':'Die Freigabe wurde nicht bestätigt. Aktualisiere den Eingang, bevor du es erneut versuchst.';
        el('notice').hidden=false;
      }
      el('last').textContent='Geprüft am '+stamp(Date.now())+' · Schweizer Zeit';
    }catch(error){
      el('state').textContent=error.message==='key'?'Bitte den vollständigen privaten Link öffnen.':payload?'Freigabe noch unklar. Bitte aktualisiere den Eingang.':'Abruf fehlgeschlagen. Bitte erneut versuchen.';
    }finally{
      busy=false;el('refresh').disabled=false;
      if(editable)review();
    }
  }
  publish.onclick=()=>{
    if(!editable||busy||publish.disabled||check.disabled||!check.checked)return;
    const chosen=selection();
    if(reviewed!==JSON.stringify(chosen)||chosen.amountCents===null||!Object.hasOwn(options,chosen.languages))return review();
    refresh({publish:true,...chosen});
  };
  el('refresh').onclick=()=>refresh();
  el('print').onclick=()=>window.print();
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
  const link=location.href;
  window.addEventListener('beforeprint',()=>history.replaceState(null,'',location.pathname));
  window.addEventListener('afterprint',()=>history.replaceState(null,'',link));
  refresh();
})();
