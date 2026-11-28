(() => {
'use strict';
const el=s=>document.getElementById('s360-'+s);
const canvas=el('canvas'), stage=el('stage'), start=el('start'), hint=el('hint');
const scenes=[
 {file:'atelier',name:'Atelier',obj:'Die Skulptur',info:'Ein Hotspot macht aus einem Blick eine nächste Handlung: Stück entdecken, Daten ansehen oder eine Beratung anfragen.',y:1.12,p:-.07},
 {file:'material',name:'Materialwand',obj:'Die Materialwand',info:'Vor Ort lässt sich aus einer einzigen Rundumaufnahme nachträglich ein enger Ausschnitt auf Oberflächen und Muster setzen.',y:0,p:0},
 {file:'lounge',name:'Lounge',obj:'Die Lounge',info:'Dieselbe Station lässt sich frei erkunden, als Kamerafahrt zeigen oder als Ausschnitt in ein kurzes Video einbauen.',y:0,p:-.15}
];
let gl, prog, tex, vbuf, uniforms, yaw=0, pitch=0, zoom=1.16, scene=0, ready=false, busy=false, pending=0, frame=0, dragging=null;
let w=1,h=1, detail=false;
const rad=Math.PI/180, cached=new Map();
const note=el('note'), point=el('point');
const vs='attribute vec2 pos; varying vec2 p; void main(){p=pos; gl_Position=vec4(pos,0.,1.);}';
const fs=`precision highp float;
varying vec2 p; uniform sampler2D view; uniform vec2 camera; uniform vec2 scale;
void main(){
vec3 r=normalize(vec3(p.x*scale.x,p.y*scale.y,1.));
float cp=cos(camera.y), sp=sin(camera.y), cy=cos(camera.x), sy=sin(camera.x);
r=vec3(r.x,cp*r.y+sp*r.z,cp*r.z-sp*r.y);
r=vec3(cy*r.x+sy*r.z,r.y,cy*r.z-sy*r.x);
vec2 uv=vec2(fract(.5+atan(r.x,r.z)/6.283185307),.5-asin(clamp(r.y,-1.,1.))/3.141592654);
gl_FragColor=texture2D(view,uv);}
`;
function compile(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
function init(){
 gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
 if(!gl)throw Error('WebGL nicht verfügbar');
 const v=compile(gl.VERTEX_SHADER,vs),f=compile(gl.FRAGMENT_SHADER,fs);
 prog=gl.createProgram();gl.attachShader(prog,v);gl.attachShader(prog,f);gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error('Shader nicht verfügbar');
 gl.useProgram(prog);gl.deleteShader(v);gl.deleteShader(f);
 uniforms=['camera','scale','view'].map(x=>gl.getUniformLocation(prog,x));
 vbuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
 const a=gl.getAttribLocation(prog,'pos');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(uniforms[2],0);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
}
function preload(i){
 if(cached.has(i))return cached.get(i);
 const promise=new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>{cached.delete(i);reject(Error('Panorama konnte nicht laden'))};im.src='/360/'+scenes[i].file+'.webp'});
 cached.set(i,promise);return promise;
}
function draw(){
 frame=0;if(!ready||!gl||gl.isContextLost())return;
 const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
 w=rect.width;h=rect.height;
 const dpr=Math.min(devicePixelRatio||1,1.65,1450/w);
 const cw=Math.round(w*dpr), ch=Math.round(h*dpr);if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
 gl.viewport(0,0,cw,ch);
 const fov=Math.tan(zoom*.5),sx=w>=h?fov:fov*w/h,sy=w>=h?fov*h/w:fov;
 gl.uniform2f(uniforms[0],yaw,pitch);gl.uniform2f(uniforms[1],sx,sy);gl.drawArrays(gl.TRIANGLES,0,6);
 const dot=scenes[scene];const ry=dot.y-yaw,dp=dot.p;
 const dx=Math.sin(ry)*Math.cos(dp),dy=Math.sin(dp),dz=Math.cos(ry)*Math.cos(dp);
 const py=Math.cos(pitch)*dy-Math.sin(pitch)*dz,pz=Math.cos(pitch)*dz+Math.sin(pitch)*dy;
 const nx=dx/(pz*sx),ny=py/(pz*sy);
 point.hidden=detail||busy||!(pz>.2&&Math.abs(nx)<.78&&Math.abs(ny)<.60);
 if(!point.hidden){point.style.left=(50+nx*50)+'%';point.style.top=(50-ny*50)+'%'}
}
function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
function closeNote(){const was=detail;detail=false;note.hidden=true;schedule();return was}
function fail(){
 ready=false;busy=false;canvas.hidden=true;start.hidden=false;start.disabled=false;start.textContent='Rundgang erneut starten';stage.removeAttribute('data-ready');el('hud').hidden=true;el('stations').hidden=true;point.hidden=true;
 hint.textContent='Rundumblick nicht verfügbar. Die Videos unten funktionieren auch ohne WebGL.';
}
async function choose(i){
 const ticket=++pending;busy=true;closeNote();hint.textContent='Kamerastandort lädt …';schedule();
 try{
  const im=await preload(i);if(ticket!==pending)return;
  if(gl?.isContextLost())throw Error('Kontext verloren');
  gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);
  if(gl.getError()!==gl.NO_ERROR)throw Error('Panorama nicht darstellbar');
  scene=i;yaw=0;pitch=0;zoom=1.16;busy=false;ready=true;
  canvas.hidden=false;stage.dataset.ready='yes';start.hidden=true;start.disabled=false;el('hud').hidden=false;el('stations').hidden=false;
  el('stations').querySelectorAll('[data-station]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.station)===i)));
  point.textContent='+ '+scenes[i].obj;
  hint.textContent=scenes[i].name+' · Zum Umschauen wischen oder ziehen';
  schedule();
 }catch{if(ticket===pending)fail()}
}
start.addEventListener('click',()=>{try{start.disabled=true;if(!gl||!prog||gl.isContextLost())init();choose(scene).then(()=>{if(ready)canvas.focus({preventScroll:true})});}catch{fail()}});
el('stations').addEventListener('click',e=>{const b=e.target.closest('[data-station]');if(b)choose(Number(b.dataset.station))});
const clamp=(n,l,u)=>Math.max(l,Math.min(u,n));
function move(dy,dp){yaw=(yaw+dy)%(Math.PI*2);pitch=clamp(pitch+dp,-1.34,1.34);schedule()}
function scale(d){zoom=clamp(zoom+d,.55,1.56);schedule()}
canvas.addEventListener('pointerdown',e=>{if(!ready||dragging||e.button!==0)return;dragging={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(dragging?.id!==e.pointerId)return;move((dragging.x-e.clientX)*zoom*.0029,(e.clientY-dragging.y)*zoom*.0029);dragging.x=e.clientX;dragging.y=e.clientY});
for(const k of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(k,e=>{if(dragging?.id===e.pointerId)dragging=null});
canvas.addEventListener('keydown',e=>{
 const dir={ArrowLeft:[-9,0],ArrowRight:[9,0],ArrowUp:[0,7],ArrowDown:[0,-7]}[e.key];
 if(dir){e.preventDefault();move(dir[0]*rad,dir[1]*rad)}else if(e.key==='+'||e.key==='-'){e.preventDefault();scale(e.key==='+'?-.14:.14)}
});
el('minus').onclick=()=>scale(.17);el('plus').onclick=()=>scale(-.17);
el('find').onclick=()=>{if(!ready||busy)return;const dot=scenes[scene];yaw=dot.y;pitch=dot.p;point.click();};
el('full').onclick=async()=>{
 if(document.fullscreenElement){await document.exitFullscreen();return}
 if(stage.dataset.expanded==='yes'){delete stage.dataset.expanded;el('full').textContent='Vollbild';schedule();return}
 try{if(!stage.requestFullscreen)throw Error('fallback');await stage.requestFullscreen()}catch{stage.dataset.expanded='yes';el('full').textContent='Vollbild verlassen';schedule()}
};
document.addEventListener('fullscreenchange',()=>{el('full').textContent=document.fullscreenElement?'Vollbild verlassen':'Vollbild';schedule()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&stage.dataset.expanded==='yes')el('full').click()});
point.onclick=()=>{el('detail-name').textContent=scenes[scene].obj;el('detail-copy').textContent=scenes[scene].info;detail=true;point.hidden=true;note.hidden=false;el('detail-close').focus()};
el('detail-close').onclick=()=>{closeNote();draw();if(!point.hidden)point.focus();else canvas.focus()};
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();++pending;fail()});
canvas.addEventListener('webglcontextrestored',()=>{gl=null;prog=null;hint.textContent='Rundumblick kann wieder gestartet werden.'});
if('ResizeObserver'in window)new ResizeObserver(schedule).observe(stage);window.addEventListener('resize',schedule);
const panel=el('modepanel'), tabs=[...document.querySelectorAll('#rundgang360 [data-mode]')];
const formats={
 tour:['Der Besucher führt selbst Regie.','Wisch oder zieh durch den Raum, spring zum nächsten Kamerastandort und öffne Details direkt in der Szene. Für Ausstellungen, Immobilien, Hotels und Hofläden.'],
 guide:['Du bestimmst, was zuerst ins Auge fällt.','Ein kurzer geführter Film mit gesetzten Blickwinkeln und Schnitten. Ideal als Erklärung auf deiner Website, im Verkaufsgespräch oder auf einem Bildschirm vor Ort.','studiofilm.mp4?v=2','16:9'],
 reel:['Ein neuer Ausschnitt, kein neuer Dreh.','Ein Hochformat-Ausschnitt aus derselben gerenderten Rundumansicht. Das Prinzip funktioniert auch für Reels, Stories, Standbilder und quadratische Kampagnenmotive.','studio-reel.mp4?v=2','9:16']
};
function selectTab(tab){
 for(const t of tabs){t.tabIndex=t===tab?0:-1;t.setAttribute('aria-selected',String(t===tab))}
 panel.setAttribute('aria-labelledby',tab.id);
 const [title,desc,src,aspect]=formats[tab.dataset.mode];
 const heading=document.createElement('h3'),copy=document.createElement('p');heading.textContent=title;copy.textContent=desc;panel.replaceChildren(heading,copy);
 if(src){
  const video=document.createElement('video');video.className='s360-video'+(aspect==='9:16'?' s360-portrait':'');video.controls=true;video.playsInline=true;video.preload='metadata';video.src='/360/'+src;video.setAttribute('aria-label',title+' Beispielvideo mit Instrumentalmusik.');
  const link=document.createElement('a');link.href=video.src;link.download=src;link.textContent='Beispielvideo herunterladen ('+aspect+')';
  panel.append(video,link);
 }
}
tabs.forEach((tab,index)=>{tab.onclick=()=>selectTab(tab);tab.onkeydown=e=>{let i={ArrowRight:(index+1)%tabs.length,ArrowLeft:(index+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1}[e.key];if(i===undefined)return;e.preventDefault();const t=tabs[i];selectTab(t);t.focus()}});
})();
