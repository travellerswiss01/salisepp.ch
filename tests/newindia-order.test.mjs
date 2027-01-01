// Run with Node 24: node --test tests/newindia-order.test.mjs
// Isolated in-memory D1 stand-in. No production tokens, database or network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, randomUUID, createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { onRequest } from '../functions/api/newindia-ordine.js';

const origin = 'https://www.salisepp.ch';
const endpoint = origin + '/api/newindia-ordine';
const token = () => randomBytes(24).toString('base64url');
const digest = value => createHash('sha256').update(value).digest('hex');
const version = 'NI-2-350-ne';
const offer = { version, amountCents: 35000, languages: 'ne', currency: 'EUR' };
const draft = { ok: true, offer: null, order: null };
const live = { ok: true, offer, order: null };
const config = { publish: true, amountCents: 35000, languages: 'ne' };
const admin = { view: 'owner' };
const details = () => ({
  name: 'Giulia D’Amico', email: 'giulia@example.org',
  accepted: true, version, requestId: randomUUID(), companyWebsite: ''
});

function database(t) {
  const sql = new DatabaseSync(':memory:');
  t.after(() => sql.close());
  function prepare(query, args = []) {
    const statement = sql.prepare(query);
    return {
      bind: (...values) => prepare(query, values),
      async first(column) {
        const row = statement.get(...args);
        return (column ? row?.[column] : row) ?? null;
      },
      async run() {
        const { changes, lastInsertRowid } = statement.run(...args);
        return { success: true, results: [], meta: { changes, last_row_id: lastInsertRowid } };
      }
    };
  }
  return { prepare };
}

function fixture(t) {
  t.mock.method(globalThis, 'fetch', () => assert.fail('Unexpected outbound request'));
  t.after(() => assert.equal(globalThis.fetch.mock.callCount(), 0));
  const customer = token(), owner = token();
  const env = {
    NI_CUSTOMER_SHA256: digest(customer), NI_OWNER_SHA256: digest(owner),
    GENUSSCLUB_DB: database(t)
  };
  async function send(key, data, options = {}) {
    const method = options.method ?? (data === undefined ? 'GET' : 'POST');
    const headers = new Headers();
    if (options.view) headers.set('X-NI-View', options.view);
    if (key) headers.set('Authorization', 'Bearer ' + key);
    if (method === 'POST') {
      if (options.origin !== null) headers.set('Origin', options.origin ?? origin);
      headers.set('Content-Type', options.type ?? 'application/json');
    }
    const body = typeof data === 'string' ? data : JSON.stringify(data);
    const request = new Request(endpoint, { method, headers, body });
    const response = await onRequest({ request, env });
    return response;
  }
  const publish = (changes = {}) => send(owner, { ...config, ...changes }, admin);
  return { customer, owner, send, env, publish };
}

async function activated(t) {
  const instance = fixture(t);
  const published = await instance.publish();
  assert.equal(published.status, 201);
  assert.deepEqual(await success(published), live);
  return instance;
}

async function success(response) {
  assert.equal(response.ok, true, 'HTTP ' + response.status);
  assert.match(response.headers.get('cache-control') || '', /no-store/i);
  const data = await response.json();
  assert.equal(data.ok, true);
  return data;
}

function refused(response) {
  assert.ok(response.status >= 400 && response.status < 500, 'Unexpected HTTP ' + response.status);
}

function checkOwner(receipt, order, data) {
  const { terms, acceptance } = receipt.order;
  assert.match(terms, /New India/);
  assert.match(terms, /350 EUR una tantum/);
  assert.match(terms, /Menù anche in nepalese incluso/);
  assert.equal(acceptance, 'Confermo di poter rappresentare New India. Accetto il preventivo NI-2-350-ne e mi impegno a pagare 350 €.');
  assert.deepEqual(receipt, {
    ok: true, offer, order: { ...order, name: data.name, email: data.email, terms, acceptance }
  });
}

test('Readiness is public. Only the owner sees personal details after acceptance.', async t => {
  const { customer, owner, send } = await activated(t);
  const health = await send();
  assert.equal(health.status, 200);
  assert.deepEqual(await success(health), { ok: true });
  for (const key of [customer, owner]) {
    assert.deepEqual(await success(await send(key)), live);
  }
  const data = details();
  const receipt = await success(await send(customer, data));
  const { reference, createdAt } = receipt.order;
  assert.ok(typeof reference === 'string' && reference.length > 0);
  assert.ok(Number.isFinite(Date.parse(createdAt)));
  const order = { reference, createdAt, amountCents: 35000, currency: 'EUR', version };
  assert.deepEqual(receipt, { ok: true, offer, order });
  assert.deepEqual(await success(await send(customer)), receipt);
  assert.deepEqual(await success(await send()), { ok: true });
  checkOwner(await success(await send(owner)), order, data);
  const unknown = await send(token());
  refused(unknown);
  const message = await unknown.text();
  for (const value of [data.name, data.email, reference]) assert.ok(!message.includes(value));
});

