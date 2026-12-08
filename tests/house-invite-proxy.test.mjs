import assert from 'node:assert/strict';
import test from 'node:test';
import { randomBytes } from 'node:crypto';
import { onRequest as guest } from '../functions/api/haus-einladung.js';
import { onRequest as owner } from '../functions/api/haus-freigabe.js';

const origin = 'https://www.salisepp.ch';
const credential = 'Bearer ' + randomBytes(32).toString('base64url');
function req(path, extra = {}) {
  return new Request(origin + path, {
    method: 'POST', body: '{}',
    headers: { 'X-Salisepp-Haus': credential, Origin: origin, 'Content-Type': 'application/json', ...extra }
  });
}

test('fixed-origin relay preserves expiry and does not forward browser cookies', async t => {
  const exp = String(Date.now() + 86400000);
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push(url);
    assert.equal(options.headers['X-House-Ticket'], credential);
    assert.equal(options.headers.Cookie, undefined);
    assert.equal(options.redirect, 'manual');
    return new Response('{}', {headers:{'Content-Type':'application/json','X-Invite-Expires':exp}});
  });
  const r = await guest({request: req('/api/haus-einladung', { Cookie: 'unrelated=1' })});
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('X-Invite-Expires'), exp);
  assert.match(r.headers.get('Cache-Control'), /no-store/);
  assert.equal((await owner({ request:req('/api/haus-freigabe?action=status') })).status, 200);
  assert.equal((await owner({ request:req('/api/haus-freigabe?action=revoke') })).status, 200);
  assert.equal((await guest({ request:req('/api/haus-einladung?action=revoke') })).status, 400);
  assert.equal((await owner({ request:req('/api/haus-freigabe?action=redeem') })).status, 400);
  assert.equal((await guest({request:req('/api/haus-einladung',{Origin:'https://unrelated.example'})})).status,403);
  assert.deepEqual(calls.map(s=>new URL(s).pathname), ['/redeem','/status','/revoke']);
});

test('upstream redirects, unknown expiry and expired access never expose a body', async t => {
  for (const data of [{status:302}, {status:200}, {status:200,expiry:String(Date.now()-1000)}]) {
    const stub=t.mock.method(globalThis,'fetch',async()=>new Response('body',{
      status:data.status,headers:{'Content-Type':'application/json','X-Invite-Expires':data.expiry||''}
    }));
    const r=await guest({request:req('/api/haus-einladung')});
    assert.notEqual(r.status,200);
    assert.equal(await r.text(),'');
    stub.mock.restore();
  }
});
