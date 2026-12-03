/*
 * Salisepp Swiss QR payment display. Browser-local, with no network calls.
 * SIX QR-bill Implementation Guidelines v2.4 (valid 2026-11-14):
 * https://www.six-group.com/dam/download/banking-services/standardization/qr-bill/ig-qr-bill-v2.4-en.pdf
 * Normal CH/LI IBAN + NON; order reference goes into additional information.
 * This module generates payment instructions; it does not confirm payment.
 */
import qrcode from './vendor/qrcode-generator.mjs';

const encoder = new TextEncoder();
qrcode.stringToBytes = value => Array.from(encoder.encode(value));

const SAFE_CHARACTERS = /^[\u0020-\u007e\u00a0-\u017f\u0218-\u021b\u20ac]*$/u;
const COUNTRY_CODES = new Set(('AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW').split(' '));

function field(value, name, maximum, required = true) {
  if (value === undefined || value === null) value = '';
  if (typeof value !== 'string') throw new TypeError(`${name}: Text erwartet.`);
  const normalized = value.normalize('NFC');
  if (!SAFE_CHARACTERS.test(normalized)) throw new Error(`${name}: unzulässiges Zeichen oder Zeilenumbruch.`);
  const result = normalized.trim();
  if (required && !result) throw new Error(`${name} fehlt.`);
  if (result.length > maximum) throw new Error(`${name}: höchstens ${maximum} Zeichen.`);
  return result;
}

function address(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError(`${label} fehlt.`);
  const result = {
    name: field(value.name, `${label}: Name`, 70),
    street: field(value.street, `${label}: Strasse`, 70, false),
    houseNumber: field(value.houseNumber, `${label}: Hausnummer`, 16, false),
    postalCode: field(value.postalCode, `${label}: Postleitzahl`, 16),
    city: field(value.city, `${label}: Ort`, 35),
    country: field(value.country, `${label}: Land`, 2).toUpperCase()
  };
  if (!COUNTRY_CODES.has(result.country)) throw new Error(`${label}: ungültiger ISO-Ländercode.`);
  return result;
}

function normalSwissIban(value) {
  if (typeof value !== 'string' || /[\r\n]/.test(value)) throw new Error('Ungültige IBAN.');
  const iban = value.replace(/ /g, '').toUpperCase();
  if (!/^(CH|LI)\d{7}[A-Z0-9]{12}$/.test(iban)) throw new Error('Eine Schweizer oder Liechtensteiner IBAN wird benötigt.');
  const sequence = (iban.slice(4) + iban.slice(0, 4)).replace(/[A-Z]/g, c => String(c.charCodeAt(0) - 55));
  let remainder = 0;
  for (const digit of sequence) remainder = (remainder * 10 + Number(digit)) % 97;
  if (remainder !== 1) throw new Error('Die IBAN-Prüfziffer ist ungültig.');
  const iid = Number(iban.slice(4, 9));
  if (iid >= 30000 && iid <= 31999) throw new Error('QR-IBAN benötigt eine QRR-Referenz und wird hier nicht unterstützt.');
  return iban;
}

export function getPaymentDetails(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('Zahlungsangaben fehlen.');
  if (input.currency !== undefined && input.currency !== 'CHF') throw new Error('Diese Zahlungsanweisung unterstützt nur CHF.');
  const amountCents = input.amountCents;
  if (!Number.isSafeInteger(amountCents) || amountCents < 1 || amountCents > 99999999999) {
    throw new Error('Der Betrag muss als positive ganze Anzahl Rappen übergeben werden.');
  }
  const orderReference = field(input.orderReference, 'Bestellreferenz', 80);
  if (!/^[A-Za-z0-9][A-Za-z0-9/_-]*$/.test(orderReference)) throw new Error('Ungültige Bestellreferenz.');
  const iban = normalSwissIban(input.iban);
  return Object.freeze({
    iban,
    formattedIban: iban.match(/.{1,4}/g).join(' '),
    creditor: Object.freeze(address(input.creditor, 'Zahlungsempfänger')),
    debtor: input.debtor ? Object.freeze(address(input.debtor, 'Zahlende Person')) : null,
    amountCents,
    amount: `${Math.floor(amountCents / 100)}.${String(amountCents % 100).padStart(2, '0')}`,
    currency: 'CHF',
    orderReference,
    message: `Bestellung ${orderReference}`,
    referenceType: 'NON'
  });
}

