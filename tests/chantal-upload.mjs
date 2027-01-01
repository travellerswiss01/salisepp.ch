// Node 24+: node --test tests/chantal-upload.mjs
// Local Pages handler, disposable access card and in-memory database only.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';

function memoryD1(sql) {
  return {
    prepare(query) {
      // D1 permits batching CREATE TABLE and statements that use the new table.
      let args = [];
      return {
        bind(...values) { args = values; return this; },
        async first() { return sql.prepare(query).get(...args) ?? null; },
        async run() { return { success: true, meta: sql.prepare(query).run(...args) }; },
        async all() { return { success: true, results: sql.prepare(query).all(...args) }; }
      };
    },
    async batch(statements) {
      sql.exec('BEGIN');
      try {
        const results = [];
        for (const statement of statements) results.push(await statement.run());
        sql.exec('COMMIT');
        return results;
      } catch (error) {
        sql.exec('ROLLBACK');
        throw error;
      }
    }
  };
}

const HOUR = 3600000, WEEK = 168 * HOUR, PART = 480000, LIMIT = 64000000;
const url = 'https://www.swisstransfer.com/d/00000000-0000-4000-8000-000000000000';
const origin = 'https://www.salisepp.ch';

async function fixture(t) {
  const fetch = t.mock.method(globalThis, 'fetch', () => assert.fail('Unexpected network request'));
  t.after(() => assert.equal(fetch.mock.callCount(), 0));
  const { onRequest } = await import('../functions/api/chantal/[action].js');
  const sql = new DatabaseSync(':memory:');
  t.after(() => sql.close());
  const key = 'OFFLINEA'.repeat(4);
  const env = { CHANTAL_DB: memoryD1(sql), CHANTAL_CARD_SHA256: createHash('sha256').update(key).digest('hex') };
  let now = Date.UTC(2027, 0, 6, 9);
  t.mock.method(Date, 'now', () => now);
  let cookie = '';
  async function api(mode, value = {}, status = 200, headers = {}) {
    const action = ['login', 'logout'].includes(mode) ? mode : 'aufnahme';
    const target = new URL('/api/chantal/' + action, origin);
    if (action === 'aufnahme') target.searchParams.set('do', mode);
    const binary = mode === 'put';
    const body = binary ? value : JSON.stringify(value);
    const request = new Request(target, {
      method: 'POST', body,
      headers: { origin, cookie, 'x-atelier': '1',
        'content-type': binary ? 'application/octet-stream' : 'application/json',
        'content-length': String(Buffer.byteLength(body)), ...headers }
    });
    const res = await onRequest({ request, params: { action }, env });
    assert.equal(res.status, status, mode + ' HTTP status');
    assert.match(res.headers.get('cache-control'), /private, no-store/);
    if (mode === 'login' && res.ok) {
      const session = res.headers.get('set-cookie');
      assert.match(session, /; Secure; HttpOnly; SameSite=Strict/);
      cookie = session.split(';')[0];
    }
    if (mode === 'get' && res.ok) {
      assert.equal(res.headers.get('content-type'), 'application/octet-stream');
      assert.equal(res.headers.get('content-disposition'), 'attachment');
      return Buffer.from(await res.arrayBuffer());
    }
    const result = await res.json();
    if (!res.ok) assert.ok(result.error);
    return result;
  }
  await api('list', {}, 401);
  await api('login', { key });
  const put = (id, n, data, status) => api('put', data, status, { 'x-clip': id, 'x-part': String(n) });
  const begin = (size, status, name = 'Test 360°.insv') => api('begin', { name, size }, status);
  const rows = () => ['chantal_drop_v1', 'chantal_chunk_v1'].map(table =>
    sql.prepare('SELECT count(*) AS n FROM ' + table).get().n);
  return { api, put, begin, rows, advance: ms => { now += ms; } };
}

