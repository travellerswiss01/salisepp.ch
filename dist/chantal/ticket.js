/* A front-end walkthrough. Only the sample price belongs to this tab. */
window.ChantalTicket = (() => {
  'use strict';
  const { t } = window.Stage;
  const film = t('Konzertfilm','Concert film','Film du concert','Film del concerto');
  const demo = t('Vorschau','Preview','Aperçu','Anteprima');
  const priceKey = 'chantal.demo.ticket.price';
  function parsePrice(value) {
    if (typeof value !== 'string' && typeof value !== 'number') return null;
    const raw = String(value).trim().replace(',', '.');
    if (!/^\d{1,4}(?:\.\d{1,2})?$/.test(raw) || Number(raw) < 0.01) return null;
    return Number(raw).toFixed(2);
  }
  let price = '17.50';
  try { price = parsePrice(sessionStorage.getItem(priceKey)) || price; } catch {}
  function getPrice() { return price; }
  function setPrice(value) {
    const parsed = parsePrice(value);
    if (!parsed) return false;
    price = parsed;
    try { sessionStorage.setItem(priceKey, price); } catch {}
    for (const amount of document.querySelectorAll('[data-ct-price]')) amount.textContent = price;
    return true;
  }
  const tick = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m4 12 5 5L20 6"/></svg>';

  function pass(compact = false) {
    return `<span class="ct-pass">
      <span class="ct-art">
        <span class="ct-label">Chantal Largier</span>
        <span class="ct-title">Touched</span>
        <span class="ct-sub">${t('Konzertaufnahme · Online','Concert recording · Online','Concert enregistré · En ligne','Registrazione · Online')}</span>
      </span>
      <span class="ct-stub">
        <span class="ct-label">${t('Online-Ticket','Online ticket','Billet en ligne','Biglietto online')}</span>
        <span class="ct-price"><span class="ct-label">CHF</span><span data-ct-price>${price}</span></span>
        <span class="ct-action">${compact ? t('1 × Zugang','1 × Access','1 × Accès','1 × Accesso') : t('Ticket wählen','Select ticket','Choisir','Scegli')}</span>
      </span>
    </span>`;
  }

  function card() {
    return `<section class="ct-feature" aria-labelledby="ct-film">
      <div class="ct-heading">
        <span class="ct-label">${t('Für zu Hause','At home','À la maison','A casa')}</span>
        <h2 id="ct-film">${film}</h2>
      </div>
      <div class="ct-offer">
        <button type="button" class="ct-launch" aria-haspopup="dialog" aria-describedby="ct-info">${pass()}</button>
        <p id="ct-info">${t('Kaufvorschau · Beispielpreis, keine Abbuchung','Preview · Example price, no charge','Aperçu · Prix indicatif, aucun débit','Anteprima · Prezzo di esempio, nessun addebito')}</p>
      </div>
    </section>`;
  }

  function choice(icon, name) {
    return `<button type="button" class="ct-option" aria-pressed="false">
      <svg aria-hidden="true" viewBox="0 0 24 24">${icon}</svg>${name}${tick}
    </button>`;
  }

  function openPreview() {
    const sheet = document.createElement('dialog');
    sheet.className = 'ct-sheet';
    sheet.setAttribute('aria-labelledby', 'ct-heading');
    sheet.setAttribute('aria-describedby', 'ct-note');
    sheet.innerHTML = `<div class="ct-bar">
        <span class="ct-label">${film} · ${demo}</span>
        <button type="button" class="ct-close">${t('Schliessen','Close','Fermer','Chiudi')}</button>
      </div>
      <h2 id="ct-heading">${t('Dein Ticket','Your ticket','Ton billet','Il tuo biglietto')}</h2>
      ${pass(true)}
      <div class="ct-steps">
        <div class="ct-total">
          <span>${t('1 × Online-Zugang','1 × Online access','1 × Accès en ligne','1 × Accesso online')}</span>
          <strong>CHF <span data-ct-price>${price}</span></strong>
        </div>
        <fieldset>
          <legend>${t('Zahlungsart','Payment method','Mode de paiement','Metodo di pagamento')}</legend>
          <div class="ct-choices">
            ${choice('<rect x="6" y="2" width="12" height="20" rx="2"/><path d="m9 10 2 2 4-4M11 18h2"/>','TWINT')}
            ${choice('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',t('Karte','Card','Carte','Carta'))}
          </div>
        </fieldset>
        <p id="ct-note">${t('Nur zum Testen. Keine Abbuchung, keine Zahlungsdaten.','Demo only. No charge or payment details.','Démonstration sans débit ni données de paiement.','Solo una prova. Nessun addebito, nessun dato di pagamento.')}</p>
        <button type="button" class="ct-go" disabled>${t('Testzugang öffnen','Try access','Tester l’accès','Prova l’accesso')}</button>
      </div>`;
    document.body.append(sheet);
    const go = sheet.querySelector('.ct-go');
    const choices = sheet.querySelectorAll('.ct-option');
    for (const option of choices) option.onclick = () => {
      for (const item of choices) item.setAttribute('aria-pressed', String(item === option));
      go.disabled = false;
    };
    go.onclick = () => {
      sheet.querySelector('.ct-steps').innerHTML = `
        <div class="ct-confirm" role="status">${tick}${t('Testzugang bereit','Preview ready','Aperçu prêt','Anteprima pronta')}</div>
        <p id="ct-note">${t('Die Vorschau ist kostenlos. Du hast kein Ticket gekauft.','This preview is free. No ticket was purchased.','Cet aperçu est gratuit. Aucun billet acheté.','Anteprima gratuita. Nessun biglietto acquistato.')}</p>
        <button type="button" class="ct-go">${t('Zum Video «Touched»','Go to “Touched”','Voir « Touched »','Vai a «Touched»')}</button>`;
      const watch = sheet.querySelector('.ct-go');
      watch.onclick = () => {
        sheet.close();
        document.dispatchEvent(new CustomEvent('chantal-touched'));
      };
      watch.focus({preventScroll:true});
    };
    const close = () => sheet.close();
    sheet.querySelector('.ct-close').onclick = close;
    window.addEventListener('popstate', close);
    sheet.addEventListener('close', () => {
      window.removeEventListener('popstate',close);
      sheet.remove();
    }, {once:true});
    sheet.showModal();
  }
  document.addEventListener('click', event => {
    if (event.target.closest('.ct-launch') && !document.querySelector('.ct-sheet[open]')) openPreview();
  });
  return { card, getPrice, setPrice };
})();
