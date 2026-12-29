'use strict'
const get=id=>document.getElementById(id)
const tips=[get('tip').textContent,'Schneide den Apfel in feine Stifte. Für die Sauce zwei Löffel Rapsöl mit einem Löffel Apfelessig, etwas Senf und Salz verrühren. Gib die Apfelstifte erst beim Anrichten zum Salat.','Brate dünne Apfelschnitze mit etwas Butter in der Pfanne. Sobald die Ränder goldbraun sind, gib die warmen Schnitze über eine Kugel Vanilleglace.']
const picks=document.querySelectorAll('[data-taste]')
picks.forEach(btn=>btn.onclick=()=>{
  picks.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
  get('tip').textContent=tips[Number(btn.dataset.taste)]
})
const modal=get('dialog'),form=get('contact'),abo=get('abo')
let kind='partner',page=1
const setText=(id,text)=>{get(id).textContent=text}
function message(f,t,warn=false){
 const el=f.querySelector('.msg')
 el.textContent=t
 el.classList.toggle('warn',warn)
}
function changePage(){
 const partner=kind==='partner', first=partner&&page===1
 const show=(id,on)=>{get(id).disabled=!on;get(id).hidden=!on}
 show('company',first)
 show('person',partner&&!first)
 show('service',!partner)
 show('address',!first)
 get('prev').hidden=!partner||first
 setText('step',partner?'Anfrage · '+page+' von 2':'Thurgauer Genussclub')
 setText('heading',partner?(first?'Dein Betrieb':'Dein Kontakt'):'Kontakt & Abmeldung')
 setText('intro',!partner?'Schreib Sepp Zehnder oder bestelle den Genussbrief ab.':first?'Eine Anfrage ist kostenlos. Erst wenn wir gemeinsam starten, kostet der Monat CHF 49.':'Sepp meldet sich bei dir. Du bestellst hier nichts und es wird kein Geld abgebucht.')
 setText('consent',partner?'Sepp Zehnder darf mich zu meiner unverbindlichen Partneranfrage kontaktieren.':'Der Club darf meine Angaben zur Bearbeitung dieses Anliegens verwenden.')
 form.querySelector('[type=submit]').textContent=first?'Weiter →':partner?'Anfrage senden':'Nachricht senden'
 message(form,'')
 get('heading').focus({preventScroll:true})
 modal.scrollTop=0
}
function showForm(mode,idea){
 if(form.dataset.busy)return
 kind=mode
 page=1
 form.reset()
 get('thanks').hidden=true
 form.hidden=false
 form.elements.projekt.value=idea||'Betriebsporträt'
 if(!form.elements.projekt.value)form.elements.projekt.selectedIndex=0
 if(!modal.open)modal.showModal()
 changePage()
}
document.querySelectorAll('[data-form]').forEach(a=>a.onclick=e=>{
 e.preventDefault()
 showForm(a.dataset.form,a.dataset.idea)
})
get('prev').onclick=()=>{page=1;changePage()}
function closeForm(){
 if(form.dataset.busy)return
 modal.close()
 if(['#anfrage','#kontakt'].includes(location.hash))history.replaceState(null,'',location.pathname+location.search)
}
modal.querySelectorAll('.close,#thanks button').forEach(b=>b.onclick=closeForm)
modal.oncancel=e=>{e.preventDefault();closeForm()}
modal.onclick=e=>{if(e.target===modal){const box=modal.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)closeForm()}}
function openHash(){
 if(location.hash==='#anfrage')showForm('partner',new URLSearchParams(location.search).get('idee'))
 if(location.hash==='#kontakt')showForm('service')
 if(location.hash==='#datenschutz'){get('datenschutz').open=true;get('datenschutz').scrollIntoView()}
}
document.querySelectorAll('a[href="#datenschutz"]').forEach(a=>a.onclick=()=>{
 if(modal.open)closeForm()
 get('datenschutz').open=true
})
window.addEventListener('hashchange',openHash)
openHash()
async function submit(e){
 e.preventDefault()
 const f=e.currentTarget,letter=f===abo,partner=!letter&&kind==='partner'
 if(f.dataset.busy)return
 for(const el of f.querySelectorAll('input:not(:disabled):required:not([type=checkbox])')){
   el.value=el.value.trim()
   if(!el.value||el.minLength>0&&el.value.length<el.minLength){el.focus();message(f,'Bitte fülle das Feld vollständig aus.',true);return}
 }
 if(!f.reportValidity())return
 if(partner&&page===1){page=2;changePage();return}
 const val=k=>f.elements.namedItem(k).value.trim()
 const data={art:letter?'Genussbrief':partner?'Partneranfrage':'Service',email:val('email'),ok:f.elements.namedItem('ok').checked,website:val('website')}
 if(partner){
  for(const key of ['betrieb','ort','branche','person','telefon','projekt','angebot'])data[key]=val(key)
  if(data.telefon&&(!/^[0-9+() ./-]+$/.test(data.telefon)||data.telefon.replace(/[^0-9]/g,'').length<5)){
   message(f,'Bitte Telefonnummer prüfen oder das Feld leer lassen.',true);f.elements.telefon.focus();return
  }
 }else if(!letter){data.projekt=val('service');data.angebot=val('nachricht')}
 f.dataset.busy='1'
 f.setAttribute('aria-busy','true')
 f.querySelectorAll('button').forEach(b=>b.disabled=true)
 if(!letter){modal.querySelector('.close').disabled=true;get('privacy').hidden=true}
 message(f,'Wird übermittelt …')
 const cancel=new AbortController()
 const timer=setTimeout(()=>cancel.abort(),12000)
 try{
  const res=await fetch('/api/genussclub/anmelden',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:cancel.signal,redirect:'error'})
  const result=await res.json()
  if(!res.ok||result.ok!==true){
    message(f,res.status===400?'Bitte prüfe deine Angaben und deine E-Mail-Adresse.':'Speichern nicht bestätigt. Bitte versuche es später erneut oder schreibe an sepp@salisepp.ch.',true)
    return
  }
  f.reset()
  if(letter){message(f,'Merci! Deine Anmeldung für den Genussbrief ist erfasst.');return}
  f.hidden=true
  setText('step','Thurgauer Genussclub')
  setText('heading','Merci!')
  setText('intro',partner?'Deine Anfrage ist erfasst. Sepp meldet sich bei dir. Es wurde keine Zahlung ausgelöst.':'Dein Anliegen ist eingegangen. Wir kümmern uns darum.')
  get('thanks').hidden=false
  get('heading').focus()
  modal.scrollTop=0
 }catch{
  message(f,'Eingang nicht bestätigt. Bitte prüfe die Verbindung oder schreibe an sepp@salisepp.ch.',true)
 }finally{
  clearTimeout(timer)
  delete f.dataset.busy
  f.removeAttribute('aria-busy')
  f.querySelectorAll('button').forEach(b=>b.disabled=false)
  if(!letter){modal.querySelector('.close').disabled=false;get('privacy').hidden=false}
 }
}
form.onsubmit=abo.onsubmit=submit
get('share').onclick=async()=>{
 const url=document.querySelector('[rel=canonical]').href
 try{
  if(navigator.share){await navigator.share({title:'Thurgauer Genussclub',url});return}
  await navigator.clipboard.writeText(url)
  setText('copied','Link kopiert. Merci fürs Weitersagen!')
 }catch(err){if(err.name!=='AbortError')setText('copied',url)}
}
