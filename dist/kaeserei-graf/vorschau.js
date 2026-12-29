'use strict';
// Die Rückmeldung gilt nur dem Entwurf. Die Website kennt den Versandstatus in WhatsApp nicht.
(() => {
  const block=q('#rueckmeldung'), form=q('#antwortFeld'), title=q('#headline'), lead=q('.premiere-copy .eyebrow');
  const normalTitle='So schmeckt Grub.', normalLead='Appenzellerland';
  const chat='https://wa.me/41762552256?text=';
  const yes='Hoi Sepp, ja, so passt’s für mich! 🧀 Mir gefällt der Entwurf fürs Chääs-Lädeli der Käserei Graf in Grub.';
  const wish='Hoi Sepp, zum Entwurf fürs Chääs-Lädeli der Käserei Graf habe ich noch einen Wunsch. ';
  const returnLink=document.createElement('a');
  returnLink.className='probeBack';
  returnLink.href='#entwurf';
  returnLink.innerHTML='<b class="namen" style="font-weight:400">Für Christian &amp; Thomas ·</b><span>Zum Entwurf</span>';
  returnLink.hidden=true;
  q('.welcome').append(returnLink);
  let visiting=false, editing=false, change='';
  const tick='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>';
  const contact=`<p class="seppKontakt"><span>Sepp direkt</span>
    <a href="tel:+41762552256">076 255 22 56</a>
    <a href="mailto:sepp@salisepp.ch?subject=K%C3%A4serei%20Graf%20%C2%B7%20Shop-Entwurf">sepp@salisepp.ch</a></p>`;

  function feedback(){
    lead.textContent='Für Christian und Thomas';
    title.textContent=editing?'Was würdet ihr ändern?':'Passt der Shop so für euch?';
    if(editing){
      form.innerHTML=`<label class="srChoice" for="aenderung">Euer Wunsch an Sepp</label>
        <textarea rows="2" id="aenderung" maxlength="500" required placeholder="Zum Beispiel mehr Bilder aus dem Käsekeller"></textarea>
        <div class="antwortZeile"><a class="btn zustimmen" id="teilen" target="_blank" rel="noopener noreferrer" aria-describedby="teilstatus">Wunsch per WhatsApp</a>
        <button type="button" class="under" id="zurueck">Zurück</button></div>
        <p id="teilstatus" role="status">Bitte in WhatsApp noch auf «Senden» tippen.</p>${contact}`;
      const field=q('#aenderung'), link=q('#teilen'), status=q('#teilstatus');
      field.value=change;
      function update(){
        change=field.value;
        const text=change.trim();
        if(text){
          link.href=chat+encodeURIComponent(wish+text);
          link.removeAttribute('aria-disabled');
        }else{
          link.removeAttribute('href');
          link.setAttribute('aria-disabled','true');
        }
        status.textContent='Bitte in WhatsApp noch auf «Senden» tippen.';
      }
      field.oninput=update;
      update();
      link.onclick=event=>{
        update();
        if(!change.trim()){
          event.preventDefault();
          field.focus();
          status.textContent='Schreibt kurz, was ihr ändern möchtet.';
        }
      };
      q('#zurueck').onclick=()=>{editing=false;feedback();q('#wunsch').focus({preventScroll:true})};
      field.focus({preventScroll:true});
    }else{
      form.innerHTML=`<p>Euer Ja gilt nur dem Entwurf. Es löst keinen Auftrag aus.</p>
        <div class="antwortZeile">
          <a id="passt" class="btn zustimmen" href="${chat+encodeURIComponent(yes)}" target="_blank" rel="noopener noreferrer" aria-describedby="teilstatus">${tick} Ja, so passt’s</a>
          <button type="button" class="under" id="wunsch">Änderung wünschen</button>
        </div>
        <p id="teilstatus">WhatsApp öffnet sich mit eurer Antwort an Sepp. Tippt dort auf «Senden».</p>${contact}`;
      q('#wunsch').onclick=()=>{editing=true;feedback()};
    }
  }

  function show(){
    const display=location.hash==='#entwurf';
    if(display||location.hash==='#vorfuehrung'||typeof localAsset==='function')visiting=true;
    if(!visiting)return;
    block.hidden=!display;
    returnLink.hidden=display;
    q('.welcome').classList.toggle('hasBack',!display);
    document.documentElement.classList.toggle('showDraft',display);
    if(display){
      feedback();
      const bounds=block.getBoundingClientRect();
      if(bounds.bottom>innerHeight-12){
        q('.premiere-copy').scrollIntoView({block:'center',behavior:'instant'});
      }
    }else{
      title.textContent=tr(normalTitle);lead.textContent=tr(normalLead);
    }
  }
  window.addEventListener('hashchange',show);
  show();
})();
