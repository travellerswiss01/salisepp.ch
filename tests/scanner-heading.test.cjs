const assert = require('node:assert/strict');
global.window = new EventTarget();
window.screen = {orientation:{angle:0}};
require('../dist/scan/heading.js');
const near=(x,y)=>assert(Math.abs(x-y)<1e-5, x+' != '+y);
function sample(alpha,beta,gamma,type='deviceorientation'){
 let e = Object.assign(new Event(type),{alpha,beta,gamma});
 window.dispatchEvent(e);
}
let got, num=0;
function receive(data){ got=data; num++; }
let stop=window.trackHeading(receive);
sample(null,0,90); assert(!got);
sample(0,90,0); near(got.yaw,0); near(got.roll,0); near(got.pitch,0);
for(let x=0;x<=720;x+=5){
 const g=(x%60)-20;
 sample(((1080-x-g)%360),90,g);
 near(got.yaw,x); near(got.pitch,0); near(got.roll,0);
}
sample(0,0,0); assert(!got.valid); near(got.pitch,-90); near(got.yaw,720);
sample(0,115,0); near(got.pitch,25);
sample(0,60,0); near(got.pitch,-30);
sample(0,90,0,'deviceorientationabsolute'); near(got.pitch,-30);
stop(); let before=num; sample(0,80,0); assert.equal(before,num);
const rad=Math.PI/180;
function test(yaw,pitch,roll,angle) {
 // Generate physical pose via separate horizontal + vertical basis
 const h=yaw*rad,p=pitch*rad,r=(roll-angle)*rad;
 const f=[Math.sin(h)*Math.cos(p),Math.cos(h)*Math.cos(p),Math.sin(p)];
 const rt=[Math.cos(h),-Math.sin(h),0];
 const up=[-Math.sin(h)*Math.sin(p),-Math.cos(h)*Math.sin(p),Math.cos(p)];
 const y=up.map((v,i)=>v*Math.cos(r)+rt[i]*Math.sin(r));
 const x=rt.map((v,i)=>v*Math.cos(r)-up[i]*Math.sin(r));
 let b=Math.asin(y[2])/rad;
 let a=Math.atan2(-y[0],y[1])/rad;
 let g=Math.atan2(-x[2],-f[2])/rad;
 if(Math.abs(g)>90){g+=g>0?-180:180; a+=180; b=180-b;}
 window.screen.orientation.angle=angle;
 const done=window.trackHeading(receive);
 sample(a,b,g);
 near(got.yaw,yaw);near(got.pitch,pitch);near(got.roll,roll);
 done();
}
for(let a of [0,90,180,270]) for(let y=-172;y<180;y+=8) for(let p=-50;p<=50;p+=5) for(let r=-80;r<=80;r+=16){
 if(r||p)test(y,p,r,a);
}
(async()=>{
 window.DeviceOrientationEvent={requestPermission:async()=>'denied'};
 before=num; stop=window.trackHeading(receive); await Promise.resolve(); sample(0,90,0); assert.equal(num,before); stop();
 window.DeviceOrientationEvent.requestPermission=async()=>'granted';
 stop=window.trackHeading(receive); stop(); await Promise.resolve(); sample(0,90,0); assert.equal(num,before);
 stop=window.trackHeading(receive); await Promise.resolve(); sample(0,90,0,'deviceorientationabsolute'); sample(10,90,0,'deviceorientationabsolute');
 await new Promise(r=>setTimeout(r,500)); near(got.yaw,-10);
 sample(0,90,0); near(got.yaw,-10); stop(); console.log('PASS samples',num);
})();
