'use strict';
// Die Zuordnungen und Serviertipps sind eigene Varianten für das Sortiment in Grub.
const grafRecipes = [
  {
    ids: [2, 4, 5], source: 'Swissmilk',
    url: 'https://www.swissmilk.ch/de/rezepte-kochideen/rezepte/KB_KB1996_148/petersilien-gnocchi-an-mutschli-sauce/',
    title: L('Petersilien-Gnocchi an Mutschli-Sauce', 'Parsley gnocchi with Mutschli sauce', 'Gnocchis au persil et sauce au Mutschli', 'Gnocchi al prezzemolo con salsa al Mutschli'),
    tip: L('Lass das fein geriebene Mutschli im warmen Rahm schmelzen. Ein wenig Zitronenschale bringt die Petersilie zur Geltung.',
      'Melt finely grated Mutschli into warm cream. A little lemon zest brings out the parsley.',
      'Faites fondre le Mutschli finement râpé dans la crème chaude. Un peu de zeste de citron relève le persil.',
      'Fai sciogliere il Mutschli grattugiato finemente nella panna calda. Un po’ di scorza di limone esalta il prezzemolo.')
  },
  {
    ids: [6], source: 'Swissmilk',
    url: 'https://www.swissmilk.ch/de/rezepte-kochideen/rezepte/BK_VWSS2001_062/urner-aelpler-magronen/',
    title: L('Urner Älpler-Magronen', 'Alpine macaroni from Uri', 'Macaronis de l’armailli à l’uranaise', 'Maccheroni dell’alpigiano del Canton Uri'),
    tip: L('Hobel ein paar Späne vom Bergkäse, bevor du ihn raffelst. Leg sie zum Schluss auf die knusprigen Zwiebeln.',
      'Shave a few curls off the mountain cheese before grating it. Scatter them over the crispy onions just before serving.',
      'Prélevez quelques copeaux de fromage de montagne avant de le râper. Parsemez-en les oignons croustillants au dernier moment.',
      'Prima di grattugiare il formaggio di montagna, ricavane qualche scaglia da distribuire sulle cipolle croccanti.')
  },
  {
    ids: [7], source: 'FOOBY',
    url: 'https://fooby.ch/de/rezepte/17314/kaeseknoepfli',
    title: L('Käseknöpfli', 'Swiss cheese spätzle', 'Knöpfli au fromage', 'Knöpfli al formaggio'),
    tip: L('Schichte den kräftigen Appenzeller® zwischen die Knöpfli. Dazu passt ein grüner Salat mit säuerlichen Apfelschnitzen.',
      'Layer the dumplings with bold Appenzeller® and serve with a green salad and tart apple slices.',
      'Alternez les couches de knöpfli et d’Appenzeller® corsé. Servez avec une salade verte et des quartiers de pomme acidulée.',
      'Alterna strati di knöpfli e di Appenzeller® saporito. Accompagna con un’insalata verde e fettine di mela acidula.')
  },
  {
    ids: [3, 2, 6], source: 'Swissmilk',
    url: 'https://www.swissmilk.ch/de/rezepte-kochideen/rezepte/LM200305_33_C/salat-mit-kaesespiessen-und-kuemmel-vinaigrette/',
    title: L('Salat mit Käsespiessen und Kümmel-Vinaigrette', 'Salad with cheese skewers and caraway dressing', 'Salade aux brochettes de fromage et vinaigrette au carvi', 'Insalata con spiedini di formaggio e vinaigrette al carvi'),
    tip: L('Steck Käsewürfel und knackige Birnenstücke abwechselnd auf. Beim Kümmel-Mutschli reicht eine Prise Kümmel in der Sauce.',
      'Alternate cheese cubes with crisp pear on each skewer. With caraway Mutschli, a pinch of caraway in the dressing is plenty.',
      'Alternez dés de fromage et morceaux de poire croquante. Avec le Mutschli au carvi, une pincée de carvi suffit dans la sauce.',
      'Alterna cubetti di formaggio e pezzetti di pera croccante. Con il Mutschli al carvi basta un pizzico di carvi nella salsa.')
  },
  {
    ids: [7, 8], source: 'Swissmilk',
    url: 'https://www.swissmilk.ch/de/rezepte-kochideen/rezepte/LM200811_89/siedwurst-mit-chaeshoernli-und-apfelmus/',
    title: L('Siedwurst mit Chäshörnli und Apfelmus', 'Appenzell sausage with macaroni cheese and apple sauce', 'Saucisse d’Appenzell, cornettes au fromage et compote de pommes', 'Salsiccia dell’Appenzello con cornetti al formaggio e purea di mele'),
    tip: L('Rühre den Appenzeller® erst neben der Herdplatte unter die Hörnli. Serviere das Apfelmus kühl in einem kleinen Schälchen.',
      'Take the macaroni off the heat before stirring in the Appenzeller®. Serve chilled apple sauce in a bowl on the side.',
      'Incorporez l’Appenzeller® aux cornettes hors du feu. Servez la compote de pommes bien fraîche dans un petit bol à part.',
      'Togli i cornetti dal fuoco prima di unire l’Appenzeller®. Servi la purea di mele fresca in una ciotolina a parte.')
  },
  {
    ids: [4, 6], source: 'Swissmilk',
    url: 'https://www.swissmilk.ch/de/rezepte-kochideen/rezepte/LM200912_73/gemuese-kaese-roellchen/',
    title: L('Gemüse-Käse-Röllchen', 'Vegetable and cheese rolls', 'Roulés de légumes au fromage', 'Involtini di verdure e formaggio'),
    tip: L('Schneide den Käse in Stängeli, die etwas länger sind als das Gemüse. So sieht man an beiden Enden die Füllung.',
      'Cut the cheese into batons a little longer than the vegetables so the filling peeks out at both ends.',
      'Taillez le fromage en bâtonnets un peu plus longs que les légumes pour laisser dépasser la garniture des deux côtés.',
      'Taglia il formaggio a bastoncini poco più lunghi delle verdure, così il ripieno spunta da entrambe le estremità.')
  },
  {
    ids: [5, 1, 7, 8], source: 'Swissmilk',
    url: 'https://www.swissmilk.ch/de/rezepte-kochideen/rezepte/LM200801_35/kaeseschnitten/',
    title: L('Käseschnitten', 'Swiss cheese on toast', 'Croûtes au fromage', 'Crostoni al formaggio'),
    tip: L('Streich die Käsemasse bis an den Brotrand. Mit Knoblauch-Mutschli kannst du die frische Knoblauchzehe weglassen.',
      'Spread the cheese mixture right to the crust. If you use garlic Mutschli, you can skip the fresh garlic.',
      'Étalez la préparation au fromage jusqu’au bord du pain. Avec le Mutschli à l’ail, vous pouvez vous passer de l’ail frais.',
      'Spalma il composto di formaggio fino ai bordi del pane. Se usi il Mutschli all’aglio puoi omettere l’aglio fresco.')
  },
  {
    ids: [0, 2], source: 'Swissmilk',
    url: 'https://www.swissmilk.ch/de/rezepte-kochideen/rezepte/LM200904_74/rueebli-kaese-muffins/',
    title: L('Rüebli-Käse-Muffins', 'Carrot and cheese muffins', 'Muffins aux carottes et au fromage', 'Muffin alle carote e al formaggio'),
    tip: L('Fülle die noch warmen Muffins mit einer dünnen Käsescheibe und ein paar Blättchen Kresse. Die feine Schärfe passt zu den süssen Rüebli.',
      'Tuck a thin slice of cheese and a few sprigs of cress into each warm muffin. The peppery cress balances the sweet carrots.',
      'Glissez une fine tranche de fromage et un peu de cresson dans les muffins encore chauds. Le piquant du cresson équilibre la douceur des carottes.',
      'Farcisci i muffin ancora caldi con una fettina di formaggio e qualche foglia di crescione. La nota piccante bilancia la dolcezza delle carote.')
  },
  {
    ids: [7, 3], source: 'FOOBY',
    url: 'https://fooby.ch/de/rezepte/6753/zwiebel-kraut-waehe',
    title: L('Zwiebel-Kraut-Wähe', 'Onion and Swiss chard tart', 'Tarte aux oignons et aux côtes de bettes', 'Torta salata con cipolle e coste'),
    tip: L('Verteile kleine Käsewürfel zwischen den Zwiebeln und dem Krautstiel. Mit Kümmel-Mutschli kannst du die Kümmelmenge halbieren.',
      'Nestle small cubes of cheese among the onions and chard. If you use caraway Mutschli, halve the caraway seeds.',
      'Répartissez des petits dés de fromage entre les oignons et les côtes de bettes. Avec le Mutschli au carvi, réduisez de moitié les graines de carvi.',
      'Distribuisci il formaggio a dadini tra le cipolle e le coste. Con il Mutschli al carvi puoi dimezzare la quantità di semi di carvi.')
  },
  {
    ids: [4, 5, 8], source: 'Swissmilk',
    url: 'https://www.swissmilk.ch/de/rezepte-kochideen/rezepte/LM201007_73/orecchiette-salat/',
    title: L('Orecchiette-Salat', 'Orecchiette pasta salad', 'Salade d’orecchiette', 'Insalata di orecchiette'),
    tip: L('Schneide den Käse so klein, dass die Würfel in die Orecchiette passen. Mische sie erst unter, wenn die Teigwaren abgekühlt sind.',
      'Dice the cheese small enough to nestle inside the orecchiette. Fold it in once the pasta has cooled.',
      'Coupez le fromage en dés assez petits pour se loger dans le creux des orecchiette. Ajoutez-les quand les pâtes ont refroidi.',
      'Taglia il formaggio a dadini così piccoli da entrare nella conca delle orecchiette. Aggiungili quando la pasta si è raffreddata.')
  },
  {
    ids: [1, 6, 0], source: 'Swissmilk',
    url: 'https://www.swissmilk.ch/de/rezepte-kochideen/rezepte/LM200412_48/kaeseplaettchen-mit-apfel-schalotten/',
    title: L('Käseplättchen mit Apfel-Schalotten', 'Cheeseboard with apples and shallots', 'Plateau de fromages aux pommes et aux échalotes', 'Tagliere di formaggi con mele e scalogni'),
    tip: L('Lege schmale Käseschnitze fächerförmig ums Schälchen mit den Apfel-Schalotten. Dazu passen geröstete Baumnüsse.',
      'Fan thin wedges of cheese around a bowl of apples and shallots. Finish with toasted walnuts.',
      'Disposez de fines pointes de fromage en éventail autour du bol de pommes et d’échalotes. Ajoutez quelques noix grillées.',
      'Disponi sottili spicchi di formaggio a ventaglio attorno alla ciotola con mele e scalogni. Completa con qualche noce tostata.')
  },
  {
    ids: [8, 7], source: 'FOOBY',
    url: 'https://fooby.ch/de/rezepte/12946/kaesebrot-aus-der-pfanne',
    title: L('Käsebrot aus der Pfanne', 'Skillet pull-apart cheese bread', 'Pain au fromage cuit à la poêle', 'Pane al formaggio in padella'),
    tip: L('Streu den geraffelten Appenzeller® bis an die Ränder der Teigstücke. Dort wird der Käse beim Backen besonders knusprig.',
      'Sprinkle grated Appenzeller® right to the edges of each piece of dough. That’s where the cheese crisps up as it bakes.',
      'Parsemez chaque morceau de pâte d’Appenzeller® râpé jusqu’aux bords. C’est là que le fromage devient le plus croustillant à la cuisson.',
      'Distribuisci l’Appenzeller® grattugiato fino ai bordi di ogni pezzo di impasto. È lì che il formaggio diventa più croccante in forno.')
  },
  {
    ids: [8,7], source: 'Appenzellerland Tourismus',
    url: 'https://www.appenzell.ch/de/produkte/appenzeller-spezialitaeten/rezepte/hauptgerichte/appenzeller-chaeaes-mageroone.html',
    title: L('Chääsmageroone mit Siedwurst','Appenzell macaroni with Siedwurst','Macaronis d’Appenzell et Siedwurst','Maccheroni appenzellesi con Siedwurst'),
    tip: L('Den Käse unter die heissen Hörnli und Kartoffelwürfel ziehen. Die in Butter gerösteten Zwiebelringe kommen erst am Tisch darüber. Dazu lauwarmes Apfelmus.',
       'Fold the cheese into the hot macaroni and potatoes. Scatter butter-fried onions on top at the table and serve with warm apple sauce.',
       'Mélangez le fromage aux pâtes et aux dés de pommes de terre bien chauds. Ajoutez les oignons dorés au beurre à table. Servez avec de la compote de pommes tiède.',
       'Mescola il formaggio con i maccheroni e le patate a dadini ancora caldi. In tavola aggiungi le cipolle dorate nel burro. Accompagna con composta di mele tiepida.')
  },
  {
    ids: [7,8], source: 'Appenzellerland Tourismus',
    url: 'https://www.appenzell.ch/de/produkte/appenzeller-spezialitaeten/rezepte/vorspeisen-und-suppen/appenzeller-kaesefladen.html',
    title: L('Appenzeller Chäsflade','Appenzell cheese tart','Tarte au fromage d’Appenzell','Torta al formaggio appenzellese'),
    tip: L('Eine Prise Muskat in den Rahmguss, fein gehackte Zwiebeln und reichlich geraffelter Käse. Den Flade kurz ruhen lassen und noch warm mit grünem Salat servieren.',
       'Add a pinch of nutmeg, finely chopped onion and plenty of grated cheese to the cream filling. Let the tart rest briefly and serve warm with a green salad.',
       'Une pincée de muscade, de l’oignon finement haché et beaucoup de fromage râpé dans la crème. Laissez reposer un instant et servez tiède avec une salade verte.',
       'Un pizzico di noce moscata nella panna, cipolla tritata fine e tanto formaggio grattugiato. Lascia riposare un attimo e servi la torta tiepida con insalata verde.')
  },
  {
    ids: [7,8], source: 'Appenzellerland Tourismus',
    url: 'https://www.appenzell.ch/de/produkte/appenzeller-spezialitaeten/rezepte/vorspeisen-und-suppen/gratinierte-appenzeller-zwiebelsuppe.html',
    title: L('Überbackene Appenzeller Zwiebelsuppe','Appenzell onion soup with cheese toast','Soupe à l’oignon gratinée à l’appenzelloise','Zuppa di cipolle gratinata all’appenzellese'),
    tip: L('Den Zwiebeln Zeit zum Bräunen geben. Ein Stück Brot mit Appenzeller® überbacken und erst vor dem ersten Löffel auf die Suppe legen. So bleibt der Rand knusprig.',
       'Let the onions turn golden slowly. Melt Appenzeller® on a slice of toast and float it on the soup just before serving to keep the edges crisp.',
       'Laissez dorer les oignons tout doucement. Faites gratiner une tranche de pain à l’Appenzeller® et posez-la sur la soupe au dernier moment pour garder les bords croustillants.',
       'Fai dorare piano le cipolle. Gratina il pane con Appenzeller® e adagialo sulla zuppa all’ultimo momento per tenere i bordi croccanti.')
  },
  {
    ids: [8,7], source: 'Migusto',
    url: 'https://migusto.migros.ch/de/rezepte/kaesespaetzle/19528721',
    title: L('Chässpätzli mit Röstzwiebeln','Cheese spaetzle with crisp onions','Spätzli au fromage et aux oignons dorés','Spätzli al formaggio e cipolle dorate'),
    tip: L('Wenn der Käse Fäden zieht, kommen die Zwiebelringe und das in Butter geröstete Paniermehl darüber. Am besten direkt aus der Pfanne schöpfen.',
       'When the cheese starts to stretch, add the onions and buttery toasted breadcrumbs. Serve straight from the pan.',
       'Dès que le fromage commence à filer, ajoutez les oignons et la chapelure dorée au beurre. Servez directement dans la poêle.',
       'Appena il formaggio fila, cospargi con anelli di cipolla e pangrattato dorato nel burro. Servi direttamente dalla padella.')
  },
  {ids:[6, 7],source:'Swissmilk',
   url:'https://www.swissmilk.ch/de/rezepte-kochideen/rezepte/LM200905_89/berner-roesti/',
   title:L("Bärner Rösti mit Speck","Bernese bacon rösti","Rösti bernois aux lardons","Rösti bernese con pancetta"),
   tip:L("Für die goldene Kruste die Rösti nach dem Andrücken in Ruhe lassen. Wer mag, legt zum Schluss ein paar Späne Bergkäse auf die heissen Kartoffeln.","Leave the potatoes undisturbed for a golden crust. Try a few shavings of mountain cheese on top just before serving.","Laissez dorer les pommes de terre sans y toucher. À table, ajoutez si vous le souhaitez des copeaux de fromage de montagne.","Lascia dorare le patate senza toccarle. Se ti piace, aggiungi qualche scaglia di formaggio di montagna prima di servire.")},
  {ids:[6],source:'Swissmilk',
   url:'https://www.swissmilk.ch/de/rezepte-kochideen/rezepte/SM2020_KAES_02/berner-kaeseschnitte/',
   title:L("Bärner Chässchnitte","Bernese cheese toast","Croûte au fromage bernoise","Crostoni bernesi al formaggio"),
   tip:L("Ruchbrot von gestern, ein Schuss Süssmost und obenauf Emmentaler, Bergkäse und geraffelter Apfel. Am besten schmeckt der Käse, der am Rand aufs Blech gelaufen ist.","Yesterday’s bread, a splash of apple juice, Emmentaler, mountain cheese and grated apple. Save the crisp bits of cheese from the baking tray.","Du pain bis de la veille, un trait de jus de pomme, de l’Emmentaler, du fromage de montagne et de la pomme râpée. Récupérez les bords dorés sur la plaque.","Pane bigio del giorno prima, un goccio di succo di mela, Emmentaler, formaggio di montagna e mela grattugiata. Recupera le crosticine dorate sulla teglia.")},
  {ids:[0, 1],source:'Betty Bossi',
   url:'https://www.bettybossi.ch/de/rezepte/rezept/berner-zwiebelkuchen-10003607/',
   title:L("Bärner Zibelechueche","Bernese onion tart","Gâteau aux oignons bernois","Torta di cipolle bernese"),
   tip:L("Wie am Zibelemärit. Die Zwiebeln in Butter schön weich dünsten. Zum lauwarmen Chueche ein paar Schnitze Gruber Mild separat aufstellen.","Soften the onions gently in butter, just as at Bern’s onion market. Serve the warm tart with a few slices of Gruber Mild on the side.","Comme au marché aux oignons de Berne, étuvez les oignons au beurre. Servez la tarte tiède avec quelques tranches de Gruber Mild à part.","Come al mercato delle cipolle di Berna, fai appassire le cipolle nel burro. Servi la torta tiepida con qualche fetta di Gruber Mild a parte.")},
  {ids:[6],source:'Emmentaler AOP',
   url:'https://www.emmentaler.ch/de/rezept/emmentaler-kaesesuppe',
   title:L("Emmentaler Chässuppe","Emmental cheese soup","Soupe au fromage de l’Emmental","Zuppa al formaggio dell’Emmental"),
   tip:L("Der Emmentaler schmilzt in der heissen Suppe. Die gerösteten Brotwürfeli erst am Tisch hineingeben. Fürs Apéro vorher passt ein Stück Bergkäse.","Melt Emmentaler into the hot soup. Add the crunchy croutons at the table. Try a bite of mountain cheese as an appetiser.","Faites fondre l’Emmentaler dans la soupe chaude et ajoutez les croûtons à table. Servez un morceau de fromage de montagne à l’apéritif.","Fai sciogliere l’Emmentaler nella zuppa calda e aggiungi i crostini solo a tavola. Per l’aperitivo prova un pezzo di formaggio di montagna.")},
  {ids:[0, 2, 1],source:'Swissmilk',
   url:'https://www.swissmilk.ch/de/rezepte-kochideen/rezepte/KB_BZ2000_176/butterzopf/',
   title:L("Bärner Ankezüpfe","Bernese butter braid","Tresse bernoise au beurre","Treccia al burro bernese"),
   tip:L("Am Sonntag zum Zmorge eine dicke Scheibe abschneiden. Erst Butter darauf, dann ein dünnes Stück Gruber Mild. Wer bekommt den Züpfechnäus?","Cut a thick slice for Sunday breakfast. Spread with butter, then top with thinly sliced Gruber Mild. Who gets the crusty end?","Au petit-déjeuner du dimanche, beurrez une belle tranche de tresse et garnissez-la de Gruber Mild coupé fin. Qui aura le quignon ?","Per la colazione della domenica, imburra una fetta spessa e aggiungi una fettina sottile di Gruber Mild. A chi va la crosta?")}
];

