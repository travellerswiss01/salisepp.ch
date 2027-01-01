/*
 * SALISEPP 360 — single-row, clockwise panoramic stitcher.
 * Input: same-sized perspective canvases, equally spaced around the lens.
 * Output: a cylinder with focal length width / (2 pi). No network or storage.
 */
(() => {
  'use strict';
  const tau = 2 * Math.PI, deg = tau / 360;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const sum = xs => xs.reduce((a,b) => a+b, 0);
  const pause = () => new Promise(resolve => setTimeout(resolve, 0));
  const pixels = c => c.getContext('2d', {willReadFrequently:true}).getImageData(0,0,c.width,c.height).data;

  // Positive camera roll tilts visible horizontal lines anticlockwise.
  const rollOf = c => Number.isFinite(c.scanRoll) && Math.abs(c.scanRoll)<9 ? c.scanRoll*deg : 0;

  // Local centre/surround contrast is insensitive to the phone's auto exposure.
  function thumb(src, w) {
    const c = document.createElement('canvas'), h = Math.round(src.height*w/src.width);
    c.width=w; c.height=h;
    const ctx=c.getContext('2d',{willReadFrequently:true});
    ctx.imageSmoothingQuality='high';
    const roll=rollOf(src);
    if(roll) {
      ctx.translate(w/2,h/2);ctx.rotate(roll);ctx.translate(-w/2,-h/2);
    }
    ctx.drawImage(src,0,0,w,h);
    const rgba=pixels(c), y=new Float32Array(w*h), z=new Float32Array(w*h);
    for(let i=0;i<y.length;i++) y[i]=(rgba[4*i]+2*rgba[4*i+1]+rgba[4*i+2])/4;
    const r=Math.round(w/48);
    for(let j=r;j<h-r;j++) for(let i=j*w+r;i<(j+1)*w-r;i++){
      const far=(y[i-r]+y[i+r]+y[i-r*w]+y[i+r*w])/4;
      const near=(4*y[i]+y[i-1]+y[i+1]+y[i-w]+y[i+w])/8;
      if(!roll || Math.min(i%w,w-i%w)>Math.abs(roll*(j-h/2))+r)
        z[i]=clamp(near-far,-42,42);
    }
    return {w,h,z};
  }

  function score(ab, aa, bb, n) {
    // Require some texture and penalise completely blank overlaps.
    return n<32 ? -1 : ab/Math.sqrt((aa+n*1.5)*(bb+n*1.5));
  }

  // At the bisector of two optical axes the disparity is 2 f tan(step/2).
  // Search for this distance and a simultaneous change of elevation.
  function coarse(a,b,step) {
    const {w,h,z}=a;
    const limit=Math.min(Math.round(w*.16), Math.round(h*.15));
    let best={s:0};
    for(let d=Math.round(w*.24);d<w-6;d++){
      const f=d/(2*Math.tan(step/2));
      const span=Math.min(.13*w, (w-d)*.5-2, f*.14);
      const pairs=[];
      for(let x=-span;x<=span+.01;x+=Math.max(1,span/6)){
        const xa=f*Math.tan(step/2+x/f), xb=f*Math.tan(-step/2+x/f);
        const ia=Math.floor(w/2+xa), ib=Math.floor(w/2+xb);
        if(ia<2||ia>=w-2||ib<2||ib>=w-2)continue;
        const sa=Math.hypot(1,xa/f), sb=Math.hypot(1,xb/f);
        for(let y=-h*.30;y<=h*.30;y+=2){
          const p=Math.floor(h/2+y*sa)*w+ia;
          const q=Math.floor(h/2+y*sb)*w+ib;
          pairs.push(z[p],q);
        }
      }
      for(let dy=-limit;dy<=limit;dy++){
        let ab=0,aa=0,bb=0;
        for(let k=0;k<pairs.length;k+=2){
          const l=pairs[k], r=b.z[pairs[k+1]-dy*w];
          ab+=l*r;aa+=l*l;bb+=r*r;
        }
        const s=score(ab,aa,bb,pairs.length/2);
        if(s>best.s)best={s,d:d/w};
      }
    }
    return best;
  }

  function inferFocal(matches,step,aspect){
    const base=1/(2*Math.tan(36*deg))*Math.max(1,aspect);
    const reliable=matches.filter(m=>m.s>.36).map(m=>m.d).sort((a,b)=>a-b);
    if(reliable.length<3)return base;
    const median=reliable[reliable.length>>1];
    const good=reliable.filter(x=>Math.abs(x-median)<median*.18);
    return good.length<3 ? base : sum(good)/good.length/(2*Math.tan(step/2));
  }

  // An angular thumbnail lets us refine yaw and pitch as translations.
  function angular({w,h,z}, focal) {
    const f=focal*w, W=2*Math.floor(f*Math.atan(.5/focal)),
      H=2*Math.floor(f*Math.atan(h/(2*f)*.90));
    const data=new Float32Array(W*H);
    for(let x=0;x<W;x++){
      const angle=(x+.5-W/2)/f, u=f*Math.tan(angle)+w/2-.5;
      const i=Math.floor(u), p=u-i, scale=f/Math.cos(angle);
      for(let y=0;y<H;y++){
        const v=scale*Math.tan((y+.5-H/2)/f)+h/2-.5;
        const j=Math.floor(v), q=v-j, k=j*w+i;
        if(j>=0 && j<h-1 && i>=0 && i<w-1)
          data[y*W+x]=(1-q)*((1-p)*z[k]+p*z[k+1])+q*((1-p)*z[k+w]+p*z[k+w+1]);
      }
    }
    return {W,H,f,data};
  }

  function refine(a,b,step) {
    const {W,H,f,data}=a, expected=step*f;
    const dx=Math.round(step*.21*f), dy=Math.min(Math.round(f*deg*8),Math.floor(.24*H));
    function correlation(x,y,stride){
      const margin=Math.max(2,Math.round(.027*W));
      const lo=Math.max(x+margin,Math.floor((W+x)/2-.18*W)),hi=W-(lo-x);
      const top=Math.max(0,y)+7, end=H+Math.min(0,y)-7;
      let ab=0,aa=0,bb=0,n=0;
      const shift=x+y*W;
      for(let row=top;row<end;row+=stride){
        for(let k=row*W+lo;k<row*W+hi;k+=stride) {
          const l=data[k],r=b.data[k-shift];
          ab+=l*r;aa+=l*l;bb+=r*r;n++;
        }
      }
      return score(ab,aa,bb,n);
    }
    let best={x:Math.round(expected),y:0,quality:-1,s:0};
    const peaks=[];
    function check(x,y,stride){
      const s=correlation(x,y,stride);
      const quality=s-.10*((x-expected)/dx)**2-.09*(y/dy)**2;
      if(stride===4)peaks.push({x,y,quality});
      if(quality>best.quality)best={x,y,quality,s};
    }
    for(let x=Math.round(expected)-dx;x<=expected+dx && x<W-6;x+=3)
      for(let y=-dy;y<=dy;y+=3)check(x,y,4);
    let {x,y}=best;
    best.quality=-Infinity;
    for(let i=x-3;i<=x+3;i++)for(let j=y-3;j<=y+3;j++)check(i,j,2);
    ({x,y}=best);
    const rival=peaks.reduce((m,p)=>Math.abs(p.x-x)>10||Math.abs(p.y-y)>10 ? Math.max(m,p.quality):m,-1);
    const weak=best.s<.31||best.quality-rival<.025||W-x<W*.08;
    function fraction(u,v){
      const left=correlation(x-u,y-v,1), mid=correlation(x,y,1), right=correlation(x+u,y+v,1);
      const curvature=2*mid-left-right;
      return curvature>.0001?clamp((right-left)/(2*curvature),-.5,.5):0;
    }
    return {yaw:weak?step:(x+fraction(1,0))/f, pitch:weak?0:(y+fraction(0,1))/f, weak, s:best.s};
  }

  // Enforce a closed circuit. Low-confidence joins absorb most residual drift.
  function closeRing(matches,field,total){
    const weights=matches.map(m=>m.weak?8:1);
    const error=sum(matches.map(m=>m[field]))-total;
    const limit=field==='yaw'?deg*3:deg*2;
    const delta=weights.map(w=>clamp(error*w/sum(weights),-limit,limit));
    const residual=(error-sum(delta))/matches.length;
    return matches.map((m,i)=>m[field]-delta[i]-residual);
  }

  // Inverse cylindrical projection with bilinear interpolation.
  function project(src,w,h,f,outF,shift,pitch,x0,x1,H,roll){
    const cr=Math.cos(roll), sr=Math.sin(roll);
    const W=x1-x0, tile=new Uint8ClampedArray(W*H*4);
    const elevation=new Float64Array(H);
    for(let y=0;y<H;y++)elevation[y]=Math.tan(Math.atan((y+.5-H/2)/outF)-pitch);
    for(let x=0;x<W;x++){
      const angle=(x+x0+.5-shift)/outF;
      const xx=f*Math.tan(angle), scale=f/Math.cos(angle);
      const ox=w/2-.5+xx*cr, oy=h/2-.5-xx*sr, fx=scale*sr, fy=scale*cr;
      for(let y=0;y<H;y++){
        const u=clamp(ox+fx*elevation[y],0,w-1.001), i=Math.floor(u), p=u-i;
        const v=clamp(oy+fy*elevation[y],0,h-1.001), j=Math.floor(v), q=v-j;
        const k=4*(j*w+i),dest=4*(y*W+x), down=k+4*w;
        for(let c=0;c<3;c++)
          tile[dest+c]=(1-q)*((1-p)*src[k+c]+p*src[k+c+4])+q*((1-p)*src[down+c]+p*src[down+c+4]);
        tile[dest+3]=255;
      }
    }
    return tile;
  }

  // Pick a continuous path through low-error pixels to avoid cutting objects.
  function path(a,b,wa,wb,start,H,gain) {
    const span=wa-start, route=new Int8Array(span*H), seam=new Int32Array(H);
    let prev=new Float32Array(span), cur=new Float32Array(span);
    for(let y=0;y<H;y++){
      for(let x=0;x<span;x++){
        const i=(y*wa+start+x)*4,j=(y*wb+x)*4;
        let cost=0;
        for(let k=0;k<3;k++)cost+=Math.abs(a[i+k]*gain-b[j+k]/gain);
        let move=0, from=prev[x];
        if(x>0 && prev[x-1]+1<from){from=prev[x-1]+1;move=-1}
        if(x+1<span && prev[x+1]+1<from){from=prev[x+1]+1;move=1}
        const d=(x+.5)/span-.5;
        cur[x]=from+cost+120*d*d+(Math.abs(d)>.43 ? 300:0);
        route[y*span+x]=move;
      }
      const tmp=prev;prev=cur;cur=tmp;
    }
    let x=0;
    for(let i=1;i<span;i++)if(prev[i]<prev[x])x=i;
    for(let y=H-1;y>=0;y--){seam[y]=x+start;x+=route[y*span+x]}
    return seam;
  }

  function join(ctx,left,right,w,h,f,outF,p1,p2,offset,width,H,r1,r2){
    const margin=h*Math.max(Math.abs(r1),Math.abs(r2));
    const radius=outF*Math.atan((w-2-margin)/(2*f));
    const overlap=clamp(Math.floor(2*radius-width),2,Math.floor(.65*width));
    const start=Math.floor((width-overlap)/2), wa=start+overlap, wb=width-start;
    const a=project(left,w,h,f,outF,0,p1,0,wa,H,r1);
    const b=project(right,w,h,f,outF,width,p2,start,width,H,r2);
    let sa=0,sb=0;
    for(let y=0;y<H;y+=4)for(let x=0;x<overlap;x+=4){
      const i=(y*wa+x+start)*4, j=(y*wb+x)*4;
      sa+=a[i]+a[i+1]+a[i+2]+24;
      sb+=b[j]+b[j+1]+b[j+2]+24;
    }
    const gain=clamp(Math.sqrt(sb/sa),.79,1.26);
    const seam=path(a,b,wa,wb,start,H,gain), feather=clamp(overlap*.065,1,16);
    const result=ctx.createImageData(width,H), out=result.data;
    for(let y=0;y<H;y++)for(let x=0;x<width;x++){
      const i=4*(y*wa+x),j=4*(y*wb+x-start),k=4*(y*width+x);
      const t=x<start?0:x>=wa?1:clamp(.5+(x-seam[y])/(2*feather),0,1);
      const ka=(1-t)*(1+(gain-1)*Math.min(1,x/start));
      const kb=t*(1+(1/gain-1)*Math.min(1,(width-x)/(width-wa)));
      for(let c=0;c<3;c++)out[k+c]=(ka?a[i+c]*ka:0)+(kb?b[j+c]*kb:0);
      out[k+3]=255;
    }
    ctx.putImageData(result,offset,0);
  }

  window.stitchRing = async function(frames,progress=()=>{},opts={}){
    const n=frames.length,w=frames[0]?.width,h=frames[0]?.height;
    if(n<6 || n>36 || !w || !h || frames.some(c=>c.width!==w||c.height!==h))
      throw new Error('Bitte die ganze Runde im selben Bildformat aufnehmen.');
    const step=tau/n;
    progress(0);
    const thumbs=frames.map(c=>thumb(c,96));
    const estimates=[];
    for(let i=0;i<n;i++){
      estimates.push(coarse(thumbs[i],thumbs[(i+1)%n],step));
      progress(.18*(i+1)/n);await pause();
    }
    let focal=opts.hfov>step/deg && opts.hfov<130 ? .5/Math.tan(opts.hfov*deg/2) : inferFocal(estimates,step,h/w);
    focal=clamp(focal,.25,.5/Math.tan(step*.51));
    const framesSmall=frames.map(c=>angular(thumb(c,288),focal));
    const matches=[];
    for(let i=0;i<n;i++){
      matches.push(refine(framesSmall[i],framesSmall[(i+1)%n],step));
      progress(.18+.28*(i+1)/n);await pause();
    }
    const f=focal*w, half=Math.atan(.5/focal), roll=frames.map(rollOf);
    roll.push(roll[0]);
    const yaw=closeRing(matches,'yaw',tau), pitch=closeRing(matches,'pitch',0);
    const centres=[0],levels=[0],weakIndices=[];
    for(let i=0;i<n;i++){
      centres.push(centres[i]+yaw[i]);
      levels.push(levels[i]+pitch[i]);
      if(matches[i].weak||yaw[i]>1.91*half-Math.max(Math.abs(roll[i]),Math.abs(roll[i+1]))*h/f)weakIndices.push(i);
    }
    const mid=(Math.max(...levels)+Math.min(...levels))/2;
    const cap=Math.min(deg*10,Math.atan(h/(2*f))*.27);
    const tilt=levels.map(v=>clamp(v-mid,-cap,cap));
    const widest=Math.min(half,Math.max(...yaw)*.825);
    const hSafe=h-w*Math.max(...roll.map(Math.abs));
    const usable=Math.atan((hSafe-2)/(2*f)*Math.cos(widest))-Math.max(...tilt.map(Math.abs));
    const canvas=document.createElement('canvas');
    const W=canvas.width=2*Math.floor(Math.min(8000,tau*f)/2),outF=W/tau;
    const H=canvas.height=2*Math.floor(Math.min(outF*Math.tan(usable),7e6/W));
    const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
    if(!ctx || W<2*n || H<2)throw new Error('Die Bilder sind zu klein für einen Rundblick.');
    let left=pixels(frames[0]);
    for(let i=0;i<n;i++){
      const right=pixels(frames[(i+1)%n]);
      const x=Math.round(centres[i]*outF),end=Math.round(centres[i+1]*outF);
      join(ctx,left,right,w,h,f,outF,tilt[i],tilt[i+1],x,end-x,H,roll[i],roll[i+1]);
      left=right;
      progress(.46+.54*(i+1)/n);await pause();
    }
    return {canvas,weak:weakIndices.length,weakIndices,hfov:2*half/deg};
  };
})();
