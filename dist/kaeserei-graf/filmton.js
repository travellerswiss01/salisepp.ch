'use strict';
// Die Filmspur bleibt beim Scrollen und Wechseln der Ansicht durchgehend dieselbe.
const shopTrack=(()=>{
  const audio=q('#filmTon');
  let ready=false,wanted=true,away=false,asking=false,blocked=false,attempt=0;
  let cinemaPause=false;
  const allowed=()=>ready&&wanted&&!cinemaPause&&!away&&!document.hidden;
  // Der Ländler hat seinen eigenen Takt. Ein Filmschnitt oder ein Seitenwechsel setzt ihn nicht zurück.
  function stop(){
    ++attempt;asking=false;
    audio.pause();
  }
  function play(gesture=false){
    if(!allowed()){stop();return}
    if(!audio.paused||asking||(blocked&&!gesture))return;
    const token=++attempt;
    asking=true;
    audio.muted=false;
    const denied=()=>{if(token===attempt){asking=false;blocked=true}};
    try{
      const p=audio.play();
      if(p)p.then(()=>{
        if(token!==attempt)return;
        asking=false;blocked=false;
        if(!allowed())stop();
      },denied);
      else asking=false;
    }catch{denied()}
  }
  function start(){
    if(ready)return;
    ready=true;
    function unlock(e){
      if(!e.isTrusted||!allowed()||!audio.paused)return;
      if(e.type==='keydown'&&!['Enter',' '].includes(e.key))return;
      if(e.target.closest?.('#stopInk,#screenPlay,#auftaktPause'))return;
      play(true);
    }
    for(const ev of ['click','keydown','touchend'])document.addEventListener(ev,unlock,{capture:true,passive:true});
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden)stop();else{away=false;play(true)}
    });
    window.addEventListener('pagehide',()=>{away=true;stop()});
    window.addEventListener('pageshow',()=>{away=false;play()});
    document.addEventListener('resume',()=>{away=false;play(true)});
    audio.addEventListener('ended',()=>{audio.currentTime=0;play()});
    audio.addEventListener('playing',()=>{blocked=false;if(!allowed())stop()});
    play();
  }
  return {
    start,
    enable(value){wanted=value;value?play(true):stop()},
    theatre(paused){cinemaPause=paused;paused?stop():play(true)}
  };
})();
