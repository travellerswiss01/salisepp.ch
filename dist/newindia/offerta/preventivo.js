'use strict';
(() => {
  const select = id=>document.getElementById(id);
  const dialog=select('order'), form=select('commission'), status=select('status'), problem=select('problem');
  const launch=[...document.querySelectorAll('[data-start]')];
  const send=select('send');
  const scope={
    'it-en':'Sito e menù in italiano e inglese. Altre lingue da concordare separatamente.',
    ne:'Sito in italiano e inglese. Menù anche in nepalese senza costi aggiuntivi.',
    tharu:'Sito in italiano e inglese. Menù in nepalese e saluto in tharu scelto insieme, entrambi senza costi aggiuntivi.',
    both:'Sito in italiano, inglese, nepalese e tharu senza costi aggiuntivi. Per i testi in tharu collaboriamo con il New India.'
  };
  let label,active;
  const token=location.hash.slice(1);
  let busy=false, complete=false, ready=false, requestId;
  document.querySelectorAll('[data-print]').forEach(button=>button.onclick=()=>window.print());
  function allow(value){
    ready=value;send.disabled=!value;
    launch.forEach(button=>{button.disabled=!value});
  }
  async function api(data){
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),15000);
    try {
      const headers={Authorization:'Bearer '+token,'X-NI-View':'client'};
      if(data) headers['Content-Type']='application/json';
      const response=await fetch('/api/newindia-ordine',{
        method:data?'POST':'GET',headers,body:data?JSON.stringify(data):undefined,
        mode:'same-origin',referrerPolicy:'same-origin',
        credentials:'omit',cache:'no-store',redirect:'error',signal:controller.signal
      });
      if(!response.ok) throw new Error(String(response.status));
      const body=await response.json();
      const {order,offer}=body;
      if(body.ok!==true || order===undefined || offer===undefined) throw new Error('unavailable');
      if(offer){
        const {amountCents,currency,version,languages}=offer;
        const legacy=order && version==='NI-490-1' && amountCents===49000 && languages==='it-en';
        if(!Object.hasOwn(scope,languages) || currency!=='EUR'||!Number.isInteger(amountCents) ||
          amountCents%100!==0 || amountCents<0 ||
          (!legacy && (amountCents>48900 || version!=='NI-2-'+amountCents/100+'-'+languages)))
          throw new Error('invalid price');
      }
      if(order && (!offer || order.amountCents!==offer.amountCents || order.currency!=='EUR' ||
        order.version!==offer.version || !order.reference || !Number.isFinite(Date.parse(order.createdAt)))) throw new Error('invalid');
      if(data && (!order || order.version!==active?.version))throw new Error('missing');
      return body;
    }finally{clearTimeout(timeout)}
  }
  function displayOffer(offer){
    const {amountCents,languages,version}=offer;
    const price=amountCents/100+' €',paid=amountCents>0;
    const number='Preventivo '+version;
    const set=(id,txt)=>{select(id).textContent=txt};
    set('doctype','Preventivo');
    set('price-note',paid?'Una tantum, senza canone SALISEPP':'Un regalo per voi, senza canone SALISEPP');
    set('mini-price',paid?'Una tantum · Nessun canone SALISEPP':'In regalo · Nessun canone SALISEPP');
    set('identifier',number);
    set('modal-version',number);
    set('scope-languages',scope[languages]);
    set('modal-languages',scope[languages]);
    if(languages!=='it-en')set('extras',scope[languages]+' Per altre lingue concordiamo prima gli eventuali costi.');
    set('invoice',paid?'Pagamento su fattura.':'Realizzazione gratuita.');
    set('total-price',paid?price+' una tantum, su fattura.':'La realizzazione è un regalo (0 €).');
    set('receipt-price',paid?price+' su fattura':'0 € · In regalo');
    set('consent-text','Confermo di poter rappresentare New India. Accetto il preventivo '+version+
      (paid?' e mi impegno a pagare '+price+'.':' a titolo gratuito (0 €).'));
    label=paid?'Conferma l’ordine con obbligo di pagamento · '+price:'Conferma l’incarico gratuito · 0 €';
    send.textContent=label;
    document.querySelectorAll('[data-price]').forEach(n=>n.textContent=price);
    document.querySelectorAll('[data-live]').forEach(n=>n.hidden=false);
    document.querySelectorAll('[data-draft]').forEach(n=>n.hidden=true);
    select('payment').hidden=!paid;
    const estimate=select('conto');
    estimate.hidden=!paid;
    if(paid){
      estimate.dataset.cents=String(amountCents);
      estimate.dispatchEvent(new Event('pricechange'));
    }
    active=offer;
    document.querySelector('.sticky').dataset.inactive='false';
  }
  function showReceipt(order,focus){
    const date=new Intl.DateTimeFormat('it-IT',{dateStyle:'long',timeStyle:'short',timeZone:'Europe/Rome'}).format(new Date(order.createdAt));
    select('reference').textContent=order.reference;
    select('when').textContent=date;
    select('when').dateTime=order.createdAt;
    complete=true;
    allow(false);
    launch.forEach(b=>b.hidden=true);
    select('receipt').hidden=false;
    const link=document.createElement('a');
    link.textContent='Incarico già ricevuto · Vedi la conferma';
    link.href='#receipt';
    link.onclick=e=>{e.preventDefault();select('receipt').focus()};
    status.replaceChildren(link);
    if(dialog.open) dialog.close();
    form.reset();
    if(focus) select('receipt').focus();
  }
  async function check(){
    allow(false);
    if(!/^[A-Za-z0-9_-]{32}$/.test(token))return;
    status.textContent='';
    try{
      const {order,offer}=await api();
      select('memory').textContent='Sul conto c’erano 22 euro e lei me ne ha fatti pagare 20. Quel piccolo gesto mi ha fatto davvero piacere. ';
      select('language-memory').textContent='Mi ha detto che parla tharu. ';
      if(!offer)return;
      displayOffer(offer);
      if(order)return showReceipt(order,false);
      allow(true);
    }catch(error){
      if(['401','403'].includes(error.message)){
        status.textContent='Per vedere la proposta personale, apra il link completo ricevuto da Sepp.';
        return;
      }
      status.textContent='Non riesco ad aprire la proposta personale in questo momento.';
      const retry=document.createElement('button');
      retry.type='button';retry.textContent='Riprova';retry.onclick=check;
      status.append(retry);
    }
  }
  launch.forEach(button=>button.onclick=()=>{
    if(!ready||complete||busy)return;
    dialog.showModal();
    dialog.scrollTop=0;
  });
  document.querySelectorAll('.cancel').forEach(button=>button.onclick=()=>{if(!busy)dialog.close()});
  dialog.oncancel=e=>{if(busy)e.preventDefault()};
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(busy||complete||!ready||!form.reportValidity())return;
    const fields=form.elements;
    if(fields.name.value.trim().length<2||!fields.email.value.trim().includes('.')){
      problem.hidden=false;problem.textContent='Controllate il nome e l’indirizzo e-mail.';return;
    }
    busy=true;problem.hidden=true;
    const payload={name:fields.name.value.trim(),email:fields.email.value.trim(),
      accepted:fields.accepted.checked,companyWebsite:fields.companyWebsite.value,version:active.version};
    for(const field of form.elements) field.disabled=true;
    send.textContent='Registrazione in corso…';
    try{
      requestId ||= crypto.randomUUID();
      const {order}=await api({...payload,requestId});
      showReceipt(order,true);
    }catch(error){
      if(error.message==='400'||error.message==='413'){
        problem.textContent='Controllate nome e indirizzo e-mail, poi confermate di nuovo.';
      }else if(error.message==='409'){
        problem.textContent='Risulta già un incarico per questo preventivo. Ricaricate la pagina per vedere la conferma.';
      }else{
        problem.textContent='Non è stato possibile verificare l’esito. Riprovate con gli stessi dati o ricaricate la pagina per verificare la conferma. Non verrà creato un secondo incarico.';
      }
      problem.hidden=false;
      problem.scrollIntoView({block:'nearest'});
    }finally{
      busy=false;
      for(const field of form.elements)field.disabled=false;
      send.disabled=!ready;send.textContent=label;
    }
  });
  check();
  // The URL in printed headers must not carry a private access link.
  const link=location.href;
  window.addEventListener('beforeprint',()=>history.replaceState(null,'',location.pathname));
  window.addEventListener('afterprint',()=>history.replaceState(null,'',link));
})();
