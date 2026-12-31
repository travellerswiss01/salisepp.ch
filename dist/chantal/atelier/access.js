(()=>{
'use strict';
const app=document.getElementById('app');
let remove=null;
const fromCard=new URLSearchParams(location.hash.slice(1)).get('karte');
const result=new URLSearchParams(location.search).get('stripe')||'';
if(location.hash||location.search)history.replaceState(null,'',location.pathname);
async function request(path,data){
 const r=await fetch('/api/chantal/'+path,{method:data?'POST':'GET',credentials:'same-origin',cache:'no-store',headers:data?{'Content-Type':'application/json','X-Atelier':'1'}:{},body:data?JSON.stringify(data):undefined});
 if(path==='session'&&r.status===401){
  const flags=await r.json().catch(()=>({}));
  throw Object.assign(new Error('Studio'),{status:401,canLink:flags.canLink})
 }
 if(!r.ok||!r.headers.get('content-type')?.includes('application/json'))throw Object.assign(new Error('Status '+r.status),{status:r.ok?503:r.status});
 return r.json()
}
function orderList(host){
 const pane=document.createElement('section');
 pane.className='ca-orders';
 pane.innerHTML='<div class="ca-row"><h2>Direktverkäufe</h2><button class="ca-text" type="button">Aktualisieren</button></div><p>Zahlung und E-Mail-Adresse findest du bei Stripe. Versende den persönlichen Zugang oder Videogruss und markiere den Auftrag danach als geliefert. Bestellungen über externe Zahlungslinks bearbeitest du direkt im Shop.</p><output role="status"></output><div data-orders></div>';
 host.append(pane);
 const again=pane.querySelector('button'),msg=pane.querySelector('output'),list=pane.querySelector('[data-orders]');
 const node=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};
 const names={live:'360° live',replay:'Live und Replay',vip:'VIP-Videogruss'};
 let working=false;
 async function load(ref){
  if(working||!pane.isConnected)return;
  working=true;again.disabled=true;list.replaceChildren();msg.textContent='Bestellungen werden geladen …';
  try{
   const data=await (ref?request('delivered',{ref}):request('orders'));
   if(!pane.isConnected)return;
   msg.textContent=data.orders.length?'':'Noch keine bestätigten Direktverkäufe.';
   for(const o of data.orders){
    const row=document.createElement('article');
    const box=document.createElement('div'),action=document.createElement('div');
    const status=o.state==='review'?'Bei Stripe prüfen':o.fulfilled?'Geliefert':'Zur Lieferung';
    box.append(node('b',names[o.edition]+' · CHF '+(o.amount/100).toFixed(2)),
       node('h3',o.title),node('p',o.delivery),node('small',o.ref.slice(0,10)+' · '+new Date(o.paid).toLocaleString('de-CH')+' · '+status));
    const a=node('a','Zahlung bei Stripe ↗');
    a.href='https://dashboard.stripe.com/payments/'+encodeURIComponent(o.intent);
    a.target='_blank';a.rel='noopener noreferrer';a.className='ca-text';action.append(a);
    if(o.state==='paid'&&!o.fulfilled){
     const finish=node('button','Als geliefert markieren');
     finish.className='ca-text';finish.type='button';
     finish.onclick=()=>{if(confirm('Hast du «'+o.title+'» für diese Zahlung bereits versendet?'))load(o.ref)};
     action.append(finish)
    }
    row.append(box,action);list.append(row)
   }
  }catch{msg.textContent='Der Stand konnte nicht bestätigt werden. Bitte aktualisieren und die Zahlung bei Stripe prüfen.'}
  finally{working=false;again.disabled=false}
 }
 again.onclick=()=>load();load()
}

function mount(initial){
 remove?.();
 remove=VipStudio.mount(app,{initial,result,request,orderList,logout:async()=>{
  await request('logout',{});login('Du bist abgemeldet.')
 }});
}
function login(note='',key='',canLink){
 remove?.();remove=null;
 app.replaceChildren(document.getElementById('welcome').content.cloneNode(true));
 const form=app.querySelector('form'),input=app.querySelector('input'),out=app.querySelector('output'),button=app.querySelector('button');
 if(canLink===false)app.querySelector('.cs-login>p').textContent='Lege den Preis und die Lieferzeit für deinen Videogruss fest. Mit deinem eigenen Stripe-Zahlungslink kannst du den Verkauf starten.';
 input.value=key;out.textContent=note;
 form.onsubmit=async ev=>{ev.preventDefault();button.disabled=true;out.textContent='Anmeldung läuft …';
  try{const state=await request('login',{key:input.value});input.value='';mount(state)}
  catch(e){out.textContent=e.status===401?'Prüfe den Schlüssel auf deiner privaten Zugangskarte.':'Die Verbindung zum Studio ist gerade unterbrochen. Versuche es nochmals.';button.disabled=false}
 }
}
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
request('session').then(mount).catch(e=>login(e.status===401?'':'Aktuell keine Verbindung zum Studio.',fromCard||'',e.canLink));
})();

