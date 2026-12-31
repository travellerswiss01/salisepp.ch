(() => {
  const data={
    de:'Worum geht’s?|Neue Website|Website verbessern|Noch unsicher|Ein Standort|Mehrere Standorte|Noch offen|Unter welcher Nummer erreichen wir dich?|Telefonnummer|Rückruf anfragen|Zurück|Wir nutzen deine Nummer nur für diese Anfrage.|Danke, deine Rückrufanfrage wurde übermittelt.|Versand nicht bestätigt. Du kannst uns direkt per E-Mail schreiben.|Bitte gib eine gültige Telefonnummer ein.|Datenschutz',
    en:'What can we help with?|New website|Improve a website|Not sure yet|One location|Several locations|Not sure yet|What number can we call you on?|Phone number|Request a callback|Back|We’ll use your number only for this enquiry.|Your callback request was sent.|Delivery could not be confirmed. Please email us directly.|Enter a valid phone number.|Privacy',
    fr:'Quel est votre projet ?|Nouveau site|Améliorer un site|À définir|Un lieu|Plusieurs lieux|À définir|À quel numéro pouvons-nous vous joindre ?|Numéro de téléphone|Demander un rappel|Retour|Votre numéro sert uniquement à cette demande.|Votre demande a été envoyée.|Envoi non confirmé. Vous pouvez nous écrire par e-mail.|Saisissez un numéro valide.|Confidentialité',
    it:'Qual è il tuo progetto?|Nuovo sito|Migliorare un sito|Non so ancora|Una sede|Più sedi|Da definire|A quale numero possiamo chiamarti?|Telefono|Richiedi una chiamata|Indietro|Useremo il numero solo per questa richiesta.|La richiesta è stata inviata.|Invio non confermato. Scrivici via e-mail.|Inserisci un numero valido.|Privacy',
    es:'¿Qué necesitas?|Una web nueva|Mejorar una web|Aún no lo sé|Un local|Varios locales|Por decidir|¿A qué número podemos llamarte?|Teléfono|Solicitar una llamada|Volver|Usaremos tu número solo para esta solicitud.|Tu solicitud se ha enviado.|No se confirmó el envío. Escríbenos por correo.|Introduce un número válido.|Privacidad',
    ar:'ما الذي تحتاجه؟|موقع جديد|تحسين موقع|لست متأكداً|موقع واحد|عدة مواقع|لم يتحدد بعد|على أي رقم يمكننا الاتصال بك؟|رقم الهاتف|اطلب معاودة الاتصال|رجوع|سنستخدم رقمك لهذا الطلب فقط.|تم إرسال طلبك.|لم يتأكد الإرسال. راسلنا بالبريد الإلكتروني.|أدخل رقم هاتف صحيحاً.|الخصوصية',
    pt:'Qual é o teu projeto?|Um site novo|Melhorar um site|Ainda não sei|Um local|Vários locais|Por decidir|Para que número podemos ligar?|Telefone|Pedir uma chamada|Voltar|Só usaremos o teu número para este pedido.|O pedido foi enviado.|Envio não confirmado. Escreve-nos por e-mail.|Introduz um número válido.|Privacidade',
    tr:'Neye ihtiyacınız var?|Yeni site|Mevcut siteyi iyileştirme|Henüz emin değilim|Tek konum|Birden fazla konum|Belirsiz|Sizi hangi numaradan arayabiliriz?|Telefon numarası|Geri arama isteyin|Geri|Numaranız yalnızca bu talep için kullanılacaktır.|Talebiniz gönderildi.|Gönderim doğrulanamadı. Bize e-posta yazabilirsiniz.|Geçerli bir numara girin.|Gizlilik'
  };
  const lang=document.documentElement.lang.toLowerCase().split('-')[0],w=(data[lang]||data.de).split('|');
  const endpoint='https://salisepp-projektanfrage.biottoslaedeli.chatgpt.site/api/anfragen';
  const savedRequests=new Map();
  function phoneNumber(value) {
    if(!/^[+\d\s()./-]+$/.test(value))return '';
    let number=value.trim().replace(/^(\+41|0041)\s*\(0\)/,'$1').replace(/[\s()./-]/g,'').replace(/^00/,'+');
    if(/^0[1-9]\d{8}$/.test(number))number='+41'+number.slice(1);
    if(/^41[1-9]\d{8}$/.test(number))number='+'+number;
    return /^\+[1-9]\d{6,14}$/.test(number)?number:'';
  }
  async function sendInquiry(payload,onReference) {
    const key='salisepp-inquiry:'+payload.kind+':'+(payload.service || '');
    const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(payload)));
    const signature=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
    let prior=savedRequests.get(key);
    try {prior=JSON.parse(sessionStorage.getItem(key)) || prior;} catch {}
    if(prior?.signature!==signature || !prior?.id || Date.now()-prior.time>3600000) {
      prior={id:crypto.randomUUID(),signature,time:Date.now()};
    }
    savedRequests.set(key,prior);
    try {sessionStorage.setItem(key,JSON.stringify(prior));} catch {}
    if(onReference)onReference(prior.id);
    const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),12000);
    try {
      const response=await fetch(endpoint,{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json',Accept:'application/json'},signal:abort.signal,body:JSON.stringify({...payload,id:prior.id})});
      const result=await response.json();
      if(!response.ok || result.status!=='received' || result.id!==prior.id)throw Error('Anfrage nicht bestätigt');
      return result.id;
    } finally {clearTimeout(timer);}
  }
  function pilotInquiry(host) {
    const panel=document.createElement('div');
    panel.className='callback-panel pilot-inquiry';
    panel.innerHTML=`
      <p class="pilot-package"></p>
      <h3 tabindex="-1">Für wie viele Standorte planen Sie?</h3>
      <div class="callback-choices">
        <button type="button" data-scope="one">Ein Standort</button>
        <button type="button" data-scope="several">Mehrere Standorte</button>
        <button type="button" data-scope="open">Noch offen</button>
      </div>
      <form hidden>
        <div class="pilot-fields">
          <label>Firma<input name="company" autocomplete="organization" required maxlength="120"></label>
          <label>Ihr Name<input name="contact" autocomplete="name" required maxlength="100"></label>
          <label class="pilot-wide">E-Mail für unsere Antwort<input name="email" type="email" autocomplete="email" required maxlength="180"></label>
          <label>Standort / Ort<input name="location" autocomplete="off" required maxlength="150" placeholder="z. B. Ausstellung Frauenfeld"></label>
          <label>Telefon (optional)<input name="phone" type="tel" autocomplete="tel" inputmode="tel" dir="ltr" maxlength="30" placeholder="+41 …"></label>
        </div>
        <details class="pilot-more"><summary>Website, Ziel oder Wunschtermin ergänzen</summary>
          <label>Was möchten Sie zeigen?<textarea name="details" maxlength="1800" rows="3" placeholder="z. B. die neue Ausstellung, mit Links zur Beratung"></textarea></label>
        </details>
        <input name="_honey" tabindex="-1" autocomplete="off" hidden>
        <div class="callback-actions"><button class="button" type="submit">Unverbindlich anfragen</button><button type="button" class="callback-back">Zurück</button></div>
        <p class="fine">Ich antworte Ihnen per E-Mail. <a href="/datenschutz.html#datenschutz-anfragen">Datenschutz</a></p>
      </form>
      <p class="pilot-terms">Umfang, Gesamtpreis und Termin bestätigen wir vor einer Beauftragung.</p>
      <p role="status" aria-live="polite"></p>
      <p class="pilot-email"><a href="mailto:sepp@salisepp.ch?subject=Salisepp%20360%20%7C%20Standort-Pilot">Lieber direkt per E-Mail</a></p>`;
    host.replaceChildren(panel);
    const h=panel.querySelector('h3'),choices=panel.querySelector('.callback-choices'),form=panel.querySelector('form');
    const send=form.querySelector('[type=submit]'),back=form.querySelector('.callback-back'),status=panel.querySelector('[role=status]');
    const packageLine=panel.querySelector('.pilot-package'),emailLink=panel.querySelector('.pilot-email a');
    let choice='',scope='',packageName='Standort-Pilot',requestId='',sector='';
    const value=name=>form.elements.namedItem(name).value.trim();
    function setPackage() {
      packageLine.textContent=packageName==='Laufende Betreuung'?'Laufende Betreuung · Offerte nach Umfang':packageName==='Standort-Ausbau'?'Weitere Standorte · Individuelle Offerte':'Standort-Pilot · ab CHF 3’900';
    }
    function emailFallback() {
      const body=['Guten Tag Sepp,','',packageLine.textContent,
        'Firma: '+value('company'),'Kontaktperson: '+value('contact'),'E-Mail: '+value('email'),
        'Standort: '+value('location'),'Umfang: '+(choice||'Noch offen'),
        'Telefon: '+value('phone'),'Angaben: '+value('details'),
        requestId?'Anfrage-ID: '+requestId:''].filter(Boolean).join('\n');
      emailLink.href='mailto:sepp@salisepp.ch?subject='+encodeURIComponent('Salisepp 360 | '+packageName)+'&body='+encodeURIComponent(body);
    }
    function first(focus=false) {
      choice='';scope='';
      h.textContent='Für wie viele Standorte planen Sie?';choices.hidden=false;form.hidden=true;
      status.textContent='';setPackage();emailFallback();if(focus)h.focus();
    }
    first();
    for(const button of choices.querySelectorAll('button'))button.addEventListener('click',()=>{
      if(choice!==button.textContent)requestId='';
      choice=button.textContent;scope=button.dataset.scope;
      if(packageName!=='Laufende Betreuung'){
        packageName=scope==='several'?'Standort-Ausbau':'Standort-Pilot';
        setPackage();
      }
      h.textContent=scope==='several'?'Welche Standorte möchten Sie zeigen?':'Welchen Standort möchten Sie zeigen?';
      form.elements.location.placeholder=scope==='several'?'z. B. Frauenfeld und Winterthur':'z. B. Ausstellung Frauenfeld';
      choices.hidden=true;form.hidden=false;
      form.elements.company.focus();emailFallback();
    });
    back.addEventListener('click',()=>first(true));
    for(const button of document.querySelectorAll('[data-sector]'))button.addEventListener('click',()=>{sector=button.dataset.sector;});
    for(const link of document.querySelectorAll('[data-quiz-start="tour"]'))link.addEventListener('click',event=>{
      if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      event.preventDefault();if(send.disabled)return;
      const nextPackage=link.dataset.b2bPackage||'Standort-Pilot';
      if(packageName!==nextPackage)requestId='';packageName=nextPackage;
      const details=host.closest('details.tour-request');if(details)details.open=true;
      first(true);host.scrollIntoView({block:'nearest',behavior:'auto'});
    });
    form.addEventListener('input',()=>{
      form.elements.phone.setCustomValidity('');
      for(const name of ['company','contact','location'])form.elements.namedItem(name).setCustomValidity('');
      requestId='';emailFallback();
    });
    form.addEventListener('submit',async event=>{
      event.preventDefault();if(send.disabled||value('_honey'))return;
      for(const name of ['company','contact','location']){
        const field=form.elements.namedItem(name);field.setCustomValidity(value(name)?'':'Bitte füllen Sie dieses Feld aus.');
      }
      const phone=value('phone');
      form.elements.phone.setCustomValidity(phone&&!phoneNumber(phone)?'Bitte geben Sie die Nummer mit Landesvorwahl ein oder lassen Sie das Feld leer.':'');
      if(!form.reportValidity())return;
      const payload={kind:'tour',company:value('company'),name:value('contact'),email:value('email'),location:value('location'),
        phone:phoneNumber(phone),scope,offer:packageName,sector,extra:value('details'),locale:lang};
      emailFallback();send.disabled=true;back.disabled=true;choices.querySelectorAll('button').forEach(b=>b.disabled=true);
      form.querySelectorAll('input,textarea').forEach(el=>el.readOnly=true);form.setAttribute('aria-busy','true');
      status.textContent='Ihre Anfrage wird gesendet …';
      try{
        await sendInquiry(payload,id=>{requestId=id;emailFallback();});
        form.reset();form.hidden=true;h.textContent='Danke. Ihre Anfrage wurde übermittelt.';h.focus();
        status.textContent='Ich antworte Ihnen per E-Mail. Anfrage-ID: '+requestId;requestId='';choice='';scope='';emailFallback();
      }catch{
        status.textContent='Das Senden wurde nicht bestätigt. Ihre Angaben bleiben erhalten. Sie können Ihre Anfrage über «Lieber direkt per E-Mail» senden.';
      }finally{
        send.disabled=false;back.disabled=false;choices.querySelectorAll('button').forEach(b=>b.disabled=false);
        form.querySelectorAll('input,textarea').forEach(el=>el.readOnly=false);form.removeAttribute('aria-busy');
      }
    });
  }
  for(const host of document.querySelectorAll('[data-callback-quiz]')){
    if(host.dataset.callbackQuiz==='tour'&&lang==='de'){pilotInquiry(host);continue;}
    const kind=host.dataset.callbackQuiz,tour=kind==='tour', fallback=host.querySelector('a').cloneNode(true);
    fallback.textContent='sepp@salisepp.ch';
    const panel=document.createElement('div');panel.className='callback-panel';
    panel.innerHTML='<h3 tabindex="-1"></h3><div class="callback-choices"></div><form hidden><label><span></span><input type="tel" autocomplete="tel" inputmode="tel" dir="ltr" required maxlength="30" placeholder="+41 …"></label><input name="_honey" tabindex="-1" autocomplete="off" hidden><div class="callback-actions"><button class="button" type="submit"></button><button type="button" class="callback-back"></button></div><p class="fine"><span></span> <a href="/datenschutz.html"></a></p></form><p aria-live="polite" role="status"></p>';
    host.replaceChildren(panel);
    const h=panel.querySelector('h3'),choices=panel.querySelector('.callback-choices'),f=panel.querySelector('form'),phone=f.querySelector('[type=tel]'),send=f.querySelector('[type=submit]'),back=f.querySelector('.callback-back'),status=panel.querySelector('[role=status]');
    let choice='',packageName='';
    f.querySelector('label span').textContent=w[8];send.textContent=w[9];back.textContent=w[10];f.querySelector('.fine span').textContent=w[11];f.querySelector('.fine a').textContent=w[15];
    const first=()=>{h.textContent=w[0];choices.hidden=false;f.hidden=true;status.textContent='';phone.setCustomValidity('');};
    first();
    const reasons=tour?['one','several','open']:['new','improve','open'];
    for(const [index,label] of (tour?w.slice(4,7):w.slice(1,4)).entries()){
      const b=document.createElement('button');b.type='button';b.textContent=label;choices.append(b);
      b.onclick=()=>{choice=reasons[index];h.textContent=w[7];choices.hidden=true;f.hidden=false;phone.focus();};
    }
    back.onclick=()=>{first();h.focus();};
    for(const a of document.querySelectorAll('[data-quiz-start="'+kind+'"]')){
      a.addEventListener('click',e=>{
        if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
        e.preventDefault();if(send.disabled)return;
        const details=host.closest('details.tour-request');if(details)details.open=true;
        packageName=a.dataset.b2bPackage||a.dataset.package||'';first();h.focus();
      });
    }
    phone.oninput=()=>phone.setCustomValidity('');
    f.onsubmit=async e=>{
      e.preventDefault();if(send.disabled||f.elements._honey.value)return;
      const number=phoneNumber(phone.value.trim());
      if(!number){phone.setCustomValidity(w[14]+' (+41 …)');phone.reportValidity();return;}
      send.disabled=true;back.disabled=true;phone.readOnly=true;status.textContent='…';
      try{
        await sendInquiry({kind:'callback',phone:number,service:kind,reason:choice,offer:packageName,locale:lang});
        f.reset();f.hidden=true;h.textContent=w[12];h.focus();status.textContent='';
      }catch{status.replaceChildren(document.createTextNode(w[13]+' '),fallback.cloneNode(true));}
      finally{send.disabled=false;back.disabled=false;phone.readOnly=false;}
    };
  }
})();
