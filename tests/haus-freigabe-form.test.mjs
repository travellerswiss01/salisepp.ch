import test from 'node:test';
import assert from 'node:assert/strict';
import { pbkdf2Sync, randomBytes, createCipheriv, createHmac, webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../dist/360/biottos/freigabe/freigabe.js', import.meta.url), 'utf8');
const week = 7 * 86400000;

function testForm({ validLink = true, active = false, expired = false, rejectOwner = false, outcomes = [], manage = false } = {}) {
  const token = randomBytes(32).toString('base64url');
  const fixturePin = randomBytes(8).toString('hex').toUpperCase();
  const salt = randomBytes(16), iv = randomBytes(12);
  const contentKey = pbkdf2Sync(fixturePin, salt, 600000, 32, 'sha256');
  const cipher = createCipheriv('aes-256-gcm', contentKey, iv);
  cipher.setAAD(Buffer.from('biottos:private-house:v1'));
  const plaintext = JSON.stringify({ kind: 'private-house', messages: { de: 'Test' }, scenes: [{ id: 'test0001' }] });
  const envelope = {
    v: 1, kdf: 600000, salt: salt.toString('base64'), iv: iv.toString('base64'),
    payload: Buffer.concat([cipher.update(plaintext), cipher.final(), cipher.getAuthTag()]).toString('base64'),
  };
  const durationStart = expired ? 90000000 : Date.now();
  let state = {
    active, startsAt: active || expired ? durationStart : null,
    expiresAt: active || expired ? durationStart + week : null,
  };
  if (manage) state.revoked=[];
  const calls = [], handlers = {}, ui = {}, observations = [];
  let displayedFrames = 0, clock = Date.now();
  class TestDate extends Date { static now() { return clock; } }
  function control(id) {
    const events = {};
    return ui[id] ||= {
      hidden: ['approval','retry','device-test','guest-keys','revoke-confirmation'].includes(id),
      value: id==='guest-slot'?'1':id==='guest-language'?'fr':'', textContent: '', events, disabled: false,
      addEventListener(kind, handler) { events[kind] = handler; },
      setAttribute() {}, removeAttribute() {}, focus() {},
      append(node) {
        if (id !== 'preview') return;
        if (displayedFrames) throw Error('Frames overlap');
        displayedFrames++;
        const n = observations.length + 1;
        const expected = createHmac('sha256',token).update('salisepp-haus-20261204:person:'+n).digest('base64url');
        observations.push(node.src === '/360/biottos/?haus=1#einladung=' + expected);
        const result = outcomes[n-1];
        const stage = {
          dataset: result === 'panorama' ? {rendered:'1'} : {still:'1'},
          getBoundingClientRect: () => ({width:360,height:400}),
          querySelector: () => ({complete:true,naturalWidth:result==='photo' ? 1200 : 0}),
        };
        node.contentDocument = { getElementById: (name) => name === 'private-door' ?
          {open:true,querySelector:()=>stage} : {hidden:result !== 'pin-prompt'} };
        node.remove = () => { displayedFrames--; };
      },
      replaceChildren() {},
    };
  }
  const path = '/360/biottos/freigabe/';
  let draft;
  const location = { pathname:path, origin:'https://www.salisepp.ch',protocol:'https:', hash:validLink ? '#aktivieren=' + token : '#invalid',
    assign(uri){draft=new URL(uri);}
  };
  const fetch = async (url, options) => {
    calls.push(url);
    assert.equal(options.redirect, 'error');
    assert.equal(options.mode, 'same-origin');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'no-referrer');
    assert.equal(options.cache, 'no-store');
    if (url === '/360/biottos/haus-inhalt-v5.json') return Response.json(envelope);
    assert.equal(options.method, 'POST');
    assert.equal(options.headers['X-Salisepp-Haus'], 'Bearer ' + token);
    assert.ok(!options.body.includes(fixturePin));
    if (rejectOwner) return new Response(null, { status:403 });
    if (url === '/api/haus-freigabe?action=activate') {
      assert.deepEqual(JSON.parse(options.body), { contentKey:contentKey.toString('base64url') });
      state = { active:true, startsAt:durationStart, expiresAt:durationStart+week };
    } else if (url === '/api/haus-freigabe?action=revoke') {
      assert.ok(manage);
      const {slot}=JSON.parse(options.body);
      assert.ok(slot >= 1 && slot <= 5);
      if (!state.revoked.includes(slot)) state.revoked.push(slot);
    } else {
      assert.equal(url, '/api/haus-freigabe?action=status');
      assert.deepEqual(JSON.parse(options.body), {});
    }
    return Response.json(state);
  };
  const sandbox = {
    window: { isSecureContext:true }, location, document:{ getElementById:control, createElement:()=>({}) },
    history: { replaceState(_state, _title, newPath) { assert.equal(newPath,path); location.hash=''; } },
    addEventListener(name, handler) { handlers[name]=handler; },
    fetch, URL, TextEncoder, TextDecoder, Uint8Array, atob, btoa, AbortController, crypto:webcrypto, Intl, Date:TestDate,
    matchMedia:()=>({matches:true}), navigator:{maxTouchPoints:5},
    setTimeout(resolve,delay){ clock+=delay; return setImmediate(resolve); },
  };
  vm.runInNewContext(source, sandbox);
  handlers.DOMContentLoaded();
  return {
    ui, calls, location, fixturePin, observations, displayedFrames:()=>displayedFrames, close:handlers.pagehide,
    draft:()=>draft, validToken(slot){return createHmac('sha256',token).update('salisepp-haus-20261204:person:'+slot).digest('base64url');},
    async submit(pin) {
      ui.pin.value = pin;
      await ui.approval.events.submit({preventDefault(){}});
    },
  };
}

