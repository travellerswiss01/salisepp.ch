(() => {
  'use strict';
  const status=document.getElementById('feedback'), rescue=document.getElementById('tour-rescue');
  const original=new URL(location.href), compact=original.searchParams.get('ansicht')==='kompakt';
  const texts={
    de:['Leichte 360°-Ansicht öffnen','Fotos ansehen'],en:['Open the lighter 360° view','View photos'],
    fr:['Ouvrir la visite 360° légère','Voir les photos'],it:['Apri la visita 360° leggera','Vedi le foto'],
    es:['Abrir la vista 360° ligera','Ver las fotos'],ar:['افتح الجولة المبسطة','شاهد الصور'],
    pt:['Abrir a visita 360° leve','Ver fotos'],tr:['Hafif 360° görünümü aç','Fotoğrafları gör']
  };
  const lang=(document.documentElement.lang||'de').split('-')[0];
  const label=(texts[lang]||texts.de)[Number(compact)];
  // The personal demo must keep the actual house entry and PIN route.
  const personalDemo=original.searchParams.get('demo')==='monika';
  function target(){
    if(personalDemo){
      const dest=new URL(location.href);
      dest.searchParams.set('ansicht','kompakt');
      dest.searchParams.delete('qualitaet');
      return dest.href;
    }
    const dest=new URL(compact?'bilder.html':'./',location.href);
    if(!compact){
      dest.search=location.search;dest.searchParams.set('ansicht','kompakt');dest.hash=location.hash;
    }
    return dest.href;
  }
  rescue.href=target();
  rescue.textContent=personalDemo?(lang==='de'?'Stabile 360°-Ansicht laden':'Load stable 360° view'):label;
  let timer, leaving=false, sequence;
  function useFallback(){
    if(personalDemo||leaving||status.dataset.state==='ready')return;
    leaving=true;location.replace(target());
  }
  function update(){
    const state=status.dataset.state;
    if(state===sequence)return;
    sequence=state;
    clearTimeout(timer);
    document.body.dataset.tourState=state;
    rescue.hidden=state==='ready';
    rescue.href=target();
    if(personalDemo)return;
    if(state==='loading')timer=setTimeout(useFallback,compact?7500:5500);
    else if(state==='failed')timer=setTimeout(useFallback,200);
  }
  new MutationObserver(update).observe(status,{attributes:true,attributeFilter:['data-state']});
  update();
  rescue.addEventListener('click',()=>{rescue.href=target()});
})();