function addressLines(value) {
  return value ? ['S', value.name, value.street, value.houseNumber, value.postalCode, value.city, value.country] : Array(7).fill('');
}

function payloadFor(payment) {
  const lines = [
    'SPC', '0200', '1', payment.iban,
    ...addressLines(payment.creditor),
    ...Array(7).fill(''),
    payment.amount, payment.currency,
    ...addressLines(payment.debtor),
    'NON', '', payment.message, 'EPD'
  ];
  const payload = lines.join('\r\n');
  // Conservatively enforce both the SIX character limit and the byte capacity.
  if (payload.length > 997 || encoder.encode(payload).length > 997) throw new Error('Die Zahlungsdaten sind für einen Swiss QR-Code zu lang.');
  return payload;
}

export function createSwissQRPayload(input) {
  return payloadFor(getPaymentDetails(input));
}

function escapeXml(value) {
  return String(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[character]));
}

function matrixFor(payment) {
  const qr = qrcode(0, 'M');
  qr.addData(payloadFor(payment), 'Byte');
  qr.make();
  const size = qr.getModuleCount();
  if (size > 117) throw new Error('Die Zahlungsdaten überschreiten Swiss QR-Version 25.');
  const paths = [];
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (!qr.isDark(row, col)) continue;
      const start = col;
      while (col + 1 < size && qr.isDark(row, col + 1)) col++;
      paths.push(`M${start},${row}h${col - start + 1}v1H${start}z`);
    }
  }
  return { size, path: paths.join('') };
}

// Original SIX 7 mm recognition symbol; styling is local to avoid CSS clashes.
// Source: https://www.six-group.com/dam/download/banking-services/standardization/qr-bill/swiss-cross-graphic-en.zip
const CROSS = '<svg x="24.5" y="24.5" width="7" height="7" viewBox="0 0 19.8 19.8"><rect width="19.8" height="19.8" fill="#fff"/><polygon fill="#000" points="18.3,0.7 1.6,0.7 0.7,0.7 0.7,1.6 0.7,18.3 0.7,19.1 1.6,19.1 18.3,19.1 19.1,19.1 19.1,18.3 19.1,1.6 19.1,0.7"/><rect x="8.3" y="4" width="3.3" height="11" fill="#fff"/><rect x="4.4" y="7.9" width="11" height="3.3" fill="#fff"/><polygon fill="none" stroke="#fff" stroke-width="1.4357" stroke-miterlimit="10" points="0.7,1.6 0.7,18.3 0.7,19.1 1.6,19.1 18.3,19.1 19.1,19.1 19.1,18.3 19.1,1.6 19.1,0.7 18.3,0.7 1.6,0.7 0.7,0.7"/></svg>';

