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

  async function guestToken(slot) {
    const key = await crypto.subtle.importKey('raw', encoder.encode(ownerToken),
      {name:'HMAC', hash:'SHA-256'}, false, ['sign']);
    const signature = new Uint8Array(await crypto.subtle.sign('HMAC', key,
      encoder.encode('salisepp-haus-20261204:person:' + slot)));
    try { return base64url(signature); } finally { signature.fill(0); }
  }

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
    if (state.revoked !== undefined && (!Array.isArray(state.revoked) || state.revoked.length > 5 ||
        !state.revoked.every(slot => Number.isInteger(slot) && slot >= 1 && slot <= 5))) throw Error();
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
    const keys = document.getElementById('guest-keys'), slot = document.getElementById('guest-slot');
    const language = document.getElementById('guest-language'), keyStatus = document.getElementById('key-status');
    const mail = document.getElementById('prepare-email'), revoke = document.getElementById('revoke-key');
    const confirmation = document.getElementById('revoke-confirmation');
    const confirmRevoke = document.getElementById('confirm-revoke'), cancelRevoke = document.getElementById('cancel-revoke');
    let revoked = [], pendingSlot = 0;
    let working = false;

    function updateKey() {
      pendingSlot = 0;confirmation.hidden = true;
      const blocked = revoked.includes(Number(slot.value));
      keyStatus.textContent = 'Link ' + slot.value + (blocked ? ' ist widerrufen.' : ' ist gültig.');
      mail.disabled = revoke.disabled = blocked;
    }
    slot.addEventListener('change', updateKey);
    revoke.addEventListener('click', () => {
      if (keys.hidden || revoke.disabled) return;
      pendingSlot = Number(slot.value);
      document.getElementById('revoke-description').textContent =
        'Link ' + pendingSlot + ' dauerhaft sperren? Die anderen Gastlinks bleiben gültig.';
      confirmation.hidden = false;cancelRevoke.focus();
    });
    cancelRevoke.addEventListener('click', () => { updateKey();revoke.focus(); });
    confirmRevoke.addEventListener('click', async () => {
      if (keys.hidden || confirmRevoke.disabled || !pendingSlot || pendingSlot !== Number(slot.value)) return;
      const target = pendingSlot;pendingSlot = 0;confirmRevoke.disabled = slot.disabled = true;
      try {
        const state = await ownerRequest('revoke', {slot:target});
        if (state.active && !state.revoked?.includes(target)) throw Error();
        show(state);
      } catch (error) { showError(error); }
      finally { confirmRevoke.disabled = slot.disabled = false;if (!keys.hidden) slot.focus(); }
    });
    mail.addEventListener('click', async () => {
      if (keys.hidden || mail.disabled || !ownerToken) return;
      const selected = Number(slot.value), locale = language.value;
      const templates = {
        fr:['Votre invitation à la visite privée','Bonjour,\n\nVoici votre lien personnel pour visiter le bien.','Ce lien est réservé à votre usage.'],
        en:['Your invitation to a private viewing','Hello,\n\nUse your personal link to explore the property.','Please keep this link private.'],
        de:['Deine Einladung zum privaten Hausrundgang','Guten Tag\n\nMit diesem persönlichen Link kannst du das Haus besichtigen.','Bitte behalte den Link für dich.']
      };
      mail.disabled = true;
      try {
        const state = await ownerRequest('status',{});
        if (!state.active || !state.revoked || state.revoked.includes(selected)) {show(state);return;}
        const token = await guestToken(selected);
        if (!ownerToken || Number(slot.value) !== selected || language.value !== locale) return;
        const link = new URL('/360/biottos/', location.origin);
        link.searchParams.set('lang',locale);link.hash='einladung='+token;
        const [subject, intro, privacy] = templates[locale];
        location.assign('mailto:?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(intro+'\n\n'+link.href+'\n\n'+privacy));
      } catch (error) { showError(error); }
      finally { if (!keys.hidden) updateKey(); }
    });
    function show(state) {
      retry.hidden = true;
      form.hidden = true;
      testSection.hidden = true;
      keys.hidden = true;
      if (state.expiresAt === null) {
        status.textContent = 'Die fünf Hauslinks warten auf deine Freigabe.';
        form.hidden = false;
      } else if (state.active) {
        const end = new Intl.DateTimeFormat('de-CH', {
          timeZone: 'Europe/Zurich', dateStyle: 'long', timeStyle: 'short'
        }).format(state.expiresAt);
        revoked = state.revoked || [];
        status.textContent = (revoked.length ? (5-revoked.length)+' von fünf Hauslinks sind freigeschaltet.' :
          'Die fünf Hauslinks sind freigeschaltet.') + ' Sie gelten bis ' + end + ' Uhr (Schweizer Zeit).';
        testSection.hidden = false;
        if (state.revoked) { keys.hidden = false;updateKey(); }
      } else {
        status.textContent = 'Die sieben Tage für diese Hauslinks sind abgelaufen.';
        ownerToken = '';
      }
    }

    function showError(error) {
      form.hidden = true;
      retry.hidden = true;
      testSection.hidden = true;
      keys.hidden = true;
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
        const mobile = matchMedia('(max-width: 900px)').matches &&
          (navigator.maxTouchPoints > 0 || ('ontouchstart' in window));
        const device = mobile ? 'Mobile Touch-Ansicht' : 'Desktop-Ansicht';
        const counts = { panorama: 0, photo: 0, failed: 0 };
        const labels = { panorama: '360°-Innenansicht geladen', photo: 'Fotoansicht geladen', failed: 'Innenansicht nicht bestätigt' };
        for (let i = 1; i <= 5 && !controller.signal.aborted; i++) {
          if (state.revoked?.includes(i)) {
            const row = document.createElement('li');row.textContent = 'Link '+i+' wurde widerrufen.';results.append(row);
            continue;
          }
          testStatus.textContent = device + ' · Link ' + i + ' von 5 wird geöffnet.';
          let outcome;
          try { outcome = await checkGuestView(preview, await guestToken(i), i); }
          catch { outcome = 'failed'; }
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
