/* Chantal Studio · mono equirectangular player. No network request for local video. */
(() => {
  'use strict';
  const instances = new WeakMap();
  const labels = {
    de: ['360°-Kino','Eigenes 360°-Video öffnen','Deine Datei bleibt auf diesem Gerät. Wähle eine 360°-Aufnahme im Format 2:1, möglichst als MP4.','Abspielen','Pause','Ton aus','Ton an','Lautstärke','Blick zentrieren','Vollbild','Vollbild verlassen','Wische oder nutze die Pfeiltasten, um dich umzusehen.','Andere Datei','Abspielposition','Video wird geladen …','Video nicht verfügbar. Prüfe Quelle, Verbindung und Videoformat.','360° ist auf diesem Gerät nicht verfügbar. Das Video läuft in der flachen Ansicht.','Bitte wähle eine Videodatei.','Erneut versuchen','Die Wiedergabe wurde angehalten. Tippe auf Abspielen.','Beenden','Live'],
    en: ['360° cinema','Open your own 360° video','Your file stays on this device. Choose a 2:1 panoramic video, preferably MP4.','Play','Pause','Mute','Unmute','Volume','Recenter view','Full screen','Exit full screen','Swipe or use the arrow keys to look around.','Change file','Playback position','Loading video …','Video unavailable. Check the source, connection and video format.','360° is unavailable on this device. Showing the flat video.','Please choose a video file.','Try again','Playback paused. Press play to continue.','Close','Live'],
    fr: ['Cinéma à 360°','Ouvrir ma vidéo à 360°','Votre fichier reste sur cet appareil. Choisissez une vidéo panoramique au format 2:1, de préférence en MP4.','Lire','Pause','Couper le son','Activer le son','Volume','Recentrer la vue','Plein écran','Quitter le plein écran','Balayez l’écran ou utilisez les flèches pour explorer la scène.','Changer de vidéo','Position de lecture','Chargement de la vidéo …','Vidéo indisponible. Vérifiez la source, la connexion et le format vidéo.','La vue à 360° est indisponible sur cet appareil. Lecture à plat.','Veuillez choisir une vidéo.','Réessayer','Lecture en pause. Appuyez sur lecture pour continuer.','Fermer','En direct'],
    it: ['Cinema a 360°','Apri il tuo video a 360°','Il file resta su questo dispositivo. Scegli un video panoramico in formato 2:1, preferibilmente MP4.','Riproduci','Pausa','Disattiva audio','Attiva audio','Volume','Ricentra','Schermo intero','Esci da schermo intero','Scorri o usa i tasti freccia per guardarti intorno.','Cambia file','Posizione','Caricamento video …','Video non disponibile. Controlla la fonte, la connessione e il formato video.','Vista a 360° non disponibile su questo dispositivo. Riproduzione in modalità piana.','Scegli un file video.','Riprova','Riproduzione in pausa. Premi Riproduci per continuare.','Chiudi','In diretta']
  };
  const path = {
    play:'M7 4L20 12 7 20Z',pause:'M7 4V20M17 4V20',
    mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',
    sound:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18',
    reset:'M12 2V7M12 17V22M2 12H7M17 12H22M12 4A8 8 0 1 1 11.99 4M12 11V13',
    full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
    close:'M3 9H9V3M15 3V9H21M21 15H15V21M9 21V15H3',
    open:'M3 7V5H9L12 8H21V19H3ZM8 13H16M12 10V16'
  };
  const icon = name => '<svg aria-hidden="true" focusable="false" width="22" height="22" viewBox="0 0 24 24" fill="'+(name==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+path[name]+'"/></svg>';
  function safeLink(raw) {
    try {
      if (!raw || typeof raw !== 'string' || !raw.trim()) return '';
      const u = new URL(raw, document.baseURI);
      return u.protocol === 'https:' && !u.username && !u.password ? u.href : '';
    } catch {return '';}
  }
  let hlsScript;
  function hlsLibrary() {
    if (window.Hls) return Promise.resolve(window.Hls);
    if (!hlsScript) hlsScript = new Promise((resolve,reject)=>{
      const s=document.createElement('script');
      const fail=()=>{clearTimeout(timer);s.remove();hlsScript=null;reject(new Error('HLS'));};
      const timer=setTimeout(fail,15000);
      s.src='https://cdn.jsdelivr.net/npm/hls.js@1.6.13/dist/hls.min.js';
      s.crossOrigin='anonymous';s.referrerPolicy='no-referrer';
      s.onload=()=>{clearTimeout(timer);if(window.Hls)resolve(window.Hls);else fail();};
      s.onerror=fail; document.head.append(s);
    });
    return hlsScript;
  }
  function projection(canvas) {
    const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false});
    if(!gl)return null;
    const program=gl.createProgram();
    function shader(type,code) {
      const sh=gl.createShader(type);
      gl.shaderSource(sh,code);gl.compileShader(sh);
      const ok=gl.getShaderParameter(sh,gl.COMPILE_STATUS);
      if(ok) gl.attachShader(program,sh);
      gl.deleteShader(sh);return ok;
    }
    const ok=shader(gl.VERTEX_SHADER,'attribute vec2 p; varying mediump vec2 uv; void main(){ uv=p;gl_Position=vec4(p,0.,1.); }')
      && shader(gl.FRAGMENT_SHADER,`
        #ifdef GL_FRAGMENT_PRECISION_HIGH
        precision highp float;
        #else
        precision mediump float;
        #endif
        varying mediump vec2 uv;
        uniform sampler2D movie;
        uniform vec3 view;
        void main(){
          float x=uv.x*view.z*0.75;
          float y=uv.y*0.75;
          float z=cos(view.y)-y*sin(view.y);
          y=sin(view.y)+y*cos(view.y);
          float u=fract(0.5+(atan(x,z)+view.x)/6.28318530718);
          float v=0.5-atan(y,length(vec2(x,z)))/3.14159265359;
          gl_FragColor=texture2D(movie,vec2(u,v));
        }`);
    if(ok)gl.linkProgram(program);
    if(!ok||!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return null;}
    gl.useProgram(program);
    const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const a=gl.getAttribLocation(program,'p'),view=gl.getUniformLocation(program,'view');
    gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
    for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
    for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
    gl.uniform1i(gl.getUniformLocation(program,'movie'),0);
    const max=gl.getParameter(gl.MAX_TEXTURE_SIZE);let width=0,height=0;
    return {
      draw(video,yaw,pitch,update) {
        if(gl.isContextLost()||video.videoWidth>max||video.videoHeight>max)return false;
        if(update||width!==video.videoWidth||height!==video.videoHeight){
          const changed=width!==video.videoWidth||height!==video.videoHeight;
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,video);
          if(changed&&gl.getError()!==gl.NO_ERROR)return false;
          width=video.videoWidth;height=video.videoHeight;
        }
        gl.viewport(0,0,canvas.width,canvas.height);
        gl.uniform3f(view,yaw,pitch,canvas.width/canvas.height);
        gl.drawArrays(gl.TRIANGLES,0,3);return true;
      },
      destroy(){gl.deleteTexture(tex);gl.deleteBuffer(buf);gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext();}
    };
  }
  function mount(el,options={}) {
    instances.get(el)?.();
    const lang=Object.hasOwn(labels,options.lang)?options.lang:'de', l=labels[lang];
    const local=!options.src, remote=safeLink(options.src), poster=local?'':safeLink(options.poster);
    const root=document.createElement('section');
    root.lang=lang;root.className='cs-sphere';root.setAttribute('aria-label',options.title||l[0]);
    root.innerHTML=`
      <div class="cs-view">
        <video playsinline preload="none" disablepictureinpicture crossorigin="anonymous"></video>
        <canvas aria-label="${l[11]}" tabindex="0" role="application"></canvas>
        <div class="cs-cover">
          <div class="cs-badge" aria-hidden="true">360°</div>
          <strong></strong><p></p><button type="button" class="cs-start"></button>
        </div>
      </div>
      <div class="cs-bar" hidden>
        <button type="button" class="cs-play"></button>
        <span class="cs-time"></span><input type="range" min="0" max="1" value="0" step="0.1" class="cs-seek" aria-label="${l[13]}" hidden>
        <button type="button" class="cs-audio"></button><input type="range" class="cs-volume" min="0" max="1" value="1" step="0.05" aria-label="${l[7]}">
        <button type="button" class="cs-center"></button>
        <button type="button" class="cs-screen"></button>
      </div>
      <div class="cs-note"><span role="status"></span><button type="button" class="cs-change" hidden>${l[12]}</button></div>
      <input class="cs-file" type="file" accept="video/*,.mp4,.mov,.webm,.m4v" hidden>
    `;
    el.replaceChildren(root);
    const q=s=>root.querySelector(s), view=q('.cs-view'),video=q('video'),canvas=q('canvas'),cover=q('.cs-cover'),start=q('.cs-start'),bar=q('.cs-bar'),time=q('.cs-time'),seek=q('.cs-seek'),volume=q('.cs-volume'),status=q('[role=status]'),file=q('.cs-file'),change=q('.cs-change'),play=q('.cs-play'),center=q('.cs-center'),audio=q('.cs-audio'),screen=q('.cs-screen');
    const events=new AbortController(),on=(target,event,fn)=>target.addEventListener(event,fn,{signal:events.signal});
    const describe=(btn,name,text)=>{btn.title=text;btn.setAttribute('aria-label',text);btn.innerHTML=icon(name);};
    let frame=0,paint=0,projector=null,flat=false,yaw=0,pitch=0,drag=null,owned='',hls=null,attempt=0,active=false,failed=false,dead=false,live=false;
    const hasRVFC=typeof video.requestVideoFrameCallback==='function';
    function point(x,y){yaw=x%(Math.PI*2);pitch=Math.max(-1.54,Math.min(1.54,y));queuePaint();}
    function stopLoop(){
      if(frame)hasRVFC ? video.cancelVideoFrameCallback(frame) : cancelAnimationFrame(frame);
      frame=0;cancelAnimationFrame(paint);paint=0;
    }
    function flatten(){
      if(dead||flat)return;
      flat=true;stopLoop();projector?.destroy();projector=null;root.classList.add('cs-flat');
      canvas.hidden=true;center.hidden=true;status.textContent=l[16];
    }
    function draw(update=true){
      if(!active||dead||failed||flat||video.readyState<2||!video.videoWidth)return;
      try{
        projector ||= projection(canvas);
        if(!projector||!projector.draw(video,yaw,pitch,update))flatten();
      }catch{flatten();}
    }
    function loop(){
      if(dead||failed||flat||frame||video.paused||!active)return;
      const next=()=>{frame=0;draw();loop();};
      frame=hasRVFC ? video.requestVideoFrameCallback(next) : requestAnimationFrame(next);
    }
    function queuePaint(){if(!paint)paint=requestAnimationFrame(()=>{paint=0;draw(false);});}
    function resize(){
      const w=view.clientWidth,h=view.clientHeight;
      if(w>0&&h>0){
        const d=Math.min(window.devicePixelRatio||1,2,2048/Math.max(w,h));
        canvas.width=Math.max(1,Math.round(w*d));canvas.height=Math.max(1,Math.round(h*d));
        queuePaint();
      }
    }
    const ro=window.ResizeObserver?new ResizeObserver(resize):null;
    ro?.observe(view);on(window,'resize',resize);
    on(canvas,'webglcontextlost',flatten);
    on(canvas,'pointerdown',e=>{
      if(e.button!==0||drag)return;
      canvas.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};canvas.focus({preventScroll:true});
    });
    on(canvas,'pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const k=1.6/Math.max(1,view.clientHeight);
      point(drag.yaw+(drag.x-e.clientX)*k,drag.pitch+(e.clientY-drag.y)*k);
    });
    on(canvas,'lostpointercapture',()=>{drag=null;});
    on(canvas,'keydown',e=>{
      const dir={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]};
      if(Object.hasOwn(dir,e.key)){e.preventDefault();point(yaw+dir[e.key][0],pitch+dir[e.key][1]);}
      if(e.key==='Home'){e.preventDefault();point(0,0);}
      if(e.key===' '){e.preventDefault();play.click();}
    });
    describe(center,'reset',l[8]);on(center,'click',()=>point(0,0));
    const full=()=>document.fullscreenElement===root||root.classList.contains('cs-expanded');
    function syncScreen(){describe(screen,full()?'close':'full',l[full()?10:9]);resize();}
    function exit(){
      if(document.fullscreenElement===root)document.exitFullscreen().catch(()=>{});
      root.classList.remove('cs-expanded');syncScreen();
    }
    on(screen,'click',async()=>{
      if(full())return exit();
      try{
        if(!root.requestFullscreen)throw new Error();
        await root.requestFullscreen();
      }catch{if(!dead&&active)root.classList.add('cs-expanded');}
      if(!dead)syncScreen();
    });
    on(document,'fullscreenchange',syncScreen);
    on(document,'keydown',e=>{if(e.key==='Escape'&&full())exit();});
    function sound(){
      const mute=video.muted||video.volume===0;
      describe(audio,mute?'mute':'sound',l[mute?6:5]);volume.value=mute?0:video.volume;
    }
    on(audio,'click',()=>{
      if(!video.volume){video.volume=1;video.muted=false;}else video.muted=!video.muted;
      sound();
    });
    on(volume,'input',()=>{video.volume=Number(volume.value);video.muted=video.volume===0;sound();});
    on(video,'volumechange',sound);
    const clock=v=>Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0');
    function progress(){
      if(!active)return;
      const finite=Number.isFinite(video.duration)&&video.duration>0;
      seek.hidden=live||!finite;
      if(!seek.hidden){
        seek.max=String(video.duration);seek.value=video.currentTime;
        seek.setAttribute('aria-valuetext',clock(video.currentTime)+' / '+clock(video.duration));
      }
      time.textContent=live||video.duration===Infinity?l[21]:clock(video.currentTime);
    }
    on(seek,'input',()=>{if(!seek.hidden)video.currentTime=Number(seek.value);});
    on(video,'timeupdate',progress);on(video,'durationchange',progress);
    const hint=()=>{if(active&&!failed)status.textContent=flat?l[16]:l[11];};
    function syncPlay(){describe(play,video.paused?'play':'pause',l[video.paused?3:4]);}
    on(video,'playing',()=>{hint();syncPlay();loop();});
    on(video,'play',syncPlay);
    on(video,'pause',()=>{stopLoop();syncPlay();draw();});
    on(video,'ended',syncPlay);
    on(video,'loadeddata',()=>{draw();progress();hint();});
    on(video,'seeked',()=>draw());
    on(video,'waiting',()=>{if(active&&!failed)status.textContent=l[14];});
    function clear(){
      attempt++;active=false;stopLoop();hls?.destroy();hls=null;
      video.pause();video.removeAttribute('src');video.load();
      if(owned)URL.revokeObjectURL(owned);
      owned='';live=false;time.textContent='';seek.hidden=true;
    }
    function landing(msg=''){
      root.classList.add('cs-idle');bar.hidden=true;cover.hidden=false;change.hidden=true;
      canvas.tabIndex=-1;
      q('.cs-cover strong').textContent=options.title||l[0];
      q('.cs-cover p').textContent=msg||(local?l[2]:l[11]);
      start.innerHTML=icon(local?'open':'play')+'<span>'+l[local?1:msg?18:3]+'</span>';
      if(poster&&!local)video.poster=poster;
      status.textContent='';
    }
    function error(){
      if(!active||dead||failed)return;
      failed=true;if(full())exit();clear();landing(l[15]);start.focus({preventScroll:true});
    }
    on(video,'error',()=>{if(video.error)error();});
    async function resume(){
      const ticket=attempt;
      try{await video.play();}
      catch(e){
        if(dead||!active||ticket!==attempt||e.name==='AbortError')return;
        if(e.name==='NotAllowedError'){status.textContent=l[19];syncPlay();}
        else error();
      }
    }
    on(play,'click',()=>video.paused?resume():video.pause());
    async function open(chosen){
      clear();active=true;failed=false;yaw=pitch=0;
      const ticket=attempt;
      cover.hidden=true;bar.hidden=false;change.hidden=!local;
      root.classList.remove('cs-idle');canvas.tabIndex=0;
      video.removeAttribute('poster');status.textContent=l[14];resize();
      play.focus({preventScroll:true});syncPlay();
      if(chosen)owned=URL.createObjectURL(chosen);
      const src=owned||remote;
      if(!src)return error();
      const playlist=!local&&(options.hls===true||/\.m3u8(?:[?#]|$)/i.test(src));
      if(playlist&&!video.canPlayType('application/vnd.apple.mpegurl')){
        try{
          const Hls=await hlsLibrary();
          if(dead||ticket!==attempt)return;
          if(!Hls.isSupported())return error();
          hls=new Hls({maxBufferLength:15,backBufferLength:20});
          hls.on(Hls.Events.ERROR,(_,data)=>{if(data.fatal&&ticket===attempt)error();});
          hls.on(Hls.Events.LEVEL_LOADED,(_,data)=>{if(ticket===attempt){live=!!data.details.live;progress();}});
          hls.loadSource(src);hls.attachMedia(video);
        }catch{if(ticket===attempt)error();return;}
      }else video.src=src;
      resume();
    }
    on(file,'change',()=>{
      const f=file.files[0];file.value='';
      if(!local||!f)return;
      if(!f.size||(!f.type.startsWith('video/')&&!/\.(mp4|mov|webm|m4v)$/i.test(f.name))){
        if(active)status.textContent=l[17];else landing(l[17]);return;
      }
      open(f);
    });
    on(start,'click',()=>local?file.click():open());
    on(change,'click',()=>file.click());
    landing();syncScreen();sound();syncPlay();
    function teardown(){
      if(dead)return;dead=true;events.abort();ro?.disconnect();
      if(full())exit();
      clear();projector?.destroy();root.remove();instances.delete(el);
    }
    instances.set(el,teardown);return teardown;
  }
  window.SphereStudio=Object.freeze({mount});
})();
