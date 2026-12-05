import { PAYMENT_CONFIG } from './payment-config.mjs?v=2';

export const PACKAGES = Object.freeze({
  wohnung: Object.freeze({ id: 'wohnung', name: 'Wohnung', amountCents: 118000, areaMax: 120, panoramas: 12, features: ['Bis 120 m² und 12 Panoramastandpunkte', 'Abgestimmte Innenräume', 'Navigation, Logo und Kontaktangaben', 'Teilbarer Link zu Ihrem Rundgang'] }),
  haus: Object.freeze({ id: 'haus', name: 'Einfamilienhaus', amountCents: 158000, areaMax: 200, panoramas: 20, features: ['Bis 200 m² und 20 Panoramastandpunkte', 'Mehrere Etagen sowie Eingang und ausgewählte Aussenbereiche', 'Navigation, Logo und Kontaktangaben', 'Teilbarer Link zu Ihrem Rundgang'] }),
  praesentation: Object.freeze({ id: 'praesentation', name: 'Immobilienpräsentation · Basispaket', amountCents: 298000, areaMax: 200, panoramas: 20, features: ['Bis 200 m² und 20 Panoramastandpunkte', 'Hausrundgang mit Eingang und ausgewählten Aussenbereichen', 'Eigene Immobilienseite mit Ihrem Logo', 'Bis zu 10 anklickbare, von Ihnen gelieferte Informationen', 'Einbindung eines vorhandenen Grundrisses'] })
});

const STORAGE_KEY = 'salisepp-property-order-v1';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const FORM_NAMES = ['packageId', 'name', 'company', 'email', 'phone', 'street', 'houseNumber', 'postalCode', 'city', 'sameAddress', 'propertyStreet', 'propertyHouseNumber', 'propertyPostalCode', 'propertyCity', 'area', 'preferredTiming', 'notes', 'paymentMethod'];
const CHECKBOX_NAMES = new Set(['sameAddress']);
const REFERENCE_PATTERN = /^S360-\d{8}-[A-F0-9]{12}$/;

export function formatMoney(amountCents) {
  return 'CHF ' + new Intl.NumberFormat('de-CH', { minimumFractionDigits: amountCents % 100 ? 2 : 0, maximumFractionDigits: 2 }).format(amountCents / 100);
}

export function createOrderReference(randomSource = globalThis.crypto, date = new Date()) {
  if (!randomSource || typeof randomSource.getRandomValues !== 'function') throw new Error('Eine sichere Bestellnummer konnte nicht erstellt werden. Bitte verwenden Sie einen aktuellen Browser.');
  const datePart = date.toISOString().slice(0, 10).replaceAll('-', '');
  const bytes = new Uint8Array(6);
  randomSource.getRandomValues(bytes);
  return 'S360-' + datePart + '-' + [...bytes].map(value => value.toString(16).padStart(2, '0')).join('').toUpperCase();
}

function clean(value, maxLength) {
  return String(value || '').trim().replace(/\r\n?/g, '\n').slice(0, maxLength);
}

export function makeOrder(draft, reference, now = new Date().toISOString()) {
  const address = prefix => ({ street: clean(draft[prefix ? 'propertyStreet' : 'street'], 70), houseNumber: clean(draft[prefix ? 'propertyHouseNumber' : 'houseNumber'], 16), postalCode: clean(draft[prefix ? 'propertyPostalCode' : 'postalCode'], 10), city: clean(draft[prefix ? 'propertyCity' : 'city'], 35), country: 'CH' });
  return {
    reference,
    createdAt: now,
    packageId: draft.packageId,
    customer: { name: clean(draft.name, 100), company: clean(draft.company, 120), email: clean(draft.email, 180), phone: clean(draft.phone, 30), ...address('') },
    property: { ...(draft.sameAddress ? address('') : address('property')), area: Number(draft.area) },
    preferredTiming: clean(draft.preferredTiming, 120),
    notes: clean(draft.notes, 1200),
    paymentMethod: draft.paymentMethod === 'twint' ? 'twint' : 'bank',
    termsVersion: PAYMENT_CONFIG.termsVersion,
    termsAccepted: false
  };
}

