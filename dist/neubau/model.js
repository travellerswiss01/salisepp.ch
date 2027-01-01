'use strict';
const basePrice=895000;
const basis={front:0,stone:0,floor:0,bits:0};
const sections={
  front:{label:'Küchenfronten',tab:'k',options:[
    ['Salbei',0,[.688,.783,.717]],['Kaschmir',1200,[1.008,.993,.969]],['Graphit',2400,[.369,.389,.405]]
  ]},
  stone:{label:'Arbeitsplatte',tab:'k',options:[
    ['Crema',0,[1,.996,.981]],['Pietra',2800,[.66,.657,.665]],['Nero',4600,[.326,.337,.347]]
  ]},
  floor:{label:'Eichenparkett',tab:'f',options:[
    ['Natur',0,[1,1,1]],['Weiss geölt',3100,[1.035,1.12,1.29]],['Geräuchert',5700,[.638,.573,.567]]
  ]}
};
const extras=[
 ['Combi-Steamer',2600,'Backofen mit Dampfgarfunktion statt Standardgerät.'],
 ['Elektrische Storen',3400,'Motorantrieb an allen Fenstern der Wohnung.'],
 ['Lichtsteuerung',1950,'Dimmbare Beleuchtung mit drei gespeicherten Lichtstimmungen.'],
 ['Ladestation',3200,'Wallbox am zugeteilten Stellplatz, inklusive Montage.']
];
const keys=Object.keys(sections);
const money=n=>'CHF '+String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'’');
const surcharge=n=>n?'+ '+money(n):'Inklusive';
const options=s=>keys.map(k=>sections[k].options[s[k]]);
const selectedExtras=s=>extras.filter((e,i)=>(s.bits>>i)&1);
function price(s){return basePrice+[...options(s),...selectedExtras(s)].reduce((acc,op)=>acc+op[1],0)}
const code=s=>[...keys.map(k=>s[k]+1),s.bits.toString(16).toUpperCase()].join('');
const sameLook=(a,b)=>keys.every(k=>a[k]===b[k]);
const tint=s=>options(s).map(o=>o[2]);
const valid=s=>s && keys.every(k=>Number.isInteger(s[k])&&!!sections[k].options[s[k]])&&Number.isInteger(s.bits)&&s.bits>=0&&s.bits<(1<<extras.length);
const example={front:2,stone:1,floor:2,bits:0};
function lines(s){
 return [['Wohnung A2','Grundpreis',basePrice],...options(s).map((o,i)=>[sections[keys[i]].label,o[0],o[1]]),...selectedExtras(s).map(e=>['Extra',e[0],e[1]])]
}
if(typeof module!=='undefined')module.exports={basis,sections,extras,price,money,lines,valid,code,example};
function fromCode(str){
 const match=str.trim().toUpperCase().match(/^(?:A2[–—\- ]?)?([123])([123])([123])([0-9A-F])$/);
 if(!match)return null;
 return {front:Number(match[1])-1,stone:Number(match[2])-1,floor:Number(match[3])-1,bits:parseInt(match[4],16)}
}
if(typeof module!=='undefined')module.exports.fromCode=fromCode;
