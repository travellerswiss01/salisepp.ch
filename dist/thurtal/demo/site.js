'use strict';
(()=>{
const $=(s,root=document)=>root.querySelector(s), all=(s,root=document)=>Array.from(root.querySelectorAll(s));
const proto=$('#test'), view=$('#view'), key='thurtal-test-v1';
let counts={starts:0,tests:0,tel:0};
try {const obj=JSON.parse(sessionStorage.getItem(key));if(obj&&typeof obj.tests==='number')counts=obj}catch{}
function save(){try{sessionStorage.setItem(key,JSON.stringify(counts))}catch{}}
function plus(k){counts[k]++;save()}
function show(){ $('output',proto).textContent='Formulare begonnen: '+counts.starts+' · Anfragen vorbereitet: '+counts.tests+' · Telefonklicks: '+counts.tel}
$('.reset',proto).onclick=()=>{counts={starts:0,tests:0,tel:0};save();show()};
all('.exit,.exit2',proto).forEach(b=>b.onclick=()=>proto.close());
function menu(open){
 const n=$('.nav'),b=$('.menu');n.classList.toggle('open',open);b.setAttribute('aria-expanded',String(open));b.setAttribute('aria-label',open?'Menü schliessen':'Menü öffnen');
 $('path',b).setAttribute('d',open?'M5 5l14 14M19 5 5 19':'M3 6h18M3 12h18M3 18h18');
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('.nav.open')){menu(false);$('.menu').focus()}});
const plans=[
['Spielraum für die Übergabe lassen','Starten Sie mit der Bewertung und der Suche nach Ihrem nächsten Zuhause. Klären Sie vor einer Zusage, ob die Käufer bei der Schlüsselübergabe flexibel sind.','hausverkauf-matzingen','So gelang es in Matzingen'],
['Vom Auszugstermin zurückplanen','Wann ist die neue Wohnung bezugsbereit? Reservieren Sie Zeit für die Räumung und halten Sie fest, ab welchem Tag das Haus übergeben werden kann. Stimmen Sie den Zeitplan früh mit der Käuferschaft ab.','ratgeber-hausverkauf-frauenfeld','Den Verkauf vorbereiten'],
['Die Lücke zwischen zwei Wohnorten klären','Fragen Sie nach dem frühesten und spätesten Bezugstermin. Besprechen Sie mit den Käufern, welche Verschiebung möglich ist, und prüfen Sie eine möblierte Zwischenmiete.','wohnen-seuzach','Ein Beispiel aus Seuzach']
];
function init(){
 const form=$('form.request');
 if(!form)return;
 const box=form.parentNode, result=$('.done',box), err=$('.error',form), copy=$('.copytext',result);
 const status=$('[role=status]',result), txt=$('textarea',result);
 let last='',started=false;
 const tips={Haus:'Hilfreich für die Besichtigung sind Grundrisse und eine Liste der Renovationen mit Jahr und Kosten.',Wohnung:'Halten Sie nach Möglichkeit die letzten Protokolle der Eigentümergemeinschaft bereit. Geplante Arbeiten können den Wert beeinflussen.',Bauland:'Falls Sie die Parzellennummer kennen, halten Sie sie fürs Gespräch bereit. Für die Anfrage genügt der Ort.',Anderes:'Beschreiben Sie uns im Gespräch kurz, wie Sie die Liegenschaft heute nutzen.'};
 if(form.dataset.intent!=='suchen')form.addEventListener('change',ev=>{if(ev.target.name==='typ')$('.tip',form).textContent=tips[ev.target.value]||''});
 function resetErr(){all('[aria-invalid]',form).forEach(x=>x.removeAttribute('aria-invalid'));err.hidden=true}
 form.addEventListener('input',()=>{resetErr();if(!started){plus('starts');started=true}});
 function fail(el,msg){err.textContent=msg;err.hidden=false;el.setAttribute('aria-invalid','true');el.focus()}
 form.onsubmit=e=>{
  e.preventDefault();resetErr();
  let fd=new FormData(form), ort=(fd.get('ort')||'').trim(),typ=fd.get('typ'),contact=(fd.get('kontakt')||'').trim();
  if(!/^(?:[1-9]\d{3}|(?:[1-9]\d{3} )?[\p{L}][\p{L} .’'()\-]{1,60})$/u.test(ort))return fail(form.elements.ort,'Bitte geben Sie den Ort oder die vierstellige Postleitzahl ein.');
  if(!typ)return fail($('input[name=typ]',form),'Bitte wählen Sie die Art der Immobilie.');
  const num=contact.replace(/[\s\-().]/g,'');
  if(!(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact)||/^\+?\d{9,15}$/.test(num)))return fail(form.elements.kontakt,'Bitte geben Sie eine Telefonnummer oder eine gültige E-Mail-Adresse ein.');
  let intro={bewerten:'Ich möchte den Wert meiner Immobilie mit Ihnen besprechen.',verkaufen:'Ich möchte mit Ihnen einen möglichen Verkauf und den Übergabetermin besprechen.',suchen:'Ich interessiere mich für einen Suchauftrag.'}[form.dataset.intent];
  txt.value='Grüezi Frau Zehnder\n\n'+intro+'\n\nOrt: '+ort+'\nImmobilienart: '+typ+'\nSie erreichen mich unter: '+contact+'\n\nFreundliche Grüsse';
  if(last!==txt.value){plus('tests');last=txt.value}
  form.hidden=true;result.hidden=false;status.textContent='';$('h3',result).focus();
 };
 $('.restart',result).onclick=()=>{result.hidden=true;form.hidden=false;form.elements.ort.focus()};
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(txt.value);status.textContent='Text kopiert.'}catch{txt.focus();txt.select();status.textContent='Der Text ist markiert. Wählen Sie «Kopieren».'}};
}
document.addEventListener('click',e=>{
 const target=e.target;
 if(target.closest('.menu')){menu(!$('.nav.open'));return}
 if($('.nav.open'))menu(false);
 if(target.closest('[data-open]')){show();proto.showModal();return}
 const b=target.closest('[data-plan]');
 if(b){
  all('[data-plan]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  const [title,text,path,label]=plans[Number(b.dataset.plan)];
  $('.planner h3').textContent=title;$('.planner p').textContent=text;$('.planner a').href='/thurtal/demo/'+path+'/';$('.planner a').textContent=label;return
 }
 const a=target.closest('a');if(!a)return;
 const dest=a.getAttribute('href')||'';
 if(a.id==='continuecontact'){
  if(dest.startsWith('tel:'))plus('tel');
  contact.close();return
 }
 const kind=dest.startsWith('tel:')?'tel':dest.startsWith('mailto:')?'mail':dest.startsWith('https://calendly.com/')?'termin':'';
 if(!kind)return;
 e.preventDefault();
 const texts={tel:['Die Telefonnummer gehört zum Büro von Thurtal Immobilien. Sie können die Nummer im Telefon öffnen.','Telefon öffnen'],mail:['Diese E-Mail-Adresse gehört zu Thurtal Immobilien. Ihr E-Mail-Programm öffnet eine neue Nachricht.','E-Mail öffnen'],termin:['Sie wechseln zum echten Terminkalender von Monika Zehnder. Bitte buchen Sie dort nur einen gewünschten Gesprächstermin.','Kalender öffnen']};
 const link=$('#continuecontact');
 $('#realdetail').textContent=texts[kind][0];link.textContent=texts[kind][1];link.href=dest;
 link.target=kind==='termin'?'_blank':'_self';contact.showModal();
});
const strip=$('.homes .trio');
if(strip){
 strip.setAttribute('data-enhanced','');
 const cards=all('.property',strip),buttons=all('.places button');
 let scheduled=false;
 const sync=()=>{
  scheduled=false;
  const ix=Math.round(strip.scrollLeft/Math.max(1,strip.scrollWidth-strip.clientWidth)*(cards.length-1));
  cards.forEach((card,i)=>card.toggleAttribute('data-current',i===ix));
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===ix)));
 };
 buttons.forEach((b,i)=>b.onclick=()=>{
  strip.scrollTo({left:cards[i].offsetLeft-cards[0].offsetLeft,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 });
 strip.addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(sync)}},{passive:true});
 window.addEventListener('resize',sync);
 sync();
}

const contact=$('#realcontact');
$('button',contact).onclick=()=>contact.close();
init();
})();
