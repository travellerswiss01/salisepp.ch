/* Private access is held only in memory while the tour is open. */
(() => {
  'use strict';
  const invitePage = /^#einladung(?:=|$)/.test(location.hash);
  let inviteToken = '', inviteExpires = 0, inviteTimer;
  if (invitePage) {
    inviteToken = /^#einladung=([a-zA-Z0-9_-]{43})$/.exec(location.hash)?.[1] || '';
    history.replaceState(null, '', location.pathname + location.search);
  }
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
  const url=new URL('haus-inhalt-v5.json',document.currentScript.src);
  const svg='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/></svg>';

  const roomView=document.getElementById('private-house-view'), roomStops=document.getElementById('private-house-stops');
  const showroomEntry = new URL(location.href).searchParams.get('raum') === 'showroom';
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
  const propertyWords={
    de:['Seitentür','Was Interessenten vorab wissen wollen','Das kannst du in dieser Demo bereits erkunden:','Wie Wohnstube und Küche wirken','Wie die Räume vom Boden bis zur Decke aussehen','Wie der Showroom mit dem Flaschentisch eingerichtet ist','Rundgang für mein Objekt anfragen'],
    en:['Side door','What buyers want to know before a viewing','Explore these details in this demo:','The feel of the living room and kitchen','What the rooms look like from floor to ceiling','How the showroom and its bottle display are laid out','Request a tour for my property'],
    fr:['Porte latérale','À découvrir avant une visite','Cette démo permet déjà de voir :','L’ambiance du salon et de la cuisine','Les pièces du sol au plafond','Le showroom et sa table de bouteilles','Demander une visite virtuelle pour mon bien'],
    it:['Porta laterale','Prima della visita','Questa demo permette già di vedere:','L’atmosfera del soggiorno e della cucina','Le stanze dal pavimento al soffitto','Lo showroom con il tavolo delle bottiglie','Richiedi un tour per il mio immobile'],
    es:['Puerta lateral','Qué puedes ver antes de una visita','En esta demostración puedes ver:','El ambiente del salón y la cocina','Las habitaciones del suelo al techo','La sala de exposición y la mesa de botellas','Solicitar un recorrido para mi propiedad'],
    pt:['Porta lateral','O que pode ver antes de uma visita','Nesta demonstração pode ver:','O ambiente da sala e da cozinha','Os espaços do chão ao teto','O showroom e a mesa de garrafas','Pedir uma visita virtual para o meu imóvel'],
    tr:['Yan kapı','Ziyaretten önce neler görülebilir?','Bu demoda görebileceklerin:','Oturma odası ve mutfağın atmosferi','Odaların zeminden tavana görünümü','Showroom ve şişe sergisi','Mülküm için sanal tur iste'],
    ar:['الباب الجانبي','ما يمكنك رؤيته قبل الزيارة','يمكنك استكشاف ما يلي في هذه الجولة:','أجواء غرفة المعيشة والمطبخ','الغرف من الأرض إلى السقف','صالة العرض وطاولة الزجاجات','اطلب جولة افتراضية لعقارك']
  };
  const property=()=>propertyWords[lang()]||propertyWords.de;
  const brief=document.getElementById('private-property-brief'), request=document.getElementById('private-tour-request');
  function setPropertyVisible(visible){
    if(!brief||!request)return;
    brief.hidden=request.hidden=!visible;
    if(!visible){
      brief.open=false;
      document.getElementById('private-property-points').replaceChildren();
      return;
    }
    const [,heading,intro,...rest]=property();
    document.getElementById('private-property-title').textContent=heading;
    document.getElementById('private-property-intro').textContent=intro;
    document.getElementById('private-property-points').replaceChildren(...rest.slice(0,3).map(text=>{
      const li=document.createElement('li');li.textContent=text;return li;
    }));
    request.textContent=rest[3];
  }
  let mediaViewer, localUrls=[], mediaAbort, mediaTimer, houseIndex=0;
  const sceneCopy=()=>sceneWords[lang()]||sceneWords.de;
  const inviteUnavailable = {
    de: 'Diese Einladung ist nicht mehr verfügbar. Bitte wenden Sie sich an die Person, die Ihnen den Link geschickt hat.',
    en: 'This invitation is unavailable. Please contact the person who sent you the link.',
    fr: 'Cette invitation est indisponible. Veuillez contacter la personne qui vous a envoyé le lien.',
    it: 'Questo invito non è disponibile. Contatta la persona che ti ha inviato il link.',
    es: 'Esta invitación no está disponible. Contacta con la persona que te envió el enlace.',
    pt: 'Este convite não está disponível. Contacte a pessoa que lhe enviou o link.',
    tr: 'Bu davet kullanılamıyor. Lütfen bağlantıyı gönderen kişiyle iletişime geçin.',
    ar: 'هذه الدعوة غير متاحة. يُرجى التواصل مع الشخص الذي أرسل لك الرابط.'
  };
  function clearInvitation() {
    inviteToken = '';
    inviteExpires = 0;
    clearTimeout(inviteTimer);
  }
  function endInvitation() {
    clearInvitation();
    attempt?.abort();
    attempt = null;
    discardHouse();
    form.hidden = true;
    panel.hidden = false;
    title.textContent = copy()[1];
    note.textContent = inviteUnavailable[lang()] || inviteUnavailable.de;
    lock.textContent = copy()[5];
    if (dlg.open) lock.focus();
  }
  function checkInviteExpiry() {
    clearTimeout(inviteTimer);
    if (!inviteExpires) return;
    const remaining = inviteExpires - Date.now();
    if (remaining <= 0) endInvitation();
    else inviteTimer = setTimeout(checkInviteExpiry, Math.min(remaining, 2147483647));
  }
  async function inviteRequest(payload, signal) {
    if (!inviteToken || (inviteExpires && Date.now() >= inviteExpires)) {
      endInvitation();
      throw Error();
    }
    const res = await fetch('/api/haus-einladung', {
      method: 'POST', mode: 'same-origin', redirect: 'error', credentials: 'omit',
      cache: 'no-store', referrerPolicy: 'no-referrer', signal,
      headers: { 'X-Salisepp-Haus': 'Bearer ' + inviteToken, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (signal.aborted || !dlg.open) throw Error();
    const expires = Number(res.headers.get('X-Invite-Expires'));
    if (!res.ok || !Number.isSafeInteger(expires) || expires <= Date.now()) {
      endInvitation();
      throw Error();
    }
    inviteExpires = inviteExpires ? Math.min(expires, inviteExpires) : expires;
    checkInviteExpiry();
    return res;
  }
  async function loadSealedRoom(id, aes, signal) {
    const h = new URL('privat/' + id + '.bin', url);
    const res = await fetch(h, {signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer'});
    if (!res.ok) throw Error();
    const raw = await res.arrayBuffer();
    if (raw.byteLength < 30 || raw.byteLength > 14 * 1024 * 1024) throw Error();
    return crypto.subtle.decrypt({name: 'AES-GCM', iv: raw.slice(0,12), additionalData: bytes('biottos:private-room:' + id)}, aes, raw.slice(12));
  }
  async function loadInvitedRoom(id, signal) {
    const res = await inviteRequest({scene: id}, signal);
    return res.arrayBuffer();
  }
  function tearDownImage(){
    mediaAbort?.abort();mediaAbort=null;clearTimeout(mediaTimer);
    mediaViewer?.destroy();mediaViewer=null;
    for(const url of localUrls)URL.revokeObjectURL(url);localUrls=[];
    roomView.replaceChildren();
  }
  function discardHouse(){
    tearDownImage(); setPropertyVisible(false); roomStops.replaceChildren();roomView.hidden=true;roomStops.hidden=true;dlg.classList.remove('has-rooms');
  }
  // The tablet demo draws fewer screen pixels during a gesture; the source faces
  // are not resized. Restore native detail once motion and inertia have settled.
  function installDemoDetail(stage, viewer, signal) {
    const activePointers = new Set();
    let idle = 0, lastView = '', detailed = false;
    const listen = {passive:true,capture:true,signal};
    function selectDetail(high) {
      if (high === detailed || signal.aborted || !stage.isConnected ||
          !stage.querySelector('canvas')) return;
      detailed = high;
      stage.toggleAttribute('data-tour-mobile-render', !high);
      stage.dataset.demoDetail = high ? 'still' : 'motion';
      const dpr = window.devicePixelRatio || 1;
      const area = stage.clientWidth * stage.clientHeight;
      if (area * dpr * dpr > 1000000 || dpr > 1.5) viewer.resize();
    }
    function settle() {
      clearTimeout(idle);
      if (activePointers.size || signal.aborted) return;
      idle = setTimeout(() => {
        const dpr = window.devicePixelRatio || 1;
        if (!document.hidden && stage.clientWidth * stage.clientHeight * dpr * dpr <= 3200000) selectDetail(true);
      }, 180);
    }
    function motion() { clearTimeout(idle); selectDetail(false); }
    stage.addEventListener('pointerdown', e => { activePointers.add(e.pointerId); motion(); }, listen);
    const release = e => { if (activePointers.delete(e.pointerId)) settle(); };
    window.addEventListener('pointerup', release, listen);
    window.addEventListener('pointercancel', release, listen);
    window.addEventListener('blur', () => { activePointers.clear(); settle(); }, {signal});
    window.addEventListener('resize', () => { motion(); settle(); }, listen);
    document.addEventListener('visibilitychange', () => {
      activePointers.clear(); if (document.hidden) clearTimeout(idle); else settle();
    }, {signal});
    stage.addEventListener('wheel', () => { motion(); settle(); }, listen);
    stage.addEventListener('keydown', e => {
      if (/^(Arrow(Left|Right|Up|Down)|[+=-])$/.test(e.key)) { motion(); settle(); }
    }, {capture:true,signal});
    viewer.on('viewrender', () => {
      const current = [viewer.getYaw(), viewer.getPitch(), viewer.getHfov()].map(x=>x.toFixed(3)).join('|');
      if (current !== lastView) { lastView = current; if (!detailed) settle(); }
    });
    viewer.on('animatefinished', settle);
    signal.addEventListener('abort', () => clearTimeout(idle), {once:true});
    stage.dataset.demoDetail = 'motion';
    settle();
  }
  function activateHouse(content,loadRoom){
    const poster = window.biottosShowroomPoster;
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
      // Use the existing mobile pixel budget for this guest demo, also on large touch tablets.
      // Panorama sources, room access, and camera controls stay unchanged.
      if (new URLSearchParams(location.search).get('demo') === 'monika') {
        stage.setAttribute('data-tour-mobile-render', '');
      }
      const feedback=document.createElement('div');feedback.className='private-room-feedback';feedback.setAttribute('role','status');
      feedback.textContent=sceneCopy()[1];roomView.append(stage,feedback);
      const controller=new AbortController();mediaAbort=controller;
      const fail=()=>{if(mediaAbort===controller){clearTimeout(mediaTimer);feedback.hidden=false;feedback.textContent=sceneCopy()[2];}};
      try{
        const s=scenes[i];
        const isShowroom = !!poster && s.id === poster.scene;
        mediaTimer=setTimeout(()=>{fail();controller.abort();},20000);
        const jpg=await loadRoom(s.id,controller.signal);
        if (invitePage) checkInviteExpiry();
        if(mediaAbort!==controller||controller.signal.aborted||!dlg.open){new Uint8Array(jpg).fill(0);return;}
        const view=new DataView(jpg), order=['f','r','b','l','u','d','poster'];
        if(view.byteLength<28||view.byteLength>14*1024*1024)throw Error();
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
          const img=document.createElement('img');img.className='private-room-still';img.alt=s.names[lang()]||s.names.de;img.src=localUrls[isShowroom ? 1 : 6];stage.append(img);stage.dataset.still='1';
          if (isShowroom) poster.mount(stage, null, controller.signal);
          if(lang()==='de'){feedback.className='private-room-feedback private-room-caption';feedback.textContent='Fotoansicht · 360° wird auf diesem Gerät nicht unterstützt.';feedback.hidden=false;}
          else feedback.hidden=true;
        };
        try {
          const mobile = matchMedia('(max-width:620px)').matches;
          const view = isShowroom
            ? {yaw:42, pitch:20, hfov:mobile ? 64 : 78}
            : {yaw:Number(s.yaw)||0, pitch:Number(s.pitch)||0, hfov:mobile ? 70 : 94};
          mediaViewer=pannellum.viewer(stage,{type:'cubemap',cubeMap:localUrls.slice(0,6),autoLoad:true,showControls:false,showFullscreenCtrl:false,showZoomCtrl:false,mouseZoom:true,keyboardZoom:true,...view,minHfov:43,maxHfov:105,friction:.17,escapeHTML:true});
          mediaViewer.on('load',()=>{
            if (mediaAbort!==controller) return;
            clearTimeout(mediaTimer); feedback.hidden=true; stage.dataset.rendered='1';
            if (stage.hasAttribute('data-tour-mobile-render')) installDemoDetail(stage, mediaViewer, controller.signal);
            if (isShowroom) poster.mount(stage,mediaViewer,controller.signal);
          });
          mediaViewer.on('error',showPhoto);
        } catch {showPhoto();}
      }catch{if(mediaAbort===controller&&!controller.signal.aborted)fail();}
    }
    const first = showroomEntry && poster ? scenes.findIndex(s => s.id === poster.scene) : 0;
    showScene(Math.max(0, first));
    setPropertyVisible(true);
  }

  let activeButton, attempt;
  function reset(){discardHouse();attempt?.abort();attempt=null;field.value=''; note.textContent=''; error.textContent='';field.removeAttribute('aria-invalid');form.hidden=false;panel.hidden=true;submit.disabled=false;submit.removeAttribute('aria-busy');title.textContent=copy()[1];}
  function shut(){dlg.close();}
  close.addEventListener('click',shut);
  lock.addEventListener('click',shut);
  dlg.addEventListener('close',()=>{clearInvitation();reset();if(activeButton?.isConnected)activeButton.focus({preventScroll:true});activeButton=null;});
  function start(btn){
    if(dlg.open||document.querySelector('dialog[open]'))return;
    reset();
    const [,heading,hint,label,send,dismiss,,,,lockText]=copy();
    activeButton=btn;title.textContent=heading;helper.textContent=hint;field.labels[0].textContent=label;submit.textContent=send;close.setAttribute('aria-label',dismiss);lock.textContent=lockText;
    if (invitePage) {
      form.hidden = true; panel.hidden = false;
      note.textContent = sceneCopy()[1]; lock.textContent = dismiss;
      dlg.showModal(); lock.focus();
      openInvitation();
    } else {
      dlg.showModal();field.focus();
    }
  }
  async function openInvitation() {
    const controller = new AbortController();
    attempt = controller;
    const timeout = setTimeout(() => { if (attempt === controller) endInvitation(); }, 20000);
    try {
      const res = await inviteRequest({}, controller.signal);
      const content = await res.json();
      if (attempt !== controller || !dlg.open) return;
      if (content.kind !== 'private-house' || typeof content.messages?.de !== 'string' ||
          !content.scenes?.some(s => typeof s.names?.de === 'string' && /^(?:[a-z0-9]{6,24}|[a-f0-9]{16}-boden)$/.test(s.id))) throw Error();
      checkInviteExpiry();
      if (!inviteToken) return;
      note.textContent = content.messages[lang()] || content.messages.de;
      activateHouse(content, loadInvitedRoom);
    } catch {
      if (attempt === controller) endInvitation();
    } finally {
      clearTimeout(timeout);
      if (attempt === controller) attempt = null;
    }
  }
  const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const bytes=s=>new TextEncoder().encode(s);
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(invitePage||attempt||!dlg.open)return;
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
      note.textContent=content.messages[lang()]||content.messages.de;authenticated=true;activateHouse(content,(id,signal)=>loadSealedRoom(id,aes,signal));lock.focus();
    }catch{if(attempt===controller&&!controller.signal.aborted)error.textContent=copy()[7];}
    finally{if(attempt===controller){attempt=null;submit.disabled=false;submit.removeAttribute('aria-busy');if(!authenticated)field.focus();}}
  });
  window.biottosPrivateDoorLabel=()=>copy()[0];
  window.biottosPrivateDoorPin=(el,{side=false}={})=>{
    if(typeof crypto==='undefined'||!crypto.subtle||!dlg.showModal)return;
    const btn=document.createElement('button');btn.type='button';btn.className='house-lock-button';
    btn.innerHTML=svg;const label=document.createElement('span');label.textContent=side?property()[0]:copy()[0];btn.append(label);
    btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-controls','private-door');
    btn.addEventListener('click',()=>start(btn));
    el.append(btn);
  };
  if (showroomEntry || invitePage) {
    document.addEventListener('DOMContentLoaded', () => start(null), {once:true});
  }
  if (invitePage) {
    document.addEventListener('visibilitychange', checkInviteExpiry);
    addEventListener('pageshow', checkInviteExpiry);
  }
  addEventListener('pagehide',()=>{
    clearInvitation();
    if(dlg.open){reset();shut();}
  });
})();
