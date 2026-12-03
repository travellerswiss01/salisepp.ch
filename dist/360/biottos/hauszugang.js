/* The published payload is ciphertext only. No password or session is stored in the page. */
(() => {
  'use strict';
  const labels={
    de:['Haustür','Privater Rundgang','Gib das Passwort ein, um die Haustür zu öffnen.','Passwort','Öffnen','Schliessen','Das Passwort stimmt nicht.','Zugang momentan nicht verfügbar.','Geöffnet','Tür schliessen'],
    en:['Front door','Private tour','Enter the password to open the front door.','Password','Open','Close','That password is incorrect.','Access is unavailable right now.','Unlocked','Lock the door'],
    fr:['Porte d’entrée','Visite privée','Saisis le mot de passe pour ouvrir la porte.','Mot de passe','Ouvrir','Fermer','Le mot de passe est incorrect.','Accès indisponible pour le moment.','Ouvert','Verrouiller la porte'],
    it:['Porta d’ingresso','Visita privata','Inserisci la password per aprire la porta.','Password','Apri','Chiudi','La password non è corretta.','Accesso non disponibile al momento.','Aperto','Blocca la porta'],
    es:['Puerta principal','Visita privada','Introduce la contraseña para abrir la puerta.','Contraseña','Abrir','Cerrar','La contraseña no es correcta.','El acceso no está disponible ahora.','Abierta','Cerrar con llave'],
    pt:['Porta de entrada','Visita privada','Introduz a palavra-passe para abrir a porta.','Palavra-passe','Abrir','Fechar','A palavra-passe está incorreta.','O acesso não está disponível de momento.','Aberta','Trancar a porta'],
    tr:['Giriş kapısı','Özel tur','Kapıyı açmak için şifreyi gir.','Şifre','Aç','Kapat','Şifre yanlış.','Şu anda erişilemiyor.','Açıldı','Kapıyı kilitle'],
    ar:['الباب الأمامي','جولة خاصة','أدخل كلمة المرور لفتح الباب.','كلمة المرور','فتح','إغلاق','كلمة المرور غير صحيحة.','الوصول غير متاح حالياً.','تم الفتح','إقفال الباب']
  };
  const dlg=document.getElementById('private-door'), form=document.getElementById('private-door-form');
  if(!dlg||!form)return;
  const lang=()=>document.documentElement.lang.split('-')[0], copy=()=>labels[lang()]||labels.de;
  const field=document.getElementById('private-door-password'), title=document.getElementById('private-door-title'), helper=document.getElementById('private-door-help'), error=document.getElementById('private-door-error'), panel=document.getElementById('private-door-panel'), submit=document.getElementById('private-door-submit'), close=document.getElementById('private-door-close'), lock=document.getElementById('private-door-lock'), note=document.getElementById('private-door-note');
  const url=new URL('haus-inhalt-v4.json',document.currentScript.src);
  const svg='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/></svg>';

  const roomView=document.getElementById('private-house-view'), roomStops=document.getElementById('private-house-stops');
  const sceneWords={
    de:['Haus besichtigen','Innenansicht wird geladen …','Diese Ansicht konnte nicht geladen werden.','Vorher','Weiter','Innenrundgang'],
    en:['Explore the house','Loading interior view …','Could not load this view.','Back','Next','Interior tour'],
    fr:['Visiter la maison','Chargement de la vue intérieure …','Cette vue n’a pas pu être chargée.','Précédent','Suivant','Visite intérieure'],
    it:['Visita la casa','Caricamento della vista interna …','Impossibile caricare questa vista.','Indietro','Avanti','Visita interna'],
    es:['Visitar la casa','Cargando la vista interior…','No se pudo cargar esta vista.','Anterior','Siguiente','Visita interior'],
    pt:['Visitar a casa','A carregar a vista interior …','Não foi possível carregar esta vista.','Anterior','Seguinte','Visita interior'],
    tr:['Evi gez','İç görünüm yükleniyor …','Bu görünüm yüklenemedi.','Önceki','Sonraki','İç mekân turu'],
    ar:['تجوّل في المنزل','يجري تحميل المنظر الداخلي…','تعذّر تحميل هذا المنظر.','السابق','التالي','جولة داخل المنزل']
  };
  let mediaViewer, localUrls=[], mediaAbort, mediaTimer, houseIndex=0;
  const sceneCopy=()=>sceneWords[lang()]||sceneWords.de;
  function tearDownImage(){
    mediaAbort?.abort();mediaAbort=null;clearTimeout(mediaTimer);
    mediaViewer?.destroy();mediaViewer=null;
    for(const url of localUrls)URL.revokeObjectURL(url);localUrls=[];
    roomView.replaceChildren();
  }
  function discardHouse(){
    tearDownImage(); roomStops.replaceChildren();roomView.hidden=true;roomStops.hidden=true;dlg.classList.remove('has-rooms');
  }
  function activateHouse(content,aes){
    const scenes=content.scenes?.filter(s=>typeof s.id==='string'&&/^(?:[a-z0-9]{6,24}|[a-f0-9]{16}-boden)$/.test(s.id)&&typeof s.names?.de==='string').slice(0,8)||[];
    if(!scenes.length)return;
    houseIndex=0;title.textContent=sceneCopy()[5];
    roomView.hidden=false;roomStops.hidden=false;roomStops.setAttribute('aria-label',sceneCopy()[5]);dlg.classList.add('has-rooms');
    const choose=(label,i,isScene)=>{
      const btn=document.createElement('button');btn.type='button';btn.textContent=label;
      if(isScene)btn.dataset.idx=String(i);
      btn.addEventListener('click',()=>showScene(isScene?i:houseIndex+i)); roomStops.append(btn);return btn;
    };
    const prev=choose('‹ '+sceneCopy()[3],-1,false);
    for(const [i,s] of scenes.entries())choose(s.names[lang()]||s.names.de,i,true);
    const next=choose(sceneCopy()[4]+' ›',1,false);
    async function showScene(i){
      if(i<0||i>=scenes.length||!dlg.open)return;
      tearDownImage();houseIndex=i;
      prev.disabled=i===0;next.disabled=i===scenes.length-1;
      for(const btn of roomStops.querySelectorAll('[data-idx]'))btn.setAttribute('aria-pressed',String(Number(btn.dataset.idx)===i));
      const stage=document.createElement('div');stage.className='private-room-canvas';
      const feedback=document.createElement('div');feedback.className='private-room-feedback';feedback.setAttribute('role','status');
      feedback.textContent=sceneCopy()[1];roomView.append(stage,feedback);
      const controller=new AbortController();mediaAbort=controller;
      const fail=()=>{if(mediaAbort===controller){clearTimeout(mediaTimer);feedback.hidden=false;feedback.textContent=sceneCopy()[2];}};
      try{
        const s=scenes[i];
        const h=new URL('privat/'+s.id+'.bin',url);
        mediaTimer=setTimeout(()=>{fail();controller.abort();},20000);
        const res=await fetch(h,{signal:controller.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
        if(!res.ok)throw Error();
        const raw=await res.arrayBuffer();
        if(raw.byteLength<30||raw.byteLength>14*1024*1024)throw Error();
        const jpg=await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(0,12),additionalData:bytes('biottos:private-room:'+s.id)},aes,raw.slice(12));
        if(mediaAbort!==controller||controller.signal.aborted||!dlg.open){new Uint8Array(jpg).fill(0);return;}
        const view=new DataView(jpg), order=['f','r','b','l','u','d','poster'];
        if(view.byteLength<28)throw Error();
        let offset=28;
        for(const [k,face] of order.entries()){
          const len=view.getUint32(k*4,false);
          if(len<100||offset+len>view.byteLength||view.getUint16(offset)!==0xffd8)throw Error();
          localUrls.push(URL.createObjectURL(new Blob([new Uint8Array(jpg,offset,len)],{type:'image/jpeg'})));offset+=len;
        }
        new Uint8Array(jpg).fill(0);
        stage.setAttribute('aria-label',s.names[lang()]||s.names.de);
        const showPhoto=()=>{
          if(mediaAbort!==controller||controller.signal.aborted)return;
          clearTimeout(mediaTimer);
          mediaViewer?.destroy();mediaViewer=null;stage.replaceChildren();
          const img=document.createElement('img');img.className='private-room-still';img.alt=s.names[lang()]||s.names.de;img.src=localUrls[6];stage.append(img);stage.dataset.still='1';
          if(lang()==='de'){feedback.className='private-room-feedback private-room-caption';feedback.textContent='Fotoansicht · 360° wird auf diesem Gerät nicht unterstützt.';feedback.hidden=false;}
          else feedback.hidden=true;
        };
        try {
          mediaViewer=pannellum.viewer(stage,{type:'cubemap',cubeMap:localUrls.slice(0,6),autoLoad:true,showControls:false,showFullscreenCtrl:false,showZoomCtrl:false,mouseZoom:true,keyboardZoom:true,yaw:Number(s.yaw)||0,pitch:Number(s.pitch)||0,hfov:matchMedia('(max-width:620px)').matches?70:94,minHfov:43,maxHfov:105,minPitch:-90,maxPitch:90,friction:.17,escapeHTML:true});
          mediaViewer.on('load',()=>{if(mediaAbort===controller){clearTimeout(mediaTimer);feedback.hidden=true;stage.dataset.rendered='1';}});
          mediaViewer.on('error',showPhoto);
        } catch {showPhoto();}
      }catch{if(mediaAbort===controller&&!controller.signal.aborted)fail();}
    }
    showScene(0);
  }

  let activeButton, attempt;
  function reset(){discardHouse();attempt?.abort();attempt=null;field.value=''; note.textContent=''; error.textContent='';field.removeAttribute('aria-invalid');form.hidden=false;panel.hidden=true;submit.disabled=false;submit.removeAttribute('aria-busy');title.textContent=copy()[1];}
  function shut(){dlg.close();}
  close.addEventListener('click',shut);
  lock.addEventListener('click',shut);
  dlg.addEventListener('close',()=>{reset();if(activeButton?.isConnected)activeButton.focus({preventScroll:true});activeButton=null;});
  function start(btn){
    if(dlg.open||document.querySelector('dialog[open]'))return;
    reset();
    const [,heading,hint,label,send,dismiss,,,,lockText]=copy();
    activeButton=btn;title.textContent=heading;helper.textContent=hint;field.labels[0].textContent=label;submit.textContent=send;close.setAttribute('aria-label',dismiss);lock.textContent=lockText;
    dlg.showModal();field.focus();
  }
  const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const bytes=s=>new TextEncoder().encode(s);
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(attempt||!dlg.open)return;
    const key=field.value.replace(/[\s-]+/g,'').toUpperCase();
    if(!key)return;
    const controller=new AbortController();
    attempt=controller;submit.disabled=true;submit.setAttribute('aria-busy','true');error.textContent='';field.removeAttribute('aria-invalid');
    let authenticated=false;
    try {
      const res=await fetch(url,{signal:controller.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
      if(!res.ok)throw Error();
      const data=await res.json();
      if(data.v!==1||data.kdf!==600000)throw Error();
      const secret=await crypto.subtle.importKey('raw',bytes(key),'PBKDF2',false,['deriveKey']);
      const aes=await crypto.subtle.deriveKey({name:'PBKDF2',salt:decode(data.salt),iterations:data.kdf,hash:'SHA-256'},secret,{name:'AES-GCM',length:256},false,['decrypt']);
      let raw;
      try{raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(data.iv),additionalData:bytes('biottos:private-house:v1')},aes,decode(data.payload));}
      catch(e){if(e.name==='OperationError'&&attempt===controller){error.textContent=copy()[6];field.setAttribute('aria-invalid','true');field.select();return;}throw e;}
      if(attempt!==controller||!dlg.open)return;
      const content=JSON.parse(new TextDecoder().decode(raw));new Uint8Array(raw).fill(0);
      if(content.kind!=='private-house' || typeof content.messages?.de!=='string')throw Error();
      field.value='';form.hidden=true;panel.hidden=false;title.textContent=copy()[8];
      note.textContent=content.messages[lang()]||content.messages.de;authenticated=true;activateHouse(content,aes);lock.focus();
    }catch{if(attempt===controller&&!controller.signal.aborted)error.textContent=copy()[7];}
    finally{if(attempt===controller){attempt=null;submit.disabled=false;submit.removeAttribute('aria-busy');if(!authenticated)field.focus();}}
  });
  window.biottosPrivateDoorLabel=()=>copy()[0];
  window.biottosPrivateDoorPin=(el)=>{
    if(typeof crypto==='undefined'||!crypto.subtle||!dlg.showModal)return;
    const btn=document.createElement('button');btn.type='button';btn.className='house-lock-button';
    btn.innerHTML=svg;const label=document.createElement('span');label.textContent=copy()[0];btn.append(label);
    btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-controls','private-door');
    btn.addEventListener('click',()=>start(btn));
    el.append(btn);
  };
  addEventListener('pagehide',()=>{if(dlg.open)shut();});
})();