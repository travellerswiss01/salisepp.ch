(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const N=12, step=360/N, sweep=window.createSweep();
  const video=$('video'), capture=$('capture'), view=window.scannerView;
  const intro=$('subtitle').textContent;
  let frames=[], selected=-1, result=null, file=null, rehearsal=false, busy=false;
  let stream=null, stopTracking, generation=0, raf, wake;
  let firstAt=0, captureTime=0, pose, anchor=null, auto=false, started=false, lastShot=0, forced=false;
  const say=(id,msg='')=>{if($(id).textContent!==msg)$(id).textContent=msg;$(id).hidden=!msg};
  const angle=a=>((a+540)%360+360)%360-180;
  const clip=(x,r)=>Math.max(-r,Math.min(x,r));
  function mode(name){
    for(const id of ['studio','sheet','capture','processing'])$(id).hidden=id!==name;
    document.querySelector('header').hidden=name!=='studio';
    if(name==='studio')window.scrollTo(0,0);
    $('sheet').scrollTop=0;
  }
  function cancel(){
    if(!frames.length||rehearsal)return reset();
    if(!capture.hidden&&stream){sheet();return}
    sweep.clear(); $('confirm').showModal();
  }
  function reset(){
    stopCamera();firstAt=captureTime=0;frames=[];selected=-1;rehearsal=false;result=file=null;
    $('title').textContent='360°-Scanner';$('subtitle').textContent=intro;
    $('scene').hidden=$('startActions').hidden=$('rehearse').hidden=false;
    $('resultActions').hidden=$('tag').hidden=true;
    $('stage').classList.remove('result');say('note');
    $('grid').replaceChildren();$('thumb').width=90;$('ghost').width=1;
    window.roomKit?.clear();
    mode('studio');view.demo();
  }
  $('guide').onclick=()=>$('manual').showModal();
  $('done').onclick=()=>$('manual').close();
  $('keep').onclick=()=>$('confirm').close();
  $('discard').onclick=()=>{$('confirm').close();reset()};
  $('closeCam').onclick=$('reset').onclick=$('exitSheet').onclick=cancel;
  $('rehearse').onclick=async()=>{
    if($('manual').open)$('manual').close();
    rehearsal=true;mode('processing');progress(0);
    try{frames=await view.samples();await build()}
    catch{reset();say('note','Der Übungsraum konnte nicht geladen werden. Die Kamera kannst du direkt starten.')}
  };
  function progress(p){
    $('working').textContent=captureTime?'Aufnahme fertig':p<.18?'Bilder vergleichen':p<.46?'Übergänge ausrichten':'Panorama erstellen';
    $('meter').value=p;$('percent').textContent=Math.round(100*p)+' % · '+(captureTime?'Du kannst das Handy ablegen.':'Auf diesem Gerät');
  }
  function preview(){
    mode('studio');
    $('title').textContent=rehearsal?'Wohnküche':'Dein Panorama';
    $('subtitle').textContent=rehearsal?'Rundblick und drei Inseratebilder aus einer Aufnahme.':'Wische durch den Rundblick und prüfe die Übergänge.';
    $('tag').textContent=rehearsal?'Beispiel · 3D-Modell':captureTime?captureTime+' s Aufnahme · 12 Bilder':result.canvas.width+' × '+result.canvas.height+' px';
    $('tag').hidden=$('resultActions').hidden=false;
    $('scene').hidden=$('startActions').hidden=$('rehearse').hidden=true;
    $('stage').classList.add('result');
    $('share').hidden=!file||!navigator.share||!navigator.canShare?.({files:[file]});
    $('edit').hidden=rehearsal||!frames.length;
    $('reset').textContent=rehearsal?'Eigenen Raum scannen':'Neuer Scan';
    $('download').disabled=!file;
    say('note',!file?'JPG konnte nicht erstellt werden. Versuche es mit kleineren Fotos.':result.weak?
      (result.weak===1?'Ein Übergang ist unsicher.':result.weak+' Übergänge sind unsicher.')+
      ' Prüfe die Nähte'+(rehearsal?'.':' nach Bild '+result.weakIndices.map(i=>i+1).join(', ')+'.'):'');
    if(!$('note').textContent&&frames.filter(c=>c.scanQuality?.light<46).length>=3)
      say('note','Einige Bilder sind dunkel. Prüfe die Details oder nimm den Raum mit mehr Licht nochmals auf.');
    view.show(result.canvas);
    try{window.roomKit?.open(result,rehearsal)}catch(_){say('note','Die Inseratebilder sind nicht verfügbar. Dein Panorama kannst du speichern.')}
  }
  async function build(){
    if(frames.length!==N||busy)return;
    busy=true;mode('processing');progress(0);
    try{
      result=await window.stitchRing(frames,progress);
      const blob=await new Promise(r=>result.canvas.toBlob(r,'image/jpeg',.95));
      const tag=rehearsal?'Probelauf':new Date().toISOString().slice(0,19).replaceAll(':','-');
      file=blob?new File([blob],'SALISEPP-360-'+tag+'.jpg',{type:'image/jpeg'}):null;
      preview();
    }catch(error){
      if(rehearsal){reset();say('note','Probelauf fehlgeschlagen. Öffne den Scanner in einem aktuellen Browser.')}
      else sheet('Verarbeitung fehlgeschlagen. Prüfe Format und Reihenfolge der Bilder und versuche es erneut.');
      console.warn('Panorama',error.name);
    }finally{busy=false}
  }
  $('download').onclick=()=>{
    if(!file)return;
    const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  };
  $('share').onclick=async()=>{
    try{if(file)await navigator.share({files:[file]})}
    catch(e){if(e.name!=='AbortError')say('note','Teilen ist hier nicht möglich. Speichere das JPG zuerst.')}
  };
  // File picker and contact sheet. Decode one photo at a time to bound memory.
  function snapshot(source){
    const w=source.videoWidth||source.naturalWidth,h=source.videoHeight||source.naturalHeight;
    if(!w||!h||Math.min(w,h)<120||Math.max(w/h,h/w)>2.35)throw Error('Verwende normale Kamerafotos mit mindestens 120 Pixeln pro Seite.');
    const maxSide=navigator.deviceMemory && navigator.deviceMemory<=3?1152:1440;
    const first=frames[0], k=Math.min(1,maxSide/Math.max(w,h));
    if(first&&Math.abs((w/h)/(first.width/first.height)-1)>.035)
      throw Error('Das Bildformat hat gewechselt. Verwende für die ganze Runde dasselbe Seitenverhältnis.');
    const c=document.createElement('canvas');
    c.width=first?.width||Math.round(w*k);c.height=first?.height||Math.round(h*k);
    const g=c.getContext('2d',{alpha:false,willReadFrequently:true});
    g.imageSmoothingQuality='high';g.drawImage(source,0,0,c.width,c.height);return c;
  }
  function changed(){result=file=null;selected=-1;window.roomKit?.clear()}
  function sheet(error=''){
    stopCamera();mode('sheet');say('sheetError',error);
    const n=frames.length;
    $('sheetTitle').textContent=n+' von 12 Bildern';
    $('advice').textContent=n?'Von links nach rechts im Uhrzeigersinn. Tippe auf ein Bild, um es zu verschieben oder zu ersetzen.':
      'Wähle 12 gleichformatige Fotos der Reihe nach. Oder öffne ein gespeichertes SALISEPP-Panorama als einzelne JPG-Datei.';
    $('grid').replaceChildren();
    for(let i=0;i<N;i++){
      const b=document.createElement('button');
      if(i<n){
        const label=document.createElement('small');label.textContent=i+1;
        b.append(frames[i],label);b.setAttribute('aria-label','Aufnahme '+(i+1));b.setAttribute('aria-pressed',String(selected===i));
        if(result?.weakIndices.includes(i))b.classList.add('weak');
        b.onclick=()=>{selected=selected===i?-1:i;sheet()};
      }else{b.textContent='+';b.setAttribute('aria-label','Bilder hinzufügen');b.onclick=()=>pick(false)}
      $('grid').appendChild(b);
    }
    $('options').hidden=selected<0;
    $('earlier').disabled=selected<=0;$('later').disabled=selected>=n-1;
    $('add').querySelector('span').textContent=n?'Weitere Fotos wählen':'Fotos oder Panorama wählen';
    $('build').hidden=n!==N;$('add').hidden=$('resume').hidden=n===N;
    $('return').hidden=!result;
    if(result?.weak)$('advice').textContent='Prüfe die Übergänge nach den gelb markierten Bildern. Zum Ersetzen oder Verschieben ein Bild antippen.';
  }
  function move(delta){
    const at=selected+delta;
    [frames[at],frames[selected]]=[frames[selected],frames[at]];
    changed();selected=at;sheet();
  }
  $('earlier').onclick=()=>move(-1);$('later').onclick=()=>move(1);
  $('remove').onclick=()=>{frames.splice(selected,1);changed();sheet()};
  $('load').onclick=()=>sheet();$('edit').onclick=()=>sheet();$('build').onclick=build;
  $('return').onclick=preview;
  let replace=-1;
  function pick(single){
    replace=single?selected:-1;
    $('files').value='';$('files').multiple=!single;$('files').click();
  }
  $('add').onclick=()=>pick(false);$('replace').onclick=()=>pick(true);
  $('files').onchange=async()=>{
    const list=Array.from($('files').files);$('files').value='';
    if(!list.length)return;
    if(list.length>(replace>=0?1:N-frames.length))return sheet('Zu viele Bilder. Bitte wähle nur die fehlenden Aufnahmen aus.');
    let error='';
    firstAt=captureTime=0;mode('processing');$('working').textContent='Bilder laden';$('meter').value=0;
    for(const [i,f] of list.entries()){
      $('percent').textContent=(i+1)+' / '+list.length;
      const im=new Image(),url=URL.createObjectURL(f);
      try{
        if(!/^image\/(jpe?g|png|webp|heic|heif|avif)$/i.test(f.type))throw Error('Bitte verwende JPG-, PNG- oder WebP-Fotos.');
        im.src=url;await im.decode();
        if(!frames.length&&list.length===1&&im.naturalWidth/im.naturalHeight>2.35){
          const w=im.naturalWidth,h=im.naturalHeight;
          if(h<32||w>16384||w*h>32e6)throw Error('Das Panorama ist zu gross oder zu schmal. Öffne ein Scanner-JPG.');
          const scale=Math.min(1,8000/w,Math.sqrt(9e6/(w*h)));
          const canvas=document.createElement('canvas');
          canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
          canvas.getContext('2d').drawImage(im,0,0,canvas.width,canvas.height);
          result={canvas,weak:0,weakIndices:[]};
          const blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.97));
          file=blob?new File([blob],'SALISEPP-360-Kopie.jpg',{type:'image/jpeg'}):null;
          preview();return;
        }
        const c=snapshot(im);
        if(replace>=0)frames[replace]=c;else frames.push(c);
        changed();
      }catch(e){error=e.name==='Error'?e.message:'Ein Foto konnte nicht geladen werden. Bitte als JPG versuchen.';break}
      finally{URL.revokeObjectURL(url)}
      $('meter').value=(i+1)/list.length;
    }
    sheet(error);
  };

  // Camera sessions are invalidated immediately on cancel or tab switch,
  // even when a native permission request is still in flight.
  function stopCamera(){
    generation++;cancelAnimationFrame(raf);stopTracking?.();stopTracking=null;
    stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;
    wake?.release().catch(()=>{});wake=null;pose=null;sweep.clear();
  }
  function interrupted(){
    if(!capture.hidden){
      if(frames.length)sheet('Kamera pausiert. Nimm ab dem letzten Bild von Hand weiter auf.');
      else{reset();say('note','Kamera pausiert. Tippe auf «Kamera starten», um fortzufahren.')}
    }
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&stream)interrupted()});
  window.addEventListener('pagehide',interrupted);
  async function start(){
    stopCamera();const id=generation;
    firstAt=captureTime=0;$('clock').hidden=true;mode('capture');say('note');sweep.clear();anchor=null;started=auto=forced=false;lastShot=0;
    capture.classList.remove('ready');$('shutter').classList.remove('auto');
    $('shutter').disabled=$('mode').disabled=true;$('mode').textContent='Modus';
    $('cue').textContent='Kamerazugriff erlauben';$('hint').textContent='Ohne Bewegungssensor kannst du von Hand auslösen.';
    $('bubble').hidden=true;$('ghost').hidden=true;updateSteps();
    if(window.trackHeading)stopTracking=window.trackHeading(data=>{pose={...data,time:performance.now()}});
    try{
      if(!navigator.mediaDevices?.getUserMedia)throw {name:'NotFoundError'};
      const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1440},height:{ideal:1080},frameRate:{ideal:30}},audio:false});
      if(generation!==id){media.getTracks().forEach(t=>t.stop());return}
      stream=media;const track=stream.getVideoTracks()[0];
      track.onended=()=>{if(generation===id)interrupted()};
      video.srcObject=media;await video.play();
      if(generation!==id)return;
      if(document.hidden)return interrupted();
      if(!video.videoWidth)throw {name:'NotReadableError'};
      if(navigator.wakeLock)navigator.wakeLock.request('screen').then(lock=>{
        if(generation===id)wake=lock;else lock.release();
      }).catch(()=>{});
      forced=frames.length>0;
      resize();changeMode(!forced&&hasPose());updateSteps();tick();
    }catch(e){
      if(id!==generation)return;
      const msg=e.name==='NotAllowedError'?'Kamera gesperrt. Erlaube den Zugriff in den Website-Einstellungen oder importiere Fotos.':
        e.name==='NotFoundError'?'Keine Kamera gefunden. Öffne den Link direkt in Chrome oder Safari oder importiere Fotos.':
        'Kamera nicht verfügbar. Schliesse andere Kamera-Apps oder importiere Fotos.';
      if(frames.length)sheet(msg);else{reset();say('note',msg)}
    }
  }
  $('resume').onclick=$('start').onclick=start;
  function resize(){
    if(!video.videoWidth)return;
    const w=video.videoWidth,h=video.videoHeight;
    const fit=Math.min(capture.clientWidth/w,capture.clientHeight/h);
    $('live').style.width=w*fit+'px';$('live').style.height=h*fit+'px';
  }
  window.addEventListener('resize',resize);video.addEventListener('resize',resize);
  function updateSteps(){
    const n=frames.length;
    $('count').textContent=n+' / '+N;
    $('steps').replaceChildren(...Array.from({length:N},(_,i)=>{
      const bar=document.createElement('i');bar.className=i<n?'taken':i===n?'next':'';return bar;
    }));
    $('inspect').disabled=$('backShot').disabled=!n;
    if(n){
      const c=frames[n-1],ghost=$('ghost'),s=Math.min(c.width,c.height),aspect=c.width/c.height;
      $('thumb').getContext('2d').drawImage(c,(c.width-s)/2,(c.height-s)/2,s,s,0,0,90,90);
      const frac=Math.max(.15,Math.min(.57,1-.38/Math.min(1,aspect)));
      ghost.width=Math.round(c.width*frac);ghost.height=c.height;ghost.style.width=(100*frac)+'%';
      ghost.getContext('2d').drawImage(c,ghost.width-c.width,0);
    }else $('thumb').width=90;
    $('ghost').hidden=!n||auto;
  }
  // Chrome may suppress unchanged readings when a phone is stationary.
  function hasPose(){return !!pose?.valid}
  function changeMode(on){
    auto=!!on;sweep.clear();started=false;
    $('mode').textContent=auto?'Auto':'Manuell';
    capture.classList.remove('moving','slowDown');
    $('mode').setAttribute('aria-label',auto?'Auf manuelle Aufnahme wechseln':'Automatik aktivieren');
    $('shutter').classList.remove('auto');
    $('shutter').setAttribute('aria-label','Bild aufnehmen');
    $('ghost').hidden=auto||!frames.length;
  }
  $('mode').onclick=()=>{forced=auto;changeMode(!auto)};
  $('inspect').onclick=()=>sheet();
  $('backShot').onclick=()=>{
    frames.pop();changed();changeMode(auto);updateSteps();
    if(!frames.length){anchor=null;firstAt=captureTime=0;$('clock').hidden=true}
  };
  function shoot(candidate){
    if(auto&&!hasPose())return;
    if(!stream||video.readyState<2||$('shutter').disabled||performance.now()-lastShot<450)return;
    let c;
    try{c=candidate||snapshot(video)}
    catch(e){sheet(e.name==='Error'?e.message:'Kamerabild nicht lesbar. Bitte erneut versuchen.');return}
    if(!candidate&&hasPose()&&Math.abs(pose.roll)<6)c.scanRoll=pose.roll;
    if(auto&&anchor===null)anchor=pose.yaw;
    if(!frames.length)firstAt=performance.now();
    frames.push(c);changed();lastShot=performance.now();
    if(!candidate)sweep.clear();
    if(!candidate)$('flash').animate?.([{opacity:.72},{opacity:0}],{duration:150});
    if(frames.length===N){
      captureTime=firstAt?Math.max(1,Math.round((lastShot-firstAt)/1000)):0;
      stopCamera();
      try{navigator.vibrate?.([60,55,80])}catch{}
      build();return
    }
    started=auto;
    $('shutter').classList.toggle('auto',started);
    $('shutter').setAttribute('aria-label',started?'Automatik pausieren':'Bild aufnehmen');
    updateSteps();
  }
  $('shutter').onclick=()=>{
    if(auto&&started){changeMode(true);return}
    shoot();
  };
  function tick(){
    if(!stream)return;
    raf=requestAnimationFrame(tick);
    if($('confirm').open||document.hidden){sweep.clear();return}
    const n=frames.length, now=performance.now(),sensor=hasPose();
    if(!forced&&!n&&sensor&&!auto)changeMode(true);
    if(auto&&!sensor&&(!pose||!n)){changeMode(false);forced=n>0}
    const canSwitch=auto||(sensor&&(!n||anchor!==null));
    $('mode').disabled=!canSwitch;
    const w=video.videoWidth,h=video.videoHeight;
    const badFormat=n&&Math.abs((w/h)/(frames[0].width/frames[0].height)-1)>.035;
    const delta=auto&&anchor!==null?angle(anchor+step*n-pose.yaw):0;
    const roll=sensor?angle(pose.roll):0,pitch=sensor?pose.pitch:0;
    const level=sensor&&Math.abs(roll)<4&&Math.abs(pitch)<3;
    const aligned=level&&Math.abs(delta)<2.3;
    const available=!badFormat&&video.readyState>=2&&now-lastShot>450;
    $('shutter').disabled=auto&&started?false:!available||(auto&&!aligned);
    const moving=auto&&started;
    capture.classList.toggle('moving',moving);
    $('clock').hidden=!firstAt;
    if(firstAt){
      const seconds=Math.floor((now-firstAt)/1000);
      say('clock',Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'));
    }
    $('bubble').hidden=!auto;
    $('horizon').style.transform='translate(-50%,-50%) rotate('+(-roll)+'deg)';
    $('bubble').style.transform='translate(-50%,-50%) translate('+(moving?0:clip(delta*8,innerWidth*.39))+'px,'+clip(pitch*8,innerHeight*.19)+'px)';
    capture.classList.toggle('ready',moving?level:auto&&aligned);
    let cue='',hint='', state='turn',speed=0;
    if(moving&&available){
      try{
        const pick=sweep.step({video,pose,delta,now,snapshot});
        if(pick.frame){shoot(pick.frame);return}
        state=pick.status;speed=pick.speed;
      }catch{forced=true;changeMode(false);return}
    }else if(!moving||badFormat)sweep.clear();
    if(badFormat){cue='Handy zurückdrehen';hint='Behalte das Format des ersten Bilds bei.'}
    else if(!auto){
      cue=n?'30° nach rechts drehen':'Erstes Foto aufnehmen';
      hint=n?'Bildrand links abgleichen und auslösen.':'Hochkant halten und auf den weissen Kreis tippen.';
    }else if(!sensor||Math.abs(pitch)>=(moving?3.4:3)){
      cue=!sensor?'Handy aufrichten':pitch>0?'Kamera etwas senken':'Kamera etwas anheben';hint='Bring den Punkt in den Kreis.';
    }else if(Math.abs(roll)>=4){
      cue='Handy gerade halten';hint='Richte die Linie waagrecht aus.';
    }else if(!moving){
      if(Math.abs(delta)>=2.3){cue=Math.round(Math.abs(delta))+'° nach '+(delta>0?'rechts →':'links ←');hint='Bis zum Kreis drehen, dann auslösen.'}
      else{cue=n?'Aufnahme fortsetzen':'Bereit für eine Runde';hint='Einmal tippen, dann langsam nach rechts drehen.'}
    }else if(state==='reverse'){
      cue=Math.round(Math.abs(delta))+'° zurück nach links';hint='Die letzte Markierung fehlt noch.';
    }else if(state==='fast'){
      cue='Etwas langsamer';hint='Eine Vierteldrehung in etwa 8 Sekunden.';
    }else if(state==='stale'){
      cue='Langsam weiterdrehen';hint='Keine Reaktion? Oben auf «Auto» tippen.';
    }else{
      cue='Gleichmässig nach rechts →';
      hint=speed>7&&speed<16?'Gutes Tempo. Einfach weiterdrehen.':'Etwa 8 Sekunden pro Vierteldrehung.';
    }
    capture.classList.toggle('slowDown',moving&&(!level||['fast','reverse','stale'].includes(state)));
    say('cue',cue);say('hint',hint);
  }
  $('tryNow').onclick=()=>$('rehearse').click();
  if(/^#(probe|immobilien)(?:[?&]|$)/.test(location.hash))$('rehearse').click();
})();
