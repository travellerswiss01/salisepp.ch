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
  let view,deadline,focus;
  button.querySelector('span').textContent=night;
  back.querySelector('span').textContent=day;
  document.getElementById('hof-night-title').textContent=title;
  target.setAttribute('aria-label',title);
  button.hidden=false;
  function closeView(){
    clearTimeout(deadline);
    view?.destroy();
    view=null;
    target.replaceChildren();
    if(focus?.isConnected)focus.focus({preventScroll:true});
  }
  function fail(){clearTimeout(deadline);status.textContent=error;status.hidden=false;}
  back.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',closeView);
  button.addEventListener('click',()=>{
    if(dialog.open)return;
    focus=button;
    status.hidden=false;
    status.textContent=loading;
    dialog.showModal();
    back.focus({preventScroll:true});
    const mobile=matchMedia('(max-width:620px)').matches;
    const light=mobile||matchMedia('(pointer: coarse)').matches||navigator.connection?.saveData||(navigator.deviceMemory>0&&navigator.deviceMemory<=4);
    const suffix=light?'-mobil':'';
    try {
      view=pannellum.viewer(target,{type:'cubemap',cubeMap:['f','r','b','l','u','d'].map(side=>'nacht/'+side+suffix+'.jpg'),autoLoad:true,showControls:false,showFullscreenCtrl:false,showZoomCtrl:false,yaw:30,pitch:-6,hfov:mobile?69:94,minHfov:35,maxHfov:110,keyboardZoom:true,friction:.16,escapeHTML:true});
      view.on('load',()=>{clearTimeout(deadline);status.hidden=true;});
      view.on('error',fail);
      deadline=setTimeout(fail,20000);

    } catch {fail();}
  });
})();
