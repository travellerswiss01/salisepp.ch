'use strict';
(()=>{
  const el=id=>document.getElementById(id);
  const all=sel=>[...document.querySelectorAll(sel)];
  const format=new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'});
  const euros=cents=>format.format(cents/100);
  const integer=x=>x.toLocaleString('it-IT');
  const animated=()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const press=(sel,active)=>all(sel).forEach(b=>b.setAttribute('aria-pressed',String(b===active)));
  // Leave the invitation fragment intact when navigating the proposal.
  all('[data-jump]').forEach(b=>b.onclick=()=>{
    const section=el(b.dataset.jump);
    section.focus({preventScroll:true});
    section.scrollIntoView({behavior:animated()?'smooth':'instant',block:'start'});
  });
  const flip=el('flip'),hint=el('flip-caption');
  hint.onclick=flip.onclick=()=>{
    const back=flip.getAttribute('aria-pressed')!=='true';
    flip.setAttribute('aria-pressed',String(back));
    flip.setAttribute('aria-label',back?'Mostra il fronte del biglietto':'Gira il biglietto e mostra il codice QR del menù');
    hint.firstChild.textContent=back?'Torna al fronte ':'Gira il biglietto ';
    const caption=el('caption');
    if(back){
      const a=document.createElement('a');
      a.href='/newindia#menu'; a.target='_blank'; a.rel='noopener noreferrer';
      a.textContent='Apri il menù sul telefono ↗';
      caption.replaceChildren(a);
    }else caption.textContent='Il mio tavolo al New India · Pisa';
  };
  if('IntersectionObserver' in window){
    const fixed=document.querySelector('.sticky');
    new IntersectionObserver(items=>{fixed.hidden=items[0].isIntersecting},{threshold:0.32}).observe(el('end'));
  }
  const lines=all('.dish'),copy=all('[data-it]');
  copy.forEach(n=>n.dataset.en=n.textContent);
  const initial=lines.map(r=>Number(r.dataset.qty));
  let sum=0;
  function language(b){
    press('[data-lang]',b);
    const lang=b.dataset.lang;
    el('dishes').lang=lang;
    copy.forEach(n=>n.textContent=n.dataset[lang]);
    el('openmenu').href=lang==='it'?'/newindia#menu':'/newindia?lang='+lang+'#menu';
    el('client').textContent=({it:'Italiano',en:'Inglese',ne:'Nepalese'})[lang];
  }
  all('[data-lang]').forEach(b=>b.onclick=()=>language(b));
  function draw(){
    const table=el('where').value==='table',time=el('pickup').value;
    el('timebox').hidden=table;
    el('source').textContent=table?'Sul telefono del cliente':'Esempio di e-mail';
    el('receipt-title').textContent=table?'Al tavolo':'Asporto alle '+time;
    const basket=el('basket');
    basket.replaceChildren();
    sum=0;
    for(const row of lines){
      const qty=Number(row.dataset.qty);
      row.querySelector('output').textContent=qty;
      row.querySelector('[data-delta="-1"]').disabled=qty<=0;
      row.querySelector('[data-delta="1"]').disabled=qty>=12;
      if(!qty) continue;
      const price=qty * Number(row.dataset.amount);
      const entry=document.createElement('div'), label=document.createElement('span'),total=document.createElement('b');
      label.textContent=qty+' × '+row.querySelector('b').textContent;
      total.textContent=euros(price);
      entry.append(label,total);basket.append(entry);
      sum+=price;
    }
    el('greeting').textContent=!sum?'Scegliete un piatto per cominciare.':table?'Vorremmo ordinare questi piatti, grazie!':'Buonasera, vorrei ordinare da asporto.';
    el('sum').textContent=euros(sum);
    el('question').textContent=!sum?'':table?'Potete confermarci disponibilità e prezzo?':'Posso passare alle '+time+'? Mi confermate il prezzo e l’orario? Grazie!';
    el('mode-note').textContent=table?'Il cliente mostra la scelta al personale. Non parte nessun messaggio.':'Il cliente invia la richiesta dalla sua e-mail. Siete voi a confermare il ritiro.';
    el('use-total').disabled=sum<=0;
    el('use-total').textContent='Usa il totale della prova · '+euros(sum);
  }
  for(const row of lines){
    for(const b of row.querySelectorAll('[data-delta]')){
      b.onclick=()=>{
        row.dataset.qty=String(Math.max(0,Math.min(12,Number(row.dataset.qty)+Number(b.dataset.delta))));
        draw();
      };
    }
  }
  el('where').onchange=el('pickup').onchange=draw;
  function reset(){
    lines.forEach((row,i)=>row.dataset.qty=String(initial[i]));
    el('where').value='pickup';el('pickup').value='19:30';
    language(document.querySelector('[data-lang="en"]'));draw();
  }
  el('reset-menu').onclick=reset;
  reset();
  function calculate(){
    const fee=Number(el('conto').dataset.cents);
    if(!Number.isSafeInteger(fee) || fee<=0) return;
    const ticket=el('ticket'), cost=el('cost'),perWeek=Number(el('volume').value);
    const valid=[ticket,cost].every(input=>input.value!=='' && input.validity.valid && Number.isFinite(input.valueAsNumber));
    const margin=Math.round(ticket.valueAsNumber*100)-Math.round(cost.valueAsNumber*100);
    el('perweek').textContent=perWeek;
    el('margin').textContent=valid?euros(margin):'—';
    el('perWeekMargin').textContent=valid?euros(perWeek*margin):'—';
    if(!valid || margin<=0){
      el('quantity').textContent=valid?'Il margine non è positivo.':'Controllate entrambi gli importi.';
      el('weeks').textContent='—';
      el('explain').textContent=valid?'Con questi costi, gli ordini aggiuntivi non coprono il costo del sito.':'Inserite valori da 0 a 10.000 € con al massimo due decimali.';
    }else{
      const orders=Math.ceil(fee/margin),weeks=Math.ceil(orders/perWeek);
      el('quantity').textContent=orders===1?'Basta 1 ordine aggiuntivo':'Con '+integer(orders)+' ordini aggiuntivi';
      el('weeks').textContent=integer(weeks)+(weeks===1?' settimana':' settimane');
      el('explain').textContent='Stima per coprire il sito, prima dei costi fissi. Le vendite non sono garantite.';
    }
  }
  ['ticket','cost','volume'].forEach(id=>el(id).oninput=calculate);
  el('use-total').onclick=()=>{if(sum>0){el('ticket').value=(sum/100).toFixed(2);calculate();}};
  el('conto').addEventListener('pricechange',calculate);
  calculate();
  const texts={
    momo:['dove mangiare i momo a Pisa','Momo nepalesi a Pisa · New India','Ravioli nepalesi al vapore con ripieno di verdure o pollo. Scopri il menù del New India in via Antonio Ceci 56, Pisa.','Dove posso provare i momo nepalesi a Pisa?','Al New India, in via Antonio Ceci 56, trovi sia i Veg Momo con verdure sia i Chicken Momo con pollo speziato. Puoi controllare i prezzi nel menù prima di andare.','New India · Menù','/newindia#menu'],
    tourist:['Indian restaurant in Pisa with English menu','New India Pisa · Indian & Nepali food','Explore the menu in English. Find the restaurant at Via Antonio Ceci 56 and book a table on TheFork.','Where can we try Indian and Nepali dishes in Pisa? We need a menu in English.','New India serves both. You could start with steamed momos and share a tandoori dish. You can read the menu in English before you go.','New India · English menu','/newindia?lang=en#menu'],
    takeout:['pollo tandoori da asporto Pisa','New India · Menù da asporto a Pisa','Scegli i piatti, indica a che ora vuoi passare e chiedi conferma al ristorante in via Antonio Ceci 56.','Posso ordinare pollo tandoori da ritirare a Pisa?','Puoi consultare il menù del New India, preparare una richiesta d’asporto e inviarla via e-mail. Aspetta la conferma del ristorante prima di passare.','New India · Asporto','/newindia#menu']
  };
  all('[data-example]').forEach(b=>b.onclick=()=>{
    press('[data-example]',b);
    const v=texts[b.dataset.example];
    ['query','hit','snippet','ask','reply'].forEach((id,i)=>{el(id).textContent=v[i];el(id).lang=b.dataset.example==='tourist'?'en':'it'});
    el('site-link').querySelector('span').textContent=v[5];
    el('hit').href=el('site-link').href=v[6];
  });
  const photos=all('[data-photo]');
  const moments=[
    ['L’antipasto e le tre salse','È la foto che manderei a un amico per dirgli cosa ho mangiato. Subito sotto, gli farei trovare il menù.','Apri il menù','/newindia#menu'],
    ['Le salse sul tagliere','Un ospite che non parla italiano può passare al menù in inglese e leggere le descrizioni dei piatti.','Leggi in inglese','/newindia?lang=en#menu'],
    ['Il tavolo con l’orchidea','Il cliente sceglie i piatti e vi mostra il riepilogo sul telefono. Potete chiarire insieme gli ultimi dettagli.','Scegli i piatti','/newindia#menu'],
    ['Gli archi blu del New India','Prima di prenotare, chi non è ancora stato da voi può vedere la sala e scoprire come raggiungervi a Pisa.','Guarda il ristorante','/newindia#sala']
  ];
  let photo=0;
  function showPhoto(n){
    photo=(n+photos.length)%photos.length;
    const [title,desc,action,path]=moments[photo],btn=photos[photo];
    press('[data-photo]',btn);el('scene-photo').src=btn.querySelector('img').src;
    el('scene-photo').alt=title;el('scene-heading').textContent=title;el('scene-text').textContent=desc;
    el('scene-action').textContent=action+' ↗';el('scene-action').href=path;
    el('photo-n').textContent='0'+(photo+1)+' / 04';
  }
  photos.forEach((b,n)=>b.onclick=()=>showPhoto(n));
  el('back-pic').onclick=()=>showPhoto(photo-1);el('next-pic').onclick=()=>showPhoto(photo+1);
})();
