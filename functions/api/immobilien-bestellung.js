// Public order intake for the existing Salisepp website.
// FormSubmit forwards the validated order to the owner's existing private mailbox.
// An acknowledged submission is NOT a bank receipt or a paid/fulfilled order.
const ENDPOINT = 'https://formsubmit.co/ajax/sepp@salisepp.ch';
const TERMS_VERSION = '2026-12-03-2';
const PREVIOUS_TERMS = '2026-12-03';
const MAX_BODY_BYTES = 16384;
const recentRequests = new Map();
const CACHE_MS = 60 * 60 * 1000;
const CATALOG = Object.freeze({
  wohnung: {name: 'Wohnung', amountCents: 59000, area: 120, panoramas: 12, scope: 'Eine Wohnung bis 120 m²; bis 12 Panorama-Standpunkte; Navigation, Logo/Kontakt und teilbarer Rundgang-Link.'},
  haus: {name: 'Einfamilienhaus', amountCents: 79000, area: 200, panoramas: 20, scope: 'Ein Einfamilienhaus bis 200 m²; bis 20 Standpunkte einschliesslich Eingang und ausgewählter Aussenbereiche; Navigation, Logo/Kontakt und teilbarer Rundgang-Link.'},
  praesentation: {name: 'Immobilienpräsentation · Basispaket', amountCents: 149000, area: 200, panoramas: 20, scope: 'Eine Immobilie bis 200 m²; bis 20 Standpunkte; eigene Objektseite mit geliefertem Logo; bis 10 Infopunkte aus gelieferten Informationen; Einbindung eines gelieferten Grundrisses. Zusätzliche Foto-/Videoleistungen nur nach separater Vereinbarung.'}
});

class InputError extends Error {}
function clean(value, label, max, required = true, multiline = false) {
  if (value === undefined || value === null) value = '';
  if (typeof value !== 'string') throw new InputError(`${label}: ungültige Angabe.`);
  const text = value.normalize('NFC').trim();
  const controls = multiline ? /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/ : /[\u0000-\u001f\u007f]/;
  if ((required && !text) || text.length > max || controls.test(text)) throw new InputError(`${label}: bitte prüfen.`);
  return text;
}
function group(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new InputError(`${label} fehlt.`);
  return value;
}
function address(value, label) {
  const input = group(value, label);
  const result = {
    street: clean(input.street, `${label}: Strasse`, 70),
    houseNumber: clean(input.houseNumber, `${label}: Hausnummer`, 16),
    postalCode: clean(input.postalCode, `${label}: Postleitzahl`, 4),
    city: clean(input.city, `${label}: Ort`, 35),
    country: clean(input.country, `${label}: Land`, 2)
  };
  if (!/^[1-9]\d{3}$/.test(result.postalCode) || result.country !== 'CH') throw new InputError('Bitte eine vollständige Schweizer Adresse angeben.');
  return result;
}
export function normalizeOrder(value) {
  const input = group(value, 'Bestellung');
  if (input._honey) throw new InputError('Die Bestellung konnte nicht übermittelt werden.');
  const orderId = clean(input.reference, 'Bestellnummer', 80);
  if (!/^S360-[A-Za-z0-9-]{8,74}$/.test(orderId)) throw new InputError('Ungültige Bestellnummer. Bitte laden Sie die Seite neu.');
  const packageId = clean(input.packageId, 'Paket', 24);
  const product = Object.hasOwn(CATALOG, packageId) ? CATALOG[packageId] : null;
  if (!product) throw new InputError('Bitte eines der drei Immobilienpakete auswählen.');
  if (input.paymentMethod !== 'bank') throw new InputError('TWINT ist noch nicht verfügbar. Bitte wählen Sie E-Banking.');
  const legacy = input.termsVersion === PREVIOUS_TERMS && input.withinRadius === true && input.scopeConfirmed === true;
  if (input.termsAccepted !== true || (input.termsVersion !== TERMS_VERSION && !legacy)) {
    throw new InputError('Bitte die Seite neu laden und die aktuellen Bestellbedingungen bestätigen.');
  }
  const c = group(input.customer, 'Kontakt');
  const contact = {
    name: clean(c.name, 'Name', 100),
    company: clean(c.company, 'Firma', 120, false),
    email: clean(c.email, 'E-Mail', 180),
    phone: clean(c.phone, 'Telefon', 30, false)
  };
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(contact.email)) throw new InputError('Bitte eine gültige E-Mail-Adresse angeben.');
  if (contact.phone && (!/^[+\d ()./-]+$/.test(contact.phone) || contact.phone.replace(/\D/g,'').length < 7 || contact.phone.replace(/\D/g,'').length > 15)) throw new InputError('Bitte die Telefonnummer prüfen.');
  const billing = address(input.customer, 'Rechnungsadresse');
  const property = address(input.property, 'Objektadresse');
  if (!Number.isFinite(input.property.area) || input.property.area < 1 || input.property.area > product.area) throw new InputError(`Dieses Paket gilt für höchstens ${product.area} m².`);
  property.area = input.property.area;
  return {
    orderId, packageId, amountCents: product.amountCents, paymentMethod: 'bank',
    contact, billing, property,
    preferredTiming: clean(input.preferredTiming, 'Terminwunsch', 120, false),
    notes: clean(input.notes, 'Weitere Angaben', 1200, false, true),
    termsAccepted: true, termsVersion: input.termsVersion
  };
}

