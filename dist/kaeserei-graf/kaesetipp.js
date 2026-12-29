'use strict';
// Die IDs entsprechen den neun Käsen in sortiment.js. Keine Lager- oder Preisannahmen.
// Aromen aus dem Namen und dem verlinkten Steckbrief gehen vor Stil und Reifung.
const grafTastePair=(()=>{
 const reasons={
  gentle:L('Für die milde Note ist der Gruber Mild die erste Wahl.','Gruber Mild brings out the gentle side of this cheese.','Pour retrouver cette douceur, essayez le Gruber Mild.','Per ritrovare la delicatezza, prova il Gruber Mild.'),
  dairy:L('Wenn du die milchige Note magst, probier den Gruber Vollmilchkäse.','For a milky note, try Gruber Vollmilchkäse.','Pour le côté lacté, goûtez le Gruber Vollmilchkäse.','Se ti piace la nota lattica, prova il Gruber Vollmilchkäse.'),
  creamy:L('Du magst es cremig? Probier den Vollmilchkäse auf warmen Gschwellti.','Like creamy flavours? Try this whole-milk cheese on hot potatoes.','Pour une touche crémeuse, goûtez ce fromage au lait entier sur des pommes de terre chaudes.','Per un tocco cremoso, provalo sulle patate calde.'),
  wheel:L('Zum Vergleich lohnt sich das klassische Mutschli aus Grub ohne Gewürzzusatz.','Try the classic plain Mutschli from Grub for comparison.','Comparez avec le Mutschli nature de Grub.','Per un confronto, prova il classico Mutschli al naturale di Grub.'),
  caraway:L('Bei beiden steht der Kümmel im Vordergrund. Dazu passt kräftiges Roggenbrot.','Both feature caraway. Try them with rye bread.','Le carvi les rapproche. Goûtez-les avec du pain de seigle.','Li accomuna il carvi. Provali con pane di segale.'),
  seeds:L('Wenn du die Gewürznote magst, probier als Variante das Mutschli mit Kümmel.','For another seed spice, try Mutschli with caraway.','Pour varier les épices, essayez le Mutschli au carvi.','Per variare le spezie, prova il Mutschli al carvi.'),
  herb:L('Die Kräuternote findest du auch im Gruber Kräuter-Mutschli.','You’ll find a herbal note in Grub’s herb Mutschli too.','Le Mutschli aux herbes de Grub reprend cette note herbacée.','Ritrovi la nota di erbe anche nel Mutschli alle erbe di Grub.'),
  garlic:L('Der Knoblauch verbindet die beiden Käse. Probier das Mutschli auf einer heissen Chässchnitte.','Garlic links the two cheeses. Try this Mutschli on hot toast.','L’ail lie ces deux fromages. Goûtez le Mutschli en croûte au fromage.','Li accomuna l’aglio. Prova il Mutschli sul pane caldo.'),
  wild:L('Magst du Bärlauch? Beim Gruber Mutschli sorgt Knoblauch für eine verwandte Würze.','If you like wild garlic, try the garlic notes of Gruber Mutschli.','Vous aimez l’ail des ours ? Le Mutschli à l’ail apporte une note voisine.','Se ami l’aglio orsino, prova la nota simile del Mutschli all’aglio.'),
  mountain:L('Bleib beim Bergkäse und probier die Variante aus Grub mit einem Birnenschnitz.','Stay with mountain cheese and try the Grub version with pear.','Restez dans les fromages de montagne et essayez celui de Grub avec de la poire.','Resta tra i formaggi di montagna e prova quello di Grub con una fetta di pera.'),
  alpine:L('Wenn dir Alpkäse gefällt, probier zum Vergleich den Bergkäse aus Grub.','If you enjoy Alpine cheese, compare it with Grub’s mountain cheese.','Si vous aimez le fromage d’alpage, comparez-le au fromage de montagne de Grub.','Se ami il formaggio d’alpe, confrontalo con il formaggio di montagna di Grub.'),
  bold:L('Für die kräftige Würze passt dieser Appenzeller® mit vier bis fünf Monaten Reifezeit.','This Appenzeller® matures for four to five months and has a bold, savoury flavour.','Cet Appenzeller® affiné quatre à cinq mois retrouve ce goût corsé.','Per un gusto deciso prova questo Appenzeller® stagionato da quattro a cinque mesi.'),
  balanced:L('Dieser Appenzeller® verbindet nach drei Monaten Reife eine milde Note mit feiner Würze.','This three-month Appenzeller® balances mildness and a savoury note.','Cet Appenzeller® affiné trois mois allie douceur et notes relevées.','Questo Appenzeller® di tre mesi unisce delicatezza e sapidità.'),
  spice:L('Wenn dir die intensive Würze gefällt, probier den kräftigen Appenzeller® im direkten Vergleich.','For a bold savoury alternative, try the stronger Appenzeller®.','Pour une autre saveur intense, essayez l’Appenzeller® corsé.','Per un’altra nota intensa, prova l’Appenzeller® più deciso.'),
  firmer:L('Zum Vergleich mit einem festen Käse empfehlen wir den Bergkäse aus Grub und ein paar Baumnüsse.','For a firm cheese comparison, try mountain cheese from Grub with walnuts.','Pour comparer avec une pâte ferme, essayez le fromage de montagne de Grub avec des noix.','Per un confronto con una pasta soda, prova il formaggio di montagna di Grub con le noci.'),
  soft:L('Wenn du frische oder weiche Käse magst, starte bei Graf mit dem Gruber Mild.','If you like fresh or soft cheeses, start with Gruber Mild.','Si vous aimez les fromages frais ou à pâte molle, commencez par le Gruber Mild.','Se ami formaggi freschi o a pasta molle, inizia con il Gruber Mild.'),
  shaped:L('Zum Vergleich mit einem Halbhartkäse eignet sich der drei Monate gereifte Appenzeller®.','For a semi-hard cheese, try the three-month Appenzeller®.','Pour une pâte mi-dure, essayez l’Appenzeller® affiné trois mois.','Per una pasta semidura, prova l’Appenzeller® di tre mesi.'),
  aged:L('Als würzige Alternative zu länger gereiftem Käse empfehlen wir diesen Appenzeller®.','For a savoury alternative to a mature cheese, try this Appenzeller®.','Pour une alternative corsée à un fromage affiné, goûtez cet Appenzeller®.','Per un’alternativa saporita a un formaggio stagionato, prova questo Appenzeller®.'),
  apero:L('Für einen Apéro aus Grub probier das Kräuter-Mutschli mit Radiesli.','Try herb Mutschli with radishes as an appetiser from Grub.','Pour un apéritif de Grub, goûtez le Mutschli aux herbes avec des radis.','Per un aperitivo di Grub, prova il Mutschli alle erbe con ravanelli.'),
  earth:L('Magst du das erdige Aroma von Trüffeln? Zum Vergleich empfehlen wir die Würze von Kümmel.','Like the earthy taste of truffles? Try the savoury note of caraway for comparison.','Vous aimez la truffe ? Comparez son goût terreux aux notes épicées du carvi.','Ti piace la nota terrosa del tartufo? Prova a confrontarla con la speziatura del carvi.'),
  fire:L('Für den nächsten Grillabend empfehlen wir Bergkäse mit Brot und einer Handvoll Nüsse als Vorspeise.','Start your next barbecue with mountain cheese, bread and nuts.','Pour les prochaines grillades, servez du fromage de montagne, du pain et des noix en entrée.','Per la prossima grigliata, inizia con formaggio di montagna, pane e noci.'),
  start:L('Zu diesem Eintrag fehlen genaue Geschmacksangaben. Unser Tipp für die erste Kostprobe aus Grub.','No detailed flavour notes are available. Here’s a first taste of Grub.','Les notes de goût manquent. Voici une première dégustation de Grub.','Mancano note di gusto precise. Ecco un primo assaggio di Grub.'),
  house:L('Zum Vergleich empfehlen wir die klassische Variante aus derselben Mutschli-Familie.','Compare it with the plain version from the same Mutschli family.','Comparez-le avec la version nature de la même famille de Mutschli.','Confrontalo con la versione al naturale della stessa famiglia di Mutschli.'),
  garden:L('Dieselbe Mutschli-Familie mit einer zusätzlichen Kräuternote.','The same Mutschli family with a touch of herbs.','Même famille de Mutschli, avec une touche d’herbes.','La stessa famiglia di Mutschli con un tocco di erbe.'),
  milder:L('Bleib beim Appenzeller® und vergleiche die mildere, drei Monate gereifte Variante.','Compare with the milder three-month Appenzeller®.','Comparez avec l’Appenzeller® plus doux, affiné trois mois.','Confrontalo con l’Appenzeller® più delicato di tre mesi.'),
  stronger:L('Zum Vergleich aus derselben Familie gibt es die kräftigere Variante mit vier bis fünf Monaten Reife.','Compare it with its bolder sibling, aged for four to five months.','Comparez avec la variante plus corsée, affinée quatre à cinq mois.','Confrontalo con la variante più intensa, stagionata da quattro a cinque mesi.'),
  bread:L('Probier beide in dünnen Scheiben auf Ruchbrot und vergleiche die milde Note.','Compare thin slices of both on brown bread.','Comparez de fines tranches des deux sur du pain bis.','Confronta fette sottili di entrambi sul pane rustico.')
 };
 const other=[[8,'balanced'],[0,'bread'],[4,'garden'],[2,'house'],[2,'house'],[2,'house'],[7,'spice'],[8,'milder'],[7,'stronger']];
 const base=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const why=(id,key,basis='flavour')=>({id,key,basis,reason:reasons[key]});
 return ({name,taste='',type='',maturity='',id})=>{
  if(id!=null)return why(...other[id],'other');
  const n=base(name),f=base(taste),s=n+' '+f;
  // Named seasonings are more specific than the generic body of the cheese.
  if(/barlauch|baerlauch|ail des ours|aglio orsino/.test(s))return why(5,'wild');
  if(/knob(lauch|li)|knofi|garlic|\bail\b|\baglio\b/.test(s))return why(5,'garlic');
  if(/kreuzkummel|\bcumin[o]?\b/.test(s))return why(3,'seeds');
  if(/kummel|kuemmel|caraway|\bcarvi\b/.test(s))return why(3,'caraway');
  if(/krauter|kraeuter|kruter|chruter|chrueter|herbes?|rosmarin|rosemary|basilic|basilikum|schnittlauch|ciboulette|thymian|\berbe\b|oregano|salbei|schabziger/.test(s))return why(4,'herb');
  if(/appenzeller®/i.test(name))return /mild|rahm/.test(n)?why(8,'balanced'):why(7,'bold');
  const nums=(maturity.match(/\d+(?:\.\d+)?/g)||[]).map(Number);
  const months=nums.length?nums.reduce((a,b)=>a+b)/nums.length/(/W$/.test(maturity)?4.35:1):null;
  const firm=/^(Extra)?Hartkäse$/.test(type),semi=/Halbhart/.test(type),soft=/^(Frisch|Weich|Halbweich|Doppelrahm)käse$/.test(type);
  const light=/mild|fein|dezent|leicht|doux|dolce/.test(s);
  const bold=/\bkraftig|kraftig wurzig|rezent|extra wurzig|extrawurzig|\brass\b|intensiv|surchoix|urtyp|vieux|reserve|rustikal/.test(s);
  const spiced=/pikant|chili|chilli|pfeff|poivre|pepe\b|peperonc|cayenne|scharf|curr[y]|paprika|rauchig|gerauchert/.test(s);
  const creamy=/cremig|rahmig|butterig|rahm|creme|cremos/.test(s);
  const mountain=/bergkase|bergkaese|bergchas|bargchas|b[aä]rgch[aä]s|montagne|montagna/.test(n);
  const alpine=/alpkase|alpchas|alpage|\balpe\b|alpkaese|alpkas/.test(n);
  const wheel=/mutschli|mutschle|mutschlin/.test(n);
  const savoury=/wurzig|aromatisch|ausgewogen|mittelkraftig|fruchtig|floral/.test(s);
  const scores=new Map();
  function vote(k,weight,reason,basis='flavour'){
    const item=scores.get(k)||{id:k,score:0,top:0};
    item.score+=weight;
    if(weight>item.top)Object.assign(item,{top:weight,key:reason,basis});
    scores.set(k,item);
  }
  if(light)vote(0,7,'gentle');
  if(spiced)vote(7,14,'spice');
  if(bold&&!light)vote(7,10,'bold');
  if(bold&&light)vote(8,10,'balanced');
  if(savoury)vote(8,light?6:5,'balanced');
  if(creamy)vote(1,light?10:7,'creamy');
  if(/milchig|vollmilch|lait entier|latte intero/.test(s))vote(1,10,'dairy');
  if(mountain||alpine)vote(6,8,mountain?'mountain':'alpine','style');
  if(wheel)vote(2,9,'wheel','style');
  if(firm)vote(6,3,'firmer','style');
  if(semi)vote(8,2,'shaped','style');
  if(soft)vote(0,3,'soft','style');
  if(months>=6&&!light)vote(7,3,'aged','style');
  if(months!=null&&months<=3&&semi)vote(8,1,'shaped','style');
  if(/nussig|noisette|baumnuss|walnuss|noix/.test(s)&&firm)vote(6,2,'firmer','style');
  const top=Array.from(scores.values()).sort((a,b)=>b.score-a.score||b.top-a.top)[0];
  if(/truffel|truffe|tartufo/.test(s)&&(!top||top.basis==='style'))return why(3,'earth','discovery');
  if(top)return why(top.id,top.key,top.basis);
  if(type==='Grillkäse')return why(6,'fire','discovery');
  if(/apero/.test(n))return why(4,'apero','discovery');
  return why(2,'start','discovery');
 };
})();