test('access form scrubs the personal fragment before the first request and only shows up after authorization', async () => {
  for (const options of [{validLink:false},{rejectOwner:true},{expired:true},{active:true}]) {
    const f = testForm(options);
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(f.location.hash, '');
    assert.equal(f.ui.approval.hidden, true);
    assert.equal(f.calls.length, options.validLink === false ? 0 : 1);
    if (options.active) assert.match(f.ui.status.textContent,/sind freigeschaltet/);
    else if (options.expired) assert.match(f.ui.status.textContent,/sind abgelaufen/);
    else assert.match(f.ui.status.textContent,/ungültig oder abgelaufen/);
  }
});

test('owner prepares a French invitation and revokes only the confirmed numbered link',async()=>{
  const f=testForm({active:true,manage:true});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(f.ui['guest-keys'].hidden,false);
  f.ui['guest-slot'].value='3';f.ui['guest-slot'].events.change();
  await f.ui['prepare-email'].events.click();
  assert.equal(f.draft().protocol,'mailto:');
  assert.match(f.draft().searchParams.get('subject'),/invitation/);
  assert.ok(f.draft().searchParams.get('body').includes('?lang=fr#einladung='+f.validToken(3)));
  f.ui['revoke-key'].events.click();
  assert.equal(f.ui['revoke-confirmation'].hidden,false);
  f.ui['cancel-revoke'].events.click();
  assert.ok(!f.calls.some(url=>url.endsWith('=revoke')));
  f.ui['revoke-key'].events.click();await f.ui['confirm-revoke'].events.click();
  assert.equal(f.ui['prepare-email'].disabled,true);
  assert.match(f.ui['key-status'].textContent,/Link 3 ist widerrufen/);
  f.ui['guest-slot'].value='2';f.ui['guest-slot'].events.change();
  assert.equal(f.ui['prepare-email'].disabled,false);
  assert.equal(f.calls.filter(url=>url.endsWith('=revoke')).length,1);
});

test('wrong PIN stays local; valid PIN releases correct derived key once and shows the expiry', async () => {
  const f = testForm();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(f.ui.approval.hidden, false);
  await f.submit('WRONGDEMO');
  assert.match(f.ui.status.textContent,/PIN stimmt nicht/);
  assert.equal(f.ui.pin.value, '');
  assert.equal(f.calls.filter(url=>url.includes('action=activate')).length, 0);
  await f.submit(f.fixturePin.toLowerCase());
  assert.equal(f.ui.approval.hidden, true);
  assert.equal(f.ui['device-test'].hidden, false);
  assert.equal(f.ui.pin.value, '');
  assert.match(f.ui.status.textContent,/gelten bis/);
  assert.equal(f.calls.filter(url=>url.includes('action=activate')).length, 1);
  f.close();
});

test('authenticated owner checks the exact five derived guest routes sequentially and classifies actual room signals', async () => {
  const f = testForm({active:true,outcomes:['panorama','photo','pin-prompt','unloaded-image','panorama']});
  await new Promise((resolve)=>setImmediate(resolve));
  assert.equal(f.ui['device-test'].hidden,false);
  await f.ui['run-test'].events.click();
  assert.deepEqual(f.observations,[true,true,true,true,true]);
  assert.equal(f.displayedFrames(),0);
  assert.equal(f.ui['test-status'].textContent,'Mobile Touch-Ansicht · 2 in 360°, 1 als Foto, 2 ohne bestätigte Ansicht.');
  assert.equal(f.calls.length,2);
});