function readableAddress(a) { return `${a.street} ${a.houseNumber}, ${a.postalCode} ${a.city}, ${a.country}`; }
export function buildMailPayload(order) {
  const product = CATALOG[order.packageId];
  const isTest = /^TEST(?:\b|[ _–-])/i.test(order.contact.name);
  return {
    _subject: `${isTest ? 'TEST – KEINE ECHTE BESTELLUNG | ' : 'Neue Immobilienbestellung | '}${order.orderId} | ${product.name}`,
    _replyto: order.contact.email, _template: 'table', _honey: '',
    _url: 'https://www.salisepp.ch/bestellen/',
    Bestellnummer: order.orderId,
    Art: isTest ? 'Interne technische Prüfung. Kein Auftrag, keine Leistung, kein Umsatz.' : 'Kostenpflichtige Onlinebestellung',
    Paket: product.name,
    Gesamtpreis_CHF: (product.amountCents / 100).toFixed(2),
    Zahlungsart: 'E-Banking / Swiss QR',
    Zahlungsstatus: 'OFFEN – Bankeingang prüfen. Diese Nachricht ist kein Zahlungsbeleg.',
    Zahlungsmitteilung: `Bestellung ${order.orderId}`,
    Name: order.contact.name, Firma: order.contact.company || 'Nicht angegeben',
    email: order.contact.email, Telefon: order.contact.phone || 'Nicht angegeben',
    Rechnungsadresse: readableAddress(order.billing), Objektadresse: readableAddress(order.property),
    Wohnflaeche_m2: String(order.property.area),
    Leistungsumfang: product.scope,
    Enthalten: 'Ein Aufnahmetermin; Bildbearbeitung mit Stativentfernung; eine gebündelte Korrekturrunde; 12 Monate Hosting ab Veröffentlichung; Schweizweit buchbar. Anfahrt bis 30 km ab Guntershausen inklusive; Mehrkosten für längere Anfahrten vor dem Termin separat vereinbaren.',
    Verlaengerung: 'Nur auf Wunsch CHF 100 pro Jahr; keine automatische Verlängerung.',
    Bestaetigungen: 'Bestellbedingungen akzeptiert. Kostenpflichtige Bestellung bestätigt.',
    Bestellbedingungen: `${order.termsVersion} | https://www.salisepp.ch/bestellen/bedingungen.html`,
    Terminwunsch: order.preferredTiming || 'Termin gemeinsam vereinbaren',
    Weitere_Angaben: order.notes || 'Keine',
    Zuordnung: 'Bei mehrfacher Übermittlung derselben Bestellnummer denselben Auftrag prüfen. Keine doppelte Zahlung anfordern.',
    Eingegangen_UTC: new Date().toISOString()
  };
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {status, headers: {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'}});
}
async function boundedJSON(request) {
  const declared = Number(request.headers.get('Content-Length') || 0);
  if (declared > MAX_BODY_BYTES) throw new InputError('Die Angaben sind zu lang. Bitte kürzen Sie den Freitext.');
  if (!request.body) throw new InputError('Die Bestellangaben fehlen.');
  const reader = request.body.getReader(), chunks = [];
  let bytes = 0;
  for (;;) {
    const {value, done} = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > MAX_BODY_BYTES) { await reader.cancel(); throw new InputError('Die Angaben sind zu lang.'); }
    chunks.push(value);
  }
  const joined = new Uint8Array(bytes);
  let offset = 0;
  for (const chunk of chunks) { joined.set(chunk, offset); offset += chunk.byteLength; }
  try { return JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(joined)); }
  catch { throw new InputError('Die Bestellangaben konnten nicht gelesen werden.'); }
}

