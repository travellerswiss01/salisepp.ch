const siteOrigin = 'https://www.salisepp.ch';
const route = '/api/haus-kurzcode';
const assetRoot = '/360/biottos/';
const cookieName = '__Secure-salisepp-haustuer';
const cookieFlags = 'Path=' + route + '; Secure; HttpOnly; SameSite=Strict';
const sessionMillis = 30 * 60 * 1000;
const roomId = /^(?:[a-z0-9]{6,24}|[a-f0-9]{16}-boden)$/;
const encoder = new TextEncoder();
const decoder = new TextDecoder();
const safeHeaders = {
  'Cache-Control': 'private, no-store, max-age=0',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Vary': 'Cookie, Origin'
};

const createLimitTable = `CREATE TABLE IF NOT EXISTS house_short_limits (
  id INTEGER PRIMARY KEY CHECK(id=1),
  window_start INTEGER NOT NULL, window_count INTEGER NOT NULL,
  day_start INTEGER NOT NULL, day_count INTEGER NOT NULL
)`;

// Every edge checks the same D1 row before returning a result. A valid
// attempt adds zero failures and is still refused when the budget is spent.
const reserveAttempt = `INSERT INTO house_short_limits
  (id, window_start, window_count, day_start, day_count)
  VALUES (1, unixepoch(), ?, unixepoch(), ?)
  ON CONFLICT(id) DO UPDATE SET
    window_start = CASE WHEN excluded.window_start >= window_start + 900 THEN excluded.window_start ELSE window_start END,
    window_count = CASE WHEN excluded.window_start >= window_start + 900 THEN excluded.window_count ELSE window_count + excluded.window_count END,
    day_start = CASE WHEN excluded.day_start >= day_start + 86400 THEN excluded.day_start ELSE day_start END,
    day_count = CASE WHEN excluded.day_start >= day_start + 86400 THEN excluded.day_count ELSE day_count + excluded.day_count END
  WHERE (excluded.window_start >= window_start + 900 OR window_count < 6)
    AND (excluded.day_start >= day_start + 86400 OR day_count < 24)
  RETURNING id`;

function reply(status, body = null, headers = {}) {
  return new Response(body, { status, headers: { ...safeHeaders, ...headers } });
}

async function smallBody(request) {
  if (!request.body || Number(request.headers.get('Content-Length')) > 512) return null;
  const reader = request.body.getReader();
  const bytes = new Uint8Array(512);
  let length = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value.length > bytes.length - length) {
        void reader.cancel().catch(() => {});
        return null;
      }
      bytes.set(value, length);
      length += value.length;
    }
    const value = JSON.parse(decoder.decode(bytes.subarray(0, length)));
    return value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === 1 ? value : null;
  } catch {
    return null;
  } finally {
    bytes.fill(0);
    reader.releaseLock();
  }
}

function from64(text) {
  return Uint8Array.from(atob(text), c => c.charCodeAt(0));
}

