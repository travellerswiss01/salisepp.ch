(() => {
  'use strict';
  const items = [['live', '360° live'], ['replay', 'Live und Replay'], ['vip', 'VIP mit Videogruss']];
  const mounts = new WeakMap();
  const money = raw => {
    const s = String(raw ?? '').trim().replace(',', '.');
    if (!/^\d{1,7}(?:\.\d{1,2})?$/.test(s) || Number(s) <= 0) return '';
    return Number(s).toFixed(2);
  };
  function shop(raw) {
    const str = String(raw || '').trim();
    if (!/^https:\/\//i.test(str) || /[\s\\]/.test(str) || str.length > 2048) return '';
    try {
      const u = new URL(str);
      const names = u.hostname.split('.');
      if (u.protocol !== 'https:' || u.port || u.username || u.password ||
          names.length < 2 || u.hostname.length > 253 ||
          !names.every(n => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(n)) ||
          !/^(?:[a-z]{2,63}|xn--[a-z0-9-]{2,59})$/i.test(names.at(-1)) ||
          /(^|\.)(?:localhost|local|internal|invalid|lan|home|test|example|onion|example\.com|example\.org|example\.net|localdomain|nip\.io|sslip\.io)$/i.test(u.hostname)) return '';
      const dest = decodeURIComponent(u.pathname + u.search + u.hash);
      if (/(?:^|[\/?&#;])(?:access[_-]?token|token|key|secret|password|passwd|api[_-]?key|session(?:[_-]?id)?|auth(?:orization)?|bearer|client[_-]?secret|signature|sig|jwt|x-amz-[\w-]+|x-goog-[\w-]+|refresh[_-]?token|private[_-]?key|ticket[_-]?token|passcode|auth[_-]?token)(?:=|\/|$)/i.test(dest) ||
          /(?:sk|rk)_(?:live|test)_|_secret_|eyJ[\w-]{12,}\.[\w-]+\.|[\r\n]/i.test(dest)) return '';
      return u.href;
    } catch { return ''; }
  }
  const normalized = state => Object.fromEntries(items.map(([id]) => {
    const item = state?.offers?.[id] || {};
    return [id,{price:money(item.price)||String(item.price??''),url:String(item.url||''),active:item.active===true}];
  }));
  function mount(host, {initial, save, logout, fanUrl}={}) {
    mounts.get(host)?.();
    let version = initial?.version ?? 0;
    let original = normalized(initial);
    let dirty = false, busy = false, conflict = false, disposed = false;
    const node = document.createElement('section');
    node.className = 'ca-shell';
    node.lang = 'de-CH';
    node.innerHTML = `
      <header class="ca-top"><div class="ca-brand">Chantal<span>.</span></div>
        <div class="ca-tools"><a class="ca-text" target="_blank" rel="noopener noreferrer" data-fan hidden>Fanansicht öffnen</a>
        <button type="button" class="ca-text" data-logout>Abmelden</button></div></header>
      <div class="ca-intro"><div class="ca-kicker">Chantal Studio</div>
        <h1>Deine <em>Tickets</em></h1>
        <p>Lege den Preis zuerst im Ticketshop fest. Trage hier denselben Betrag und den öffentlichen Kauflink ein.</p>
      </div>
      <form class="ca-form" novalidate autocomplete="off">
        <div class="ca-layout">
          <div class="ca-items">${items.map(([id,name])=>`
            <section class="ca-item" data-id="${id}" aria-label="${name}">
              <div class="ca-row"><h2>${name}</h2>
                <label class="ca-toggle">
                  <input type="checkbox" name="${id}_active" role="switch" aria-label="${name} anzeigen">
                  <span class="ca-knob" aria-hidden="true"></span><span class="ca-state">Pausiert</span>
                </label>
              </div>
              <div class="ca-inputs">
                <label class="ca-label"><span>Preis in CHF</span>
                  <input name="${id}_price" type="text" inputmode="decimal" maxlength="12" placeholder="0.00" aria-label="${name} Preis in CHF">
                </label>
                <div class="ca-link"><label class="ca-label"><span>Öffentlicher Ticketlink</span>
                  <input name="${id}_url" type="url" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="2048" placeholder="https://" aria-label="${name} öffentlicher Ticketlink">
                </label>
                <a class="ca-check" data-check target="_blank" rel="noopener noreferrer" aria-label="${name} im Shop prüfen" hidden>Im Shop prüfen</a></div>
              </div>
              <p class="ca-error" role="alert" hidden></p>
            </section>`).join('')}
            <p class="ca-note">Verwende nur öffentliche Verkaufsseiten. Persönliche Zugangslinks, Videolinks oder Zugangsdaten gehören nicht hierher.</p>
          </div>
          <aside class="ca-aside">
            <section class="ca-preview">
              <div class="ca-kicker">Vorschau für Fans</div>
              <h2>Chantal Largier</h2>
              <p class="ca-empty">Aktiviere ein Angebot, um es hier zu sehen.</p>
              <div class="ca-list">${items.map(([id,name])=>`
                <div class="ca-offer" data-view="${id}" hidden>
                  <span>${name}</span><strong></strong><small></small>
                </div>`).join('')}</div>
            </section>
            <div class="ca-publish">
              <p>Beim Veröffentlichen ändert sich nur die Fanansicht. Preis und Verkauf im Ticketshop bleiben unverändert.</p>
              <label class="ca-confirm"><input type="checkbox" name="confirm" required>
                <span>Ich habe die Preise und Kauflinks aller aktiven Angebote im Ticketshop geprüft.</span></label>
              <button type="submit" class="ca-save">Änderungen veröffentlichen</button>
              <button type="button" class="ca-reset ca-text">Änderungen verwerfen</button>
              <p class="ca-feedback" role="status" aria-live="polite"></p>
              <button type="button" class="ca-reload ca-text" hidden>Aktuelle Version neu laden</button>
            </div>
          </aside>
        </div>
      </form>`;
    host.replaceChildren(node);
    const get = selector => node.querySelector(selector);
    const form = get('.ca-form');
    const control = n => form.elements.namedItem(n);
    const confirm = control('confirm');
    const feedback = get('.ca-feedback');
    const saveBtn = get('.ca-save'), resetBtn=get('.ca-reset'), exitBtn=get('[data-logout]');
    if (shop(fanUrl)) {get('[data-fan]').href=shop(fanUrl);get('[data-fan]').hidden=false;}
    const current = () => !disposed && node.parentNode===host;
    const say = (text, fail=false) => {
      feedback.textContent=text;
      feedback.classList.toggle('ca-bad', fail);
    };
    function beforeLeave(e) {
      if(dirty && current()) {e.preventDefault();e.returnValue='';}
    }
    function teardown() {
      disposed=true;window.removeEventListener('beforeunload',beforeLeave);
      mounts.delete(host);
      if(node.parentNode===host)node.remove();
    }
    mounts.set(host, teardown);
    function lock(value){
      busy=value;
      for(const field of form.elements)field.disabled=value;
      exitBtn.disabled=value;
      form.setAttribute('aria-busy',String(value));
      refresh();
    }
    function inspect(id) {
      const price=control(id+'_price').value.trim(),url=control(id+'_url').value.trim(),active=control(id+'_active').checked;
      const amt=money(price),link=shop(url);
      const badPrice=(price!==''||active)&&!amt;
      const badLink=(url!==''||active)&&!link;
      return {data:{price:amt||'',url:link||'',active},price,url,badPrice,badLink};
    }
    function refresh(showErrors=false) {
      const offers={};
      let changed=false, count=0, firstError=null;
      for(const [id] of items) {
        const panel=get('[data-id="'+id+'"]'), view=get('[data-view="'+id+'"]');
        const {data,price,url,badPrice,badLink}=inspect(id);
        const priceInput=control(id+'_price'),urlInput=control(id+'_url');
        const target=panel.querySelector('[data-check]'),error=panel.querySelector('.ca-error');
        offers[id]=data;
        const old=original[id];
        changed ||= data.active!==old.active || price!==old.price || url!==old.url;
        panel.dataset.active=String(data.active);
        panel.querySelector('.ca-state').textContent=data.active?'Aktiv':'Pausiert';
        target.hidden=!data.url;
        if(data.url)target.href=data.url;else target.removeAttribute('href');
        view.hidden=!data.active;
        if(data.active) {
          count++;
          view.querySelector('strong').textContent=data.price?'CHF '+data.price:'Preis fehlt';
          view.querySelector('small').textContent=data.url?new URL(data.url).hostname:'Ticketlink fehlt';
        }
        if(!firstError && (badPrice||badLink)) firstError=badPrice?priceInput:urlInput;
        const show=showErrors||!error.hidden;
        error.hidden=!show||(!badPrice&&!badLink);
        priceInput.setAttribute('aria-invalid',String(show&&badPrice));
        urlInput.setAttribute('aria-invalid',String(show&&badLink));
        error.textContent=error.hidden?'':[
          badPrice?'Trage einen positiven CHF-Betrag mit höchstens zwei Nachkommastellen ein.':'',
          badLink?'Verwende einen öffentlichen HTTPS-Link ohne Zugangsdaten.':''
        ].filter(Boolean).join(' ');
      }
      get('.ca-empty').hidden=!!count;
      confirm.closest('label').hidden=!count;
      confirm.required=!!count;
      saveBtn.disabled=busy||!changed||conflict;
      saveBtn.textContent=busy?'Bitte warten …':!count&&changed?(Object.values(original).some(v=>v.active)?'Alle Angebote pausieren':'Entwurf speichern'):'Änderungen veröffentlichen';
      resetBtn.hidden=!changed||conflict;
      if(dirty!==changed) {
        dirty=changed;
        if(dirty) window.addEventListener('beforeunload',beforeLeave);
        else window.removeEventListener('beforeunload',beforeLeave);
      }
      return {offers,firstError,count};
    }
    function restore() {
      for(const [id] of items) {
        const source=original[id];
        control(id+'_price').value=source.price;
        control(id+'_url').value=source.url;
        control(id+'_active').checked=source.active;
      }
      confirm.checked=false;refresh();
    }
    form.oninput=e=>{
      if(e.target!==confirm)confirm.checked=false;
      refresh();
      if(!conflict)say(dirty?'Noch nicht veröffentlicht.':'');
    };
    for(const [id] of items){
      const amount=control(id+'_price');
      amount.onblur=()=>{const v=money(amount.value);if(v)amount.value=v;refresh()};
    }
    resetBtn.onclick=()=>{restore();say('Du siehst wieder die gespeicherten Angaben.')};
    form.onsubmit=async e=>{
      e.preventDefault();
      if(busy||conflict||!current())return;
      const {offers,firstError,count}=refresh(true);
      if(!dirty)return;
      if(firstError){say('Bitte korrigiere die markierten Felder.',true);firstError.focus();return;}
      if(count&&!confirm.checked){say('Bitte bestätige zuerst den Abgleich mit dem Ticketshop.',true);confirm.focus();return;}
      lock(true);say('Änderungen werden gespeichert …');
      try{
        const saved=await save({version,offers});
        if(!current())return;
        if(!saved||saved.version===undefined||!items.every(([id])=>saved.offers?.[id]))throw new Error('incomplete');
        version=saved.version;
        original=normalized(saved);
        restore();
        say(count?'Gespeichert. Die Fanansicht ist aktualisiert.':'Gespeichert. Alle Angebote sind pausiert.');
      }catch(err){
        if(!current())return;
        conflict=Number(err?.status)===409||/conflict|konflikt|409/i.test([err?.code,err?.message,err].join(' '));
        get('.ca-reload').hidden=!conflict;
        if(conflict)say('Inzwischen wurde eine neue Version gespeichert. Deine Änderungen wurden nicht übernommen. Kopiere sie vor dem Neuladen.',true);
        else if([401,403].includes(Number(err?.status))) {
          get('.ca-reload').hidden=false;
          say('Bitte melde dich erneut an. Kopiere deine Änderungen vor dem Neuladen.',true);
        } else say('Speichern konnte nicht bestätigt werden. Prüfe Preise, Links und Verbindung und versuche es erneut.',true);
      }finally{if(current())lock(false);}
    };
    get('.ca-reload').onclick=()=>window.location.reload();
    exitBtn.onclick=async()=>{
      if(busy || (dirty&&!window.confirm('Ungespeicherte Änderungen verwerfen und abmelden?')))return;
      lock(true);
      try{
        await logout();
        if(current())teardown();
      }catch{if(current()){lock(false);say('Abmeldung fehlgeschlagen. Bitte versuche es erneut.',true)}}
    };
    restore();
    return teardown;
  }
  window.Atelier={mount};
})();
