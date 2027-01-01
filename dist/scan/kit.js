/* A room package is built in memory. An optional office name in the demo
   link's fragment can be replaced locally. No upload or auto-sharing. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const el=tag=>document.createElement(tag);
  const query=new URLSearchParams(location.hash.split('?')[1]||'');
  const clean=(v,n)=>String(v||'').replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,n);
  const initialAgency=clean(query.get('firma'),48);
  let agency=initialAgency,contact='',title='',demo=false;
  let pano=null,settings=[],photos=[],editor=0,work,asset,url,drawRequest,shareList=[];
  function filename(){
    const base=title.replace(/[^\p{L}\p{N}\-]+/gu,'-').replace(/^-|-$/g,'')||'Raum';
    return base+(demo?'-Beispiel':'');
  }
  function save(blob,name){
    const link=el('a');link.download=name;link.href=URL.createObjectURL(blob);
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  }
  document.querySelectorAll('button[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
  function labels(){
    $('title').textContent=title;
    $('kicker').textContent=agency||'SALISEPP 360°';
    $('subtitle').textContent=demo?'Eine Drehung für Rundblick, Inseratefotos und Exposé. Wische durch den Raum.':'Prüfe die Übergänge. Tippe ein Foto zum Anpassen an.';
    $('clip').hidden=!window.clipSupport?.();
    const sample=new File(['a'],'Raum.jpg',{type:'image/jpeg'});
    const pdf=new File(['b'],'Raum.pdf',{type:'application/pdf'});
    $('package').hidden=!navigator.share||!navigator.canShare?.({files:[sample,pdf]});
    $('download').lastChild.textContent=$('package').hidden?'Panorama als JPG':'Panorama';

  }
  function showPhotos(){
    $('picks').replaceChildren();
    settings.forEach(({yaw,fov},i)=>{
      const b=el('button');
      b.setAttribute('aria-label',(i?'Ansicht '+(i+1):'Titelbild')+' bearbeiten und speichern');
      b.dataset.index=i?String(i+1):'Titel';
      b.onclick=()=>edit(i);
      if(!photos[i])photos[i]=window.photoPick(pano,yaw,fov,1600);
      b.append(photos[i]);$('picks').append(b);
    });
  }
  function clear(){
    if(!pano)return;
    cancelAnimationFrame(drawRequest);drawRequest=null;
    $('studio').classList.remove('done');$('pack').hidden=true;
    $('picks').replaceChildren();$('crop').replaceChildren();
    photos=[];settings=[];title='';pano=null;
  }
  function open(result,isDemo){
    if(pano!==result.canvas){
      clear();pano=result.canvas;demo=isDemo;
      title=demo?'Wohnküche':'Raumansichten';
      settings=window.suggestPicks(pano,result.weakIndices).map(yaw=>({yaw,fov:83}));
      showPhotos();
    }
    $('studio').classList.add('done');$('pack').hidden=false;labels();
    window.scannerView.show(pano,settings[0].yaw*Math.PI/180);
  }
  $('details').onclick=()=>{
    $('labelRoom').value=title;$('labelAgency').value=agency;$('labelContact').value=contact;
    $('meta').showModal();
  };
  $('applyMeta').onclick=()=>{
    title=clean($('labelRoom').value,45)||'Raumansichten';
    agency=clean($('labelAgency').value,48);contact=clean($('labelContact').value,48);
    $('meta').close();labels();
  };
  function edit(i){
    editor=i;
    $('azimuth').value=settings[i].yaw;$('field').value=settings[i].fov;
    $('asLead').checked=!i;$('lead').hidden=!i;
    $('editTitle').textContent=i?'Foto '+(i+1):'Titelbild';
    draw();$('frameEditor').showModal();
  }
  function current(){return {yaw:Number($('azimuth').value),fov:Number($('field').value)}}
  function draw(){
    const {yaw,fov}=current();drawRequest=null;
    $('crop').replaceChildren(window.photoPick(pano,yaw,fov,640));
    $('azimuth').setAttribute('aria-valuetext',yaw+' Grad');
    $('field').setAttribute('aria-valuetext',fov+' Grad');
  }
  $('azimuth').oninput=$('field').oninput=()=>{if(!drawRequest)drawRequest=requestAnimationFrame(draw)};
  function apply(){
    cancelAnimationFrame(drawRequest);drawRequest=null;
    const s=current(),old=settings[editor];
    if(s.yaw!==old.yaw||s.fov!==old.fov){
      settings[editor]=s;photos[editor]=null;
    }
    if(editor&&$('asLead').checked){
      for(const list of [photos,settings])list.unshift(list.splice(editor,1)[0]);
      editor=0;
    }
    showPhotos();
    window.scannerView.show(pano,s.yaw*Math.PI/180);
    $('frameEditor').close();
    return photos[editor];
  }
  $('applyCrop').onclick=apply;
  $('saveCrop').onclick=()=>{
    const photo=apply();
    const name=filename()+'-'+(editor+1)+'.jpg';
    photo.toBlob(b=>{
      if(b)save(b,name);else{ $('note').textContent='Foto konnte nicht gespeichert werden.';$('note').hidden=false }
    },'image/jpeg',.965);
  };
  function closeAsset(){
    work?.abort();work=null;asset=null;shareList=[];
    const film=$('film');film.pause();film.removeAttribute('src');film.load();
    if(url)URL.revokeObjectURL(url);url=null;
    $('proof').replaceChildren();$('proof').hidden=true;
  }
  $('asset').onclose=closeAsset;
  function proof(page){
    const thumb=el('canvas');thumb.width=672;thumb.height=950;
    const ctx=thumb.getContext('2d');ctx.imageSmoothingQuality='high';
    ctx.drawImage(page,0,0,thumb.width,thumb.height);
    $('proof').replaceChildren(thumb);$('proof').hidden=false;
  }
  async function produce(video,bundle=false){
    closeAsset();
    const job=work=new AbortController(),signal=job.signal;
    $('assetTitle').textContent=video?'Kurzvideo':bundle?'Fotos & PDF':'Raumexposé';
    $('shareAsset').textContent='Teilen';
    $('shareAsset').className=bundle?'primary':'secondary';
    $('saveAsset').hidden=$('shareAsset').hidden=$('film').hidden=true;
    $('creating').hidden=false;$('creating').value=0;
    $('assetHint').textContent=video?'Das Video entsteht auf deinem Gerät. Lass den Tab kurz offen.':'Dein PDF entsteht auf diesem Gerät.';
    $('asset').showModal();
    try{
      const data={photos,title,agency,contact,demo,signal};
      const blob=video?await window.makeClip({...data,progress:t=>{
        if(signal.aborted)return;
        $('creating').value=t;
        $('assetHint').textContent='Video wird erstellt · '+Math.round(t*100)+' %';
      }}):await window.createFolio({...data,onPreview:c=>{if(!signal.aborted)proof(c)}});
      if(signal.aborted||!$('asset').open)return;
      const ext=video?blob.type.includes('mp4')?'mp4':'webm':'pdf';
      asset=new File([blob],filename()+'.'+ext,{type:blob.type});
      if(video){
        const film=$('film');film.src=url=URL.createObjectURL(blob);film.hidden=false;film.play().catch(()=>{});
      }
      shareList=[asset];
      if(bundle){
        for(const [i,photo] of photos.entries()){
          const jpeg=await new Promise(r=>photo.toBlob(r,'image/jpeg',.965));
          if(signal.aborted)return;
          if(!jpeg)throw Error('Kein Bild');
          shareList.push(new File([jpeg],filename()+'-'+(i+1)+'.jpg',{type:'image/jpeg'}));
        }
        const ok=navigator.canShare?.({files:shareList});
        $('assetHint').textContent=ok?'Diese drei Fotos und das PDF kannst du jetzt zusammen teilen.':'Dein Gerät kann diese vier Dateien nur einzeln teilen. Tippe auf die Fotos, um sie zu speichern.';
        $('shareAsset').textContent='3 Fotos und PDF teilen';
        $('shareAsset').hidden=!ok;
        return;
      }
      $('assetHint').textContent=(video?'ca. 12 Sekunden':'1 Seite · A4')+' · '+ext.toUpperCase()+' · '+(blob.size/1e6).toFixed(1)+' MB';
      $('saveAsset').textContent=(video?'Video':'PDF')+' speichern';$('saveAsset').hidden=false;
      $('shareAsset').hidden=!navigator.share||!navigator.canShare?.({files:[asset]});
    }catch(error){
      if(signal.aborted)return;
      $('assetHint').textContent=error.name==='AbortError'?'Unterbrochen. Lass den Tab beim Erstellen geöffnet.':video?'Kein Videoexport in diesem Browser möglich. Du kannst PDF und Fotos verwenden.':'PDF konnte nicht erstellt werden. Die Fotos kannst du einzeln speichern.';
    }finally{if(!signal.aborted)$('creating').hidden=true}
  }
  $('saveAsset').onclick=()=>{if(asset)save(asset,asset.name)};
  $('shareAsset').onclick=async()=>{
    if(!asset)return;
    try{await navigator.share({files:shareList})}catch(e){if(e.name!=='AbortError')$('assetHint').textContent='Bitte zuerst speichern und die Datei aus der Galerie teilen.'}
  };
  $('package').onclick=()=>produce(false,true);
  $('folio').onclick=()=>produce(false);$('clip').onclick=()=>produce(true);
  window.roomKit={open,clear};
})();
