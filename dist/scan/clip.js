/* Silent, on-device property film. The only recorded track comes from
   a canvas with the three selected views. Never request media permissions. */
(() => {
  'use strict';
  const formats=()=>{
    if(!window.MediaRecorder||!window.HTMLCanvasElement?.prototype.captureStream)return [];
    return ['video/mp4;codecs=avc1.42E020','video/mp4;codecs=avc1.4D4020',
      'video/mp4','video/webm;codecs=vp8','video/webm;codecs=vp9','video/webm']
      .filter(t=>MediaRecorder.isTypeSupported?.(t));
  };
  window.clipSupport=()=>formats().length>0;
  const clean=v=>Array.from(String(v||'').replace(/[\x00-\x1f\s]+/g,' ').trim()).slice(0,55).join('');
  const clamp=x=>Math.max(0,Math.min(x,1));
  function ease(t){const x=clamp(t);return x*x*(3-2*x)}
  const abort=()=>new DOMException('Videoexport unterbrochen.','AbortError');

  function renderer(g,photos,title,agency,contact,demo){
    const W=1280,H=800;
    const shade=g.createLinearGradient(0,375,0,H);
    shade.addColorStop(0,'rgba(9,24,28,0)');shade.addColorStop(1,'rgba(9,24,28,.85)');
    function view(index,t){
      const p=photos[index],k=clamp((t-index*4+.34)/4.68);
      // The window moves inside the source. One scale for both axes.
      const z=1.008+.053*(index===1?1-k:k),s=Math.max(W/p.width,H/p.height)*z;
      const w=W/s,h=H/s;
      const dx=(p.width-w)*(.37+.26*(index===2?1-k:k));
      g.drawImage(p,dx,(p.height-h)/2,w,h,0,0,W,H);
    }
    function line(text,y,size,weight,family){
      g.font=weight+' '+size+'px '+family;
      const width=g.measureText(text).width;
      if(width>1140)g.font=weight+' '+Math.max(22,Math.floor(size*1140/width))+'px '+family;
      g.fillStyle='#fffcf6';g.fillText(text,66,y,1140);
    }
    function caption(main,secondary,alpha){
      if(alpha<=0)return;
      g.globalAlpha=alpha;g.fillStyle=shade;g.fillRect(0,375,W,H-375);
      const base=secondary?675:718;
      g.fillStyle='#efd4aa';g.fillRect(69,base-85,64,3);
      line(main,base,63,400,'Fraunces, Folio, Georgia, serif');
      if(secondary)line(secondary,728,30,400,'DM, Arial, sans-serif');
      g.globalAlpha=1;
    }
    return t=>{
      const i=t<4?0:t<8?1:2;
      if(i&&t-i*4<.55){
        view(i-1,t);g.globalAlpha=ease((t-i*4)/.55);
        view(i,t);g.globalAlpha=1;
      }else view(i,t);
      caption(title,agency,1-ease((t-3.1)/.7));
      if(agency||contact)caption(agency||title,contact,ease((t-8.8)/.75));
      if(demo){
        g.fillStyle='rgba(15,35,39,.79)';g.fillRect(W-176,45,115,43);
        g.font='700 21px DM, Arial, sans-serif';g.fillStyle='#fff';g.fillText('DEMO',W-149,74);
      }
    };
  }

  window.makeClip=async({photos,title,agency,contact,demo=false,progress=()=>{},signal})=>{
    if(!photos||photos.length!==3||!photos.every(p=>p?.width&&p?.height))
      throw Error('Bitte drei Ansichten wählen.');
    if(signal?.aborted||document.hidden)throw abort();
    const available=formats();
    if(!available.length)throw Error('Dieser Browser unterstützt keinen Videoexport.');
    const small=(navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4;
    const canvas=document.createElement('canvas');
    canvas.width=small?960:1280;canvas.height=small?600:800;
    const g=canvas.getContext('2d',{alpha:false});
    if(!g)throw Error('Zu wenig Speicher für das Video.');
    if(small)g.scale(.75,.75);
    g.imageSmoothingQuality='medium';
    const paint=renderer(g,photos,clean(title)||'Raumansichten',clean(agency),clean(contact),demo);
    paint(0);
    const output=canvas.captureStream(25);
    try{
      return await new Promise((resolve,reject)=>{
        let recorder,raf,timeout,done=false,finished=false,start,previous=-100;
        const chunks=[];
        const track=output.getVideoTracks()[0];
        function settle(error){
          if(done)return;
          done=true;clearTimeout(timeout);cancelAnimationFrame(raf);
          signal?.removeEventListener('abort',cancel);
          document.removeEventListener('visibilitychange',hidden);
          window.removeEventListener('pagehide',cancel);
          track?.removeEventListener('ended',lost);
          if(recorder){
            recorder.onstop=recorder.onerror=recorder.ondataavailable=null;
            try{if(recorder.state!=='inactive')recorder.stop()}catch{}
          }
          if(error)return reject(error);
          if(!finished||!chunks.length)return reject(Error('Videoaufnahme unvollständig.'));
          const type=(chunks[0].type||recorder.mimeType).split(';')[0];
          resolve(new Blob(chunks,{type}));
        }
        const cancel=()=>settle(abort());
        const hidden=()=>{if(document.hidden)cancel()};
        const lost=()=>settle(Error('Videoaufnahme unterbrochen.'));
        if(!track||track.readyState==='ended')return lost();
        function draw(){
          if(done)return;
          try{
            const ms=performance.now()-start;
            if(ms-previous>=32||ms>=12000){
              paint(Math.min(ms/1000,12));
              previous=ms;progress(clamp(ms/12000));
            }
            if(done)return;
            if(ms<12000)raf=requestAnimationFrame(draw);
            else{finished=true;recorder.stop()}
          }catch(e){settle(e)}
        }
        for(const mimeType of available){
          try{
            recorder=new MediaRecorder(output,{mimeType,videoBitsPerSecond:small?3700000:6200000});
            recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
            recorder.onerror=()=>settle(Error('Das Video konnte nicht erstellt werden.'));
            recorder.onstop=()=>settle();
            recorder.start();break;
          }catch{recorder=null}
        }
        if(!recorder)return lost();
        track.addEventListener('ended',lost);
        signal?.addEventListener('abort',cancel,{once:true});
        window.addEventListener('pagehide',cancel);
        document.addEventListener('visibilitychange',hidden);
        timeout=setTimeout(lost,22000);
        start=performance.now();draw();
      });
    }finally{
      output.getTracks().forEach(t=>t.stop());
      canvas.width=canvas.height=1;
    }
  };
})();
