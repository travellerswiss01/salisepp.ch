import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { onRequest } from '../functions/api/haus-kurzcode.js';

const origin = 'https://www.salisepp.ch';
const route = '/api/haus-kurzcode';
const code = 'M' + String(crypto.getRandomValues(new Uint32Array(1))[0] % 100000).padStart(5, '0');
const wrong = 'M' + ((Number(code.slice(1)) + 1) % 100000).toString().padStart(5, '0');
const base64 = bytes => Buffer.from(bytes).toString('base64');
const bytes = new TextEncoder();
const room = bytes.encode('synthetic room only');

async function fixture() {
  const db = new DatabaseSync(':memory:');
  const raw = crypto.getRandomValues(new Uint8Array(32));
  const secret = { code, roomKey: base64(raw), signingKey: base64(crypto.getRandomValues(new Uint8Array(32))), expires: 'until-revoked' };
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']);
  const scenes = [{ id: 'testscene01', names: { de: 'Wohnstube' } }];
  const manifest = { kind: 'private-house', messages: { de: 'Test' }, scenes };
  async function seal(aad, data) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: bytes.encode(aad) }, key, data);
    return { iv, cipher };
  }
  const header = await seal('biottos:private-house:v1', bytes.encode(JSON.stringify(manifest)));
  const content = await seal('biottos:private-room:testscene01', room);
  let reads = 0;
  const env = {
    HOUSE_SHORT_ACCESS: JSON.stringify(secret),
    HOUSE_SHORT_DB: {
      prepare(sql) {
        return { sql, values: [], bind(...values) { return { sql, values }; } };
      },
      batch(statements) {
        db.exec('BEGIN IMMEDIATE');
        try {
          const result = statements.map(({ sql, values }) => ({ success: true, results: db.prepare(sql).all(...values) }));
          db.exec('COMMIT');
          return result;
        } catch (error) {
          db.exec('ROLLBACK');
          throw error;
        }
      }
    },
    ASSETS: { async fetch(req) {
      reads++;
      switch (new URL(req.url).pathname) {
        case '/360/biottos/haus-inhalt-v5.json':
          return Response.json({ v: 1, iv: base64(header.iv), payload: base64(header.cipher) });
        case '/360/biottos/privat/testscene01.bin':
          return new Response(Buffer.concat([Buffer.from(content.iv), Buffer.from(content.cipher)]));
        default:
          return new Response(null, { status: 404 });
      }
    } }
  };
  function request(body, extras = {}) {
    const { headers, url, method = 'POST' } = extras;
    return onRequest({ env, request: new Request(url || origin + route, {
      method, headers: { Origin: origin, 'Content-Type': 'application/json', 'Sec-Fetch-Site': 'same-origin', ...headers },
      ...(method === 'GET' ? {} : { body: JSON.stringify(body) })
    }) });
  }
  return { env, secret, request, db, reads: () => reads };
}

test('wrong code, unsigned sessions and malformed requests disclose no interior', async () => {
  const f = await fixture();
  for (const [body, extras, expected] of [
    [{ code: wrong }, {}, 403],
    [{ scene: 'testscene01' }, {}, 401],
    [{ code }, { method: 'GET' }, 405],
    [{ code }, { url: origin + route + '?extra' }, 403],
    [{ code }, { headers: { Origin: 'https://example.test' } }, 403],
    [{ code }, { headers: { Origin: 'null', 'Sec-Fetch-Site': 'cross-site' } }, 403],
    [{ code }, { headers: { 'Content-Type': 'text/plain' } }, 415],
    [{ code, scene: 'testscene01' }, {}, 400],
    [{ code: 'x'.repeat(1000) }, {}, 400]
  ]) {
    const res = await f.request(body, extras);
    assert.equal(res.status, expected);
    assert.equal(await res.text(), '');
    assert.match(res.headers.get('Cache-Control'), /no-store/);
    assert.equal(res.headers.has('Set-Cookie'), false);
  }
  assert.equal(f.reads(), 0);
});

test('server issues expiring access to manifest and one allowed room, without a client key', async () => {
  const f = await fixture();
  const res = await f.request({ code });
  assert.equal(res.status, 200);
  const cookie = res.headers.get('Set-Cookie');
  for (const flag of ['Secure', 'HttpOnly', 'SameSite=Strict', 'Path=' + route]) assert.ok(cookie.includes(flag));
  assert.doesNotMatch(cookie, /Domain=/);
  const expires = Number(res.headers.get('X-House-Expires'));
  assert.ok(expires > Date.now() && expires <= Date.now() + 1800000);
  assert.deepEqual(await res.json(), { kind: 'private-house', messages: { de: 'Test' }, scenes: [{ id: 'testscene01', names: { de: 'Wohnstube' } }] });
  const session = cookie.split(';')[0];
  const options = { headers: { Cookie: session } };
  const inside = await f.request({ scene: 'testscene01' }, options);
  assert.equal(inside.status, 200);
  assert.equal(inside.headers.get('Content-Type'), 'application/octet-stream');
  assert.equal(inside.headers.get('X-House-Expires'), String(expires));
  assert.deepEqual(new Uint8Array(await inside.arrayBuffer()), room);
  assert.equal((await f.request({ scene: 'unknowntest' }, options)).status, 404);
  assert.equal((await f.request({ scene: 'testscene01' }, { headers: { Cookie: session + '; ' + session } })).status, 401);
  const forged = session.replace(/=\d{13}/, '=' + (expires - 10));
  assert.equal((await f.request({ scene: 'testscene01' }, { headers: { Cookie: forged } })).status, 401);
  f.env.HOUSE_SHORT_ACCESS = JSON.stringify({ ...f.secret, code: wrong });
  assert.equal((await f.request({ scene: 'testscene01' }, options)).status, 401);
  const logout = await f.request({ logout: true }, options);
  assert.equal(logout.status, 204);
  assert.match(logout.headers.get('Set-Cookie'), /Max-Age=0/);
});