test('Only an authorised, same-origin JSON submission can create the order', async t => {
  const { customer, owner, send } = await activated(t);
  const data = details();
  for (const key of [null, token(), owner]) refused(await send(key, data));
  for (const options of [{ origin: null }, { origin: 'https://example.org' }, { type: 'text/plain' }]) {
    refused(await send(customer, data, options));
  }
  refused(await send(customer, undefined, { method: 'DELETE' }));
  for (const value of ['{', 'null', '[]', '"string"']) refused(await send(customer, value));
  assert.deepEqual(await success(await send(owner)), live);
});

test('Reject tampering, invalid inputs, wrong terms, missing consent and honeypots', async t => {
  const { customer, owner, send } = await activated(t);
  for (const patch of [
    { accepted: false }, { accepted: 'true' }, { accepted: undefined },
    { version: 'NI-490-0' }, { requestId: 'wrong' }, { requestId: undefined },
    { amountCents: 1 }, { currency: 'CHF' }, { extra: 'unexpected' },
    { name: ' ' }, { name: 'Mario\nRossi' }, { email: 'invalid' },
    { email: ['giulia@example.org'] }, { companyWebsite: 'https://example.org' },
    { companyWebsite: undefined }, { name: 'A'.repeat(3100) }
  ]) {
    const response = await send(customer, { ...details(), ...patch });
    assert.ok(response.status >= 400 && response.status < 500, JSON.stringify(patch));
  }
  assert.deepEqual(await success(await send(owner)), live);
});

test('Identical retry returns the original receipt. Conflicting orders never overwrite it.', async t => {
  const { customer, owner, send } = await activated(t);
  const data = details();
  const receipt = await success(await send(customer, data));
  assert.deepEqual(await success(await send(customer, data)), receipt);
  for (const change of [{ requestId: randomUUID() }, { name: 'Paolo Bianchi' }, { email: 'other@example.org' }]) {
    assert.equal((await send(customer, { ...data, ...change })).status, 409);
  }
  checkOwner(await success(await send(owner)), receipt.order, data);
});

test('Concurrent orders have exactly one winner', async t => {
  const { customer, owner, send } = await activated(t);
  const inputs = [details(), { ...details(), name: 'Luca Bianchi' }];
  const responses = await Promise.all(inputs.map(data => send(customer, data)));
  assert.deepEqual(responses.map(r => r.status).sort(), [201, 409]);
  const winner = responses.findIndex(r => r.status === 201);
  const receipt = await success(responses[winner]);
  checkOwner(await success(await send(owner)), receipt.order, inputs[winner]);
});

test('Unavailable storage never produces a confirmation', async t => {
  const { customer, send, env } = fixture(t);
  delete env.GENUSSCLUB_DB;
  assert.equal((await send()).status, 503);
  assert.equal((await send(customer, details())).status, 503);
  env.GENUSSCLUB_DB = { prepare() { throw new Error('D1 offline'); } };
  const failure = await send(customer, details());
  assert.equal(failure.status, 503);
  assert.deepEqual(await failure.json(), { ok: false });
});

test('No order until publication, even with a guessed version or a V1 customer link', async t => {
  const { customer, owner, send } = fixture(t);
  for (const key of [customer, owner]) assert.deepEqual(await success(await send(key)), draft);
  for (const v of ['NI-490-1', version]) {
    assert.equal((await send(customer, { ...details(), version: v })).status, 409);
  }
  refused(await send(customer, { check: 'NI-490-1' }));
  assert.deepEqual(await success(await send(owner)), draft);
});

test('Publication requires explicit owner access, an allowed language and a lower whole-euro amount', async t => {
  const { customer, owner, send, publish } = fixture(t);
  for (const key of [null, token(), customer]) refused(await send(key, config, admin));
  refused(await send(customer, config));
  refused(await send(owner, config));
  refused(await send(owner, details(), admin));
  refused(await send(owner, undefined, { view: 'client' }));
  refused(await send(customer, undefined, admin));
  for (const options of [{ origin: null }, { origin: 'https://example.org' }, { type: 'text/plain' }, { view: 'client' }]) {
    refused(await send(owner, config, { ...admin, ...options }));
  }
  for (const amountCents of [-100, 1, 202.3, 34001, 49000, 55500, false, '0', null, undefined]) {
    refused(await publish({ amountCents }));
  }
  for (const languages of ['__proto__', 'en', ['both'], null, undefined]) refused(await publish({ languages }));
  for (const bad of [{publish: 'true'}, {publish: false}, {publish: undefined}, {extra: 1}, {currency: 'CHF'}]) {
    refused(await publish(bad));
  }
  assert.deepEqual(await success(await send(customer)), draft);
});

