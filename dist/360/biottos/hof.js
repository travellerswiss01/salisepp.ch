'use strict';
const $=id=>document.getElementById(id), allNames=['Biottos Lädeli',t('path'),t('vinegar'),t('gifts'),t('toward'),'Öpfelbalsamico'], allAssets=[0,1,2,5,3,4];
// Each tail and tip was picked on visible paving in a 440 × 290 reference
// projection (92° HFOV, -20° pitch). IDs are the original photo positions.
const floorMarks=[
 [[1,0,[211,259],[227,214]]],
 [[2,103,[220,249],[240,200]],[0,-143,[166,252],[132,214]]],
 [[3,-8,[227,262],[245,220]],[1,126,[261,258],[281,207]]],
 [[4,2,[274,277],[287,237]],[2,-175,[117,265],[105,214]]],
 [[5,4,[212,282],[216,243]],[3,-175,[225,255],[232,209]]],
 [[4,-165,[215,259],[221,216]]]
];
const allStarts=[[matchMedia('(max-width:620px)').matches?20:-6,-16],[98,-19],[-12,-18],[10,-18],[3,-21],[-2,-12]];
const modeKey='biottos-geschenkplakat-v1';
let saved=null;try{saved=localStorage.getItem(modeKey)}catch{}
const flag=new URL(location.href).searchParams.get('geschenkplakat');
const giftsVisible=(flag==='0'||flag==='1'?flag:saved)==='1';
const route=giftsVisible?[0,1,2,3,4,5]:[0,1,2,4,5];
const names=route.map(i=>allNames[i]),assetIndex=route.map(i=>allAssets[i]),starts=route.map(i=>allStarts[i]),last=route.length-1;
const menu=$('tour-menu');
function setMenu(open,restore=false){menu.setAttribute('aria-expanded',String(open));if(restore)menu.focus()}
menu.onclick=()=>setMenu(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.top-actions'))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true')setMenu(false,true)});
const versionBtn=$('view-version');
versionBtn.textContent=t(giftsVisible?'hide':'show');
versionBtn.setAttribute('aria-pressed',String(giftsVisible));
versionBtn.onclick=()=>{const mode=giftsVisible?'0':'1';try{localStorage.setItem(modeKey,mode)}catch{};const url=new URL(location.href);url.searchParams.set('geschenkplakat',mode);const next=mode==='1'?[0,1,2,3,4,5]:[0,1,2,4,5];const physical=route[current];url.hash='station-'+next.indexOf(physical===3&&mode==='0'?4:physical);location.assign(url.href)};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches, fov=matchMedia('(max-width:620px)').matches?70:97;
function pin(el,args){const directShop=args.poster==='essig';const b=document.createElement(directShop?'a':'button');if(directShop){b.className='shop-hotspot';b.href='https://biottoslaedeli.ch/sortiment';b.target='_blank';b.rel='noopener noreferrer';}else b.type='button';b.setAttribute('aria-label',args.label);if(directShop){b.innerHTML='<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M7 21 21 7M11 7h10v10" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>'}else{b.textContent='+';b.onclick=()=>args.poster?openPoster(args.poster):activateBottle();if(!args.poster){el.classList.add('product-bottle');b.addEventListener('pointerenter',previewBottle);b.addEventListener('pointerleave',leaveBottle);b.addEventListener('focus',previewBottle);b.addEventListener('blur',leaveBottle)}}const label=document.createElement('span');label.textContent=args.label;el.append(b,label)}
const hashStop=location.hash.match(/^#station-(\d+)$/);
const initStop=hashStop?Math.min(last,Number(hashStop[1])):0;
let current=initStop, busy=true;
const pano=$('panorama');
const touchScreen=matchMedia('(pointer: coarse)').matches;
if(touchScreen)pano.setAttribute('data-tour-mobile-render','');
const compact=new URL(location.href).searchParams.get('ansicht')==='kompakt';
document.getElementById('feedback').textContent=t('loading');
for(const option of document.getElementById('quantity').options)option.textContent=option.value+' '+t(option.value==='1'?'singular':'plural');
languageSelect.onchange=()=>{const url=new URL(location.href);url.searchParams.set('lang',languageSelect.value);url.hash='station-'+current;try{localStorage.setItem('biottos-hof-sprache',languageSelect.value)}catch{};location.assign(url.href)};
const scenes=Object.fromEntries(names.map((label,i)=>{const [yaw,pitch]=starts[i],hotSpots=[];if(route[i]===2||route[i]===3){const poster=route[i]===2?'essig':'geschenk';const [yaw,pitch]=route[i]===2?[2,-11]:[-16,-18];hotSpots.push({yaw,pitch,cssClass:'bottle',createTooltipFunc:pin,createTooltipArgs:{label:t(route[i]===2?'posterShop':'posterGift'),poster}})}if(i===last){hotSpots.push({yaw:-3,pitch:-12,cssClass:'bottle',createTooltipFunc:pin,createTooltipArgs:{label:t('bottle')}});}return ['s'+i,{type:'multires',yaw,pitch,multiRes:{basePath:(compact?'startbilder/':'sz/')+assetIndex[i],path:compact?'/%s':'/%l/%s%y_%x',fallbackPath:compact?'/%s':'/fallback/%s',extension:'jpg',tileResolution:512,maxLevel:compact?1:4,cubeResolution:compact?512:4096},hotSpots}]}));
const viewer=pannellum.viewer('panorama',{default:{firstScene:'s'+initStop,autoLoad:false,showControls:false,sceneFadeDuration:(reduced||touchScreen||compact)?0:450,hfov:fov,minHfov:28,maxHfov:115,multiResMinHfov:true,friction:.16,escapeHTML:true,strings:{genericWebGLError:t('error')}},scenes});
// Approximate panorama positions derived from each scene and a north-up SWISSIMAGE crop.
const coordinates=[[51.3,19.5],[62.3,34.3],[57,51.8],[50.8,64.3],[45,77.5],[38.8,92.8]];
const mapPoints=route.map(i=>coordinates[i]);
const mapGuide=Object.freeze([43,75,-26,-18,-5,0]);
const drawNS='http://www.w3.org/2000/svg';
const street=document.createElementNS(drawNS,'text');
street.setAttribute('class','map-street');street.setAttribute('x','108');street.setAttribute('y','24');street.setAttribute('transform','rotate(24 108 24)');street.textContent='Hauptstrasse';$('map-track').append(street);
const north=document.createElementNS(drawNS,'text');
north.setAttribute('class','map-north');north.setAttribute('x','149');north.setAttribute('y','16');north.textContent='↑ N';$('map-track').append(north);
const road=document.createElementNS(drawNS,'polyline');road.setAttribute('points',mapPoints.map(x=>x.join(',')).join(' '));$('map-track').append(road);
const mapButtons=mapPoints.map(([x,y],i)=>{
 const b=document.createElement('button');b.type='button';b.style.left=(x/1.66)+'%';b.style.top=(y/1.25)+'%';b.setAttribute('aria-label',names[i]);b.title=names[i];b.onclick=()=>go(i);
 const beam=document.createElement('span');beam.className='map-beam';beam.setAttribute('aria-hidden','true');const dot=document.createElement('b');dot.textContent=String(i+1);b.append(beam,dot);$('map-stops').append(b);return b;
});
function updateMap(i){
 mapButtons.forEach((b,j)=>b.setAttribute('aria-current',i===j?'location':'false'));
 $('map-label').textContent=names[i];$('map-index').textContent=String(i+1)+' / '+String(names.length);
}
function mapFacing(yaw){
 const i=route[current];const next=Math.min(current+1,last),prev=Math.max(current-1,0);
 const x=mapPoints[next][0]-mapPoints[current][0],y=mapPoints[next][1]-mapPoints[current][1];
 const b=current===last?Math.atan2(mapPoints[prev][0]-mapPoints[current][0],mapPoints[current][1]-mapPoints[prev][1])*180/Math.PI:Math.atan2(x,-y)*180/Math.PI;
 const local=(floorRows[current].find(row=>row.to===(current===last?prev:next))?.rays[4][0]??mapGuide[i]*radians)/radians;
 mapButtons[current].style.setProperty('--facing',(b+yaw-local).toFixed(1)+'deg');
}
// Outline traced against the actual #032 panorama, projected with its camera. No generated pixels.
const tracePx=[[654,301],[678,298],[690,304],[694,313],[696,344],[693,363],[702,380],[712,397],[717,411],[717,440],[715,485],[713,530],[710,577],[708,626],[706,665],[701,678],[688,686],[651,687],[637,683],[634,673],[635,649],[637,610],[638,559],[638,510],[638,464],[638,430],[640,407],[646,388],[654,373],[659,356],[655,344],[655,322]];
const radians=Math.PI/180,traceW=1363,traceH=936;
function screenRays(points,yaw=-2,pitch=-12,hfov=97){
 const sin0=Math.sin(pitch*radians),cos0=Math.cos(pitch*radians),f0=(traceW/2)/Math.tan(hfov*radians/2);
 return points.map(([x,y])=>{
 const a=(x-traceW/2)/f0,h=(traceH/2-y)/f0;
 return [Math.atan2(a,cos0-h*sin0)+yaw*radians,Math.atan2(sin0+h*cos0,Math.hypot(a,cos0-h*sin0))];
})}
const outline=screenRays(tracePx);
const trace=$('bottle-trace'),edge=$('bottle-edge'),strokes=[$('bottle-line'),$('bottle-spark')];
const finePointer=matchMedia('(hover: hover) and (pointer: fine)');
let bottleTimer=0;
function activateBottle(){
 if(bottleTimer)return;
 if(reduced){openProduct();return}
 trace.classList.remove('is-preview');
 trace.classList.add('is-tracing');
 bottleTimer=window.setTimeout(()=>{
  bottleTimer=0;trace.classList.remove('is-tracing');
  if(current===last&&!busy&&!document.querySelector('dialog[open]'))openProduct();
 },610);
}
function setTracePath(path){
 for(const shape of [edge,...strokes])if(path)shape.setAttribute('d',path);else shape.removeAttribute('d');
 if(!path){trace.classList.remove('is-preview','is-tracing');if(bottleTimer){clearTimeout(bottleTimer);bottleTimer=0}}
}
function smoothOutline(points){
 const n=points.length, xy=(x,y)=>x.toFixed(1)+' '+y.toFixed(1);
 return 'M'+xy(...points[0])+points.map(([x,y],i)=>{
  const [ax,ay]=points[(i+n-1)%n], [bx,by]=points[(i+1)%n], [cx,cy]=points[(i+2)%n];
  return 'C'+xy(x+(bx-ax)*.115,y+(by-ay)*.115)+' '+xy(bx-(cx-x)*.115,by-(cy-y)*.115)+' '+xy(bx,by);
 }).join('')+'Z';
}
let traceKey='';
function updateTrace(yaw){
 const w=viewWidth,h=viewHeight,p=viewer.getPitch(),vf=viewer.getHfov();
 const on=current===last&&!busy;
 const key=[on,yaw,p,vf,w,h].join('|');if(key===traceKey)return;traceKey=key;
 if(!on){setTracePath('');return}
 const len=w/2/Math.tan(vf*radians/2),cp=Math.cos(p*radians),sp=Math.sin(p*radians);
 const projected=outline.map(([y,i])=>{
 const a=y-yaw*radians,k=Math.sin(i),q=Math.cos(i),z=q*Math.cos(a),d=k*sp+z*cp;
 if(d<=.08)return null;
 return [w/2+len*q*Math.sin(a)/d,h/2-len*(k*cp-z*sp)/d];
 });
 if(projected.includes(null)){setTracePath('');return}
 setTracePath(smoothOutline(projected));
}
edge.onclick=activateBottle;
function previewBottle(e){if(e.type==='focus'||(finePointer.matches&&e.pointerType==='mouse'))trace.classList.add('is-preview')}
function leaveBottle(){trace.classList.remove('is-preview')}
edge.addEventListener('pointerenter',previewBottle);edge.addEventListener('pointerleave',leaveBottle);
// Pannellum mounts hotspots per scene, so the button listeners are attached when it is built.

const houseSign=$('house-sign');
// Measured on the side wall, above the canopy, in a 55° / 0° / 60° reference view.
const signRays=screenRays([[330.67,282.9],[460.03,314.15],[460.41,344.98],[328.84,318.14]],55,0,60);
$('salisepp-sign-print').setAttribute('aria-label','salisepp.ch: '+t('saliseppHook'));
$('salisepp-sign-print').onclick=()=>$('salisepp-poster').showModal();
const pricePlane=$('price-plane');
// #032: the back and front edges follow the table width. The two depth
// edges meet at the tabletop vanishing point, near (717, 309) in this view.
const priceRays=screenRays([[608,708],[946,708],[1054,895],[557,895]]);
const surfaceFrames=new WeakMap();
function projectSurface(yaw,surface,rays,baseW,baseH,on){
 const w=viewWidth,h=viewHeight,p=viewer.getPitch(),fov=viewer.getHfov();
 const key=[on,yaw,p,fov,w,h].join('|');if(key===surfaceFrames.get(surface))return;surfaceFrames.set(surface,key);
 if(!on){surface.hidden=true;return}
 const len=w/2/Math.tan(fov*radians/2),cp=Math.cos(p*radians),sp=Math.sin(p*radians);
 const c=rays.map(([y,i])=>{
  const a=y-yaw*radians,k=Math.sin(i),q=Math.cos(i),z=q*Math.cos(a),d=k*sp+z*cp;
  return d>.14?[w/2+len*q*Math.sin(a)/d,h/2-len*(k*cp-z*sp)/d]:null;
 });
 if(c.includes(null)||c.every(([x])=>x<0)||c.every(([x])=>x>w)||c.every(([,y])=>y<0)||c.every(([,y])=>y>h)){surface.hidden=true;return}
 const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=c;
 const dx1=x1-x2,dx2=x3-x2,dy1=y1-y2,dy2=y3-y2,dx=x0-x1+x2-x3,dy=y0-y1+y2-y3,det=dx1*dy2-dx2*dy1;
 if(Math.abs(det)<1){surface.hidden=true;return}
 const g=(dx*dy2-dx2*dy)/det,j=(dx1*dy-dx*dy1)/det;
 const a=x1-x0+g*x1,b=x3-x0+j*x3,d=y1-y0+g*y1,e=y3-y0+j*y3;
 const vals=[a/baseW,d/baseW,0,g/baseW,b/baseH,e/baseH,0,j/baseH,0,0,1,0,x0,y0,0,1];
 surface.style.transform='matrix3d('+vals.map(n=>n.toFixed(8)).join(',')+')';
 surface.hidden=false;
}
const floorLayer=$('floor-arrows'), floorLogo=$('floor-brand');
// Cover the existing panorama stamp with a signed disc in the same ground plane.
const floorLogoRays=[[-.377,.377],[.377,.377],[.377,-.377],[-.377,-.377]].map(groundRay);
const ns='http://www.w3.org/2000/svg';
function groundAt(yaw,[x,y]){
 const f=220/Math.tan(46*radians),a=(x-220)/f,h=(145-y)/f,p=-20*radians,y0=yaw*radians;
 const z=Math.cos(p)-h*Math.sin(p), py=Math.sin(p)+h*Math.cos(p);
 return [(a*Math.cos(y0)+z*Math.sin(y0))/-py,(-a*Math.sin(y0)+z*Math.cos(y0))/-py];
}
function groundRay([x,z]){return [Math.atan2(x,z),Math.atan2(-1,Math.hypot(x,z))]}
function floorShape(yaw,tail,tip){
 const [x,z]=groundAt(yaw,tail),[tx,tz]=groundAt(yaw,tip),dx=tx-x,dz=tz-z;
 return [[-.22,0],[.22,0],[.22,.53],[.48,.53],[0,1],[-.48,.53],[-.22,.53]].map(([u,v])=>
  groundRay([x+dx*v+dz*u*.72,z+dz*v-dx*u*.72]));
}
const floorRows=route.map(i=>floorMarks[i].flatMap(([dest,yaw,tail,tip])=>{
 const to=route.indexOf(!giftsVisible&&dest===3?(i===2?4:2):dest);
 if(to<0)return [];
 const polygon=document.createElementNS(ns,'path');
 const b=document.createElement('button');
 b.type='button';b.className='floor-target';b.hidden=true;b.setAttribute('aria-label',names[to]);
 b.dataset.destination=String(to); b.onclick=()=>go(to,true);
 for(const [event,on] of [['pointerenter',true],['pointerleave',false],['focus',true],['blur',false]])b.addEventListener(event,()=>polygon.classList.toggle('floor-active',on));
 $('floor-ink').append(polygon);floorLayer.append(b);
 return [{rays:floorShape(yaw,tail,tip),to,b,polygon}];
}));
let floorFrame='';
function updateFloor(yaw){
 const w=viewWidth,h=viewHeight,p=viewer.getPitch(),fov=viewer.getHfov();
 const key=[current,busy,yaw,p,fov,w,h].join('|');
 if(key===floorFrame)return;floorFrame=key;
 const f=w/2/Math.tan(fov*radians/2),cp=Math.cos(p*radians),sp=Math.sin(p*radians);
 const project=([y,i])=>{
  const a=y-yaw*radians,k=Math.sin(i),q=Math.cos(i),z=q*Math.cos(a),d=k*sp+z*cp;
  return d>.14?[w/2+f*q*Math.sin(a)/d,h/2-f*(k*cp-z*sp)/d]:null;
 };
 for(let i=0;i<floorRows.length;i++)for(const {polygon,b,rays} of floorRows[i]){
  const c=i===current&&!busy?rays.map(project):[];
  if(!c.length||c.includes(null)){b.hidden=true;polygon.removeAttribute('d');continue}
  const xx=c.map(p=>p[0]),yy=c.map(p=>p[1]),x0=Math.min(...xx),x1=Math.max(...xx),y0=Math.min(...yy),y1=Math.max(...yy);
  if(x0<7||x1>w-7||y0<7||y1>h-7){b.hidden=true;polygon.removeAttribute('d');continue}
  polygon.setAttribute('d','M'+c.map(p=>p.map(v=>v.toFixed(2)).join(' ')).join('L')+'Z');
  b.style.left=((x0+x1)/2)+'px';b.style.top=((y0+y1)/2)+'px';
  b.style.width=Math.max(48,x1-x0+12)+'px';b.style.height=Math.max(48,y1-y0+12)+'px';b.hidden=false;
 }
 projectSurface(yaw,floorLogo,floorLogoRays,100,100,p < -30&&!busy);
}
let viewWidth=pano.clientWidth,viewHeight=pano.clientHeight,aligned='';
const mobileLayout=matchMedia('(max-width: 620px), (pointer: coarse) and (orientation: landscape) and (max-height: 520px)');
const houseHistory=initHouseHistory({viewer,screenRays,projectSurface,language:TOUR_LANG,reducedMotion:reduced,invalidate:()=>{aligned='';alignArrows()}});
function alignArrows(){const yaw=viewer.getYaw();if(document.hidden||!Number.isFinite(yaw)||!viewWidth||!viewHeight)return;const state=[current,busy,yaw,viewer.getPitch(),viewer.getHfov(),viewWidth,viewHeight,mobileLayout.matches].join('|');if(state===aligned)return;aligned=state;if(!mobileLayout.matches)mapFacing(yaw);houseHistory.render(yaw,current===0&&!busy);projectSurface(yaw,houseSign,signRays,224,110,current===0&&!busy&&!houseHistory.active);projectSurface(yaw,pricePlane,priceRays,226,178,current===last&&!busy);updateTrace(yaw);updateFloor(yaw)}
// Update overlays after the panorama has rendered, not in a separate permanent loop.
viewer.on('viewrender',alignArrows);
function measureView(){viewWidth=pano.clientWidth;viewHeight=pano.clientHeight;alignArrows()}
if(typeof ResizeObserver==='function')new ResizeObserver(measureView).observe(pano);
else window.addEventListener('resize',measureView);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)measureView()});
function go(i,fromFloor=false){if(i<0||i>=names.length||busy)return;if(current===i){viewer.lookAt(starts[i][1],starts[i][0],fov,reduced?0:500);return}const [yaw,pitch]=starts[i];const backward=fromFloor&&i<current;const reverse=backward&&floorMarks[route[i]].find(([to])=>to<route[i]);viewer.loadScene('s'+i,reverse?-26:pitch,reverse?reverse[1]:yaw,fov)}
const controls = initTourControls({
  viewer, names, assetIndex, currentScene: () => current, navigate: go,
  ready: () => !busy, reducedMotion: reduced
});
function update(i) {
  current = i;
  const url = new URL(location.href);
  url.hash = i ? 'station-' + i : '';
  if (location.hash !== url.hash) history.replaceState(null, '', url.href);
  updateMap(i);
  $('scene').textContent = names[i];
  $('counter').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(names.length).padStart(2, '0');
  controls.renderScene(i);
}
update(initStop);
const feedback=$('feedback');
function tourState(state,text=''){feedback.dataset.state=state;feedback.textContent=text;if(state==='ready')document.body.dataset.tourStarted='1'}
viewer.on('scenechange',id=>{busy=true;tourState('loading',t('loading'));update(Number(id.slice(1)));alignArrows()});
viewer.on('load',()=>{busy=false;tourState('ready');houseHistory.onLoad();alignArrows()});
viewer.on('error',()=>{busy=true;tourState('failed',t('error'));alignArrows()});
$('panorama').addEventListener('webglcontextlost',()=>{busy=true;tourState('failed',t('error'))},true);
$('cart').onclick=()=>{setMenu(false);showCart()};
const max=3, storage='biottos-hof-500ml';let n=0;try{n=Math.max(0,Math.min(max,parseInt(localStorage.getItem(storage),10)||0))}catch{};function sync(){try{localStorage.setItem(storage,String(n))}catch{};$('count').textContent=String(n)}
const posters={essig:{title:t('vinegar'),image:'plakat-029.jpg',button:t('viewVinegar'),href:'https://biottoslaedeli.ch/produkte/apfelessig'},geschenk:{title:t('gifts'),image:'plakat-030.jpg',button:t('viewGifts'),href:'https://biottoslaedeli.ch/geschenkkoerbe'}};
function openPoster(key){const p=posters[key];$('poster-title').textContent=p.title;$('poster-image').src=p.image;$('poster-image').alt='Detail des Originalplakats: '+p.title;$('poster-link').textContent=p.button;$('poster-link').href=p.href;$('poster').showModal()}
function priceObject(el){
 const card=document.createElement('button');card.type='button';card.className='table-price-card';card.setAttribute('aria-label',t('openprice'));

 const top=document.createElement('img');top.src='logo-biottos.png';top.className='paper-shop-logo';top.alt='';top.width=89;top.height=17;
 const heading=document.createElement('strong');heading.textContent=t('price');
 card.append(top,heading);
 for(const [i,slug] of ['apfelbalsamico','birnel','chli-fii'].entries()){
  const line=document.createElement('span');line.className='card-line';
  const pic=document.createElement('img');pic.src='produkte/'+slug+'.webp';pic.alt='';pic.width=25;pic.height=21;
  const title=document.createElement('span');title.textContent=t('group'+(i+1));
  line.append(pic,title);card.append(line);
 }
 const note=document.createElement('span');note.className='card-tap';note.textContent=t('tap');card.append(note);
 card.onclick=()=>openPrices();el.append(card);
}
let priceGroup=0;priceObject(pricePlane);
function openPrices(){priceGroup=0;renderPrices();$('prices').showModal()}
function renderPrices(){
 const tabs=$('price-tabs'),rows=$('price-rows');tabs.replaceChildren();rows.replaceChildren();
 BIOTTOS_PREISE.forEach((type,i)=>{
  const b=document.createElement('button');b.type='button';b.textContent=t('group'+(i+1));b.setAttribute('aria-pressed',String(i===priceGroup));
  b.onclick=()=>{priceGroup=i;renderPrices();tabs.children[i].focus()};tabs.append(b);
 });
 for(const item of BIOTTOS_PREISE[priceGroup].items){
  const row=document.createElement('section');row.className='price-row';
  const link=document.createElement('a');link.href='https://biottoslaedeli.ch/produkte/'+item.slug;link.target='_blank';link.rel='noopener noreferrer';link.textContent=item.title+(item.slug==='apfelbalsamico'?'':' ↗');
  if(item.slug==='apfelbalsamico'){link.href=BIOTTOS_BUY[0]?'https://biottoslaedeli.myshopify.com/cart/'+BIOTTOS_BUY[0].id+':1':link.href;link.onclick=e=>{e.preventDefault();$('prices').close();$('quick-buy').showModal()};}
  const photo=document.createElement('img');photo.src='produkte/'+item.slug+'.webp';photo.alt=item.title;photo.loading='lazy';photo.width=72;photo.height=74;
  row.append(photo);const info=document.createElement('div');info.append(link);row.append(info);
  const values=document.createElement('div');values.className='price-variants';
  for(const v of item.variants){const line=document.createElement('span');line.textContent=[v.size,v.price].filter(Boolean).join(' · ');values.append(line)}
  info.append(values);rows.append(row);
 }
}
for(const [i,v] of BIOTTOS_BUY.entries()){
 const a=document.createElement('a');a.className='buy-size';a.href='https://biottoslaedeli.myshopify.com/cart/'+v.id+':1';a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',t('buyApple')+' · '+v.size+' · '+v.price);
 const image=document.createElement('img');image.src='produkte/apfelbalsamico'+(i===2?'-500':'')+'.webp';image.alt='';image.height=54;image.width=42;
 const size=document.createElement('b');size.textContent=v.size;const cost=document.createElement('span');cost.className='buy-amount';cost.textContent=v.price;
 const label=document.createElement('span');label.className='buy-go';label.textContent=t('buy')+' ↗';a.append(image,size,cost,label);$('buy-sizes').append(a);
}
$('buy-fast').onclick=()=>{setMenu(false);$('quick-buy').showModal()};
function openProduct(){for(const q of $('quantity').options)q.hidden=Number(q.value)>max-n;$('quantity').value='1';$('add').disabled=n===max;$('limit').hidden=n!==max;$('product').showModal()}
$('add').onclick=()=>{if(!$('product').open||n>=max)return;n=Math.min(max,n+(Number($('quantity').value)||1));sync();$('product').close();showCart()};
function showCart(){$('line').textContent=n?n+' × '+t('bottle'):t('empty');$('total').textContent=n?t('subtotal')+': CHF '+(n*36.90).toFixed(2):'';$('remove').hidden=$('checkout').hidden=!n;if(n)$('checkout').href='https://biottoslaedeli.myshopify.com/cart/53952274071818:'+n;if(!$('basket').open)$('basket').showModal()}
$('remove').onclick=()=>{n=0;sync();showCart()};document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());sync();
// Start only after all listeners and controls have been registered.
viewer.loadScene('s'+initStop,starts[initStop][1],starts[initStop][0],fov);
if(viewer.isLoaded()){busy=false;tourState('ready');houseHistory.onLoad();alignArrows()}