function qrSvg(payment, attributes = '') {
  const matrix = matrixFor(payment);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="56mm" height="56mm" viewBox="0 0 56 56" ${attributes} role="img" aria-label="Swiss QR-Code zur Bestellung ${escapeXml(payment.orderReference)}"><title>Swiss QR-Code zur Bestellung ${escapeXml(payment.orderReference)}</title><rect width="56" height="56" fill="#fff"/><path fill="#000" shape-rendering="crispEdges" transform="translate(5 5) scale(${46 / matrix.size})" d="${matrix.path}"/>${CROSS}</svg>`;
}

export function createSwissQrSvg(input) {
  return qrSvg(getPaymentDetails(input));
}

function svgText(x, y, value, pt, bold = false) {
  return `<text x="${x}" y="${y}" font-size="${pt * 25.4 / 72}"${bold ? ' font-weight="700"' : ''}>${escapeXml(value)}</text>`;
}

// Conservative text wrapping in permitted Arial/Liberation Sans. No truncation.
function approximateWidth(value, pt) {
  let width = 0;
  for (const char of value) {
    if ('ilIjtfr.,:;!|\' '.includes(char)) width += 0.31;
    else if ('MW@%&'.includes(char)) width += 0.92;
    else if (/[A-Z0-9]/.test(char)) width += 0.66;
    else width += 0.56;
  }
  return width * pt * 25.4 / 72;
}

function wrap(value, width, pt) {
  const result = [];
  let line = '';
  for (const word of value.split(' ')) {
    if (approximateWidth(word, pt) > width) {
      if (line) { result.push(line); line = ''; }
      for (const char of word) {
        if (approximateWidth(line + char, pt) > width) { result.push(line); line = ''; }
        line += char;
      }
    } else if (line && approximateWidth(`${line} ${word}`, pt) > width) {
      result.push(line); line = word;
    } else line += (line ? ' ' : '') + word;
  }
  if (line) result.push(line);
  return result;
}

function displayAddress(value) {
  return [
    value.name,
    [value.street, value.houseNumber].filter(Boolean).join(' '),
    `${value.country !== 'CH' ? value.country + '-' : ''}${value.postalCode} ${value.city}`
  ].filter(Boolean);
}

function amountForDisplay(amount) {
  const [whole, fraction] = amount.split('.');
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + '.' + fraction;
}

function cornerBox(x, y, width, height) {
  const l = 3;
  return `<path fill="none" stroke="#000" stroke-width="0.2646" d="M${x},${y+l}v-${l}h${l} M${x+width-l},${y}h${l}v${l} M${x+width},${y+height-l}v${l}h-${l} M${x+l},${y+height}h-${l}v-${l}"/>`;
}

/**
 * Complete, self-contained payment slip: 62 mm receipt + 148 mm payment part.
 * Insert as SVG or save as SVG. Print at actual size, no fit/shrink; for PDF,
 * place it at the bottom of an A4 document with the separator label above it.
 */
export function createPaymentSlipSvg(input) {
  const p = getPaymentDetails(input);
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="105mm" viewBox="0 0 210 105" role="img" aria-label="QR-Rechnung zur Bestellung ${escapeXml(p.orderReference)}"><title>QR-Rechnung zur Bestellung ${escapeXml(p.orderReference)}</title><rect width="210" height="105" fill="#fff"/><g fill="#000" font-family="Arial, Liberation Sans, Helvetica, sans-serif">`;
  svg += svgText(5, 8, 'Empfangsschein', 11, true);
  svg += svgText(67, 8, 'Zahlteil', 11, true);
  svg += qrSvg(p, 'x="62" y="12"').replace('width="56mm" height="56mm"', 'width="56" height="56"');

  const addBlock = (x, y, heading, lines, width, labelPt, valuePt, lineHeight) => {
    svg += svgText(x, y, heading, labelPt, true);
    let lineY = y + lineHeight;
    for (const value of lines) for (const line of wrap(value, width, valuePt)) {
      svg += svgText(x, lineY, line, valuePt); lineY += lineHeight;
    }
    return lineY;
  };

  let receiptY = addBlock(5, 17, 'Konto / Zahlbar an', [p.formattedIban, ...displayAddress(p.creditor)], 52, 6, 8, 3.5);
  receiptY += 3;
  if (p.debtor) {
    receiptY = addBlock(5, receiptY, 'Zahlbar durch', displayAddress(p.debtor), 52, 6, 8, 3.5);
    if (receiptY > 77) throw new Error('Die Adresse ist für den Empfangsschein zu lang. Bitte kürzen Sie die Angaben ohne den Inhalt zu verändern.');
  } else {
    svg += svgText(5, receiptY, 'Zahlbar durch (Name/Adresse)', 6, true);
    svg += cornerBox(5, receiptY + 2, 52, 20);
  }
  svg += svgText(5, 84, 'Währung', 6, true) + svgText(18, 84, 'Betrag', 6, true);
  svg += svgText(5, 88, p.currency, 8) + svgText(18, 88, amountForDisplay(p.amount), 8);
  svg += svgText(34, 96, 'Annahmestelle', 6, true);

  let infoY = addBlock(118, 8, 'Konto / Zahlbar an', [p.formattedIban, ...displayAddress(p.creditor)], 87, 8, 10, 4);
  infoY = addBlock(118, infoY + 3, 'Zusätzliche Informationen', [p.message], 87, 8, 10, 4);
  if (p.debtor) {
    infoY = addBlock(118, infoY + 3, 'Zahlbar durch', displayAddress(p.debtor), 87, 8, 10, 4);
    if (infoY > 100) throw new Error('Die Zahlungsangaben sind für den Zahlteil zu lang.');
  } else {
    svg += svgText(118, infoY + 3, 'Zahlbar durch (Name/Adresse)', 8, true);
    svg += cornerBox(118, infoY + 5, 65, 25);
  }
  svg += svgText(67, 73, 'Währung', 8, true) + svgText(86, 73, 'Betrag', 8, true);
  svg += svgText(67, 78, p.currency, 10) + svgText(86, 78, amountForDisplay(p.amount), 10);
  return svg + '<path fill="none" stroke="#000" stroke-width="0.2" stroke-dasharray="1 1" d="M0 0.1H210 M62 0V105"/></g></svg>';
}
