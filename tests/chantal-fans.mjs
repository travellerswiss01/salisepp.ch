// Run with Node 20+ and linkedom: node --test tests/chantal-fans.mjs
// In-memory fan app and service worker. Fetch and navigation never leave the VM.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { parseHTML } from 'linkedom';

const read = file => readFileSync(new URL('../dist/chantal/' + file, import.meta.url), 'utf8');
const host = 'https://www.salisepp.ch';
const vipURL = '/chantal/?view=360&angebot=vip';
const checkout = 'https://checkout.stripe.com/c/pay/local_fixture';
const offers = '/api/chantal/offers';
const order = '/api/chantal/checkout';
const status = '/api/chantal/payment-status';
const ref = 'ad'.repeat(16);
const vip = {
  title: 'Videogruss für dich', delivery: 'Persönliche Widmung per E-Mail',
  native: true, price: '79.50', salesEnd: '',
  seller: { legal: 'Beispiel Atelier', terms: 'https://artist.example/terms' }
};
const flush = () => new Promise(resolve => setImmediate(resolve));

async function openFan(url = vipURL, overrides = {}) {
  const { document, window: dom } = parseHTML(read('index.html'));
  const location = new URL(url, host);
  const calls = [], redirects = [], store = new Map(), timers = new Map();
  const api = {
    online: true, catalog: { version: 47, offers: {vip} }, checkoutURL: checkout,
    receipt: { state: 'open', edition: 'vip' }, ...overrides
  };
  location.assign = url => redirects.push(url);
  const env = {
    document, location, console, URL, URLSearchParams, AbortController, crypto: globalThis.crypto,
    Event: dom.Event, HTMLVideoElement: dom.HTMLVideoElement, navigator: { userAgent: 'Android', standalone: true },
    matchMedia: query => ({ matches: /max-width|standalone/.test(query), addEventListener() {} }),
    history: { pushState(a,b,u) { location.href = u; }, replaceState(a,b,u) { location.href = u; } },
    sessionStorage: { getItem: k => store.get(k), setItem: (k,v) => store.set(k,v), removeItem: k => store.delete(k) },
    addEventListener() {}, scrollTo() {}, setInterval() {}, clearInterval() {},
    setTimeout(fn, ms) { timers.set(fn, ms); return fn; }, clearTimeout(fn) { timers.delete(fn); },
    async fetch(path, options = {}) {
      calls.push({path, options, body: options.body && JSON.parse(options.body)});
      if (!api.online) throw new TypeError('Simulated offline client');
      if (path === offers) return Response.json(api.catalog);
      if (path === order) return Response.json({ url: api.checkoutURL });
      if (path === status) return Response.json(api.receipt);
      throw new Error('Unmocked request: ' + path);
    }
  };
  env.window = env;
  const context = vm.createContext(env);
  for (const file of ['season.js','edition.js', 'stage.js', 'sphere.js', 'concert.js']) {
    vm.runInContext(read(file), context, {filename: file});
  }
  await flush();
  const q = s => document.querySelector(s);
  function refresh() { document.dispatchEvent(new dom.Event('visibilitychange')); return flush(); }
  function press(button) {
    assert(button, 'Missing button');
    button.dispatchEvent(new dom.Event('click', { bubbles: true }));
  }
  return { api, calls, redirects, timers, store, location, q, refresh, press };
}

for (const [locale, label] of Object.entries({ de:'Zur Kasse', en:'Checkout', fr:'Payer', it:'Paga' })) {
  test('VIP deep link opens the correct checkout in ' + locale, async () => {
    const { q, calls, press, location, redirects } = await openFan(vipURL + '&lang=' + locale);
    assert.equal(q('[data-edition][aria-pressed=true]').dataset.edition, 'vip');
    const buy = q('[data-buy="vip"]');
    assert.equal(buy.textContent.trim(), label + ' · CHF 79.50');
    assert.match(q('#cs-availability').textContent, /TWINT/);
    press(buy);
    await flush();
    assert.equal(calls.at(-1).path, order);
    assert.equal(calls.at(-1).body.edition, 'vip');
    assert.equal(calls.at(-1).body.locale, locale);
    assert.deepEqual(redirects, [checkout]);
    press(q('[data-edition="replay"]'));
    assert.equal(location.searchParams.get('angebot'), 'replay');
    assert.equal(location.searchParams.get('lang'), locale);
    assert(q('[data-ask="replay"]'));
  });
}

test('a seller profile can be visible without publishing any sales', async () => {
  const { q, calls, api, refresh } = await openFan(vipURL, {
    catalog: { version: 47, seller: vip.seller, offers: {} }
  });
  assert(!q('#cs-seller').hidden);
  assert.equal(q('#cs-seller span').textContent, vip.seller.legal);
  assert.equal(q('#cs-seller [data-terms]').href, vip.seller.terms);
  assert(q('[data-ask="vip"]'));
  assert(!q('#cs-buy a,[data-buy]'));
  assert(!q('#cs-availability').textContent.includes('TWINT'));
  api.catalog.seller = null;
  await refresh();
  assert(q('#cs-seller').hidden);
  assert(!q('#cs-seller [data-terms]').hasAttribute('href'));
  assert(calls.every(c => c.path === offers));
});