test('Only one publication wins and no subsequent request can alter its amount or languages', async t => {
  const { customer, owner, send, publish } = fixture(t);
  const configs = [{amountCents: 0, languages: 'both'}, {amountCents: 48900, languages: 'it-en'}];
  const results = await Promise.all(configs.map(publish));
  assert.deepEqual(results.map(r => r.status).sort(), [201, 409]);
  const winner = results.findIndex(r => r.status === 201);
  const active = await success(results[winner]);
  const retry = await publish(configs[winner]);
  assert.equal(retry.status, 200);
  assert.deepEqual(await success(retry), active);
  for (const patch of [{amountCents: 100}, {languages: 'ne'}]) {
    assert.equal((await publish({ ...configs[winner], ...patch })).status, 409);
  }
  refused(await send(customer, config, admin));
  assert.deepEqual(await success(await send(owner)), active);
  assert.deepEqual(await success(await send(customer)), active);
  assert.deepEqual(await success(await send()), { ok:true });
});

for (const [languages, amountCents, clause] of [
  ['both', 0, /Sito anche in nepalese e tharu/],
  ['tharu', 48900, /saluto in tharu/],
  ['it-en', 100, /Altre lingue da concordare/]
]) test('Acceptance binds the exact price and scope for ' + languages, async t => {
  const { customer, owner, send, publish } = fixture(t);
  const version = `NI-2-${amountCents/100}-${languages}`;
  const offer = { amountCents, version, currency: 'EUR', languages };
  assert.deepEqual(await success(await publish({ amountCents, languages })), { ok:true, offer, order:null });
  for (const wrong of ['NI-490-1', 'NI-2-350-ne', `NI-2-${amountCents/100}-ne`]) {
    assert.equal((await send(customer, { ...details(), version:wrong })).status, 409);
  }
  const receipt = await success(await send(customer, { ...details(), version }, {view:'client'}));
  assert.deepEqual(receipt.offer, offer);
  assert.equal(receipt.order.amountCents, amountCents);
  const { order } = await success(await send(owner, undefined, admin));
  assert.match(order.terms, clause);
  if (!amountCents) {
    assert.equal(order.acceptance, 'Confermo di poter rappresentare New India. Accetto il preventivo NI-2-0-both a titolo gratuito (0 €).');
    assert.doesNotMatch(order.terms, /su fattura/);
  } else {
    assert.ok(order.acceptance.includes(version + ' e mi impegno a pagare ' + amountCents/100 + ' €.'));
  }
  assert.equal((await publish()).status, 409);
  assert.deepEqual(await success(await send(customer)), receipt);
});

test('Existing V1 receipts and terms stay readable and cannot be replaced', async t => {
  const { customer, owner, send, publish, env } = fixture(t);
  assert.deepEqual(await success(await send(customer)), draft);
  const record = {
    reference:'NI-TEST0001', createdAt:'2026-01-01T00:00:00.000Z',
    amountCents:49000, version:'NI-490-1', currency:'EUR'
  };
  const secret = { name:'Mario Rossi', email:'mario@example.org', terms:'Original terms', acceptance:'Original agreement' };
  await env.GENUSSCLUB_DB.prepare(`INSERT INTO salisepp_newindia_v1
    (id,reference,createdAt,requestId,name,email,version,amountCents,currency,terms,acceptance)
    VALUES (1,?,?,?,?,?,?,49000,'EUR',?,?)`)
    .bind(record.reference,record.createdAt,randomUUID(),secret.name,secret.email,record.version,secret.terms,secret.acceptance).run();
  const offer = { version:record.version, amountCents:49000, currency:'EUR', languages:'it-en' };
  assert.deepEqual(await success(await send(customer)), { ok:true, offer, order:record });
  assert.equal((await publish()).status,409);
  for (const v of [record.version, version]) {
    assert.equal((await send(customer,{...details(),version:v})).status,409);
  }
  assert.deepEqual(await success(await send(owner)), { ok:true, offer, order:{...record,...secret} });
});
