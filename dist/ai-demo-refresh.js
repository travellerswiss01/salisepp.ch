(function(){
'use strict';
const current=document.querySelector('meta[name="salisepp-demo-revision"]')?.content;
if(!current)return;
let loading=false;
async function check(){
  if(loading||document.visibilityState==='hidden')return;
  loading=true;
  try{
    const res=await fetch('/ai-demo-revision.json?ts='+Date.now(),{cache:'no-store',credentials:'same-origin'});
    if(!res.ok)return;
    const data=await res.json();
    if(typeof data.revision==='string'&&data.revision&&data.revision!==current){
      location.reload();
    }
  }catch(e){}finally{loading=false;}
}
setInterval(check,4000);
document.addEventListener('visibilitychange',check);
})();