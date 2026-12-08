(() => {
  'use strict';
  const copy = {
    fr: {
      property:'Appartement témoin · Visite virtuelle', names:['Entrée','Salon','Cuisine'],
      desc:['Vue de l’entrée, qui donne sur le salon.','Le salon communique avec l’entrée et la cuisine.','La cuisine est accessible depuis le salon.'],
      position:(n,total)=>'Pièce '+n+' sur '+total, exits:'Depuis cette pièce', select:'Accès direct', back:'Retour', to:'Aller vers', language:'Langue',
      photo:'Vue photo', panorama:'Vue à 360°', look:'Panorama. Utilisez les flèches du clavier pour regarder autour de vous.', left:'Regarder à gauche', right:'Regarder à droite',
      loading:'Chargement de la pièce…', failed:'Impossible de charger cette vue. Réessayez ou choisissez une autre pièce.', fallback:'Vue à 360° indisponible. La photo de la pièce est affichée.',
      retry:'Réessayer', model:'Modélisation 3D d’un appartement fictif.', feedback:'Donner mon avis par e-mail', subject:'Mon avis sur la visite de l’appartement témoin', space:'Vue de la pièce'
    },
    de: {
      property:'Musterwohnung · Virtueller Rundgang', names:['Eingang','Wohnzimmer','Küche'],
      desc:['Blick vom Eingang in Richtung Wohnzimmer.','Das Wohnzimmer verbindet Eingang und Küche.','Die Küche ist vom Wohnzimmer aus zugänglich.'],
      position:(n,total)=>'Raum '+n+' von '+total, exits:'Von hier aus', select:'Raum auswählen', back:'Zurück', to:'Gehe zu', language:'Sprache',
      photo:'Fotoansicht', panorama:'360°-Ansicht', look:'Panorama. Mit den Pfeiltasten können Sie sich umsehen.', left:'Nach links schauen', right:'Nach rechts schauen',
      loading:'Raum wird geladen …', failed:'Diese Ansicht konnte nicht geladen werden. Versuchen Sie es erneut oder wählen Sie einen anderen Raum.', fallback:'Die 360°-Ansicht ist nicht verfügbar. Sie sehen das Raumbild.',
      retry:'Erneut versuchen', model:'3D-Modell einer fiktiven Wohnung.', feedback:'Feedback per E-Mail geben', subject:'Mein Feedback zum Rundgang durch die Musterwohnung', space:'Raumansicht'
    },
    en: {
      property:'Model apartment · Virtual tour', names:['Entrance','Living room','Kitchen'],
      desc:['View from the entrance towards the living room.','The living room connects the entrance and kitchen.','The kitchen opens into the living room.'],
      position:(n,total)=>'Room '+n+' of '+total, exits:'From this room', select:'Choose a room', back:'Back', to:'Go to', language:'Language',
      photo:'Photo view', panorama:'360° view', look:'Panorama. Use the arrow keys to look around.', left:'Look left', right:'Look right',
      loading:'Loading room…', failed:'This view could not load. Try again or choose another room.', fallback:'The 360° view is unavailable. A photo of the room is shown.',
      retry:'Try again', model:'3D model of a fictional apartment.', feedback:'Give feedback by email', subject:'Feedback on the model apartment tour', space:'Room view'
    }
  };
  // Door centres and camera positions use metres in the model. Positive Y is north.
  const rooms = {
    entrance:{x:0,y:-2.8,yaw:0,doors:{living:[0,0]}},
    living:{x:0,y:2.2,yaw:-38,doors:{entrance:[0,0],kitchen:[2.7,2.2]}},
    kitchen:{x:5.35,y:2.2,yaw:34,doors:{living:[2.7,2.2]}}
  };
  const ids = Object.keys(rooms);
  const el = id => document.getElementById(id);
  const hasRoom = id => Object.hasOwn(rooms,id);
  const requested = new URL(location.href).searchParams.get('lang');
  let language = [requested,...(navigator.languages || [navigator.language])].map(x=>String(x).split('-')[0].toLowerCase()).find(x=>Object.hasOwn(copy,x)) || 'fr';
  const words = () => copy[language];
  const name = id => words().names[ids.indexOf(id)];
  const stage = el('stage'), pan = el('pan');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (matchMedia('(pointer: coarse)').matches) pan.setAttribute('data-tour-mobile-render','');
  const media = (id,file) => 'media/'+id+'/'+file+'.jpg';
  let current, viewer, mode = 'panorama', version = 0, timeout, posterReady = false, fallbackReason = false, warmImage, warmTimer;
  const nameOfEntry = () => location.hash.slice(1);
  const state = () => stage.dataset.state;
  function setState(next) {
    stage.dataset.state = next;
    if (next!=='loading') stage.removeAttribute('data-hold-view');
    stage.setAttribute('aria-busy',String(next==='loading'));
    pan.inert = next!=='ready';
    pan.tabIndex = next==='ready' ? 0 : -1;
    pan.setAttribute('aria-hidden',String(next!=='ready'));
    const msg = next==='error' ? words().failed : next==='loading' ? words().loading : next==='photo' && fallbackReason ? words().fallback : '';
    el('message-text').textContent = msg;
    el('message').hidden = !msg;
    el('retry').hidden = next!=='error';
    el('photo-toggle').textContent = mode==='photo' || next==='photo' ? words().panorama : words().photo;
    el('status').textContent = name(current)+'. '+(msg || (next==='photo' ? words().photo : words().position(ids.indexOf(current)+1,ids.length)));
  }
  function arrowButton(target, inScene) {
    const button = document.createElement('button');
    button.type = 'button';
    const arrow = document.createElement('span');
    arrow.setAttribute('aria-hidden','true');
    arrow.textContent = inScene ? '↑' : '→';
    button.append(arrow,document.createTextNode(name(target)));
    button.setAttribute('aria-label',words().to+' '+name(target));
    if (inScene) button.className = 'door';
    button.onclick = () => navigate(target,true);
    return button;
  }
  function updateLabels() {
    const w = words();
    document.documentElement.lang = language;
    document.title = name(current)+' · '+w.property+' · SALISEPP 360°';
    el('language').value = language;
    el('language').setAttribute('aria-label',w.language);
    el('property').textContent = w.property;
    el('room-name').textContent = name(current);
    el('position').textContent = w.position(ids.indexOf(current)+1,ids.length);
    el('adjacent-label').textContent = w.exits;
    el('select-label').textContent = w.select;
    el('back-label').textContent = w.back;
    el('back').disabled = !hasRoom(history.state?.previousRoom);
    el('back').setAttribute('aria-label',el('back').disabled ? w.back : w.back+' · '+name(history.state.previousRoom));
    el('exits').replaceChildren(...Object.keys(rooms[current].doors).map(id=>arrowButton(id,false)));
    el('room-select').replaceChildren(...ids.map(id=>new Option(name(id),id)));
    el('room-select').value = current;
    stage.setAttribute('aria-label',w.space+' · '+name(current));
    pan.setAttribute('aria-label',w.look);
    el('left').setAttribute('aria-label',w.left);
    el('right').setAttribute('aria-label',w.right);
    el('retry').textContent = w.retry;
    el('model').textContent = w.model;
    el('feedback').textContent = w.feedback;
    el('feedback').href = 'mailto:sepp@salisepp.ch?subject='+encodeURIComponent(w.subject);
  }
  function sceneDefinition(id) {
    const room = rooms[id];
    const hotSpots = Object.entries(room.doors).map(([target,[x,y]])=>{
      const dx=x-room.x, dy=y-room.y;
      return {
        yaw:Math.atan2(dx,dy)*180/Math.PI, pitch:Math.atan2(-.55,Math.hypot(dx,dy))*180/Math.PI,
        cssClass:'door-anchor', createTooltipFunc:node=>node.append(arrowButton(target,true))
      };
    });
    return {type:'cubemap', cubeMap:['f','r','b','l','u','d'].map(face=>media(id,face)), hotSpots};
  }
  function destroyViewer() {
    const old = viewer;
    viewer = null;
    old?.destroy();
    pan.replaceChildren();
  }
  function warmAdjacentPoster() {
    clearTimeout(warmTimer);
    if (mode==='photo' || navigator.connection?.saveData || /(^|-)2g|3g/.test(navigator.connection?.effectiveType || '')) return;
    const adjacent = Object.keys(rooms[current].doors).find(id=>id!==history.state?.previousRoom);
    if (!adjacent) return;
    // At most one same-origin poster. No cube textures or private data are prefetched.
    warmTimer = setTimeout(()=>{
      if (document.hidden || state()!=='ready') return;
      warmImage = new Image();
      warmImage.fetchPriority = 'low';
      warmImage.src = media(adjacent,'poster');
    },600);
  }
  function photo(reason) {
    clearTimeout(timeout);
    stage.removeAttribute('data-hold-view');
    destroyViewer();
    fallbackReason = reason;
    mode = 'photo';
    setState(posterReady ? 'photo' : el('poster').complete ? 'error' : 'loading');
  }
  function openRoom(id,from) {
    const serial = ++version;
    const wasReady = state()==='ready';
    clearTimeout(timeout);
    clearTimeout(warmTimer);
    warmImage = null;
    if (!wasReady || mode==='photo') destroyViewer();
    stage.toggleAttribute('data-hold-view',Boolean(wasReady && viewer));
    current = id;
    fallbackReason = false;
    posterReady = false;
    updateLabels();
    setState('loading');
    const poster = el('poster');
    const posterLoaded = () => {
      if (serial!==version) return;
      posterReady = poster.naturalWidth>0;
      if (mode==='photo') setState(posterReady ? 'photo' : 'error');
    };
    poster.onload = poster.onerror = posterLoaded;
    poster.alt = words().desc[ids.indexOf(id)];
    poster.src = media(id,'poster');
    if (poster.complete) posterLoaded();
    if (mode==='photo') return;
    const entryYaw = from==='kitchen' && id==='living' ? -109 : from==='living' && id==='entrance' ? 180 : rooms[id].yaw;
    const fieldOfView = matchMedia('(max-width:620px)').matches ? 78 : 96;
    try {
      timeout = setTimeout(()=>photo(true),18000);
      if (viewer) {
        viewer.loadScene(id,-3,entryYaw,fieldOfView);
        return;
      }
      const scenes = Object.fromEntries(ids.map(key=>[key,sceneDefinition(key)]));
      scenes[id].yaw = entryYaw;
      const instance = window.pannellum.viewer(pan,{
        default:{firstScene:id,autoLoad:true,showControls:false,showFullscreenCtrl:false,sceneFadeDuration:0,
          pitch:-3,hfov:fieldOfView,minHfov:45,maxHfov:110,mouseZoom:'fullscreenonly',escapeHTML:true},
        scenes
      });
      viewer = instance;
      instance.on('load',()=>{
        if (viewer!==instance || instance.getScene()!==current) return;
        clearTimeout(timeout);
        setState('ready');
        warmAdjacentPoster();
      });
      instance.on('error',()=>{ if (viewer===instance) photo(true); });
    } catch { photo(true); }
  }
  function navigate(id,focusHeading) {
    if (!hasRoom(id) || id===current) return;
    const previousRoom = current;
    const url = new URL(location.href);
    url.hash = id;
    history.pushState({previousRoom},'',url);
    openRoom(id,previousRoom);
    if (focusHeading) el('room-name').focus({preventScroll:true});
  }
  el('room-select').onchange = event=>navigate(event.target.value,false);
  el('back').onclick = ()=>{ if (hasRoom(history.state?.previousRoom)) history.back(); };
  window.addEventListener('popstate',()=>{
    const id = hasRoom(nameOfEntry()) ? nameOfEntry() : 'entrance';
    openRoom(id,current);
    el('room-name').focus({preventScroll:true});
  });
  el('photo-toggle').onclick = ()=>{
    if (mode==='panorama') photo(false);
    else { mode='panorama'; openRoom(current); }
  };
  el('retry').onclick = ()=>openRoom(current);
  el('language').onchange = event=>{
    language = event.target.value;
    const url = new URL(location.href);
    url.searchParams.set('lang',language);
    history.replaceState(history.state,'',url);
    destroyViewer();
    openRoom(current);
  };
  for (const [key,delta] of [['left',-30],['right',30]]) {
    el(key).onclick = ()=>viewer?.setYaw(viewer.getYaw()+delta,reduced.matches ? 0 : 160);
  }
  pan.addEventListener('webglcontextlost',()=>{
    const lost = viewer;
    queueMicrotask(()=>{ if (lost && viewer===lost) photo(true); });
  },true);
  const initial = hasRoom(nameOfEntry()) ? nameOfEntry() : 'entrance';
  openRoom(initial);
})();