function to64url(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function from64url(text) {
  return from64(text.replace(/-/g, '+').replace(/_/g, '/'));
}

function settings(env) {
  const cfg = JSON.parse(env.HOUSE_SHORT_ACCESS);
  if (!env.HOUSE_SHORT_DB || !env.ASSETS || !/^M\d{5}$/.test(cfg.code) ||
      ![cfg.roomKey, cfg.signingKey].every(value => typeof value === 'string' && /^[A-Za-z0-9+/]{43}=$/.test(value) && from64(value).length === 32) ||
      cfg.roomKey === cfg.signingKey) throw Error();
  let deadline = Infinity;
  if (cfg.expires !== 'until-revoked') {
    if (typeof cfg.expires !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(cfg.expires)) throw Error();
    deadline = Date.parse(cfg.expires);
    const canonical = cfg.expires.includes('.') ? cfg.expires : cfg.expires.replace('Z', '.000Z');
    if (!Number.isSafeInteger(deadline) || new Date(deadline).toISOString() !== canonical) throw Error();
  }
  return { ...cfg, deadline };
}

async function macKey(cfg) {
  const raw = from64(cfg.signingKey);
  try {
    return await crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
  } finally {
    raw.fill(0);
  }
}

// Include the secret configuration in the MAC input to invalidate sessions on
// rotation or revocation. Only the timestamp, nonce and MAC travel in the cookie.
function sessionData(cfg, stamp) {
  return encoder.encode(['house-session-v1', siteOrigin, cfg.code, cfg.roomKey, cfg.expires, stamp].join('|'));
}

async function issueCookie(cfg, key, expires) {
  const nonce = to64url(crypto.getRandomValues(new Uint8Array(16)));
  const stamp = expires + '.' + nonce;
  const signature = await crypto.subtle.sign('HMAC', key, sessionData(cfg, stamp));
  const seconds = Math.max(0, Math.ceil((expires - Date.now()) / 1000));
  return cookieName + '=' + stamp + '.' + to64url(signature) + '; Max-Age=' + seconds + '; ' + cookieFlags;
}

async function sessionExpiry(request, cfg, key) {
  const cookies = (request.headers.get('Cookie') || '').split(';').map(c => c.trim()).filter(c => c.startsWith(cookieName + '='));
  if (cookies.length !== 1) return 0;
  const token = /^(\d{13})\.([a-zA-Z0-9_-]{22})\.([a-zA-Z0-9_-]{43})$/.exec(cookies[0].slice(cookieName.length + 1));
  if (!token) return 0;
  const expires = Number(token[1]);
  if (expires <= Date.now() || expires > cfg.deadline || expires > Date.now() + sessionMillis) return 0;
  const signature = from64url(token[3]);
  const valid = await crypto.subtle.verify('HMAC', key, signature, sessionData(cfg, token[1] + '.' + token[2]));
  return valid ? expires : 0;
}

async function openAssets(env, cfg) {
  const rawKey = from64(cfg.roomKey);
  let key;
  try {
    key = await crypto.subtle.importKey('raw', rawKey, 'AES-GCM', false, ['decrypt']);
  } finally {
    rawKey.fill(0);
  }
  async function asset(path) {
    const res = await env.ASSETS.fetch(new Request(siteOrigin + assetRoot + path));
    if (!res.ok) throw Error();
    return res;
  }
  function decrypt(iv, aad, data) {
    return crypto.subtle.decrypt({ name: 'AES-GCM', iv, additionalData: encoder.encode(aad) }, key, data);
  }
  const sealed = await (await asset('haus-inhalt-v5.json')).json();
  if (sealed.v !== 1 || typeof sealed.payload !== 'string') throw Error();
  const manifestBytes = new Uint8Array(await decrypt(from64(sealed.iv), 'biottos:private-house:v1', from64(sealed.payload)));
  let manifest;
  try {
    manifest = JSON.parse(decoder.decode(manifestBytes));
  } finally {
    manifestBytes.fill(0);
  }
  if (manifest.kind !== 'private-house' || typeof manifest.messages?.de !== 'string' || !Array.isArray(manifest.scenes)) throw Error();
  const scenes = manifest.scenes.filter(s => typeof s?.id === 'string' && roomId.test(s.id) && typeof s.names?.de === 'string').slice(0, 8);
  if (!scenes.length) throw Error();
  return {
    manifest: {
      kind: manifest.kind, messages: manifest.messages,
      scenes: scenes.map(({ id, names, yaw, pitch }) => ({
        id, names,
        ...(Number.isFinite(yaw) && { yaw }), ...(Number.isFinite(pitch) && { pitch })
      }))
    },
    async room(id) {
      if (!scenes.some(s => s.id === id)) return null;
      const packed = new Uint8Array(await (await asset('privat/' + id + '.bin')).arrayBuffer());
      if (packed.length < 30 || packed.length > 14 * 1024 * 1024) throw Error();
      return decrypt(packed.subarray(0, 12), 'biottos:private-room:' + id, packed.subarray(12));
    }
  };
}

export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  const origin = request.headers.get('Origin');
  const fetchSite = request.headers.get('Sec-Fetch-Site');
  if (request.method !== 'POST') return reply(405);
  if (url.origin !== siteOrigin || url.pathname !== route || url.search ||
      (origin !== siteOrigin && !(origin === 'null' && fetchSite === 'same-origin')) ||
      (fetchSite && fetchSite !== 'same-origin')) return reply(403);
  if (request.headers.get('Content-Type')?.split(';')[0].trim() !== 'application/json') return reply(415);
  const body = await smallBody(request);
  if (!body) return reply(400);
  if (body.logout === true) return reply(204, null, { 'Set-Cookie': cookieName + '=; Max-Age=0; ' + cookieFlags });
  try {
    const cfg = settings(env);
    if (cfg.deadline <= Date.now()) return reply(410);
    if (typeof body.code === 'string' && /^M\d{5}$/.test(body.code)) {
      const key = await macKey(cfg);
      const expected = await crypto.subtle.sign('HMAC', key, encoder.encode('house-code-v1|' + cfg.code));
      const valid = await crypto.subtle.verify('HMAC', key, expected, encoder.encode('house-code-v1|' + body.code));
      const failures = valid ? 0 : 1;
      const [, result] = await env.HOUSE_SHORT_DB.batch([
        env.HOUSE_SHORT_DB.prepare(createLimitTable),
        env.HOUSE_SHORT_DB.prepare(reserveAttempt).bind(failures, failures)
      ]);
      if (!result?.success || !Array.isArray(result.results)) throw Error();
      if (!result.results.length) return reply(429);
      if (result.results.length !== 1 || result.results[0].id !== 1) throw Error();
      if (!valid) return reply(403);
      const { manifest } = await openAssets(env, cfg);
      const expires = Math.min(Date.now() + sessionMillis, cfg.deadline);
      const cookie = await issueCookie(cfg, key, expires);
      if (expires <= Date.now()) return reply(410);
      return reply(200, JSON.stringify(manifest), {
        'Set-Cookie': cookie, 'X-House-Expires': String(expires), 'Content-Type': 'application/json; charset=utf-8'
      });
    }
    if (typeof body.scene !== 'string' || !roomId.test(body.scene)) return reply(400);
    const expires = await sessionExpiry(request, cfg, await macKey(cfg));
    if (!expires) return reply(401);
    const assets = await openAssets(env, cfg);
    const room = await assets.room(body.scene);
    if (expires <= Date.now()) return reply(401);
    if (!room) return reply(404);
    return reply(200, room, { 'X-House-Expires': String(expires), 'Content-Type': 'application/octet-stream' });
  } catch {
    return reply(503);
  }
}
