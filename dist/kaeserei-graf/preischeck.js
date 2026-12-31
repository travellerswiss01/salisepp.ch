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
      body:JSON.stringify({Projekt:'Käserei Graf · Ladenpreise',...data,_gotcha:''}),
      signal:controller.signal
    });
    if(!result.ok)throw Error('Submission failed');
    const body=await result.json();
    if(body.ok===false||body.error||body.errors?.length||!(body.ok===true||body.next))throw Error('Unconfirmed submission');
  }finally{clearTimeout(timeout)}
}
'use strict';
// Rückmeldung zum Entwurf. Die Angaben gehen nie in den Warenkorb.
(() => {
  const form=q('#pc-form');
  if(!form)return;
  const list=q('#pc-rows'), fields=q('#pc-fields'), state=q('#pc-state'), alt=q('#pc-alt');
  const units=['pro kg, portioniert','pro kg, ganzer Laib','pro Laib fix','pro 250 g fix','pro 500 g fix','pro 1 kg fix','pro Stück fix'];
  const cheeses=[0,1,6,2,3,4,5,8,7].map(product);
  list.innerHTML=cheeses.map(({id,name,photo})=>`
    <div class="pc-row">
      <label for="pc-${id}"><img width="66" height="50" loading="lazy" src="${photo}" alt="">${name}</label>
      <div class="pc-entry"><span>CHF</span>
       <input id="pc-${id}" aria-label="Preis für ${name} in CHF" type="text" inputmode="decimal" maxlength="7" placeholder="–.–" enterkeyhint="next">
      </div>
      <select aria-label="Einheit für ${name}">
        <option value="">Einheit wählen</option>
        ${units.map(unit=>`<option>${unit}</option>`).join('')}
      </select>
    </div>`).join('');
  const rows=all('.pc-row',list);
  const clear=()=>{
    state.textContent='';
    alt.hidden=true;
    alt.removeAttribute('href');
    for(const input of all('[aria-invalid]',form)){
      input.removeAttribute('aria-invalid');
      input.setCustomValidity('');
    }
  };
  form.addEventListener('input',clear);
  function invalid(input,message){
    state.textContent=message;
    input.setAttribute('aria-invalid','true');
    input.setCustomValidity(message);
    input.focus();
    input.reportValidity();
  }
  form.addEventListener('keydown',event=>{
    if(event.key!=='Enter'||!event.target.matches('.pc-entry input'))return;
    event.preventDefault();
    q('select',event.target.closest('.pc-row')).focus();
  });
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(fields.disabled||q('[name="_gotcha"]',form).value)return;
    clear();
    const lines=[];
    for(const [i,row] of rows.entries()){
      const input=q('input',row), unit=q('select',row), raw=input.value.trim().replace(',','.');
      const name=cheeses[i].name;
      if(!raw&&!unit.value)continue;
      if(!/^\d{1,4}(?:\.\d{1,2})?$/.test(raw)||Number(raw)<=0)
        return invalid(input,`Bitte für ${name} einen positiven Preis mit höchstens zwei Nachkommastellen eintragen.`);
      if(!unit.value)return invalid(unit,`Bitte die Verkaufseinheit für ${name} wählen.`);
      lines.push(`${name} · CHF ${Number(raw).toFixed(2)} ${unit.value}`);
    }
    const note=q('#pc-note').value.trim(), twint=q('#pc-twint').value, who=q('#pc-who').value;
    if(!lines.length&&!note&&!twint)return invalid(q('input',list),'Bitte einen Preis mit Einheit eintragen oder unten eine Angabe ergänzen.');
    const data={Antwort:'Ladenpreise und Angaben zum Shop in Grub'};
    if(who)data.Von=who;
    if(lines.length)data.Ladenpreise=lines.join('\n');
    if(twint)data.TWINT=twint;
    if(note)data.Notiz=note;
    fields.disabled=true;
    form.setAttribute('aria-busy','true');
    state.textContent='Angaben werden übermittelt …';
    try{
      await sendGrafReply(data);
      fields.hidden=true;
      state.textContent='Merci! Die Angaben sind bei Sepp eingegangen. Die Shoppreise bleiben bis zur Prüfung unverändert.';
    }catch{
      fields.disabled=false;
      state.textContent='Der Eingang ist unbestätigt. Bitte versucht es nochmals oder schickt die Angaben per WhatsApp.';
      const msg=['Hoi Sepp, hier unsere Angaben aus Grub.',who,...lines,twint&&'TWINT · '+twint,note].filter(Boolean).join('\n');
      alt.href='https://wa.me/41762552256?text='+encodeURIComponent(msg);
      alt.hidden=false;
    }finally{
      form.removeAttribute('aria-busy');
      if(!q('#preischeck').hidden)state.focus();
    }
  });
})();
