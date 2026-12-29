'use strict';

(() => {
  // Determine the next calendar day at the dairy, including across daylight saving changes.
  function tomorrowInGrub(){
    const parts=new Intl.DateTimeFormat('en-GB',{
      timeZone:'Europe/Zurich',year:'numeric',month:'numeric',day:'numeric'
    }).formatToParts(new Date());
    const get=key=>Number(parts.find(p=>p.type===key).value);
    return new Date(Date.UTC(get('year'),get('month')-1,get('day')+1)).toISOString().slice(0,10);
  }

  // Keep the Swiss thousands separator and two decimal places in all four languages.
  function money(cents){
    const whole=String(Math.floor(cents/100)).replace(/\B(?=(\d{3})+(?!\d))/g,'’');
    return 'CHF '+whole+'.'+String(cents%100).padStart(2,'0');
  }
  const toCents=amount=>Math.round(Number(amount)*100);

  function openEnquiry(basket,cheeseId,company,example=false){
    const cheeses=products.filter(p=>p.id<9);
    const chosen=cheeses.find(p=>String(p.id)===cheeseId);
    const address=basket?'bestellung@kaeserei-grub.ch':'info@kaeserei-grub.ch';
    const title=basket?
      L('Geschenkkorb anfragen','Gift basket enquiry','Demande de panier gourmand','Richiedi un cesto regalo'):
      L('Degustation anfragen','Tasting enquiry','Demande de dégustation','Richiedi una degustazione');
    const subject=basket?
      L('Geschenkkorb zur Abholung in Grub','Gift basket for pickup in Grub','Panier gourmand à retirer à Grub','Cesto regalo da ritirare a Grub'):
      L('Käsedegustation in Grub','Cheese tasting in Grub','Dégustation de fromages à Grub','Degustazione di formaggi a Grub');
    const intro=basket?
      L('Wähle ein Budget pro Korb oder gib deinen eigenen Betrag ein.',
        'Choose a budget per basket or enter your own amount.',
        'Choisissez un budget par panier ou saisissez votre montant.',
        'Scegli un budget per cesto o inserisci il tuo importo.'):
      L('Frag die Käserei, ob du deine Lieblingssorten in Grub probieren kannst.',
        'Ask the dairy if you can taste your favourite cheeses in Grub.',
        'Demandez à la fromagerie si vous pouvez déguster vos fromages préférés à Grub.',
        'Chiedi al caseificio se puoi assaggiare i tuoi formaggi preferiti a Grub.');
    const count=basket?L('Anzahl Körbe','Baskets','Paniers','Cesti'):L('Personen','Guests','Personnes','Persone');
    const budget=L('Budget pro Korb','Budget per basket','Budget par panier','Budget per cesto');
    const total=L('Gesamtbudget','Total budget','Budget total','Budget totale');
    const privateLabel=L('Privat','Personal','Particulier','Privato');
    const businessLabel=L('Firma','Business','Entreprise','Azienda');
    const firm=L('Firmenname','Company name','Nom de l’entreprise','Nome azienda');
    const contact=L('Ansprechperson','Contact person','Personne de contact','Referente');
    const occasion=L('Anlass','Occasion','Occasion','Occasione');
    const greeting=L('Text für die Grusskarte','Gift card message','Message sur la carte','Dedica sul biglietto');
    const optional=L('optional','optional','facultatif','facoltativo');
    const date=basket?L('Abholdatum','Pickup date','Date de retrait','Data di ritiro'):
      L('Wunschdatum','Preferred date','Date souhaitée','Data desiderata');
    const cheese=L('Wunschsorte','Preferred cheese','Fromage souhaité','Formaggio preferito');
    const surprise=L('Empfehlung der Käserei','Dairy’s recommendation','Conseil de la fromagerie','Consiglio del caseificio');
    const note=L('Weitere Wünsche (optional)','Other requests (optional)','Autres souhaits (facultatif)','Altre richieste (facoltativo)');
    const hint=basket?
      L('Weitere Sorten oder Verpackung','Other cheeses or packaging','Autres fromages ou emballage','Altri formaggi o confezione'):
      L('Uhrzeit oder weitere Sorten','Preferred time or other cheeses','Heure souhaitée ou autres fromages','Orario preferito o altri formaggi');
    const disclaimer=basket?
      L('Das Budget ist ein Richtwert. Preis und Abholtermin bitte mit der Käserei klären.',
        'The budget is a guide. Please confirm the price and pickup date with the dairy.',
        'Budget indicatif. Prix et date de retrait à confirmer avec la fromagerie.',
        'Budget indicativo. Prezzo e data di ritiro da confermare con il caseificio.'):
      L('Ob eine Degustation möglich ist und wie viel sie kostet, klärst du direkt mit der Käserei.',
        'Please check with the dairy whether a tasting is possible and how much it would cost.',
        'Vérifiez avec la fromagerie si une dégustation est possible et à quel tarif.',
        'Chiedi direttamente al caseificio se è possibile organizzare una degustazione e a quale prezzo.');

    function edit(values={cheese:chosen?.id??''}){
      const business=(values.customer??(company?'company':'private'))==='company';
      const personal=[values.occasion,values.greeting,values.note].some(value=>value?.trim());
      const caption=label=>`<span>${label} <small>(${optional})</small></span>`;
      present('enquiry',title,`
        <div class="enquiryIntro">
          <img src="bilder/${basket?'geschenkidee-hd.webp':'theke.jpg'}" alt="" width="100" height="80">
          <p>${intro}</p>
        </div>
        <form id="enquiryForm" class="tradeform" autocomplete="off">
          ${basket?`<fieldset class="enquiryCustomer" aria-label="${L('Anfrage als','Enquiry type','Type de demande','Tipo di richiesta')}">
            <label><input type="radio" name="customer" value="private" ${business?'':'checked'}><span>${privateLabel}</span></label>
            <label><input type="radio" name="customer" value="company" ${business?'checked':''}><span>${businessLabel}</span></label>
          </fieldset>
          <fieldset id="enquiryCompany" aria-label="${businessLabel}" ${business?'':'disabled hidden'}>
            <label>${caption(firm)}<input name="firm" maxlength="90"></label>
            <label>${caption(contact)}<input name="contact" maxlength="90"></label>
          </fieldset>`:''}
          <div class="enquiryPair">
            <label>${count}<input type="number" inputmode="numeric" id="enquiryCount" name="count" value="${basket?1:2}" min="1" step="1" required></label>
            ${basket?`<label>${budget}<span class="enquiryMoney"><span>CHF</span>
              <input type="number" inputmode="decimal" id="enquiryBudget" name="budget" min="0.01" step="0.01" required></span></label>
            <div class="enquiryWide basketBudgets" role="group" aria-label="${budget}">
              ${[40,65,89,100].map(value=>`<button type="button" data-budget="${value}" aria-controls="enquiryBudget" aria-pressed="false" aria-label="${budget} · CHF ${value}">CHF ${value}</button>`).join('')}
            </div>`:''}
            <label class="${basket?'enquiryWide':''}">${date}<input name="date" type="date" min="${tomorrowInGrub()}" max="9999-12-31" required></label>
          </div>
          <label>${cheese}<span class="select"><select name="cheese">
            <option value="">${surprise}</option>
            ${cheeses.map(p=>`<option value="${p.id}">${tr(p.name)}</option>`).join('')}
          </select>${svg('down')}</span></label>
          ${basket?`<details class="basketPersonal"${personal?' open':''}>
            <summary>${caption(L('Grusskarte & Wünsche','Gift card & requests','Carte et souhaits','Biglietto e preferenze'))}${svg('down')}</summary>
            <label>${occasion}<input name="occasion" maxlength="80"></label>
            <label>${greeting}<textarea name="greeting" rows="2" maxlength="240"></textarea></label>`:''}
          <label>${note}<textarea name="note" rows="2" maxlength="300" placeholder="${hint}"></textarea></label>
          ${basket?'</details>':''}
        </form>`,
        `${basket?`<div class="enquiryTotal"><label for="enquiryTotal">${total}</label>
          <output id="enquiryTotal" for="enquiryCount enquiryBudget" aria-live="polite">CHF —</output></div>`:''}
        <p class="note">${disclaimer}</p><button class="btn dark" form="enquiryForm" type="submit">${tr('Anfrage prüfen')}</button>`);
      panel.classList.add('enquiryPanel');
      const form=q('#enquiryForm',panel);
      const day=form.elements.namedItem('date');
      function checkDate(){
        day.min=tomorrowInGrub();
        day.setCustomValidity(day.validity.rangeUnderflow?L('Bitte wähle ein Datum ab morgen.','Please choose tomorrow or a later date.','Choisissez une date à partir de demain.','Scegli una data da domani in poi.'):'');
      }
      day.addEventListener('input',checkDate);
      for(const [key,value] of Object.entries(values))form.elements.namedItem(key).value=value;
      if(basket){
        panel.classList.add('basketEnquiry');
        const fields=q('#enquiryCompany',form);
        const amount=form.elements.namedItem('count');
        const unit=form.elements.namedItem('budget');
        const output=q('#enquiryTotal',panel);
        const shortcuts=form.querySelectorAll('[data-budget]');
        for(const button of shortcuts)button.addEventListener('click',()=>{
          unit.value=button.dataset.budget;
          updateBudget();
        });
        function updateBudget(){
          unit.setCustomValidity('');
          for(const button of shortcuts)button.setAttribute('aria-pressed',String(unit.valueAsNumber===Number(button.dataset.budget)));
          const sum=amount.valueAsNumber*toCents(unit.value);
          const valid=amount.validity.valid&&unit.validity.valid;
          if(valid&&!Number.isSafeInteger(sum))unit.setCustomValidity(L('Bitte prüfe die Beträge.','Please check the amounts.','Veuillez vérifier les montants.','Controlla gli importi.'));
          output.value=valid&&unit.validity.valid?money(sum):'CHF —';
        }
        form.addEventListener('change',event=>{
          if(event.target.name==='customer')fields.disabled=fields.hidden=event.target.value!=='company';
        });
        amount.addEventListener('input',updateBudget);
        unit.addEventListener('input',updateBudget);
        updateBudget();
      }
      form.addEventListener('submit',event=>{
        event.preventDefault();
        checkDate();
        if(form.reportValidity())review(Object.fromEntries(new FormData(form)));
      });
    }

    function review(values){
      const selected=cheeses.find(p=>String(p.id)===values.cheese);
      const swissDate=values.date.split('-').reverse().join('.');
      const single=Number(values.count)===1;
      const isCompany=basket&&values.customer==='company';
      const mailSubject=isCompany?
        L('Firmengeschenke zur Abholung in Grub','Corporate gifts for pickup in Grub','Cadeaux d’entreprise à retirer à Grub','Regali aziendali da ritirare a Grub'):subject;
      const extra=(label,value)=>value?.trim()?[label+' · '+value.trim()]:[];
      const opening=basket?
        (single?
          L('Ich möchte gerne einen Geschenkkorb in Grub abholen.',
            'I’d like to pick up a gift basket in Grub.',
            'J’aimerais retirer un panier gourmand à Grub.',
            'Vorrei ritirare un cesto regalo a Grub.'):
          L('Ich möchte gerne mehrere Geschenkkörbe in Grub abholen.',
            'I’d like to pick up several gift baskets in Grub.',
            'J’aimerais retirer plusieurs paniers gourmands à Grub.',
            'Vorrei ritirare più cesti regalo a Grub.')):
        L('Wäre eine Käsedegustation bei Ihnen in Grub möglich?',
          'Would it be possible to taste some cheeses at your dairy in Grub?',
          'Serait-il possible de déguster des fromages dans votre fromagerie à Grub ?',
          'Sarebbe possibile degustare alcuni formaggi nel vostro caseificio a Grub?');
      const question=basket?
        L('Welche Zusammenstellung könnten Sie mir zu welchem Preis anbieten? Passt der Abholtermin?',
          'What could you include, what would it cost and would the pickup date work?',
          'Quelle sélection pourriez-vous proposer et à quel prix ? La date de retrait vous convient-elle ?',
          'Quale selezione potreste proporre e a quale prezzo? La data di ritiro va bene?'):
        L('Welche Sorten stehen zur Auswahl? Wie viel würde eine Degustation kosten und wann wäre sie möglich?',
          'Which cheeses would be available to taste, at what time and at what price?',
          'Quels fromages proposez-vous à la dégustation, à quelle heure et à quel prix ?',
          'Quali formaggi si potrebbero assaggiare, a che ora e a quale prezzo?');
      const message=[
        L('Grüezi mitenand','Hello,','Bonjour,','Buongiorno,'),'',opening,'',
        ...(basket?[L('Anfrage','Enquiry','Demande','Richiesta')+' · '+(isCompany?businessLabel:privateLabel)]:[]),
        ...(isCompany?[...extra(firm,values.firm),...extra(contact,values.contact)]:[]),
        date+' · '+swissDate,
        count+' · '+Number(values.count),
        ...(basket?[budget+' · '+money(toCents(values.budget)),total+' · '+money(Number(values.count)*toCents(values.budget))]:[]),
        cheese+' · '+(selected?tr(selected.name):surprise),
        ...(basket?[...extra(occasion,values.occasion),...extra(greeting,values.greeting)]:[]),
        ...(values.note.trim()?['',values.note.trim()]:[]),
        '',question,'',L('Vielen Dank und freundliche Grüsse','Thank you and kind regards','Merci et meilleures salutations','Grazie e cordiali saluti')
      ].join('\n');
      const draftNote=L('Du entscheidest in deiner E-Mail-App, ob du die Anfrage sendest.',
        'You can review and send the enquiry in your email app.',
        'Vous pourrez relire et envoyer la demande dans votre messagerie.',
        'Puoi controllare e inviare la richiesta nella tua app di posta.');
      present('enquiry-review',L('Deine Anfrage','Your enquiry','Votre demande','La tua richiesta'),
        `<div class="enquiryRecipient">
          <h3>${mailSubject}</h3>
          <span>${L('An','To','À','A')} · ${address}</span>
        </div>
        <div class="message" id="letter"></div>
        <button class="under" data-do="copy" aria-live="polite">${tr('Anfragetext kopieren')}</button>`,
        `<p class="note">${draftNote}</p>
        <a class="btn dark" id="email">${tr('E-Mail-Entwurf öffnen')}</a>
        <button class="under" id="editEnquiry">${tr('Angaben ändern')}</button>`);
      panel.classList.add('enquiryPanel');
      q('#letter',panel).textContent=message;
      q('#email',panel).href='mailto:'+address+'?subject='+encodeURIComponent(mailSubject)+'&body='+encodeURIComponent(message);
      q('#editEnquiry',panel).addEventListener('click',()=>edit(values));
    }
    if(example)edit({customer:'company',cheese:'4',count:'30',budget:'65'});else edit();
  }

  document.addEventListener('graf:example',()=>openEnquiry(true,'4',true,true));
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-enquiry="basket"],[data-enquiry="tasting"]');
    if(!button||button.matches(':disabled,[aria-disabled="true"]'))return;
    event.preventDefault();
    openEnquiry(button.dataset.enquiry==='basket',button.dataset.cheese,button.dataset.company==='true');
  });
})();
