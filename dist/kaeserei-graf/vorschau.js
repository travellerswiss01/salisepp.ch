'use strict';
// Separate Ansicht für die persönliche Präsentation, ohne Versand und ohne Bestellsystem.
(() => {
  const block=q('#rueckmeldung'), form=q('#antwortFeld'), title=q('#headline'), lead=q('.premiere-copy .eyebrow');
  const normalTitle='So schmeckt Grub.', normalLead='Appenzellerland';
  const returnLink=document.createElement('a');
  returnLink.className='probeBack';
  returnLink.href='#entwurf';
  returnLink.innerHTML='<b class="namen" style="font-weight:400">Für Christian &amp; Thomas ·</b><span>Entwurf bestätigen</span>';
  returnLink.hidden=true;
  q('.welcome').append(returnLink);
  const key='graf.entwurf.8.feedback';
  let visiting=false, mode='ask', response='', change='', saved=false;
  try{
    if(sessionStorage.getItem(key)==='yes') {mode='yes';saved=true}
  }catch{}
  const tick='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>';

  function feedback(){
    const approved=mode==='yes',editing=mode==='edit';
    lead.textContent='Für Christian und Thomas';
    title.textContent=approved?'Entwurf bestätigt.':editing?'Was würdet ihr ändern?':'Passt der Shop so für euch?';
    if(approved){
      response='Hoi Sepp, uns gefällt der Entwurf fürs Chääs-Lädeli. So passt’s für uns. Lass uns die nächsten Schritte besprechen.';
      form.innerHTML=`<p>${saved?'In diesem Tab gespeichert. ':''}Es wurde nichts verschickt.</p>
         <div class="antwortZeile"><button class="btn zustimmen" id="teilen">${navigator.share?'Antwort teilen':'Antwort kopieren'}</button>
         <button class="under" id="zurueck">Rückgängig</button></div><p id="teilstatus" role="status"></p>`;
      q('#teilen').onclick=()=>share(response);
    }else if(editing){
      form.innerHTML=`<label class="srChoice" for="aenderung">Euer Wunsch an Sepp</label><textarea rows="2" id="aenderung" maxlength="500" placeholder="Zum Beispiel mehr Bilder aus dem Käsekeller"></textarea>
        <div class="antwortZeile"><button class="btn zustimmen" id="teilen">${navigator.share?'Wunsch teilen':'Wunsch kopieren'}</button><button class="under" id="zurueck">Zurück</button></div>
        <p id="teilstatus" role="status"></p>`;
      const field=q('#aenderung');
      field.value=change;
      field.oninput=()=>{change=field.value;q('#teilstatus').textContent=''};
      field.focus({preventScroll:true});
      q('#teilen').onclick=()=>{
        if(!change.trim()){field.focus();q('#teilstatus').textContent='Schreibt kurz, was ihr ändern möchtet.';return}
        share('Hoi Sepp, für den Shop hätten wir noch einen Wunsch. '+change.trim());
      };
    }else{
      form.innerHTML=`<p>Euer Ja gilt nur dem Entwurf. Es löst keinen Auftrag aus.</p>
        <div class="antwortZeile"><button id="passt" class="btn zustimmen">${tick} Ja, so passt’s</button><button class="under" id="wunsch">Änderung wünschen</button></div>`;
      q('#passt').onclick=()=>{
        mode='yes';
        try{sessionStorage.setItem(key,'yes');saved=true}catch{saved=false}
        feedback();q('#teilen').focus({preventScroll:true});
      };
      q('#wunsch').onclick=()=>{mode='edit';feedback()};
    }
    if(q('#zurueck'))q('#zurueck').onclick=()=>{
      try{sessionStorage.removeItem(key)}catch{}
      mode='ask';saved=false;feedback();q('#passt').focus({preventScroll:true});
    };
  }
  async function share(text){
    const status=q('#teilstatus');
    if(navigator.share){
      try{await navigator.share({text});status.textContent='Ihr könnt eure Antwort jederzeit erneut teilen.';return}
      catch(e){if(e.name==='AbortError'){status.textContent='Teilen abgebrochen.';return}}
    }
    try{await navigator.clipboard.writeText(text);status.textContent='Kopiert. Jetzt könnt ihr den Text in eure Nachricht an Sepp einfügen.'}
    catch{
      const field=document.createElement('textarea');
      field.value=text;field.readOnly=true;field.setAttribute('aria-label','Antwort zum Kopieren');status.replaceChildren(field);field.select();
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
    }
    else{
      title.textContent=tr(normalTitle);lead.textContent=tr(normalLead);
      q('span',returnLink).textContent=mode==='yes'?'Entwurf bestätigt ✓':'Entwurf bestätigen';
    }
  }
  window.addEventListener('hashchange',show);
  show();
})();
