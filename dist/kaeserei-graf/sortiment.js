'use strict';
// Bildnummern folgen der Produktseite der Käserei. Alle Werte in Rappen dienen der Vorschau.
const categories = ['Alle', 'Gruber Käse', 'Mutschli', 'Appenzeller®', 'Geschenke'];
const products = [
  [0, 'Gruber Mild', 1, 620, 'Ein milder Käse fürs Zmorge oder fürs Pausenbrot. Probier ihn zusammen mit einem knackigen Apfel und einer dicken Scheibe Ruchbrot.'],
  [4, 'Gruber Kräuter-Mutschli', 2, 1180, 'Zum Apéro das Kräuter-Mutschli in kleine Ecken schneiden und mit frischen Radiesli und Nussbrot auf den Tisch stellen.'],
  [6, 'Bergkäse', 1, 790, 'Unser Tipp für die nächste Wanderung. Ein Stück Bergkäse, ein paar Baumnüsse und eine reife Birne passen gut zusammen.'],
  [9, 'Geschenkbox', 4, 3950, 'Eine Auswahl aus dem Chääs-Lädeli zum Verschenken. Du kannst einen Wunsch für den Inhalt angeben. Die Käserei bestätigt die genaue Zusammenstellung und den Preis.'],
  [1, 'Gruber Vollmilchkäse', 1, 690, 'Dünn aufschneiden, auf warmem Brot anrichten und mit ein wenig Birnel probieren. Auch fein zu Gschwellti.'],
  [3, 'Gruber Kümmel-Mutschli', 2, 1180, 'Die Kümmelnote passt zu kräftigem Roggenbrot. Zusammen mit einem Essiggürkli wird daraus ein kleiner Znacht.'],
  [7, 'Appenzeller® Kräftig-Würzig', 3, 840, 'Für alle, die kräftigen Käse mögen. Über heisse Chäshörnli reiben oder in kleinen Stücken mit gedörrten Birnen servieren.'],
  [5, 'Gruber Knoblauch-Mutschli', 2, 1180, 'Ein Mutschli mit Knoblauch für die Apéroplatte. Dazu passen Oliven, Tomaten und ein Stück knuspriges Brot.'],
  [8, 'Appenzeller® Mild-Würzig', 3, 740, 'Eine mildere Wahl für die Käseplatte. Probier beide Appenzeller® nebeneinander, zuerst den milden und dann den kräftigen.'],
  [2, 'Gruber Mutschli', 2, 1090, 'Der kleine Klassiker aus Grub. In schmale Schnitze geschnitten passt er ins Picknick oder auf den Frühstückstisch.']
].map(([id,name,cat,price,description]) => ({
  id,name,cat,description,photo:id===2?'bilder/theke.jpg':'bilder/graf-'+id+'-hd.webp',
  options:cat===4 ? [['1 Box',price]] : cat===2 ? [['1 Laib',price]] :
    [['250 g',price],['500 g',price*2],['1 kg',price*4]]
}));
// Neue Sortimentsvorschläge der privaten Präsentation. Alle Beträge in Rappen.
products.push(...[
 [10,'Genusskorb',4,[['1 Korb',8900]],'biottos lädeli ladeli balsamico korb geschenkkorb firma firmen weihnachten'],
 [11,'Chäs-Abo',5,[['3 Monate',3990],['6 Monate',3990],['12 Monate',3990]],'käseabo käse-abo abo abonnement monat gratifikation subscription'],
 [12,'Gruber Mutschli-Trio',5,[['3 Laibe',3540]],'trio kräuter knoblauch kümmel mutschli'],
 [13,'Fondue für vier',5,[['800 g',4990]],'fondue fondueabend set 4 personen'],
 [14,'Biottos Apfelbalsamico',5,[['100 ml',990]],'apfel balsamico biottos lädeli'],
 [15,'Biottos Birnenbalsamico',5,[['100 ml',990]],'birne balsamico biottos lädeli'],
 [16,'Biottos Balsamico-Duo',5,[['2 × 100 ml',1890]],'apfel birne balsamico biottos lädeli duo']
].map(([id,name,cat,options,tags])=>({id,name,cat,options,tags,angebot:true})));
const product = id => products.find(p=>p.id===Number(id));
const price = n => 'CHF '+(n/100).toFixed(2).replace(/\B(?=(\d{3})+\.)/g,'’').replace(/\.00$/,'.–');
const norm = text => text.trim().toLowerCase().replaceAll('ä','ae').replaceAll('ö','oe').replaceAll('ü','ue').replaceAll('®','').replace(/[–-]/g,' ');
const match = text => products.filter(p=>norm(text).split(/\s+/).every(w=>norm(p.name+' '+(categories[p.cat]||'')+' '+(p.angebot?p.tags:p.cat===4?'Geschenkbox Box Präsent gift cadeau regalo coffret confezione': 'Käse cheese fromage formaggio '+({3:'cumin carvi cumino caraway',5:'ail aglio garlic',4:'herbes erbe herbs',6:'mountain montagne montagna',1:'whole milk lait entier latte intero'}[p.id]||''))).includes(w)));
function readList(key,validate) {
  try {
    const value=JSON.parse(localStorage.getItem('graf.shop.v1.'+key));
    if(Array.isArray(value)) return value.filter(validate);
  } catch {}
  return [];
}
function saveList(key,value) {
  try { localStorage.setItem('graf.shop.v1.'+key,JSON.stringify(value)); } catch {}
}
const favourites = readList('saved',id=>Number.isInteger(id)&&product(id));
const lines = readList('cart',l=>l && Number.isInteger(l.id) && Number.isInteger(l.variant) && product(l.id)?.options[l.variant] && Number.isInteger(l.count) && l.count>0 && l.count<=99);
const lineTotal = l => product(l.id).options[l.variant][1]*l.count;
const subtotal = () => lines.reduce((a,l)=>a+lineTotal(l),0);
function put(id,variant,qty) {
  const existing=lines.find(l=>l.id===id && l.variant===variant);
  if(existing) existing.count=Math.min(99,existing.count+qty);
  else lines.push({id,variant,count:Math.min(99,qty)});
  saveList('cart',lines);
}
function changeLine(i,qty) {
  if(qty<=0) lines.splice(i,1);
  else lines[i].count=Math.min(99,qty);
  saveList('cart',lines);
}
function requestText(note) {
  const list=lines.map(l=>{
    const p=product(l.id);
    return '• '+l.count+' × '+p.name+(p.options.length>1?' (je ca. '+p.options[l.variant][0]+')':'');
  });
  return ['Grüezi mitenand','','Ich interessiere mich für folgende Produkte zur Abholung in Grub:','',...list,'',
    ...(note.trim()?[note.trim(),'']:[]),'Welche Mengen sind erhältlich, was würde die Auswahl kosten und wann wäre eine Abholung möglich?','','Vielen Dank und freundliche Grüsse'].join('\n');
}