test('public Stripe payment links are available, but test links and private checkout URLs are withheld', async () => {
  const link = 'https://buy.stripe.com/' + 'ExampleOnly'.repeat(3);
  const hosted = { title: vip.title, delivery: vip.delivery, price: vip.price, salesEnd:'', url:link };
  const { q, calls, api, refresh } = await openFan(vipURL, {
    catalog: { version: 47, seller: vip.seller, offers: {vip: hosted} }
  });
  assert.equal(q('#cs-buy a').href, link);
  assert.match(q('#cs-buy a').textContent, /Zur Kasse.*CHF 79\.50/);
  assert.match(q('#cs-availability').textContent, /Stripe/);
  assert(!q('#cs-availability').textContent.includes('TWINT'));
  assert(!q('[data-buy]'));
  for (const bad of [link.replace('/Example', '/test_Example'), checkout]) {
    api.catalog.offers.vip.url = bad;
    await refresh();
    assert(!q('#cs-buy a,[data-buy]'));
    assert(q('[data-ask="vip"]'));
  }
  assert(calls.every(c => c.path === offers));
});

test('direct VIP route sells an evergreen native offer and submits one checkout at the displayed CHF price', async () => {
  const { calls, redirects, q, press } = await openFan();
  assert.equal(q('[data-edition][aria-pressed=true]').dataset.edition, 'vip');
  assert.equal(q('#cs-offer-title').textContent, vip.title);
  assert.equal(q('#hall-description').textContent, vip.delivery);
  assert.equal(q('#cs-seller [data-terms]').href, vip.seller.terms);
  assert.match(q('#cs-availability').textContent, /Karte.*TWINT/);
  const button = q('#cs-buy [data-buy="vip"]');
  assert(button, 'Missing checkout for an offer with no sales deadline');
  assert.match(button.textContent, /Zur Kasse.*CHF 79\.50/);
  assert.deepEqual(calls.map(c => c.path), [offers]);
  assert.equal(calls[0].options.cache, 'no-store');
  press(button);
  assert(button.disabled, 'Must block a second tap immediately');
  press(button);
  await flush();
  assert.deepEqual(calls.map(c => c.path), [offers, order]);
  const {options, body} = calls[1];
  assert.equal(options.method, 'POST');
  assert.equal(options.cache, 'no-store');
  assert.equal(options.credentials, 'omit');
  assert.match(body.ref, /^[a-f0-9]{32}$/);
  assert.equal(body.edition, 'vip');
  assert.equal(body.version, 47);
  assert.equal(body.price, '79.50');
  assert.equal(body.locale, 'de');
  assert.deepEqual(redirects, [checkout]);
});

test('missing network or unavailable offer removes the old checkout and its price', async () => {
  const { api, q, calls, redirects, refresh, press } = await openFan();
  const old = q('#cs-buy [data-buy="vip"]');
  assert(old);
  api.online = false;
  await refresh();
  assert(q('#cs-buy [data-ask="vip"]'));
  assert(!q('#cs-buy [data-buy],#cs-buy a'));
  assert(!q('#cs-buy').textContent.includes('79.50'));
  assert(!q('#cs-availability').textContent.includes('TWINT'));
  press(old);
  await flush();
  api.online = true;
  api.catalog.offers.vip = { ...vip, salesEnd: '2000-01-01T10:00:00.000Z' };
  await refresh();
  assert(q('#cs-buy [data-ask="vip"]'));
  assert(!q('#cs-buy [data-buy]'));
  assert(calls.every(c => c.path === offers));
  assert.deepEqual(redirects, []);
});

test('offline start never exposes a stale price, and a rejected checkout destination cannot redirect a buyer', async () => {
  const { q, api, calls, redirects, refresh, press } = await openFan(vipURL, {online: false});
  assert(q('#cs-buy [data-ask="vip"]'));
  assert(!q('[data-buy]'));
  api.online = true;
  api.checkoutURL = 'https://not-checkout.example/invalid';
  await refresh();
  press(q('[data-buy="vip"]'));
  await flush();
  assert.equal(calls.at(-1).path, order);
  assert.deepEqual(redirects, []);
  assert(!q('[data-buy="vip"]').disabled);
  assert.match(q('#cs-availability').textContent, /nicht erreichbar/);
});

