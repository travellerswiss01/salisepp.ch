/* Level, rectilinear crops from the scanner's 360° cylindrical image.
   The horizon remains horizontal; shifting the crop never tilts the lens. */
(() => {
  'use strict';
  const tau=Math.PI*2;
  const mod=(a,n)=>((a%n)+n)%n;
  const dist=(a,b)=>Math.abs(mod(a-b+180,360)-180);
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
  const size=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});

  function framing(pano,fov=83){
    const W=pano.width,H=pano.height,F=W/tau;
    if(W<4||H<4)throw new Error('Das Panorama ist zu klein.');
    // t is half the width in focal lengths. Leave a safety pixel for interpolation.
    const t=Math.min(Math.tan(clamp(fov,20,98)*tau/720),.8*(H-2)/F);
    const v=t*F*.625;
    return {W,H,F,t,v,half:Math.atan(t),cy:H/2-.5+Math.min(.075*v,(H-2)/2-v)};
  }

  window.photoPick=function(pano,yawDeg,fovDeg=83,width=1600){
    const {W,H,F,t,v,half,cy}=framing(pano,fovDeg);
    const w=clamp(Math.round(width/8)*8,8,3200),h=w*5/8;
    const c=size(w,h),ctx=c.getContext('2d',{alpha:false});
    const result=ctx.createImageData(w,h),out=result.data;
    const center=mod(yawDeg,360)*W/360-.5, x0=Math.floor(center-F*half);
    const y0=Math.floor(cy-v),rows=Math.ceil(cy+v)-y0+1;
    const cols=Math.ceil(center+F*half)-x0+1, start=mod(x0,W);
    const input=pano.getContext('2d');
    // Read only the range covered by this view. The extra interpolating
    // column at the wrap point comes from x=0, not a repeated edge pixel.
    const first=Math.min(W-start,cols),stride=cols*4;
    let data=input.getImageData(start,y0,first,rows).data;
    if(first<cols){
      const rest=cols-first, tail=input.getImageData(0,y0,rest,rows).data;
      const stitched=new Uint8ClampedArray(stride*rows);
      for(let y=0;y<rows;y++){
        stitched.set(data.subarray(y*first*4,(y+1)*first*4),stride*y);
        stitched.set(tail.subarray(y*rest*4,(y+1)*rest*4),stride*y+first*4);
      }
      data=stitched;
    }
    const ix=new Int32Array(w),frac=new Float64Array(w),scale=new Float64Array(w);
    for(let x=0;x<w;x++){
      const dx=((2*x+1)/w-1)*t, u=center-x0+F*Math.atan(dx);
      ix[x]=Math.floor(u)*4;
      frac[x]=u-Math.floor(u);
      scale[x]=v/Math.sqrt(1+dx*dx);
    }
    // A very small midtone lift, at most three levels. No clipping at white.
    const tone=new Uint8ClampedArray(256);
    for(let a=0;a<256;a++)tone[a]=a+12*(a/255)*(1-a/255);
    let dst=0;
    for(let y=0;y<h;y++){
      const dy=(2*y+1)/h-1;
      for(let x=0;x<w;x++){
        const py=cy-y0+dy*scale[x],row=Math.floor(py),ry=py-row;
        const p=ix[x]+row*stride,rx=frac[x];
        const a=(1-rx)*(1-ry),b=rx*(1-ry),d=rx*ry,e=(1-rx)*ry;
        for(let k=p;k<p+3;k++)
          out[dst++]=tone[Math.round(a*data[k]+b*data[k+4]+e*data[k+stride]+d*data[k+stride+4])];
        out[dst++]=255;
      }
    }
    ctx.putImageData(result,0,0);
    return c;
  };

  window.suggestPicks=function(pano,weakIndices=[]){
    const {H,half,cy,v}=framing(pano);
    const w=720,h=128,ctx=size(w,h).getContext('2d',{willReadFrequently:true});
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(pano,0,clamp(cy-v,0,H-2*v),pano.width,2*v,0,0,w,h);
    const rgba=ctx.getImageData(0,0,w,h).data;
    const l=new Float32Array(w*h),details=new Float32Array(w),illum=new Float32Array(w);
    for(let i=0;i<l.length;i++)l[i]=(rgba[4*i]+2*rgba[4*i+1]+rgba[4*i+2])/4;
    for(let x=0;x<w;x++){
      let weight=0;
      for(let y=1;y<h-1;y++){
        const k=y*w+x,value=l[k], dx=l[y*w+(x+1)%w]-l[y*w+(x+w-1)%w];
        const dy=l[k+w]-l[k-w], m=1-.6*((y-h*.56)/(.56*h))**2;
        details[x]+=m*Math.min(1,(Math.abs(dx)+Math.abs(dy))/42);
        illum[x]+=m*(1-((value-152)/173)**2-(value<15||value>249 ? .7 : 0));
        weight+=m;
      }
      details[x]/=weight;illum[x]/=weight;
    }
    const radius=Math.max(2,Math.floor(half*w/tau));
    const candidates=[];
    for(let yaw=0;yaw<360;yaw+=2){
      let sum=0,left=0,right=0,weight=0;
      for(let dx=-radius;dx<=radius;dx++){
        const x=mod(2*yaw+dx,w),r=dx/radius;
        const m=1-.9*r**4;
        const texture=Math.min(.27,details[x]);
        sum+=m*(1.8*texture+.84*illum[x]);
        if(dx<0)left+=m*texture;
        if(dx>0)right+=m*texture;
        weight+=m;
      }
      let score=(sum-1.6*Math.abs(left-right))/weight;
      for(const index of weakIndices){
        const r=dist(yaw,index*30+15)*2/radius;
        score-=.35*clamp((1.12-r)*2,0,1);
      }
      candidates.push({yaw,score});
    }
    // Pick a hero view first, then two different portions of the property.
    const picks=[];
    while(picks.length<3){
      let best=-Infinity,angle=0;
      for(const {yaw,score} of candidates){
        const sep=Math.min(180,...picks.map(a=>dist(a,yaw)));
        const value=score+.0006*Math.min(110,sep);
        if(sep>=82&&value>best){best=value;angle=yaw}
      }
      picks.push(angle);
    }
    return picks;
  };
})();
