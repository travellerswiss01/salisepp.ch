(() => {
  'use strict';
  const button=document.getElementById('hof-night-open'), dialog=document.getElementById('hof-night');
  if(!button||!dialog||!window.pannellum||!dialog.showModal)return;
  const strings={
    de:['Nacht','Tag','Biottos Lädeli bei Nacht','Nachtansicht wird geladen …','Nachtansicht gerade nicht verfügbar. Du kannst zur Tagansicht zurück.'],
    en:['Night','Day','Biottos Lädeli after dark','Loading the night view …','Night view unavailable. You can return to the day view.'],
    fr:['Nuit','Jour','Biottos Lädeli de nuit','Chargement de la vue de nuit …','Vue de nuit indisponible. Tu peux revenir à la vue de jour.'],
    it:['Notte','Giorno','Biottos Lädeli di notte','Caricamento della vista notturna …','Vista notturna non disponibile. Puoi tornare alla vista diurna.'],
    es:['Noche','Día','Biottos Lädeli de noche','Cargando la vista nocturna …','Vista nocturna no disponible. Puedes volver a la vista diurna.'],
    ar:['ليلاً','نهاراً','بيوتوس لاديلي ليلاً','جارٍ تحميل المشهد الليلي…','المشهد الليلي غير متاح. يمكنك العودة إلى المشهد النهاري.'],
    pt:['Noite','Dia','Biottos Lädeli à noite','A carregar a vista noturna …','Vista noturna indisponível. Podes voltar à vista diurna.'],
    tr:['Gece','Gündüz','Gece Biottos Lädeli','Gece görünümü yükleniyor …','Gece görünümü kullanılamıyor. Gündüz görünümüne dönebilirsin.']
  };
  const [night,day,title,loading,error]=strings[document.documentElement.lang.split('-')[0]]||strings.de;
  const target=document.getElementById('hof-night-view'), back=document.getElementById('hof-night-back'), status=document.getElementById('hof-night-status');
  const hd=document.getElementById('hof-night-hd');
  let view,deadline,focus,generation=0;
  button.querySelector('span').textContent=night;
  back.querySelector('span').textContent=day;
  document.getElementById('hof-night-title').textContent=title;
  target.setAttribute('aria-label',title);
  button.hidden=false;
  function cleanup(){
    ++generation;
    clearTimeout(deadline);
    view?.destroy();
    view=null;
    target.replaceChildren();
  }
  function closeView(){cleanup();delete dialog.dataset.ready;if(focus?.isConnected)focus.focus({preventScroll:true});}
  function render(high=false, restore){
    cleanup();
    const owned=generation;
    const mobile=matchMedia('(max-width:620px)').matches;
    delete dialog.dataset.ready;
    status.hidden=false;status.textContent=loading;
    hd.hidden=true;hd.setAttribute('aria-pressed',String(high));
    const fail=()=>{
      if(owned!==generation)return;
      clearTimeout(deadline);
      if(high){render(false,restore);return;}
      status.textContent=error;status.hidden=false;
    };
    try {
      const suffix=high?'':'-mobil';
      view=pannellum.viewer(target,{type:'cubemap',cubeMap:['f','r','b','l','u','d'].map(side=>'nacht/'+side+suffix+'.jpg'),autoLoad:true,showControls:false,showFullscreenCtrl:false,showZoomCtrl:false,yaw:restore?.yaw??30,pitch:restore?.pitch??-6,hfov:restore?.hfov??(mobile?69:94),minHfov:35,maxHfov:110,keyboardZoom:true,friction:.16,escapeHTML:true});
      view.on('load',()=>{if(owned!==generation)return;clearTimeout(deadline);dialog.dataset.ready='1';status.hidden=true;hd.hidden=mobile||!!navigator.connection?.saveData;});
      view.on('error',fail);
      deadline=setTimeout(fail,10000);
    }catch{fail();}
  }
  hd.addEventListener('click',()=>{if(view?.isLoaded())render(hd.getAttribute('aria-pressed')!=='true',{yaw:view.getYaw(),pitch:view.getPitch(),hfov:view.getHfov()});});
  back.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',closeView);
  button.addEventListener('click',()=>{
    if(dialog.open)return;
    focus=button;dialog.showModal();
    back.focus({preventScroll:true});render();
  });
})();
