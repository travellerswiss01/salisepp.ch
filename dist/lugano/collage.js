'use strict';
// All six pictures stay in the browser. The only output is a flattened JPEG.
const swissCollage=(()=>{
 const paper='#fff9eb',ink='#103e42',red='#d44031';
 const dimensions=story=>[1080,story?1920:1350];
 function rect(c,x,y,w,h,r){
  c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);
  c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()
 }
 function paint(canvas,pictures,logo,story=false,full=false){
  if(pictures.length!==6||pictures.some(im=>!im?.width||!im?.height))throw Error('six pictures required');
  const [W,H]=dimensions(story);
  canvas.width=W;canvas.height=H;
  const c=canvas.getContext('2d',{alpha:false});
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.fillStyle=paper;c.fillRect(0,0,W,H);
  const path=(color,points,stroke=0)=>{
   c.beginPath();c.moveTo(...points[0]);
   for(const p of points.slice(1)){
    if(p.length===6)c.bezierCurveTo(...p);else if(p.length===4)c.quadraticCurveTo(...p);else c.lineTo(...p)
   }
   if(stroke){c.lineCap='round';c.lineJoin='round';c.lineWidth=stroke;c.strokeStyle=color;c.stroke()}
   else{c.closePath();c.fillStyle=color;c.fill()}
  };
  function text(value,x,y,size,color,face='Nun',align='left'){
   c.font='700 '+size+'px '+face+', '+(face==='Fra'?'Georgia, serif':'sans-serif');
   c.fillStyle=color;c.textAlign=align;c.fillText(value,x,y);
   return c.measureText(value).width
  }
  // An illustrated lake, a tiny sailboat and a heart, like a Ticino postcard.
  const top=story?294:209, bottom=H-(story?246:115),margin=31,gutter=13;
  c.save();c.translate(0,top-209);
  text('T I C I N O    /    S V I Z Z E R A',43,56,22,ink);
  const label=text('Lugano',38,155,111,ink,'Fra');
  c.save();c.translate(63+label,91);c.rotate(-.16);
  path(red,[[0,14],[-5,-11,25,-17,30,7],[49,-15,75,3,53,28],[32,50],[6,30,0,14]]);
  c.restore();
  c.save();c.translate(562,4);
  c.beginPath();c.arc(278,84,59,0,Math.PI*2);c.fillStyle='#ffbf44';c.fill();
  path('#9ecac0',[[5,152],[57,139,92,95,126,97],[156,94,189,129,222,119],[267,107,319,66,368,84],[407,93,430,119,490,123],[490,164],[5,164]]);
  path('#388785',[[0,157],[65,148,114,126,169,131],[248,147,272,121,306,117],[363,113,393,63,442,56],[466,52,482,64,487,70],[487,160],[0,160]]);
  path(ink,[[246,160],[286,146,319,142,355,128],[398,112,433,79,487,78],[487,161]]);
  path('#b3e1d7',[[0,155],[487,155],[487,181],[53,181]]);
  for(const [x,y,w] of [[37,165,104],[128,174,70],[320,165,145],[281,174,64],[384,177,49]])path('#427f7d',[[x,y],[x+w,y]],3);
  path('#fffef6',[[211,151],[250,91],[250,151]]);
  path(red,[[256,104],[277,151],[256,151]]);
  path(ink,[[202,155],[284,155],[271,164],[213,164]]);
  path(ink,[[84,61],[96,60,101,67],[106,54,121,53]],4);
  path(ink,[[153,35],[163,34,168,41],[174,30,184,30]],4);
  c.restore();c.restore();
  // Choose the grid that keeps the most of the original photographs.
  const fit=columns=>{
   const rows=6/columns,w=(W-2*margin-(columns-1)*gutter)/columns,h=(bottom-top-(rows-1)*gutter)/rows;
   const score=pictures.reduce((sum,img)=>{const ratio=(img.width/img.height)/(w/h);return sum+Math.min(ratio,1/ratio)},0);
   return {columns,w,h,score}
  };
  const wide=fit(2),narrow=fit(3);
  const {columns,w,h}=!story&&narrow.score>wide.score? narrow:wide;
  pictures.forEach((img,n)=>{
   const x=margin+n%columns*(w+gutter),y=top+Math.floor(n/columns)*(h+gutter);
   const ratio=Math.max(w/img.width,h/img.height),contained=Math.min(w/img.width,h/img.height);
   const draw=(z,vertical=.5)=>c.drawImage(img,x+(w-img.width*z)*.5,y+(h-img.height*z)*vertical,img.width*z,img.height*z);
   c.save();rect(c,x,y,w,h,18);c.clip();
   if(full&&contained/ratio<.997){
    c.fillStyle='#173c40';c.fillRect(x,y,w,h);
    c.save();c.globalAlpha=.5;
    if('filter' in c)c.filter='blur(18px)';
    draw(ratio*1.16);c.restore();
    draw(contained);
   }else draw(ratio,.40);
   c.restore()
  });
  const baseline=bottom+74;
  if(logo)c.drawImage(logo,37,baseline-45,54,54);
  const word=text('Swiss',105,baseline,50,ink,'Fra');
  text('duo',106+word,baseline,50,red,'Fra');
  text('salisepp.ch/lugano',1042,baseline-6,29,ink,'Nun','right');
  c.save();c.strokeStyle='#88aaa3';c.lineWidth=2;c.setLineDash([4,8]);c.beginPath();
  c.moveTo(370,baseline-16);c.lineTo(733,baseline-16);c.stroke();c.restore();
 }
 const decode=async url=>{
  const image=new Image();
  image.src=url;
  await image.decode();
  if(!image.naturalWidth)throw Error('empty');
  return image
 };
 async function make(list,story,full){
  if(list.length!==6||!list.every(s=>typeof s==='string'&&s.startsWith('data:image/jpeg;base64,')))throw Error('missing');
  const el=document.createElement('canvas');
  try{
   const [images,logo]=await Promise.all([
    Promise.all(list.map(decode)),decode('duo-swiss.svg'),
    Promise.allSettled([document.fonts?.load('700 111px Fra'),document.fonts?.load('700 29px Nun')])
   ]);
   paint(el,images,logo,story,full);
   const blob=await new Promise(resolve=>el.toBlob(resolve,'image/jpeg',.94));
   if(!blob?.size||blob.type!=='image/jpeg')throw Error('jpeg');
   const name='Swissduo-Lugano-'+(story?'Story':'Post')+'.jpg';
   const file=typeof File==='function'?new File([blob],name,{type:'image/jpeg'}):null;
   const src=await new Promise((resolve,reject)=>{
    const reader=new FileReader();reader.onload=()=>resolve(reader.result);
    reader.onerror=reader.onabort=()=>reject(Error('file'));reader.readAsDataURL(blob)
   });
   return {file,src,name}
  }finally{el.width=el.height=1}
 }
 function canShare(file){
  try{return !!(file&&navigator.share&&navigator.canShare?.({files:[file]}))}catch{return false}
 }
 async function share(file){
  if(!canShare(file))return 'save';
  try{await navigator.share({files:[file]});return 'opened'}
  catch(error){return error?.name==='AbortError'?'cancel':'save'}
 }
 return {paint,make,share,canShare}
})();
