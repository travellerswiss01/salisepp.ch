'use strict';
// Sortiment, Angebotsauswahl und Gastanfrage arbeiten mit derselben Warenkorbliste.
Object.assign(labels,{
 'Chäs-Abo':['Cheese subscription','Abonnement fromage','Abbonamento formaggi'],
 'Genusskorb':['Gourmet basket','Panier gourmand','Cesto gourmet'],
 'Genusskorb · CHF 89.–':['Gourmet basket · CHF 89.–','Panier gourmand · CHF 89.–','Cesto gourmet · CHF 89.–'],
 'Gruber Mutschli-Trio':['Grub Mutschli trio','Trio de Mutschli','Tris di Mutschli'],
 'Fondue für vier':['Fondue for four','Fondue pour quatre','Fondue per quattro'],
 '1 Korb':['1 basket','1 panier','1 cesto'],
 '3 Laibe':['3 wheels','3 meules','3 forme'],
 'Biottos Apfelbalsamico':['Biottos apple balsamic','Balsamique de pomme Biottos','Balsamico di mela Biottos'],
 'Biottos Birnenbalsamico':['Biottos pear balsamic','Balsamique de poire Biottos','Balsamico di pera Biottos'],
 'Biottos Balsamico-Duo':['Biottos balsamic duo','Duo balsamique Biottos','Duo di balsamici Biottos'],
 'Zum Zmorge mit Ruchbrot.':['For breakfast on crusty bread.','Sur du pain bis au réveil.','A colazione con pane bigio.'],
 'Fein zu Gschwellti.':['Lovely with boiled potatoes.','Avec des pommes en robe des champs.','Con patate lesse.'],
 'Fürs Znünibrettli.':['For a midmorning snack.','Pour les neuf-heures.','Per lo spuntino.'],
 'Zu Roggenbrot und Essiggürkli.':['With rye bread and pickles.','Pain de seigle et cornichons.','Segale e cetriolini.'],
 'Zum Apéro mit Radiesli.':['Try it with radishes.','À l’apéritif avec des radis.','Per l’aperitivo con ravanelli.'],
 'Für heisse Chässchnitten.':['For hot cheese toast.','Sur une croûte au fromage.','Per crostoni caldi.'],
 'Kräftig zu Birne und Nuss.':['With pear and walnuts.','Avec poire et noix.','Con pere e noci.'],
 'Für Chäshörnli mit Röstzwiebeln.':['For cheesy macaroni.','Pour les cornettes gratinées.','Per i maccheroni al formaggio.'],
 'Mild zum Sonntagszopf.':['With Sunday bread.','Avec la tresse du dimanche.','Con la treccia della domenica.'],
 'Ein Gruss aus Grub.':['A gift from Grub.','Un cadeau de Grub.','Un regalo da Grub.']
});
const tabNamen=[
 tr('Genusskorb'),tr('Chäs-Abo'),L('Mutschli-Trio','Mutschli trio','Trio de Mutschli','Tris di Mutschli'),'Fondue'
];
const firmenText=L('Für Firmen','For businesses','Entreprises','Per aziende');
const monatlich=L('pro Monat','per month','par mois','al mese');
const monate=n=>n+L(' Monate',' months',' mois',' mesi');
const dealInfos={
 10:[L('Graf × Biottos Lädeli','Graf × Biottos Lädeli','Graf × Biottos Lädeli','Graf × Biottos Lädeli'),
 L('Drei Gruber Mutschli, Bergkäse und Appenzeller® mit Apfel- und Birnenbalsamico von Biottos Lädeli.',
 'Three Grub Mutschli, mountain cheese and Appenzeller® with apple and pear balsamics from Biottos Lädeli.',
 'Trois Mutschli, du fromage de montagne et de l’Appenzeller® avec les balsamiques de pomme et de poire de Biottos Lädeli.',
 'Tre Mutschli, formaggio di montagna e Appenzeller® con i balsamici di mela e pera di Biottos Lädeli.')],
 11:[L('Jeden Monat aus Grub','From Grub, every month','Chaque mois à Grub','Ogni mese da Grub'),
 L('Drei wechselnde Sorten fürs Chäsbrettli. Jeden Monat in Grub abholen, für dich oder zum Verschenken.',
 'Three changing cheeses to pick up in Grub each month. For yourself or as a gift.',
 'Trois fromages différents à retirer à Grub chaque mois. Pour soi ou à offrir.',
 'Tre formaggi diversi da ritirare ogni mese a Grub. Per te o da regalare.')],
 12:[L('Fürs Apéro','For your apéro','Pour l’apéro','Per l’aperitivo'),L('Kräuter, Kümmel und Knoblauch. Drei ganze Laibe für ein Brettli zum Teilen.','Herbs, caraway and garlic. Three whole cheeses to share.','Herbes, carvi et ail. Trois petites meules à partager.','Erbe, cumino e aglio. Tre forme intere da condividere.')],
 13:[L('Fürs Caquelon','For the fondue pot','Pour le caquelon','Per il caquelon'),L('800 g Fonduemischung aus Grub für vier Personen. Wer kratzt am Schluss die Kruste heraus?','800 g of cheese fondue mix for four. Who gets the golden crust?','800 g de mélange pour quatre. À qui la religieuse ?','800 g di miscela per quattro. A chi tocca la crosta?')],
 14:['Biottos Lädeli',L('Ein paar Tropfen auf einem Stück Bergkäse.','A few drops on mountain cheese.','Quelques gouttes sur du fromage de montagne.','Qualche goccia sul formaggio di montagna.')],
 15:['Biottos Lädeli',L('Zur reifen Birne mit würzigem Appenzeller®.','With pear and Appenzeller®.','Avec de la poire et de l’Appenzeller®.','Con pera e Appenzeller®.')],
 16:['Biottos Lädeli',L('Apfel und Birne, je 100 ml zum Vergleichen.','Apple and pear, 100 ml each.','Pomme et poire, 100 ml chacun.','Mela e pera, 100 ml ciascuno.')]
};
const probetext=L('Vorschau · Abholung in Grub','Preview · Pickup in Grub','Aperçu · Retrait à Grub','Anteprima · Ritiro a Grub');
const mapsGraf='https://www.google.com/maps/search/?api=1&query=K%C3%A4serei%20Graf%20AG%20Grub&query_place_id=ChIJBy2XonoZm0cRLAwyRsy0dbc';
const beurteilung=`<a href="${mapsGraf}" target="_blank" rel="noopener noreferrer" class="stimmen"><span class="star" aria-hidden="true">★</span> 4,9 / 5 · ${L('50 Google-Bewertungen','50 Google reviews','50 avis Google','50 recensioni Google')}</a>`;
const inKorb=L('In den Warenkorb','Add to basket','Ajouter au panier','Aggiungi al carrello');
function angebotBild(id){
  const quelle=n=>grafPhoto('bilder/'+n);
  const glas=src=>`<img class="duoFoto" alt="" src="${quelle(src)}">`;
  const set=id===10?[6,8,4]:id===11?[8,0,4]:id===12?[3,5,4]:[];
  let fotos=(id===10?glas('balsamico-duo.jpg'):'')+set.map((n,i)=>`<span class="genussTeil t${i}">${ausgeschnitten(product(n))}</span>`).join('');
  if(id===13)fotos=glas('fondue-stand.webp');
  if(id>13)fotos=glas(['apfelbalsamico.jpg','birnenbalsamico.jpg','balsamico-duo.jpg'][id-14]);
  return `<span class="photo natur g${id}" aria-hidden="true"><span class="aufbau">${fotos}</span></span>`;
}
const laufzeiten=[3,6,12];
const preisText=id=>price(product(id).options[0][1])+(id===11?' '+monatlich:'');
function angebotWechsel(id){
 for(const host of all('.angebot')){
  const p=product(id),[linie,notiz]=dealInfos[id];
  const keep=host.contains(document.activeElement)&&document.activeElement?.hasAttribute('data-wahl');
  host.innerHTML=`<div class="wahl" role="group" aria-label="${L('Spezialitäten','Specials','Spécialités','Specialità')}">
    ${tabNamen.map((name,i)=>`<button data-wahl="${i+10}" aria-pressed="${i+10===id}">${name}</button>`).join('')}
   </div><div class="praesent" aria-live="polite">
   <button class="praesentBild" data-do="item" data-id="${id}" aria-label="${tr(p.name)}">${angebotBild(id)}</button>
   <div class="praesentText"><div class="signatur">${linie}</div>
    <div class="titelpreis"><h2>${tr(p.name)}</h2><div class="kostet">${price(p.options[0][1])}${id===11?'<small>'+monatlich+'</small>':''}</div></div>
    <p>${notiz}</p>
    <div class="angeboteAktionen"><button class="btn dark" data-do="${id===11?'item':'add'}" data-id="${id}">${id===11?L('Abo wählen','Choose a plan','Choisir la durée','Scegli la durata'):svg('bag')+inKorb}</button>
    ${id===10?`<button class="under" data-firma>${firmenText}</button>`:`<button class="under" data-do="item" data-id="${id}">${id===11?L('Zum Verschenken','Give as a gift','Offrir','Regala'):'Details'}</button>`}</div>
    <div class="feindruck">${probetext}${id===11?L(' · ab 3 Monaten',' · from 3 months',' · dès 3 mois',' · da 3 mesi'):''}</div>
   </div></div>`;
  if(keep)q('[data-wahl="'+id+'"]',host).focus({preventScroll:true});
  if(id===11)q('.angeboteAktionen .under',host).setAttribute('data-gift-abo','');
 }
}
function inhaltKorb(){
 const beschr=[
   L(' je ein Laib',' one of each',' une meule de chaque',' una forma per tipo'),
   '250 g','250 g','2 × 100 ml'
 ];
 const produkte=[L('Kräuter-, Kümmel- und Knoblauch-Mutschli','Herb, caraway and garlic Mutschli','Mutschli aux herbes, au carvi et à l’ail','Mutschli alle erbe, al cumino e all’aglio'),tr('Bergkäse'),tr('Appenzeller® Mild-Würzig'),tr('Biottos Balsamico-Duo')];
 return `<details class="drin"><summary>${L('Im Genusskorb','Inside the basket','Dans le panier','Nel cesto')}</summary>${produkte.map((t,i)=>`<p>${t}<span>${beschr[i]}</span></p>`).join('')}</details>`;
}
const karten=L('Grusskarte','Gift card','Carte de vœux','Biglietto');
let kundenWunsch={gruss:'',firma:'',name:'',termin:'',wunsch:'',zahlung:'TWINT'};
function angebotDetails(id,firma=false,geschenk=false){
 const p=product(id),[zeile,z]=dealInfos[id],abo=id===11,korb=id===10;
 const titel=firma?L('Genusskorb für Firmen','Corporate gifts','Paniers d’entreprise','Regali aziendali'):tr(p.name);
 const auswahl=abo?laufzeiten:[1,10,20,50];
 let variant=0,menge=firma?20:1;
 present('angebot',titel,`<div class="offBild">${angebotBild(id)}<button class="ico like" data-do="like" data-id="${id}">${svg('heart')}</button></div>
   <div class="offBeschreibung"><div class="signatur">${zeile}</div><h3>${preisText(id)}${firma?L(' je Korb',' each',' par panier',' per cesto'):''}</h3>
   <p>${z}</p>
   ${korb?inhaltKorb():''}
   ${abo||korb?`<h4>${abo?L('Laufzeit','Duration','Durée','Durata'):L('Anzahl Körbe','Baskets','Paniers','Cesti')}</h4>
    <div class="offMenge">${auswahl.map((v,i)=>`<button type="button" data-index="${i}">${abo?monate(v):v}</button>`).join('')}</div>`:''}
   ${korb?`<label class="freiMenge">${L('Eigene Menge','Custom quantity','Autre quantité','Altra quantità')}<input type="number" value="${menge}" min="1" max="99" inputmode="numeric" step="1" id="firmaAnz"></label>`:''}
   ${abo?`<p class="ablauf">${L('Eine Abholung pro Monat. Das Abo endet nach der gewählten Laufzeit. Bezahlt wird bei jeder Abholung.','Monthly pickup and payment. Ends automatically after the selected term.','Retrait et paiement mensuels. Fin automatique après la durée choisie.','Ritiro e pagamento mensili. Scade al termine del periodo scelto.')}</p>`:''}
   ${firma?`<label class="feld">${L('Firma','Company','Entreprise','Azienda')}<input id="firmaName" autocomplete="organization" maxlength="90"></label>`:''}
   ${korb||abo?`<details class="drin" ${firma||geschenk?'open':''}><summary>${karten} · ${L('optional','optional','facultatif','facoltativo')}</summary><textarea maxlength="240" rows="2" id="gruss" aria-label="${karten}"></textarea></details>`:''}
   ${id>=14?`<a class="under hersteller" href="https://biottoslaedeli.ch/produkte/${['apfelbalsamico','birnen-balsamico','balsamico-duo'][id-14]}" target="_blank" rel="noopener noreferrer">Biottos Lädeli</a>`:''}
   </div>`,`<div class="offTotal"><span>${abo?L('Gesamte Laufzeit','Full term','Durée totale','Intero periodo'):L('Total','Total','Total','Totale')}</span><strong aria-live="polite"></strong></div>
    <button class="btn dark" id="offPut">${svg('bag')} ${inKorb}</button>
    <p class="feindruck">${probetext}</p>`);
 panel.classList.add('angebotPanel');
 const anzahl=q('#firmaAnz',panel),kauf=q('#offPut',panel);
 const update=()=>{
   all('.offMenge button',panel).forEach((el,i)=>el.setAttribute('aria-pressed',String(abo?i===variant:menge===auswahl[i])));
   const over=menge+(lines.find(l=>l.id===id&&l.variant===variant)?.count||0)>99;
   kauf.disabled=!!(anzahl&&(!anzahl.value||!anzahl.validity.valid))||over;
   q('.offTotal strong',panel).textContent=over?L('Max. 99 im Warenkorb','Max. 99 in basket','Max. 99 au panier','Max. 99 nel carrello'):kauf.disabled?'–':price(p.options[variant][1]*(abo?laufzeiten[variant]:menge));
 };
 if(anzahl)anzahl.oninput=()=>{menge=Number(anzahl.value);update()};
 all('.offMenge button',panel).forEach((button,i)=>button.onclick=()=>{
    if(abo)variant=i;else{menge=auswahl[i];anzahl.value=menge}
    update();
 });
 for(const [key,sel] of [['firma','#firmaName'],['gruss','#gruss']]){
   const field=q(sel,panel);if(field)field.value=kundenWunsch[key];
 }
 kauf.onclick=()=>{
   if(kauf.disabled)return;
   if(q('#gruss',panel))kundenWunsch.gruss=q('#gruss',panel).value;
   if(q('#firmaName',panel))kundenWunsch.firma=q('#firmaName',panel).value;
   put(id,variant,menge);showCart();
 };
 update();
}


