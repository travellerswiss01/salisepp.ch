'use strict';
const $=id=>document.getElementById(id), rad=Math.PI/180, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const rooms=[
 {key:'nordlicht',name:'Nordlicht',mood:'Weiss & Holz',yaw:151.6,pitch:-9,shot:'/41/nordlicht-view.webp',src:'/41/nordlicht.webp',locations:[
  [1340,430,'Kücheninsel','Eine helle Platte umrahmt die Front in Holzoptik. Auf der Rückseite stehen zwei Sitzplätze.','Soll die Insel bei dir vor allem Arbeitsfläche, Frühstücksplatz oder beides sein?'],
  [1262,339,'Glasvitrine','Die Glastüren lockern die weisse Küchenzeile auf. Ein Teil des Geschirrs bleibt auch bei geschlossenen Türen sichtbar.','Wir können für deine Küche offene Fächer und geschlossene Fronten vergleichen.'],
  [1398,350,'Offene Regale','Die kurzen Regalböden nutzen die Ecke neben der Haube und lassen die Ziegelwand sichtbar.','Was möchtest du täglich griffbereit haben?'],
  [1216,392,'Freistehender Kühlschrank','Die abgerundeten Ecken des freistehenden Geräts setzen sich von den geraden Küchenfronten ab.','Für deine Planung lohnt sich der Vergleich mit einem Kühlschrank hinter einer Möbelfront.']]},
 {key:'salbei',name:'Salbei',mood:'Grün & Naturtöne',yaw:-158,pitch:-12,shot:'/41/salbei-view.webp',src:'/41/salbei.webp',locations:[
  [55,447,'Salbeigrüne Fronten','Ein ruhiges Grün verbindet die Unterschränke mit den Regalen. Die helle Platte hebt sich von den matten Flächen ab.','Wie wirkt dieser Farbton bei dir am Fenster? Lass dir ein Farbmuster für zu Hause zeigen.'],
  [93,364,'Arbeitslicht','Unter den offenen Fächern fällt das Licht direkt auf die Arbeitsfläche. Der Bereich darüber bleibt zurückhaltend beleuchtet.','Wo möchtest du helles Licht zum Vorbereiten und wo lieber gedämpftes Licht?'],
  [159,479,'Kompakte Insel','Die schmale Insel bietet eine zweite Ablagefläche. An der Stirnseite sind Tassen und Vorräte ohne Türen zugänglich.','Welche Geräte sollen auf deiner Arbeitsfläche Platz finden?'],
  [301,428,'Frühstücksecke','Der runde Tisch sitzt direkt am Fenster. Die losen Stühle lassen sich je nach Besuch anders anordnen.','Wie viele Personen sitzen morgens bei dir am Tisch?']]},
 {key:'landhaus',name:'Landhaus',mood:'Leinen & warmes Holz',yaw:10,pitch:-7,shot:'/41/landhaus-view.webp',src:'/41/landhaus.webp',locations:[
  [692,334,'Pendelleuchten','Die beiden Leuchten hängen auf einer Linie über der Arbeitsfläche. Dazwischen bleibt Platz für offene Holzböden.','Mit welcher Lichtstimmung möchtest du den Abend in deiner Küche verbringen?'],
  [756,423,'Rahmenfronten','Die vertikalen Linien der hellen Türen greifen die Holzstruktur des Bodens auf. Über der Arbeitsplatte bleibt die Fensterfront frei.','Gemeinsam lassen sich glatte und profilierte Fronten für deinen Raum vergleichen.'],
  [859,417,'Arbeitstisch am Fenster','Der schlichte Tisch ist vom Fenster aus belichtet. Anders als eine fest eingebaute Insel kann er auch seinen Platz wechseln.','Soll der Tisch frei im Raum stehen oder Teil der Küchenzeile sein?']]}
];
const space=$('space'),panel=$('panel'),pins=$('spots'),poster=$('poster');
let canvas=$('pano'),gl,soft,program,texture,angleLoc,rangeLoc,source,srcW,srcH;
let yaw,pitch,zoom,w,h,fx,fy,scene=0,token=0,loaded=false,pending=false,rotating=false,prevTime=0,motion=0,setting=false;
const saved=new Map(),pics=new Map(),pointers=new Map();
let busyTimer,toastTime,dragTime=0,resetTimer,gesture,prevFocus,firstLoad=true;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fragment='precision highp float; varying vec2 xy; uniform sampler2D tex; uniform vec2 angle; uniform vec2 span; void main(){vec2 p=xy*span;float cp=cos(angle.y),sp=sin(angle.y);float z=cp-p.y*sp;float y=sp+p.y*cp;float a=atan(p.x,z)+angle.x; float b=atan(y,length(vec2(p.x,z))); gl_FragColor=texture2D(tex,vec2(fract(0.5+a/6.28318530718),clamp(0.5-b/3.14159265359,0.0,1.0)));}';
function engine(){
 try{
  gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power',preserveDrawingBuffer:false});
  if(!gl)throw Error('CPU');
  const shader=(type,code)=>{const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
  program=gl.createProgram();
  gl.attachShader(program,shader(gl.VERTEX_SHADER,'attribute vec2 a; varying vec2 xy; void main(){xy=a;gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('link');
  gl.useProgram(program);
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const pos=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
  angleLoc=gl.getUniformLocation(program,'angle');rangeLoc=gl.getUniformLocation(program,'span');
  texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cpu();switchRoom(scene,true)});
 }catch(err){cpu()}
}
function cpu(){
 gl=null;const fresh=document.createElement('canvas');fresh.id='pano';canvas.replaceWith(fresh);canvas=fresh;soft=canvas.getContext('2d',{alpha:false});
}
function mapImage(img){
 const max=gl?Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),navigator.deviceMemory&&navigator.deviceMemory<4?4096:8192):4096;
 let surface=img;
 if(img.width>max||soft){
  surface=document.createElement('canvas');surface.width=Math.min(img.width,max);surface.height=surface.width/2;
  surface.getContext('2d',{willReadFrequently:!!soft}).drawImage(img,0,0,surface.width,surface.height);
 }
 if(gl){
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,surface);
  if(gl.getError()!==gl.NO_ERROR){cpu();mapImage(img);return}
 }else{
  srcW=surface.width;srcH=surface.height;
  source=new Uint32Array(surface.getContext('2d').getImageData(0,0,srcW,srcH).data.buffer);
 }
 if(surface!==img)surface.width=surface.height=1;
}
let cpuImage;
function software(){
 const W=canvas.width,H=canvas.height;
 if(!cpuImage||cpuImage.width!==W||cpuImage.height!==H)cpuImage=soft.createImageData(W,H);
 const pix=new Uint32Array(cpuImage.data.buffer),P=rad*pitch,C=Math.cos(P),S=Math.sin(P),K=srcW/(2*Math.PI),off=(yaw/360+.5)*srcW;
 const dx=2*fx/W;
 for(let j=0;j<H;j++){
  const v=(1-2*(j+.5)/H)*fy,z=C-v*S,y=S+v*C;
  let x=dx*.5-fx,L=Math.atan2(x,z)*K+off,B=srcH/2-Math.atan2(y,Math.sqrt(x*x+z*z))*K;
  for(let i=0;i<W;){
   const len=Math.min(Math.abs(z)<.06&&Math.abs(x)<.1?1:8,W-i);
   x+=len*dx;
   const R=Math.atan2(x,z)*K+off,T=srcH/2-Math.atan2(y,Math.sqrt(x*x+z*z))*K;
   let d=R-L;if(d>srcW/2)d-=srcW;else if(d<-srcW/2)d+=srcW;
   const du=d/len,dv=(T-B)/len;
   let u=L,b=B;
   for(let q=0;q<len;q++){pix[j*W+i]=source[Math.min(srcH-1,Math.max(0,b|0))*srcW+Math.floor((u+2*srcW)%srcW)];i++;u+=du;b+=dv}
   L=R;B=T;
  }
 }
 soft.putImageData(cpuImage,0,0);
}
function size(){
 w=space.clientWidth;h=space.clientHeight;
 const limit=gl?3500000:((motion||pointers.size||rotating)?300000:1250000);
 const d=Math.min(2,window.devicePixelRatio||1,Math.sqrt(limit/(w*h)));
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 if(gl)gl.viewport(0,0,canvas.width,canvas.height);
 lens();
}
function lens(){
 const a=w/h;const hf=clamp(2*Math.atan(.57*a)/rad,51,100);
 fx=Math.tan(hf*.5*rad)/zoom;fy=fx/a;
}
function draw(){
 if(!loaded)return;
 yaw=(yaw%360+540)%360-180;pitch=clamp(pitch,-89,89);zoom=clamp(zoom,.76,3.8);
 if(soft)size();else lens();
 if(gl){gl.uniform2f(angleLoc,yaw*rad,pitch*rad);gl.uniform2f(rangeLoc,fx,fy);gl.drawArrays(gl.TRIANGLES,0,3)}
 else software();
 showPins();
}
function request(){if(!pending){pending=true;requestAnimationFrame(step)}}
function step(t){
 pending=false;
 if(rotating&&loaded){if(prevTime)yaw+=Math.min(50,t-prevTime)*.0085;prevTime=t}
 draw();if(rotating&&loaded)request();
}
function showPins(){
 const cp=Math.cos(pitch*rad),sp=Math.sin(pitch*rad),occupied=[];
 const band=$('rooms').getBoundingClientRect().top-23,edge=$('tools').getBoundingClientRect();
 const mobile=w<=740&&h>520;
 rooms[scene].locations.forEach(([u,v],i)=>{
  const pin=pins.children[i];if(!pin)return;
  const a=((u-720)/4-yaw)*rad,b=(360-v)*.25*rad;
  const X=Math.cos(b)*Math.sin(a),Z=Math.cos(b)*Math.cos(a),Y=Math.sin(b);
  const den=Z*cp+Y*sp,px=(1+X/den/fx)*w/2,py=(1-(Y*cp-Z*sp)/den/fy)*h/2;
  const hidden=den<.002||px<25||px>w-25||py<Math.min(108,h*.22)||py>band||
  (px>edge.left-22&&py>edge.top-22&&py<edge.bottom+22)||
  (px<(mobile?210:255)&&py>h-(mobile?218:137))||
  occupied.some(([x,y])=>Math.hypot(x-px,y-py)<49);
  pin.hidden=hidden;
  if(!hidden){pin.style.transform='translate3d('+(px-24)+'px,'+(py-24)+'px,0)';occupied.push([px,py])}
 });
}
const key=(s,i)=>s+'-'+i;
function markPins(){
 const count=saved.size;$('count').hidden=count===0;$('count').textContent=count;$('saved').setAttribute('aria-label','Merkliste, '+count+' Details');
 [...pins.children].forEach((pin,i)=>{
  const marked=saved.has(key(scene,i)),name=rooms[scene].locations[i][2];
  pin.classList.toggle('mark',marked);pin.setAttribute('aria-label',name+(marked?', gemerkt':'')+' ansehen');
  pin.innerHTML='<span class="point">'+icon(marked?'heart':'plus')+'</span><span class="tag">'+name+'</span>';
 });
}
function goHome(){const r=rooms[scene];yaw=r.yaw;pitch=r.pitch;zoom=1;request()}
function stop(){spin(false)}
function spin(b){
 rotating=b;prevTime=0;
 $('play').setAttribute('aria-pressed',String(b));$('play').title=b?'Drehung anhalten':'Automatisch drehen';$('play').setAttribute('aria-label',$('play').title);
 $('play').innerHTML=icon(b?'stop':'rotate');request();
}
function tip(msg){clearTimeout(toastTime);$('notice').hidden=false;$('notice').textContent=msg;toastTime=setTimeout(()=>$('notice').hidden=true,3100)}
function hideHint(){$('hint').classList.add('hide')}
function load(src){
 return new Promise((ok,fail)=>{const img=new Image();img.onload=()=>ok(img);img.onerror=fail;img.src=src})
}
async function switchRoom(s,force=false){
 stop();pointers.clear();if(loaded&&scene===s&&!force){goHome();hideHint();return}
 const run=++token;scene=s;const r=rooms[s];loaded=false;
 pins.replaceChildren();poster.src=r.shot;poster.alt='Vorschau der Küche '+r.name;poster.classList.remove('clear');
 $('title').textContent=r.name;$('caption').textContent=r.mood;
 [...$('rooms').children].forEach((node,i)=>node.setAttribute('aria-pressed',String(s===i)));
 space.setAttribute('aria-busy','true');$('hintText').textContent='360° wird geladen…';$('hint').classList.remove('hide');
 try{
  const img=await load(r.src);if(run!==token)return;
  mapImage(img);size();goHome();
  r.locations.forEach((v,i)=>{const pin=document.createElement('button');pin.className='pin';pin.hidden=true;pin.onclick=()=>details(s,i);pins.append(pin)});
  markPins();loaded=true;draw();poster.classList.add('clear');$('hintText').textContent=matchMedia('(pointer:coarse)').matches?'Zum Umsehen wischen':'Ziehen zum Umsehen';
  clearTimeout(busyTimer);
  if(firstLoad){busyTimer=setTimeout(hideHint,6000);firstLoad=false}else hideHint();
 }catch(e){if(run===token){hideHint();tip('Vorschau aktiv. Tippe auf die Küche, um das Panorama erneut zu laden.')}}
 if(run===token)space.setAttribute('aria-busy','false');
}
function motionTick(){motion=1;clearTimeout(resetTimer);resetTimer=setTimeout(()=>{motion=0;request()},165);request()}
function baseline(){
 const m=[...pointers.values()];if(!m.length)return;
 const [a,b]=m;gesture={x:a.x,y:a.y,yaw,pitch,zoom,fx,fy,d:b?Math.max(1,Math.hypot(b.x-a.x,b.y-a.y)):0}
}
space.addEventListener('pointerdown',e=>{
 if(e.button!==0||!loaded)return;
 hideHint();stop();space.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});baseline();space.classList.add('active');
});
space.addEventListener('pointermove',e=>{
 if(!pointers.has(e.pointerId)||!gesture)return;
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 const [a,b]=[...pointers.values()],g=gesture;
 if(b&&g.d){zoom=clamp(g.zoom*Math.hypot(a.x-b.x,a.y-b.y)/g.d,.76,3.8)}
 else{yaw=g.yaw-(a.x-g.x)*2*Math.atan(g.fx)/rad/w*1.17;pitch=clamp(g.pitch+(a.y-g.y)*2*Math.atan(g.fy)/rad/h,-89,89)}
 motionTick();
});
function endDrag(e){if(!pointers.delete(e.pointerId))return;baseline();if(!pointers.size)space.classList.remove('active');request()}
['pointerup','pointercancel','lostpointercapture'].forEach(n=>space.addEventListener(n,endDrag));
function scale(x){stop();hideHint();zoom=clamp(zoom*x,.76,3.8);motionTick()}
space.addEventListener('wheel',e=>{e.preventDefault();scale(Math.exp(-clamp(e.deltaY,-150,150)*.0019))},{passive:false});
space.ondblclick=()=>scale(zoom>1.3?1/zoom:1.75);
$('zin').onclick=()=>scale(1.24);$('zout').onclick=()=>scale(1/1.24);
$('center').onclick=()=>{stop();hideHint();goHome()};
$('play').onclick=()=>{hideHint();spin(!rotating)};
if(!document.fullscreenEnabled)$('full').hidden=true;
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch(e){tip('Vollbild ist in diesem Browser gesperrt.')}};
document.addEventListener('fullscreenchange',()=>{$('full').title=document.fullscreenElement?'Vollbild verlassen':'Vollbild';$('full').setAttribute('aria-label',$('full').title)});
window.addEventListener('keydown',e=>{
 if(panel.open||e.altKey||e.ctrlKey||e.metaKey)return;
 const moves={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,5],ArrowDown:[0,-5]};
 if(moves[e.key]){stop();yaw+=moves[e.key][0]/zoom;pitch+=moves[e.key][1]/zoom}
 else if(e.key==='Home'){$('center').click()}
 else if(e.key==='+'||e.key==='=')scale(1.2);
 else if(e.key==='-')scale(1/1.2);else return;
 e.preventDefault();hideHint();motionTick();
});
window.addEventListener('resize',()=>{size();request()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else request()});
const detailsImages=[['/41/p0-0.webp','/41/p0-1.webp','/41/p0-2.webp','/41/p0-3.webp'],['/41/p1-0.webp','/41/p1-1.webp','/41/p1-2.webp','/41/p1-3.webp'],['/41/p2-0.webp','/41/p2-1.webp','/41/p2-2.webp']];
function modal(content){
 stop();hideHint();pointers.clear();space.classList.remove('active');
 $('body').innerHTML=content;if(!panel.open)panel.showModal();
 panel.scrollTop=0;$('x').focus({preventScroll:true});
}
function heading(eye,name){return '<div class="eyebrow">'+eye+'</div><h2 id="dTitle">'+name+'</h2>'}
function button(id,text,svg='',style='primary'){return '<button type="button" class="pill '+style+'" id="'+id+'">'+(svg?icon(svg):'')+text+'</button>'}
$('x').onclick=()=>panel.close();
panel.addEventListener('click',e=>{if(e.target===panel){const b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close()}});
function details(s,i){
 const r=rooms[s],p=r.locations[i],k=key(s,i),kept=saved.has(k);
 modal('<img class="detailshot" src="'+detailsImages[s][i]+'" alt="'+p[2]+'"><div class="pad">'+heading('Küche '+r.name,p[2])+'<p>'+p[3]+'</p><p>'+p[4]+'</p><div class="actions">'+button('keep',kept?'Von der Merkliste entfernen':'Detail merken',kept?'check':'heart')+button('consult','Dazu beraten lassen','calendar','secondary')+'</div></div>');
 $('keep').onclick=()=>{if(kept)saved.delete(k);else saved.set(k,{s,i});markPins();panel.close();tip(kept?'Von der Merkliste entfernt':p[2]+' gemerkt')};
 $('consult').onclick=()=>{saved.set(k,{s,i});markPins();booking()};
}
function nameOf({s,i}){return rooms[s].name+' · '+rooms[s].locations[i][2]}
function wish(){
 return '<ul>'+Array.from(saved,([k,{s,i}])=>'<li><div><strong>'+rooms[s].locations[i][2]+'</strong><span class="subtle">'+rooms[s].name+'</span></div><button data-rm="'+k+'" title="Entfernen" aria-label="'+rooms[s].locations[i][2]+' entfernen">'+icon('close')+'</button></li>').join('')+'</ul>'
}
function connectRemove(){
 document.querySelectorAll('[data-rm]').forEach(bt=>bt.onclick=()=>{saved.delete(bt.dataset.rm);markPins();showSaved()});
}
function showSaved(){
 const items=rooms[scene].locations;
 modal('<div class="pad">'+heading('Küche 41','Meine Merkliste')+
 (saved.size?wish():'<p>Tippe auf ein Plus im Raum und merke dir, was dir gefällt. Du kannst auch direkt hier auswählen.</p>')+
 '<h3>Details in der Küche '+rooms[scene].name+'</h3><div class="pickers">'+items.map((p,i)=>'<button data-pick="'+i+'" aria-pressed="'+saved.has(key(scene,i))+'">'+icon(saved.has(key(scene,i))?'check':'plus')+p[2]+'</button>').join('')+'</div><div class="actions">'+button('advice','Beratung anfragen','calendar')+button('resume','Weiter umsehen','','secondary')+'</div><p class="subtle ending">Deine Auswahl bleibt bis zum Neuladen in dieser Tour.</p></div>');
 connectRemove();
 document.querySelectorAll('[data-pick]').forEach(bt=>bt.onclick=()=>{const i=+bt.dataset.pick,k=key(scene,i);if(saved.has(k))saved.delete(k);else saved.set(k,{s:scene,i});markPins();showSaved()});
 $('resume').onclick=()=>panel.close();$('advice').onclick=booking;
}
let dateValue='',daypart='Vormittag',place='Im Küchenstudio';
function datestr(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function booking(){
 const tomorrow=new Date();tomorrow.setDate(tomorrow.getDate()+1);const min=datestr(tomorrow);
 if(!dateValue||dateValue<min)dateValue=min;
 const t=saved.size?Array.from(saved.values(),nameOf).join(' · '):'Küche '+rooms[scene].name;
 modal('<div class="pad">'+heading('Terminanfrage · Demo','Beratung planen')+
 '<p class="subtle">Hier kannst du eine Anfrage ausprobieren. Es wird nichts verschickt oder reserviert.</p><div class="brief"><strong>Deine Auswahl</strong><p>'+t+'</p></div>'+
 '<form id="request"><label>Wunschtag<input id="date" type="date" required min="'+min+'" value="'+dateValue+'"></label><fieldset><legend>Tageszeit</legend><div class="flex">'+
 ['Vormittag','Nachmittag'].map(a=>'<label><input type="radio" name="when" value="'+a+'" '+(daypart===a?'checked':'')+'><span>'+a+'</span></label>').join('')+
 '</div></fieldset><label>Art der Beratung<select id="type">'+['Im Küchenstudio','Per Video','Telefonisch'].map(a=>'<option '+(a===place?'selected':'')+'>'+a+'</option>').join('')+
 '</select></label><div class="actions"><button type="submit" class="pill primary">Anfrage vorbereiten</button>'+button('amend','Auswahl bearbeiten','','secondary')+'</div></form></div>');
 function remember(){dateValue=$('date').value;daypart=document.querySelector('[name=when]:checked').value;place=$('type').value}
 $('amend').onclick=()=>{remember();showSaved()};
 $('request').onsubmit=e=>{
  e.preventDefault();remember();
  const day=new Intl.DateTimeFormat('de-CH',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date(dateValue+'T12:00:00'));
  const summary='Guten Tag\n\nIch interessiere mich für eine Küchenberatung. Besonders gefallen mir diese Details aus der Ausstellung.\n\n'+(saved.size?Array.from(saved.values(),item=>'• '+nameOf(item)).join('\n'):'• Küche '+rooms[scene].name)+'\n\nMein Terminwunsch ist '+day+' am '+daypart+'.\nBeratungsform · '+place+'\n\nWäre das bei Ihnen möglich?\n\nFreundliche Grüsse';
  modal('<div class="pad">'+heading('Vorschau · Demo','Deine Anfrage')+'<p class="subtle">Nur als Vorschau erstellt. Es wurde keine Nachricht verschickt und kein Termin gebucht.</p><div id="summary"></div><div class="actions">'+button('copy','Text kopieren')+button('adjust','Anfrage ändern','','secondary')+button('exit','Zurück zur Ausstellung','','secondary')+'</div></div>');
  $('summary').textContent=summary;$('copy').onclick=async()=>{
   try{await navigator.clipboard.writeText(summary);$('copy').textContent='Text kopiert'}
   catch(e){const sel=getSelection(),range=document.createRange();range.selectNodeContents($('summary'));sel.removeAllRanges();sel.addRange(range);
   let ok=false;try{ok=document.execCommand('copy')}catch(e){}$('copy').textContent=ok?'Text kopiert':'Text markiert, bitte kopieren'}
  };
  $('adjust').onclick=booking;$('exit').onclick=()=>panel.close();
 }
}
function info(){
 modal('<div class="pad">'+heading('Eine Mustertour von SALISEPP 360°','Küche 41')+
 '<p>Eine ganze Küche im Briefkasten? In den 41. Brief passen sogar drei.</p>'+
 '<h3>So geht die Tour</h3><p>Ziehe das Bild mit der Maus oder wische mit dem Finger. Mit zwei Fingern oder dem Mausrad zoomst du. Das Fadenkreuz holt die Küchenzeile zurück.</p>'+
 '<p>Wähle ein Plus für die Nahansicht. Über das Herz findest du deine Merkliste. Die Beratung kannst du ohne persönliche Daten testen.</p>'+
 '<p class="subtle">Tastatur · Pfeiltasten zum Umsehen, + und − zum Zoomen, Pos1 zum Zentrieren und Escape zum Schliessen.</p>'+
 '<h3>Bildnachweis</h3><p class="subtle">Die drei Räume sind fotografierte Studios. Die Küchennamen sind für diese Demo erfunden. Es gibt keine Verbindung zu einem bestimmten Küchenanbieter.</p>'+
 '<p class="subtle">360°-Fotografie von Sergej Majboroda · Poly Haven · <a target="_blank" rel="noopener noreferrer" href="https://polyhaven.com/license">CC0</a>. Für den Rundgang komprimiert und als Detailansichten projiziert.</p>'+
 '<p class="subtle"><a target="_blank" rel="noopener noreferrer" href="https://polyhaven.com/a/brown_photostudio_04">Brown Photostudio 04</a><br><a target="_blank" rel="noopener noreferrer" href="https://polyhaven.com/a/christmas_photo_studio_07">Christmas Photo Studio 07</a><br><a target="_blank" rel="noopener noreferrer" href="https://polyhaven.com/a/studio_country_hall">Studio Country Hall</a></p>'+
 '<div class="actions">'+button('closeInfo','Zur Ausstellung')+'</div></div>');
 $('closeInfo').onclick=()=>panel.close();
}
$('credit').onclick=$('about').onclick=info;$('saved').onclick=showSaved;$('book').onclick=booking;
rooms.forEach((r,i)=>{
 const b=document.createElement('button');b.className='room';b.title='Küche '+r.name+' öffnen';b.innerHTML='<img alt="" src="'+r.shot+'" draggable="false"><span>'+r.name+'</span>';b.onclick=()=>switchRoom(i);$('rooms').append(b);
});
engine();size();switchRoom(0);
