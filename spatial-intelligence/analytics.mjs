/**
 * Salisepp 360 Spatial Intelligence v0.1 — browser-only pilot.
 * No collection until explicit opt-in. No network requests or fingerprinting.
 * The tour remains usable without analytics. Never send personal data here.
 * Storage is local to the origin; this is NOT a production multi-user backend.
 */
const KEY="salisepp360.pilot.v1";
const MAX_AGE=30*86400000, IDLE=30000, MAX_TICK=1500;
const uuid=()=>crypto.randomUUID();
const clean=(s)=>typeof s==="string"&&/^[a-z0-9_-]{1,64}$/i.test(s)&&!["__proto__","constructor","prototype"].includes(s.toLowerCase());
const empty=()=>({consent:false,visitor:null,visits:[]});
function read(){
  try {const d=JSON.parse(localStorage.getItem(KEY)||"null");if(!d||!Array.isArray(d.visits)||d.consent!==true||!d.visitor)return empty();
  d.visits=d.visits.filter(v=>Number.isFinite(v.started)&&Date.now()-v.started<MAX_AGE);return d;}catch{return empty()}
}
export function createSpatialAnalytics(tourId,{onChange=()=>{}}={}){
  if(!clean(tourId))throw Error("Invalid tour identifier");
  let state=read(), visit=null, room=null, last=performance.now(), activity=last, timer=null;
  const snapshot=()=>structuredClone(state);
  function save(){if(state.consent){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}}onChange(snapshot())}
  function tick(now=performance.now()){
    if(visit&&room&&state.consent&&!document.hidden){
      const delta=Math.max(0,Math.min(now-last,MAX_TICK,activity+IDLE-last));
      visit.rooms[room].ms+=Math.round(delta);
    }
    last=now;
  }
  function activityEvent(){tick();activity=performance.now()}
  function visibility(){last=performance.now()}
  function startTimer(){
    if(timer!==null)return;
    timer=setInterval(()=>{tick();save()},1000);
    document.addEventListener("visibilitychange",visibility);
    window.addEventListener("pointerdown",activityEvent);
    window.addEventListener("pointermove",activityEvent,{passive:true});
    window.addEventListener("keydown",activityEvent);
    window.addEventListener("pagehide",finish);
  }
  function stopTimer(){
    if(timer!==null)clearInterval(timer);timer=null;
    document.removeEventListener("visibilitychange",visibility);
    window.removeEventListener("pointerdown",activityEvent);
    window.removeEventListener("pointermove",activityEvent);
    window.removeEventListener("keydown",activityEvent);
    window.removeEventListener("pagehide",finish);
  }
  function finish(){tick();visit=null;room=null;save()}
  function newVisit(){
    if(!state.consent)return false;
    finish();visit={id:uuid(),tourId,started:Date.now(),rooms:{},actions:[]};state.visits.push(visit);
    if(state.visits.length>100)state.visits=state.visits.slice(-100);
    last=activity=performance.now();startTimer();save();return true;
  }
  function enterRoom(roomId){
    if(!clean(roomId)||!state.consent||!visit)return false;
    if(room===roomId)return true;
    tick();room=roomId;activity=performance.now();
    const r=Object.hasOwn(visit.rooms,roomId)?visit.rooms[roomId]:{entries:0,ms:0};r.entries++;visit.rooms[roomId]=r;save();return true;
  }
  function action(type){
    if(!state.consent||!visit||!["question","floorplan","appointment","favorite","product","checkout"].includes(type))return false;
    if(visit.actions.length>=200)return false;
    visit.actions.push({type,room,at:Date.now()});save();return true;
  }
  function consent(value){
    if(value===true){if(!state.consent){state={consent:true,visitor:uuid(),visits:[]};save()}if(!visit)newVisit();return true;}
    stopTimer();visit=null;room=null;state=empty();try{localStorage.removeItem(KEY)}catch{}onChange(snapshot());return false;
  }
  return {consent,newVisit,enterRoom,action,finish,read:snapshot,dispose(){finish();stopTimer()}};
}
export function summarize(visits,tourId){
  const relevant=visits.filter(v=>v.tourId===tourId),rooms={};
  for(const v of relevant)for(const [id,r] of Object.entries(v.rooms)){
    if(!clean(id))continue;const a=Object.hasOwn(rooms,id)?rooms[id]:{entries:0,ms:0,visits:0};a.entries+=r.entries;a.ms+=r.ms;a.visits++;rooms[id]=a;
  }
  const actions=relevant.flatMap(v=>v.actions), explicit=actions.filter(a=>a.type==="question"||a.type==="appointment");
  return {visits:relevant.length,repeatVisits:Math.max(0,relevant.length-1),rooms,actions:actions.length,explicit:explicit.length,
    nextSteps:Object.entries(rooms).filter(([,r])=>r.visits>=2).map(([id])=>({room:id,hint:"Repeated room visits: ask an open question; interest, concern or confusion are all possible."}))};
}
