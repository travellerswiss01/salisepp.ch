// Public payment destination: copied from the existing /bezahlen/ Swiss QR.
// Never place provider secrets in this client-side configuration.
export const PAYMENT_CONFIG = Object.freeze({
  orderEndpoint: '/api/immobilien-bestellung',
  submissionTimeoutMs: 35000,
  termsVersion: '2026-12-03-2',
  bank: Object.freeze({
    iban: 'CH7183019852978603664',
    creditor: Object.freeze({
      name: 'Josef Zehnder',
      street: 'Hauptstrasse',
      houseNumber: '90',
      postalCode: '8357',
      city: 'Guntershausen',
      country: 'CH'
    })
  }),
  // Enable only after verifying that these live checkouts actually offer TWINT.
  twint: Object.freeze({
    enabled: false,
    links: Object.freeze({ wohnung: '', haus: '', praesentation: '' })
  })
});
