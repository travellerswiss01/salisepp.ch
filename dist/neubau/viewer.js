'use strict';
function room(canvas,hotspots) {
  const TAU=Math.PI*2, PI=Math.PI, clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
  const cameras=[[-.246,-.115],[1.365,-.157],[3.232,-.146]];
  let yaw=cameras[0][0],pitch=cameras[0][1],zoom=1,now=basis,ref=null,split=.5,loaded=false;
  let draw,queued=false,moving=false,restore=0,flight=0;
  let aspect=1,scale=1;
  const images=['raum','zonen'].map(name=>{const im=new Image(); im.src='assets/'+name+'.webp';return im});
  const $=s=>document.querySelector(s);
  function glRenderer(gl){
    const prog=gl.createProgram();
    function shader(type,source){
      const o=gl.createShader(type);gl.shaderSource(o,source);gl.compileShader(o);
      if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));
      gl.attachShader(prog,o);
    }
    shader(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 uv;void main(){uv=p;gl_Position=vec4(p,0.,1.);}');
    shader(gl.FRAGMENT_SHADER,`
    precision highp float;
    varying vec2 uv;
    uniform sampler2D photo, zones;
    uniform vec4 view;
    uniform float edge;
    uniform mat3 a,b;
    void main(){
      vec2 k=vec2(uv.x,uv.y/view.w)*view.z;
      float c=cos(view.y),s=sin(view.y),f=c-k.y*s,h=s+k.y*c;
      vec2 p=vec2(fract(0.5+(view.x+atan(k.x,f))/6.28318530718),.5-atan(h,length(vec2(k.x,f)))/3.14159265359);
      vec3 rgb=texture2D(photo,p).rgb, m=texture2D(zones,p).rbg;
      vec3 delta=(uv.x<edge?a*m:b*m);
      vec3 col=rgb*(1.0+delta);
      col+=max(-delta,vec3(0.))*smoothstep(.82,1.,min(rgb.r,min(rgb.g,rgb.b)))*.21;
      gl_FragColor=vec4(col,1.);
    }`);
    gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error('WebGL');
    gl.useProgram(prog);
    const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const attr=gl.getAttribLocation(prog,'p'); gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
    const u=n=>gl.getUniformLocation(prog,n);
    images.forEach((im,i)=>{
      gl.activeTexture(gl.TEXTURE0+i);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.generateMipmap(gl.TEXTURE_2D);
      gl.uniform1i(u(i?'zones':'photo'),i);
    });
    const data=s=>new Float32Array(tint(s).flat().map(v=>v-1));
    return (w,h,y,p,k,sel,l,r)=>{
      gl.viewport(0,0,w,h);gl.uniform4f(u('view'),y,p,k,w/h);gl.uniform1f(u('edge'),l?r*2-1:-2);
      gl.uniformMatrix3fv(u('a'),false,data(l||sel));gl.uniformMatrix3fv(u('b'),false,data(sel));gl.drawArrays(gl.TRIANGLES,0,3);
    };
  }
  function cpuRenderer(){
    const ctx=canvas.getContext('2d',{alpha:false});
    const W=4096,H=W/2;
    const [pix,mask]=images.map(im=>{const c=document.createElement('canvas');c.width=W;c.height=H;const ct=c.getContext('2d');ct.drawImage(im,0,0,W,H);const d=ct.getImageData(0,0,W,H).data;c.width=c.height=1;return d});
    return (w,h,yaw,pitch,k,sel,l,r)=>{
      const s=Math.sin(pitch),c=Math.cos(pitch),frame=ctx.createImageData(w,h),out=frame.data;
      const matrix=s=>tint(s).flat().map(v=>(v-1)/255),A=matrix(l||sel),B=matrix(sel);
      for(let j=0;j<h;j++){
        const dy=(h-2*j-1)*k/w, f=c-dy*s, z=s+dy*c;
        for(let i=0;i<w;i++){
          const dx=(2*i+1-w)*k/w,xx=(yaw+Math.atan2(dx,f))*W/TAU+W*.5-.5,yy=clamp(H*.5-Math.atan2(z,Math.sqrt(f*f+dx*dx))*W/TAU-.5,0,H-1.001);
          const L=Math.floor(xx),T=Math.floor(yy),ax=xx-L,ay=yy-T;
          const ix=4*(W*T+(L&(W-1))),ix2=4*(W*T+((L+1)&(W-1))),I=4*(i+j*w),d=i<w*r?A:B;
          const m=4*(W*Math.round(yy)+(Math.round(xx)&(W-1)));
          for(let a=0;a<3;a++){
            const t=ix+a,b=ix2+a;
            const v=(pix[t]*(1-ax)+pix[b]*ax)*(1-ay)+(pix[t+4*W]*(1-ax)+pix[b+4*W]*ax)*ay;
            out[I+a]=v*(1+mask[m]*d[a]+mask[m+1]*d[6+a]+mask[m+2]*d[3+a]);
          }
          out[I+3]=255;
        }
      }
      ctx.putImageData(frame,0,0);
    }
  }
  let cpu=false;function install(){
    let gl=canvas.getContext('webgl',{antialias:false,alpha:false,preserveDrawingBuffer:true,powerPreference:'low-power'});
    try{
      if(!gl||gl.getParameter(gl.MAX_TEXTURE_SIZE)<4096)throw Error('CPU');
      draw=glRenderer(gl)
    }catch(e){
      if(gl){const repl=canvas.cloneNode();canvas.replaceWith(repl);canvas=repl}
      cpu=true;draw=cpuRenderer();
    }
    loaded=true;bind();paint();$('#loader').hidden=true
  }
  Promise.all(images.map(i=>i.decode())).then(install).catch(()=>{
    $('#loader').innerHTML='Der Raum konnte nicht geladen werden.<button class="secondary">Erneut versuchen</button>';$('#loader button').onclick=()=>location.reload()
  });
  const dir=a=>Math.atan2(Math.sin(a),Math.cos(a));
  function paint(){
    if(!loaded)return;
    const cw=canvas.clientWidth,ch=canvas.clientHeight;if(!cw||!ch)return;
    aspect=cw/ch;
    const dpr=Math.min(window.devicePixelRatio||1,Math.sqrt((cpu?(moving?120000:1200000):2600000)/(cw*ch)));
    const width=Math.round(cw*dpr),height=Math.round(ch*dpr);
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    scale=clamp(aspect*.73,.935,1.27)/zoom;
    draw(width,height,yaw,pitch,scale,now,ref,split);
    document.querySelectorAll('[data-view]').forEach((el,i)=>el.setAttribute('aria-pressed',Math.abs(dir(yaw-cameras[i][0]))<.83));
    hotspots.forEach(({el,az,elv})=>{
      const a=az-yaw,b=Math.cos(a),q=Math.tan(elv),d=b*Math.cos(pitch)+q*Math.sin(pitch);
      const x=cw*(.5+Math.sin(a)/(2*scale*d)),y=ch/2-(q*Math.cos(pitch)-b*Math.sin(pitch))*cw/(2*scale*d);
      const off=d<.02||x<24||x>cw-24||y<30||y>ch-25||(y<76&&(x>cw-122||x<200))||(y>ch-(ch<470?66:92)&&Math.abs(x-cw/2)<185)||(y>ch-137&&x>cw-73);
      el.hidden=off;if(!off){el.style.left=x+'px';el.style.top=y+'px'}
    });
  }
  function schedule(fast=false){
    if(fast&&cpu){moving=true;clearTimeout(restore);restore=setTimeout(()=>{moving=false;schedule()},120)}
    if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;paint()})}
  }
  function go(id,down=false,instant=false){
    cancelAnimationFrame(flight);
    const [az,p]=cameras[id],sy=yaw,sp=pitch,sz=zoom,t0=performance.now(),delta=dir(az-yaw);
    const tp=down?-.39:p;
    const duration=(instant||matchMedia('(prefers-reduced-motion: reduce)').matches)?0:Math.min(800,280+Math.abs(delta)*177);
    const step=t=>{
      let f=duration?clamp((t-t0)/duration,0,1):1;f=f*f*(3-2*f);
      yaw=sy+delta*f;pitch=sp+(tp-sp)*f;zoom=sz+(1-sz)*f;schedule(f<1);
      if(f<1)flight=requestAnimationFrame(step);
    };
    flight=requestAnimationFrame(step)
  }
  function magnify(r){cancelAnimationFrame(flight);zoom=clamp(zoom*r,.82,2.1);schedule(true)}
  function bind(){
    const touch=new Map();let prev=0;
    const dist=()=>{const [a,b]=[...touch.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
    canvas.onpointerdown=e=>{
      cancelAnimationFrame(flight);canvas.setPointerCapture(e.pointerId);touch.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touch.size===2)prev=dist();
    };
    canvas.onpointermove=e=>{
      let pt=touch.get(e.pointerId);if(!pt)return;
      const dx=e.clientX-pt.x,dy=e.clientY-pt.y;pt.x=e.clientX;pt.y=e.clientY;
      if(touch.size===2){const n=dist();if(prev>0)magnify(n/prev);prev=n}
      else {const k=1.64*scale/canvas.clientWidth;yaw=dir(yaw-dx*k);pitch=clamp(pitch+dy*k,-1.35,1.35);schedule(true)}
    };
    canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=e=>touch.delete(e.pointerId);
    canvas.onwheel=e=>{if(!e.ctrlKey){e.preventDefault();magnify(Math.exp(-e.deltaY*.0012))}};
    canvas.onkeydown=e=>{
      const a=e.key;if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','+','-','='].includes(a))return;
      e.preventDefault();cancelAnimationFrame(flight);
      if(a==='ArrowUp')pitch+=.1;else if(a==='ArrowDown')pitch-=.1;else if(a==='ArrowLeft')yaw-=.13;else if(a==='ArrowRight')yaw+=.13;else magnify(a==='-'?.83:1.2);
      pitch=clamp(pitch,-1.35,1.35);schedule()
    };
    new ResizeObserver(()=>schedule()).observe(canvas);
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('#loader').hidden=false});
    canvas.addEventListener('webglcontextrestored',()=>{draw=glRenderer(canvas.getContext('webgl'));paint();$('#loader').hidden=true})
  }
  function jpeg(cfg){
    if(!loaded)return null;
    canvas.width=1260;canvas.height=535;
    draw(1260,535,-.245,-.172,1.27,cfg,null,0);
    const data=canvas.toDataURL('image/jpeg',.91).split(',')[1];paint();return data?atob(data):null;
  }
  return {go,magnify,jpeg,ready:()=>loaded,update:(s,l,r)=>{now=s;ref=l;split=r;schedule()}}
}
