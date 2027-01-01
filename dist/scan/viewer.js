/* A cylindrical viewer. Render narrow perspective strips to avoid a WebGL
   requirement on embedded Android browsers and preserve the original export. */
(() => {
  'use strict';
  const el=id=>document.getElementById(id);
  const TAU=Math.PI*2, clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const view=el('view'), stage=el('stage'), ctx=view.getContext('2d',{alpha:false});
  let src, yaw=0, zoom=1, pitch=0, pending, pointer, request=0, fov=1, example=0;
  function canvas(w,h){
    const c=document.createElement('canvas'); c.width=w;c.height=h;return c;
  }
  async function load(path) {
    const im=new Image();im.src=path;await im.decode();return im;
  }
  async function studio(){
    const im=await load('/neubau/assets/raum.webp');
    const c=canvas(im.width,Math.round(im.width*.31)),g=c.getContext('2d');
    for(let i=0;i<c.height;i++){
      const v=.5+Math.atan((i+.5-c.height/2)*TAU/c.width)/Math.PI;
      g.drawImage(im,0,v*im.height-.5,im.width,1,0,i,c.width,1);
    }
    return c;
  }
  async function garden(){
    const faces=await Promise.all(['f','r','b','l'].map(p=>load('/360/biottos/startbilder/4/'+p+'.jpg')));
    const w=1608,h=358,c=canvas(w,h),g=c.getContext('2d');
    for(let x=0;x<w;x++){
      const t=(x+.5)/w*4, i=Math.round(t),a=(t-i)*Math.PI/2,im=faces[i%4];
      const u=(1+Math.tan(a))*im.width/2, height=h*im.height*Math.PI/w/Math.cos(a);
      g.drawImage(im,clamp(u-.5,0,im.width-1),im.height/2-height/2,1,height,x,0,1,h);
    }
    return c;
  }
  function paint(c,g,s,angle,z=1,dy=0,stride=1,custom){
    const W=c.width,H=c.height, f=s.width/TAU;
    const px=custom||Math.max(H*f/s.height, W*.395, H*.63)*z;
    const offset=clamp(dy*s.height,-(s.height-H*f/px)/2,(s.height-H*f/px)/2);
    for(let i=0;i<W;i+=stride){
      const x=i-W*.5, a=Math.atan(x/px),b=Math.atan((x+stride)/px);
      const u=((angle+a)*f%s.width+s.width)%s.width;
      const dh=H*f/Math.hypot(px,x+stride/2);
      const v=(s.height-dh)/2+offset, sw=(b-a)*f;
      if(u+sw>s.width){
        const n=Math.round((s.width-u)/sw*stride);
        if(n)g.drawImage(s,u,v,s.width-u,dh,i,0,n,H);
        if(n<stride)g.drawImage(s,0,v,sw-s.width+u,dh,i+n,0,stride-n,H);
      }else g.drawImage(s,u,v,sw,dh,i,0,stride,H);
    }
    return 2*Math.atan(W/(2*px));
  }
  function draw(){
    pending=null;
    if(!src||!view.clientWidth||!view.clientHeight)return;
    const r=Math.min(devicePixelRatio||1,2,1720/Math.max(view.clientWidth,view.clientHeight));
    const w=Math.round(view.clientWidth*r),h=Math.round(view.clientHeight*r);
    if(w!==view.width||h!==view.height){view.width=w;view.height=h}
    fov=paint(view,ctx,src,yaw,zoom,pitch,pointer?3:1);
    const deg=yaw*360/TAU;
    el('angle').textContent=((Math.round(deg)%360+360)%360)+'°';
    el('ticks').style.transform='translateX('+(-deg*3%50)+'px)';
  }
  function update(){if(!pending)pending=requestAnimationFrame(draw)}
  function show(c,y=0){
    request++;src=c;yaw=y;pitch=0;zoom=1;pointer=null;
    stage.classList.remove('explore');el('noView').hidden=true;update();
  }
  async function demo(which=0){
    const id=++request;
    example=which;
    el('sceneName').textContent=which?'Biottos · Foto':'Wohnatelier · 3D';
    try{
      const data=await (which?garden():studio());
      if(id===request)show(data,which?0:Math.PI-.085);
    }catch{if(id===request)el('noView').hidden=false}
  }
  function expand(on){
    stage.classList.toggle('big',on);
    el('maximize').setAttribute('aria-label',on?'Schliessen':'Ansicht vergrössern');
    el('maximize').firstElementChild.firstElementChild.setAttribute('href',on?'#cross':'#expand');
    el('intro').inert=el('controls').inert=document.querySelector('header').inert=on;
    update();
  }
  el('scene').onclick=()=>demo(1-example);
  el('maximize').onclick=()=>expand(!stage.classList.contains('big'));
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&stage.classList.contains('big'))expand(false)});
  view.addEventListener('pointerdown',e=>{
    if(!e.isPrimary)return;
    view.setPointerCapture(e.pointerId);
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,a:yaw,p:pitch};
  });
  view.addEventListener('pointermove',e=>{
    if(pointer?.id!==e.pointerId)return;
    const dx=e.clientX-pointer.x;
    if(Math.abs(dx)>3)stage.classList.add('explore');
    yaw=pointer.a-dx*fov/view.clientWidth;
    pitch=clamp(pointer.p-(e.clientY-pointer.y)/view.clientHeight/zoom,-.5,.5);
    update();
  });
  view.onlostpointercapture=()=>{pointer=null;update()};
  view.ondblclick=()=>{zoom=zoom>1?1:1.75;pitch=0;stage.classList.add('explore');update()};
  view.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','+','-','Home'].includes(e.key))return;
    if(e.key==='Home'){zoom=1;pitch=yaw=0}
    else if(e.key==='+'||e.key==='-')zoom=clamp(zoom+(e.key==='+'?.25:-.25),1,2.5);
    else yaw+=(e.key==='ArrowRight'?1:-1)*.14;
    e.preventDefault();stage.classList.add('explore');update();
  };
  new ResizeObserver(update).observe(stage);
  window.scannerView={show,demo,async samples(){
    const source=await studio(),frames=[];
    for(let i=0;i<12;i++){
      const c=canvas(540,720),px=c.width/(2*Math.tan(26*Math.PI/180));
      paint(c,c.getContext('2d',{willReadFrequently:true}),source,Math.PI+i*TAU/12,1,0,1,px);
      frames.push(c);
    }
    return frames;
  }};
  demo();
})();