// Rezeptmengen und Verkaufseinheiten getrennt ausweisen.
function kochPakete(n){
 return gruberKueche[n].kaese.map(([id,g])=>{
   const p=product(id);
   const i=p.options.length===1?0:[250,500,1000].findIndex(x=>x>=g);
   return {id,variant:Math.max(i,0),count:1};
 });
}
function kochBestellung(n){
 const pack=kochPakete(n),sum=pack.reduce((total,x)=>total+lineTotal(x),0);
 return `<p class="packliste">${pack.map(x=>product(x.id).options[x.variant][0]+' '+product(x.id).name).join(' · ')}</p>
 <button class="btn dark zumKaese" data-rezeptkorb="${n}">${svg('bag')}Käse in den Warenkorb · ${price(sum)}</button>`;
}
function beilage(id){
 const paired=[1,3,7,8].includes(id)?15:14;
 if(lines.some(l=>l.id===paired||l.id===16||l.id===10))return '';
 return `<div class="dazumal"><button data-do="item" data-id="${paired}">${angebotBild(paired)}<span><small>${L('Dazu von Biottos','From Biottos','Chez Biottos','Da Biottos')}</small>${tr(product(paired).name).replace('Biottos ','')}<em>100 ml · CHF 9.90</em></span></button>
 <button class="under" data-do="add" data-id="${paired}">${L('Dazu','Add','Ajouter','Aggiungi')}</button></div>`;
}
function warenkorbTipp(){
 const kaese=lines.find(l=>l.id<=8||[11,12,13].includes(l.id));
 if(!kaese||lines.some(l=>[10,14,15,16].includes(l.id)))return '';
 return beilage(kaese.id);
}
function zeilenPreis(l){
 const pack=product(l.id).options[l.variant][0];
 if(l.id===11)return `${l.count>1?l.count+' × ':''}${monate(laufzeiten[l.variant])} · ${price(lineTotal(l))} ${monatlich}`;
 const detail=l.id===10&&l.count>1?l.count+L(' Körbe',' baskets',' paniers',' cesti'):l.id>9?(l.count>1?l.count+' × ':'')+tr(pack):unitText(pack,l.count);
 return detail+' · '+price(lineTotal(l));
}
function summen(){
 const gesamt=lines.reduce((s,l)=>s+lineTotal(l)*(l.id===11?laufzeiten[l.variant]:1),0);
 const erstmals=subtotal();
 const abo=gesamt>erstmals;
 return `<div class="sumPreis">${abo?`<div><span>${L('Erste Abholung','First pickup','Premier retrait','Primo ritiro')}</span><span>${price(erstmals)}</span></div>`:''}
 <div class="footrow"><span>${abo?L('Total inkl. Abo','Total incl. plan','Total avec abonnement','Totale con abbonamento'):L('Total','Total','Total','Totale')}</span><b>${price(gesamt)}</b></div></div>`;
}
function warenkorbFuss(){
 return `${summen()}
 <p class="note">${L('Vorschau · Beispielpreise. Abholung in Grub.','Preview · Example prices. Pickup in Grub.','Aperçu · Prix indicatifs. Retrait à Grub.','Anteprima · Prezzi indicativi. Ritiro a Grub.')}</p>
 <button class="btn dark" data-do="prepare">${L('Als Gast anfragen','Guest enquiry','Demande sans compte','Richiedi senza account')}</button>
 <button class="under" data-do="close">${tr('Weiter einkaufen')}</button>`;
}
function gastBestellung(){
 if(!lines.length){showCart();return}
 const korb=lines.some(l=>l.id===10),abo=lines.some(l=>l.id===11);
 const felder=[
  ['name',L('Vor- und Nachname','Name','Nom et prénom','Nome e cognome'),'text','name'],
  ...korb?[['firma',L('Firma','Company','Entreprise','Azienda'),'text','organization']]:[],
  ['termin',L('Gewünschte Abholung','Requested pickup','Retrait souhaité','Ritiro desiderato'),'date','off'],
  ...korb||abo?[['gruss',karten,'text','off']]:[],
  ['wunsch',L('Wünsche','Requests','Souhaits','Richieste'),'text','off']
 ];
 const wahl=L('Zahlung bei Abholung','Payment at pickup','Paiement au retrait','Pagamento al ritiro');
 const cash=L('Bar','Cash','Espèces','Contanti');
 const intro=L('Unverbindliche Anfrage. Die Käserei bestätigt Preis, Inhalt und Termin.','Enquiry only. The dairy confirms price, contents and date.','Demande sans engagement. La fromagerie confirme le prix, le contenu et la date.','Richiesta non vincolante. Il caseificio conferma prezzo, contenuto e data.');
 const heute=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zurich'}).format(new Date());
 present('gast',L('Abholung in Grub','Pickup in Grub','Retrait à Grub','Ritiro a Grub'),`<form id="gastform">
  <p>Riemen 139, 9035 Grub AR</p><p class="feindruck">${L('Alle Angaben sind freiwillig.','All fields are optional.','Toutes les informations sont facultatives.','Tutti i campi sono facoltativi.')}</p>
  ${felder.map(([k,lab,typ,aut])=>`<label class="feld">${lab}<input name="${k}" type="${typ}" ${typ==='date'?'min="'+heute+'"':''} maxlength="${k==='gruss'?240:125}" autocomplete="${aut}"></label>`).join('')}
  <fieldset class="zahlen"><legend>${wahl}</legend><label><input type="radio" name="zahlung" value="TWINT">TWINT</label><label><input type="radio" name="zahlung" value="bar">${cash}</label></fieldset>
  </form>`,`${summen()}<p class="note">${intro}</p>
  <button class="btn dark" type="submit" form="gastform">${tr('Anfrage prüfen')}</button><button class="under" data-do="cart">${tr('Zurück zum Warenkorb')}</button>`);
 panel.classList.add('warenPanel');
 const form=q('#gastform');
 for(const [k] of felder)form.elements.namedItem(k).value=kundenWunsch[k];
 form.elements.namedItem('zahlung').value=kundenWunsch.zahlung;
 form.oninput=()=>Object.assign(kundenWunsch,Object.fromEntries(new FormData(form)));
 form.onsubmit=event=>{
   event.preventDefault();form.oninput();
   const message=[
    L('Grüezi mitenand','Hello,','Bonjour,','Buongiorno,'),'',
    L('Bitte sendet mir eine unverbindliche Offerte zur Abholung in Grub für','I would like a quote for pickup in Grub for','Je souhaite une offre pour un retrait à Grub pour','Desidero un’offerta per il ritiro a Grub per'),
    ...lines.map(l=>'• '+l.count+' × '+tr(product(l.id).name)+(l.id===10?'':' ('+(l.id===11?monate(laufzeiten[l.variant])+' · '+monatlich:tr(product(l.id).options[l.variant][0]))+')')),
    ...(korb?[L('Genusskorb mit dem Balsamico-Duo von Biottos Lädeli und Käse aus Grub.','Basket with the Biottos balsamic duo and cheese from Grub.','Panier avec duo balsamique de Biottos et fromages de Grub.','Cesto con duo di balsamici di Biottos e formaggi di Grub.')]:[]),
    ...(abo?[L('Bitte bestätigt den Monatspreis und das Abo ohne automatische Verlängerung.','Please confirm monthly pricing and no automatic renewal.','Merci de confirmer le tarif mensuel et l’absence de reconduction.','Confermate il prezzo mensile e la scadenza senza rinnovo automatico.')]:[]),
    '',...felder.filter(([k])=>k!=='name'&&kundenWunsch[k].trim()).map(([k,label])=>label+' · '+(k==='termin'?kundenWunsch[k].split('-').reverse().join('.'):kundenWunsch[k].trim())),
    wahl+' · '+(kundenWunsch.zahlung==='bar'?cash:'TWINT'),'',
    L('Vielen Dank und freundliche Grüsse','Thank you and kind regards','Merci et meilleures salutations','Grazie e cordiali saluti'),kundenWunsch.name.trim()
   ].join('\n');
   present('review',L('Anfrage prüfen','Review enquiry','Vérifier la demande','Controlla la richiesta'),`<div class="message" id="letter"></div><button class="under" data-do="copy">${tr('Anfragetext kopieren')}</button>`,
     `<p class="note">${L('Erst in deiner E-Mail-App versendest du die Anfrage. Es erfolgt keine Abbuchung.','Send from your email app. No payment is taken.','Envoi depuis votre messagerie. Aucun débit.','Invia dalla tua app di posta. Nessun addebito.')}</p><a class="btn dark" id="email">${tr('E-Mail-Entwurf öffnen')}</a>
      <button class="under" data-do="prepare">${L('Angaben ändern','Edit details','Modifier','Modifica')}</button>`);
   q('#letter',panel).textContent=message;
   q('#email',panel).href='mailto:bestellung@kaeserei-grub.ch?subject='+encodeURIComponent(tr('Produktanfrage zur Abholung in Grub'))+'&body='+encodeURIComponent(message);
 };
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button');
 if(!b)return;
 if(b.hasAttribute('data-wahl')){
   const id=Number(b.dataset.wahl),home=!!b.closest('#hausWahl');
   angebotWechsel(id);
   if(home)history.replaceState(history.state,'','#'+['genusskorb','chaes-abo','mutschli-trio','fondue-set'][id-10]);
 }
 if(b.hasAttribute('data-firma'))angebotDetails(10,true);
 if(b.hasAttribute('data-rezeptkorb')){
   const pack=kochPakete(b.dataset.rezeptkorb);
   if(pack.some(p=>lines.some(l=>l.id===p.id&&l.variant===p.variant&&l.count===99))){showCart();return}
   for(const p of pack)put(p.id,p.variant,p.count);
   showCart();
 }
});
angebotWechsel(10);
q('#hausWahl').insertAdjacentHTML('afterend',`<aside class="ruf inner">${beurteilung}<a href="#kaeserei">${L('Christian Fankhauser & Thomas Graf','Christian Fankhauser & Thomas Graf','Christian Fankhauser & Thomas Graf','Christian Fankhauser & Thomas Graf')}</a><a href="#presse">${L('3. Platz in Wisconsin · 2024','Third in Wisconsin · 2024','3ᵉ place au Wisconsin · 2024','3° posto in Wisconsin · 2024')}</a></aside>`);
q('#catalog .catalog-notes').insertAdjacentHTML('beforeend',beurteilung);
