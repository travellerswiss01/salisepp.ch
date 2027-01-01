'use strict';
(() => {
  const select = id=>document.getElementById(id);
  const dialog=select('order'), form=select('commission'), status=select('status'), problem=select('problem');
  const launch=[...document.querySelectorAll('[data-start]')];
  const send=select('send'), label=send.textContent;
  const token=location.hash.slice(1);
  let busy=false, complete=false, ready=false, requestId;
  document.querySelectorAll('[data-print]').forEach(button=>button.onclick=()=>window.print());
  function allow(value){
    ready=value;
    launch.forEach(button=>{button.disabled=!value});
  }
  async function api(data){
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),15000);
    try {
      const headers={Authorization:'Bearer '+token,'X-NI-View':'client'};
      headers['Content-Type']='application/json';
      const response=await fetch('/api/newindia-ordine',{
        method:'POST',headers,body:JSON.stringify(data || {check:'NI-490-1'}),
        mode:'same-origin',referrerPolicy:'same-origin',
        credentials:'omit',cache:'no-store',redirect:'error',signal:controller.signal
      });
      if(!response.ok) throw new Error(String(response.status));
      const body=await response.json();
      if(body.ok!==true || !('order' in body)) throw new Error('unavailable');
      if(body.order && (body.order.amountCents!==49000 || body.order.currency!=='EUR' ||
        body.order.version!=='NI-490-1' || !body.order.reference || !body.order.createdAt)) throw new Error('invalid');
      if(data && !body.order) throw new Error('missing');
      return body.order;
    }finally{clearTimeout(timeout)}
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
  function noInvite(){
    status.textContent='Per confermare, aprite il link completo ricevuto da Sepp. Se serve, scrivete a sepp@salisepp.ch.';
  }
  async function check(){
    allow(false);
    if(!/^[A-Za-z0-9_-]{32}$/.test(token)) return noInvite();
    status.textContent='Verifica del preventivo…';
    try{
      const order=await api();
      if(order) return showReceipt(order,false);
      status.textContent='';
      allow(true);
    }catch(error){
      if(['401','403'].includes(error.message))return noInvite();
      status.textContent='Il servizio non è disponibile al momento.';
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
      accepted:fields.accepted.checked,companyWebsite:fields.companyWebsite.value,version:'NI-490-1'};
    for(const field of form.elements) field.disabled=true;
    send.textContent='Registrazione in corso…';
    try{
      requestId ||= crypto.randomUUID();
      const order=await api({...payload,requestId});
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
      send.textContent=label;
    }
  });
  check();
  // The URL in printed headers must not carry a private access link.
  const link=location.href;
  window.addEventListener('beforeprint',()=>history.replaceState(null,'',location.pathname));
  window.addEventListener('afterprint',()=>history.replaceState(null,'',link));
})();
