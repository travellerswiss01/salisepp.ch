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
const version = 'NI-490-1';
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
  return { customer, owner, send, env };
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
  assert.match(terms, /490 EUR una tantum/);
  assert.match(acceptance, /NI-490-1/);
  assert.match(acceptance, /490 €/);
  assert.deepEqual(receipt, {
    ok: true, order: { ...order, name: data.name, email: data.email, terms, acceptance }
  });
}

test('Readiness is public. Only the owner sees personal details after acceptance.', async t => {
  const { customer, owner, send } = fixture(t);
  const health = await send();
  assert.equal(health.status, 200);
  assert.deepEqual(await success(health), { ok: true });
  for (const key of [customer, owner]) {
    assert.deepEqual(await success(await send(key)), { ok: true, order: null });
  }
  const data = details();
  const receipt = await success(await send(customer, data));
  const { reference, createdAt } = receipt.order;
  assert.ok(typeof reference === 'string' && reference.length > 0);
  assert.ok(Number.isFinite(Date.parse(createdAt)));
  const order = { reference, createdAt, amountCents: 49000, currency: 'EUR', version };
  assert.deepEqual(receipt, { ok: true, order });
  assert.deepEqual(await success(await send(customer)), receipt);
  assert.deepEqual(await success(await send()), { ok: true });
  checkOwner(await success(await send(owner)), order, data);
  const unknown = await send(token());
  refused(unknown);
  const message = await unknown.text();
  for (const value of [data.name, data.email, reference]) assert.ok(!message.includes(value));
});

test('Only an authorised, same-origin JSON submission can create the order', async t => {
  const { customer, owner, send } = fixture(t);
  const data = details();
  for (const key of [null, token(), owner]) refused(await send(key, data));
  for (const options of [{ origin: null }, { origin: 'https://example.org' }, { type: 'text/plain' }]) {
    refused(await send(customer, data, options));
  }
  refused(await send(customer, undefined, { method: 'DELETE' }));
  for (const value of ['{', 'null', '[]', '"string"']) refused(await send(customer, value));
  assert.deepEqual(await success(await send(owner)), { ok: true, order: null });
});

test('Reject tampering, invalid inputs, wrong terms, missing consent and honeypots', async t => {
  const { customer, owner, send } = fixture(t);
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
  assert.deepEqual(await success(await send(owner)), { ok: true, order: null });
});

test('Identical retry returns the original receipt. Conflicting orders never overwrite it.', async t => {
  const { customer, owner, send } = fixture(t);
  const data = details();
  const receipt = await success(await send(customer, data));
  assert.deepEqual(await success(await send(customer, data)), receipt);
  for (const change of [{ requestId: randomUUID() }, { name: 'Paolo Bianchi' }, { email: 'other@example.org' }]) {
    assert.equal((await send(customer, { ...data, ...change })).status, 409);
  }
  checkOwner(await success(await send(owner)), receipt.order, data);
});

test('Concurrent orders have exactly one winner', async t => {
  const { customer, owner, send } = fixture(t);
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

test('Browser readiness probe checks origin and JSON without accepting an order', async t=>{
  const { customer, owner, send }=fixture(t);
  const check={check:version};
  assert.deepEqual(await success(await send(customer,check)),{ok:true,order:null});
  refused(await send(customer,check,{origin:'null'}));
  refused(await send(customer,check,{origin:'https://example.org'}));
  refused(await send(customer,{...check,...details()}));
  refused(await send(customer,{check:'old'}));
  refused(await send(owner,check));
  assert.deepEqual(await success(await send(owner)),{ok:true,order:null});
  const receipt=await success(await send(customer,details()));
  assert.deepEqual(await success(await send(customer,check)),receipt);
});
