'use strict';
const openCheeseIndex=(()=>{
 const root=q('#kaeselexikon'), title=L('Käselexikon','Cheese guide','Guide des fromages','Guida ai formaggi');
 const finder='https://www.schweizerkaese.ch/unser-schweizer-kaese/cheesefinder';
 const e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const el=s=>root.querySelector(s);
 all('[data-lex-title]').forEach(a=>a.textContent=title);
 q('#kaeseschule .copy')?.insertAdjacentHTML('beforeend',`<a class="lex-school" href="#kaeselexikon">${title} A – Z →</a>`);
 const translate={
   'Mild bis kräftig':['Mild to strong','Doux à corsé','Da delicato a intenso'],
   'Ausgewogen':['Balanced','Équilibré','Equilibrato'],'Bärlauch':['Wild garlic','Ail des ours','Aglio orsino'],
   'Basilikum':['Basil','Basilic','Basilico'],'Butterig':['Buttery','Beurré','Burroso'],
   'Blauschimmel':['Blue mould','Bleu','Erborinato'],'Chili':['Chilli','Piment','Peperoncino'],
   'Dezent':['Delicate','Discret','Delicato'],'Erdig':['Earthy','Terreux','Terroso'],
   'Fichtenrinde':['Spruce bark','Écorce d’épicéa','Corteccia di abete rosso'],
   'Frisch':['Fresh','Frais','Fresco'],'Hefig':['Yeasty','Levé','Di lievito'],
   'Herb':['Tart','Âpre','Asprigno'],'Holzig':['Woody','Boisé','Legnoso'],
   'Knoblauch':['Garlic','Ail','Aglio'],'Kräuter':['Herbs','Herbes','Erbe'],
   'Kümmel':['Caraway','Carvi','Carvi'],'Leicht':['Light','Léger','Leggero'],
   'Mittelkräftig':['Medium intensity','Moyennement corsé','Media intensità'],
   'Nussig':['Nutty','Notes de noix','Note di frutta secca'],'Pfeffer':['Pepper','Poivre','Pepe'],
   'Pfeffrig':['Peppery','Poivré','Pepato'],'Pikant':['Spicy','Piquant','Piccante'],
   'Pilzartig':['Mushroom notes','Notes de champignons','Note di funghi'],
   'Rahmig':['Creamy','Crémeux','Cremoso'],'Rauchig':['Smoky','Fumé','Affumicato'],
   'Rosmarin':['Rosemary','Romarin','Rosmarino'],'Rustikal':['Rustic','Rustique','Rustico'],
   'Senf':['Mustard','Moutarde','Senape'],'Sesam':['Sesame','Sésame','Sesamo'],
   'Speck':['Bacon','Lard','Pancetta'],'Steinpilz':['Porcini','Cèpe','Porcino'],
   'Säuerlich':['Slightly tangy','Acidulé','Acidulo'],'Tannin':['Tannin','Tanins','Tannino'],
   'Trüffel':['Truffle','Truffe','Tartufo'],'Waldmeister':['Woodruff','Aspérule','Asperula'],
   'Ziegenmilchnote':['Goat’s milk note','Note de lait de chèvre','Nota di latte di capra'],
   'Zirbe':['Stone pine','Arolle','Cirmolo'],
   'Frischkäse':['Fresh cheese','Fromage frais','Formaggio fresco'],
   'Weichkäse':['Soft cheese','Pâte molle','Pasta molle'],
   'Halbweichkäse':['Semi-soft cheese','Pâte mi-molle','Pasta semimolle'],
   'Halbhartkäse':['Semi-hard cheese','Pâte mi-dure','Pasta semidura'],
   'Hartkäse':['Hard cheese','Pâte dure','Pasta dura'],
   'Extrahartkäse':['Extra-hard cheese','Pâte extra-dure','Pasta extradura'],
   'Halbhart- und Hartkäse':['Semi-hard and hard cheese','Pâte mi-dure et dure','Pasta semidura e dura'],
   'Halbhart- bis Hartkäse':['Semi-hard to hard cheese','Pâte mi-dure à dure','Pasta da semidura a dura'],
   'Blauschimmelkäse':['Blue cheese','Pâte persillée','Erborinato'],
   'Sauermilchkäse':['Sour milk cheese','Fromage au lait acidulé','Formaggio a latte acido'],
   'Doppelrahmkäse':['Double cream cheese','Double crème','Doppia panna'],
   'Grillkäse':['Grilling cheese','Fromage à griller','Formaggio da griglia'],
   'Streich- und Schmelzkäse':['Spreadable & processed','À tartiner et fondu','Spalmabile e fuso'],
   'Produktfamilie':['Product family','Famille de produits','Famiglia di prodotti'],
   'Mischung':['Blend','Mélange','Miscela'],
   'Kuhmilch':['Cow’s milk','Lait de vache','Latte di mucca'],
   'Ziegenmilch':['Goat’s milk','Lait de chèvre','Latte di capra'],
   'Schafmilch':['Sheep’s milk','Lait de brebis','Latte di pecora'],
   'Büffelmilch':['Buffalo milk','Lait de bufflonne','Latte di bufala'],
   'Ziegen- und Kuhmilch':['Goat and cow','Chèvre et vache','Capra e mucca'],
   'Ziegen- und Schafmilch':['Goat and sheep','Chèvre et brebis','Capra e pecora'],
   'Kuh- oder Ziegenmilch':['Cow or goat','Vache ou chèvre','Mucca o capra'],
   'Ostschweiz':['Eastern Switzerland','Suisse orientale','Svizzera orientale'],
   'Westschweiz':['Western Switzerland','Suisse romande','Svizzera occidentale'],
   'Zentralschweiz':['Central Switzerland','Suisse centrale','Svizzera centrale'],
   'Nordwestschweiz':['Northwestern Switzerland','Suisse du Nord-Ouest','Svizzera nordoccidentale'],
   'Region Bern':['Bern region','Région de Berne','Regione di Berna'],
   'Bern':['Bern','Berne','Berna'],'Tessin':['Ticino','Tessin','Ticino'],'Waadt':['Vaud','Vaud','Vaud'],
   'Freiburg':['Fribourg','Fribourg','Friburgo'],'Neuenburg':['Neuchâtel','Neuchâtel','Neuchâtel'],
   'Wallis':['Valais','Valais','Vallese'],'Graubünden':['Grisons','Grisons','Grigioni'],
   'Genf':['Geneva','Genève','Ginevra'],'Zürich':['Zurich','Zurich','Zurigo'],
   'Luzern':['Lucerne','Lucerne','Lucerna'],'Thurgau':['Thurgau','Thurgovie','Turgovia'],
   'Appenzell Ausserrhoden':['Appenzell Ausserrhoden','Appenzell Rhodes-Extérieures','Appenzello Esterno'],
   'Aargau':['Aargau','Argovie','Argovia'],'St. Gallen':['St. Gallen','Saint-Gall','San Gallo'],
   'Berner Jura':['Bernese Jura','Jura bernois','Giura bernese'],
   'Solothurn':['Solothurn','Soleure','Soletta'],'Glarus':['Glarus','Glaris','Glarona'],
   'Aromatisch':['Aromatic','Aromatique','Aromatico'],'Cremig':['Creamy','Crémeux','Cremoso'],
   'Kräftig':['Strong','Corsé','Intenso'],'Mild':['Mild','Doux','Delicato'],
   'Würzig':['Robust','Relevé','Saporito'],'Rezent':['Sharp','Prononcé','Deciso'],
   'Salzig':['Salty','Salé','Salato'],'Nussig-mild':['Nutty, mild','Doux, notes de noix','Delicato, note di noce'],
   'Fruchtig':['Fruity','Fruité','Fruttato'],'Blumig':['Floral','Floral','Floreale'],
   'Weich':['Soft','Tendre','Morbido'],'Fein':['Delicate','Fin','Fine'],
   'Vollaromatisch':['Full-flavoured','Très aromatique','Molto aromatico'],
   'Kräftig aromatisch':['Bold aroma','Arôme intense','Aroma intenso'],
   'Ausgeprägt-würzig':['Very savoury','Très relevé','Molto saporito'],
   'Kräftig-würzig':['Bold, robust','Corsé et relevé','Intenso e saporito'],
   'Von der Reifung abhängig':['Varies with age','Selon l’affinage','Secondo la stagionatura'],
   'Nussig-mild bis kräftig-würzig':['Nutty to robust','De noisetté à corsé','Da nocciolato a intenso'],
   'Mild Würzig':['Mildly savoury','Légèrement relevé','Lievemente saporito'],
   'Vollmundig-aromatisch':['Rich, aromatic','Riche, aromatique','Ricco, aromatico'],
   'Milchig':['Milky','Lacté','Lattico'],'Rein':['Clean','Pur','Puro'],'Lieblich':['Delicate','Doux','Delicato'],
   'Floral':['Floral','Floral','Floreale'],'Sehr würzig':['Very strong','Très corsé','Molto saporito'],
   'Dezent aromatisch':['Subtle aroma','Arôme discret','Aroma delicato']
 };
 const tx=s=>ix?s.split(', ').map(v=>translate[v.charAt(0).toUpperCase()+v.slice(1)]?.[ix-1]||v).join(', '):s;
 const age=a=>{
   if(!a)return '';
   const unit=a.endsWith('M')?['Monat','month','mois','mese']:['Woche','week','semaine','settimana'];
   const units=a.endsWith('M')?['Monate','months','mois','mesi']:['Wochen','weeks','semaines','settimane'];
   return a.slice(0,-1)+(/^1 /.test(a)?unit:units)[ix];
 };
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,' ').trim();
 const simplify=s=>s.replace(/([aou])e/g,'$1').replace(/chas(?=li|$| )/g,'kase');
 const country={
  'Ostschweiz':['Grub AR','St. Gallen','Thurgau','Glarus','Appenzell Ausserrhoden'],
  'Westschweiz':['Waadt','Freiburg','Neuenburg','Jura','Genf'],
  'Zentralschweiz':['Luzern','Obwalden','Schwyz','Uri'],
  'Nordwestschweiz':['Aargau','Basel-Landschaft','Solothurn'],
  'Region Bern':['Bern','Berner Jura']
 };
 const alias=[
  [/gruy[eè]re/i,'greyerzer gruyeres'],[/t[eê]te de moine/i,'mönchskopf moenchskopf girolle rosetten'],
  [/raclette du valais/i,'walliser raclette'],[/vacherin fribourgeois/i,'freiburger vacherin'],
  [/vacherin mont/i,'montdor'],[/emmentaler/i,'emmental'],[/schabziger/i,'glarner ziger'],
  [/sbrinz/i,'spalen'],[/appenzeller®/i,'appenzell'],[/etivaz/i,'waadt vaud'],
  [/tessiner alpkäse|alpe .* dop/i,'formaggio d alpe ticinese tessiner alpkäse ticino'],
  [/tilsiter/i,'tilsit'],[/ziegenmilch|ziegen- /i,'geissmilch geisskäse ziegenkäse chèvre goat capra'],
  [/schafmilch/i,'schafkäse brebis sheep pecora'],[/büffelmilch/i,'büffelkäse bufala buffalo'],
  [/kuhmilch/i,'cow vache vaccino mucca'],[/grub ar/i,'appenzell ausserrhoden appenzellerland']
 ];
 const shopLink=L('Zum Sortiment der Käserei Graf','Explore the Graf range','Voir l’assortiment Graf','Scopri l’assortimento Graf');
 const graf=L('Bei Graf','At Graf','Chez Graf','Da Graf');
 const catalog=`<a class="lx-go" data-lex-catalog href="#sortiment">${shopLink} <span aria-hidden="true">→</span></a>`;
 const sort=new Intl.Collator(locale,{sensitivity:'base',numeric:true});
 const source=u=>u.startsWith('https://')?u:finder+'/detail/'+u;
 const fits=(d,words)=>words.every(w=>d.text.includes(w)||d.text.includes(simplify(w)));
 let built=false, show, lookup;
 function build(){
  const slugs=new Set();
  const data=grafLexData.map(([name,url,region='',type='',milk='',taste='',maturity='',id,reference])=>{
    const areas=region.split(', ').filter(Boolean);
    for(const [area,places] of Object.entries(country))if(places.some(p=>areas.includes(p)))areas.push(area);
    const raw=[name,areas.join(', '),type,milk,taste,id!=null?'Käserei Graf Grub AR':''].join(' ');
    const extras=alias.filter(([re])=>re.test(raw)).map(x=>x[1]).join(' ');
    const key=norm(name);
    let slug=key.replaceAll(' ','-'),num=1;
    while(slugs.has(slug))slug=key.replaceAll(' ','-')+'-'+(++num);
    slugs.add(slug);
    const base=norm(raw+' '+extras+' '+[type,milk,taste,...areas].map(tx).join(' '));
    const text=base+' '+simplify(base)+' '+key.replaceAll(' ','')+' '+simplify(key).replaceAll(' ','');
    return {name,url:source(url),reference,region,areas,type,milk,taste,maturity,id,key,slug,text};
  }).sort((a,b)=>sort.compare(a.name,b.name));
  const options=values=>Array.from(new Set(values.filter(Boolean))).sort((a,b)=>sort.compare(tx(a),tx(b))).map(v=>`<option value="${e(v)}">${e(tx(v))}</option>`).join('');
  const select=(key,label,values)=>`<label class="lx-control"><select id="lx-${key}" aria-label="${label}"><option value="">${label}</option>${options(values)}</select>${svg('down')}</label>`;
  const count=data.length, atGraf=data.filter(d=>d.id!=null).length;
  const reset=L('Zurücksetzen','Reset','Réinitialiser','Azzera');
  const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const hint=L('Name, Region oder Geschmack','Name, region or flavour','Nom, région ou goût','Nome, regione o sapore');
  root.innerHTML=`<div class="lx-cover"><div class="inner lx-spread">
    <div class="lx-intro">
     <p class="lx-over"><span class="flag" aria-hidden="true"></span> ${L('Schweizer Käse','Swiss cheese','Fromage suisse','Formaggio svizzero')} &nbsp; / &nbsp; A – Z</p>
     <h1 id="lex-title">${title}</h1>
     <p>${count} ${L('Einträge zu Sorten, Varianten und Mischungen. Öffne einen Eintrag und entdecke den passenden Käse aus Grub.','entries covering varieties, versions and blends. Open an entry to discover a cheese from Grub.','fiches de fromages, variantes et mélanges. Ouvrez une fiche pour découvrir une suggestion de Grub.','schede di formaggi, varianti e miscele. Apri una scheda e scopri un formaggio di Grub.')}</p>
     ${catalog}
    </div>
    <div class="lx-photo"><img width="1000" height="400" src="bilder/auswahl.jpg" alt="${L('Käse aus Grub','Cheese from Grub','Fromages de Grub','Formaggi di Grub')}"></div>
  </div></div>
  <div class="inner lx-main">
   <a class="lx-back" href="#kaeselexikon">← ${L('Alle Einträge','All entries','Toutes les fiches','Tutte le schede')}</a>
   <div class="lx-tools" role="search" aria-label="${title}">
    <div class="lx-top"><label class="lx-find">${svg('search')}<input type="search" id="lx-query" placeholder="${hint}" aria-label="${hint}" maxlength="120" spellcheck="false" autocomplete="off" enterkeyhint="search"></label>
     <button id="lx-shop" aria-pressed="false"><span class="lx-check" aria-hidden="true">✓</span>${graf} <small>${atGraf}</small></button>
     <button id="lx-expand" aria-expanded="false" aria-controls="lx-filters"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/></svg>${L('Filter','Filters','Filtres','Filtri')} <span></span></button>
    </div>
    <div id="lx-filters" hidden>
      ${select('type',L('Alle Käsetypen','All cheese types','Tous les types','Tutti i tipi'),data.map(x=>x.type))}
      ${select('milk',L('Alle Milcharten','All milk types','Tous les laits','Tutti i latti'),data.map(x=>x.milk))}
      ${select('area',L('Alle Regionen','All regions','Toutes les régions','Tutte le regioni'),data.flatMap(x=>x.areas))}
    </div>
    <div class="lx-alpha" role="group" aria-label="${L('Anfangsbuchstabe','First letter','Initiale','Iniziale')}">
      ${letters.map(c=>`<button data-alpha="${c}" aria-pressed="false">${c}</button>`).join('')}
    </div>
   </div>
   <div class="lx-info"><strong role="status" aria-live="polite" id="lx-total"></strong><button id="lx-reset">${reset} ×</button></div>
   <div id="lx-list"></div>
   <div class="lx-tail"><button id="lx-next">${L('Mehr anzeigen','Show more','Afficher plus','Mostra altro')} ↓</button><button id="lx-up">${L('Zur Suche','Back to search','Rechercher','Torna alla ricerca')} ↑</button></div>
   <div class="lx-notes"><details><summary>${L('Woher kommen die Angaben?','About the data','À propos des données','Origine dei dati')}</summary>
    <p>${L('Grundlage sind der','Sources include the','Les sources incluent le','Le fonti includono il')} <a href="${finder}" target="_blank" rel="noopener noreferrer">Schweizer Käsefinder</a> ${L('und die verlinkten Käsereien und Verzeichnisse. Regionen beziehen sich auf das Produkt oder den Betrieb. Verschiedene Reifestufen und Rezepturen können eigene Einträge haben. Der Tipp aus Grub gewichtet Gewürze und Geschmack vor Käsestil und Reife. Ohne klare Geschmacksangabe zeigen wir einen Stiltipp oder eine Kostprobe. Die Liste ist offen für Ergänzungen. Nur «Bei Graf» verweist auf Käse aus dem Sortiment. Die aktuelle Verfügbarkeit erfährst du im Chääs-Lädeli.','and the linked dairies and directories. Regions refer to the product or dairy. Recipes and ages may have separate entries. Recommendations prioritise seasoning and flavour over style and age. If flavour data is missing, we suggest a similar style or a cheese to discover. This list is not exhaustive. Only “At Graf” identifies the shop range. Ask the shop about availability.','et les fromageries et répertoires cités. La région est celle du produit ou de la fromagerie. Les recettes et affinages peuvent avoir des fiches distinctes. Les suggestions privilégient les épices et les saveurs, puis le style et l’affinage. À défaut, une découverte est proposée. Liste non exhaustive. « Chez Graf » indique la gamme de la boutique. Disponibilité sur demande.','e i caseifici e repertori indicati. La regione si riferisce al prodotto o al caseificio. Ricette e stagionature possono avere schede distinte. I suggerimenti privilegiano spezie e sapore, poi stile e stagionatura. In mancanza di dati proponiamo un assaggio. Elenco non esaustivo. «Da Graf» indica la gamma del negozio. Disponibilità su richiesta.')}</p></details>${catalog}</div>
  </div>`;
  const search=el('#lx-query'), shop=el('#lx-shop'), expand=el('#lx-expand'), filters=el('#lx-filters');
  const controls=Array.from(filters.querySelectorAll('select')), abc=Array.from(root.querySelectorAll('[data-alpha]'));
  const list=el('#lx-list'), next=el('#lx-next'), clear=el('#lx-reset'), total=el('#lx-total');
  const tips=[
   [/t[eê]te de moine/i,L('Dreh mit der Girolle feine Rosetten und setz sie erst zum Schluss auf die Platte.','Shave fine rosettes with a girolle and add them to the board last.','Faites des rosettes à la girolle et disposez-les en dernier.','Crea rosette con la girolle e aggiungile al tagliere per ultime.')],
   [/sbrinz|hobelkäse|belper knolle/i,L('Hoble ein paar Späne über warme Kartoffeln und probiere vor dem Salzen.','Shave over warm potatoes and taste before salting.','Râpez quelques copeaux sur des pommes de terre chaudes avant de saler.','Taglia a scaglie sulle patate calde e assaggia prima di salare.')],
   [/gruy[eè]re|vacherin fribourgeois/i,L('Für ein Fondue moitié-moitié nimmst du Le Gruyère AOP und Vacherin Fribourgeois AOP zu gleichen Teilen.','For a moitié-moitié fondue combine equal parts Le Gruyère AOP and Vacherin Fribourgeois AOP.','Pour une fondue moitié-moitié, mêlez à parts égales Le Gruyère AOP et le Vacherin Fribourgeois AOP.','Per una fonduta moitié-moitié, usa parti uguali di Le Gruyère DOP e Vacherin Fribourgeois DOP.')],
   [/raclette/i,L('Serviere den geschmolzenen Käse mit Gschwellti, Silberzwiebeli und Cornichons.','Serve melted over boiled potatoes with pearl onions and gherkins.','Servez le fromage fondu avec des pommes de terre, des oignons et des cornichons.','Servi il formaggio fuso con patate, cipolline e cetriolini.')],
   [/emmentaler/i,L('Schneide dünne Scheiben und probiere sie mit einer reifen Birne und Baumnüssen.','Try thin slices with ripe pear and walnuts.','Goûtez de fines tranches avec une poire mûre et des noix.','Prova fette sottili con pera matura e noci.')],
   [/schabziger/i,L('Reibe wenig über heisse Hörnli. So kannst du die Würze Bissen für Bissen anpassen.','Grate a little over hot pasta, then adjust to taste.','Râpez-en un peu sur des pâtes chaudes et ajustez à votre goût.','Grattugiane un poco sulla pasta calda e regola a piacere.')],
   [/mutschli/i,L('Schneide den kleinen Laib in Schnitze und serviere dazu Radiesli und Ruchbrot.','Cut into wedges and serve with radishes and brown bread.','Coupez en pointes et servez avec des radis et du pain bis.','Taglia a spicchi e accompagna con ravanelli e pane semibianco.')]
  ];
  const byType={
   'Frischkäse':L('Probiere ihn auf getoastetem Brot mit frischem Schnittlauch.','Try it on toast with chives.','Essayez-le sur du pain grillé avec de la ciboulette.','Provalo sul pane tostato con erba cipollina.'),
   'Halbhartkäse':L('Probier ein Stück pur, dann mit einem Schnitz säuerlichen Apfel. Wie verändert sich der Geschmack?','Taste a piece on its own, then with a tart apple slice. What changes?','Goûtez-le seul, puis avec un morceau de pomme acidulée. Que remarquez-vous ?','Assaggialo da solo e poi con una fetta di mela acidula. Cosa cambia?'),
   'Hartkäse':L('Probier kleine Stücke mit gerösteten Baumnüssen und Ruchbrot.','Try small pieces with toasted walnuts and brown bread.','Goûtez de petits morceaux avec des noix grillées et du pain bis.','Prova piccoli pezzi con noci tostate e pane rustico.'),
   'Weichkäse':L('Auf einer Scheibe knusprigem Brot kommt die weiche Textur besonders gut zur Geltung.','Serve on crusty bread to bring out the soft texture.','Du pain croustillant souligne la texture tendre du fromage.','Il pane croccante mette in risalto la sua morbidezza.'),
   'Mischung':''
  };
  const badgeLabels={
   flavour:L('Geschmackstipp','Flavour match','Saveurs proches','Sapori simili'),
   style:L('Tipp nach Käsestil','Similar cheese style','Un style voisin','Stile simile'),
   other:L('Auch bei Graf probieren','Also try at Graf','À découvrir chez Graf','Da provare da Graf'),
   discovery:L('Aus Grub zum Probieren','A taste of Grub','À goûter à Grub','Un assaggio di Grub')
  };
  const buyText=tr('In den Warenkorb');
  const preview=L('Beispielpreis','Sample price','Prix indicatif','Prezzo indicativo');
  const detailsText=L('Produkt öffnen','View product','Voir le produit','Vedi prodotto');
  const shopUnit=p=>tr(p.options[0][0]);
  const showPrice=p=>`<span class="lx-price"><b>${e(price(p.options[0][1]))}</b> · ${e(shopUnit(p))}</span>`;
  function addButton(p){
    return `<button type="button" class="lx-buy" data-do="add" data-id="${p.id}" aria-label="${e(buyText+', '+p.name+', '+shopUnit(p))}">${svg('bag')}<span>${e(buyText)}</span></button>`;
  }
  function ownProduct(p){
   if(!p)return '';
   return `<div class="lx-original"><button class="lx-details" data-do="item" data-id="${p.id}">${detailsText} →</button>
    <div>${showPrice(p)} <small>${preview}</small></div>${addButton(p)}</div>`;
  }
  function grafPick(d){
   const rec=grafTastePair(d),p=product(rec.id);
   // No separate product shot exists for the plain Mutschli. Use the actual shop counter.
   const img=p.id===2?`<img class="lx-counter" width="154" height="154" src="${e(p.photo)}" alt="${e(L('Käsetheke in Grub','Cheese counter in Grub','Comptoir de Grub','Banco dei formaggi di Grub'))}" loading="lazy">`:photo(p);
   const milkNote=d.milk&&d.milk!=='Kuhmilch'?`<small class="lx-milk">${L('Die Milchart kann abweichen.','The type of milk may differ.','Le lait peut être différent.','Il tipo di latte può variare.')}</small>`:'';
   return `<aside class="lx-pick" data-graf-pick="${p.id}" aria-label="${e(badgeLabels[rec.basis]+' · '+p.name)}">
     <button type="button" class="lx-pic" data-do="item" data-id="${p.id}" aria-label="${e(detailsText+' · '+p.name)}">${img}</button>
     <div class="lx-story"><div class="lx-brandline">
        <img src="bilder/graf-marke.svg" width="268" height="150" loading="lazy" alt="Käserei Graf AG">
        <span>${badgeLabels[rec.basis]}</span>
      </div>
      <h3><button type="button" data-do="item" data-id="${p.id}">${e(p.name)} <span aria-hidden="true">→</span></button></h3>
      <p>${e(rec.reason)}</p>${milkNote}
     </div>
     <div class="lx-order">${showPrice(p)}
       ${addButton(p)}
       <small>${L('Beispielpreis · Abholung auf Anfrage','Sample price · Pickup on request','Prix indicatif · Retrait sur demande','Prezzo indicativo · Ritiro su richiesta')}</small>
     </div>
   </aside>`;
  }
  function row(d,opened=false){
   const {name,url,region,type,milk,taste,maturity,id,slug}=d;
   const p=id!=null?product(id):null;
   const info=[type,milk,region].filter(Boolean).map(tx);
   const fields=[
    [L('Region','Region','Région','Regione'),tx(region)],
    [L('Käsetyp','Cheese type','Type','Tipo'),tx(type)],
    [L('Milchart','Milk','Lait','Latte'),tx(milk)],
    [L('Geschmack','Flavour','Goût','Sapore'),tx(taste)],
    [L('Reifung','Ageing','Affinage','Stagionatura'),age(maturity)]
   ].filter(x=>x[1]).map(([k,v])=>`<div><dt>${k}</dt><dd>${e(v)}</dd></div>`).join('');
   const tip=p?tr(p.description):tips.find(([re])=>re.test(name))?.[1]||byType[type];
   const src=L('Quelle','Source','Source','Fonte'),host=new URL(url).hostname.replace(/^www\./,'');
   const label=L('Direktlink','Direct link','Lien direct','Link diretto');
   return `<details class="lx-row${p?' lx-own':''}" ${opened?'open':''}>
    <summary><span class="lx-name">${e(name)}${p?`<span class="lx-badge">${graf}</span>`:''}</span><span class="lx-meta">${e(info.join(' · '))}</span><span class="lx-plus" aria-hidden="true"></span></summary>
    <div class="lx-sheet">
    <div class="lx-facts"><dl>${fields}</dl>
    ${tip?`<p><b>${L('Genusstipp','Serving tip','À déguster','A tavola')}</b> · ${e(tip)}</p>`:''}
    ${ownProduct(p)}
    ${grafPick(d)}
    <div class="lx-links">${catalog}
      <a target="_blank" rel="noopener noreferrer" href="${e(url)}">${src} · ${e(host)} ↗</a>
      ${d.reference?`<a target="_blank" rel="noopener noreferrer" href="${e(d.reference)}">${src} · ${e(new URL(d.reference).hostname.replace(/^www\./,''))} ↗</a>`:''}
      ${opened?`<a href="#kaeselexikon">${L('Alle Einträge','All entries','Toutes les fiches','Tutte le schede')}</a>`:`<a href="#kaeselexikon/${slug}">${label}</a>`}
    </div></div></div></details>`;
  }
  let matches=[],letter='',onlyShop=false,limit=0,detail=null;
  const pageSize=20;
  function more(focus=false){
    const from=limit;
    limit=Math.min(matches.length,limit+pageSize);
    list.insertAdjacentHTML('beforeend',matches.slice(from,limit).map(d=>row(d,!!detail)).join(''));
    next.hidden=limit>=matches.length;
    if(focus)list.children[from]?.querySelector('summary').focus({preventScroll:true});
  }
  function draw(){
   root.classList.toggle("lx-single",!!detail);
   const [type,milk,area]=controls.map(x=>x.value);
   const txt=norm(search.value), words=txt.split(' ').filter(Boolean);
   const active=controls.filter(x=>x.value).length;
   expand.querySelector('span').textContent=active||'';
   expand.classList.toggle('has-choice',!!active);
   controls.forEach(c=>c.parentElement.classList.toggle('has-choice',!!c.value));
   shop.setAttribute('aria-pressed',String(onlyShop));
   const pool=data.filter(d=>(!onlyShop||d.id!=null)&&(!type||d.type===type)&&(!milk||d.milk===milk)&&(!area||d.areas.includes(area))&&fits(d,words));
   const initials=new Set(pool.map(d=>d.key[0].toUpperCase()));
   abc.forEach(b=>{
     const char=b.dataset.alpha;
     b.setAttribute('aria-pressed',String(char===letter));
     b.disabled=char!==letter&&!initials.has(char);
   });
   matches=detail?[detail]:letter?pool.filter(d=>d.key[0].toUpperCase()===letter):pool;
   if(txt&&!detail){
    const rank=d=>d.key===txt?0:d.key.startsWith(txt)?1:words.every(w=>d.key.includes(w)||simplify(d.key).includes(simplify(w)))?2:3;
    matches.sort((a,b)=>rank(a)-rank(b));
   }
   const size=matches.length;
   total.textContent=size+' '+(size===1?L('Eintrag','entry','fiche','scheda'):L('Einträge','entries','fiches','schede'))+(letter?' · '+letter:'');
   clear.hidden=!(detail||onlyShop||letter||active||search.value);
   list.innerHTML=size?'':`<div class="lx-none"><h2>${L('Kein Treffer','No matches','Aucun résultat','Nessun risultato')}</h2><p>${L('Versuch es mit einem kürzeren Namen oder entferne einen Filter.','Try a shorter name or remove a filter.','Essayez un nom plus court ou enlevez un filtre.','Prova un nome più breve o rimuovi un filtro.')}</p><button class="lx-product" id="lx-clear">${reset}</button>${catalog}</div>`;
   limit=0;
   more();
  }
  function leaveDetail(){
   if(detail||location.hash.startsWith('#kaeselexikon/suche/')||location.hash==='#kaeselexikon/graf'){
    detail=null;
    history.replaceState(history.state,'','#kaeselexikon');
   }
  }
  function resetAll(){
   onlyShop=false;letter='';search.value='';controls.forEach(c=>c.value='');detail=null;
  }
  function resetUI(){leaveDetail();resetAll();draw();search.focus({preventScroll:true})}
  clear.onclick=resetUI;
  list.addEventListener('click',ev=>{if(ev.target.closest('#lx-clear'))resetUI()});
  search.oninput=()=>{leaveDetail();letter='';draw()};
  search.onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();search.blur();total.scrollIntoView({block:'start'})}};
  shop.onclick=()=>{leaveDetail();onlyShop=!onlyShop;letter='';draw()};
  expand.onclick=()=>{filters.hidden=!filters.hidden;expand.setAttribute('aria-expanded',String(!filters.hidden))};
  controls.forEach(c=>c.onchange=()=>{leaveDetail();letter='';draw()});
  abc.forEach(b=>b.onclick=()=>{leaveDetail();letter=letter===b.dataset.alpha?'':b.dataset.alpha;draw()});
  next.onclick=()=>more(true);
  el('#lx-up').onclick=()=>{search.focus({preventScroll:true});el('.lx-tools').scrollIntoView({block:'start'})};
  lookup=term=>{
   const words=term.split(' '),number=data.filter(d=>fits(d,words)).length;
   if(!number)return '';
   return '<a class="shopResult" href="#kaeselexikon/suche/'+words.join('-')+'">'+title+' · '+number+' '+L('Treffer','matches','résultats','risultati')+'</a>';
  };
  show=slug=>{
    if(slug||detail)resetAll();
    if(slug==='graf')onlyShop=true;
    else if(slug?.startsWith('suche/'))search.value=slug.slice(6).replaceAll('-',' ');
    else if(slug)detail=data.find(x=>x.slug===slug)||null;
    draw();
  };
  built=true;
 }
 const open=slug=>{
   if(typeof grafLexData==='undefined')return;
   if(!built)build();
   show(slug);
 };
 open.result=value=>{
   const term=norm(value.slice(0,120));
   if(term.length<2||typeof grafLexData==='undefined')return '';
   if(!built)build();
   return lookup(term);
 };
 return open;
})();
