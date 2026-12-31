'use strict';

(() => {
  function today(){
    const parts=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zurich',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    return ['year','month','day'].map(k=>parts.find(p=>p.type===k).value).join('-');
  }

  function service(type){
    const tour=type==='tour', platter=type==='platter';
    const address=tour?'info@kaeserei-grub.ch':'bestellung@kaeserei-grub.ch';
    const title=platter?L('Käseplatte vorbestellen','Pre-order a cheese platter','Précommander un plateau','Prenota un tagliere'):
      tour?L('Käsereibesichtigung','Visit the dairy','Visite de la fromagerie','Visita al caseificio'):
      L('Joghurt anfragen','Yogurt enquiry','Demande de yogourts','Informazioni sugli yogurt');
    const subject=platter?L('Anfrage zur Käseplatte in Grub','Cheese platter enquiry in Grub','Demande de plateau de fromages à Grub','Richiesta di un tagliere di formaggi a Grub'):
      tour?L('Anfrage zur Käsereibesichtigung in Grub','Dairy tour enquiry in Grub','Demande de visite de la fromagerie à Grub','Richiesta di visita al caseificio di Grub'):
      L('Joghurt im Chääs-Lädeli','Yogurt at the Chääs-Lädeli','Yogourts au Chääs-Lädeli','Yogurt al Chääs-Lädeli');
    const intro=platter?L('Für wie viele Gäste dürfen wir eine Käseplatte zur Abholung in Grub zusammenstellen?',
      'How many guests will share your cheese platter for pickup in Grub?',
      'Pour combien de personnes souhaitez-vous un plateau à retirer à Grub?',
      'Per quante persone desideri un tagliere da ritirare a Grub?'):
      tour?L('Frag uns, ob und wann ihr die Käserei in Grub besuchen könnt.',
        'Ask us if and when you can visit the dairy in Grub.',
        'Demandez-nous si une visite de la fromagerie à Grub est possible et à quelle date.',
        'Chiedici se e quando è possibile visitare il caseificio di Grub.'):
      L('Frag direkt im Chääs-Lädeli nach dem aktuellen Joghurtangebot.',
        'Ask the shop about the yogurt range available today.',
        'Demandez à la boutique quels yogourts sont disponibles en ce moment.',
        'Chiedi al negozio quali yogurt sono disponibili al momento.');
    const persons=L('Personen','Guests','Personnes','Persone');
    const date=platter?L('Abholdatum','Pickup date','Date de retrait','Data di ritiro'):L('Wunschdatum','Preferred date','Date souhaitée','Data desiderata');
    const occasion=L('Anlass','Course','Service','Portata');
    const choices=[L('Apéro','Aperitif','Apéritif','Aperitivo'),L('Dessert','Dessert','Dessert','Dessert'),L('Hauptgang','Main course','Plat principal','Piatto principale')];
    const questions=[
      L('Welche Joghurtsorten bieten Sie zurzeit an und wie viel kosten sie?',
        'Which yogurt flavours are currently available and how much do they cost?',
        'Quels parfums de yogourt proposez-vous actuellement et à quel prix?',
        'Quali gusti di yogurt sono disponibili al momento e a che prezzo?'),
      L('Welche Joghurtsorten bieten Sie zurzeit an?',
        'Which yogurt flavours are currently available?',
        'Quels parfums de yogourt proposez-vous actuellement?',
        'Quali gusti di yogurt sono disponibili al momento?'),
      L('Wie viel kosten Ihre Joghurts und welche Bechergrössen gibt es?',
        'What are your yogurt prices and pot sizes?',
        'Quels sont les prix et les formats de vos yogourts?',
        'Quali sono i prezzi e i formati dei vostri yogurt?')
    ];
    const topics=[L('Sorten und Preise','Flavours and prices','Parfums et prix','Gusti e prezzi'),L('Aktuelle Sorten','Current flavours','Parfums disponibles','Gusti disponibili'),L('Preise und Bechergrössen','Prices and pot sizes','Prix et formats','Prezzi e formati')];
    const amount=L('Gewünschte Menge','Desired quantity','Quantité souhaitée','Quantità desiderata');
    const optional=L('optional','optional','facultatif','facoltativo');
    const label=name=>`<span>${name} <small>(${optional})</small></span>`;
    const select=(name,text,items)=>`<label>${text}<span class="select"><select name="${name}">${items.map((item,i)=>`<option value="${i}">${item}</option>`).join('')}</select>${svg('down')}</span></label>`;
    const people=`<div class="enquiryPair">
      <label>${persons}<input name="count" type="number" inputmode="numeric" min="1" step="1" required value="${platter?4:2}"></label>
      <label>${tour?label(date):date}<input name="date" type="date" min="${today()}" max="9999-12-31" ${platter?'required':''}></label>
    </div>`;
    const hint=platter?L('Lieblingssorten oder gewünschte Abholzeit','Favourite cheeses or pickup time','Fromages préférés ou heure de retrait','Formaggi preferiti o orario di ritiro'):
      tour?L('Uhrzeit oder Sprache der Führung','Preferred time or language','Horaire ou langue de la visite','Orario o lingua della visita'):
      L('Lieblingssorte oder Abholtag','Favourite flavour or pickup day','Parfum préféré ou date de retrait','Gusto preferito o giorno di ritiro');
    const pick=platter?select('occasion',occasion,choices):
      tour?`<label class="tourTasting"><input type="checkbox" name="tasting"><span>${L('Auch eine Degustation anfragen','Ask about a tasting too','Demander aussi une dégustation','Richiedi anche una degustazione')}</span></label>`:
      select('topic',L('Was möchtest du wissen?','What would you like to know?','Que souhaitez-vous savoir?','Che cosa ti interessa?'),topics)+
        `<label>${label(amount)}<input name="amount" maxlength="60" placeholder="${L('Zum Beispiel 6 Becher','For example, 6 pots','Par exemple, 6 pots','Per esempio, 6 vasetti')}"></label>`;
    const note=L('Wünsche','Requests','Souhaits','Preferenze');
    const preview=L('Anfrage ansehen','Preview enquiry','Aperçu de la demande','Anteprima della richiesta');
    present('service',title,`<p class="serviceIntro">${intro}</p>
      <form class="tradeform" id="enquiryForm">
        ${tour||platter?people:''}${pick}
        <label>${label(note)}<textarea name="note" rows="2" maxlength="240" placeholder="${hint}"></textarea></label>
      </form>
      <details class="servicePreview">
        <summary>${preview}</summary>
        <p>${L('An','To','À','A')} · ${address}</p>
        <div class="message" id="letter"></div>
        <button type="button" class="under" data-do="copy" aria-live="polite">${tr('Anfragetext kopieren')}</button>
      </details>`,
      `<p class="note">${L('Unverbindliche Anfrage. Erst in deiner E-Mail-App tippst du auf «Senden».',
         'This is a non-binding enquiry. Tap Send in your email app to send it.',
         'Demande sans engagement. Vous choisissez de l’envoyer dans votre messagerie.',
         'Richiesta senza impegno. Decidi tu se inviarla dalla tua app di posta.')}</p>
      <a class="btn dark" id="email" tabindex="0">${L('Weiter zur E-Mail','Continue to email','Continuer par e-mail','Continua via e-mail')}</a>`);
    panel.classList.add('enquiryPanel','servicePanel');
    const form=q('#enquiryForm',panel),mail=q('#email',panel),copy=q('[data-do="copy"]',panel);
    function refresh(){
      const day=form.elements.namedItem('date');
      if(day){
        day.min=today();
        day.setCustomValidity(day.validity.rangeUnderflow?L('Bitte wähle heute oder ein späteres Datum.','Choose today or a later date.','Choisissez aujourd’hui ou une date ultérieure.','Scegli oggi o una data successiva.'):'');
      }
      const data=Object.fromEntries(new FormData(form));
      const opening=platter?L('Ich würde gerne eine Käseplatte in Grub abholen. Welche Auswahl könnten Sie mir zu welchem Preis anbieten?',
        'I would like to pick up a cheese platter in Grub. What selection and price could you offer?',
        'Je souhaite retirer un plateau de fromages à Grub. Quels fromages pourriez-vous proposer et à quel prix?',
        'Vorrei ritirare un tagliere di formaggi a Grub. Quale selezione potreste offrirmi e a quale prezzo?'):
        tour?L('Wäre eine Besichtigung Ihrer Käserei möglich? Welche Termine und Preise könnten Sie uns anbieten?',
          'Would it be possible to visit your dairy? What dates and prices could you offer?',
          'Serait-il possible de visiter votre fromagerie? Quelles dates et quels tarifs proposez-vous?',
          'Sarebbe possibile visitare il vostro caseificio? Quali date e tariffe proponete?'):questions[data.topic];
      const details=[];
      if(data.count)details.push(persons+' · '+Number(data.count));
      if(data.date)details.push(date+' · '+data.date.split('-').reverse().join('.'));
      if(platter)details.push(occasion+' · '+choices[data.occasion]);
      if(data.tasting)details.push(L('Könnten wir auch Käse degustieren?','Could we also taste some cheese?','Pourrions-nous aussi déguster vos fromages?','Potremmo anche degustare i vostri formaggi?'));
      if(data.amount?.trim())details.push(amount+' · '+data.amount.trim());
      if(data.note.trim())details.push(note+' · '+data.note.trim());
      const message=[L('Grüezi mitenand','Hello,','Bonjour,','Buongiorno,'),opening,details.join('\n'),L('Vielen Dank und freundliche Grüsse','Thank you and kind regards','Merci et meilleures salutations','Grazie e cordiali saluti')].filter(Boolean).join('\n\n');
      q('#letter',panel).textContent=message;
      copy.textContent=tr('Anfragetext kopieren');
      const valid=form.matches(':valid');
      copy.disabled=!valid;
      if(valid)mail.href='mailto:'+address+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(message);
      else mail.removeAttribute('href');
      mail.setAttribute('role',valid?'link':'button');
    }
    form.oninput=form.onchange=refresh;
    form.onsubmit=e=>{e.preventDefault();mail.click()};
    mail.addEventListener('keydown',e=>{
      if(!mail.hasAttribute('href')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();mail.click()}
    });
    mail.onclick=e=>{refresh();if(!form.reportValidity())e.preventDefault()};
    refresh();
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-enquiry="platter"],[data-enquiry="tour"],[data-enquiry="yogurt"]');
    if(!button||button.matches(':disabled,[aria-disabled="true"]'))return;
    event.preventDefault();
    service(button.dataset.enquiry);
  });
})();

