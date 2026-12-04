(() => {
  'use strict';

  let ownerToken = /^#aktivieren=([A-Za-z0-9_-]{43})$/.exec(location.hash)?.[1] || '';
  if (location.hash) {
    try { history.replaceState(null, '', location.pathname); }
    catch { ownerToken = ''; }
  }

  const controller = new AbortController();
  const encoder = new TextEncoder();
  const decode = (value) => Uint8Array.from(atob(value), (letter) => letter.charCodeAt(0));
  const base64url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const endpoint = '/api/haus-freigabe?action=';
  const manifestPath = '/360/biottos/haus-inhalt-v5.json';
  const options = {
    cache: 'no-store', credentials: 'omit', mode: 'same-origin', redirect: 'error',
    referrerPolicy: 'no-referrer', signal: controller.signal,
  };

  class AccessClosed extends Error {}
  class IncorrectPin extends Error {}

  async function checkGuestView(host, token, index) {
    const frame = document.createElement('iframe');
    frame.title = 'Vorschau für Link ' + index;
    frame.referrerPolicy = 'no-referrer';
    frame.src = '/360/biottos/?haus=1#einladung=' + token;
    try {
      host.append(frame);
      const deadline = Date.now() + 45000;
      while (Date.now() < deadline && !controller.signal.aborted) {
        const page = frame.contentDocument;
        const dialog = page?.getElementById('private-door');
        const form = page?.getElementById('private-door-form');
        const stage = dialog?.querySelector('.private-room-canvas');
        if (dialog?.open && form?.hidden && stage?.getBoundingClientRect().width > 0 &&
            stage.getBoundingClientRect().height > 0) {
          if (stage.dataset.still === '1') {
            const image = stage.querySelector('img.private-room-still');
            if (image?.complete && image.naturalWidth > 0) return 'photo';
          } else if (stage.dataset.rendered === '1') { return 'panorama'; }
        }
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
      return 'failed';
    } finally { frame.remove(); }
  }

  async function ownerRequest(action, data) {
    const response = await fetch(endpoint + action, {
      ...options, method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Salisepp-Haus': 'Bearer ' + ownerToken },
      body: JSON.stringify(data),
    });
    if ([401, 403, 410].includes(response.status)) throw new AccessClosed();
    if (!response.ok) throw Error();
    const state = await response.json();
    if (typeof state.active !== 'boolean') throw Error();
    if (state.active || state.expiresAt !== null) {
      if (!Number.isSafeInteger(state.startsAt) || !Number.isSafeInteger(state.expiresAt) ||
          state.expiresAt - state.startsAt !== 7 * 86400000) throw Error();
    } else if (state.startsAt !== null) throw Error();
    return state;
  }

  async function validatePin(value) {
    const response = await fetch(manifestPath, options);
    if (!response.ok) throw Error();
    const envelope = await response.json();
    if (envelope?.v !== 1 || envelope.kdf !== 600000 ||
        typeof envelope.salt !== 'string' || typeof envelope.iv !== 'string' ||
        typeof envelope.payload !== 'string' || envelope.payload.length > 256 * 1024) throw Error();
    const pinBytes = encoder.encode(value.replace(/[\s-]+/g, '').toUpperCase());
    let material;
    try { material = await crypto.subtle.importKey('raw', pinBytes, 'PBKDF2', false, ['deriveKey']); }
    finally { pinBytes.fill(0); }
    const key = await crypto.subtle.deriveKey({
      name: 'PBKDF2', hash: 'SHA-256', iterations: envelope.kdf, salt: decode(envelope.salt)
    }, material, { name: 'AES-GCM', length: 256 }, true, ['decrypt']);
    const iv = decode(envelope.iv);
    if (iv.length !== 12) throw Error();
    let decoded;
    try {
      decoded = await crypto.subtle.decrypt({
        name: 'AES-GCM', iv, additionalData: encoder.encode('biottos:private-house:v1')
      }, key, decode(envelope.payload));
    } catch (error) {
      if (error.name === 'OperationError') throw new IncorrectPin();
      throw error;
    }
    try {
      const manifest = JSON.parse(new TextDecoder().decode(decoded));
      if (manifest.kind !== 'private-house' || typeof manifest.messages?.de !== 'string' ||
          !Array.isArray(manifest.scenes) || !manifest.scenes.length) throw Error();
    } finally { new Uint8Array(decoded).fill(0); }
    return new Uint8Array(await crypto.subtle.exportKey('raw', key));
  }

  addEventListener('pagehide', () => {
    ownerToken = '';
    controller.abort();
    const field = document.getElementById('pin');
    if (field) field.value = '';
  }, { once: true });

  addEventListener('DOMContentLoaded', () => {
    const status = document.getElementById('status');
    const form = document.getElementById('approval');
    const pin = document.getElementById('pin');
    const submit = document.getElementById('submit');
    const retry = document.getElementById('retry');
    const testSection = document.getElementById('device-test');
    const runTest = document.getElementById('run-test');
    const testStatus = document.getElementById('test-status');
    const results = document.getElementById('test-results');
    const preview = document.getElementById('preview');
    let working = false;

    function show(state) {
      retry.hidden = true;
      form.hidden = true;
      testSection.hidden = true;
      if (state.expiresAt === null) {
        status.textContent = 'Die fünf Hauslinks warten auf deine Freigabe.';
        form.hidden = false;
      } else if (state.active) {
        const end = new Intl.DateTimeFormat('de-CH', {
          timeZone: 'Europe/Zurich', dateStyle: 'long', timeStyle: 'short'
        }).format(state.expiresAt);
        status.textContent = 'Die fünf Hauslinks sind freigeschaltet. Sie gelten bis ' + end + ' Uhr (Schweizer Zeit).';
        testSection.hidden = false;
      } else {
        status.textContent = 'Die sieben Tage für diese Hauslinks sind abgelaufen.';
        ownerToken = '';
      }
    }

    function showError(error) {
      form.hidden = true;
      retry.hidden = true;
      testSection.hidden = true;
      if (error instanceof AccessClosed) {
        status.textContent = 'Dieser Freigabelink ist ungültig oder abgelaufen. Öffne deinen persönlichen Freigabelink erneut.';
        ownerToken = '';
      } else {
        status.textContent = 'Der Status ist gerade nicht abrufbar. Du kannst die Freigabe erneut prüfen.';
        retry.hidden = false;
      }
    }

    async function check() {
      retry.hidden = true;
      try { show(await ownerRequest('status', {})); }
      catch (error) { showError(error); }
    }
    retry.addEventListener('click', check);
    runTest.addEventListener('click', async () => {
      if (!ownerToken || runTest.disabled || testSection.hidden) return;
      runTest.disabled = true;
      results.replaceChildren();
      testStatus.textContent = 'Die Gültigkeit der fünf Links wird geprüft.';
      try {
        const state = await ownerRequest('status', {});
        if (!state.active) { show(state); return; }
        const key = await crypto.subtle.importKey('raw', encoder.encode(ownerToken),
          { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
        const mobile = matchMedia('(max-width: 900px)').matches &&
          (navigator.maxTouchPoints > 0 || ('ontouchstart' in window));
        const device = mobile ? 'Mobile Touch-Ansicht' : 'Desktop-Ansicht';
        const counts = { panorama: 0, photo: 0, failed: 0 };
        const labels = { panorama: '360°-Innenansicht geladen', photo: 'Fotoansicht geladen', failed: 'Innenansicht nicht bestätigt' };
        for (let i = 1; i <= 5 && !controller.signal.aborted; i++) {
          testStatus.textContent = device + ' · Link ' + i + ' von 5 wird geöffnet.';
          const signature = new Uint8Array(await crypto.subtle.sign('HMAC', key,
            encoder.encode('salisepp-haus-20261204:person:' + i)));
          let outcome;
          try { outcome = await checkGuestView(preview, base64url(signature), i); }
          catch { outcome = 'failed'; }
          finally { signature.fill(0); }
          if (controller.signal.aborted) return;
          counts[outcome]++;
          const item = document.createElement('li');
          item.textContent = labels[outcome];
          results.append(item);
        }
        testStatus.textContent = device + ' · ' + counts.panorama + ' in 360°, ' + counts.photo +
          ' als Foto, ' + counts.failed + ' ohne bestätigte Ansicht.';
      } catch (error) {
        if (error instanceof AccessClosed) { showError(error); }
        else { testStatus.textContent = 'Der Test konnte nicht abgeschlossen werden. Du kannst ihn erneut starten.'; }
      } finally { runTest.disabled = false; }
    });
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (working || form.hidden || !ownerToken || !pin.value) return;
      working = true;
      submit.disabled = true;
      pin.removeAttribute('aria-invalid');
      status.textContent = 'Dein Browser prüft den Haus-PIN.';
      let rawKey;
      try {
        const verify = validatePin(pin.value);
        pin.value = '';
        rawKey = await verify;
        status.textContent = 'Die fünf Hauslinks werden freigeschaltet.';
        const data = { contentKey: base64url(rawKey) };
        let state;
        try { state = await ownerRequest('activate', data); }
        finally { data.contentKey = ''; }
        if (!state.active) throw Error();
        show(state);
      } catch (error) {
        if (error instanceof IncorrectPin) {
          status.textContent = 'Der PIN stimmt nicht. Gib deinen bisherigen Haus-PIN nochmals ein.';
          pin.setAttribute('aria-invalid', 'true');
          pin.focus();
        } else { showError(error); }
      } finally {
        rawKey?.fill(0);
        submit.disabled = false;
        working = false;
      }
    });

    if (!ownerToken) { showError(new AccessClosed()); return; }
    if (location.protocol !== 'https:' || !window.isSecureContext || !crypto.subtle) {
      status.textContent = 'Öffne deinen persönlichen Freigabelink über HTTPS in einem aktuellen Browser.';
      return;
    }
    check();
  }, { once: true });
})();