export async function handleOrder(request, send = fetch, cache = recentRequests) {
  if (request.method !== 'POST') return json({success:false,error:'Bitte das Bestellformular verwenden.'}, 405);
  const target = new URL(request.url), origin = request.headers.get('Origin');
  const ownHost = target.hostname === 'www.salisepp.ch' || target.hostname === 'salisepp.ch' || /^(?:[a-z0-9-]+\.)?salisepp-ch\.pages\.dev$/.test(target.hostname);
  if (target.protocol !== 'https:' || !ownHost || origin !== target.origin) return json({success:false,error:'Bitte die Bestellung direkt auf salisepp.ch öffnen.'}, 403);
  if (!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type') || '')) return json({success:false,error:'Ungültiges Anfrageformat.'}, 415);
  let order;
  try { order = normalizeOrder(await boundedJSON(request)); }
  catch (error) { return json({success:false,error:error instanceof InputError ? error.message : 'Bitte prüfen Sie Ihre Angaben.'}, 400); }
  const fingerprint = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(order))))).map(b=>b.toString(16).padStart(2,'0')).join('');
  const now = Date.now();
  for (const [key, record] of cache) if (now - record.at > CACHE_MS) cache.delete(key);
  const previous = cache.get(order.orderId);
  if (previous) {
    if (previous.fingerprint !== fingerprint) return json({success:false,error:'Unter dieser Bestellnummer wurden bereits andere Angaben übermittelt. Bitte kontaktieren Sie uns mit der Bestellnummer.'}, 409);
    const stored = await previous.promise;
    return json(stored.body, stored.status);
  }
  // Best-effort duplicate coalescing for this Worker isolate. The mailbox reference
  // remains the authoritative order identifier across separate isolates/restarts.
  if (cache.size >= 500) cache.delete(cache.keys().next().value);
  const run = async () => {
    const controller = new AbortController();
    const timer = setTimeout(()=>controller.abort(), 28000);
    let deliveryCode = 'upstream_unavailable';
    try {
      const response = await send(ENDPOINT, {method:'POST', headers:{'Content-Type':'application/json','Accept':'application/json'}, signal:controller.signal, body:JSON.stringify(buildMailPayload(order))});
      deliveryCode = response.ok ? 'upstream_invalid_response' : `upstream_http_${response.status}`;
      const data = await response.json();
      if (response.ok) deliveryCode = 'upstream_rejected';
      if (!response.ok || !(data.success === true || data.success === 'true')) throw new Error('unconfirmed');
      return {status:200,body:{success:true,orderId:order.orderId,amountCents:order.amountCents,paymentStatus:'pending'}};
    } catch {
      return {status:502,body:{success:false,orderId:order.orderId,code:controller.signal.aborted ? 'upstream_timeout' : deliveryCode,error:'Die Übermittlung wurde nicht bestätigt. Bitte noch nicht bezahlen. Ihre Angaben und die Bestellnummer bleiben erhalten.'}};
    } finally { clearTimeout(timer); }
  };
  const promise = run();
  cache.set(order.orderId, {at:now,fingerprint,promise});
  const result = await promise;
  // Keep the uncertain result briefly to prevent immediate repeated sends. A
  // deliberate retry after one minute uses the same reference for manual matching.
  if (result.status !== 200) cache.set(order.orderId, {at:Date.now()-CACHE_MS+60000,fingerprint,promise});
  return json(result.body, result.status);
}
export function onRequest({request}) { return handleOrder(request); }