export function validateOrder(order) {
  if (!order || !PACKAGES[order.packageId] || !REFERENCE_PATTERN.test(order.reference || '')) return 'Bitte wählen Sie ein gültiges Paket und prüfen Sie Ihre Angaben.';
  const pkg = PACKAGES[order.packageId];
  if (!order.customer || !order.property) return 'Bitte ergänzen Sie Ihre Kontakt- und Immobiliendaten.';
  if (!order.customer.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(order.customer.email || '')) return 'Bitte geben Sie Ihren Namen und eine gültige E-Mail-Adresse an.';
  for (const address of [order.customer, order.property]) {
    if (!address.street || !address.houseNumber || !/^\d{4}$/.test(address.postalCode || '') || !address.city || address.country !== 'CH') return 'Bitte ergänzen Sie die vollständige Schweizer Adresse.';
  }
  if (!Number.isInteger(order.property.area) || order.property.area < 1 || order.property.area > pkg.areaMax) return 'Dieses Paket umfasst höchstens ' + pkg.areaMax + ' m². Bitte prüfen Sie die Fläche oder fragen Sie eine individuelle Offerte an.';
  if (order.customer.phone) {
    const digits = order.customer.phone.replace(/\D/g, '');
    if (!/^[+\d ()./-]+$/.test(order.customer.phone) || digits.length < 7 || digits.length > 15) return 'Bitte geben Sie eine gültige Telefonnummer an oder lassen Sie das Feld leer.';
  }
  if (!['bank', 'twint'].includes(order.paymentMethod)) return 'Bitte wählen Sie eine verfügbare Zahlungsart.';
  return '';
}

export function isConfirmedResponse(response, result, expectedOrder) {
  const confirmed = response?.ok === true && result?.success === true;
  if (!confirmed || !expectedOrder || !PACKAGES[expectedOrder.packageId]) return false;
  return result.orderId === expectedOrder.reference && result.amountCents === PACKAGES[expectedOrder.packageId].amountCents && result.paymentStatus === 'pending';
}

export function beginSubmission(state) {
  if (!state?.order || state.phase === 'submitting' || state.phase === 'confirmation' || state.delivery === 'confirmed') return { accepted: false, state };
  if (validateOrder(state.order) || state.order.termsAccepted !== true) return { accepted: false, state };
  return { accepted: true, state: { ...state, phase: 'submitting', delivery: 'pending', attempts: (state.attempts || 0) + 1 } };
}

export function settleSubmission(state, confirmed) {
  if (state?.phase !== 'submitting') return state;
  return { ...state, phase: confirmed ? 'confirmation' : 'review', delivery: confirmed ? 'confirmed' : 'unconfirmed' };
}

export function buildTwintUrl(packageId, reference, config = PAYMENT_CONFIG.twint) {
  if (!config?.enabled || !PACKAGES[packageId] || !REFERENCE_PATTERN.test(reference || '')) return null;
  try {
    const url = new URL(config.links?.[packageId] || '');
    if (url.protocol !== 'https:' || !['buy.stripe.com', 'checkout.stripe.com'].includes(url.hostname) || url.username || url.password || url.port || !/^\/[A-Za-z0-9_/-]+$/.test(url.pathname)) return null;
    url.searchParams.set('client_reference_id', reference);
    return url.href;
  } catch { return null; }
}

export function orderPayload(order) {
  const pkg = PACKAGES[order.packageId];
  if (validateOrder(order) || order.termsAccepted !== true) throw new Error('Ungültige Bestellung.');
  const address = value => value.street + ' ' + value.houseNumber + ', ' + value.postalCode + ' ' + value.city + ', CH';
  return {
    Bestellnummer: order.reference,
    Bestellart: 'Kostenpflichtige Bestellung – Immobilienrundgang',
    Zahlungsstatus: 'OFFEN – diese Nachricht ist kein Zahlungsnachweis',
    Paket: pkg.name,
    Gesamtpreis: formatMoney(pkg.amountCents),
    Waehrung: 'CHF',
    Preis_in_Rappen: String(pkg.amountCents),
    Zahlungsart: order.paymentMethod === 'twint' ? 'TWINT' : 'E-Banking / Swiss QR-Rechnung',
    Leistungsumfang: pkg.features.join('; '),
    Inklusive: 'Ein Aufnahmetermin; Bildbearbeitung und Stativentfernung; eine gebündelte Korrekturrunde; 12 Monate Hosting; Anfahrt bis 30 km ab Guntershausen',
    Hosting_danach: 'Nur auf Wunsch CHF 200 pro Jahr; keine automatische Verlängerung',
    Zusatzleistungen: 'Nicht bestellt. Vor der Ausführung separat zu vereinbaren.',
    Name: order.customer.name,
    Firma: order.customer.company || 'Nicht angegeben',
    email: order.customer.email,
    Telefon: order.customer.phone || 'Nicht angegeben',
    Rechnungsadresse: address(order.customer),
    Immobilienadresse: address(order.property),
    Flaeche: order.property.area + ' m²',
    Wunschtermin: order.preferredTiming || 'Wird persönlich vereinbart',
    Hinweise: order.notes || 'Keine weiteren Angaben',
    Bestellbedingungen: 'Akzeptiert, Stand ' + order.termsVersion,
    Erstellt_am: order.createdAt,
    _subject: 'Salisepp 360 | BESTELLUNG ' + order.reference + ' | ' + pkg.name,
    _replyto: order.customer.email,
    _template: 'table',
    _honey: ''
  };
}

