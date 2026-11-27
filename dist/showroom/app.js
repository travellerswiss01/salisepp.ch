import {views,draft,simulate} from './flow.js';
const $=id=>document.getElementById(id);
let active=0, selected=null, progress={}, dragStart=null;
const buttons=[...document.querySelectorAll('[data-view]')];
const dialog=$('dialog');
const art=view=>{
 const shell='<defs><linearGradient id="floor" x2=".1" y2="1"><stop stop-color="#a7a096"/><stop offset="1" stop-color="#d5c5ac"/></linearGradient><linearGradient id="sun"><stop stop-color="#d5d0bd" stop-opacity=".3"/><stop offset="1" stop-color="#f5ebce" stop-opacity=".74"/></linearGradient><linearGradient id="oak"><stop stop-color="#986747"/><stop offset="1" stop-color="#bc9270"/></linearGradient><pattern id="slats" width="27" height="280" patternUnits="userSpaceOnUse"><rect width="27" height="280" fill="url(#oak)"/><path d="M25 0V280" stroke="#80543c" opacity=".65"/></pattern></defs><path fill="#ded9ce" d="M0 0h960v550H0z"/><path fill="#c4bbae" d="M0 0h175v540H0z"/><path fill="#e5e0d3" d="M0 0h960l-92 91H175z"/><path fill="#ede7da" d="M175 91h693v308H175z"/><path fill="#d2c7b6" d="M868 91l92-91v550l-92-151z"/><path fill="url(#floor)" d="M175 399h693l92 151H0z"/><path d="M150 550l154-151m158 151 52-151m165 151-38-151m190 151-73-151M0 492h960M93 449h829" fill="none" stroke="#98816b" stroke-opacity=".28"/>';
 const parts=[
 '<path fill="#d9cfbd" d="M205 112h182v195H205z"/><path fill="#a4b4a7" d="M216 122h161v171H216z"/><path fill="#cbd7c2" d="M216 225l52-63 44 39 65-28v120H216z"/><path d="M297 122v171m-81-85h161" stroke="#f3eddb" stroke-width="7"/><path fill="url(#slats)" d="M473 114h375v184H473z"/><path fill="#4f5148" d="M589 156h108v80H589z"/><path fill="#282d2a" d="M601 169h84v48h-84z"/><path fill="#e8dfcd" d="M260 305h588v15H260z"/><path fill="#73806b" d="M260 320h588v89H260z"/><path d="M352 320v89m97-89v89m216-89v89m90-89v89" stroke="#455545" stroke-width="2"/><path fill="#887763" opacity=".45" d="M301 491l85-45 365 8 4 70z"/><path fill="url(#slats)" d="M327 385h355v102H327z"/><path fill="#997355" d="M682 385l58-35v103l-58 34z"/><path fill="#e9e1cc" d="M320 374l62-35h365l-58 45H320z"/><path d="M390 352q90 36 159 6t128-6" stroke="#b3a88e" fill="none"/><path d="M455 91v106m93-106v106m90-106v106" stroke="#4b5144" stroke-width="3"/><path d="M420 221q35-55 69 0zm95 0q35-55 69 0zm90 0q35-55 69 0z" fill="#4b5144"/>',
 '<rect x="223" y="115" width="605" height="272" rx="2" fill="url(#slats)"/><path d="M227 189h597m-597 87h597m-597 83h597" stroke="#684733" stroke-width="4"/><path fill="#425545" d="M281 213h113v55H281z"/><path fill="#c5ad91" d="M422 207h104v61H422z"/><path fill="#795c4c" d="M555 212h103v56H555z"/><path fill="#c9c5b1" d="M690 221h88v47h-88z"/><path fill="#eee5d0" d="M294 303h111v46H294z"/><path fill="#b7b29e" d="M443 306h109v43H443z"/><path fill="#91725c" d="M584 305h109v44H584z"/><path fill="#bec2a9" d="M720 303h70v46h-70z"/><path fill="#535e46" d="M272 394h506v38H272z"/><path fill="#778161" d="M292 371h475l11 23H272z"/><path d="M390 407v15m121-15v15m117-15v15" stroke="#afa587" stroke-width="4"/>',
 '<path fill="#bfb7a4" d="M198 117h635v266H198z"/><path d="M213 183h601m-601 65h601m-601 66h601M382 117v266m223-266v266" stroke="#e0d6c3" stroke-width="3"/><rect x="325" y="130" width="339" height="161" rx="76" fill="#e7e0ca" stroke="#655d4d" stroke-width="8"/><path d="M391 170l190 78m-102-94 140 65" stroke="#f8f1df" opacity=".8" stroke-width="10"/><rect x="306" y="313" width="382" height="102" rx="4" fill="url(#oak)"/><path d="M309 367h375m-195-56v106" stroke="#885c3f" stroke-width="2"/><path fill="#f1e6cf" d="M298 304h401v17H298z"/><path fill="#e8e0c7" d="M365 286h111v25H365z"/><path d="M461 294v-25q0-10 10-10h11" fill="none" stroke="#92774d" stroke-width="5"/><path fill="#c7bd9f" d="M493 440l166-8 124 42-248 13z"/><path fill="#41624e" d="M780 412q-52-118-91-84 65 25 89 103-12-75 50-104-12 60-45 102m-3 2q-20-73-58-56 31 13 57 57"/><path fill="#956448" d="M752 420h58l-11 51h-38z"/>'
 ];
 return '<svg viewBox="0 0 960 550" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+shell+parts[view]+'<path fill="url(#sun)" opacity=".2" d="M105 90L768 500H365L146 230z"/></svg>';
};
function view(i){
 active=(i+views.length)%views.length; selected=null;
 const v=views[active];$('scene').innerHTML=art(active);$('hotspot').style.left=v.x+'%';$('hotspot').style.top=v.y+'%';$('hotspot-label').textContent=v.caption;
 buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===active)));
 $('detail-label').textContent='IM RAUM ENTDECKEN';$('detail-title').textContent='Was gefällt Ihnen?';$('detail-description').textContent='Tippen Sie auf das Plus im Raum, um das Detail zu entdecken.';$('detail-ref').hidden=true;$('consult').hidden=true;
 progress=simulate(progress,'showroom_opened');
}
buttons.forEach((button,i)=>button.onclick=()=>view(i));
document.querySelector('.scene-wrap').addEventListener('pointerdown',e=>{if(!e.target.closest('button'))dragStart=e.clientX;});
document.querySelector('.scene-wrap').addEventListener('pointerup',e=>{if(dragStart!==null&&Math.abs(e.clientX-dragStart)>50)view(active+(e.clientX<dragStart?1:-1));dragStart=null;});
document.querySelector('.scene-wrap').addEventListener('pointercancel',()=>{dragStart=null;});
$('hotspot').onclick=()=>{
 const v=selected=views[active];progress=simulate(progress,'material_selected');
 $('detail-label').textContent='BEISPIELDETAIL';$('detail-title').textContent=v.title;$('detail-description').textContent=v.description;
 $('detail-ref').textContent='Referenz '+v.ref;$('detail-ref').hidden=false;$('consult').hidden=false;
 if(matchMedia('(max-width:800px)').matches)$('detail-title').scrollIntoView({block:'nearest'});
};
$('consult').onclick=()=>{
 if(!selected)return;progress=simulate(progress,'consultation_opened');
 $('dialog-example').textContent=selected.title+' · '+selected.ref;$('request').value=draft(selected);$('result').textContent='';$('complete').disabled=false;
 dialog.showModal();
};
$('complete').onclick=()=>{
 progress=simulate(progress,'demo_completed');if(!progress.completed)return;
 $('result').textContent='Die Modellreferenz ist in der Anfrage. Nichts wurde gesendet oder gespeichert.';$('complete').disabled=true;
};
view(0);
