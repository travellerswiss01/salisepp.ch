/* Opening projection of the real entrance panorama. The tour loads independently. */
(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (location.hash || params.get('intro') === '0' || params.get('ansicht') === 'kompakt' ||
      document.hidden || reduce.matches || navigator.connection?.saveData ||
      /(^|-)2g$/.test(navigator.connection?.effectiveType || '')) return;
  const pano = document.getElementById('panorama');
  const feedback = document.getElementById('feedback');
  if (!pano || !feedback) return;
  const loadStart = performance.now(), cutoff = 2400, duration = 1160;
  let readyAt=feedback.dataset.state==='ready'?performance.now():null;
  let canvas, gl, frame = 0, deadline, observer, texture, program, buffer, stopped = false;
  const controller = new AbortController();
  const finish = () => {
    if (stopped) return;
    stopped = true;
    controller.abort();
    observer?.disconnect();
    clearTimeout(deadline);
    cancelAnimationFrame(frame);
    canvas?.remove();
    if (gl) {
      gl.deleteTexture(texture || null);
      gl.deleteProgram(program || null);
      gl.deleteBuffer(buffer || null);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  };
  const cancel = ['pointerdown','touchstart','keydown','wheel','pagehide'];
  for (const name of cancel) window.addEventListener(name, finish, { capture:true, passive:true, signal:controller.signal });
  document.addEventListener('visibilitychange', finish, { signal:controller.signal });
  reduce.addEventListener('change', finish, { signal:controller.signal });
  const shaderSrc = `
    precision mediump float;
    varying mediump vec2 uv;
    uniform sampler2D atlas;
    uniform vec4 axes;
    uniform vec2 shape;
    uniform float morph;
    vec2 faceUV(vec3 d) {
      vec3 a=abs(d);
      vec2 p, cell;
      if(a.z>=a.x && a.z>=a.y) {
        if(d.z<0.0){p=vec2(d.x,-d.y)/a.z;cell=vec2(0.,0.);}
        else {p=vec2(-d.x,-d.y)/a.z;cell=vec2(1.,0.);}
      } else if(a.y>=a.x) {
        if(d.y>0.0){p=vec2(d.x,-d.z)/a.y;cell=vec2(2.,0.);}
        else {p=vec2(d.x,d.z)/a.y;cell=vec2(0.,1.);}
      } else {
        if(d.x<0.0){p=vec2(-d.z,-d.y)/a.x;cell=vec2(1.,1.);}
        else {p=vec2(d.z,-d.y)/a.x;cell=vec2(2.,1.);}
      }
      return (cell+clamp(.5+p*.499,0.001,0.999))/vec2(3.,2.);
    }
    void main() {
      vec2 p=uv*vec2(1.,1./shape.x);
      float r=length(p);
      float planet=2.0*atan(r*1.52*max(1.,shape.x));
      float rect=atan(r*shape.y);
      float a=mix(planet,rect,morph);
      vec2 local=p/max(r,0.0001)*sin(a);
      float c=cos(a);
      float forward=c*axes.y-local.y*axes.x;
      float up=c*axes.x+local.y*axes.y;
      vec3 d=vec3(local.x*axes.w+forward*axes.z,up,local.x*axes.z-forward*axes.w);
      gl_FragColor=texture2D(atlas,faceUV(d));
    }`;
  function start(images) {
    if (stopped || performance.now()-loadStart>cutoff || readyAt===null || performance.now()-readyAt>200 || document.hidden || feedback.dataset.state!=='ready') return finish();
    clearTimeout(deadline);
    observer?.disconnect();
    const w=pano.clientWidth,h=pano.clientHeight;
    if (!w || !h) return finish();
    canvas=document.createElement('canvas');
    canvas.id='hof-tiny-world';
    canvas.setAttribute('aria-hidden','true');
    Object.assign(canvas.style,{position:'fixed',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'3'});
    const scale=Math.min(1,Math.sqrt(640000/(w*h)));
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    canvas.addEventListener('webglcontextlost',finish,{once:true});
    try {
      gl=canvas.getContext('webgl',{alpha:false, antialias:false, depth:false, stencil:false, powerPreference:'low-power',failIfMajorPerformanceCaveat:true});
      if(!gl) return finish();
      const stage=(kind,source)=>{
        const sh=gl.createShader(kind);
        gl.shaderSource(sh,source);gl.compileShader(sh);
        if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){gl.deleteShader(sh);throw new Error('projection unavailable');}
        return sh;
      };
      program=gl.createProgram();
      const vertex=stage(gl.VERTEX_SHADER,'attribute vec2 point; varying mediump vec2 uv; void main(){uv=point;gl_Position=vec4(point,0.,1.);}');
      const fragment=stage(gl.FRAGMENT_SHADER,shaderSrc);
      gl.attachShader(program,vertex);gl.attachShader(program,fragment);gl.linkProgram(program);
      gl.deleteShader(vertex);gl.deleteShader(fragment);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS)) return finish();
      gl.useProgram(program);
      buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
      const point=gl.getAttribLocation(program,'point');
      gl.enableVertexAttribArray(point);gl.vertexAttribPointer(point,2,gl.FLOAT,false,0,0);
      const tiles=document.createElement('canvas');tiles.width=1536;tiles.height=1024;
      const ctx=tiles.getContext('2d',{alpha:false});
      for(let i=0;i<images.length;i++)ctx.drawImage(images[i],i%3*512,Math.floor(i/3)*512,512,512);
      // Keep the existing Salisepp floor credit on the intro's lower cube face as well.
      // Only the intro's temporary texture is edited; the original JPEG stays intact.
      const k=512;
      const paper=ctx.getImageData(256,k+215,1,1).data;
      ctx.fillStyle='rgb('+paper[0]+','+paper[1]+','+paper[2]+')';
      ctx.fillRect(174,k+237,164,37);
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='700 9px Arial,sans-serif';ctx.fillStyle='#405064';
      ctx.fillText('360°-RUNDGÄNGE',256,k+242);
      ctx.font='900 24px Arial,sans-serif';ctx.textAlign='left';
      const word=[['sali','#07112d'],['sepp','#103dff'],['.','#ff6b59'],['ch','#07112d']];
      let pen=256-word.reduce((sum,[part])=>sum+ctx.measureText(part).width,0)/2;
      for(const [part,color] of word){ctx.fillStyle=color;ctx.fillText(part,pen,k+260);pen+=ctx.measureText(part).width;}
      texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tiles);
      tiles.width=tiles.height=1;
      for(const filter of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,filter,gl.LINEAR);
      for(const edge of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,edge,gl.CLAMP_TO_EDGE);
      gl.viewport(0,0,canvas.width,canvas.height);
      const axes=gl.getUniformLocation(program,'axes'),morph=gl.getUniformLocation(program,'morph');
      const mobile=matchMedia('(max-width:620px)').matches;
      const rad=Math.PI/180, yaw=(mobile?20:-6)*rad, yTarget=-16*rad;
      gl.uniform2f(gl.getUniformLocation(program,'shape'),w/h,Math.tan((mobile?70:97)*rad/2));
      function draw(t) {
        const rise=t*t*(3-2*t);
        const zoom=Math.min(1,Math.max(0,(t-.09)/.81));
        const projection=zoom*zoom*(3-2*zoom);
        const pitch=-Math.PI/2+(yTarget+Math.PI/2)*rise, direction=yaw-.22*(1-rise);
        gl.uniform4f(axes,Math.sin(pitch),Math.cos(pitch),Math.sin(direction),Math.cos(direction));
        gl.uniform1f(morph,projection);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
        canvas.style.opacity=String(Math.min(1,(1-t)/.18));
      }
      draw(0);
      if(gl.getError()!==gl.NO_ERROR) return finish();
      pano.after(canvas);
      window.addEventListener('resize',finish,{once:true,signal:controller.signal});
      const t0=performance.now();
      const advance=now=>{
        if(stopped || now-t0>=duration) return finish();
        draw(Math.max(0,(now-t0)/duration));frame=requestAnimationFrame(advance);
      };
      frame=requestAnimationFrame(advance);
    } catch { finish(); }
  }
  deadline=setTimeout(finish,cutoff);
  // Same small cubefaces used by the existing compact viewer. No video or tour dependency.
  const images='fbudlr'.split('').map(side=>{
    if(side==='f')return document.getElementById('tour-first-photo');
    const img=new Image();
    img.fetchPriority='low';img.src='startbilder/0/'+side+'.jpg';return img;
  });
  let decoded=false;
  const check=()=>{
    if(stopped)return;
    if(feedback.dataset.state==='failed')return finish();
    if(feedback.dataset.state!=='ready')return;
    if(readyAt===null)readyAt=performance.now();
    if(decoded)start(images);
  };
  observer=new MutationObserver(check);observer.observe(feedback,{attributes:true,attributeFilter:['data-state']});
  Promise.all(images.map(img=>img.decode())).then(()=>{decoded=true;check();},finish);
})();
