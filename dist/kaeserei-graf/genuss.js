'use strict';
(()=>{
 const intro=q('#genusswelt');
 const allRecipes=L('Alle 21 Rezepte','All 21 recipes','Les 21 recettes','Tutte le 21 ricette');
 intro.innerHTML=`<div class="genussIntro">
   <div><p class="eyebrow">${L('Genuss','At the table','À table','A tavola')}</p>
    <h2>${L('Wie dehei.','A taste of home.','Comme à la maison.','Come a casa.')}</h2>
    <p class="daheim"></p>
   </div>
   ${alpLink()}
  </div>
  ${landWahl('appenzell',false)}
  <div class="auswahlKueche"></div>
  <div class="allDishes"><a class="under zumLand"></a><a class="under" href="#rezepte">${allRecipes}</a></div>`;
 function kuecheLand(region){
   const bern=region==='bern';
   for(const b of all('[data-land]',intro))b.setAttribute('aria-pressed',String(region===b.dataset.land));
   q('.alpLink',intro).style.visibility=bern?'hidden':'visible';
   q('.daheim',intro).textContent=bern?
    L('Aussen knusprig, innen geschmolzener Bergkäse aus Grub. Wer schneidet die Rösti an?',
      'The rösti goes in the middle of the table. Who gets the crispiest piece?',
      'Le rösti arrive au milieu de la table. Qui aura le morceau le plus croustillant ?',
      'Il rösti arriva al centro della tavola. A chi tocca il pezzo più croccante?'):
    L('Gruber Vollmilchkäse und Appenzeller® im Chäsflade. Wer bekommt das letzte Stück?',
    'A crisp crust, a warm centre. Who gets the last slice of cheese tart?',
    'Un bord croustillant, un cœur encore chaud. À qui la dernière part de tarte au fromage ?',
    'Bordo croccante e cuore ancora caldo. A chi va l’ultima fetta di torta al formaggio?');
   q('.zumLand',intro).href='#rezepte-'+region;
   q('.zumLand',intro).textContent=bern?
      L('Alle 5 Berner Rezepte','All 5 Bern recipes','Les 5 recettes bernoises','Tutte le 5 ricette bernesi'):
      L('Alle 5 Appenzeller Rezepte','All 5 Appenzell recipes','Les 5 recettes d’Appenzell','Tutte le 5 ricette appenzellesi');
   q('.auswahlKueche',intro).innerHTML=rezeptRegionen[region].slice(0,3).map(n=>{
    const r=grafRecipes[n],p=product(r.ids[0]);
    return `<article>
       <a ${rezeptZiel(n)}>
        <div class="teller"><img loading="lazy" src="${grafPhoto(r.file)}" alt=""></div>
        <h3>${r.title}</h3>
       </a>
       <button class="under" data-do="item" data-id="${p.id}">${gruberDosis(n,p.id)||L('Dazu passt','Try it with','Notre choix','Da provare con')} ${tr(p.name)}</button>
     </article>`;
   }).join('');
 }
 for(const b of all('[data-land]',intro))b.onclick=()=>kuecheLand(b.dataset.land);
 kuecheLand('appenzell');
 const school=q('#kaeseschule');
 const lessons=[
  [L('Anrichten','Serving','Dresser le plateau','Comporre il tagliere'),
   L('Eine Platte, drei Sorten.','One board, three cheeses.','Un plateau, trois fromages.','Un tagliere, tre formaggi.'),
   L('Leg dünne Scheiben Gruber Mild neben kleine Ecken vom Kräuter-Mutschli. Brich zum Schluss ein paar Stücke Bergkäse ab. Dazwischen haben Trauben und geröstete Baumnüsse Platz.',
    'Arrange thin slices of Gruber Mild beside little wedges of herb Mutschli. Finish with chunks of mountain cheese, grapes and toasted walnuts.',
    'Alternez de fines tranches de Gruber Mild et de petites pointes de Mutschli aux herbes. Complétez avec des morceaux de fromage de montagne, du raisin et des noix grillées.',
    'Accosta fette sottili di Gruber Mild a spicchi di Mutschli alle erbe. Aggiungi scaglie di formaggio di montagna, uva e noci tostate.'),
   `<button class="btn dark" data-enquiry="platter">${tr('Käseplatte vorbestellen')}</button>`],
  [L('Probieren','Tasting','Déguster','Assaggiare'),
   L('Was bleibt auf der Zunge?','What lingers on your tongue?','Que reste-t-il en bouche ?','Che sapore rimane?'),
   L('Probier den Gruber Mild zuerst pur. Dann nimm einen Bissen Ruchbrot und probier das Kümmel-Mutschli. Kaue langsam. Wann schmeckst du den Kümmel am deutlichsten?',
     'Taste Gruber Mild on its own. Take a bite of crusty bread, then try caraway Mutschli. Chew slowly. When does the caraway come through most clearly?',
     'Goûtez le Gruber Mild seul. Prenez une bouchée de pain bis, puis du Mutschli au carvi. Mâchez lentement. Quand le carvi se révèle-t-il le mieux ?',
     'Assaggia il Gruber Mild da solo. Prendi un boccone di pane semibianco, poi prova il Mutschli al cumino. Mastica lentamente. Quando senti meglio il cumino?'),
   `<button class="btn dark" data-enquiry="tasting">${tr('Degustation anfragen')}</button>`],
  [L('Kombinieren','Pairing','Marier','Abbinare'),
   L('Bergkäse trifft Apfel.','Mountain cheese meets apple.','Fromage de montagne et pomme.','Formaggio di montagna e mela.'),
   L('Schneide einen säuerlichen Apfel hauchdünn auf. Leg eine Bergkäsescherbe darauf. Probier den ersten Bissen pur, den zweiten mit einem Tropfen Apfelbalsamico.',
     'Slice a tart apple paper-thin. Top with a sliver of mountain cheese. Try the first bite plain, the second with a drop of apple balsamic.',
     'Émincez une pomme acidulée et déposez un copeau de fromage de montagne dessus. Goûtez une première bouchée nature, puis une seconde avec une goutte de balsamique de pomme.',
     'Taglia a velo una mela acidula e aggiungi una scaglia di formaggio di montagna. Prova il primo boccone da solo, poi aggiungi una goccia di balsamico di mele.'),
   `<button class="btn dark" data-do="item" data-id="6">${tr('Bergkäse')}</button><a class="under" href="https://biottoslaedeli.ch/pages/genusswelt" rel="noopener noreferrer" target="_blank">${L('Käse & Balsamico bei Biottos','Cheese & balsamic at Biottos','Fromage et balsamique chez Biottos','Formaggio e balsamico da Biottos')}</a>`]
 ];
 school.innerHTML=`<div class="inner feature">
    <div class="copy">
      <p class="eyebrow">${tr('Käseschule')}</p>
      <div class="schoolButtons" role="group" aria-label="${tr('Käseschule')}">
       ${lessons.map((r,i)=>`<button data-lesson="${i}">${r[0]}</button>`).join('')}
      </div>
      <div class="lesson" aria-live="polite"></div>
    </div>
    <figure><img loading="lazy" src="${grafPhoto('bilder/platte.webp')}" width="1100" height="1100" alt="${tr('Käseplatte mit Brot und Trauben')}"></figure>
   </div>`;
 function display(i){
    const l=lessons[i];
    q('.lesson',school).innerHTML=`<h2>${l[1]}</h2><p>${l[2]}</p><div class="pair">${l[3]}</div>`;
    all('[data-lesson]',school).forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.lesson)===i)));
 }
 all('[data-lesson]',school).forEach(b=>b.onclick=()=>display(Number(b.dataset.lesson)));
 window.addEventListener('hashchange',()=>{if(location.hash==='#kaeseschule')display(0)});
 display(0);
})();

