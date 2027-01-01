const assert=require('node:assert/strict');
const test=require('node:test');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const window={};
const document={
  createElement(){
    let texture;
    return {getContext:()=>({
      drawImage(video){texture=video.texture},
      getImageData(){
        const data=new Uint8ClampedArray(144*144*4);
        for(let i=0;i<144*144;i++){
          const level=texture==='dark'?9:texture==='sharp'?(i%10<5?230:30):140;
          data[i*4]=data[i*4+1]=data[i*4+2]=level;
        }
        return {data};
      }
    })};
  }
};
vm.compileFunction(fs.readFileSync(path.join(__dirname,'../dist/scan/sweep.js'),'utf8'),['window','document'])(window,document);
function feed(sweep,now,yaw,goal=30,options={}){
  const video={videoWidth:540,videoHeight:720,readyState:4,texture:'sharp',...options.video};
  const pose={yaw,pitch:0,roll:.6,time:now,valid:true,...options.pose};
  return sweep.step({pose,now,video,delta:goal-yaw,snapshot:()=>({yaw,texture:video.texture})});
}

test('one continuous sweep at several rendering rates, including uneven sensor updates',()=>{
  for(const [speed,fps] of [[8,30],[12,60],[14,20],[14,7],[17,12]]){
    const sweep=window.createSweep(),shots=[];
    for(let i=0;i<fps*50&&shots.length<11;i++){
      const now=i*1000/fps;
      const yaw=now*speed/1000+.13*Math.cos(i*.9);
      const next=30*(shots.length+1);
      const {frame}=feed(sweep,now,yaw,next,{pose:{pitch:Math.sin(i*.08)*1.8}});
      if(frame){
        assert(Math.abs(frame.yaw-next)<2.1,JSON.stringify({speed,fps,next,yaw:frame.yaw}));
        assert.equal(frame.scanRoll,.6);
        shots.push(frame);
      }
    }
    assert.equal(shots.length,11);
  }
});
test('aligned, unchanged sensor readings and dark room still permit capture',()=>{
  const sweep=window.createSweep();
  let shot;
  for(let t=0;t<400&&!shot;t+=20)shot=feed(sweep,t,30,30,{pose:{time:0},video:{texture:'dark'}}).frame;
  assert.equal(shot.scanQuality.light,9);
});
test('prefer a sharp exposure close to the target over an unsharp one dead centre',()=>{
  const sweep=window.createSweep();
  let shot;
  for(let t=0;t<1000&&!shot;t+=40){
    const yaw=25+t*.01;
    const texture=yaw>29.9&&yaw<30.3?'sharp':'blur';
    shot=feed(sweep,t,yaw,30,{video:{texture}}).frame;
  }
  assert.equal(shot.texture,'sharp');
});
test('excessive speed, missed goals, tilt and stale data do not force a bad capture',()=>{
  const sweep=window.createSweep();
  feed(sweep,0,20);
  assert.equal(feed(sweep,100,25).status,'fast');
  assert.equal(feed(sweep,200,30).status,'fast');
  assert.equal(feed(sweep,300,35).status,'reverse');
  assert.equal(feed(sweep,400,30,30,{pose:{roll:10}}).status,'level');
  assert.equal(feed(sweep,500,30,30,{pose:{pitch:15}}).status,'level');
  assert.equal(feed(sweep,1500,30,30,{pose:{time:500}}).status,'stale');
  feed(sweep,1600,30);
  sweep.clear();
  assert.equal(feed(sweep,1800,40).status,'reverse');
});
test('keep the aligned candidate when a slow frame arrives after the target',()=>{
  const sweep=window.createSweep();
  feed(sweep,0,27);
  feed(sweep,210,29.8);
  const recovered=feed(sweep,870,37.5);
  assert.equal(recovered.frame.yaw,29.8);
  assert.equal(feed(sweep,900,38,60).frame,null);
});
