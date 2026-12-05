// Same-origin gateway to the existing private Salisepp order store.
// Keep SALISEPP_ORDERS_SERVICE_TOKEN only in the Cloudflare encrypted runtime secrets.
// The private store owns durable idempotency. An order acknowledgement never proves payment.
const ENDPOINT = 'https://salisepp-group-control-center.biottoslaedeli.chatgpt.site/api/property-orders';
const TERMS_VERSION = '2026-12-03-2';
const PREVIOUS_TERMS = '2026-12-03';
const MAX_BODY_BYTES = 16384;
const CATALOG = Object.freeze({
  wohnung: {name: 'Wohnung', amountCents: 118000, area: 120, panoramas: 12, scope: 'Eine Wohnung bis 120 m²; bis 12 Panorama-Standpunkte; Navigation, Logo/Kontakt und teilbarer Rundgang-Link.'},
  haus: {name: 'Einfamilienhaus', amountCents: 158000, area: 200, panoramas: 20, scope: 'Ein Einfamilienhaus bis 200 m²; bis 20 Standpunkte einschliesslich Eingang und ausgewählter Aussenbereiche; Navigation, Logo/Kontakt und teilbarer Rundgang-Link.'},
  praesentation: {name: 'Immobilienpräsentation · Basispaket', amountCents: 298000, area: 200, panoramas: 20, scope: 'Eine Immobilie bis 200 m²; bis 20 Standpunkte; eigene Objektseite mit geliefertem Logo; bis 10 Infopunkte aus gelieferten Informationen; Einbindung eines gelieferten Grundrisses. Zusätzliche Foto-/Videoleistungen nur nach separater Vereinbarung.'}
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

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {status, headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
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

export async function handleOrder(request, env = {}, send = fetch) {
  const target = new URL(request.url);
  const ownHost = target.hostname === 'www.salisepp.ch' || target.hostname === 'salisepp.ch' || /^(?:[a-z0-9-]+\.)?salisepp-ch\.pages\.dev$/.test(target.hostname);
  if (target.protocol !== 'https:' || !ownHost) return json({success:false,error:'Bitte die Bestellung direkt auf salisepp.ch öffnen.'}, 403);
  const serviceToken = typeof env.SALISEPP_ORDERS_SERVICE_TOKEN === 'string' ? env.SALISEPP_ORDERS_SERVICE_TOKEN.trim() : '';
  if (request.method === 'GET') return json({acceptingOrders:Boolean(serviceToken)});
  if (request.method !== 'POST') return json({success:false,error:'Bitte das Bestellformular verwenden.'}, 405);
  if (request.headers.get('Origin') !== target.origin) return json({success:false,error:'Bitte die Bestellung direkt auf salisepp.ch öffnen.'}, 403);
  if (!serviceToken) return json({success:false,code:'orders_unavailable',error:'Onlinebestellungen sind vorübergehend nicht verfügbar. Es wurde keine Bestellung übermittelt. Bitte noch nicht bezahlen.'}, 503);
  if (!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type') || '')) return json({success:false,error:'Ungültiges Anfrageformat.'}, 415);
  let input, order;
  try { input = await boundedJSON(request); order = normalizeOrder(input); }
  catch (error) { return json({success:false,error:error instanceof InputError ? error.message : 'Bitte prüfen Sie Ihre Angaben.'}, 400); }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await send(ENDPOINT, {
      method:'POST', redirect:'error',
      headers:{'Content-Type':'application/json','Accept':'application/json','OAI-Sites-Authorization':`Bearer ${serviceToken}`},
      signal:controller.signal, body:JSON.stringify(input)
    });
    const result = await response.json();
    if (response.ok && result.success === true && result.orderId === order.orderId && result.amountCents === order.amountCents && result.paymentStatus === 'pending') {
      return json({success:true,orderId:order.orderId,amountCents:order.amountCents,paymentStatus:'pending'});
    }
    if (response.status === 409) return json({success:false,orderId:order.orderId,code:'order_conflict',error:'Unter dieser Bestellnummer wurden bereits andere Angaben übermittelt. Bitte kontaktieren Sie uns mit der Bestellnummer und bezahlen Sie noch nicht.'},409);
    throw new Error('Order not confirmed');
  } catch {
    return json({success:false,orderId:order.orderId,code:controller.signal.aborted?'storage_timeout':'storage_unconfirmed',error:'Die Speicherung wurde nicht bestätigt. Bitte noch nicht bezahlen. Ihre Angaben und die Bestellnummer bleiben erhalten.'},502);
  } finally { clearTimeout(timer); }
}
export function onRequest({request, env}) { return handleOrder(request, env); }
