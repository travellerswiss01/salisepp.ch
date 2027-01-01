'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const symbols={
  heart:'M12 20.7 3.86 12.6C-1 7.3 5.5.35 10.75 5.33L12 6.58l1.25-1.25C18.5.35 25 7.3 20.14 12.6Z',
  compare:'M10 4H4a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h6M14 4h6a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-6M12 2v20M7 10v4m10-4v4',
  info:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0M12 11v5m0-9v.5',
  orbit:'M12 4.5a7.5 7.5 0 1 1-7.5 7.5A7.5 7.5 0 0 1 12 4.5M4.8 9C-1 10.6 0 15.6 12 15.6S25 10.6 19.2 9M9.6 13.5l2.5 2-2.5 2.2',
  pin:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M8 12h8m-4-4v8',
  max:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
  min:'M4 10h6V4m4 0v6h6m0 4h-6v6m-4 0v-6H4',
  loc:'M19.5 10c0 5-7.5 12-7.5 12S4.5 15 4.5 10a7.5 7.5 0 1 1 15 0M14.8 10a2.8 2.8 0 1 0-5.6 0 2.8 2.8 0 1 0 5.6 0',
  kitchen:'M3 4h18v16H3zM3 9h18M7 6.4h.3m3.3 0h.3m5.2 0H18M6.5 12h11v5h-11Z',
  dining:'M4 10h16M8 10l-1 11m9-11 1 11M2 7v9h4m-3 0v5m19-14v9h-4m3 0v5M12 2v2m-3 2 3-2 3 2z',
  sofa:'M4.5 10V7Q4.5 4 8 4h8q3.5 0 3.5 3v3M5 18v2m14-2v2M6 14h12v-2a2 2 0 0 1 4 0v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 1 1 4 0Z',
  layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  extras:'M12 3.5v17m-8.5-8.5h17M4 6h3m-1.5-1.5v3M17 18h4m-2-2v4',
  page:'M6 2h8l5 5v15H5V2ZM14 2v6h5M9 12h6m-6 4h6',
  check:'m4.5 12 5 5L20 6.5',plus:'M5 12h14M12 5v14',minus:'M5 12h14',x:'M6 6l12 12M6 18 18 6',chev:'M6 14.5l6-6 6 6',
  copy:'M9 8h12v13H9zM15 5V3H3v12h3',download:'M12 2v12m-5-5 5 5 5-5M4 15v6h16v-6'
};
const svg=n=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+symbols[n]+'"/></svg>';
const icon=n=>'<i>'+svg(n)+'</i>';
$$('[data-icon]').forEach(t=>t.innerHTML=svg(t.dataset.icon));
const modal=$('#modal');
function openSheet(title,html,caption='Am Obstgarten · Wohnung A2'){
  $('#overline').textContent=caption;$('#modalName').textContent=title;$('#content').innerHTML=html;
  if(!modal.open)modal.showModal();modal.scrollTop=0;$('#close').focus({preventScroll:true});
}
$('#close').onclick=()=>modal.close();
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
let timer;
function flash(msg){
 const el=$('#toast');el.hidden=false;el.textContent=msg;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,2750);
}
let state={...basis},tab='k',stored=null,reference=null,session=false;
const memoryKey='salisepp-wohnatelier-amobstgarten-a2-v1';
try{const item=JSON.parse(localStorage.getItem(memoryKey));if(valid(item))stored=item}catch(e){session=true}
const points=[['front',.399,.025],['stone',-.36,-.186],['floor',-.795,-.524]].map(([key,az,elv])=>{
 const el=document.createElement('button');el.className='spot';el.hidden=true;el.setAttribute('aria-label',sections[key].label+' ändern');el.innerHTML=icon('plus')+'<span>'+sections[key].label+'</span>';$('#points').append(el);
 el.onclick=()=>{if(document.body.classList.contains('wide'))wide(false);chooseTab(sections[key].tab,key)};
 return {el,az,elv}
});
const view=room($('#pano'),points);
function wide(active){
 document.body.classList.toggle('wide',active);$('#full').innerHTML=icon(active?'min':'max');
 $('#full').title=active?'Raumansicht verkleinern':'Raumansicht vergrössern';$('#full').setAttribute('aria-label',$('#full').title);
 $('aside').inert=active;$('header').inert=active
}
$('#full').onclick=()=>wide(!document.body.classList.contains('wide'));
$('#pins').onclick=()=>{$('#points').hidden=!$('#points').hidden;$('#pins').setAttribute('aria-pressed',!$('#points').hidden);$('#pins').setAttribute('aria-label',$('#points').hidden?'Materialpunkte einblenden':'Materialpunkte ausblenden')};
$('#plus').onclick=()=>view.magnify(1.18);$('#minus').onclick=()=>view.magnify(1/1.18);
document.addEventListener('keydown',e=>{if(!modal.open&&e.key==='Escape'){if(reference)endComparison();else if(document.body.classList.contains('wide'))wide(false)}});
$$('[data-view]').forEach(b=>b.onclick=()=>view.go(+b.dataset.view));
function swatches(k){
 const sec=sections[k];
 return '<div class="group '+(k==='floor'?'floors':'')+'" id="g-'+k+'"><h3>'+sec.label+'</h3><div class="grid">'+sec.options.map(([name,value],i)=>
 '<button class="material" data-field="'+k+'" data-index="'+i+'" aria-pressed="false" aria-label="'+sec.label+' '+name+', '+surcharge(value)+'"><span class="sample" style="background-image:url(assets/s'+(keys.indexOf(k)*3+i)+'.webp)">'+icon('check')+'</span><b>'+name+'</b><small>'+surcharge(value)+'</small></button>').join('')+'</div></div>'
}
function chooseTab(t,key){
 tab=t;$$('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===t));
 const area=$('#choices');
 area.innerHTML=t==='k'?swatches('front')+swatches('stone'):t==='f'?swatches('floor')+'<div class="group"><h3>Ein Boden für den Wohnbereich</h3><p>Die Auswahl gilt für Küche, Essplatz und Wohnzimmer. Der Aufpreis umfasst das Material und die Verlegung im gesamten Wohnbereich.</p></div>':
 '<h3>Technik & Komfort</h3><p class="extraIntro">Die Extras sind in der Offerte aufgeführt. Die Raumansicht bleibt unverändert.</p>'+extras.map(([name,amount,desc],i)=>'<button class="extra" data-extra="'+i+'" aria-pressed="false"><span><b>'+name+'</b><small>'+desc+'</small><span class="amount">'+surcharge(amount)+'</span></span><span class="switch"></span></button>').join('');
 area.scrollTop=0;
 $$('.material').forEach(b=>b.onclick=()=>{
  const k=b.dataset.field;state[k]=+b.dataset.index;sync();
  if(k!=='floor'&&$('[data-view="0"]').getAttribute('aria-pressed')!=='true')view.go(0)
 });
 $$('.extra').forEach(b=>b.onclick=()=>{state.bits^=1<<Number(b.dataset.extra);sync()});
 if(key){let el=$('#g-'+key);el.classList.add('flash');el.scrollIntoView({block:'nearest'});el.querySelector('button').focus({preventScroll:true})}
 sync()
}
$$('[data-tab]').forEach(b=>b.onclick=()=>{chooseTab(b.dataset.tab);if(tab==='k')view.go(0);if(tab==='f')view.go(0,true)});
function sync(){
 const sum=price(state),delta=sum-basePrice;
 $$('.material').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.index===state[b.dataset.field]));
 $$('.extra').forEach(b=>b.setAttribute('aria-pressed',!!((state.bits>>+b.dataset.extra)&1)));
 $('#extraCount').textContent=selectedExtras(state).length||'';
 $('#total').textContent=money(sum);
 $('#upcharge').innerHTML=delta?'<small>Aufpreis </small>'+surcharge(delta):'Grundausbau';
 $('#save').classList.toggle('marked',!!stored);$('#save span').textContent=stored?'Gemerkt':'Merken';
 $('#save').title=stored?'Gemerkte Variante anzeigen':'Auswahl merken';$('#save').setAttribute('aria-label',stored?'Gemerkt – Variante anzeigen':'Aktuelle Auswahl merken');
 $('#compare').setAttribute('aria-pressed',!!reference);
 if(reference)$('#refName').title=money(price(reference));$('#compareUi').hidden=!reference;$('#stage').classList.toggle('comparing',!!reference);
 $('#compareUi').style.setProperty('--split',$('#slide').value+'%');
 view.update(state,reference,+$('#slide').value/100)
}
function remember(){
 stored={...state};try{localStorage.setItem(memoryKey,JSON.stringify(stored));session=false}catch(e){session=true}
 sync();if(modal.open)modal.close();flash(session?'Auswahl für diese Sitzung gemerkt.':'Auswahl auf diesem Gerät gemerkt.')
}
const summary=s=>options(s).map(o=>o[0]).join(' · ')+' · '+(selectedExtras(s).length?selectedExtras(s).length+' Extra'+(selectedExtras(s).length>1?'s':''):'ohne Extras');
function startComparison(option,name){
 reference={...option};$('#slide').value=50;$('#refName').textContent=name;$('#refName').dataset.cost=money(price(option));if(modal.open)modal.close();sync();
 if(!sameLook(reference,state))view.go(0,reference.front===state.front&&reference.stone===state.stone);
}
function endComparison(){reference=null;sync()}
function compare(){
 if(reference){endComparison();return}
 if(stored&&code(stored)!==code(state)){
  if(sameLook(stored,state)){
   const diff=price(state)-price(stored);
   openSheet('Extras vergleichen','<p>Die Materialien sind identisch. Nur die Extras unterscheiden sich.</p>'+[stored,state].map((s,i)=>'<div class="row"><span><small>'+(i?'Ihre Auswahl':'Gemerkt')+'</small>'+(selectedExtras(s).map(o=>o[0]).join(', ')||'Ohne Extras')+'</span><strong>'+money(price(s))+'</strong></div>').join('')+'<p>Ihre Auswahl kostet '+(diff?money(Math.abs(diff))+(diff>0?' mehr.':' weniger.'):'gleich viel.')+'</p>');return
  }
  startComparison(stored,'Gemerkt');return
 }
 if(!sameLook(state,basis)){startComparison(basis,'Grundausbau');return}
 startComparison(example,'Beispiel Graphit')
}
$('#compare').onclick=compare;$('#endCompare').onclick=endComparison;
$('#slide').oninput=()=>{$('#compareUi').style.setProperty('--split',$('#slide').value+'%');view.update(state,reference,+$('#slide').value/100)};
$('#save').onclick=()=>{
 if(!stored){remember();return}
 const equal=code(stored)===code(state);
 openSheet('Gemerkte Variante','<p>'+summary(stored)+'</p><div class="row"><span>Gemerkt</span><strong>'+money(price(stored))+'</strong></div><div class="row"><span>Aktuell</span><strong>'+money(price(state))+'</strong></div><p class="fine">'+(equal?'Ihre aktuelle Auswahl ist bereits gemerkt.':(price(state)===price(stored)?'Beide Varianten kosten gleich viel.':'Ihre aktuelle Auswahl kostet '+money(Math.abs(price(state)-price(stored)))+(price(state)>price(stored)?' mehr.':' weniger.')))+' '+(session?'Nur in dieser Sitzung gespeichert.':'Auf diesem Gerät gespeichert.')+'</p>'+(equal?'':'<button id="apply" class="primary">Gemerkte Variante laden</button><button id="diff" class="secondary">Varianten vergleichen</button><button class="secondary" id="replace">Mit aktueller Auswahl ersetzen</button>')+'<button id="forget" class="text">Gemerkte Variante löschen</button>');
 if(!equal){
  $('#replace').onclick=remember;
  $('#apply').onclick=()=>{state={...stored};endComparison();modal.close();view.go(0)};
  $('#diff').onclick=()=>{reference=null;compare()}
 }
 $('#forget').onclick=()=>{stored=null;try{localStorage.removeItem(memoryKey)}catch(e){}modal.close();endComparison();flash('Gemerkte Variante gelöscht.')}
};
function overview(){
 const str=lines(state).map(([field,label,n])=>'<div class="row"><span><small>'+field+'</small>'+label+'</span><strong>'+(field==='Wohnung A2'?money(n):surcharge(n))+'</strong></div>').join('');
 return str+'<div class="row sum"><span>Gesamtpreis</span><strong>'+money(price(state))+'</strong></div>';
}
const shareVariant=()=> 'https://salisepp.ch/neubau/#A2-'+code(state);
const summaryText=()=>['Am Obstgarten · Aadorf TG','Wohnung A2 · 4½ Zimmer · 118 m²','Variante A2–'+code(state),shareVariant(),'',...lines(state).map(([a,b,n])=>a+' · '+b+' · '+(n?money(n):'inklusive')),'','Gesamtpreis '+money(price(state)),'Unverbindliche Musterofferte. Alle Preise sind fiktiv.'].join('\n');
function loadBlock(){
 return '<form id="codeForm"><label for="entry">Variante mit Code öffnen</label><div><input id="entry" autocomplete="off" placeholder="z. B. A2–3231" maxlength="12" spellcheck="false"><button class="primary" type="submit">Laden</button></div><span id="feedback" aria-live="polite"></span></form>'
}
function bindLoad(){
 $('#codeForm').onsubmit=e=>{
  e.preventDefault();const choice=fromCode($('#entry').value);
  if(!choice){$('#feedback').textContent='Bitte den Code oben rechts auf der Musterofferte prüfen.';$('#entry').setAttribute('aria-invalid','true');return}
  state=choice;modal.close();endComparison();chooseTab('k');view.go(0);flash('Variante A2–'+code(state)+' geladen · '+money(price(state)));
 }
}
function quote(){
 openSheet('Ihre Musterofferte',overview()+'<p class="fine">Fiktive Wohnung in Aadorf TG. Unverbindliche Beispielpreise. Den Code A2–'+code(state)+' können Sie unter «Info» wieder laden.</p><button class="primary" id="download">'+icon('download')+'PDF speichern</button><button class="secondary" id="copy">'+icon('copy')+'Auswahl mit Link kopieren</button><div id="fallback"></div><button class="text" id="edit">Auswahl bearbeiten</button>','Am Obstgarten · A2–'+code(state));
 $('#edit').onclick=()=>modal.close();
 $('#download').onclick=()=>{
  if(!view.ready()){$('#fallback').innerHTML='<p class="fine">Das Raumbild lädt noch. Bitte gleich nochmals versuchen.</p>';return}
  const dt=new Intl.DateTimeFormat('de-CH',{timeZone:'Europe/Zurich',day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date());
  let img=null;try{img=view.jpeg(state)}catch(e){}
  const blob=new Blob([offerPDF(state,img,dt)],{type:'application/pdf'}),url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download='Am-Obstgarten-A2-'+code(state)+'.pdf';$('#fallback').replaceChildren(a);a.click();
  a.removeAttribute('download');a.target='_blank';a.rel='noopener';a.className='text';a.style.display='flex';a.style.alignItems='center';a.style.justifyContent='center';a.textContent='PDF separat öffnen';setTimeout(()=>{URL.revokeObjectURL(url);a.remove()},180000)
 };
 $('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(summaryText());$('#copy').innerHTML=icon('check')+'Auswahl und Link kopiert'}
  catch(e){$('#fallback').innerHTML='<textarea rows="7" readonly aria-label="Auswahl zum Kopieren"></textarea>';const text=$('#fallback textarea');text.value=summaryText();text.focus();text.select()}
 }
}
$('#quote').onclick=quote;
$('#details').onclick=()=>{
 openSheet('Preisübersicht',overview()+'<p class="fine">Enthaltene Aufpreise '+money(price(state)-basePrice)+'. Alle Beträge sind fiktive Musterpreise.</p><button class="primary" id="more">Zur Musterofferte</button><button class="text" id="reset">Grundausbau wiederherstellen</button>');
 $('#more').onclick=quote;$('#reset').onclick=reset
};
function reset(){state={...basis};modal.close();endComparison();chooseTab('k');view.go(0);flash('Grundausbau wiederhergestellt.')}
$('#about').onclick=()=>{
 openSheet('Am Obstgarten','<p>Aadorf TG · Wohnung A2 · 4½ Zimmer · 118 m²</p><p>Dieses Musterprojekt zeigt eine frei erfundene Wohnung mit Beispielpreisen. Der Rundblick wurde für diese Demo in 3D modelliert.</p>'+loadBlock()+'<details><summary>So gestalten Sie den Raum</summary><p>Ziehen Sie das Bild zum Drehen. Mit zwei Fingern zoomen Sie. Die Pluspunkte öffnen die zugehörigen Materialien.</p><h3>Zwei Varianten vergleichen</h3><p>Tippen Sie auf «Merken», ändern Sie den Ausbau und wählen Sie «Vergleichen». Verschieben Sie die Trennlinie. Ohne gemerkte Auswahl sehen Sie den Grundausbau oder das Beispiel in Graphit.</p></details><details><summary>Für Bauträger und Vermarktung</summary><p>Für Ihr Projekt benötigen wir einen Grundriss oder ein 3D-Modell, die freigegebenen Materialvarianten sowie Grundpreis und Aufpreise. Käufer können ihre Auswahl als PDF zur Beratung mitbringen oder Ihnen den vierstelligen Code geben.</p><p><a class="contact" href="mailto:sepp@salisepp.ch?subject=SALISEPP%20360%20%E2%80%93%20Neubauprojekt">Eigenes Projekt mit Sepp besprechen</a></p></details><a download="SALISEPP-Wohnatelier-Offline.html" id="portable" class="secondary" href="SALISEPP-Wohnatelier-Offline.html">Offline-Demo speichern</a><p class="fine">Die gemerkte Variante bleibt im Browser. Es wird keine Anfrage versendet. Umgebung im 3D-Modell von Greg Zaal, Poly Haven (CC0).</p><p class="fine"><a class="contact" href="https://www.salisepp.ch/impressum">Impressum</a> · <a class="contact" href="https://www.salisepp.ch/datenschutz">Datenschutz</a></p><button id="start" class="primary">Wohnung gestalten</button><button class="text" id="again">Grundausbau wiederherstellen</button>','SALISEPP 360° · Wohnatelier');
 bindLoad();
 const portable=$('#portable');
 if(portable)portable.onclick=async ev=>{
  if(portable.dataset.retry)return;
  ev.preventDefault();if(portable.getAttribute('aria-busy')==='true')return;
  portable.setAttribute('aria-busy','true');portable.textContent='Offline-Demo wird vorbereitet …';
  try{
   const resp=await fetch(portable.href,{credentials:'same-origin'});
   if(!resp.ok)throw Error('offline');
   const data=await resp.text();if(!data.includes('const embedded=')||!data.includes('data:image/webp'))throw Error('assets');
   const tmp=document.createElement('a'),url=URL.createObjectURL(new Blob([data],{type:'text/html;charset=UTF-8'}));
   tmp.href=url;tmp.download=portable.download;portable.after(tmp);tmp.click();tmp.remove();setTimeout(()=>URL.revokeObjectURL(url),120000);
   portable.textContent='Offline-Demo erneut speichern';
  }catch(e){portable.dataset.retry=1;portable.textContent='Offline-Demo direkt herunterladen'}
  finally{portable.removeAttribute('aria-busy')}
 };
$('#start').onclick=()=>modal.close();$('#again').onclick=reset
};
chooseTab('k');

function openSharedVariant(){
 const h=location.hash.slice(1);
 if(!h)return;
 const choice=fromCode(h);
 if(!choice)return;
 if(modal.open)modal.close();
 state=choice;endComparison();chooseTab('k');view.go(0,false,true);
 flash('Variante A2–'+code(state)+' geladen · '+money(price(state)));
}
window.addEventListener('hashchange',openSharedVariant);
openSharedVariant();
