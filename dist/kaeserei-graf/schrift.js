'use strict';
// Die 29 Teilkonturen sind unverändert aus der Vektormarke übernommen.
// Die Striche auf den Masken bestimmen ausschliesslich, wann die Fläche sichtbar wird.
const signatureMotion=(()=>{
  const svg=q('#signature'),base=q('#inkBase',svg),strokes=q('#inkWritten',svg),defs=q('defs',svg);
  const parts=base.getAttribute('d').match(/M[^M]*/g);
  if(parts.length!==29)return {enable(){}};
  const NS='http://www.w3.org/2000/svg',sections=[];
  function shape(tag,parent,attrs){
    const node=document.createElementNS(NS,tag);
    for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
    parent.append(node);return node;
  }
  // Start, Dauer, Breite, Mittellinie und Beschleunigung der einzelnen Züge.
  function write(indices,lines){
    const id='zug'+sections.length;
    const mask=shape('mask',defs,{id,maskUnits:'userSpaceOnUse',maskContentUnits:'userSpaceOnUse',x:-10,y:-8,width:290,height:152});
    const body=shape('path',strokes,{d:indices.map(i=>parts[i-1]).join(' '),class:'inkShape',visibility:'hidden'});
    const pens=lines.map(([start,duration,width,d,curve=.48])=>{
      const pen=shape('path',mask,{d,pathLength:1,'stroke-width':width,'stroke-dasharray':'1 2','stroke-dashoffset':1,opacity:0});
      return {pen,start,duration,curve,progress:-1};
    });
    sections.push({body,pens,mask:'url(#'+id+')',from:lines[0][0],to:Math.max(...lines.map(a=>a[0]+a[1])),state:-1});
  }
  write([21],[[0,1.46,12,'M-3 98 C27 83 44 69 75 67.5 S86 59.5 111.5 58 Q127 57.7 142 49',.58]]);
  write([28],[[1.27,1.73,15,'M114 57 C133 50 151 11 166 11.7 C184 11.6 186 60 243 87','peak']]);
  write([29],[[2.71,.66,11,'M166 20 C164 47 155 42 133 61',.74]]);
  write([22,23,24,25,26,27],[
    [3.04,1.16,7.1,'M94 92 C150 81 220 79 264 98',.6],
    [3.43,.68,11.4,'M128 81 C132 65 139 63.5 149 64.8 L164 65',.56],
    [3.59,.48,10.5,'M131 82 Q145 70 163 73',.66],
    [3.81,.42,8.5,'M168 75 L160 80 L132 81',.8]
  ]);
  // K, Ä, S, E, R, E, I
  write([4],[[4.06,.21,6.6,'M2.65 101 L2.65 131'],[4.18,.19,7.2,'M18 102 L4.6 116'],[4.33,.17,7.5,'M5 114 L19 131']]);
  function letterA(i,t,dx,large=false){
    write([i,i+1],large?[
      [t,.28,7.6,'M221 131 L230 103.5 L241 131'],[t+.22,.15,6,'M224 120 L238 120']
    ]:[
      [t,.265,7,'M'+(dx+21.5)+' 131 L'+(dx+29.7)+' 108 L'+(dx+39)+' 131'],
      [t+.20,.13,5.6,'M'+(dx+24)+' 121 L'+(dx+36)+' 121']
    ]);
  }
  letterA(5,4.40,0);
  write([19],[[4.63,.105,5.8,'M25 102 L28.5 107.2']]);
  write([20],[[4.71,.105,5.8,'M32 102 L35.1 107.4']]);
  write([3],[[4.735,.415,6.6,'M56.2 111.8 C44 106.9 40 115 49 118.35 C58 121.3 53 130.7 40.2 124.3',.48]]);
  function letterE(i,t,x,foot=true){
    write([i],[
      [t,.19,6.25,'M'+(x+2.55)+' 107 L'+(x+2.55)+' 131'],
      [t+.025,.14,5.2,'M'+(x+1)+' 110.8 h15.6'],
      [t+.112,.14,5.2,'M'+(x+1)+' 118.4 h14']
    ].concat(foot?[[t+.195,.142,5.5,'M'+(x+1)+' 126.6 h16']]:[]));
  }
  function letterR(i,t,x){
    write([i,i+1],[
      [t,.18,6,'M'+(x+2.5)+' 106.8 V131'],
      [t+.064,.24,6.4,'M'+(x+1)+' 110.6 c16 -1.2 16.3 10.1 1 9.5'],
      [t+.244,.14,7.1,'M'+(x+6)+' 118.5 l10.5 12.5']
    ]);
  }
  letterE(7,5.055,59);
  letterR(8,5.333,77);
  letterE(10,5.646,97);
  write([11],[[5.923,.225,6.45,'M117.4 106.5 L117.4 131.5']]);
  function letterG(i,t,x){
    write([i],[
      [t,.414,7.25,'M'+(x+21)+' 106.8 C'+(x-3)+' 97 '+(x-4)+' 133 '+(x+18.5)+' 125.5'],
      [t+.34,.175,6.6,'M'+(x+17.9)+' 129.5 V114.8']
    ]);
  }
  letterG(1,6.14,130.3);
  letterR(12,6.58,155.67);
  letterA(14,6.895,153);
  letterE(16,7.17,196,false);
  letterA(17,7.47,0,true);
  letterG(2,7.785,242.3);
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>x*x*(3-2*x);
  function trace(section,t){
    const state=t<section.from?0:t>=section.to?2:1;
    if(state!==section.state){
      section.body.setAttribute('visibility',state?'visible':'hidden');
      if(state===1)section.body.setAttribute('mask',section.mask);
      else section.body.removeAttribute('mask');
      section.state=state;
    }
    if(state!==1)return;
    for(const p of section.pens){
      let x=clamp((t-p.start)/p.duration);
      if(x===p.progress)continue;
      p.progress=x;
      if(p.curve==='peak'){
        const f=x<.42?x/.42:(x-.42)/.58;
        const u=.49*f+.51*smooth(f);
        x=x<.42?.402*u:.402+.598*u;
      }else x=x*(1-p.curve)+smooth(x)*p.curve;
      p.pen.setAttribute('opacity',clamp(x*8));
      p.pen.setAttribute('stroke-dashoffset',1-x);
    }
  }
  const cycle=11.85;
  let time=.16,last=0,frame=0,running=false,fade=-1,phase='',first=true;
  function paint(t){
    const reveal=t<8.36;
    const stage=reveal?'draw':'rest';
    if(stage!==phase){strokes.setAttribute('visibility',reveal?'visible':'hidden');phase=stage}
    const alpha=reveal?(first?0:1-smooth(clamp((t+.72)/1.13))):1-smooth(clamp((t-11.13)/1.13));
    if(alpha!==fade){base.setAttribute('opacity',alpha);fade=alpha}
    if(reveal)for(const s of sections)trace(s,t);
    else if(strokes.style.display!=='none')strokes.style.display='none';
    if(reveal&&strokes.style.display==='none')strokes.style.display='';
  }
  function tick(now){
    if(last)time+=Math.min(.075,Math.max(0,(now-last)/1000));
    if(time>=cycle){time-=cycle;first=false}
    last=now;paint(time);
    frame=requestAnimationFrame(tick);
  }
  function schedule(){
    cancelAnimationFrame(frame);last=0;
    if(running&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('pageshow',schedule);
  paint(time);schedule();
  return {enable(value){if(value!==running){running=value;schedule()}}};
})();
