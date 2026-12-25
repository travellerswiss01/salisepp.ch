/* Private access is held only in memory while the tour is open. */
(() => {
  'use strict';
  const invitePage = /^#einladung(?:=|$)/.test(location.hash);
  let inviteToken = '', inviteExpires = 0, inviteTimer, recheckTimer, recheckController;
  let supportsRecheck = false;
  if (invitePage) {
    document.documentElement.dataset.privateInvite = 'true';
    inviteToken = /^#einladung=([a-zA-Z0-9_-]{43})$/.exec(location.hash)?.[1] || '';
    history.replaceState(null, '', location.pathname + location.search);
  }
  const labels={
    de:['Haustür','Privater Rundgang','Gib das Passwort ein, um die Haustür zu öffnen.','Passwort','Öffnen','Schliessen','Das Passwort stimmt nicht.','Zugang momentan nicht verfügbar.','Geöffnet','Tür schliessen'],
    en:['Front door','Private tour','Enter the password to open the front door.','Password','Open','Close','That password is incorrect.','Access is unavailable right now.','Unlocked','Lock the door'],
    fr:['Porte d’entrée','Visite privée','Saisissez votre mot de passe pour accéder à la visite.','Mot de passe','Ouvrir','Fermer','Le mot de passe est incorrect.','L’accès est momentanément indisponible.','Visite ouverte','Fermer la visite'],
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
  const houseParams = new URLSearchParams(location.search);
  const guided=houseParams.get('tour')==='haus'&&houseParams.get('haus')==='1'&&!invitePage&&lang()==='de'&&!houseParams.has('demo')&&!houseParams.has('raum');
  const showroomEntry = houseParams.get('raum') === 'showroom';
  // This branch customizes presentation only. It never grants access.
  const personalDemo = houseParams.get('demo') === 'monika';
  const accessType=houseParams.get('zugang');
  const shortAccess=personalDemo&&accessType==='thurtal-kurz';
  const individualAccess=personalDemo&&(accessType==='thurtal'||shortAccess);
  const shortGrant=shortAccess?(/^#schluessel=([A-Za-z0-9_-]{43})$/.exec(location.hash)?.[1]||''):'';
  if(shortAccess&&location.hash.startsWith('#schluessel'))history.replaceState(null,'',location.pathname+location.search);
  const individualKeyUrl=new URL(shortAccess?'haus-schluessel-thurtal-kurz.json':'haus-schluessel-thurtal.json',url);
  const accessWords = {
    de: {roomRetry:'Raum erneut laden', retry:'Erneut versuchen', pano:'360°-Ansicht', photo:'Fotoansicht', fallback:'Die 360°-Ansicht ist nicht verfügbar. Das Foto zeigt den Raum.', keys:'Mit den Pfeiltasten umsehen.', code:'Zugangscode oder Passwort', codeHint:'Gib deinen Zugangscode oder dein Passwort ein.', card:'Persönlicher Code', cardHint:'Gib den persönlichen Code von deiner Schlüsselkarte ein.', scan:'Scanne den QR-Code auf deiner Schlüsselkarte.', short:'Gib M und die fünf Ziffern deiner Schlüsselkarte ein.', invalid:'Dieser Zugangscode ist ungültig.', limit:'Zu viele Fehlversuche. Bitte versuche es später erneut.'},
    fr: {roomRetry:'Recharger la pièce', retry:'Réessayer', pano:'Vue à 360°', photo:'Vue photo', fallback:'La vue à 360° est indisponible. Une photo de la pièce est affichée.', keys:'Utilisez les flèches du clavier pour regarder autour de vous.', code:'Code d’accès ou mot de passe', codeHint:'Saisissez votre code d’accès ou votre mot de passe.', card:'Code personnel', cardHint:'Saisissez le code personnel figurant sur votre carte d’accès.', scan:'Scannez le QR code figurant sur votre carte d’accès.', short:'Saisissez la lettre M suivie des cinq chiffres de votre carte.', invalid:'Ce code d’accès n’est pas valide.', limit:'Trop de tentatives. Veuillez réessayer plus tard.'},
    en: {roomRetry:'Reload room', retry:'Try again', pano:'360° view', photo:'Photo view', fallback:'The 360° view is unavailable. A photo of the room is displayed.', keys:'Use the arrow keys to look around.', code:'Access code or password', codeHint:'Enter your access code or password.', card:'Personal code', cardHint:'Enter the personal code on your key card.', scan:'Scan the QR code on your key card.', short:'Enter M followed by the five digits on your key card.', invalid:'This access code is invalid.', limit:'Too many attempts. Please try again later.'}
  };
  const accessCopy = () => accessWords[lang()] || accessWords.en;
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
  const requestHome=request?.parentElement;
  let pilotOffer;
  const exposeWords={
    de:['Exposé öffnen','Wähle einen Raum, um ihn direkt im Rundgang anzusehen.'],
    en:['Open property overview','Choose a room to see it in the tour.'],
    fr:['Ouvrir la présentation','Choisissez une pièce pour la voir dans la visite.'],
    it:['Apri la scheda immobile','Scegli una stanza per vederla nel tour.'],
    es:['Abrir ficha de la propiedad','Elige una habitación para verla en el recorrido.'],
    pt:['Abrir ficha do imóvel','Escolha uma divisão para a ver na visita.'],
    tr:['Mülk tanıtımını aç','Turda görmek istediğin odayı seç.'],
    ar:['افتح بطاقة العقار','اختر غرفة لعرضها في الجولة.']
  };
  const exposeLabels=()=>exposeWords[lang()]||exposeWords.de;
  const livingRoomIndex=scenes=>scenes.findIndex(s=>/\b(?:wohnstube|wohnzimmer|s'\s*stübli)\b/iu.test(s.names.de));
  function setPropertyVisible(visible, scenes=[], onRoom=null){
    if(!brief||!request)return;
    brief.hidden=request.hidden=!visible;
    if(!visible){
      brief.open=false;
      if(pilotOffer){requestHome?.append(request);pilotOffer.remove();pilotOffer=null;}
      document.getElementById('private-property-points').replaceChildren();
      return;
    }
    const [,heading,intro,...rest]=property();
    if(personalDemo && onRoom && scenes.length){
      const [summary,description]=exposeLabels();
      document.getElementById('private-property-title').textContent=summary;
      document.getElementById('private-property-intro').textContent=description;
      const list=document.getElementById('private-property-points');
      list.replaceChildren(...scenes.map((scene,i)=>{
        const row=document.createElement('li');
        row.style.cssText='list-style:none;margin-block:5px';
        const button=document.createElement('button');
        button.type='button';button.textContent=scene.names[lang()]||scene.names.de;
        button.style.cssText='box-sizing:border-box;min-height:44px;width:100%;padding:8px 12px;text-align:start;border:1px solid #d4c9b7;border-radius:8px;color:#223729;background:#fffdf8;font:inherit;font-weight:650;cursor:pointer';
        button.addEventListener('click',()=>{brief.open=false;onRoom(i);});
        row.append(button);return row;
      }));
      request.textContent=rest[3];
      if(lang()==='de' && requestHome){
        if(pilotOffer){requestHome.append(request);pilotOffer.remove();}
        pilotOffer=document.createElement('section');
        pilotOffer.setAttribute('aria-label','Pilot für deine nächste Immobilie');
        pilotOffer.style.cssText='margin-block:14px 5px;padding:15px;border:1px solid #ddcda7;border-radius:12px;background:#f5ecda;color:#182e30';
        const heading=document.createElement('strong');
        heading.textContent='Deine nächste Immobilie. Ein Pilot.';
        heading.style.cssText='display:block;font:650 17px/1.25 system-ui';
        const explanation=document.createElement('p');
        explanation.textContent='Zeig Interessenten das Objekt schon vor der Besichtigung. Nenn mir ein Objekt, ich schlage dir den passenden Umfang vor.';
        explanation.style.cssText='margin:7px 0 12px;font:450 14px/1.4 system-ui';
        request.textContent='Pilot für ein Objekt anfragen';
        request.href='mailto:sepp@salisepp.ch?subject='+encodeURIComponent('360°-Pilot für ein Objekt')+'&body='+encodeURIComponent('Hoi Josef\n\nIch möchte einen 360°-Pilot für dieses Objekt besprechen:\nOrt / Objekt: \n\nDanke und liebe Grüsse');
        request.removeAttribute('target');
        request.style.cssText='display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:8px 14px;border-radius:8px;background:#143238;color:#fff8e9;text-decoration:none;font:700 14px/1.2 system-ui';
        pilotOffer.append(heading,explanation,request);
        list.after(pilotOffer);
      }
      return;
    }
    document.getElementById('private-property-title').textContent=heading;
    document.getElementById('private-property-intro').textContent=intro;
    document.getElementById('private-property-points').replaceChildren(...rest.slice(0,3).map(text=>{
      const li=document.createElement('li');li.textContent=text;return li;
    }));
    request.textContent=rest[3];
  }
  let mediaViewer, localUrls=[], mediaAbort, mediaTimer, houseIndex=0, cover, coverUrl, coverTimer, roomPreview;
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
    clearTimeout(recheckTimer);supportsRecheck=false;
    recheckController?.abort();recheckController=null;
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
    if (dlg.open) lock.focus({preventScroll:true});
  }
  function checkInviteExpiry() {
    clearTimeout(inviteTimer);
    if (!inviteExpires) return;
    const remaining = inviteExpires - Date.now();
    if (remaining <= 0) endInvitation();
    else inviteTimer = setTimeout(checkInviteExpiry, Math.min(remaining, 2147483647));
  }
  function scheduleRecheck() {
    clearTimeout(recheckTimer);
    if (supportsRecheck && inviteToken && !document.hidden) recheckTimer=setTimeout(recheckInvitation,60000);
  }
  async function recheckInvitation() {
    if (!supportsRecheck || !inviteToken || !dlg.open || document.hidden || recheckController) return;
    const controller=new AbortController();recheckController=controller;
    const timeout=setTimeout(()=>controller.abort(),8000);
    try { await inviteRequest({},controller.signal,true); }
    catch { if (recheckController===controller) endInvitation(); }
    finally {
      clearTimeout(timeout);
      if (recheckController===controller) recheckController=null;
      scheduleRecheck();
    }
  }
  async function inviteRequest(payload, signal, check = false) {
    if (!inviteToken || (inviteExpires && Date.now() >= inviteExpires)) {
      endInvitation();
      throw Error();
    }
    const res = await fetch('/api/haus-einladung'+(check?'?action=check':''), {
      method: 'POST', mode: 'same-origin', redirect: 'error', credentials: 'omit',
      cache: 'no-store', referrerPolicy: 'no-referrer', signal,
      headers: { 'X-Salisepp-Haus': 'Bearer ' + inviteToken, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (signal.aborted || !dlg.open) throw Error();
    if (res.status >= 500 || res.status === 429) throw Error();
    const expires = Number(res.headers.get('X-Invite-Expires'));
    if (!res.ok || !Number.isSafeInteger(expires) || expires <= Date.now()) {
      endInvitation();
      throw Error();
    }
    inviteExpires = inviteExpires ? Math.min(expires, inviteExpires) : expires;
    checkInviteExpiry();
    if (!check && res.headers.get('X-Invite-Recheck') === '1') {
      supportsRecheck=true;scheduleRecheck();
    }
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
  async function readRoomResponse(response, onFront) {
    if(!onFront || !response.body?.getReader)return response.arrayBuffer();
    const reader=response.body.getReader(), header=new Uint8Array(28);
    let headerBytes=0, written=0, pack, frontEnd, shown=false;
    try{
      for(;;){
        const {done,value}=await reader.read();
        if(done)break;
        let bytes=value;
        if(!pack){
          const n=Math.min(header.length-headerBytes,bytes.length);
          header.set(bytes.subarray(0,n),headerBytes);headerBytes+=n;
          if(headerBytes<header.length)continue;
          bytes=bytes.subarray(n);
          const sizes=new DataView(header.buffer);
          let total=header.length;
          for(let side=0;side<7;side++){
            const size=sizes.getUint32(side*4);
            if(size<100 || total+size>14*1024*1024)throw Error('Invalid room size');
            total+=size;
          }
          frontEnd=header.length+sizes.getUint32(0);
          pack=new Uint8Array(total);pack.set(header);written=header.length;
        }
        if(written+bytes.length>pack.length)throw Error('Invalid room size');
        pack.set(bytes,written);written+=bytes.length;
        if(!shown && written>=frontEnd && written<pack.length && pack[28]===255 && pack[29]===216){
          shown=true;
          onFront(new Blob([pack.subarray(28,frontEnd)],{type:'image/jpeg'}));
        }
      }
      if(!pack || written!==pack.length)throw Error('Incomplete room');
      return pack.buffer;
    }catch(err){
      pack?.fill(0);
      await reader.cancel().catch(()=>{});
      throw err;
    }finally{reader.releaseLock();}
  }
  async function loadInvitedRoom(id, signal, onFront) {
    const res = await inviteRequest({scene: id}, signal);
    if(res.headers.get('Content-Type')?.split(';')[0]!=='application/octet-stream')throw Error();
    return readRoomResponse(res,onFront);
  }
  let directExpires = 0, directTimer, pendingLogout;
  function directRequest(payload, signal, keepalive = false) {
    return fetch('/api/haus-kurzcode', {
      method: 'POST', mode: 'same-origin', credentials: 'same-origin', redirect: 'error',
      cache: 'no-store', referrerPolicy: 'same-origin', signal, keepalive,
      headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload)
    });
  }
  function clearDirectAccess() {
    clearTimeout(directTimer);
    if (!directExpires) return;
    directExpires = 0;
    pendingLogout = directRequest({logout: true}, undefined, true).catch(() => {});
  }
  function checkDirectExpiry() {
    clearTimeout(directTimer);
    if (!directExpires) return;
    const remaining = directExpires - Date.now();
    if (remaining <= 0) {
      reset();
      error.textContent = copy()[7];
      if (dlg.open) field.focus();
      return;
    }
    directTimer = setTimeout(checkDirectExpiry, Math.min(remaining, 2147483647));
  }
  async function loadDirectRoom(id, signal, onFront) {
    checkDirectExpiry();
    if (!directExpires) throw Error();
    const res = await directRequest({scene: id}, signal);
    if (signal.aborted || !dlg.open) throw Error();
    if ([401, 403, 410].includes(res.status)) {
      reset();
      error.textContent = copy()[7];
      field.focus();
      throw Error();
    }
    if (!res.ok || res.headers.get('Content-Type')?.split(';')[0] !== 'application/octet-stream') throw Error();
    const expires = Number(res.headers.get('X-House-Expires'));
    if (!Number.isSafeInteger(expires) || expires <= Date.now()) throw Error();
    directExpires = Math.min(directExpires, expires);
    checkDirectExpiry();
    return readRoomResponse(res,onFront);
  }
  function removeCover(){
    clearTimeout(coverTimer);
    cover?.remove();
    if(coverUrl&&!localUrls.includes(coverUrl))URL.revokeObjectURL(coverUrl);
    cover=coverUrl=null;
  }
  function holdRoomFrame(){
    const still=roomView.querySelector('.private-room-still');
    if(still){
      removeCover();
      cover=still;coverUrl=still.src;still.alt='';
    }else if(mediaViewer&&roomView.querySelector('[data-rendered]')){
      try{
        const renderer=mediaViewer.getRenderer(), source=renderer.getCanvas();
        const frame=document.createElement('canvas'), radians=Math.PI/180;
        frame.width=source.width;frame.height=source.height;
        // Read the freshly drawn WebGL frame before its drawing buffer is cleared.
        renderer.render(mediaViewer.getPitch()*radians,mediaViewer.getYaw()*radians,mediaViewer.getHfov()*radians,{});
        frame.getContext('2d').drawImage(source,0,0);
        removeCover();cover=frame;
      }catch{/* The loading state also works when the renderer cannot provide a frame. */}
    }
    if(!cover&&roomPreview?.complete&&roomPreview.naturalWidth){
      cover=roomPreview;coverUrl=roomPreview.src;
    }
    if(cover){
      cover.setAttribute('aria-hidden','true');
      cover.className='private-room-cover private-room-held';
      if(cover instanceof HTMLCanvasElement)cover.classList.add('private-room-frame');
      roomView.prepend(cover);
    }
  }
  function tearDownImage(keepCover = false){
    clearTimeout(coverTimer);
    if(keepCover)holdRoomFrame();else removeCover();
    mediaAbort?.abort();mediaAbort=null;clearTimeout(mediaTimer);
    mediaViewer?.destroy();mediaViewer=null;
    for(const url of localUrls)if(url!==coverUrl)URL.revokeObjectURL(url);
    localUrls=[];roomPreview=null;
    roomView.replaceChildren(...(cover?[cover]:[]));
  }
  function discardHouse(){
    dlg.querySelector('.private-visit-back')?.remove();
    tearDownImage(); setPropertyVisible(false); roomStops.replaceChildren();roomView.hidden=true;roomView.removeAttribute('aria-busy');roomStops.hidden=true;title.removeAttribute('aria-live');title.removeAttribute('aria-atomic');dlg.classList.remove('has-rooms');
  }
  function describeRoomNavigation(scenes,index,language,words){
    const name=i=>scenes[i] ? (scenes[i].names[language]||scenes[i].names.de) : '';
    const current=name(index), previous=name(index-1), next=name(index+1);
    return {heading:current+' · '+(index+1)+' / '+scenes.length,
      previous:words[3]+(previous?': '+previous:''), next:words[4]+(next?': '+next:'')};
  }
  // The older Biottos manifests appended these four connected stations after the rooms.
  const entranceRoute=[
    {name:'Haustür', view:{yaw:12,pitch:-8}, forward:{yaw:-172,pitch:3}},
    {name:'Eingangstreppe', backward:{yaw:57,pitch:-12}, forward:{yaw:-155,pitch:2}},
    {name:'Treppenabsatz', backward:{yaw:-115,pitch:-16}, forward:{yaw:-130,pitch:2}},
    {name:'Oberer Flur', view:{yaw:10,pitch:-4}, backward:{yaw:104,pitch:-15}}
  ];
  function activateHouse(content,loadRoom){
    const poster = window.biottosShowroomPoster;
    const scenes=content.scenes?.filter(s=>typeof s.id==='string'&&/^(?:[a-z0-9]{6,24}|[a-f0-9]{16}-boden)$/.test(s.id)&&typeof s.names?.de==='string').slice(0,8)||[];
    if(!scenes.length)return;
    const entrance=scenes.findIndex((_,i)=>entranceRoute.every((step,j)=>scenes[i+j]?.names.de===step.name));
    if(entrance>0)scenes.unshift(...scenes.splice(entrance,entranceRoute.length));
    houseIndex=0;title.textContent=sceneCopy()[5];
    roomView.hidden=false;roomStops.hidden=false;roomStops.setAttribute('aria-label',sceneCopy()[5]);dlg.classList.add('has-rooms');
    title.setAttribute('aria-live','polite');title.setAttribute('aria-atomic','true');
    const roomList=document.createElement('div');roomList.className='private-room-list';
    const choose=(label,i,isScene)=>{
      const btn=document.createElement('button');btn.type='button';
      if(isScene){btn.textContent=label;btn.dataset.idx=String(i);roomList.append(btn);}
      else {
        btn.className='private-room-step';
        const arrow=document.createElement('span');arrow.setAttribute('aria-hidden','true');
        arrow.className='private-room-arrow';arrow.textContent=(i<0)!==(lang()==='ar')?'‹':'›';
        const word=document.createElement('span');word.className='private-room-step-word';word.textContent=label;
        btn.append(arrow,word);roomStops.append(btn);
      }
      btn.addEventListener('click',()=>showScene(isScene?i:houseIndex+i));return btn;
    };
    const prev=choose(sceneCopy()[3],-1,false);
    roomStops.append(roomList);
    for(const [i,s] of scenes.entries())choose(s.names[lang()]||s.names.de,i,true);
    const next=choose(sceneCopy()[4],1,false);
    const trail=[];
    let departure;
    const back=document.createElement('button');
    back.type='button';back.hidden=true;back.className='private-visit-back';
    lock.before(back);
    back.addEventListener('click',()=>{
      const visit=trail.at(-1);
      if(visit)showScene(visit.index,false,visit);
    });
    let roomState = 'idle', preferSafeRender=false, preferPhoto=false, visibleRoom=-1;
    // Owner-selected guided playback uses only the active, authorised scene.
    let playing=false,playTimer,playButton;
    function stopGuide(){
      clearTimeout(playTimer);
      if(playing)mediaViewer?.stopMovement?.();
      playing=false;
      if(playButton)playButton.textContent='▶  Führung';
    }
    function playStep(){
      clearTimeout(playTimer);
      const at=houseIndex,signal=mediaAbort?.signal;
      const active=()=>playing&&dlg.open&&at===houseIndex&&signal&&!signal.aborted&&!document.hidden;
      if(!active()){stopGuide();return;}
      playButton.textContent='Ⅱ  Pause  ·  '+(at+1)+' / '+scenes.length;
      const target=entrance>=0&&entranceRoute[at]?.forward;
      const move=mediaViewer&&roomState==='ready'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(move){
        const yaw=mediaViewer.getYaw();
        const arc=target?((target.yaw-yaw+540)%360)-180:48;
        mediaViewer.lookAt(target?target.pitch:mediaViewer.getPitch(),target?target.yaw:yaw+arc,Math.max(50,mediaViewer.getHfov()-9),target?6100:5200);
      }
      playTimer=setTimeout(()=>{
        if(!active()||at+1>=scenes.length){stopGuide();return;}
        showScene(at+1);
      },move?7600:5400);
    }
    function mountGuide(stage,controller){
      if(!guided)return;
      playButton?.remove();
      const signal=controller.signal;
      playButton=document.createElement('button');
      playButton.type='button';
      playButton.style.cssText='position:absolute;bottom:14px;left:50%;transform:translateX(-50%);background:rgba(16,29,23,.86);color:#fff9ed;border:1px solid #fff8;border-radius:32px;min-height:46px;padding:0 20px;z-index:6;white-space:nowrap;font:600 14px system-ui;backdrop-filter:blur(14px)';
      playButton.textContent='▶  Führung';
      playButton.onclick=()=>{
        if(playing){stopGuide();return;}
        playing=true;
        if(houseIndex===scenes.length-1&&houseIndex>0)showScene(0);
        else playStep();
      };
      roomView.append(playButton);
      const cancel=e=>{if(e.target!==playButton&&playing)stopGuide()};
      for(const type of ['pointerdown','wheel','keydown','click'])dlg.addEventListener(type,cancel,{capture:true,signal});
      document.addEventListener('visibilitychange',()=>{if(document.hidden)stopGuide()},{signal});
      signal.addEventListener('abort',()=>clearTimeout(playTimer),{once:true});
      if(playing)playStep();
    }
    async function showScene(i, retry = false, restore){
      if(i<0||i>=scenes.length||!dlg.open)return;
      if(!retry && i===houseIndex && ['loading','photo-loading','ready','photo'].includes(roomState)) return;
      if(roomView.contains(document.activeElement))roomList.querySelector('[data-idx="'+i+'"]')?.focus({preventScroll:true});
      const routeStep=entrance>=0?entranceRoute[i]:undefined;
      const returning=visibleRoom===i+1&&visibleRoom<entranceRoute.length;
      const arrival=(returning?routeStep?.backward:undefined)??routeStep?.view;
      if(visibleRoom===houseIndex && (roomState==='ready'||roomState==='photo')){
        departure={index:visibleRoom,view:mediaViewer ? {
          yaw:mediaViewer.getYaw(),pitch:mediaViewer.getPitch(),hfov:mediaViewer.getHfov()
        } : null};
      }
      tearDownImage(true);houseIndex=i;roomState='loading';
      prev.disabled=i===0;next.disabled=i===scenes.length-1;
      const nav=describeRoomNavigation(scenes,i,lang(),sceneCopy());
      title.textContent=nav.heading;
      prev.setAttribute('aria-label',nav.previous);prev.title=nav.previous;
      next.setAttribute('aria-label',nav.next);next.title=nav.next;
      roomView.setAttribute('aria-busy','true');
      let selectedStop;
      for(const btn of roomStops.querySelectorAll('[data-idx]')){
        const selected=Number(btn.dataset.idx)===i;
        btn.setAttribute('aria-pressed',String(selected));
        if(selected){btn.setAttribute('aria-current','location');selectedStop=btn;}
        else btn.removeAttribute('aria-current');
      }
      // Reveal the selected room within its strip without moving the dialog.
      if(selectedStop && roomList.scrollWidth>roomList.clientWidth){
        const strip=roomList.getBoundingClientRect(),stop=selectedStop.getBoundingClientRect();
        const left=stop.left<strip.left?stop.left-strip.left:stop.right>strip.right?stop.right-strip.right:0;
        if(left)roomList.scrollBy({left,behavior:'auto'});
      }
      const stage=document.createElement('div');stage.className='private-room-canvas';stage.style.backgroundColor='#18271e';
      // Set the budget once for this room. Never switch resolution during a gesture.
      if (personalDemo || matchMedia('(pointer: coarse)').matches) {
        stage.setAttribute('data-tour-mobile-render', '');
        if(preferSafeRender)stage.setAttribute('data-tour-safe-render','');
      }
      const feedback=document.createElement('div');feedback.className='private-room-feedback';feedback.setAttribute('role','status');
      feedback.textContent=sceneCopy()[1];roomView.append(stage,feedback);
      const mode=document.createElement('button');
      mode.type='button';mode.className='private-room-mode';mode.hidden=true;
      roomView.append(mode);
      const controller=new AbortController();mediaAbort=controller;
      const revealRoom=()=>{
        if(visibleRoom!==i && departure){
          if(restore===trail.at(-1) && restore)trail.pop();
          else {
            trail.push(departure);
            if(trail.length>16)trail.shift();
          }
        }
        const previous=trail.at(-1);
        if(!previous && document.activeElement===back)roomList.querySelector('[aria-current=location]')?.focus({preventScroll:true});
        back.hidden=!previous;
        if(previous){
          const label={de:'Zurück',fr:'Retour',en:'Back',it:'Indietro',es:'Volver',pt:'Voltar',tr:'Geri',ar:'رجوع'}[lang()]||'Back';
          back.textContent='↶ '+label+' · '+(scenes[previous.index].names[lang()]||scenes[previous.index].names.de);
        }
        visibleRoom=i;
        mountGuide(stage,controller);
        if(!cover?.classList.contains('private-room-held')||matchMedia('(prefers-reduced-motion: reduce)').matches){removeCover();return;}
        stage.classList.add('private-room-entering');
        const finish=()=>{
          stage.classList.remove('private-room-entering');
          removeCover();
        };
        stage.addEventListener('animationend',finish,{once:true,signal:controller.signal});
        coverTimer=setTimeout(finish,240);
      };
      const fail=()=>{
        if(mediaAbort!==controller||!dlg.open||!['loading','photo-loading'].includes(roomState))return;
        if(guided)stopGuide();roomState='failed';roomView.setAttribute('aria-busy','false');clearTimeout(mediaTimer);feedback.hidden=false;feedback.textContent=sceneCopy()[2];
        const retry=document.createElement('button');retry.type='button';
        mode.hidden=true;
        retry.textContent=accessCopy().roomRetry;
        retry.addEventListener('click',()=>showScene(i,true),{once:true});
        feedback.append(retry);
      };
      try{
        const s=scenes[i];
        const isShowroom = !!poster && s.id === poster.scene;
        mediaTimer=setTimeout(()=>{fail();controller.abort();},20000);
        // While entering the first room, display its first complete face as the other
        // six JPEGs arrive in the same authorized response. A previous view takes precedence.
        const onFront=cover ? undefined : blob=>{
          if(controller.signal.aborted || !dlg.open || cover)return;
          const img=new Image(), url=URL.createObjectURL(blob);
          const discard=()=>{if(coverUrl!==url)URL.revokeObjectURL(url);};
          img.alt='';img.decoding='async';img.className='private-room-cover';
          controller.signal.addEventListener('abort',discard,{once:true});
          img.onerror=discard;
          img.onload=()=>{
            if(mediaAbort!==controller || controller.signal.aborted || !dlg.open || cover || roomState!=='loading'){discard();return;}
            cover=img;coverUrl=url;roomView.prepend(img);
          };
          img.src=url;
        };
        const jpg=await loadRoom(s.id,controller.signal,onFront);
        if (invitePage) checkInviteExpiry();
        if (directExpires) checkDirectExpiry();
        if(mediaAbort!==controller||controller.signal.aborted||!dlg.open){new Uint8Array(jpg).fill(0);return;}
        const view=new DataView(jpg), order=['f','r','b','l','u','d','poster'];
        try {
          if(view.byteLength<28||view.byteLength>14*1024*1024)throw Error();
          let offset=28;
          for(let k=0;k<order.length;k++){
            const len=view.getUint32(k*4,false);
            if(len<100||offset+len>view.byteLength||view.getUint16(offset)!==0xffd8)throw Error();
            localUrls.push(URL.createObjectURL(new Blob([new Uint8Array(jpg,offset,len)],{type:'image/jpeg'})));offset+=len;
          }
        } finally { new Uint8Array(jpg).fill(0); }
        const name=s.names[lang()]||s.names.de;
        stage.setAttribute('role','group');
        stage.setAttribute('aria-label',name+' · '+accessCopy().keys);
        const preview=document.createElement('img'), previewUrl=localUrls[isShowroom ? 1 : 6];
        roomPreview=preview;
        preview.alt='';preview.decoding='async';preview.className='private-room-cover';
        const attachPreview=()=>{
          if(mediaAbort!==controller||controller.signal.aborted||cover||!['loading','photo-loading'].includes(roomState))return;
          cover=preview;coverUrl=previewUrl;
          roomView.prepend(cover);
        };
        preview.addEventListener('load',attachPreview,{once:true,signal:controller.signal});
        preview.src=previewUrl;
        let photoOnly=false;
        const showPhoto=(fallback=true)=>{
          if(mediaAbort!==controller||controller.signal.aborted||!dlg.open||photoOnly)return;
          photoOnly=true;roomState='photo-loading';
          if(fallback)preferSafeRender=true;
          if(!fallback||!cover)holdRoomFrame();
          if(preview.complete&&preview.naturalWidth)attachPreview();
          delete stage.dataset.rendered;
          clearTimeout(mediaTimer);
          mediaViewer?.destroy();mediaViewer=null;stage.replaceChildren();
          stage.removeAttribute('tabindex');stage.removeAttribute('aria-label');stage.removeAttribute('role');
          const img=document.createElement('img');img.className='private-room-still';img.alt=name;img.decoding='async';
          feedback.className='private-room-feedback';feedback.textContent=sceneCopy()[1];feedback.hidden=false;
          const photoPending=()=>mediaAbort===controller&&!controller.signal.aborted&&dlg.open&&roomState==='photo-loading';
          const photoFailed=()=>{
            if(!photoPending())return;
            img.remove();fail();
          };
          img.addEventListener('load',()=>{
            if(!photoPending())return;
            clearTimeout(mediaTimer);roomState='photo';roomView.setAttribute('aria-busy','false');stage.dataset.still='1';stage.append(img);
            revealRoom();
            if (isShowroom) poster.mount(stage, null, controller.signal);
            mode.textContent=accessCopy().pano;mode.hidden=false;
            if(fallback){
              feedback.className='private-room-feedback private-room-caption';
              feedback.textContent=accessCopy().fallback;feedback.hidden=false;
            }else feedback.hidden=true;
          },{once:true,signal:controller.signal});
          img.addEventListener('error',photoFailed,{once:true,signal:controller.signal});
          mediaTimer=setTimeout(photoFailed,8500);
          img.src=previewUrl;
        };
        mode.addEventListener('click',()=>{
          preferPhoto=!photoOnly;
          if(preferPhoto)showPhoto(false);
          else showScene(i,true);
        });
        clearTimeout(mediaTimer);
        if(preferPhoto){showPhoto(false);return;}
        mediaTimer=setTimeout(()=>showPhoto(),8500);
        stage.addEventListener('webglcontextlost', () => {
          queueMicrotask(showPhoto);
        }, {capture:true,signal:controller.signal});
        try {
          const mobile = matchMedia('(max-width:620px)').matches;
          const view = isShowroom
            ? {yaw:42, pitch:20, hfov:mobile ? 64 : 78}
            : {yaw:Number(s.yaw)||0, pitch:Number(s.pitch)||0, ...arrival, hfov:mobile ? 70 : 94};
          const hotSpots=[];
          for(const [direction,point] of [[-1,routeStep?.backward],[1,routeStep?.forward]]){
            if(!point)continue;
            hotSpots.push({...point,type:'info',cssClass:'private-room-waypoint',createTooltipFunc:marker=>{
              const shortcut=document.createElement('button');
              shortcut.type='button';shortcut.tabIndex=-1;
              shortcut.title=direction===1?nav.next:nav.previous;
              shortcut.setAttribute('aria-label',shortcut.title);
              shortcut.textContent=direction===1?'↑':'↓';
              shortcut.addEventListener('click',event=>{event.stopPropagation();showScene(i+direction);},{signal:controller.signal});
              marker.append(shortcut);
            }});
          }
          mediaViewer=pannellum.viewer(stage,{type:'cubemap',cubeMap:localUrls.slice(0,6),autoLoad:true,showControls:false,showFullscreenCtrl:false,showZoomCtrl:false,mouseZoom:true,keyboardZoom:true,...view,...restore?.view,hotSpots,minHfov:43,maxHfov:105,friction:.17,escapeHTML:true});
          mediaViewer.on('load',()=>{
            if (mediaAbort!==controller||photoOnly||controller.signal.aborted) return;
            roomState='ready';roomView.setAttribute('aria-busy','false');clearTimeout(mediaTimer);feedback.hidden=true;stage.dataset.rendered='1';
            revealRoom();
            mode.textContent=accessCopy().photo;mode.hidden=false;
            if (isShowroom) poster.mount(stage,mediaViewer,controller.signal);
          });
          mediaViewer.on('error',()=>showPhoto());
        } catch {showPhoto();}
      }catch{if(mediaAbort===controller&&!controller.signal.aborted)fail();}
    }
    const requestedShowroom=showroomEntry && poster ? scenes.findIndex(s=>s.id===poster.scene) : -1;
    const livingRoom=personalDemo ? livingRoomIndex(scenes) : -1;
    showScene(Math.max(0, requestedShowroom>=0 ? requestedShowroom : livingRoom));
    if(personalDemo && brief)roomView.before(brief);
    setPropertyVisible(true,scenes,i=>{
      showScene(i);
      const selected=roomStops.querySelector('[data-idx="'+i+'"]');
      roomView.scrollIntoView({block:'nearest',behavior:'auto'});
      selected?.focus({preventScroll:true});
    });
  }

  let activeButton, attempt, normalFrontDoor = false;
  function reset(){clearDirectAccess();discardHouse();attempt?.abort();attempt=null;field.value=''; note.textContent=''; error.textContent='';field.removeAttribute('aria-invalid');form.hidden=false;panel.hidden=true;submit.disabled=false;submit.removeAttribute('aria-busy');title.textContent=copy()[1];}
  function shut(){
    clearInvitation();reset();dlg.close();
  }
  close.addEventListener('click',shut);
  lock.addEventListener('click',shut);
  dlg.addEventListener('cancel',event=>{event.preventDefault();shut();});
  dlg.addEventListener('close',()=>{
    clearInvitation();reset();
    if(activeButton?.isConnected)activeButton.focus({preventScroll:true});
    activeButton=null;
    if(invitePage)window.dispatchEvent(new Event('private-tour-closed'));
  });
  function start(btn, frontDoor = false){
    if(dlg.open||document.querySelector('dialog[open]'))return;
    reset();
    normalFrontDoor = frontDoor && !personalDemo && !invitePage && !showroomEntry;
    const [,heading,hint,label,send,dismiss,,,,lockText]=copy();
    activeButton=btn;title.textContent=heading;helper.textContent=hint;field.labels[0].textContent=label;submit.textContent=send;close.setAttribute('aria-label',dismiss);lock.textContent=lockText;
    if(normalFrontDoor && accessWords[lang()]){helper.textContent=accessCopy().codeHint;field.labels[0].textContent=accessCopy().code;}
    if(individualAccess && accessWords[lang()]){helper.textContent=accessCopy().cardHint;field.labels[0].textContent=accessCopy().card;}
    if(shortAccess && accessWords[lang()])helper.textContent=shortGrant?accessCopy().short:accessCopy().scan;
    if (invitePage) {
      form.hidden = true; panel.hidden = false;
      note.setAttribute('role','status');
      note.textContent = sceneCopy()[1]; lock.textContent = dismiss;
      dlg.showModal(); lock.focus({preventScroll:true});
      openInvitation();
    } else {
      dlg.showModal();field.focus();
    }
  }
  async function openInvitation() {
    const controller = new AbortController();
    attempt = controller;
    note.textContent=sceneCopy()[1];
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const res = await inviteRequest({}, controller.signal);
      const content = await res.json();
      if (attempt !== controller || !dlg.open) return;
      if (content.kind !== 'private-house' || typeof content.messages?.de !== 'string' ||
          !content.scenes?.some(s => typeof s.names?.de === 'string' && /^(?:[a-z0-9]{6,24}|[a-f0-9]{16}-boden)$/.test(s.id))) { endInvitation();return; }
      checkInviteExpiry();
      if (!inviteToken) return;
      note.textContent = content.messages[lang()] || content.messages.de;
      activateHouse(content, loadInvitedRoom);
    } catch {
      if (attempt !== controller || !inviteToken || !dlg.open) return;
      note.textContent=copy()[7];
      const retry=document.createElement('button');
      retry.type='button';retry.className='private-invite-retry';retry.textContent=accessCopy().retry;
      retry.addEventListener('click',()=>{lock.focus({preventScroll:true});openInvitation();},{once:true});
      note.append(retry);
    } finally {
      clearTimeout(timeout);
      if (attempt === controller) attempt = null;
    }
  }
  const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const bytes=s=>new TextEncoder().encode(s);
  async function deriveDoorKey(code, salt, iterations){
    const secret=await crypto.subtle.importKey('raw',bytes(code),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations,hash:'SHA-256'},secret,{name:'AES-GCM',length:256},false,['decrypt']);
  }
  async function monikaRoomKey(code, options){
    const response=await fetch(individualKeyUrl,options);
    if(!response.ok)throw Error('Key unavailable');
    const data=await response.json();
    if(data.v!==1||data.kdf!==600000)throw Error('Unsupported key');
    const salt=decode(data.salt), iv=decode(data.iv), wrapped=decode(data.wrapped);
    if(salt.length!==16||iv.length!==12||wrapped.length!==48)throw Error('Malformed key');
    const wrappingKey=await deriveDoorKey(shortAccess?shortGrant+':'+code:code,salt,data.kdf);
    const version=shortAccess?'biottos:monika-shortkey:v1':'biottos:monika-key:v1';
    const raw=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:bytes(version)},wrappingKey,wrapped));
    try{return await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);}
    finally{raw.fill(0);}
  }
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(invitePage||attempt||!dlg.open)return;
    const key=field.value.replace(/[\s-]+/g,'').toUpperCase();
    if(!key)return;
    if(shortAccess&&!shortGrant){error.textContent=accessCopy().scan;return;}
    if(shortAccess&&!/^M[0-9]{5}$/.test(key)){error.textContent=accessCopy().short;field.setAttribute('aria-invalid','true');field.focus();return;}
    const controller=new AbortController();
    attempt=controller;submit.disabled=true;submit.setAttribute('aria-busy','true');error.textContent='';field.removeAttribute('aria-invalid');
    let authenticated=false;
    try {
      if (normalFrontDoor && /^M[0-9]{5}$/.test(key)) {
        await pendingLogout;
        if (attempt !== controller || !dlg.open) return;
        const res = await directRequest({code: key}, controller.signal);
        if (attempt !== controller || !dlg.open) return;
        if (res.status === 403 || res.status === 401) {
          error.textContent = accessWords[lang()] ? accessCopy().invalid : copy()[6];
          field.setAttribute('aria-invalid', 'true');
          field.select();
          return;
        }
        if (res.status === 429) {
          error.textContent = accessCopy().limit;
          return;
        }
        if (!res.ok || res.headers.get('Content-Type')?.split(';')[0] !== 'application/json') throw Error();
        const expires = Number(res.headers.get('X-House-Expires'));
        const content = await res.json();
        if (attempt !== controller || !dlg.open) return;
        if (!Number.isSafeInteger(expires) || expires <= Date.now() ||
            content.kind !== 'private-house' || typeof content.messages?.de !== 'string' ||
            !content.scenes?.some(s => typeof s.names?.de === 'string' && /^(?:[a-z0-9]{6,24}|[a-f0-9]{16}-boden)$/.test(s.id))) throw Error();
        directExpires = expires;
        checkDirectExpiry();
        if (!directExpires) return;
        field.value = '';
        form.hidden = true;
        panel.hidden = false;
        note.textContent = content.messages[lang()] || content.messages.de;
        authenticated = true;
        activateHouse(content, loadDirectRoom);
        lock.focus({preventScroll:true});
        return;
      }
      const options={signal:controller.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'};
      const res=await fetch(url,options);
      if(!res.ok)throw Error();
      const data=await res.json();
      if(data.v!==1||data.kdf!==600000)throw Error();
      let raw,aes;
      try{
        aes=individualAccess?await monikaRoomKey(key,options):await deriveDoorKey(key,decode(data.salt),data.kdf);
        raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(data.iv),additionalData:bytes('biottos:private-house:v1')},aes,decode(data.payload));
      }
      catch(e){if(e.name==='OperationError'&&attempt===controller){error.textContent=copy()[6];field.setAttribute('aria-invalid','true');field.select();return;}throw e;}
      if(attempt!==controller||!dlg.open)return;
      const content=JSON.parse(new TextDecoder().decode(raw));new Uint8Array(raw).fill(0);
      if(content.kind!=='private-house' || typeof content.messages?.de!=='string')throw Error();
      field.value='';form.hidden=true;panel.hidden=false;title.textContent=copy()[8];
      note.textContent=content.messages[lang()]||content.messages.de;authenticated=true;activateHouse(content,(id,signal)=>loadSealedRoom(id,aes,signal));lock.focus({preventScroll:true});
    }catch{if(attempt===controller&&!controller.signal.aborted)error.textContent=copy()[7];}
    finally{if(attempt===controller){attempt=null;submit.disabled=false;submit.removeAttribute('aria-busy');if(!authenticated)field.focus();}}
  });
  window.biottosPrivateDoorLabel=()=>copy()[0];
  window.biottosPrivateDoorPin=(el,{side=false}={})=>{
    if(typeof crypto==='undefined'||!crypto.subtle||!dlg.showModal)return;
    const btn=document.createElement('button');btn.type='button';btn.className='house-lock-button';
    btn.innerHTML=svg;const label=document.createElement('span');label.textContent=side?property()[0]:copy()[0];btn.append(label);
    btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-controls','private-door');
    btn.addEventListener('click',()=>start(btn,!side));
    el.append(btn);
  };
  if(guided){
    const enter=document.getElementById('monika-enter');
    if(enter&&typeof crypto!=='undefined'&&crypto.subtle&&dlg.showModal){
      document.documentElement.classList.add('monika-demo');
      document.title='Vom Hof ins Haus · Salisepp 360°';
      document.querySelector('.monika-kicker').textContent='SALISEPP 360°  ·  GUNTERSHAUSEN';
      document.getElementById('monika-title').textContent='Vom Hof ins Haus';
      enter.addEventListener('click',()=>start(enter,true));
      enter.disabled=false;
    }
  }
  if(personalDemo){
    const enter=document.getElementById('monika-enter');
    if(enter && typeof crypto!=='undefined' && crypto.subtle && dlg.showModal){
      enter.addEventListener('click',()=>start(enter));
      enter.disabled=false;
    }
  }
  if (showroomEntry || invitePage) {
    document.addEventListener('DOMContentLoaded', () => start(null), {once:true});
  }
  document.addEventListener('visibilitychange', checkDirectExpiry);
  addEventListener('pageshow', checkDirectExpiry);
  if (invitePage) {
    document.addEventListener('visibilitychange', checkInviteExpiry);
    document.addEventListener('visibilitychange', recheckInvitation);
    addEventListener('pageshow', checkInviteExpiry);
  }
  addEventListener('pagehide',()=>{
    clearInvitation();
    if(dlg.open){reset();shut();}
  });
})();
