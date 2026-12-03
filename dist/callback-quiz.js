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
  for(const host of document.querySelectorAll('[data-callback-quiz]')){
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
