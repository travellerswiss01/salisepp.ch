(() => {
  'use strict';
  const items = [
    ['live', '360° live', 'Wann schickst du den Livezugang per E-Mail?'],
    ['replay', 'Live und Replay', 'Wann schickst du den Zugang und wie lange ist das Replay verfügbar?'],
    ['vip', 'VIP mit Videogruss', 'Wie klärst du den Widmungswunsch und bis wann sendest du das Video?']
  ];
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
      if (u.hostname==='checkout.stripe.com' ||
          (u.hostname==='buy.stripe.com' && (!/^\/[A-Za-z0-9]+\/?$/.test(u.pathname) || /^\/test_/i.test(dest)))) return '';
      if (/(?:^|[\/?&#;])(?:access[_-]?token|token|key|secret|password|passwd|api[_-]?key|session(?:[_-]?id)?|auth(?:orization)?|bearer|client[_-]?secret|signature|sig|jwt|x-amz-[\w-]+|x-goog-[\w-]+|refresh[_-]?token|private[_-]?key|ticket[_-]?token|passcode|auth[_-]?token)(?:=|\/|$)/i.test(dest) ||
          /(?:sk|rk)_(?:live|test)_|_secret_|eyJ[\w-]{12,}\.[\w-]+\.|[\r\n]/i.test(dest)) return '';
      return u.href;
    } catch { return ''; }
  }
  const localTime = value => {
    if(!value) return '';
    const when=new Date(value);
    if(!Number.isFinite(+when))return '';
    return new Date(+when-when.getTimezoneOffset()*60000).toISOString().slice(0,16);
  };
  const isPublic = s => !/(?:@|[a-z][a-z0-9+.-]*:\/\/|www\.|\b[a-z0-9-]+\.[a-z]{2,}\b|(?:sk|rk|pk)_(?:live|test)_|whsec_|_secret_|[\u0000-\u001f])/i.test(s);
  const normalized = state => Object.fromEntries(items.map(([id]) => {
    const item = state?.offers?.[id] || {};
    return [id,{
      active:item.active===true,price:money(item.price)||String(item.price??''),
      url:item.native===true?'':String(item.url||''),native:item.native===true,
      title:String(item.title||''),delivery:String(item.delivery||''),salesEnd:String(item.salesEnd||'')
    }];
  }));
  function mount(host, {initial, save, logout, fanUrl, embedded=false}={}) {
    mounts.get(host)?.();
    let version = initial?.version ?? 0;
    let original = normalized(initial);
    let ready = initial?.checkoutReady===true;
    let selected = items.find(([id])=>original[id].active)?.[0] || 'live';
    let dirty = false, busy = false, conflict = false, disposed = false;
    const node = document.createElement('section');
    node.className = 'ca-shell';
    node.lang = 'de-CH';
    node.innerHTML = `
      <header class="ca-top"><div class="ca-brand">Chantal <em>Largier</em></div>
        <div class="ca-tools"><a class="ca-text" target="_blank" rel="noopener noreferrer" data-fan hidden>Zur Fanansicht</a>
        <button type="button" class="ca-text" data-logout>Abmelden</button></div></header>
      <div class="ca-intro"><div class="ca-kicker">Mein Studio</div>
        <h1>Meine <em>Angebote</em></h1>
        <p>Wähle ein Angebot und lege fest, was deine Fans nach dem Kauf erhalten. Pausierte Angebote bleiben auf Anfrage verfügbar.</p>
      </div>
      <form class="ca-form" novalidate autocomplete="off">
        <div class="ca-layout">
          <div class="ca-items">
            <div class="ca-nav" role="group" aria-label="Angebot bearbeiten">
              ${items.map(([id,name],i)=>`<button type="button" data-edit="${id}" aria-controls="panel-${id}" aria-label="${name}">
                ${['360° live','Live + Replay','VIP'][i]}<small></small>
              </button>`).join('')}
            </div>
            ${items.map(([id,name,hint])=>`
            <section id="panel-${id}" class="ca-item" data-id="${id}" aria-label="${name}" hidden>
              <div class="ca-row"><h2>${name}</h2>
                <label class="ca-toggle">
                  <input type="checkbox" name="${id}_active" role="switch" aria-label="${name} anzeigen">
                  <span class="ca-knob" aria-hidden="true"></span><span class="ca-state">Pausiert</span>
                </label>
              </div>
              <label class="ca-label"><span>${id==='vip'?'Titel des Angebots':'Konzert, Datum und Uhrzeit'}</span>
                <input name="${id}_title" type="text" maxlength="100" aria-label="${name} Titel">
              </label>
              <label class="ca-label"><span>Lieferung per E-Mail</span>
                <textarea name="${id}_delivery" rows="3" maxlength="220" aria-label="${name} Lieferung per E-Mail" aria-describedby="hint-${id}"></textarea>
                <small id="hint-${id}">${hint}</small>
              </label>
              <div class="ca-inputs">
                <label class="ca-label"><span>Preis in CHF</span>
                  <input name="${id}_price" type="text" inputmode="decimal" maxlength="12" placeholder="0.00" aria-label="${name} Preis in CHF">
                </label>
                <label class="ca-label"><span>Verkaufsende <span data-optional>(optional)</span></span>
                  <input name="${id}_salesEnd" type="datetime-local" aria-label="${name} Verkaufsende">
                  <small>Ortszeit dieses Geräts</small>
                </label>
              </div>
              <label class="ca-native" hidden><input name="${id}_native" type="checkbox">
                <span>Stripe Checkout über mein Konto nutzen <small>Karte und TWINT</small></span>
              </label>
              <p class="ca-notice" hidden></p>
              <div class="ca-link"><label class="ca-label"><span>Öffentlicher Zahlungslink oder Ticketshop</span>
                  <input name="${id}_url" type="url" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="2048" placeholder="https://" aria-label="${name} öffentlicher Ticketlink">
                </label>
                <a class="ca-check" data-check target="_blank" rel="noopener noreferrer" aria-label="${name} im Shop prüfen" hidden>Im Shop prüfen</a></div>
              <p id="error-${id}" class="ca-error" role="alert" hidden></p>
            </section>`).join('')}
            <p class="ca-note">Titel und Lieferzusage sind öffentlich. Verwende dort keine Links, E-Mail-Adressen oder Zugangsdaten. Behalte geheime Schlüssel für dich.</p>
            <div class="ca-guide">
              <h2>Dein Verkauf mit Stripe</h2>
              <p>Prüfe in deinem Stripe-Konto die <a target="_blank" rel="noopener noreferrer" href="https://dashboard.stripe.com/settings/payment_methods">Zahlungsarten Karte und TWINT</a>. Für den Verkauf per Link erstellst du für jedes Angebot einen eigenen <a target="_blank" rel="noopener noreferrer" href="https://dashboard.stripe.com/payment-links">Zahlungslink in CHF</a> mit demselben Preis wie hier.</p>
              <p>Prüfe den Zahlungseingang im Shop und sende den Zugang oder Videogruss wie vereinbart per E-Mail. Ein pausierter Link kann im Shop weiterhin gültig sein.</p>
              <a class="ca-check" target="_blank" rel="noopener noreferrer" href="https://dashboard.stripe.com/payments">Zahlungen in Stripe ansehen ↗</a>
            </div>
          </div>
          <aside class="ca-aside">
            <section class="ca-preview">
              <div class="ca-kicker">Vorschau</div>
              <h2>Chantal Largier</h2>
              <p class="ca-empty">Ohne aktives Angebot können Fans direkt bei dir anfragen.</p>
              <div class="ca-list">${items.map(([id,name])=>`
                <div class="ca-offer" data-view="${id}" hidden>
                  <span>${name}</span><strong></strong><small></small>
                </div>`).join('')}</div>
            </section>
            <div class="ca-publish">
              <p>Die Änderungen gelten für alle drei Angebote in der App. Preise im externen Shop änderst du separat.</p>
              <label class="ca-confirm"><input type="checkbox" name="confirm" required>
                <span>Die Einnahmen gehen auf mein Händlerkonto. Ich habe Preise, Karte und TWINT geprüft, akzeptiere die Zahlungsgebühren und bestätige die Lieferung aller aktiven Angebote.</span></label>
              <button type="submit" class="ca-save">Änderungen veröffentlichen</button>
              <button type="button" class="ca-reset ca-text">Änderungen verwerfen</button>
              <p class="ca-feedback" role="status" aria-live="polite"></p>
              <button type="button" class="ca-reload ca-text" hidden>Aktuelle Version neu laden</button>
            </div>
          </aside>
        </div>
      </form>`;
    if(embedded){
      node.className='ca-advanced';
      node.querySelector('.ca-top').hidden=true;
    }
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
    teardown.dirty=()=>dirty;
    teardown.busy=()=>busy;
    mounts.set(host, teardown);
    function lock(value){
      busy=value;
      for(const field of form.elements)field.disabled=value;
      exitBtn.disabled=value;
      form.setAttribute('aria-busy',String(value));
      refresh();
    }
    function inspect(id) {
      const field=key=>control(id+'_'+key);
      const text=key=>field(key).value.trim();
      const active=field('active').checked, native=field('native').checked;
      const price=text('price'), url=native?'':text('url'), title=text('title'), delivery=text('delivery');
      const end=text('salesEnd'), old=original[id], kept=end && localTime(old.salesEnd)===end;
      const at=end ? Date.parse(kept?old.salesEnd:end) : NaN;
      const salesEnd=Number.isFinite(at)?new Date(at).toISOString():'';
      const amt=money(price),link=shop(url),errors={};
      if((active&&!title) || title.length>100 || !isPublic(title))
        errors.title='Ergänze einen öffentlichen Titel ohne Links oder Zugangsdaten.';
      if((active&&!delivery) || delivery.length>220 || !isPublic(delivery))
        errors.delivery='Beschreibe die Lieferung und Frist ohne Links oder Zugangsdaten.';
      if((price||active)&&(!amt || (native && (Number(amt)<0.5 || Number(amt)>5000))))
        errors.price=native?'Der Preis muss zwischen CHF 0.50 und CHF 5’000.00 liegen.':'Gib einen Preis über CHF 0 mit höchstens zwei Nachkommastellen ein.';
      if((end&&(!salesEnd||localTime(salesEnd)!==end)) || field('salesEnd').validity?.badInput)
        errors.salesEnd='Prüfe Datum und Uhrzeit des Verkaufsendes.';
      else if(active&&native&&((id!=='vip'&&!salesEnd) || (salesEnd&&at<=Date.now()+35*60000)))
        errors.salesEnd='Wähle ein Verkaufsende, das mehr als 35 Minuten in der Zukunft liegt.';
      else if(active&&salesEnd&&at<=Date.now())
        errors.salesEnd='Das Verkaufsende ist verstrichen. Pausiere das Angebot oder passe das Datum an.';
      if(native&&!ready&&active)
        errors.native='Pausiere dieses Angebot oder wechsle zu deinem öffentlichen Zahlungslink.';
      if(!native&&(url||active)&&!link)
        errors.url='Gib einen dauerhaften HTTPS-Link zu deinem Shop ein. Testlinks und einzelne Checkout-Sitzungen sind ungeeignet.';
      const data={active,price:amt,url:link,native,title,delivery,salesEnd};
      const changed=Object.keys(data).some(key=>data[key]!==old[key]) || !!(price&&!amt || url&&!link || end&&!salesEnd || field('salesEnd').validity?.badInput);
      return {data,errors,changed};
    }
    function refresh(showErrors=false) {
      const offers={};
      let changed=false, count=0, firstError=null;
      for(const [id] of items) {
        const panel=get('[data-id="'+id+'"]'), view=get('[data-view="'+id+'"]');
        const {data,errors,changed:edit}=inspect(id);
        const target=panel.querySelector('[data-check]'),error=panel.querySelector('.ca-error');
        offers[id]=data;
        changed ||= edit;
        panel.dataset.active=String(data.active);
        const state=!data.active?'Pausiert':Object.keys(errors).length?'Prüfen':edit?'Vorgemerkt':'Aktiv';
        panel.querySelector('.ca-state').textContent=state;
        get('[data-edit="'+id+'"] small').textContent=state;
        panel.querySelector('.ca-link').hidden=data.native;
        panel.querySelector('[data-optional]').hidden=data.native&&id!=='vip';
        panel.querySelector('.ca-native').hidden=!ready&&!original[id].native;
        const notice=panel.querySelector('.ca-notice');
        notice.hidden=ready&&!data.native;
        notice.textContent=data.native ? (ready
          ? 'Stripe öffnet die Kasse zum Preis in der App.'+(data.salesEnd||id!=='vip'?' Neue Zahlungen sind bis 35 Minuten vor Verkaufsende möglich.':'')
          : 'Die Kasse ist nicht verbunden. Deine Angaben bleiben als Entwurf erhalten, wenn du das Angebot pausierst.')
          : 'Für den Verkauf kannst du hier einen Zahlungslink aus deinem eigenen Stripe-Konto eintragen.';
        target.hidden=!data.url;
        if(data.url)target.href=data.url;else target.removeAttribute('href');
        view.hidden=!data.active;
        if(data.active) {
          count++;
          view.querySelector('strong').textContent=data.price?'CHF '+data.price:'Preis fehlt';
          view.querySelector('small').textContent=[data.title,data.delivery,data.native?(ready?'Stripe Checkout':'Kasse nicht verbunden'):data.url?new URL(data.url).hostname:'Zahlungslink fehlt'].filter(Boolean).join(' · ');
        }
        if(!firstError && Object.keys(errors).length)firstError={id,field:control(id+'_'+Object.keys(errors)[0])};
        const show=showErrors||!error.hidden;
        error.hidden=!show||!Object.keys(errors).length;
        for(const key of ['title','delivery','price','salesEnd','url','native']){
          const field=control(id+'_'+key);
          field.setAttribute('aria-invalid',String(show&&!!errors[key]));
          if(show&&errors[key])field.setAttribute('aria-errormessage','error-'+id);
          else field.removeAttribute('aria-errormessage');
        }
        error.textContent=error.hidden?'':Object.values(errors).join(' ');
      }
      get('.ca-empty').hidden=!!count;
      confirm.closest('label').hidden=!count;
      confirm.required=!!count;
      saveBtn.disabled=busy||!changed||conflict;
      saveBtn.textContent=busy?'Bitte warten …':!count?(Object.values(original).some(v=>v.active)?'Alle Angebote pausieren':'Entwurf speichern'):'Änderungen veröffentlichen';
      resetBtn.hidden=!changed||conflict;
      if(dirty!==changed) {
        dirty=changed;
        if(dirty) window.addEventListener('beforeunload',beforeLeave);
        else window.removeEventListener('beforeunload',beforeLeave);
      }
      return {offers,firstError,count};
    }
    function select(id){
      selected=id;
      for(const [key] of items){
        get('[data-id="'+key+'"]').hidden=key!==id;
        get('[data-edit="'+key+'"]').setAttribute('aria-pressed',String(key===id));
      }
    }
    function restore() {
      for(const [id] of items) {
        const source=original[id];
        for(const key of ['price','url','title','delivery'])control(id+'_'+key).value=source[key];
        control(id+'_salesEnd').value=localTime(source.salesEnd);
        control(id+'_native').checked=source.native;
        control(id+'_active').checked=source.active;
        get('[data-id="'+id+'"] .ca-error').hidden=true;
      }
      select(selected);confirm.checked=false;refresh();
    }
    form.oninput=e=>{
      if(e.target!==confirm)confirm.checked=false;
      refresh();
      if(!conflict)say(dirty?'Noch nicht veröffentlicht.':'');
    };
    for(const [id] of items){
      get('[data-edit="'+id+'"]').onclick=()=>select(id);
      const amount=control(id+'_price');
      amount.onblur=()=>{const v=money(amount.value);if(v)amount.value=v;refresh()};
    }
    resetBtn.onclick=()=>{restore();say('Du siehst wieder die gespeicherten Angaben.')};
    form.onsubmit=async e=>{
      e.preventDefault();
      if(busy||conflict||!current())return;
      const {offers,firstError,count}=refresh(true);
      if(!dirty)return;
      if(firstError){say('Bitte korrigiere die markierten Felder.',true);select(firstError.id);firstError.field.focus();return;}
      if(count&&!confirm.checked){say('Bestätige die Angaben zu Zahlung und Lieferung.',true);confirm.focus();return;}
      lock(true);say('Änderungen werden gespeichert …');
      try{
        const saved=await save({version,offers,confirmed:count>0&&confirm.checked});
        if(!current())return;
        if(!saved||saved.version===undefined||!items.every(([id])=>saved.offers?.[id]))throw new Error('incomplete');
        version=saved.version;
        if(typeof saved.checkoutReady==='boolean')ready=saved.checkoutReady;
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
        } else if(Number(err?.status)===422){
          say('Die Angaben wurden abgelehnt. Prüfe Titel, Preise, Verkaufsende, Lieferung und Zahlungslinks.',true);
        } else if(Number(err?.status)===503){
          say('Verkauf oder Speicherung ist momentan nicht verfügbar. Deine Eingaben bleiben hier. Prüfe dein Konto und versuche es erneut.',true);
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

