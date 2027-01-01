/* Select one sharp frame for each azimuth, without recording or storing a video.
   Heading is unwrapped, delta is signed and relative to the next target. */
(() => {
  'use strict';
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));

  window.createSweep=function(){
    let meter, gray, best, lastProbe, target, history, speed;
    function clear(){
      history=[]; speed=0; target=null; best=null; lastProbe=-Infinity;
      meter=null; gray=null;
    }
    clear();

    // Compare edges within the same small angular neighbourhood. Downsampling
    // and clipping gradients limit the influence of grain and bright windows.
    function quality(video){
      if(!meter){
        const c=document.createElement('canvas');
        c.width=144;c.height=144;
        meter=c.getContext('2d',{alpha:false,willReadFrequently:true});
        gray=new Uint8Array(c.width*c.height);
      }
      const w=video.videoWidth,h=video.videoHeight,side=Math.min(w,h)*.82;
      meter.drawImage(video,(w-side)/2,(h-side)/2,side,side,0,0,144,144);
      const rgba=meter.getImageData(0,0,144,144).data;
      let total=0, edges=0, fine=0;
      for(let i=0,k=0;i<gray.length;i++,k+=4){
        gray[i]=(rgba[k]+2*rgba[k+1]+rgba[k+2])>>2;
        total+=gray[i];
      }
      for(let y=1;y<143;y++)for(let i=y*144+1;i<y*144+143;i++){
        const a=gray[i-1],b=gray[i+1],c=gray[i-144],d=gray[i+144];
        const diff=Math.min(80,Math.abs(a-b)+Math.abs(c-d));
        if(diff>9){
          edges+=diff;
          fine+=Math.min(90,Math.abs(4*gray[i]-a-b-c-d));
        }
      }
      return {sharpness:clamp(fine/(edges+2200),0,1.2),light:total/gray.length};
    }

    // Average several sensor updates rather than dividing tiny frame intervals.
    function velocity(p,now){
      const last=history[history.length-1];
      if(last&&(p.time<last.time||p.time-last.time>400))history=[];
      if(!history.length||p.time>last.time)history.push({yaw:p.yaw,time:p.time});
      while(history.length>2&&history[1].time<p.time-155)history.shift();
      const elapsed=p.time-history[0].time;
      speed=elapsed>=22&&now-p.time<190?(p.yaw-history[0].yaw)*1000/elapsed:0;
    }
    function answer(status,frame=null){return {status,speed,frame}}
    function finish(){
      const frame=best.frame;
      best=null;lastProbe=-Infinity;
      return answer('shot',frame);
    }

    function step({video,pose,delta,now,snapshot}){
      if(!pose?.valid||![pose.yaw,pose.pitch,pose.roll,pose.time,delta,now].every(Number.isFinite)
          ||now-pose.time>850||video.readyState<2){
        clear();return answer('stale');
      }
      velocity(pose,now);
      const destination=pose.yaw+delta;
      if(target===null||Math.abs(destination-target)>.1){
        target=destination;best=null;lastProbe=-Infinity;
      }
      // A new target or an interruption must never reuse the previous image.
      if(best&&now-best.seen>550){
        // A slow frame after passing the target need not discard the valid
        // image taken just before it. Never bridge a pause or a large jump.
        if(now-best.seen<1000&&delta<0&&delta>-14)return finish();
        best=null;
      }
      const rate=Math.abs(speed);
      const straight=Math.abs(pose.pitch)<=3.4&&Math.abs(pose.roll)<=4.8;
      // The sensor usually reports orientation a little before the matching
      // video frame is visible. Keep correction small to tolerate fast feeds.
      const offset=delta+clamp(speed*.058,-1.05,1.05);
      const distance=Math.abs(offset);
      const inside=distance<=2.65&&Math.abs(delta)<=3.25;
      if(straight&&inside&&rate<=24&&now-lastProbe>=36){
        lastProbe=now;
        const {sharpness,light}=quality(video);
        const score=sharpness*2.7-distance*.44-Math.abs(pose.pitch)*.10
          -Math.abs(pose.roll)*.04-rate*.014-Math.max(0,34-light)*.01;
        if(!best||score>best.score){
          const frame=snapshot(video);
          frame.scanRoll=pose.roll;
          frame.scanQuality={sharpness,light,offset,speed};
          best={frame,score,since:best?.since??now,seen:now};
        }else best.seen=now;
      }
      if(best){
        const held=rate<4&&now-best.since>=150;
        const passed=speed>=0?offset<=-1.10:offset>=1.10;
        if(!inside||held||passed||now-best.since>=380)return finish();
      }
      if(!straight)return answer('level');
      if(delta < -2.65)return answer('reverse');
      if(rate>18)return answer('fast');
      if(inside&&rate<4)return answer('steady');
      return answer('turn');
    }
    return {step,clear};
  };
})();
