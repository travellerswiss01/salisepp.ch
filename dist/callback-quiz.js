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
  function pilotInquiry(host) {
    const panel=document.createElement('div');
    panel.className='callback-panel pilot-inquiry';
    panel.innerHTML=`
      <p class="pilot-package"></p>
      <h3 tabindex="-1">Für wie viele Standorte planen Sie?</h3>
      <div class="callback-choices">
        <button type="button">Ein Standort</button>
        <button type="button">Mehrere Standorte</button>
        <button type="button">Noch offen</button>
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
        <p class="fine">Wir antworten auf Ihre Anfrage per E-Mail. Ihre Angaben werden beim Absenden über FormSubmit übermittelt. <a href="/datenschutz.html">Datenschutz</a></p>
      </form>
      <p class="pilot-terms">Umfang, Gesamtpreis und Termin bestätigen wir vor einer Beauftragung.</p>
      <p role="status" aria-live="polite"></p>
      <p class="pilot-email"><a href="mailto:sepp@salisepp.ch?subject=Salisepp%20360%20%7C%20Standort-Pilot">Lieber direkt per E-Mail</a></p>`;
    host.replaceChildren(panel);
    const h=panel.querySelector('h3'),choices=panel.querySelector('.callback-choices'),form=panel.querySelector('form');
    const send=form.querySelector('[type=submit]'),back=form.querySelector('.callback-back'),status=panel.querySelector('[role=status]');
    const packageLine=panel.querySelector('.pilot-package'),emailLink=panel.querySelector('.pilot-email a');
    let choice='',packageName='Standort-Pilot',requestId='',sector='';
    const value=name=>form.elements.namedItem(name).value.trim();
    function setPackage() {
      packageLine.textContent=packageName==='Laufende Betreuung'?'Laufende Betreuung · Offerte nach Umfang':packageName==='Standort-Ausbau'?'Weitere Standorte · Individuelle Offerte':'Standort-Pilot · ab CHF 1’950';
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
      h.textContent='Für wie viele Standorte planen Sie?';choices.hidden=false;form.hidden=true;
      status.textContent='';setPackage();emailFallback();if(focus)h.focus();
    }
    first();
    for(const button of choices.querySelectorAll('button'))button.addEventListener('click',()=>{
      if(choice!==button.textContent)requestId='';
      choice=button.textContent;h.textContent='Welchen Standort möchten Sie zeigen?';choices.hidden=true;form.hidden=false;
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
      const phone=value('phone'),digits=phone.replace(/\D/g,'');
      form.elements.phone.setCustomValidity(phone&&(!/^[+\d ()./-]+$/.test(phone)||digits.length<7||digits.length>15)?'Bitte geben Sie eine gültige Telefonnummer ein oder lassen Sie das Feld leer.':'');
      if(!form.reportValidity())return;
      if(!requestId)requestId='S360-'+Date.now().toString(36)+'-'+(crypto.randomUUID?crypto.randomUUID().slice(0,8):Math.random().toString(36).slice(2,10));
      const payload={Firma:value('company'),Kontaktperson:value('contact'),email:value('email'),Standort:value('location'),
        Telefon:phone||'Nicht angegeben',Umfang:choice,Paket:packageName,Preisrahmen:packageLine.textContent,
        Branchenbeispiel:sector||'Nicht ausgewählt',Angaben:value('details')||'Keine weiteren Angaben',
        Anfrage_ID:requestId,Sprache:'de',Anfrageart:'Unverbindliche Standortanfrage',
        _subject:'Salisepp 360 | '+packageName+' | '+value('company').replace(/[\r\n]/g,' ').slice(0,100),
        _replyto:value('email'),_template:'table',_honey:''};
      emailFallback();send.disabled=true;back.disabled=true;choices.querySelectorAll('button').forEach(b=>b.disabled=true);
      form.querySelectorAll('input,textarea').forEach(el=>el.readOnly=true);form.setAttribute('aria-busy','true');
      status.textContent='Ihre Anfrage wird gesendet …';
      const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),12000);
      try{
        const response=await fetch('https://formsubmit.co/ajax/sepp@salisepp.ch',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},signal:abort.signal,body:JSON.stringify(payload)});
        const result=await response.json();if(!response.ok||(result.success!==true&&result.success!=='true'))throw Error('unconfirmed');
        form.reset();form.hidden=true;h.textContent='Danke. Ihre Anfrage wurde übermittelt.';h.focus();
        status.textContent='Wir antworten Ihnen per E-Mail. Anfrage-ID: '+requestId;requestId='';choice='';emailFallback();
      }catch{
        status.textContent='Das Senden wurde nicht bestätigt. Ihre Angaben bleiben erhalten. Sie können Ihre Anfrage über «Lieber direkt per E-Mail» senden.';
      }finally{
        clearTimeout(timer);send.disabled=false;back.disabled=false;choices.querySelectorAll('button').forEach(b=>b.disabled=false);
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
    for(const label of (tour?w.slice(4,7):w.slice(1,4))){
      const b=document.createElement('button');b.type='button';b.textContent=label;choices.append(b);
      b.onclick=()=>{choice=label;h.textContent=w[7];choices.hidden=true;f.hidden=false;phone.focus();};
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
      const number=phone.value.trim(),digits=number.replace(/\D/g,'');
      if(!/^[+\d ()./-]+$/.test(number)||digits.length<7||digits.length>15){phone.setCustomValidity(w[14]);phone.reportValidity();return;}
      send.disabled=true;back.disabled=true;phone.readOnly=true;status.textContent='…';
      const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),12000);
      try{
        const r=await fetch('https://formsubmit.co/ajax/sepp@salisepp.ch',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},signal:abort.signal,body:JSON.stringify({Telefon:number,Anliegen:choice,Paket:packageName||'–',Sprache:lang,_subject:tour?'Rückruf zu Salisepp 360':'Rückruf zum Website-Entwurf',_honey:''})});
        const j=await r.json();if(!r.ok||(j.success!==true&&j.success!=='true'))throw Error('unconfirmed');
        f.reset();f.hidden=true;h.textContent=w[12];h.focus();status.textContent='';
      }catch{status.replaceChildren(document.createTextNode(w[13]+' '),fallback.cloneNode(true));}
      finally{clearTimeout(timer);send.disabled=false;back.disabled=false;phone.readOnly=false;}
    };
  }
})();