for(const box of all('.hot')){
  const order=q('.hotOrder',box);
  const title=q('h2',box).textContent;
  const rac=box.id==='raclette';
  const ask=rac?L('Raclette anfragen','Ask for raclette','Demander une raclette','Richiedi raclette'):L('Fondue anfragen','Ask for fondue','Demander une fondue','Richiedi fondue');
  const more=L('Eine Person mehr','One more guest','Une personne de plus','Una persona in più');
  const less=L('Eine Person weniger','One fewer guest','Une personne de moins','Una persona in meno');
  const grams=n=>n<1000?n+' g':new Intl.NumberFormat(['de-CH','en','fr-CH','it-CH'][ix],{maximumFractionDigits:2}).format(n/1000)+' kg';
  const chooser=`<div class="orderLine">
      <div class="guestCount"><button aria-label="${less}">${svg('minus')}</button><span></span><button aria-label="${more}">${svg('plus')}</button></div>
      <div class="orderHint"><output aria-live="polite"></output></div>
    </div>`;
  order.innerHTML=chooser+`<div class="bestellLink"><button type="button" class="btn" aria-haspopup="dialog">${ask}</button><a href="tel:+41718771185" class="under">${L('Anrufen','Call us','Appeler','Chiama')}</a></div>`;
  if(!rac)q('.bestellLink',order).insertAdjacentHTML('beforeend',`<button type="button" class="under viererFondue" data-do="item" data-id="13">${tr('Fondue für vier')} · CHF 49.90</button>`);
  let count=4;
  const review=q('.bestellLink .btn',order);
  review.onclick=()=>{
    const hint=L('Erst in deiner E-Mail-App entscheidest du, ob du die Anfrage sendest.',
      'You choose whether to send the enquiry in your email app.',
      'Vous choisissez dans votre messagerie si vous souhaitez envoyer la demande.',
      'Decidi tu se inviare la richiesta nella tua app di posta.');
    present('hot-order',ask,`${chooser}
      <div class="message" id="letter"></div>
      <button type="button" class="under" data-do="copy" aria-live="polite">${tr('Anfragetext kopieren')}</button>`,
      `<p class="note">${hint}</p>
       <a class="btn dark" id="email">${tr('E-Mail-Entwurf öffnen')}</a>
       <button type="button" class="under" data-do="close">${L('Zurück','Back','Retour','Indietro')}</button>`);
    panel.classList.add('enquiryPanel','hotReview');
    number(count);
  };
  function number(n){
    count=n;
    const who=n+' '+(n===1?L('Person','guest','personne','persona'):L('Personen','guests','personnes','persone'));
    const quantity=grams(200*n)+' – '+grams(250*n);
    const mail=[
      L('Grüezi mitenand','Hello,','Bonjour,','Buongiorno,'),'',
      L('Wir möchten '+title+' für '+who+' in Grub abholen.','We would like to pick up '+title+' in Grub for '+who+'.','Nous aimerions commander un assortiment de '+title+' pour '+who+' à retirer à Grub.','Vorremmo ritirare '+title+' a Grub per '+who+'.'),
      L('Unsere erste Schätzung liegt bei ','Our initial estimate is ','Notre estimation est de ','La nostra stima è di ')+quantity+'.',
      L('Was empfehlen Sie uns? Was kostet es und wann wäre die Abholung möglich?','What would you recommend? How much would it cost and when could we pick it up?','Que conseillez-vous ? Quels seraient le prix et la date de retrait ?','Cosa consigliate? Quanto costa e quando possiamo ritirarlo?'),'',
      L('Vielen Dank und freundliche Grüsse','Thank you and kind regards','Merci et meilleures salutations','Grazie e cordiali saluti')].join('\n');
    const reviewing=active()&&kind==='hot-order';
    for(const root of reviewing?[order,panel]:[order]){
      const [minus,plus]=all('.guestCount button',root);
      q('.guestCount span',root).textContent=who;
      q('.orderHint output',root).textContent=L('ca. ','approx. ','env. ','circa ')+quantity;
      plus.disabled=n>=99;minus.disabled=n<=1;
      plus.onclick=()=>number(Math.min(99,n+1));minus.onclick=()=>number(Math.max(1,n-1));
    }
    if(reviewing){
      q('#letter',panel).textContent=mail;
      q('[data-do="copy"]',panel).textContent=tr('Anfragetext kopieren');
      q('#email',panel).href='mailto:bestellung@kaeserei-grub.ch?subject='+encodeURIComponent(title+' · '+who)+'&body='+encodeURIComponent(mail);
    }
  }
  number(count);
}