test('private session, fixed SwissTransfer link, duplicate and removal', async t => {
  const { api, rows } = await fixture(t);
  await api('list', {}, 403, { origin: 'https://example.invalid' });
  await api('list', {}, 403, { 'x-atelier': '0' });
  assert.deepEqual(await api('list'), { items: [], limit: LIMIT, part: PART });
  for (const bad of [url.replace('https:', 'http:'), url.replace('swisstransfer.com', 'example.invalid'), url + '?foo=1']) {
    await api('add', { url: bad }, 422);
  }
  const link = await api('add', { url });
  assert.deepEqual(await api('add', { url }), link);
  const { items } = await api('list');
  assert.equal(items.length, 1);
  assert.equal(items[0].url, url);
  assert.equal(items[0].id, link.id);
  assert.equal(items[0].expires - items[0].made, WEEK);
  await api('get', { id: link.id, n: 0 }, 409);
  await api('remove', { id: link.id });
  assert.deepEqual(rows(), [0, 0]);
  await api('logout');
  await api('list', {}, 401);
});

test('out-of-order multipart upload, retries, byte-exact download and deletion', async t => {
  const { api, put, begin, rows } = await fixture(t);
  const source = Buffer.alloc(PART * 2 + 19);
  for (let i = 0; i < source.length; i++) source[i] = (i * 13 + Math.floor(i / PART)) & 255;
  const { id, part } = await begin(source.length);
  assert.equal(part, PART);
  const chunks = [0, 1, 2].map(n => source.subarray(n * part, (n + 1) * part));
  await put(id, 2, chunks[2]);
  await put(id, 0, chunks[0]);
  await put(id, 0, chunks[0]);
  assert.deepEqual(rows(), [1, 2]);
  assert.deepEqual((await api('list')).items, []);
  await api('get', { id, n: 0 }, 409);
  await api('finish', { id }, 409);
  await put(id, 1, chunks[1]);
  await api('finish', { id });
  await api('finish', { id });
  await put(id, 1, chunks[1], 422);
  const { items } = await api('list');
  assert.equal(items.length, 1);
  assert.equal(items[0].bytes, source.length);
  assert.equal(items[0].label, 'Test 360°.insv');
  await api('get', { id, n: 0 }, 401, { cookie: '' });
  const received = await Promise.all(chunks.map((_, n) => api('get', { id, n })));
  assert.ok(Buffer.concat(received).equals(source));
  await api('remove', { id });
  assert.deepEqual(rows(), [0, 0]);
  await api('get', { id, n: 0 }, 404);
});

test('file, body, chunk, inbox and entry limits', async t => {
  const { api, put, begin, rows } = await fixture(t);
  for (const size of [0, 1.5, LIMIT + 1]) await begin(size, 422);
  await begin(1, 422, 'notes.txt');
  await api('list', { padding: 'x'.repeat(2048) }, 413);
  const { id } = await begin(LIMIT);
  await begin(32000000);
  await begin(1, 409);
  await put(id, 0, Buffer.alloc(PART + 1), 413);
  await put(id, 0, Buffer.alloc(PART - 1), 422);
  await put(id, Math.ceil(LIMIT / PART), Buffer.alloc(1), 422);
  assert.deepEqual(rows(), [2, 0]);
  await api('remove', { id });
  for (let i = 1; i < 40; i++) await begin(1);
  await begin(1, 409);
  for (let i = 0; i < 32; i++) await api('add', { url: url + i });
  await api('add', { url }, 409);
  assert.deepEqual(rows(), [72, 0]);
});

test('one-hour pending deadline and seven-day retention from completion', async t => {
  const { api, put, begin, rows, advance } = await fixture(t);
  const pending = await begin(1);
  const { id } = await begin(1);
  await put(pending.id, 0, Buffer.of(1));
  await put(id, 0, Buffer.of(2));
  await api('add', { url });
  advance(HOUR - 1);
  await api('finish', { id });
  assert.deepEqual(rows(), [3, 2]);
  advance(1);
  await api('finish', { id: pending.id }, 404);
  assert.equal((await api('list')).items.length, 2);
  assert.deepEqual(rows(), [2, 1]);
  advance(WEEK - HOUR);
  assert.deepEqual((await api('list')).items.map(item => item.id), [id]);
  advance(HOUR - 2);
  assert.deepEqual(await api('get', { id, n: 0 }), Buffer.of(2));
  advance(1);
  await api('get', { id, n: 0 }, 404);
  assert.deepEqual((await api('list')).items, []);
  assert.deepEqual(rows(), [0, 0]);
});
