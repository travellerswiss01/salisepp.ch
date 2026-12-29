'use strict';
// Bei fehlender Verbindung bleibt der direkte WhatsApp-Chat verfügbar.
const grafReplyEndpoint='https://formspree.io/f/meaknlne';
async function sendGrafReply(data){
  const endpoint=grafReplyEndpoint;
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),15000);
  try{
    const result=await fetch(endpoint,{
      method:'POST',mode:'cors',credentials:'omit',referrerPolicy:'origin',
      headers:{Accept:'application/json','Content-Type':'application/json'},
      body:JSON.stringify({Projekt:'Käserei Graf · Shop-Entwurf',...data,_gotcha:''}),
      signal:controller.signal
    });
    if(!result.ok)throw Error('Submission failed');
    const body=await result.json();
    if(body.ok===false||body.error||body.errors?.length||!(body.ok===true||body.next))throw Error('Unconfirmed submission');
  }finally{clearTimeout(timeout)}
}
(() => {
  const endpoint=grafReplyEndpoint;
  const chat='https://wa.me/41762552256';
  const block=q('#rueckmeldung'), form=q('#antwortFeld'), title=q('#headline'), lead=q('.premiere-copy .eyebrow');
  const normalTitle='So schmeckt Grub.', normalLead='Appenzellerland';
  const corrections=['Texte anpassen','Fotos ersetzen','Preise korrigieren','Sortiment ändern'];
  const extras=['360°-Rundgang im Käsekeller','Produktfotos vor Ort','TWINT im Shop','Geschenkboxen mit Firmenlogo'];
  const returnLink=document.createElement('a');
  returnLink.className='probeBack';
  returnLink.href='#entwurf';
  returnLink.innerHTML='<b class="namen" style="font-weight:400">Für Christian &amp; Thomas ·</b><span>Zum Entwurf</span>';
  returnLink.hidden=true;
  q('.welcome').append(returnLink);

  const choices=new Set();
  let author='';
  let visiting=false, editing=false, note='', sending=false, accepted=false;
  const tick='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>';
  const contact=`<p class="seppKontakt"><span>Sepp direkt</span>
    <a href="tel:+41762552256">076 255 22 56</a>
    <a href="mailto:sepp@salisepp.ch?subject=K%C3%A4serei%20Graf%20%C2%B7%20Shop-Entwurf">sepp@salisepp.ch</a></p>`;
  const external='target="_blank" rel="noopener noreferrer"';
  const info=endpoint
    ? 'Eure Antwort geht über Formspree an Sepp. Er wird per WhatsApp benachrichtigt.'
    : 'WhatsApp öffnet sich mit eurer Antwort an Sepp. Tippt dort auf «Senden».';

  function group(label,items){
    return `<fieldset class="grafGruppe"><legend>${label}</legend>
      <div class="grafAuswahl">${items.map(text=>`<label>
        <input type="checkbox" value="${text}"${choices.has(text)?' checked':''}>
        <span>${tick}${text}</span></label>`).join('')}</div></fieldset>`;
  }

  function response(){
    const authorField=author?{Von:author}:{};
    if(!editing)return {...authorField,Antwort:'Ja, so passt’s für mich. Der Shop-Entwurf gefällt mir.'};
    const adjustments=corrections.filter(text=>choices.has(text)), offers=extras.filter(text=>choices.has(text));
    if(!adjustments.length&&!offers.length&&!note.trim())return null;
    const data={...authorField,Antwort:adjustments.length||note.trim()?'Änderungswünsche zum Entwurf':'Bitte um eine unverbindliche Offerte'};
    if(adjustments.length)data.Anpassungen=adjustments.join(', ');
    if(offers.length)data['Offerte gewünscht']=offers.join(', ');
    if(note.trim())data.Notiz=note.trim();
    return data;
  }

  function whatsapp(data){
    const text=['Hoi Sepp, meine Rückmeldung zum Chääs-Lädeli der Käserei Graf in Grub.',data.Antwort];
    if(data.Von)text.push('Von '+data.Von);
    if(data.Anpassungen)text.push('Meine Wünsche – '+data.Anpassungen);
    if(data['Offerte gewünscht'])text.push('Bitte separat offerieren – '+data['Offerte gewünscht']);
    if(data.Notiz)text.push(data.Notiz);
    const url=new URL(chat);
    url.searchParams.set('text',text.join('\n\n'));
    return url.href;
  }

  function sync(){
    const send=q('.zustimmen',form);
    const data=response();
    const prices=q('#pc-link',form);
    if(prices)prices.hidden=!choices.has('Preise korrigieren');
    if(endpoint){
      send.disabled=sending||!data;
    }else if(data){
      send.href=whatsapp(data);
      send.removeAttribute('aria-disabled');
    }else{
      send.removeAttribute('href');
      send.setAttribute('aria-disabled','true');
    }
    q('#teilstatus',form).textContent=data?info:'Wählt etwas aus oder schreibt eine kurze Notiz.';
    q('#grafErsatz',form).hidden=true;
  }

  function showResult(){
    if(block.hidden)return;
    title.textContent='Herzlichen Dank!';
    form.innerHTML=`<p role="status" tabindex="-1">${editing?'Eure Wünsche sind eingegangen.':'Euer Ja zum Entwurf ist eingegangen.'} Es wurde kein Auftrag erteilt.</p>
      <div class="antwortZeile"><button type="button" class="under" id="nachtrag">Weitere Wünsche ergänzen</button></div>${contact}`;
    q('#nachtrag',form).onclick=()=>{accepted=false;editing=true;choices.clear();note='';feedback();focusTitle()};
    q('[role="status"]',form).focus({preventScroll:true});
    focusTitle();
  }

  function focusTitle(){
    title.tabIndex=-1;
    title.focus({preventScroll:true});
    const top=title.getBoundingClientRect().top;
    if(top<80||top>innerHeight*.55)title.scrollIntoView({block:'start',behavior:'instant'});
  }

  async function submit(){
    const data=response();
    if(!endpoint||!data||sending||accepted)return;
    const honey=q('[name="_gotcha"]',form);
    if(honey.value)return;
    sending=true;
    const action=q('.zustimmen',form),status=q('#teilstatus',form);
    form.querySelectorAll('button,input,textarea,select').forEach(el=>{el.disabled=true});
    q('#grafErsatz',form).hidden=true;
    status.textContent='Eure Antwort wird übermittelt …';
    action.setAttribute('aria-busy','true');
    try{
      await sendGrafReply(data);
      accepted=true;
    }catch{
      status.textContent='Der Eingang ist unbestätigt. Versucht es erneut oder schreibt Sepp direkt.';
      const alternative=q('#grafErsatz',form);
      alternative.href=whatsapp(data);
      alternative.hidden=false;
      form.querySelectorAll('button,input,textarea,select').forEach(el=>{el.disabled=false});
    }finally{
      sending=false;
      action.removeAttribute('aria-busy');
    }
    if(accepted)showResult();
  }

  function feedback(){
    lead.textContent='Für Christian und Thomas';
    if(accepted){showResult();return}
    title.textContent=editing?'Was würdet ihr ändern?':'Passt der Shop so für euch?';
    if(sending)return;
    const attrs=`id="${editing?'teilen':'passt'}" class="btn zustimmen" aria-describedby="teilstatus"`;
    const action=editing?(endpoint?'Wünsche senden':'Wünsche per WhatsApp'):tick+' Ja, so passt’s';
    const options=editing?`
      <p>Wählt so viele Punkte aus, wie ihr möchtet.</p>
      ${group('Das möchten wir anpassen',corrections)}
      <a href="#preischeck" id="pc-link" class="under" hidden>Ladenpreise für Sepp eintragen oder fotografieren</a>
      ${group('Dafür möchten wir eine Offerte',extras)}
      <p class="grafHinweis">Sepp schickt euch zuerst eine unverbindliche Offerte. Die Anfrage ist kostenlos.</p>
      <label class="srChoice" for="aenderung">Eigene Notiz <span>(optional)</span></label>
      <textarea rows="2" id="aenderung" maxlength="500" placeholder="Zum Beispiel mehr Bilder aus dem Käsekeller"></textarea>`
      :'<p>Euer Ja gilt nur dem Entwurf. Es löst keinen Auftrag aus.</p>';
    const writer=endpoint?`<label class="grafAbsender">Von <span>(optional)</span>
      <select aria-label="Wer antwortet? (optional)" id="grafAutor">
        <option value="">Ohne Namen</option><option>Christian</option><option>Thomas</option><option>Christian und Thomas</option>
      </select></label>`:'';
    form.innerHTML=options+writer+`
      ${endpoint?'<input type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true" hidden>':''}
      <div class="antwortZeile">
        ${endpoint?`<button type="button" ${attrs}>${action}</button>`:`<a ${attrs} ${external}>${action}</a>`}
        ${editing?'<button type="button" class="under" id="zurueck">Zurück</button>':'<button type="button" class="under" id="wunsch">Änderung wünschen</button>'}
      </div>
      <p id="teilstatus" role="status"></p>
      <a class="under" id="grafErsatz" ${external} hidden>Direkt in WhatsApp öffnen und dort senden</a>${contact}`;
    if(editing){
      const field=q('#aenderung',form);
      field.value=note;
      field.oninput=()=>{note=field.value;sync()};
      form.querySelectorAll('input[type="checkbox"]').forEach(input=>{
        input.onchange=()=>{if(input.checked)choices.add(input.value);else choices.delete(input.value);sync()};
      });
      q('#zurueck',form).onclick=()=>{editing=false;feedback();q('#wunsch',form).focus()};
    }else{
      q('#wunsch',form).onclick=()=>{editing=true;feedback();focusTitle()};
    }
    if(endpoint){
      const writerSelect=q('#grafAutor',form);
      writerSelect.value=author;
      writerSelect.onchange=()=>{author=writerSelect.value;sync()};
      q('.zustimmen',form).onclick=submit;
    }
    sync();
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
    }else{
      title.textContent=tr(normalTitle);lead.textContent=tr(normalLead);
    }
  }
  window.addEventListener('hashchange',show);
  show();
})();
