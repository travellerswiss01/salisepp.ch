/* Private studio only. The server verifies the Stripe account and publishes each offer. */
(()=>{
'use strict';
const tag='Persönlicher Videogruss';
const eta=n=>'Dein Video kommt innerhalb von '+n+(n===1?' Tag':' Tagen')+' per E-Mail. Die Widmung klären wir per E-Mail.';
const validDays=n=>Number.isInteger(n)&&n>=1&&n<=90;
const priceOf=value=>{
 const s=value.trim().replace(',','.');
 return /^\d{1,7}(?:\.\d{1,2})?$/.test(s)&&Number(s)>=.5&&Number(s)<=5000?Number(s).toFixed(2):'';
};
function publicLink(raw){
 try{
  const u=new URL(raw);
  if(!/^https:\/\/buy\.stripe\.com\/[a-zA-Z0-9]+\/?$/.test(raw)||u.origin!=='https://buy.stripe.com')return '';
  return u.href
 }catch{return ''}
}
function stripeAuth(url){
 const u=new URL(url);
 if(u.origin!=='https://connect.stripe.com'||u.pathname!=='/oauth/authorize'||u.username||u.password||u.hash)throw new Error('Stripe');
 return u.href
}
const stripePage='https://dashboard.stripe.com/';
const statusCopy={
 setup:'Die direkte Verbindung ist noch nicht eingerichtet. Du kannst deinen eigenen Stripe-Zahlungslink verwenden.',
 connect:'Verbinde dein bestehendes Stripe-Konto. Die Freigabe erteilst du direkt bei Stripe.',
 account:'Prüfe bei Stripe, ob dein Konto Zahlungen empfangen und Geld auszahlen kann.',
 methods:'Prüfe in deinem Stripe-Konto, ob Karte und TWINT für Zahlungen in CHF aktiviert sind.',
 details:'Für den Direktverkauf fehlen noch die Angaben zur Verkäuferin oder die Verkaufsbedingungen.',
 unavailable:'Die Verbindung zu Stripe ist gerade unklar. Prüfe den Status erneut.',
 ready:'Deine Fans bezahlen über dein Stripe-Konto.'
};
const returns={
 cancelled:'Du hast die Verbindung abgebrochen.',
 expired:'Die Freigabe ist abgelaufen. Starte die Verbindung noch einmal.',
 failed:'Die Verbindung ist fehlgeschlagen. Prüfe den Kontostatus.',
 different:'Dieses Stripe-Konto passt nicht zum hinterlegten Konto. Die Verbindung blieb unverändert.'
};
function mount(host,{initial,result='',request,orderList,logout}){
 let state=initial,mode,cleanup,ended=false,locked=false;
 const node=document.createElement('section');
 node.className='ca-shell';
 node.innerHTML=`<header class="ca-top">
   <div class="ca-brand">Chantal <em>Largier</em></div>
   <div class="ca-tools"><a class="ca-text" href="/chantal/atelier/upload/" target="_blank" rel="noopener noreferrer">Aufnahmen</a><a href="/chantal/?view=360&amp;angebot=vip" class="ca-text" target="_blank" rel="noopener noreferrer">Fanansicht ↗</a>
   <button type="button" class="ca-text" data-exit>Abmelden</button></div>
   </header>
   <nav class="cv-menu" aria-label="Mein Studio">
    <button type="button" data-screen="vip">Videogruss</button>
    <button type="button" data-screen="all">Alle Angebote</button>
    <button type="button" data-screen="orders">Bestellungen</button>
   </nav>
   <p role="status" class="cv-banner" hidden></p>
   <div class="cv-page"></div>`;
 host.replaceChildren(node);
 const get=s=>node.querySelector(s),page=get('.cv-page');
 const banner=text=>{get('.cv-banner').textContent=text;get('.cv-banner').hidden=!text};
 const isCurrent=()=>!ended&&node.parentNode===host;
 const mayLeave=()=>!locked&&!cleanup?.busy?.()&&(!cleanup?.dirty?.()||window.confirm('Ungespeicherte Änderungen verwerfen?'));
 function teardown(){
  ended=true;cleanup?.();
  if(node.parentNode===host)node.remove()
 }
 const update=next=>{
  if(!Number.isSafeInteger(next?.version)||!next.offers?.vip)throw new Error('state');
  state={...state,...next};
 };
 function screen(key,notice='',scratch=null){
  cleanup?.();cleanup=null;mode=key;page.replaceChildren();
  for(const b of node.querySelectorAll('[data-screen]'))b.setAttribute('aria-pressed',String(b.dataset.screen===key));
  banner(notice);
  if(key==='vip')cleanup=quick(page,{initial:state,request,update,screen,scratch});
  if(key==='all')cleanup=Atelier.mount(page,{initial:state,embedded:true,logout,save:async body=>{
   const next=await request('save',body);update(next);return next;
  }});
  if(key==='orders'){
   page.innerHTML=`<div class="cv-external"><h2>Zahlungen per Link</h2>
    <p>Bestellungen über deinen Zahlungslink siehst du bei Stripe. Prüfe dort den Zahlungseingang, bevor du den Videogruss oder Konzertzugang verschickst.</p>
    <a class="ca-text" target="_blank" rel="noopener noreferrer" href="https://dashboard.stripe.com/payments">Zahlungen ansehen ↗</a>
   </div>`;
   if(state.checkoutReady||state.hasOrders)orderList(page);
  }
 }
 for(const b of node.querySelectorAll('[data-screen]'))b.onclick=()=>{
  if(mode!==b.dataset.screen&&mayLeave())screen(b.dataset.screen)
 };
 get('[data-exit]').onclick=async()=>{
  if(!mayLeave())return;
  locked=true;node.inert=true;
  try{await logout()}
  catch{if(isCurrent())banner('Abmeldung fehlgeschlagen. Versuch es erneut.')}
  finally{locked=false;node.inert=false}
 };
 screen('vip',result==='connected'?(state.stripe?.connected?'Dein Stripe-Konto ist verbunden.':'Die Verbindung konnte noch nicht bestätigt werden.'):Object.hasOwn(returns,result)?returns[result]:'');
 return teardown
}
function quick(host,{initial,request,update,screen,scratch}){
 const vip=initial.offers?.vip||{},stripe=initial.stripe||{};
 const ready=initial.checkoutReady===true;
 const issue=ready?'ready':Object.hasOwn(statusCopy,stripe.issue)&&stripe.issue!=='ready'?stripe.issue:'unavailable';
 const canConnect=!ready&&stripe.configured===true&&!stripe.connected;
 const isActive=vip.active===true;
 const previousDays=Number(/^Dein Video kommt innerhalb von (\d{1,2}) /.exec(vip.delivery||'')?.[1]);
 const deliveryDays=validDays(vip.days)?vip.days:validDays(previousDays)&&vip.delivery===eta(previousDays)?previousDays:'';
 const custom=!!(vip.salesEnd||vip.native&&!ready||(vip.title&&vip.title!==tag)||(vip.delivery&&(!deliveryDays||vip.delivery!==eta(deliveryDays)))||(vip.url&&!publicLink(vip.url)));
 const nativeDefault=ready&&(vip.native===true||!vip.url);
 let native=nativeDefault,busy=false,dirty=false,dead=false,conflict=false;
 const box=document.createElement('section');box.className='cv-quick';
 box.innerHTML=`<div class="cv-column">
  <div class="cv-intro"><div class="ca-kicker">Mein Studio · VIP</div>
   <h1>Dein <em>Videogruss</em></h1>
   <p>Du klärst die Widmung per E-Mail und schickst deinen Fans ein persönliches Video.</p>
  </div>
  <div class="cv-account">
   <div class="cv-account-head"><h2>Dein Stripe-Konto</h2><span data-identity></span></div>
   <p data-status></p>
   <ul class="cv-checks" aria-label="Kontostatus" hidden></ul>
   <p class="cv-permissions" hidden>Bei Stripe erteilst du Infinity Lese- und Schreibzugriff für den Verkauf. Melde dich nur auf der Seite von Stripe an.</p>
   <div class="cv-account-actions">
    <button type="button" class="cv-connect" data-connect hidden>Stripe-Konto verbinden <span aria-hidden="true">↗</span></button>
    <a href="${stripePage}settings/payment_methods" class="ca-text" target="_blank" rel="noopener noreferrer" data-methods>Zahlungsarten prüfen ↗</a>
    <button class="ca-text" type="button" data-refresh>Status aktualisieren</button>
   </div>
   <output data-account-message role="status"></output>
   <details class="cv-profile" hidden>
    <summary>Öffentliche Angaben für TWINT</summary>
    <form class="cv-pro-form" autocomplete="off" novalidate>
     <label class="ca-label"><span>Vollständiger Firmenname, Rechtsform und Geschäftsadresse</span>
      <textarea name="legal" minlength="15" maxlength="280" rows="3" required></textarea>
     </label>
     <label class="ca-label"><span>Link zu den Verkaufsbedingungen</span>
      <input type="url" name="terms" autocapitalize="off" spellcheck="false" placeholder="https://" maxlength="2048" required>
     </label>
     <label class="ca-confirm"><input type="checkbox" name="profileConfirmed"><span>Ich bestätige, dass diese Angaben richtig sind und in meiner App veröffentlicht werden dürfen.</span></label>
     <output data-profile-msg role="status"></output>
     <button class="cv-connect" type="submit">Angaben veröffentlichen</button>
    </form>
   </details>
  </div>
  <form class="cv-form" autocomplete="off" novalidate>
   <div class="cv-form-head">
    <h2>Preis und Lieferzeit</h2>
    <span class="cv-availability" data-availability></span>
   </div>
   <div class="cv-fields">
    <label class="ca-label"><span>Preis in CHF</span><input name="price" type="text" inputmode="decimal" maxlength="10" placeholder="0.00" required></label>
    <label class="ca-label"><span>Lieferfrist in Tagen</span><input name="days" type="text" inputmode="numeric" maxlength="2" placeholder="1 bis 90" required></label>
   </div>
   <div class="cv-route" role="group" aria-label="Zahlungsweg" hidden>
    <button type="button" data-route="native">Direktverkauf</button>
    <button type="button" data-route="link">Zahlungslink</button>
   </div>
   <div data-link>
    <div class="cv-link-top"><label for="cv-url">Stripe-Zahlungslink</label>
     <a class="ca-text" target="_blank" rel="noopener noreferrer" href="${stripePage}payment-links">Zahlungslinks bei Stripe ↗</a>
    </div>
    <p>Erstelle in deinem Stripe-Konto einen Zahlungslink für eine einmalige Zahlung zum gleichen CHF-Preis. Füge hier den öffentlichen Link ein.</p>
    <div class="ca-label"><input id="cv-url" name="url" type="url" placeholder="https://buy.stripe.com/…" autocapitalize="off" spellcheck="false" maxlength="2048"></div>
    <a data-verify class="ca-text" target="_blank" rel="noopener noreferrer" hidden>Zahlungsseite prüfen ↗</a>
   </div>
   <div class="cv-terms">
    <label class="ca-confirm" data-warning hidden><input name="overwrite" type="checkbox">
     <span>Ich ersetze mein bisheriges VIP-Angebot durch «Persönlicher Videogruss» ohne Verkaufsende. Unter «Alle Angebote» kann ich vorher die bisherigen Angaben prüfen.</span>
    </label>
    <label class="ca-confirm"><input name="confirmed" type="checkbox"><span data-confirm></span></label>
   </div>
   <output role="status" data-feedback></output>
   <button type="button" class="ca-text" data-reload hidden>Aktuelle Fassung laden</button>
   <button type="submit" class="ca-save" data-publish>Videogruss veröffentlichen</button>
   <div class="cv-other"><button type="button" class="ca-text" data-draft>Entwurf speichern</button>
    <button type="button" class="ca-text" data-pause hidden>Verkauf pausieren</button>
    <button type="button" class="ca-text" data-reset hidden>Verwerfen</button></div>
  </form>
 </div>
 <aside class="cv-sample" aria-label="Vorschau des Videogrusses">
   <div class="cv-photo"><span class="ca-kicker">Vorschau</span><h2>Persönlicher <em>Videogruss</em></h2></div>
   <div class="cv-when"><span>Chantal Largier</span><strong data-price></strong></div>
   <p data-delivery></p>
   <p class="cv-footnote">Für Zahlungen fallen Stripe-Gebühren an. Die Widmung und den Versand übernimmst du selbst.</p>
 </aside>`;
 host.replaceChildren(box);
 const get=s=>box.querySelector(s),form=get('.cv-form'),input=name=>get('[name="'+name+'"]');
 const status=get('[data-availability]');
 const current=()=>!dead&&box.parentNode===host;
 get('[data-identity]').textContent=stripe.connected?String(stripe.label||'Verbunden'):'';
 get('[data-status]').textContent=statusCopy[issue];
 get('[data-connect]').hidden=!canConnect;
 get('.cv-permissions').hidden=!canConnect;
 get('[data-methods]').hidden=ready;
 const checks=get('.cv-checks');
 if(stripe.connected||ready){
  checks.hidden=false;
  for(const [key,name] of [['card','Karte'],['twint','TWINT'],['payouts','Auszahlung'],['details','Anbieterangaben']]){
   const li=document.createElement('li');
   const ok=stripe[key]===true;
   li.textContent=name+(ok?' ✓':' prüfen');li.dataset.ok=String(ok);
   checks.append(li);
  }
 }
 get('[data-warning]').hidden=!custom;
 get('.cv-route').hidden=!ready;
 get('[data-draft]').hidden=isActive;
 get('[data-pause]').hidden=!isActive;
 get('[data-publish]').textContent=isActive?'Änderungen veröffentlichen':'Videogruss veröffentlichen';
 const expired=vip.salesEnd&&Date.parse(vip.salesEnd)<=Date.now()+(vip.native?35*60000:0);
 status.textContent=!isActive?(vip.price?'Pausiert':'Auf Anfrage'):expired?'Verkauf beendet':vip.native&&!ready?'Konto prüfen':vip.native?'Direktverkauf':'Über Link';
 status.dataset.on=String(isActive&&!expired&&(!vip.native||ready));

 const profile=get('.cv-profile'),pro=get('.cv-pro-form'),legal=input('legal'),terms=input('terms');
 profile.hidden=!(stripe.configured&&!stripe.details||stripe.profile);
 legal.value=String(stripe.profile?.legal||'');terms.value=String(stripe.profile?.terms||'');
 const proDirty=()=>!profile.hidden&&(legal.value!==String(stripe.profile?.legal||'')||terms.value!==String(stripe.profile?.terms||''));
 const price=input('price'),days=input('days'),url=input('url'),approved=input('confirmed'),overwrite=input('overwrite');
 const before=e=>{if(current()&&(dirty||proDirty())){e.preventDefault();e.returnValue=''}};
 window.addEventListener('beforeunload',before);
 const message=(msg,sel='[data-feedback]')=>{get(sel).textContent=msg};
 const fail=(field,msg,sel)=>{
  message(msg,sel);field.setAttribute('aria-invalid','true');field.focus()
 };
 const values=()=>({price:price.value,days:days.value,url:url.value,native});
 const original={price:String(vip.price||''),days:String(deliveryDays),url:String(vip.url||''),native:nativeDefault};
 function reset(saved=original){
  price.value=saved.price;days.value=saved.days;url.value=saved.url;
  native=saved.native&&ready;
  approved.checked=overwrite.checked=false;
  for(const field of form.querySelectorAll('[aria-invalid]'))field.removeAttribute('aria-invalid');
  paint();
 }
 function paint(){
  const raw=values(),amount=priceOf(raw.price),n=Number(raw.days);
  dirty=Object.keys(raw).some(k=>raw[k]!==original[k]);
  get('[data-price]').textContent=amount?'CHF '+amount:'';
  get('[data-delivery]').textContent=validDays(n)?eta(n):'Hier erscheint deine Lieferzusage.';
  get('[data-link]').hidden=native;
  get('[data-route=native]').setAttribute('aria-pressed',String(native));
  get('[data-route=link]').setAttribute('aria-pressed',String(!native));
  const link=publicLink(raw.url.trim()),test=get('[data-verify]');
  test.hidden=!link;
  if(link)test.href=link;else test.removeAttribute('href');
  const delivery=validDays(n)?'Ich liefere innerhalb von '+n+(n===1?' Tag.':' Tagen.'):'Ich bestätige die Lieferfrist.';
  const charge=amount?'CHF '+amount:'den Preis';
  get('[data-confirm]').textContent=(native?
   'Das angezeigte Stripe-Konto gehört mir. Ich bestätige '+charge+' und akzeptiere die Zahlungsgebühren.':
   'Der Zahlungslink gehört zu meinem Konto. Ich habe '+charge+', Karte und TWINT auf der Zahlungsseite geprüft und akzeptiere die Gebühren.')+' '+delivery;
  get('[data-reset]').hidden=!dirty;
  get('[data-publish]').disabled=busy||conflict||isActive&&!dirty&&!custom&&native===vip.native;
  get('[data-draft]').disabled=busy||conflict||!dirty;
  get('[data-pause]').disabled=busy||conflict;
 }
 function lock(value){
  busy=value;
  for(const f of box.querySelectorAll('input,button,textarea'))f.disabled=value;
  form.setAttribute('aria-busy',String(value));paint();
 }
 function clear(e){
  e.target.removeAttribute('aria-invalid');
  if(e.target!==approved&&e.target!==overwrite)approved.checked=overwrite.checked=false;
  if(!conflict)message('');
  paint()
 }
 for(const b of box.querySelectorAll('[data-route]'))b.onclick=()=>{
  native=ready&&b.dataset.route==='native';clear({target:b});
 };
 get('[data-reset]').onclick=()=>{reset();if(!conflict)message('')};
 form.oninput=clear;
 price.onblur=()=>{const v=priceOf(price.value);if(v)price.value=v;paint()};
 pro.oninput=e=>{
  if(e.target!==input('profileConfirmed'))input('profileConfirmed').checked=false;
  e.target.removeAttribute('aria-invalid');message('','[data-profile-msg]')
 };
 function recover(err,sel){
  if(err.status===409)conflict=true;
  const msg={
   401:'Deine Sitzung ist abgelaufen. Melde dich erneut an.',
   403:'Bitte melde dich erneut im Studio an.',
   409:'Die Angaben haben sich geändert. Lade die aktuelle Fassung, bevor du weitermachst.',
   422:'Prüfe deine Angaben. Die Änderung wurde nicht übernommen.',
   503:'Die Verbindung ist derzeit nicht verfügbar. Versuch es später erneut.'
  }[err.status]||'Der Vorgang konnte nicht bestätigt werden. Prüfe den Status vor einem erneuten Versuch.';
  message(msg,sel);
  if([401,403,409].includes(err.status))get('[data-reload]').hidden=false;
 }
 const canDiscard=()=>!(dirty||proDirty())||window.confirm('Ungespeicherte Eingaben verwerfen?');
 get('[data-reload]').onclick=()=>{if(canDiscard()){dispose();window.location.reload()}};
 get('[data-connect]').onclick=async()=>{
  if(!current()||busy||!canConnect||!canDiscard())return;
  lock(true);message('Stripe öffnet sich …','[data-account-message]');
  try{
   const data=await request('connect',{});
   if(!current())return;
   const dest=stripeAuth(data.url);
   window.removeEventListener('beforeunload',before);
   try{window.location.assign(dest)}catch(err){window.addEventListener('beforeunload',before);throw err}
  }catch(err){
   if(current()){recover(err,'[data-account-message]');lock(false)}
  }
 };
 async function sync(profileBody){
  if(busy||!current())return;
  if(!profileBody&&proDirty()&&!window.confirm('Ungespeicherte Anbieterangaben verwerfen?'))return;
  const out=profileBody?'[data-profile-msg]':'[data-account-message]';
  const keep=dirty?values():null;
  lock(true);message(profileBody?'Angaben werden geprüft …':'Verbindung wird geprüft …',out);
  try{
   const next=await (profileBody?request('profile',profileBody):request('session'));
   if(!current())return;
   if(keep&&next.version!==initial.version)throw {status:409};
   update(next);
   screen('vip',profileBody?'Anbieterangaben gespeichert.':'Kontostatus aktualisiert.',keep)
  }catch(err){if(current())recover(err,out)}
  finally{if(current())lock(false)}
 }
 get('[data-refresh]').onclick=()=>sync();
 pro.onsubmit=e=>{
  e.preventDefault();
  if(profile.hidden)return;
  const seller=legal.value.trim().replace(/\s+/g,' '),link=terms.value.trim(),out='[data-profile-msg]';
  if(seller.length<15||seller.length>280||/(?:https?:\/\/|(?:sk|rk)_(?:live|test)_|whsec_)/i.test(seller))
   return fail(legal,'Nenne Firma, Rechtsform, Strasse, Hausnummer, PLZ und Ort.',out);
  try{
   const u=new URL(link);
   if(u.protocol!=='https:'||!u.hostname.includes('.')||u.password||u.username||u.port||/[?#\s\\]/.test(link))throw Error();
  }catch{return fail(terms,'Verwende eine öffentliche HTTPS-Adresse ohne zusätzliche Parameter oder Sprungmarke.',out)}
  if(!input('profileConfirmed').checked)return fail(input('profileConfirmed'),'Bestätige die Veröffentlichung deiner Angaben.',out);
  return sync({legal:seller,terms:link,confirmed:true})
 };
 async function submit(action){
  if(!current()||busy||conflict)return;
  if(proDirty()){profile.open=true;return fail(legal,'Speichere zuerst deine Anbieterangaben.','[data-profile-msg]')}
  const body={version:initial.version,action};
  const publish=action==='publish';
  if(action==='pause'){
   if(!isActive||!window.confirm('Den Videogruss in der App pausieren? Bereits bezahlte Bestellungen bleiben bestehen.'+(vip.native?'':' Der eigene Zahlungslink bleibt bei Stripe aktiv.')+(dirty?' Ungespeicherte Änderungen gehen verloren.':'')))return
  }else{
   if(action==='draft'&&isActive)return;
   const amt=priceOf(price.value),n=Number(days.value),link=publicLink(url.value.trim());
   if(!amt)return fail(price,'Gib einen Preis von CHF 0.50 bis CHF 5’000.00 ein.');
   if(!/^\d{1,2}$/.test(days.value)||!validDays(n))return fail(days,'Gib zwischen 1 und 90 Tagen an.');
   if(!native&&!link&&(publish||url.value.trim()))return fail(url,'Füge einen öffentlichen Stripe-Zahlungslink für den Livebetrieb ein.');
   if(custom&&!overwrite.checked)return fail(overwrite,'Bestätige, dass du dein individuelles Angebot ersetzen möchtest.');
   if(publish&&!approved.checked)return fail(approved,'Bestätige dein Konto, den Preis und die Lieferung.');
   Object.assign(body,{price:amt,days:n,native,url:native?'':link,confirmed:publish&&approved.checked})
  }
  lock(true);message('Wird gespeichert …');
  try{
   const next=await request('vip',body);
   if(!current())return;
   if(next?.offers?.vip?.active!==publish)throw new Error('incomplete');
   update(next);
   screen('vip',publish?'Dein Videogruss ist veröffentlicht.':action==='pause'?'Der Verkauf in der App ist pausiert.':'Dein Entwurf ist gespeichert. Fans können weiterhin anfragen.');
   host.parentNode?.querySelector('.cv-banner')?.scrollIntoView?.({block:'nearest'});
  }catch(err){if(current())recover(err)}
  finally{if(current())lock(false)}
 }
 form.onsubmit=e=>{e.preventDefault();return submit('publish')};
 get('[data-draft]').onclick=()=>submit('draft');
 get('[data-pause]').onclick=()=>submit('pause');
 function dispose(){
  dead=true;window.removeEventListener('beforeunload',before)
 }
 dispose.dirty=()=>dirty||proDirty();
 dispose.busy=()=>busy;
 reset(scratch||original);
 return dispose
}
window.VipStudio={mount};
})();