test('a checkout interrupted by a network loss retries the same order', async () => {
  const { q, api, calls, redirects, press } = await openFan();
  api.online = false;
  press(q('[data-buy="vip"]'));
  await flush();
  assert.deepEqual(redirects, []);
  assert.equal(calls.at(-1).path, order);
  assert.match(q('#cs-availability').textContent, /nicht erreichbar/);
  api.online = true;
  press(q('[data-buy="vip"]'));
  await flush();
  assert.deepEqual(calls.map(c => c.path), [offers, order, order]);
  assert.deepEqual(calls[2].body, calls[1].body);
  assert.deepEqual(redirects, [checkout]);
});

test('an offline return from checkout cannot be taken as proof of payment', async () => {
  const { q, calls, redirects } = await openFan(vipURL + '#purchase=' + ref, {online: false});
  assert(!q('[data-buy]'));
  assert(!q('#cs-receipt').hidden);
  assert(!q('#cs-receipt').textContent.includes('Zahlung bestätigt'));
  assert(!q('#cs-receipt').textContent.includes(vip.delivery));
  assert.deepEqual(calls.map(c => c.path), [offers, status]);
  assert.deepEqual(redirects, []);
});

test('Stripe return requires API confirmation and blocks duplicate purchases before and after confirmation', async () => {
  const { q, api, timers, calls, redirects, store, press, refresh } = await openFan('/chantal/?view=360&lang=de#purchase=' + ref);
  const receipt = q('#cs-receipt');
  assert(!receipt.hidden);
  assert.match(receipt.textContent, /nicht nochmals bezahlen/);
  assert(!receipt.textContent.includes('Zahlung bestätigt'));
  assert.deepEqual(calls.map(c => c.path), [offers, status]);
  assert.deepEqual(calls[1].body, {ref});
  assert.equal(calls[1].options.method, 'POST');
  assert.equal(calls[1].options.cache, 'no-store');
  const verifyBlocked = () => {
    assert(!q('#cs-buy a,[data-buy]'));
    assert.equal(q('#cs-availability').textContent, '');
    press(q('[data-edition="live"]'));
    assert.equal(q('[data-edition][aria-pressed=true]').dataset.edition, 'vip');
  };
  verifyBlocked();
  store.set('chantal-order-vip-47', ref);
  api.receipt = {state:'paid', edition:'vip', rev:47, amount:7950, title:vip.title, delivery:vip.delivery, fulfilled:false};
  const retry = Array.from(timers.keys())[0];
  assert(retry, 'Pending payment should schedule a status refresh');
  await retry();
  await flush();
  assert.equal(q('[data-edition][aria-pressed=true]').dataset.edition, 'vip');
  assert.match(receipt.textContent, /Zahlung bestätigt.*CHF 79\.50/);
  assert(receipt.textContent.includes(vip.title));
  assert(receipt.textContent.includes(vip.delivery));
  assert.deepEqual(calls.map(c => c.path), [offers, status, status]);
  assert(!store.has('chantal-order-vip-47'));
  verifyBlocked();
  await refresh();
  verifyBlocked();
  assert(!calls.some(c => c.path === order));
  assert.deepEqual(redirects, []);
});

test('cancelled purchase does not claim payment or trigger another checkout', async () => {
  const { q, calls } = await openFan('/chantal/?view=360&lang=de#cancel=' + ref);
  assert.match(q('#cs-receipt').textContent, /Keine Zahlung bestätigt/);
  assert.deepEqual(calls.map(c => c.path), [offers, status]);
});

test('PWA can open the cached public shell but never caches or serves offers, orders or receipts', async () => {
  const handlers = {}, entries = new Map(), network = [];
  const cache = {
    addAll: async paths => paths.forEach(k => entries.set(k, 'static:' + k)),
    put: async (k,r) => entries.set(k, await r.text()),
    match: async k => entries.has(k) ? new Response(entries.get(k)) : undefined
  };
  const ctx = {
    self: {location:{origin:host}, addEventListener:(k,fn) => {handlers[k]=fn;}, skipWaiting(){}, clients:{claim(){}}},
    caches:{open:async()=>cache}, URL, Response,
    fetch: async req => { network.push(req.url); throw new Error('offline'); }
  };
  vm.runInNewContext(read('sw.js'), ctx, {filename:'sw.js'});
  let installing;
  handlers.install({waitUntil: promise => { installing = promise; }});
  await installing;
  const request = async (path, method = 'GET') => {
    let reply, done;
    handlers.fetch({request:{method,url:new URL(path,host).href},waitUntil:p=>{done=p;},respondWith:p=>{reply=p;}});
    const response = await reply;
    await done;
    return response?.text();
  };
  assert.equal(await request(vipURL), 'static:/chantal/');
  assert.equal(await request(offers), undefined);
  assert.equal(await request(order, 'POST'), undefined);
  assert.equal(await request(status, 'POST'), undefined);
  assert.equal(await request(status), undefined);
  assert.deepEqual(network, [host + vipURL]);
  for (const key of entries.keys()) assert(!key.includes('?') && !key.includes('/api/'));
});
