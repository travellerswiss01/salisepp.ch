'use strict';
const langs=['de','en','fr','it'];
let locale='de';
try{locale=new URL(location.href).searchParams.get('lang')||localStorage.getItem('graf.shop.lang')||'de'}catch{}
if(!langs.includes(locale))locale='de';
const ix=langs.indexOf(locale);
const L=(de,en,fr,it)=>[de,en,fr,it][ix];
Object.assign(labels,{
  'Sprache':['Language','Langue','Lingua'],
  'Chääs-Lädeli · Grub AR':['Cheese shop · Grub AR','Fromagerie · Grub AR','Caseificio · Grub AR'],
  'Fachhandel':['Trade','Professionnels','Rivenditori'],
  'Das Rezept bleibt in Grub.':['The recipe stays in Grub.','La recette reste à Grub.','La ricetta resta a Grub.'],
  'Das Mutschli teilen wir.':['The Mutschli is for sharing.','Le Mutschli se partage.','Il Mutschli si condivide.'],
  'Kräuter-Mutschli entdecken':['Explore Kräuter-Mutschli','Découvrir le Kräuter-Mutschli','Scopri il Kräuter-Mutschli'],
  'Film abspielen':['Play film','Voir le film','Guarda il film'],
  'Film anhalten':['Pause film','Pause','Pausa'],
  'Film fortsetzen':['Resume film','Reprendre','Riprendi'],
  'Nochmals abspielen':['Replay','Revoir le film','Rivedi il film'],
  'Gruber Käse für Ihr Sortiment':['Cheese from Grub for your business','Du fromage de Grub pour votre clientèle','Formaggi di Grub per la vostra attività'],
  'Handel und Gastronomie':['Wholesale and hospitality','Commerce et restauration','Commercio e ristorazione'],
  'Sie führen eine Käsetheke, ein Restaurant oder einen Importbetrieb? Fragen Sie uns nach Sorten, Mindestmengen und Liefermöglichkeiten für Ihren Standort.':['Run a cheese counter, restaurant or import business? Ask us about our range, minimum quantities and delivery options for your location.','Vous gérez un rayon de fromages, un restaurant ou une entreprise d’importation ? Renseignez-vous sur nos variétés, les quantités minimales et les possibilités de livraison chez vous.','Gestite un banco di formaggi, un ristorante o un’attività di importazione? Chiedeteci quali varietà proponiamo, i quantitativi minimi e le possibilità di consegna nella vostra zona.'],
  'Konditionen anfragen':['Trade enquiry','Demande professionnelle','Richiedi condizioni'],
  'Produktanfrage zur Abholung in Grub':['Pickup enquiry in Grub','Demande de retrait à Grub','Richiesta di ritiro a Grub'],
  'Wunschsortiment':['Cheese selection','Sélection souhaitée','Selezione desiderata'],
  'Land und Ort':['Country and city','Pays et ville','Paese e città'],
  'Gewünschte Menge':['Estimated quantity','Quantité souhaitée','Quantità desiderata'],
  'Betrieb':['Business type','Type d’établissement','Tipo di attività'],
  'Käsefachhandel':['Cheese retailer','Fromager','Negozio di formaggi'],
  'Gastronomie':['Hospitality','Restauration','Ristorazione'],
  'Import und Vertrieb':['Import and distribution','Importation et distribution','Importazione e distribuzione'],
  'Firmengeschenke':['Corporate gifts','Cadeaux d’entreprise','Regali aziendali'],
  'Sortiment kennenlernen':['Explore the range','Découvrir la sélection','Conoscere la gamma'],
  'Firma':['Company','Entreprise','Azienda'],
  'Zum Beispiel 20 kg pro Monat':['For example, 20 kg per month','Par exemple, 20 kg par mois','Ad esempio, 20 kg al mese'],
  'Lieferung und Export werden individuell geprüft.':['Delivery and export are assessed individually.','Livraison et exportation à confirmer au cas par cas.','Consegna ed esportazione sono da verificare caso per caso.'],
  'Anfrage prüfen':['Review enquiry','Vérifier la demande','Verifica la richiesta'],
  'Angaben ändern':['Edit details','Modifier les données','Modifica i dati'],
  'Anfrage für den Fachhandel':['Trade enquiry','Demande professionnelle','Richiesta commerciale'],
  'Du kannst den Entwurf in deiner E-Mail-App prüfen und selbst an info@kaeserei-grub.ch senden.':['Review the draft in your email app before sending it yourself to info@kaeserei-grub.ch.','Vous pouvez relire le brouillon dans votre messagerie avant de l’envoyer à info@kaeserei-grub.ch.','Controlla la bozza nella tua app di posta prima di inviarla a info@kaeserei-grub.ch.'],
  '071 877 11 85':['+41 71 877 11 85','+41 71 877 11 85','+41 71 877 11 85']
});
const tr=key=>ix&&Object.hasOwn(labels,key)?labels[key][ix-1]:key;
function translateText(value){
  if(!ix||!value)return value;
  const s=value.trim();
  if(!s)return value;
  if(Object.hasOwn(labels,s))return value.replace(s,tr(s));
  if(/^(Warenkorb|Merkliste) \(\d+\)$/.test(s))return s.replace(/^[^ ]+/,tr);
  if(/^1 (Laib|Box) ·/.test(s))return value.replace(/1 Laib|1 Box/g,tr);
  for(const key of ['von der Merkliste entfernen','direkt in den Warenkorb','in den Warenkorb','merken','entfernen']){
    if(s.endsWith(' '+key))return value.slice(0,-key.length).replace(/1 Laib|1 Box|Geschenkbox/g,tr)+tr(key)
  }
  return value;
}
function translateNode(node){
  if(!node)return;
  if(node.nodeType===3){
    if(node.parentElement?.closest('style,script,textarea,.message,[data-raw]'))return;
    const value=translateText(node.data);
    if(value!==node.data)node.data=value;
    return;
  }
  if(node.nodeType!==1||node.matches('script,style,textarea.message,.message,[data-raw]'))return;
  for(let key of ['aria-label','alt','placeholder','content']){
    const s=node.getAttribute(key);
    if(s&&translateText(s)!==s)node.setAttribute(key,translateText(s));
  }
  for(const child of node.childNodes)translateNode(child);
}
q('#lang').value=locale;
q('#lang').addEventListener('change',e=>{
  const code=e.target.value;
  try{localStorage.setItem('graf.shop.lang',code)}catch{}
  const url=new URL(location.href);url.searchParams.set('lang',code);
  location.replace(url.href);
});
if(ix){
  document.documentElement.lang=locale;
  translateNode(document.documentElement);
  new MutationObserver(list=>{
    for(const entry of list){
      if(entry.type==='attributes')translateNode(entry.target);
      else if(entry.type==='characterData')translateNode(entry.target);
      else entry.addedNodes.forEach(translateNode);
    }
  }).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','alt','placeholder']});
}
function pickupMessage(note){
  if(!ix)return requestText(note);
  return [
    L('','Hello,','Bonjour,','Buongiorno,'),'',
    L('','I am interested in the following products for pickup in Grub.','Je souhaiterais retirer les produits suivants à Grub.','Vorrei ritirare a Grub i seguenti prodotti.'),'',
    ...lines.map(l=>{
      const p=product(l.id);
      return '• '+l.count+' × '+tr(p.name)+(p.options.length>1?' ('+p.options[l.variant][0]+')':'');
    }),'',...(note.trim()?[note.trim(),'']:[]),
    L('','Could you confirm the quantities available, the price and a possible pickup time?','Pouvez-vous me confirmer les quantités disponibles, le prix et une date de retrait possible ?','Potreste confermarmi la disponibilità, il prezzo e quando potrei passare a ritirare?'),'',
    L('','Thank you and kind regards','Merci et meilleures salutations','Grazie e cordiali saluti')].join('\n');
}
let tradeInput={};
function tradeForm(){
  const categories=['Käsefachhandel','Gastronomie','Import und Vertrieb','Firmengeschenke'];
  const options=['Sortiment kennenlernen','Gruber Mutschli','Gruber Käse','Appenzeller®','Geschenkbox'];
  const select=(title,name,items)=>`<label>${title}<span class="select"><select name="${name}">${items.map(item=>`<option value="${item}">${tr(item)}</option>`).join('')}</select>${svg('down')}</span></label>`;
  present('trade','Anfrage für den Fachhandel',`<form id="tradeForm" class="tradeform">
    <label>Firma<input name="firm" autocomplete="organization" required maxlength="90" pattern=".*\\S.*"></label>
    ${select('Betrieb','sector',categories)}
    <label>Land und Ort<input name="area" required maxlength="85" pattern=".*\\S.*"></label>
    ${select('Wunschsortiment','range',options)}
    <label>Gewünschte Menge<input name="amount" required maxlength="70" placeholder="Zum Beispiel 20 kg pro Monat" pattern=".*\\S.*"></label>
   </form>`,`<p class="note">Lieferung und Export werden individuell geprüft.</p><button class="btn dark" form="tradeForm" type="submit">Anfrage prüfen</button>`);
  const form=q('#tradeForm');
  for(const [key,value] of Object.entries(tradeInput))form.elements.namedItem(key).value=value;
  form.addEventListener('submit',e=>{
    e.preventDefault();
    tradeInput=Object.fromEntries(new FormData(form));
    const {firm,area,sector,range,amount}=tradeInput;
    const message=[
      L('Grüezi mitenand','Hello,','Bonjour,','Buongiorno,'),'',
      L('Wir möchten Gruber Käse in unser Angebot aufnehmen.','We are interested in adding your cheeses to our range.','Nous aimerions proposer vos fromages à notre clientèle.','Vorremmo proporre i vostri formaggi alla nostra clientela.'),'',
      firm.trim()+' · '+tr(sector),area.trim(),tr(range)+' · '+amount.trim(),'',
      L('Welche Sorten und Mindestmengen bieten Sie an? Können Sie uns an diesem Standort beliefern und eine Offerte mit Lieferzeit und Transportkosten erstellen?',
        'Which cheeses and minimum quantities can you offer? Could you confirm whether you can supply this location and quote prices, lead times and shipping costs?',
        'Quelles variétés et quantités minimales proposez-vous ? Pouvez-vous livrer à cette adresse et nous indiquer vos tarifs, délais et frais de transport ?',
        'Quali varietà e quantità minime proponete? Potete consegnare in questa località e indicarci prezzi, tempi e spese di trasporto?'),'',
      L('Vielen Dank und freundliche Grüsse','Thank you and kind regards','Merci et meilleures salutations','Grazie e cordiali saluti')].join('\n');
    present('trade-review','Anfrage für den Fachhandel',`<div class="message" id="letter"></div><button class="under" data-do="copy">Anfragetext kopieren</button>`,
    `<p class="note">Du kannst den Entwurf in deiner E-Mail-App prüfen und selbst an info@kaeserei-grub.ch senden.</p><a class="btn dark" id="email">E-Mail-Entwurf öffnen</a><button class="under" id="editTrade">Angaben ändern</button>`);
    q('#letter').textContent=message;
    q('#email').href='mailto:info@kaeserei-grub.ch?subject='+encodeURIComponent(tr('Anfrage für den Fachhandel'))+'&body='+encodeURIComponent(message);
    q('#editTrade').onclick=tradeForm;
  });
}
q('#tradeOpen').onclick=tradeForm;