grafRecipes.forEach((dish,i)=>dish.file='bilder/rezept-'+String(i+1).padStart(2,'0')+([15,18].includes(i)?'.webp':'.jpg'));
function grafPhoto(file){return typeof localAsset==='function'?localAsset(file):file}
function recipesForCheese(id) {
  return id === null ? grafRecipes : grafRecipes.filter(r => r.ids.includes(Number(id)));
}

function recipeLink(id) {
  if (id == null || id === '') return '';
  const count = recipesForCheese(id).length;
  if (!count) return '';
  const text = count === 1
    ? L('1 passende Rezeptidee', '1 recipe idea', '1 idée de recette', '1 ricetta da provare')
    : count + L(' passende Rezeptideen', ' recipe ideas', ' idées de recettes', ' ricette da provare');
  return `<a class="under" href="#rezepte-${Number(id)}">${text}</a>`;
}

// Kurze Küchenfassungen zum direkten Nachkochen. Quellen bei jeder Karte.
const rezeptBuch={
  13:['1 Blech · Ø 28 cm',
    '1 runder Kuchenteig|1 kleine Zwiebel|3 dl Rahm und 1 dl Milch|1 Ei und 50 g Mehl|Muskat und Pfeffer',
    'Den Backofen auf 200 °C Ober- und Unterhitze stellen. Den Teig mit dem Backpapier ins Blech legen und mit der Gabel einstechen.',
    'Gruber Vollmilchkäse und Appenzeller® zusammen raffeln. Die Zwiebel fein hacken. Erst das Mehl mit der Milch glatt rühren, dann Ei und Rahm beigeben. Käse und Zwiebel untermischen und würzen.',
    'Den Guss auf den Teig geben. Auf der unteren Schiene rund 35–40 Minuten backen, bis die Mitte fest und die Oberfläche goldbraun ist. Fünf Minuten warten, dann anschneiden.'],
  12:['4 Personen',
    '250 g grosse Hörnli|500 g Kartoffeln|1 grosse Zwiebel und 50 g Butter|4 Appenzeller Siedwürste|Apfelmus und Salz',
    'Die Siedwürste nach Angabe der Metzgerei im heissen Wasser gar ziehen lassen. Das Wasser soll dabei nicht sprudeln.',
    'Die Kartoffeln schälen und klein würfeln. Kartoffeln und Hörnli in separaten Pfannen in Salzwasser kochen. In der Zwischenzeit die Zwiebel in Ringe schneiden und in der Butter rösten.',
    'Gruber Mild und Appenzeller® grob raffeln. Die heissen Kartoffeln und Hörnli abgiessen und beides sofort mit dem Käse mischen. Zwiebelringe darübergeben und mit Siedwurst und lauwarmem Apfelmus auftischen.'],
  14:['2 Personen',
    '200 g Zwiebeln|1 TL Rapsöl und ½ EL Ruchmehl|8 dl Gemüsebouillon|Je 2 Nelken und Wacholderbeeren|2 Scheiben Vollkornbrot|Muskat, Pfeffer und Salz',
    'Die Zwiebeln in dünne Streifen schneiden und im Öl langsam bräunen. Mit Mehl bestäuben, kurz weiterrühren und nach und nach die Bouillon zugiessen.',
    'Die Gewürze zugeben und alles rund 20 Minuten leise köcheln. Nelken und Wacholder wieder herausfischen, dann abschmecken.',
    'Das Knoblauch-Mutschli dünn aufschneiden. Die Brote vorrösten, mit den Scheiben belegen und unter dem Backofengrill überbacken. Die Suppe anrichten und die knusprigen Brote obendrauf legen.'],
  15:['4 Personen',
    'Je 200 g Chnöpflimehl und Weissmehl|½ TL Salz|Je 1 dl Milch und Wasser|4 Eier|2 Zwiebeln|Je 2 EL Butter und Paniermehl|Ein paar Zweige Peterli',
    'Mehl und Salz in eine Schüssel geben. Eier, Milch und Wasser verrühren und unter das Mehl schlagen, bis der Teig Blasen wirft. 20 Minuten stehen lassen.',
    'Die Zwiebelringe langsam in Butter goldbraun braten. Herausnehmen und in der Pfanne das Paniermehl rösten. Das Kräuter-Mutschli klein würfeln und den Appenzeller® raffeln.',
    'Den Teig portionenweise durchs Spätzlisieb ins leicht kochende Salzwasser streichen. Schwimmen die Spätzli oben, mit der Schaumkelle herausheben. In einer vorgewärmten Schüssel abwechselnd heisse Spätzli, Kräuter-Mutschli und Appenzeller® einschichten. Zwei Minuten zugedeckt schmelzen lassen. Zwiebeln, Brösmeli und Peterli darauf verteilen.'],
  4:['4 Personen',
    '4 Appenzeller Siedwürste|300 g Hörnli|1 Zwiebel und 2 EL Butter|1,8 dl Halbrahm|2 EL gehackter Peterli|Salz, Pfeffer und Muskat|4 Portionen Apfelmus',
    'Die Würste nach Angabe der Metzgerei im heissen Wasser gar ziehen lassen. Gleichzeitig die Hörnli in Salzwasser bissfest kochen.',
    'Zwiebelstreifen in Butter weich dünsten. Peterli und Halbrahm zugeben. Kurz aufwallen lassen und die Pfanne von der Platte ziehen.',
    'Den Gruber Mild und den Appenzeller® fein raffeln und in den warmen Rahm rühren. Die abgetropften Hörnli in der Sauce schwenken. Mit Muskat, Salz und Pfeffer würzen. Siedwürste dazulegen und das Apfelmus separat servieren.'],
  16:['4 Personen',
    '1 kg festkochende Gschwellti vom Vortag|100 g Speckwürfeli|3 EL Bratbutter|Salz nach Geschmack',
    'Die kalten Gschwellti schälen und an der Röstiraffel grob raffeln. Vorsichtig mit dem Speck mischen und je nach Salzgehalt des Specks nachwürzen.',
    'In einer weiten Pfanne die Bratbutter erhitzen. Die Kartoffeln darin 5 Minuten anbraten. Die Hälfte herausheben. Den Bergkäse grob raffeln und auf der unteren Schicht verteilen. Rundum zwei Fingerbreit frei lassen. Mit den restlichen Kartoffeln bedecken und leicht andrücken.',
    'Rund 10 Minuten bei mittlerer Hitze in Ruhe braten. Mit einem grossen Teller wenden und die zweite Seite in 12–15 Minuten fertig bräunen. Noch heiss aufschneiden, solange der Bergkäse in der Mitte Fäden zieht.'],
  17:['4 Personen',
    '4 dicke Scheiben Ruchbrot vom Vortag|1 dl Süssmost|Je 1 Apfel, Zwiebel und Ei|1 dl Rahm und 1 TL Maisstärke|Pfeffer und Muskat',
    'Den Backofen auf 200 °C Ober- und Unterhitze vorheizen. Die Brotscheiben auf ein Blech legen und für 5 Minuten in den Ofen schieben.',
    'Gruber Mutschli und Bergkäse grob raffeln. Den Apfel samt Schale dazuraffeln. Die fein gewürfelte Zwiebel, das Ei, Rahm und Stärke dazugeben, alles verrühren und würzen.',
    'Das Brot mit Süssmost beträufeln und die Masse bis an die Ränder streichen. In der oberen Ofenhälfte 10–15 Minuten backen, bis der Käse goldige Blasen wirft.'],
  18:['1 Blech · Ø 28 cm',
    '1 runder Kuchenteig|700 g Zwiebeln|40 g Butter und ein paar Butterflöckli|4 Eier und 2 dl Vollrahm|Salz und Pfeffer',
    'Die Zwiebeln fein hacken. In Butter etwa 10 Minuten sanft dünsten, bis sie weich sind. Auf einem Teller etwas abkühlen lassen.',
    'Den Ofen auf 220 °C Ober- und Unterhitze vorheizen. Den Teig ins Blech legen und mehrmals einstechen. Rahm und Eier verquirlen. Das Kümmel-Mutschli in kleine Würfel schneiden. Unter die abgekühlten Zwiebeln heben und mit dem Guss vermengen. Sparsam salzen und pfeffern.',
    'Die Füllung auf dem Teig verstreichen. Butterflöckli daraufsetzen und auf der untersten Schiene rund 40 Minuten backen. Den Zibelechueche lauwarm anschneiden.'],
  19:['4 Personen',
    '140 g Emmentaler AOP|Je 3 EL Butter und Mehl|2 dl Apfelwein oder Weisswein|7 dl Bouillon und 1 dl Rahm|100 g Ruchbrot|50 g Rohschinken|1 Bund Peterli, Salz und Pfeffer',
    'In der Suppenpfanne 2 EL Butter schmelzen und das Mehl darin anschwitzen. Wein und Bouillon mit dem Schwingbesen einrühren. Aufkochen, den Rahm dazugeben und bei kleiner Hitze 15 Minuten ziehen lassen.',
    'Den Rohschinken in Stücke zupfen und knusprig braten. Herausnehmen. Das Brot würfeln und mit der übrigen Butter in derselben Pfanne rösten.',
    'Die Suppe von der Hitze nehmen. Den Emmentaler und den Gruber Vollmilchkäse fein raffeln und portionsweise einrühren. Abschmecken und nicht mehr kochen lassen. Zum Schluss Schinken, Brotwürfeli und gehackten Peterli auf die Teller verteilen.'],
  20:['1 Züpfe · 4 Chässchnitten',
    '1 kg Zopfmehl|1 EL Salz|150 g weiche Butter|42 g frische Hefe|5,5 dl lauwarme Milch|1 Ei zum Bestreichen',
    'Hefe in der Milch auflösen. Mehl, Salz und Butter dazugeben und gründlich kneten, bis der Teig glatt und elastisch ist. Zugedeckt aufs Doppelte aufgehen lassen.',
    'Zwei gleich lange Stränge rollen, übers Kreuz legen und flechten. Auf Backpapier legen und nochmals 10 Minuten gehen lassen. Danach für eine Viertelstunde kühl stellen.',
    'Den Ofen auf 200 °C Ober- und Unterhitze vorheizen. Die Züpfe mit verquirltem Ei bepinseln und in der unteren Hälfte 50–60 Minuten backen. Auf einem Gitter auskühlen lassen. Vier Scheiben abschneiden, mit dünnen Scheiben Gruber Mild belegen und unter dem Backofengrill kurz überbacken. Die übrige Züpfe fürs Zmorge aufheben.']
};
const rezeptRegionen={appenzell:[13,12,15,14,4],bern:[16,17,18,19,20]};
// Die Grammangaben beziehen sich auf das Gericht. Im Shop gelten die Packungsgrössen.
const gruberKueche={
 "13": {
  "kaese": [
   [
    1,
    150
   ],
   [
    7,
    100
   ]
  ],
  "tipp": "Gruber Vollmilchkäse macht den Guss sämig, Appenzeller® gibt ihm Würze. Den warmen Flade in grosse Schnitze schneiden und grünen Salat dazu reichen."
 },
 "12": {
  "kaese": [
   [
    0,
    200
   ],
   [
    7,
    80
   ]
  ],
  "tipp": "Den Gruber Mild zwischen die heissen Hörnli geben. Obendrauf kommen würziger Appenzeller® und Zwiebelringe, frisch aus der Butter. Dazu lauwarmes Apfelmus."
 },
 "14": {
  "kaese": [
   [
    5,
    50
   ]
  ],
  "tipp": "Das Gruber Knoblauch-Mutschli auf zwei Brotscheiben goldgelb überbacken. Erst kurz vor dem ersten Löffel auf die Suppe legen, damit der Rand knusprig bleibt."
 },
 "15": {
  "kaese": [
   [
    4,
    120
   ],
   [
    8,
    80
   ]
  ],
  "tipp": "Zwischen den Spätzli schmilzt das Gruber Kräuter-Mutschli. Röstzwiebeln und gebutterte Brösmeli erst am Tisch darüberstreuen."
 },
 "4": {
  "kaese": [
   [
    7,
    100
   ],
   [
    0,
    50
   ]
  ],
  "tipp": "Gruber Mild und Appenzeller® im warmen Rahm schmelzen lassen. Die Siedwurst erst am Tisch anschneiden und das Apfelmus im Schälchen dazustellen."
 },
 "16": {
  "kaese": [
   [
    6,
    160
   ]
  ],
  "tipp": "Die Rösti knuspert von beiden Seiten. Beim Anschneiden kommt der geschmolzene Bergkäse aus Grub zum Vorschein. Die Pfanne am besten mitten auf den Tisch stellen."
 },
 "17": {
  "kaese": [
   [
    2,
    200
   ],
   [
    6,
    100
   ]
  ],
  "tipp": "Ruchbrot von gestern, ein Schuss Süssmost und darauf Gruber Mutschli, Bergkäse und Apfel. Wer darf den knusprigen Käse vom Blech stibitzen?"
 },
 "18": {
  "kaese": [
   [
    3,
    120
   ]
  ],
  "tipp": "Die Zwiebeln werden in der Butter ganz süss. Kleine Würfel Gruber Kümmel-Mutschli geben dem Guss die Würze. Den Chueche noch lauwarm aufschneiden."
 },
 "19": {
  "kaese": [
   [
    1,
    60
   ]
  ],
  "tipp": "Emmentaler und Gruber Vollmilchkäse schmelzen in der heissen Suppe. Die gerösteten Brotwürfeli erst am Tisch hineingeben."
 },
 "20": {
  "kaese": [
   [
    0,
    160
   ]
  ],
  "tipp": "Vier Scheiben Ankezüpfe mit Gruber Mild überbacken. Dazu passt ein säuerlicher Apfelschnitz mit einem Tropfen Apfelbalsamico von Biottos Lädeli."
 }
};
if(!ix)for(const [n,version] of Object.entries(gruberKueche)){
  const r=grafRecipes[n];
  r.ids=version.kaese.map(([id])=>id);
  r.tip=version.tipp;
}
function kochKauf(id,g){
 const p=product(id);
 return `<button type="button" class="kochKauf" data-do="item" data-id="${id}">${photo(p)}<span><small>${g} g</small>${tr(p.name)}</span><span class="chevronKoch" aria-hidden="true">${svg('down')}</span></button>`;
}
function gruberDosis(n,id){
 const g=gruberKueche[n]?.kaese.find(a=>a[0]===id)?.[1];
 return g&&!ix?g+' g':'';
}
const gebiete={
 alle:L('Alle','All','Tout','Tutte'),
 appenzell:L('Appenzellerland','Appenzell','Appenzell','Appenzello'),
 bern:L('Kanton Bern','Canton of Bern','Canton de Berne','Canton Berna')
};
const kantonVon=n=>rezeptRegionen.bern.includes(n)?'bern':rezeptRegionen.appenzell.includes(n)?'appenzell':'';
function rezeptZiel(n) {
  return rezeptBuch[n] && !ix ? `href="${grafRecipes[n].url}" data-kueche="${n}" aria-haspopup="dialog"` :
   `href="${grafRecipes[n].url}" target="_blank" rel="noopener noreferrer" hreflang="de"`;
}
function landWahl(region,allRegions=true){
 return `<div class="landWahl" role="group" aria-label="${L('Region','Region','Région','Regione')}">${Object.keys(gebiete).filter(k=>allRegions||k!=='alle').map(k=>`<button type="button" data-land="${k}" aria-pressed="${region===k}">${gebiete[k]}</button>`).join('')}</div>`;
}
function rezeptAnzeigen(n) {
 const r=grafRecipes[n],[qty,zutaten,...schritte]=rezeptBuch[n],p=product(r.ids[0]);
 present('kochen',r.title,`<div class="kochbuch">
   <img class="kochBild" src="${grafPhoto(r.file)}" alt="">
   <p class="eyebrow">Gruber Variante · ${qty}</p>
   <h3>Käse aus Grub</h3>
   <div class="kochKaese">${gruberKueche[n].kaese.map(([id,g])=>kochKauf(id,g)).join('')}</div>
   <h3>Weitere Zutaten</h3>
   <ul>${zutaten.split('|').map(z=>`<li>${z}</li>`).join('')}</ul>
   <h3>So geht’s</h3>
   <ol>${schritte.map(z=>`<li>${z}</li>`).join('')}</ol>
   <h3>En Guete!</h3>
   <p>${r.tip}</p>
   <a class="under kochQuelle" href="${r.url}" target="_blank" rel="noopener noreferrer">Originalrezept und Foto von ${r.source} ↗</a>
  </div>`,`${kochBestellung(n)}`);
 panel.classList.add('kochFenster');panel.dataset.herd=n;
}
document.addEventListener('click',event=>{
 const a=event.target.closest('a[data-kueche]');
 if(!a||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0)return;
 event.preventDefault();
 rezeptAnzeigen(Number(a.dataset.kueche));
});


