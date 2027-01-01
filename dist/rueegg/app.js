'use strict';
const $=id=>document.getElementById(id);
const all=s=>Array.from(document.querySelectorAll(s));
const checked=name=>document.querySelector('[name="'+name+'"]:checked').value;
const selection=id=>all('#'+id+' input:checked').map(i=>i.value);
const currency=value=>'CHF '+new Intl.NumberFormat('de-CH',{minimumFractionDigits:Number.isInteger(value)?0:2,maximumFractionDigits:2}).format(value);
const localDate=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zurich'}).format(new Date());
$('day').min=localDate;
let count=30,previousSplit=5,photo=0;
function showPhoto(n){
 photo=n;
 $('heroimg').src=n?'kaese.webp':'apero.webp';
 $('heroimg').alt=n?'Käsebrett mit Trauben, Gurke und Birne':'Gemischtes Apérobrett mit Käse, Feigen, Trauben und Fleisch';
 $('caption').textContent=(n?'02':'01')+' / 02　Symbolbild';
}
$('change').onclick=()=>showPhoto(1-photo);
function pressed(key){
 all('#sizes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.size===String(key))));
 $('own').hidden=key!=='other';
}
function setCount(n,keepCustom=false,source=''){
 count=n;
 if(source!=='num') $('num').value=n;
 if(source!=='guests') $('guests').value=n;
 pressed(!keepCustom&&[15,30,50].includes(n)?n:'other');
 $('meatless').max=n;
 $('meatless').value=checked('plate')==='cheese'?n:Math.min(previousSplit,n);
 render();
}
all('#sizes button').forEach(b=>b.onclick=()=>{
 if(b.dataset.size==='other'){setCount(count,true);$('num').focus();$('num').select()}
 else setCount(Number(b.dataset.size));
});
for(const id of ['num','guests']){
 $(id).oninput=()=>{
  if($(id).validity.valid)setCount($(id).valueAsNumber,id==='num',id);
  else render();
 };
 $(id).onblur=()=>{if(!$(id).validity.valid)setCount(count,id==='num')};
}
$('more').onclick=()=>setCount(Math.min(999,count+1));
$('less').onclick=()=>setCount(Math.max(1,count-1));
all('[name=plate]').forEach(r=>r.onchange=()=>{
 const cheese=checked('plate')==='cheese';
 $('meatless').value=cheese?count:Math.min(previousSplit,count);
 showPhoto(cheese?1:0);render();
});
$('meatless').oninput=()=>{if($('meatless').validity.valid) previousSplit=$('meatless').valueAsNumber;render()};
all('.build input:not(#meatless,#guests,[name=plate])').forEach(i=>i.addEventListener('input',render));
function row(title,value){
 const div=document.createElement('div');div.className='summaryline';
 for(const item of [title,value]){const span=document.createElement('span');span.textContent=item;div.append(span)}
 $('summary').append(div);
}
function render(){
 const cheese=checked('plate')==='cheese',delivery=checked('route')==='delivery';
 const veg=cheese?count:Number($('meatless').value),mixed=count-veg;
 $('meatless').disabled=cheese;
 $('less').disabled=count<=1;$('more').disabled=count>=999;
 $('placeRow').hidden=!delivery;
 const qty=count===1?'1 Person':count+' Personen';
 $('badge').textContent=count===1?'1 Gast':count+' Gäste';
 $('headcount').textContent=count;
 $('personLabel').textContent=count===1?'Person.':'Personen.';
 $('feedback').textContent='Zum Einfügen ins Nachrichtenfeld. Kein Versand.';
 const err=!$('guests').validity.valid||!$('num').validity.valid?'Bitte 1 bis 999 Gäste angeben.':
 !$('meatless').validity.valid?'Bitte eine ganze Zahl zwischen 0 und '+count+' für die Gäste ohne Fleisch wählen.':
 !$('budget').validity.valid?'Budget leer lassen oder CHF 0.05 bis 10’000 mit höchstens zwei Nachkommastellen eintragen.':
 !$('day').validity.valid?'Bitte ein gültiges Datum ab heute wählen oder den Tag offenlassen.':
 !$('time').validity.valid?'Bitte die Uhrzeit prüfen.':'';
 $('error').textContent=err;$('error').hidden=!err;
 $('printbtn').disabled=$('copybtn').disabled=!!err;
 $('summary').replaceChildren();$('math').textContent='';
 $('split').textContent='';$('draft').value='';$('paper').textContent='';
 if(err){$('sum').textContent='–';$('docknumber').textContent='· Eingabe prüfen';return}
 const split=mixed?(mixed+' × Käse & Fleisch'+(veg?' · '+veg+' × ohne Fleisch':'')):count+' × Käse ohne Fleisch';
 $('split').textContent=split;
 const food=selection('extras'),services=selection('services');
 const place=$('place').value.trim(),journey=delivery?'Lieferung'+(place?' nach '+place:' · Ort offen'):'Abholung in Hinwil';
 const date=$('day').value?$('day').value.split('-').reverse().join('.'):'Datum offen';
 const when=date+($('time').value?', '+$('time').value.replace(':','.')+' Uhr':', Zeit offen');
 const money=$('budget').value===''?null:Math.round($('budget').valueAsNumber*100);
 const cost=money?currency(money*count/100):'Offen';
 const formula=money?count+' × '+currency(money/100):'Bitte um Preisvorschlag';
 document.querySelector('.receipt h3 em').textContent=delivery?'mit Lieferung':'in Hinwil';
 row('Termin',when);row('Platte',split);row('Dazu',food.join(', ')||'Keine Beilagen');
 row('Übergabe',journey);row('Service',services.join(', ')||'Kein Zusatzservice');
 $('sum').textContent=cost;$('math').textContent=formula;
 $('docknumber').textContent='· '+$('badge').textContent;
 const msg=['Grüezi miteinander','','Wir planen einen Firmenapéro für '+qty+' und bitten um eine unverbindliche Offerte.','',
 'Termin: '+when,'Übergabe: '+journey,'Platte: '+split,'Dazu: '+(food.join(', ')||'keine Beilagen'),
 'Service: '+(services.join(', ')||'kein Zusatzservice'),money?'Unser Wunschbudget: '+cost+' insgesamt ('+formula+').':'Budget offen. Bitte machen Sie uns einen Vorschlag.',
 '','Welche Mengen empfehlen Sie? Bitte nennen Sie uns den Gesamtpreis inklusive allfälliger Zusatzkosten sowie die Bestellfrist.','','Freundliche Grüsse'].join('\n');
 $('draft').value=msg;$('paper').textContent=msg;
}
$('reset').onclick=()=>{
 all('.build input').forEach(input=>{if(['radio','checkbox'].includes(input.type))input.checked=input.defaultChecked;else input.value=input.defaultValue});
 $('full').open=false;previousSplit=5;showPhoto(0);setCount(30);
};
$('copybtn').onclick=async()=>{
 if($('copybtn').disabled)return;
 try{await navigator.clipboard.writeText($('draft').value);$('feedback').textContent='Anfrage kopiert. Sie können den Text jetzt einfügen.'}
 catch{ $('full').open=true;$('draft').focus();$('draft').select();$('feedback').textContent='Text markiert. Bitte über das Gerätemenü kopieren.' }
};
$('printbtn').onclick=()=>{if(!$('printbtn').disabled)window.print()};
function dock(){
 const rect=$('planer').getBoundingClientRect();
 $('dock').hidden=rect.top>innerHeight*.32||$('anfrage').getBoundingClientRect().top<innerHeight*.91;
}
addEventListener('scroll',dock,{passive:true});addEventListener('resize',dock);
addEventListener('pageshow',()=>{setCount($('guests').validity.valid?Number($('guests').value):30);dock()});
render();dock();
$('margin').oninput=()=>{
 const field=$('margin'),out=$('paytext');
 if(!field.validity.valid){out.textContent='Bitte einen positiven Betrag mit maximal zwei Nachkommastellen eingeben.';return}
 if(!field.value){out.textContent='';return}
 const cents=Math.round(field.valueAsNumber*100);
 const orders=Math.ceil(49000/cents);
 out.textContent=(orders===1?'Ein zusätzlicher Auftrag ergibt ':orders.toLocaleString('de-CH')+' zusätzliche Aufträge ergeben ')+currency(orders*cents/100)+' Deckungsbeitrag. Damit ist das Pilothonorar gedeckt.';
};
