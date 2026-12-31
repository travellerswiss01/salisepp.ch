/* Music Hall 01, Sergej Majboroda / Poly Haven, CC0.
 * A rectilinear camera over an equirectangular panorama. No external runtime. */
window.ConcertHall=(()=>{
'use strict';
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const PI=Math.PI, turn=PI*2;
function webgl(canvas,image){
 const gl=canvas.getContext('webgl',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'low-power'});
 if(!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE)<image.width)throw Error('texture');
 const program=gl.createProgram();
 function shader(type,src){
  const obj=gl.createShader(type);
  gl.shaderSource(obj,src);gl.compileShader(obj);
  if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS))throw Error('shader');
  gl.attachShader(program,obj);gl.deleteShader(obj);
 }
 shader(gl.VERTEX_SHADER,'attribute vec2 a; varying vec2 uv;void main(){uv=a; gl_Position=vec4(a,0.,1.);}');
 shader(gl.FRAGMENT_SHADER,'precision highp float; varying vec2 uv;uniform sampler2D pano;uniform vec4 view;void main(){'+
  'vec3 v=normalize(vec3(uv*view.xy,1.));float c=cos(view.w),s=sin(view.w);'+
  'vec3 ray=vec3(v.x,v.y*c+v.z*s,v.z*c-v.y*s);'+
  'float x=0.5+(atan(ray.x,ray.z)+view.z)/6.28318530718;float y=0.5-asin(clamp(ray.y,-1.,1.))/3.14159265359;'+
  'gl_FragColor=texture2D(pano,vec2(x,y));}');
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('program');
 gl.useProgram(program);
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const a=gl.getAttribLocation(program,'a');
 gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
 gl.generateMipmap(gl.TEXTURE_2D);
 if(gl.getError()!==gl.NO_ERROR)throw Error('texture upload');
 const loc=gl.getUniformLocation(program,'view');
 return {
  draw(w,h,fx,fy,yaw,pitch){
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
   gl.uniform4f(loc,fx,fy,yaw,pitch);gl.drawArrays(gl.TRIANGLES,0,3)
  },
  destroy(){gl.deleteTexture(tex);gl.deleteBuffer(buf);gl.deleteProgram(program)}
 };
}
// Perspective fallback for browsers without GPU acceleration. Interpolate the UV
// grid inside small tiles instead of doing trigonometry for each screen pixel.
function software(canvas,image){
 const ctx=canvas.getContext('2d',{alpha:false}),src=document.createElement('canvas');
 const W=src.width=image.width,H=src.height=image.height;
 const g=src.getContext('2d',{willReadFrequently:true});g.drawImage(image,0,0);
 const data=new Uint32Array(g.getImageData(0,0,W,H).data.buffer);
 src.width=src.height=1;
 let frame,px;
 // Interpolate colour at rest to smooth the edges of the organ pipes and seats.
 // Use two lanes per operation so green and alpha never leak into red or blue.
 function blend(a,b,n){
  const rb=(((a&0xff00ff)*(256-n)+(b&0xff00ff)*n)>>>8)&0xff00ff;
  const g=(((a&0x00ff00)*(256-n)+(b&0x00ff00)*n)>>>8)&0x00ff00;
  return (0xff000000|rb|g)>>>0;
 }
 return {draw(ww,hh,fx,fy,yaw,pitch,moving){
  const scale=Math.min(1,Math.sqrt((moving?540000:2000000)/(ww*hh)));
  const w=Math.ceil(ww*scale),h=Math.ceil(hh*scale);
  if(!frame||canvas.width!==w||canvas.height!==h){
   canvas.width=w;canvas.height=h;frame=ctx.createImageData(w,h);px=new Uint32Array(frame.data.buffer)
  }
  const C=Math.cos(pitch),S=Math.sin(pitch),step=moving?10:5,mask=W-1;
  function point(i,j){
   const x=((2*i+1)/w-1)*fx,y=(1-(2*j+1)/h)*fy;
   return [(0.5+(Math.atan2(x,C-S*y)+yaw)/turn)*W,(.5-Math.asin(clamp((y*C+S)/Math.sqrt(x*x+y*y+1),-1,1))/PI)*H];
  }
  function align(x,base){return x+W*Math.round((base-x)/W)}
  for(let j=0;j<h;j+=step){
   let a=point(0,j),b=point(0,j+step);
   for(let i=0;i<w;i+=step){
    let c=point(i+step,j),d=point(i+step,j+step);
    const bx=align(b[0],a[0]),cx=align(c[0],a[0]),dx=align(d[0],a[0]);
    for(let k=0;k<step&&j+k<h;k++){
     const v=k/step;
     let X=a[0]+(bx-a[0])*v,Y=a[1]+(b[1]-a[1])*v;
     const ix=(cx+(dx-cx)*v-X)/step,iy=(c[1]+(d[1]-c[1])*v-Y)/step;
     let id=(j+k)*w+i;
     const limit=id+Math.min(step,w-i);
     if(moving){
      for(;id<limit;X+=ix,Y+=iy)px[id++]=data[(Math.floor(X)&mask)+clamp(Math.floor(Y),0,H-1)*W];
     }else{
      X-=.5;Y-=.5;
      for(;id<limit;X+=ix,Y+=iy){
       const x=Math.floor(X),y=Math.floor(Y),u=(X-x)*256|0,v=(Y-y)*256|0;
       const left=x&mask,right=(x+1)&mask,top=clamp(y,0,H-1)*W,bottom=clamp(y+1,0,H-1)*W;
       px[id++]=blend(blend(data[top+left],data[top+right],u),blend(data[bottom+left],data[bottom+right],u),v);
      }
     }
    }
    a=c;b=d;
   }
  }
  ctx.putImageData(frame,0,0);
 },destroy(){frame=px=null}};
}
function mount(el,{t}){
 if(!el||typeof Image==='undefined')return ()=>{};
 const image=new Image(), lifetime=new AbortController(),points=new Map();
 let canvas=el.querySelector('canvas'),engine,observer,frame,dead=false;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const bind=(o,k,f,opts={})=>o.addEventListener(k,f,{...opts,signal:lifetime.signal});
 const expand=el.querySelector('[data-hall=expand]');
 const HOME=.083;
 let yaw=0,pitch=HOME,zoom=1,tx=yaw,ty=pitch,tz=zoom,first=0,stopped=false,prev=0;
 function stop(){stopped=true}
 function invalidate(){if(!frame&&engine&&!dead)frame=requestAnimationFrame(draw)}
 function draw(now){
  frame=0;if(!engine||dead||!canvas.isConnected)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const aspect=w/h,delta=Math.min(64,Math.max(1,now-(prev||now-16)));prev=now;
  if(!first)first=now;
  let intro=!reduced&&!stopped&&now-first<3300;
  if(!reduced&&!stopped){
   const n=Math.min(1,(now-first)/3300),m=Math.sin(PI*n)**2;
   tx=-.086*m;ty=HOME+.04*m;tz=1+.033*m
  }
  const f=reduced||points.size?1:1-Math.exp(-delta/88);
  yaw+=(tx-yaw)*f;pitch+=(ty-pitch)*f;zoom+=(tz-zoom)*f;
  const animating=intro||Math.abs(tx-yaw)+Math.abs(ty-pitch)+Math.abs(tz-zoom)>.00028;
  const fy=Math.min(.91,1.26/aspect)/zoom;
  const ratio=Math.min(devicePixelRatio||1,2,Math.sqrt(3300000/(w*h)));
  engine.draw(Math.max(2,Math.round(w*ratio)),Math.max(2,Math.round(h*ratio)),fy*aspect,fy,yaw,pitch,animating||points.size>0);
  el.classList.add('ready');
  if(animating)invalidate();
 }
 function look(x,y,z){stop();tx=x;ty=clamp(y,-1.47,1.47);tz=clamp(z,.87,2.4);invalidate()}
 function pointers(){
  const [a,b]=points.values();if(!a)return null;
  if(!b)return {x:a.x,y:a.y,d:0};
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}
 }
 let fullBefore=false, returnTop=0;
 function fit(){
  const full=document.fullscreenElement===el||el.classList.contains('expanded');
  expand.setAttribute('aria-pressed',String(full));
  expand.title=full?t('Vollbild verlassen','Exit full screen','Quitter le plein écran','Esci da schermo intero'):t('Vollbild','Full screen','Plein écran','Schermo intero');
  expand.setAttribute('aria-label',expand.title);
  expand.querySelector('path').setAttribute('d',full?'M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6':'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6');
  document.body.classList.toggle('hall-full',full);
  if(fullBefore&&!full){
   const restore=()=>{
    if(!dead&&!fullBefore)window.scrollTo?.({top:returnTop,behavior:'instant'})
   };
   requestAnimationFrame(restore);
  }
  fullBefore=full;
  invalidate()
 }
 async function toggle(){
  stop();
  if(document.fullscreenElement===el)await document.exitFullscreen().catch(()=>{});
  else if(el.classList.contains('expanded'))el.classList.remove('expanded');
  else {returnTop=window.scrollY||0;
   try{await el.requestFullscreen()}catch{if(!dead)el.classList.add('expanded')}}
  if(!dead)fit();
 }
 bind(document,'fullscreenchange',fit);
 bind(document,'keydown',e=>{if(e.key==='Escape'&&el.classList.contains('expanded'))toggle()});
 bind(el,'click',e=>{
  const act=e.target.closest('[data-hall]')?.dataset.hall;
  if(act==='expand')toggle();
  if(act==='home')look(tx-Math.atan2(Math.sin(tx),Math.cos(tx)),HOME,1);
  if(act==='in'||act==='out')look(tx,ty,tz*(act==='in'?1.25:.8));
  if(act==='left'||act==='right')look(tx+(act==='left'?-.65:.65),ty,tz);
 });
 function controls(){
  bind(canvas,'pointerdown',e=>{
   if(e.button!==0||points.size>=2)return;
   stop();canvas.setPointerCapture?.(e.pointerId);
   points.set(e.pointerId,{x:e.clientX,y:e.clientY});tx=yaw;ty=pitch;tz=zoom
  });
  bind(canvas,'pointermove',e=>{
   if(!points.has(e.pointerId))return;
   const before=pointers();points.set(e.pointerId,{x:e.clientX,y:e.clientY});
   const after=pointers(),d=1.95/(Math.min(canvas.clientHeight*1.35,canvas.clientWidth)*tz);
   look(tx+(before.x-after.x)*d,ty+(after.y-before.y)*d, before.d>8?tz*after.d/before.d:tz)
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])bind(canvas,name,e=>{points.delete(e.pointerId);invalidate()});
  bind(canvas,'dblclick',()=>look(tx,ty,tz>1.3?1:1.75));
  bind(canvas,'keydown',e=>{
   const moves={ArrowLeft:[-.19,0],ArrowRight:[.19,0],ArrowUp:[0,.13],ArrowDown:[0,-.13]};
   if(moves[e.key]){e.preventDefault();const [x,y]=moves[e.key];look(tx+x,ty+y,tz)}
   if(e.key==='Home'){e.preventDefault();look(tx-Math.atan2(Math.sin(tx),Math.cos(tx)),HOME,1)}
   if(['+','=','-'].includes(e.key))look(tx,ty,tz*(e.key==='-'?.8:1.25));
  });
  bind(canvas,'wheel',e=>{
   if(!document.body.classList.contains('hall-full'))return;
   e.preventDefault();look(tx,ty,tz*Math.exp(-e.deltaY*.001))
  },{passive:false});
 }
 function fallback(){
  if(dead)return;
  points.clear();
  const alt=canvas.cloneNode(false);canvas.replaceWith(alt);canvas=alt;
  try{engine=software(canvas,image);controls();invalidate()}catch{failed()}
 }
 function failed(){
  el.classList.add('still');el.classList.remove('ready');
  el.querySelector('.hall-guide').textContent=t('Saalansicht','Hall view','Vue de la salle','Vista della sala');
  canvas.hidden=true
 }
 image.onload=()=>{
  if(dead)return;
  try{engine=webgl(canvas,image);controls();bind(canvas,'webglcontextlost',fallback);invalidate()}
  catch{fallback()}
 };
 image.onerror=failed;image.src='/chantal/hall.webp';
 if('ResizeObserver' in window){observer=new ResizeObserver(invalidate);observer.observe(el)}
 bind(window,'resize',invalidate);
 bind(window,'blur',()=>{points.clear();invalidate()});
 return ()=>{
  dead=true;cancelAnimationFrame(frame);observer?.disconnect();lifetime.abort();
  engine?.destroy();engine=null;points.clear();image.onload=image.onerror=null;
  document.body.classList.remove('hall-full')
 };
}
return {mount};
})();