function renderRecipes(id = null,region='alle') {
  const section = q('#rezepte');
  const cheeses = products.filter(p => p.id < 9).sort((a,b) => a.id - b.id);
  let selected = id != null && id !== '' && cheeses.some(p => p.id === Number(id)) ? Number(id) : null;
  section.hidden = false;
  section.setAttribute('aria-labelledby', 'recipe-title');
  section.innerHTML = `
    <a class="backHome" href="#start">${L('Startseite','Home','Accueil','Home')}</a>
    <div class="recipe-header">
      <div>
        <div class="regionMark">${alpLink()}</div>\n        <h1 id="recipe-title">${L('Mit Käse aus Grub','Cooking with cheese','Cuisiner le fromage','In cucina con il formaggio')}</h1>
        ${ix?'<p>'+L('','Recipes in German','Recettes en allemand','Ricette in tedesco')+'</p>':''}
      </div>
      <label class="recipe-filter">
        <span>${L('Käsesorte','Cheese','Fromage','Formaggio')}</span>
        <span class="recipe-choice">
          <select id="recipe-cheese">
            <option value="">${L('Alle Käsesorten','All cheeses','Tous les fromages','Tutti i formaggi')}</option>
            ${cheeses.map(p=>`<option value="${p.id}"${selected===p.id?' selected':''}>${tr(p.name)}</option>`).join('')}
          </select>${svg('down')}
        </span>
      </label>
    </div>
    ${landWahl(region)}
    <p class="recipe-count" role="status" aria-atomic="true"></p>
    <ol class="recipe-list" role="list"></ol>`;

  function showRecipes(filter) {
    const set=rezeptRegionen[region];
    const rows = recipesForCheese(filter).filter(r=>!set||set.includes(grafRecipes.indexOf(r)));
    all('[data-land]',section).forEach(b=>b.setAttribute('aria-pressed',String(region===b.dataset.land)));
    q('.regionMark',section).hidden=region==='bern'||(filter!=null&&![7,8].includes(filter));
    q('#recipe-title',section).textContent=region==='alle'?L('Mit Käse aus Grub','Cooking with cheese','Cuisiner le fromage','In cucina con il formaggio'):region==='bern'?L('Aus der Berner Küche','From Bern’s kitchen','La cuisine bernoise','La cucina bernese'):L('Aus dem Appenzellerland','From Appenzell','Au pays d’Appenzell','Dall’Appenzello');
    q('#recipe-cheese',section).value=filter===null?'':String(filter);
    for(const opt of all('#recipe-cheese option',section))opt.disabled=!!(set && opt.value && !set.some(n=>grafRecipes[n].ids.includes(Number(opt.value))));

    q('.recipe-count', section).textContent = rows.length === 1
      ? L('1 Rezept','1 recipe','1 recette','1 ricetta')
      : rows.length + L(' Rezepte',' recipes',' recettes',' ricette');
    const priority = set||[13,16,12,17,15,18,14,19,4,20,2,11,1,0,8,7,3,6,9,10,5];
    const ordered=priority.map(i=>grafRecipes[i]).filter(r=>rows.includes(r));
    q('.recipe-list',section).innerHTML=ordered.map((r,i)=>{
      const cheese=product(filter??r.ids[0]),n=grafRecipes.indexOf(r),gebiet=kantonVon(n);

      return `<li class="kochkarte">
       <a ${rezeptZiel(n)}>
        <div class="teller"><img loading="${i<3?'eager':'lazy'}" src="${grafPhoto(r.file)}" alt=""></div>${gebiet?'<span class="rezeptOrt">'+[region==='alle'?gebiete[gebiet]:'',ix?'':'Gruber Variante'].filter(Boolean).join(' · ')+'</span>':''}

        <h2>${r.title}</h2>
       </a>
       <p>${r.tip}</p>
       <div class="dazupasst">
        <span>${gruberDosis(n,cheese.id)||L('Dazu passt','Try it with','Notre choix','Da provare con')}</span>
        <button class="under" data-do="item" data-id="${cheese.id}">${tr(cheese.name)}</button>
       </div>
       <a class="rezLink" ${rezeptZiel(n)}>${L('Zum Rezept','View recipe','Voir la recette','Vedi la ricetta')}</a>
       ${!ix&&rezeptBuch[n]?'':`<button class="direktKauf" data-do="add" data-id="${cheese.id}">${svg('bag')} ${tr(cheese.options[0][0])} · ${price(cheese.options[0][1])} · ${inKorb}</button>`}
      </li>`;
    }).join('');
  }

  function auffrischen(push=false){
    if(rezeptRegionen[region]&&selected!==null&&!rezeptRegionen[region].some(n=>grafRecipes[n].ids.includes(selected)))selected=null;
    showRecipes(selected);
    if(push)history.replaceState(history.state,'','#rezepte'+(region==='alle'?'':'-'+region)+(selected===null?'':'-'+selected));
  }
  auffrischen();
  for(const b of all('[data-land]',section))b.addEventListener('click',()=>{
    region=b.dataset.land;
    selected=null;
    auffrischen(true);
  });
  q('#recipe-cheese',section).addEventListener('change',event=>{
    selected=event.target.value===''?null:Number(event.target.value);
    auffrischen(true);
  });
}