export function restoreState(raw, now = Date.now()) {
  try {
    const state = JSON.parse(raw);
    if (state?.version !== 1 || !Number.isFinite(state.savedAt) || now - state.savedAt > SESSION_TTL_MS || state.savedAt > now + 60000) return null;
    if (state.order && validateOrder(state.order)) return null;
    if (state.order && state.reference !== state.order.reference) return null;
    if (state.phase === 'submitting' || state.delivery === 'pending') return { ...state, phase: 'review', delivery: 'unconfirmed' };
    if (!['details', 'review', 'confirmation'].includes(state.phase)) return null;
    if (state.phase !== 'details' && !state.order) return null;
    if (state.phase === 'confirmation' && (state.delivery !== 'confirmed' || !state.order.termsAccepted)) return null;
    return state;
  } catch { return null; }
}

const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

// Explicit package links take precedence only over an unsubmitted draft.
export function selectPackageForDraft(state, urlPackage) {
  if (!state || !Object.hasOwn(PACKAGES, urlPackage) || state.attempts > 0 || ['confirmed','unconfirmed','pending'].includes(state.delivery)) return state;
  const selected = state.draft?.packageId || state.order?.packageId;
  if (!selected || selected === urlPackage) return state;
  return { ...state, draft: { ...state.draft, packageId: urlPackage }, reference: '', order: null, phase: 'details', delivery: 'not_sent', attempts: 0, lastError: '' };
}
// Do not unlock a reference if an earlier transmission might have succeeded.
export function canEditAfterRejection(response, result, hadUnconfirmedAttempt) {
  if (hadUnconfirmedAttempt || result?.success !== false) return false;
  return [400, 403, 405, 415].includes(response?.status) || (response?.status === 503 && result.code === 'orders_unavailable');
}
function initialiseCheckout() {
  const $ = id => document.getElementById(id);
  const form = $('order-form');
  if (!form) return;
  const reviewForm = $('review-form');
  const controls = form.elements;
  let state = { version: 1, phase: 'details', delivery: 'not_sent', attempts: 0, reference: '', draft: null, order: null, savedAt: Date.now() };
  let qrSvg = '', slipSvg = '', qrPromise = Promise.resolve();
  let storageAvailable = true;
  let readiness = 'checking', checkingReadiness = false;

  function persist() {
    state.savedAt = Date.now();
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {
      storageAvailable = false;
      $('restore-notice').textContent = 'Ihr Browser erlaubt keine Zwischenspeicherung. Lassen Sie diesen Tab bis zum Abschluss geöffnet und speichern Sie anschliessend die Bestellbestätigung.';
      $('restore-notice').hidden = false;
    }
  }

  function readDraft() {
    const draft = {};
    for (const name of FORM_NAMES) draft[name] = CHECKBOX_NAMES.has(name) ? controls.namedItem(name).checked : controls.namedItem(name).value;
    return draft;
  }

  function applyDraft(draft) {
    if (!draft || typeof draft !== 'object') return;
    for (const name of FORM_NAMES) {
      if (!(name in draft)) continue;
      const field = controls.namedItem(name);
      if (CHECKBOX_NAMES.has(name)) field.checked = draft[name] === true;
      else if (['packageId', 'paymentMethod'].includes(name)) field.value = String(draft[name]);
      else field.value = String(draft[name] ?? '');
    }
    if (!PACKAGES[controls.packageId.value]) controls.packageId.value = 'wohnung';
  }

  function setStep(phase, focus = false) {
    const actual = phase === 'submitting' ? 'review' : phase;
    document.body.dataset.checkoutStep = actual;
    $('details-panel').hidden = actual !== 'details';
    $('review-panel').hidden = actual !== 'review';
    $('checkout-layout').hidden = actual === 'confirmation';
    $('confirmation-panel').hidden = actual !== 'confirmation';
    $('availability-notice').hidden = actual === 'confirmation' || readiness === 'ready';
    $('page-intro').hidden = actual === 'confirmation';
    const order = ['details', 'review', 'confirmation'];
    for (const step of document.querySelectorAll('[data-step]')) {
      if (step.dataset.step === actual) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
      step.classList.toggle('completed', order.indexOf(step.dataset.step) < order.indexOf(actual));
    }
    if (focus) {
      const heading = $(actual === 'details' ? 'details-title' : actual === 'review' ? 'review-title' : 'confirmation-title');
      if (actual === 'details') form.querySelector('input').focus(); else heading.focus();
      $('steps').scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }

  function syncFields() {
    const pkg = PACKAGES[controls.packageId.value] || PACKAGES.wohnung;
    controls.area.max = String(pkg.areaMax);
    $('area-help').textContent = pkg.name + ': bis ' + pkg.areaMax + ' m².';
    $('summary-title').textContent = pkg.name;
    $('summary-price').textContent = formatMoney(pkg.amountCents);
    $('summary-features').replaceChildren(...pkg.features.map(text => { const li = document.createElement('li'); li.textContent = text; return li; }));
    const hidden = controls.sameAddress.checked;
    $('property-address').hidden = hidden;
    for (const input of $('property-address').querySelectorAll('input')) { input.disabled = hidden; input.required = !hidden; }
    const twintAvailable = Boolean(buildTwintUrl(pkg.id, 'S360-20261203-000000000000'));
    const twintRadio = form.querySelector('[name=paymentMethod][value=twint]');
    twintRadio.disabled = !twintAvailable;
    $('twint-option').classList.toggle('unavailable', !twintAvailable);
    $('twint-help').textContent = twintAvailable ? 'Sicher mit Ihrer TWINT-App bezahlen.' : 'TWINT wird freigeschaltet.';
    if (!twintAvailable && controls.paymentMethod.value === 'twint') controls.paymentMethod.value = 'bank';
  }

  function addressLines(value, withName = false) {
    return [withName && value.company, withName && value.name, value.street + ' ' + value.houseNumber, value.postalCode + ' ' + value.city, 'Schweiz'].filter(Boolean).join('\n');
  }

  function orderSummaryMarkup(order, includeTotal = true) {
    const pkg = PACKAGES[order.packageId];
    const part = (title, text) => '<section class="review-section"><h3>' + escapeHtml(title) + '</h3><p>' + escapeHtml(text) + '</p></section>';
    return part('Ihr Paket', pkg.name + '\n' + pkg.features.join('\n')) +
      part('Kontakt und Rechnungsadresse', addressLines(order.customer, true) + '\n' + order.customer.email + (order.customer.phone ? '\n' + order.customer.phone : '')) +
      part('Immobilie', addressLines(order.property) + '\nFläche: ' + order.property.area + ' m²\nSchweizweit buchbar. Allfällige Mehrkosten für längere Anfahrten werden separat vereinbart.') +
      part('Zeitraum und Hinweise', (order.preferredTiming || 'Aufnahmetermin wird persönlich vereinbart.') + (order.notes ? '\n' + order.notes : '')) +
      part('Zahlung und Hosting', (order.paymentMethod === 'twint' ? 'TWINT' : 'E-Banking / Swiss QR-Rechnung') + '\n12 Monate Hosting inklusive. Verlängerung nur auf Wunsch: CHF 200 pro Jahr.\nZusatzleistungen werden vor der Ausführung separat vereinbart.') +
      (includeTotal ? '<div class="review-total"><span>Gesamtpreis, einmalig</span><strong>' + escapeHtml(formatMoney(pkg.amountCents)) + '</strong></div>' : '');
  }

  function renderReview() {
    $('review-content').innerHTML = orderSummaryMarkup(state.order);
    $('terms-total').textContent = formatMoney(PACKAGES[state.order.packageId].amountCents);
    $('accept-terms').checked = state.order.termsAccepted === true;
    $('edit-order').disabled = state.attempts > 0;
    $('place-order').textContent = state.delivery === 'unconfirmed' ? 'Bestellung mit gleicher Nummer erneut senden' : 'Kostenpflichtig bestellen';
    $('place-order').disabled = state.phase === 'submitting';
    $('submit-status').textContent = state.delivery === 'unconfirmed' ? 'Zahlung weiterhin offen. Bestellnummer: ' + state.reference : '';
    $('submission-error').hidden = !['unconfirmed','rejected'].includes(state.delivery);
    if (state.delivery === 'unconfirmed') renderUnconfirmed();
    else if (state.delivery === 'rejected') $('submission-error').textContent = (state.lastError || 'Die Bestellung wurde nicht angenommen.') + ' Sie können Ihre Angaben bearbeiten oder erneut bestellen. Bitte noch nicht bezahlen.';
  }

  function renderUnconfirmed() {
    const error = $('submission-error');
    error.replaceChildren();
    for (const text of ['Die Übermittlung wurde nicht bestätigt. Bitte noch nicht bezahlen.', state.lastError ? 'Rückmeldung: ' + state.lastError : '', 'Möglicherweise ist die Bestellung bereits angekommen. Ihre Angaben und die Bestellnummer ' + state.reference + ' bleiben deshalb erhalten. Sie können dieselbe Bestellung erneut senden; eine neue Bestellnummer wird dabei nicht erstellt.'].filter(Boolean)) {
      const p = document.createElement('p'); p.textContent = text; error.append(p);
    }
    const contact = document.createElement('p');
    contact.append('Bei Unsicherheit schreiben Sie uns mit dieser Bestellnummer an ');
    const link = document.createElement('a'); link.href = 'mailto:sepp@salisepp.ch?subject=' + encodeURIComponent('Bestellstatus ' + state.reference); link.textContent = 'sepp@salisepp.ch'; contact.append(link, '.'); error.append(contact);
    error.hidden = false;
  }

  function buildPaymentInput(order) {
    // Payer information is optional in the Swiss QR. Omitting it avoids QR
    // truncation for long company/person names; the payer's bank provides it.
    return { ...PAYMENT_CONFIG.bank, amountCents: PACKAGES[order.packageId].amountCents, orderReference: order.reference };
  }

  async function renderConfirmation(focus = false) {
    const order = state.order, pkg = PACKAGES[order.packageId];
    $('confirmed-reference').textContent = order.reference;
    $('confirmed-total').textContent = formatMoney(pkg.amountCents);
    $('confirmed-order-content').innerHTML = orderSummaryMarkup(order, false);
    $('bank-iban').textContent = PAYMENT_CONFIG.bank.iban.match(/.{1,4}/g).join(' ');
    $('bank-amount').textContent = formatMoney(pkg.amountCents);
    $('bank-reference').textContent = order.reference;
    const twintUrl = order.paymentMethod === 'twint' ? buildTwintUrl(order.packageId, order.reference) : null;
    $('bank-payment').hidden = Boolean(twintUrl);
    $('twint-payment').hidden = !twintUrl;
    $('confirmation-intro').textContent = twintUrl ? 'Ihre Bestellung wurde übermittelt. Die Zahlung ist noch offen. Schliessen Sie die Zahlung auf der TWINT-Zahlungsseite ab.' : 'Ihre Bestellung wurde übermittelt. Die Zahlung ist noch offen. Überweisen Sie den Betrag mit der QR-Rechnung oder den untenstehenden Angaben.';
    if (twintUrl) $('twint-pay-link').href = twintUrl;
    if (order.paymentMethod === 'twint' && !twintUrl) $('confirmation-intro').textContent = 'Ihre Bestellung wurde übermittelt. Der TWINT-Link ist derzeit nicht verfügbar. Sie können dieselbe Bestellung per E-Banking bezahlen. Bitte bezahlen Sie nur einmal.';
    setStep('confirmation', focus);
    $('confirmed-order-content').closest('details').open = false;
    $('download-qr').disabled = true;
    qrPromise = (async () => {
      try {
        const { createSwissQrSvg, createPaymentSlipSvg } = await import('../swiss-qr.mjs');
        qrSvg = createSwissQrSvg(buildPaymentInput(order));
        slipSvg = createPaymentSlipSvg(buildPaymentInput(order));
        $('swiss-qr').innerHTML = qrSvg;
        $('print-slip').innerHTML = '<p class="separation-note">Vor der Einzahlung abzutrennen</p>' + slipSvg;
        $('download-qr').disabled = false;
        document.body.classList.remove('qr-unavailable');
      } catch {
        qrSvg = ''; slipSvg = '';
        $('swiss-qr').textContent = 'Der QR-Code konnte nicht geladen werden. Nutzen Sie bitte die Zahlungsangaben daneben.';
        $('print-slip').replaceChildren();
        document.body.classList.add('qr-unavailable');
      }
    })();
    await qrPromise;
    return twintUrl;
  }

  function download(name, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = name; document.body.append(anchor); anchor.click(); anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  function confirmationDocument() {
    const order = state.order, pkg = PACKAGES[order.packageId];
    const bank = PAYMENT_CONFIG.bank;
    return '<!doctype html><html lang="de-CH"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bestellung ' + escapeHtml(order.reference) + ' · Salisepp 360</title><style>@page{size:A4;margin:14mm 12mm}*{box-sizing:border-box}body{font:16px/1.5 Arial,sans-serif;color:#07112d;margin:32px auto;padding:0 20px;max-width:850px}h1{font-size:28px;line-height:1.2}.meta{border-block:1px solid #d6dce8;padding:16px 0}.review-section{border-top:1px solid #d6dce8;padding:14px 0}.review-section h3{margin:0 0 6px;font-size:16px}.review-section p{white-space:pre-line;margin:0;font-size:14px}.slip{margin-top:24px}.slip svg{display:block;width:100%;height:auto}.note{font-size:13px;color:#405069}@media print{body{margin:0;padding:0;max-width:none;font-size:10pt}h1{font-size:19pt}.review-section{padding:9px 0}.review-section p{font-size:9pt}.slip{width:210mm;margin-left:-12mm;break-inside:avoid}.slip svg{width:210mm;height:105mm}.print-button{display:none}}</style><body><p>SALISEPP 360 · IMMOBILIEN</p><h1>Bestellbestätigung</h1><p class="meta"><strong>' + escapeHtml(order.reference) + '</strong><br>' + escapeHtml(formatMoney(pkg.amountCents)) + ' · Zahlung offen</p><p>Die Bestellung wurde übermittelt. Dieses Dokument bestätigt keinen Zahlungseingang. Bitte bezahlen Sie nur einmal.</p>' + orderSummaryMarkup(order, false) + '<section class="review-section"><h3>Zahlungsangaben</h3><p>' + escapeHtml(bank.creditor.name + '\n' + bank.creditor.street + ' ' + bank.creditor.houseNumber + '\n' + bank.creditor.postalCode + ' ' + bank.creditor.city + '\nIBAN: ' + bank.iban.match(/.{1,4}/g).join(' ') + '\nBetrag: ' + formatMoney(pkg.amountCents) + '\nMitteilung: ' + order.reference) + '</p></section><p>Den Aufnahmetermin vereinbaren wir persönlich. Kontakt: sepp@salisepp.ch.</p><p class="note">Bestellbedingungen akzeptiert, Stand ' + escapeHtml(order.termsVersion) + '. Keine automatische Hosting-Verlängerung.</p>' + (slipSvg ? '<div class="slip"><p class="note">Vor der Einzahlung abzutrennen</p>' + slipSvg + '</div>' : '') + '</body></html>';
  }

  form.addEventListener('input', event => {
    if (state.attempts > 0 || state.phase === 'confirmation') return;
    for (const input of form.querySelectorAll('input,textarea')) input.setCustomValidity('');
    state.draft = readDraft(); state.phase = 'details';
    $('details-error').hidden = true;
    syncFields(); persist();
  });
  form.addEventListener('change', () => { if (!state.attempts) { syncFields(); state.draft = readDraft(); persist(); } });

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (state.attempts > 0 || controls._honey.value) return;
    syncFields();
    for (const input of form.querySelectorAll('input[required]')) {
      if (!['checkbox', 'radio'].includes(input.type)) input.setCustomValidity(input.value.trim() ? '' : 'Bitte füllen Sie dieses Feld aus.');
    }
    if (!form.reportValidity()) return;
    try {
      if (!state.reference) state.reference = createOrderReference();
      state.draft = readDraft();
      const order = makeOrder(state.draft, state.reference);
      const error = validateOrder(order);
      if (error) throw new Error(error);
      if (order.paymentMethod === 'twint' && !buildTwintUrl(order.packageId, order.reference)) throw new Error('TWINT ist für dieses Paket noch nicht verfügbar. Bitte wählen Sie E-Banking.');
      state.order = order; state.phase = 'review'; state.delivery = 'not_sent';
      persist(); renderReview(); setStep('review', true);
    } catch (error) {
      $('details-error').textContent = error.message || 'Bitte prüfen Sie Ihre Angaben.'; $('details-error').hidden = false;
    }
  });

  $('edit-order').addEventListener('click', () => {
    if (state.attempts > 0) return;
    state.phase = 'details'; if (state.order) state.order.termsAccepted = false;
    persist(); setStep('details', true);
  });

  reviewForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (state.phase === 'submitting' || state.delivery === 'confirmed' || controls._honey.value) return;
    if (!reviewForm.reportValidity() || !state.order) return;
    state.order.termsAccepted = $('accept-terms').checked;
    if (state.order.paymentMethod === 'twint' && !buildTwintUrl(state.order.packageId, state.reference)) {
      $('submit-status').textContent = 'TWINT ist momentan nicht verfügbar. Bitte wählen Sie E-Banking, bevor Sie bestellen.';
      return;
    }
    const hadUnconfirmedAttempt = state.delivery === 'unconfirmed' || state.attempts > 0;
    const transition = beginSubmission(state);
    if (!transition.accepted) { $('submit-status').textContent = 'Bitte prüfen Sie die Angaben und bestätigen Sie die Bestellbedingungen.'; return; }
    state = transition.state; persist();
    $('place-order').disabled = true; $('edit-order').disabled = true; $('accept-terms').disabled = true; $('clear-session').disabled = true;
    reviewForm.setAttribute('aria-busy', 'true'); $('submission-error').hidden = true;
    $('submit-status').textContent = 'Ihre Bestellung wird übermittelt. Bitte warten Sie und lassen Sie diese Seite geöffnet.';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), PAYMENT_CONFIG.submissionTimeoutMs);
    const slowNotice = setTimeout(() => { $('submit-status').textContent = 'Die Übermittlung dauert etwas länger. Ihre Bestellnummer ist ' + state.reference + '. Bitte warten Sie noch.'; }, 12000);
    let confirmed = false, rejected = false;
    try {
      const response = await fetch(PAYMENT_CONFIG.orderEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...state.order, _honey: '' }), signal: controller.signal });
      const result = await response.json();
      confirmed = isConfirmedResponse(response, result, state.order);
      rejected = !confirmed && canEditAfterRejection(response, result, hadUnconfirmedAttempt);
      if (!confirmed && typeof result?.code === 'string') console.warn('Order delivery:', result.code);
      state.lastError = confirmed ? '' : typeof result?.error === 'string' ? result.error.slice(0, 240) : '';
    } catch { confirmed = false; state.lastError = ''; }
    finally {
      clearTimeout(timeout); clearTimeout(slowNotice);
      state = settleSubmission(state, confirmed);
      if (rejected) state = { ...state, phase: 'review', delivery: 'rejected', attempts: 0 };
      persist();
      $('place-order').disabled = false; $('accept-terms').disabled = false; $('clear-session').disabled = false; reviewForm.removeAttribute('aria-busy');
    }
    if (confirmed) {
      const twintUrl = await renderConfirmation(true);
      if (twintUrl) window.location.assign(twintUrl);
    } else { renderReview(); setStep('review'); $('submission-error').scrollIntoView({ block: 'nearest', behavior: 'instant' }); void checkReadiness(); }
  });

  for (const button of document.querySelectorAll('[data-copy]')) button.addEventListener('click', async () => {
    if (state.delivery !== 'confirmed') return;
    const value = button.dataset.copy === 'iban' ? PAYMENT_CONFIG.bank.iban : button.dataset.copy === 'amount' ? (PACKAGES[state.order.packageId].amountCents / 100).toFixed(2) : state.reference;
    try { await navigator.clipboard.writeText(value); $('copy-status').textContent = 'Kopiert.'; }
    catch { $('copy-status').textContent = 'Kopieren wurde vom Browser nicht erlaubt. Bitte markieren und kopieren Sie die angezeigte Angabe.'; }
  });

  $('download-qr').addEventListener('click', async () => { await qrPromise; if (state.delivery === 'confirmed' && slipSvg) download('Salisepp-QR-' + state.reference + '.svg', slipSvg, 'image/svg+xml;charset=utf-8'); });
  $('print-confirmation').addEventListener('click', async () => { await qrPromise; if (state.delivery === 'confirmed') { const details = $('confirmed-order-content').closest('details'); details.open = true; window.print(); } });
  $('download-confirmation').addEventListener('click', async () => { await qrPromise; if (state.delivery === 'confirmed') download('Salisepp-Bestellung-' + state.reference + '.html', confirmationDocument(), 'text/html;charset=utf-8'); });

  $('clear-session').addEventListener('click', () => {
    if (state.phase === 'submitting') return;
    const message = state.attempts > 0 ? 'Gespeicherte Angaben in diesem Tab löschen? Bereits übermittelte Bestellungen bleiben bestehen und werden dadurch nicht storniert. Speichern Sie Ihre Bestellübersicht vorher.' : 'Gespeicherte Angaben in diesem Tab löschen?';
    if (!window.confirm(message)) return;
    try { sessionStorage.removeItem(STORAGE_KEY); } catch { /* The in-memory copy is still cleared below. */ }
    state = { version: 1, phase: 'details', delivery: 'not_sent', attempts: 0, reference: '', draft: null, order: null, savedAt: Date.now() };
    form.reset(); reviewForm.reset(); qrSvg = ''; slipSvg = '';
    if (Object.hasOwn(PACKAGES, urlPackage)) controls.packageId.value = urlPackage;
    $('swiss-qr').replaceChildren(); $('print-slip').replaceChildren(); $('confirmed-order-content').replaceChildren();
    $('confirmed-reference').textContent = ''; $('confirmed-total').textContent = ''; $('bank-reference').textContent = ''; $('bank-amount').textContent = ''; $('twint-pay-link').removeAttribute('href');
    $('review-content').replaceChildren(); $('submission-error').hidden = true; $('details-error').hidden = true;
    syncFields(); state.draft = readDraft(); persist(); setStep('details', true);
    void checkReadiness();
    $('restore-notice').textContent = 'Die gespeicherten Angaben in diesem Tab wurden gelöscht. Bereits übermittelte Bestellungen bleiben bestehen.';
    $('restore-notice').hidden = false;
  });

  try {
    const restored = restoreState(sessionStorage.getItem(STORAGE_KEY));
    if (restored) state = restored;
  } catch { storageAvailable = false; }
  const urlPackage = new URL(window.location.href).searchParams.get('paket');
  state = selectPackageForDraft(state, urlPackage);
  if (state.draft) applyDraft(state.draft);
  else if (Object.hasOwn(PACKAGES, urlPackage)) controls.packageId.value = urlPackage;
  const newOrderButton = document.createElement('button');
  newOrderButton.type = 'button'; newOrderButton.className = 'text-button'; newOrderButton.textContent = 'Neue Bestellung beginnen';
  newOrderButton.addEventListener('click', () => $('clear-session').click());
  document.querySelector('.confirmation-actions')?.append(newOrderButton);
  syncFields();
  if (!state.draft) state.draft = readDraft();
  if (state.delivery === 'confirmed') {
    renderConfirmation(false);
  } else if (state.order && state.phase === 'review') {
    renderReview(); setStep('review');
    $('restore-notice').textContent = 'Ihre bisherige Bestellung wurde in diesem Tab wiederhergestellt. Bestellnummer: ' + state.reference + (state.attempts > 0 && Object.hasOwn(PACKAGES, urlPackage) && urlPackage !== state.order.packageId ? '. Vor einer neuen Paketbestellung muss der bisherige Bestellstatus geklärt werden.' : '');
    $('restore-notice').hidden = false;
  } else setStep('details');
  if (!storageAvailable) {
    $('restore-notice').textContent = 'Ihr Browser erlaubt keine Zwischenspeicherung. Lassen Sie diesen Tab bis zum Abschluss geöffnet und speichern Sie anschliessend die Bestellbestätigung.';
    $('restore-notice').hidden = false;
  }
  // A status check is informative; the order POST is the authoritative result.
  // Never show payment instructions without a matching durable order acknowledgement.
  const availabilityNotice = $('availability-notice');
  const continueButton = form.querySelector('button[type="submit"]');
  const availabilityMessage = document.createElement('span');
  availabilityMessage.setAttribute('role','status');
  const retryAvailability = document.createElement('button');
  retryAvailability.type = 'button'; retryAvailability.className = 'text-button';
  retryAvailability.textContent = 'Verbindung erneut prüfen'; retryAvailability.hidden = true;
  retryAvailability.style.display = 'block'; retryAvailability.style.minHeight = '44px';
  availabilityNotice.removeAttribute('role');
  availabilityNotice.replaceChildren(availabilityMessage, retryAvailability);
  continueButton.disabled = false;
  if (state.phase !== 'confirmation') $('place-order').disabled = false;
  for (const fieldset of form.querySelectorAll('fieldset')) fieldset.disabled = false;
  async function checkReadiness() {
    if (checkingReadiness || state.phase === 'confirmation') return;
    checkingReadiness = true;
    readiness = 'checking';
    availabilityNotice.hidden = false;
    availabilityMessage.textContent = 'Verbindung zum Bestellserver wird geprüft …';
    retryAvailability.disabled = true;
    retryAvailability.hidden = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(PAYMENT_CONFIG.orderEndpoint, { headers:{Accept:'application/json'}, cache:'no-store', signal:controller.signal });
      const result = await response.json();
      readiness = response.ok && result?.acceptingOrders === true ? 'ready' : response.ok && result?.acceptingOrders === false ? 'unavailable' : 'unknown';
    } catch { readiness = 'unknown'; }
    finally {
      clearTimeout(timeout);
      checkingReadiness = false;
      availabilityNotice.hidden = state.phase === 'confirmation' || readiness === 'ready';
      availabilityMessage.textContent = readiness === 'ready' ? '' : readiness === 'unavailable'
        ? 'Der Bestellserver meldet eine vorübergehende Störung. Ihre Angaben können Sie ausfüllen und prüfen. Bezahlen Sie erst nach bestätigter Bestellung.'
        : 'Die Serververbindung konnte nicht geprüft werden. Ihre Angaben bleiben erhalten. Prüfen Sie die Verbindung erneut oder versuchen Sie die Bestellung im letzten Schritt.';
      retryAvailability.hidden = readiness === 'ready';
      retryAvailability.disabled = false;
    }
  }
  retryAvailability.addEventListener('click', () => void checkReadiness());
  window.addEventListener('online', () => void checkReadiness());
  window.addEventListener('pageshow', event => { if (event.persisted) void checkReadiness(); });
  void checkReadiness();
}
if (typeof document !== 'undefined') initialiseCheckout();