test('a session expires at its signed deadline even when the card remains valid', async t => {
  const f = await fixture();
  const res = await f.request({ code });
  const cookie = res.headers.get('Set-Cookie').split(';')[0];
  const expires = Number(res.headers.get('X-House-Expires'));
  t.mock.method(Date, 'now', () => expires);
  const closed = await f.request({ scene: 'testscene01' }, { headers: { Cookie: cookie } });
  assert.equal(closed.status, 401);
  assert.equal(await closed.text(), '');
  assert.equal(f.reads(), 1);
});

test('an absolute deadline caps new sessions and fails closed at expiry or misconfiguration', async () => {
  const f = await fixture();
  const expiry = Date.now() + 60_000;
  f.env.HOUSE_SHORT_ACCESS = JSON.stringify({ ...f.secret, expires: new Date(expiry).toISOString() });
  const res = await f.request({ code });
  assert.equal(res.status, 200);
  assert.equal(Number(res.headers.get('X-House-Expires')), expiry);
  const options = { headers: { Cookie: res.headers.get('Set-Cookie').split(';')[0] } };
  f.env.HOUSE_SHORT_ACCESS = JSON.stringify({ ...f.secret, expires: '2000-01-01T00:00:00Z' });
  assert.equal((await f.request({ code })).status, 410);
  assert.equal((await f.request({ scene: 'testscene01' }, options)).status, 410);
  for (const value of [undefined, '{}', 'bad', JSON.stringify({ ...f.secret, expires: '' }), JSON.stringify({ ...f.secret, expires: '2099-02-31T00:00:00Z' }), JSON.stringify({ ...f.secret, roomKey: 'bad' })]) {
    f.env.HOUSE_SHORT_ACCESS = value;
    assert.equal((await f.request({ code })).status, 503);
    assert.equal((await f.request({ scene: 'testscene01' }, options)).status, 503);
  }
  f.env.HOUSE_SHORT_ACCESS = JSON.stringify(f.secret);
  f.env.HOUSE_SHORT_DB = null;
  assert.equal((await f.request({ code })).status, 503);
  assert.equal((await f.request({ scene: 'testscene01' }, options)).status, 503);
});

test('successful visits do not consume or replenish the shared failure budget', async () => {
  const f = await fixture();
  for (let i = 0; i < 10; i++) assert.equal((await f.request({ code })).status, 200);
  for (let i = 0; i < 5; i++) {
    assert.equal((await f.request({ code: wrong })).status, 403);
    assert.equal((await f.request({ code })).status, 200);
  }
  assert.equal((await f.request({ code: wrong })).status, 403);
  const counters = f.db.prepare('SELECT window_count, day_count FROM house_short_limits').get();
  assert.equal(counters.window_count, 6);
  assert.equal(counters.day_count, 6);
  for (const candidate of [code, wrong]) {
    const locked = await f.request({ code: candidate });
    assert.equal(locked.status, 429);
    assert.equal(await locked.text(), '');
    assert.equal(locked.headers.has('Set-Cookie'), false);
  }
});

test('parallel attempts from different client IPs consume one atomic global quota and daily budget', async () => {
  const f = await fixture();
  async function burst(n) {
    return Promise.all(Array.from({ length: n }, (_, i) =>
      f.request({ code: wrong }, { headers: { 'CF-Connecting-IP': '192.0.2.' + (i + 1) } }).then(r => r.status)
    ));
  }
  const result = await burst(20);
  assert.equal(result.filter(s => s === 403).length, 6);
  assert.equal(result.filter(s => s === 429).length, 14);
  assert.equal((await f.request({ code })).status, 429);
  for (let i = 0; i < 3; i++) {
    f.db.exec('UPDATE house_short_limits SET window_start=window_start-901');
    assert.deepEqual(await burst(6), Array(6).fill(403));
  }
  f.db.exec('UPDATE house_short_limits SET window_start=window_start-901');
  assert.equal((await f.request({ code })).status, 429);
  assert.equal(f.reads(), 0);
  f.db.exec('UPDATE house_short_limits SET day_start=day_start-86401');
  assert.equal((await f.request({ code })).status, 200);
  assert.equal(f.db.prepare('SELECT count(*) AS n FROM house_short_limits').get().n, 1);
});

test('missing storage or an unavailable asset cannot issue access', async () => {
  const f = await fixture();
  f.env.HOUSE_SHORT_DB.batch = () => { throw Error('unavailable'); };
  const denied = await f.request({ code });
  assert.equal(denied.status, 503);
  assert.equal(denied.headers.has('Set-Cookie'), false);
  assert.equal(f.reads(), 0);
  const g = await fixture();
  g.env.ASSETS.fetch = async () => new Response(null, { status: 404 });
  const missing = await g.request({ code });
  assert.equal(missing.status, 503);
  assert.equal(missing.headers.has('Set-Cookie'), false);
});
