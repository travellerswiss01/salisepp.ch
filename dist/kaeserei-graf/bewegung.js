'use strict';
const cinema=q('#theatre'), screen=q('#screen');
const shopMotion=(()=>{

  const mediaURL=path=>typeof localAsset==='function'?localAsset(path):path;
  const clips=[
    ['auftakt','auftaktPause','Film abspielen','Film anhalten'],
    ['wheel','rollPlay','Film abspielen','Film anhalten'],
    ['fondue','steamToggle','Dampf abspielen','Dampf anhalten'],
    ['linienfilm',null]
  ].map(([id,button,play,pause])=>({
    video:q('#'+id), control:button?q('#'+button):null, play, pause,
    enabled:true, running:false, pending:false, alt:false,
    still:null, ticket:0, guard:0, caption:''
  }));
  let started=false,away=false,raf=0;
  const compact=()=>innerWidth<=950||navigator.connection?.saveData||matchMedia('(pointer:coarse)').matches;

  function refreshMotionControl(){
    const active=clips.some(c=>c.enabled);
    document.body.classList.toggle('dampfPause',!active);
    q('#stopInk').textContent=active
      ?L('Animationen anhalten','Pause animations','Suspendre les animations','Ferma le animazioni')
      :L('Animationen fortsetzen','Resume animations','Reprendre les animations','Riprendi le animazioni');
  }
  function controls(c){
    if(!c.control)return;
    const label=tr(c.enabled?c.pause:c.play);
    if(c.caption!==label){
      c.control.setAttribute('aria-pressed',String(!c.enabled));
      c.control.innerHTML=svg(c.enabled?'pause':'repeat');
      c.control.setAttribute('aria-label',label);
      refreshMotionControl();
      c.caption=label;
    }
  }

  function prepare(c){
    const v=c.video;
    if(v.hasAttribute('src'))return;
    v.preload='auto';v.autoplay=true;
    v.src=mediaURL(compact()&&v.dataset.small?v.dataset.small:v.dataset.clip);
  }
  function removeAlt(c){
    if(c.still){
      c.still.onload=c.still.onerror=null;
      c.still.remove();
      c.still=null;
    }
  }
  function stop(c){
    const v=c.video;
    if(c.running||c.pending||c.still||!v.paused||v.autoplay){
      ++c.ticket;
      clearTimeout(c.guard);
      c.running=c.pending=false;c.frozen=0;
      v.autoplay=false;
      v.pause();
      v.muted=true;
      removeAlt(c);
      if(v.id==='linienfilm'&&c.alt)signatureMotion.enable(false);
    }
    controls(c);
  }

  // Bei gesperrtem Videostart laufen die gleichen Bilder als stumme WebP-Animation.
  function alternative(c){
    if(!c.running||c.still)return;
    const v=c.video;
    ++c.ticket;
    clearTimeout(c.guard);
    c.pending=false;
    c.alt=true;
    v.autoplay=false;
    v.pause();
    v.muted=true;
    if(v.id==='linienfilm'){
      v.parentElement.classList.add('inkBackup');
      signatureMotion.enable(true);
      return;
    }
    const img=c.still=new Image();
    img.className='motion-frame';img.loading='eager';img.decoding='async';
    img.alt='';
    img.setAttribute('aria-hidden','true');
    img.onload=()=>{if(c.still===img&&c.running)v.after(img)};
    img.onerror=()=>{
      if(c.still!==img)return;
      removeAlt(c);c.alt=false;c.running=false;
      const token=c.ticket;
      clearTimeout(c.guard);
      c.guard=setTimeout(()=>{if(c.enabled&&c.ticket===token&&!document.hidden)sync()},2400);
    };
    img.src=mediaURL(v.dataset.motion);
    controls(c);
  }
  function run(c){
    const v=c.video;
    c.running=true;
    if(c.alt){if(v.id==='linienfilm')signatureMotion.enable(true);else alternative(c);return}
    prepare(c);
    if(v.ended)v.currentTime=0;
    if(!c.pending&&(v.paused||v.ended)){
      const token=++c.ticket;
      c.pending=true;
      v.autoplay=true;
      const failed=()=>{
        if(token!==c.ticket||!c.running)return;
        c.pending=false;
        if(!v.paused&&!v.error)return;
        alternative(c);
      };
      try{
        const result=v.play();
        result?.then(()=>{if(token===c.ticket)c.pending=false},failed);
        clearTimeout(c.guard);
        c.guard=setTimeout(()=>{
          if(token===c.ticket&&c.running&&(v.error||v.paused||(!v.currentTime||v.readyState<2)))alternative(c);
        },3200);
      }catch{failed()}
    }
    controls(c);
  }
  function toggle(c){
    c.enabled=!c.enabled;
    if(!c.enabled)stop(c);
    else {c.alt=false;sync()}
    controls(c);
  }

  function sync(){
    if(!started)return;
    // Alle Schleifen laufen gleichzeitig. Scrollen wechselt nur den Bildausschnitt.
    const live=!document.hidden&&!away&&!cinema.open&&!q('#home').hidden;
    clips.forEach(c=>{
      if(!live||!c.enabled){stop(c);return}
      run(c);
    });
  }
  function schedule(){
    if(!raf)raf=requestAnimationFrame(()=>{raf=0;sync()});
  }
  // Ein kurzer Übergang kaschiert den Sprung zum ersten Bild der 3D-Szene.
  function softenCut(c){
    const v=c.video;
    if(!v.requestVideoFrameCallback)return;
    let callback=0,previous=0,repeat=false;
    const frame=(_,info)=>{
      callback=0;
      if(!c.running||v.paused||c.alt)return;
      const t=info.mediaTime;
      if(t+.3<previous)repeat=true;
      previous=t;
      const edge=Math.min(v.duration-t,repeat?t+.035:1);
      const opacity=Number.isFinite(edge)&&edge<.28 ? String(Math.max(.04,edge/.28)) : '';
      if(v.style.opacity!==opacity)v.style.opacity=opacity;
      callback=v.requestVideoFrameCallback(frame);
    };
    v.addEventListener('playing',()=>{
      if(!callback)callback=v.requestVideoFrameCallback(frame);
    });
    v.addEventListener('pause',()=>{
      if(callback)v.cancelVideoFrameCallback?.(callback);
      callback=0;
      v.style.opacity='';
    });
  }
  function start(){
    if(started)return;
    started=true;
    shopTrack.start();
    for(const c of clips){
      const v=c.video;
      v.controls=false;
      v.setAttribute('muted','');
      v.autoplay=true;
      v.disablePictureInPicture=true;
      v.defaultMuted=true;
      v.muted=true;
      v.playsInline=true;
      v.loop=true;
      if(c.control)c.control.onclick=()=>{toggle(c);if(v.id==='auftakt')shopTrack.enable(c.enabled)};
      v.addEventListener('playing',()=>{
        if(!c.running||c.alt){v.pause();return}
        c.pending=false;clearTimeout(c.guard);
      });
      v.addEventListener('ended',()=>{
        if(c.running&&!c.alt&&!document.hidden&&!away){v.currentTime=0;c.pending=false;sync()}
      });
      v.addEventListener('error',()=>{if(c.running&&!c.alt)alternative(c)});
      v.addEventListener('pause',()=>{
        if(!c.running||c.alt||document.hidden||away)return;
        const token=c.ticket;
        setTimeout(()=>{
          if(token!==c.ticket||!c.running||!v.paused||c.alt)return;
          if(v.ended){v.currentTime=0;c.pending=false;sync()}
          else if(!document.hidden&&!away&&!cinema.open)alternative(c);
        },300);
      });
    }
    softenCut(clips[1]);

    q('#stopInk').onclick=()=>{
      const enable=!clips.some(c=>c.enabled);
      for(const c of clips)c.enabled=enable;
      shopTrack.enable(enable);
      refreshMotionControl();
      sync();
    };
    const intro=clips[0].video, progress=q('.filmline i');
    const ending=q('.filmend');
    q('#rang').textContent=L('3. Platz','3rd place','3ᵉ place','3° posto');
    // Neben dem gezeichneten Logo gehört der Abspann den beiden Käsern.
    function titles(){
      if(!intro.duration)return;
      ending.classList.toggle('appears',intro.currentTime>=18.40&&intro.currentTime<23.96);
    }
    intro.addEventListener('seeked',titles);
    intro.addEventListener('timeupdate',()=>{
      titles();
      if(intro.duration)progress.style.transform='scaleX('+intro.currentTime/intro.duration+')';
    });
    const observer=new MutationObserver(sync);
    for(const dialog of [panel,loupe,cinema])observer.observe(dialog,{attributes:true,attributeFilter:['open']});
    if('ResizeObserver' in window){
      const sizes=new ResizeObserver(schedule);
      for(const c of clips)sizes.observe(c.video);
    }
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule,{passive:true});
    window.visualViewport?.addEventListener('resize',schedule,{passive:true});
    window.addEventListener('focus',()=>{if(!document.hidden){away=false;sync();schedule()}});
    document.addEventListener('resume',()=>{away=false;continueCinema();sync();schedule()});
    window.addEventListener('pageshow',()=>{away=false;continueCinema();sync();schedule()});
    window.addEventListener('pagehide',()=>{away=true;screen.pause();sync()});
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden)screen.pause();else{away=false;continueCinema()}
      sync();schedule();
    });
    // Ein Player kann nach einem Tabwechsel pausieren, ohne ein weiteres 'playing' zu senden.
    setInterval(()=>{
      if(away||document.hidden)return;
      if(cinema.open){continueCinema();return}
      if(q('#home').hidden)return;
      for(const c of clips){
        const v=c.video;
        if(!c.enabled||c.alt){c.frozen=0;continue}
        if(!c.running){if(!c.still)run(c);continue}
        c.frozen=v.currentTime===c.last?1+(c.frozen||0):0;
        c.last=v.currentTime;
        if(c.frozen>=4)alternative(c);
        else if(v.paused&&!c.pending)run(c);
      }
    },1200);
    sync();
    schedule();
  }
  return {start,sync};
})();
