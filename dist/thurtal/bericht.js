'use strict';
const one=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const base='https://thurtal-immobilien.ch/';
const pages=[
 ['case_study/kunden-story-nr-1/',one('#oldtitle').textContent,one('#why').textContent,one('#newtitle').textContent,one('#desc').textContent],
 ['ablauf-zusammenarbeit/','Ablauf Zusammenarbeit - Thurtal-Immobilien','In sechs Schritten erklärt ihr bereits, wie ihr Eigentümer begleitet. Leistung und Region fehlen im Titel.','Haus verkaufen in Frauenfeld | Thurtal Immobilien','Hausverkauf in Frauenfeld und Umgebung. Monika Zehnder und ihr Team besichtigen Ihre Immobilie, erklären den Marktwert und planen mit Ihnen die Übergabe.'],
 ['','Thurtal Immobilien - Home - Thurtal-Immobilien','Die Marke erscheint zweimal. Der Ortsname und die Tätigkeit helfen neuen Besuchern, das Angebot einzuordnen.','Immobilienmakler in Frauenfeld | Thurtal Immobilien','Seit 2003 für Eigentümer in der Region da. Erfahren Sie, wie wir Häuser und Wohnungen bewerten und Sie vom ersten Gespräch bis zur Übergabe begleiten.'],
 ['firmenprofil/','Firmenprofil - Thurtal-Immobilien','Wer eine persönliche Empfehlung bekommen hat, sucht womöglich direkt nach Monika. Der Seitentitel kann diesen Namen aufgreifen.','Monika Zehnder und Team in Frauenfeld | Thurtal Immobilien','Lernen Sie die Menschen kennen, die Ihre Immobilie bewerten, Besichtigungen organisieren und Sie beim Verkauf begleiten.'],
 ['formulare-call-to-action/','Formulare Call To Action - Thurtal-Immobilien','Die Seite enthält drei Formulare. Die bestehenden Sprungmarken führen zur passenden Stelle im selben Dokument.','Verkauf, Bewertung und Suchauftrag | Thurtal Immobilien','Sie möchten ein Haus verkaufen, eine Immobilie bewerten lassen oder suchen ein neues Zuhause? Wählen Sie hier das passende Formular für Ihr Anliegen.']
];
one('#topic').onchange=e=>{
 const [path,...info]=pages[Number(e.target.value)];
 ['#oldtitle','#why','#newtitle','#desc'].forEach((id,i)=>one(id).textContent=info[i]);
 one('#original').href=base+path;
};
all('[data-path]').forEach((b,i)=>b.onclick=()=>{
 all('[data-path]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 one('#mini').classList.toggle('direct',!!i);
 one('#pixel').textContent=i?'Danach':'Vorher';
 one('#visible').textContent=i?'Das erste Feld ist ohne Scrollen zu sehen.':'Das erste Feld liegt unterhalb des sichtbaren Bereichs.';
 one('#test-link').textContent=i?'Direktlink ausprobieren':'Heutiges Ziel öffnen';
 one('#test-link').href=base+'formulare-call-to-action/'+(i?'#formular-verkaufen':'');
});
let active=5;
const rows=all('#rows li'),filter=one('#filter'),find=one('#find');
function list(clear){
 if(clear) active=5;
 const term=find.value.trim().toLocaleLowerCase('de-CH');
 let count=0;
 for(const row of rows){
   const ok=(filter.value==='all'||(filter.value==='town'?row.dataset.ort==='0':row.dataset.mis==='1'))&&row.querySelector('.street').textContent.toLocaleLowerCase('de-CH').includes(term);
   row.hidden=!ok||++count>active;
   if(row.hidden)row.firstElementChild.open=false;
 }
 one('#status').textContent=count?Math.min(active,count)+' von '+count+' · Eintrag für Details öffnen':'Kein Treffer. Suche oder Filter ändern.';
 one('#more').hidden=count<=5;
 one('#more').textContent=count>active?'Alle '+count+' Einträge anzeigen':'Weniger anzeigen';
}
filter.onchange=find.oninput=()=>list(true);
one('#more').onclick=()=>{const less=active>5;active=less?5:rows.length;list(false);if(less)one('.audit').scrollIntoView({block:'start'});else {const next=rows.filter(r=>!r.hidden)[5];if(next)next.querySelector('summary').focus({preventScroll:true})}};
list(true);
const inputs=all('#weeks input'),key='thurtal-checkliste-2027-01-v1';
let feedbackTimer;
function notify(msg){clearTimeout(feedbackTimer);one('#feedback').textContent=msg;feedbackTimer=setTimeout(()=>one('#feedback').textContent='',2500)}
async function copy(txt){
 try{await navigator.clipboard.writeText(txt);notify('In die Zwischenablage kopiert')}
 catch(err){const box=one('#fallback');const t=one('#fallback textarea');t.value=txt;box.showModal();t.select()}
}
all('[data-copy]').forEach(btn=>btn.onclick=()=>copy(btn.dataset.copy.startsWith('#')?all(btn.dataset.copy).map(x=>x.innerText).join('\n\n'):btn.dataset.copy));
function localOnly(){one('#storage').textContent='Fortschritt nur bis zum Schliessen der Seite'}
try{const saved=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(saved))inputs.forEach(v=>v.checked=saved.includes(v.id))}catch(err){localOnly()}
function sync(save){
 const a=inputs.filter(t=>t.checked);
 one('#done').textContent=a.length+' von '+inputs.length+' erledigt';
 one('#meter').value=a.length;
 all('.week').forEach(w=>w.querySelector('.count').textContent=w.querySelectorAll(':checked').length+' / 3');
 one('#reset').hidden=!a.length;
 one('#copyplan').textContent=a.length===inputs.length?'Gesamten Plan kopieren':'Offene Aufgaben kopieren';
 if(save)try{localStorage.setItem(key,JSON.stringify(a.map(v=>v.id)))}catch(err){localOnly()}
}
inputs.forEach(v=>v.onchange=()=>sync(true));
sync(false);
one('#reset').onclick=()=>{if(confirm('Alle Häkchen auf diesem Gerät entfernen?')){inputs.forEach(t=>t.checked=false);sync(true)}};
one('#copyplan').onclick=()=>{
 const full=inputs.every(x=>x.checked);
 const lines=all('.week').map(w=>{
 const todo=Array.from(w.querySelectorAll('input')).filter(x=>full||!x.checked).map(x=>'• '+x.nextElementSibling.textContent);
 return todo.length?[w.querySelector('.tiny').textContent+' · '+w.querySelector('b').textContent,...todo].join('\n'):'';
 }).filter(Boolean);
 copy(['Thurtal Immobilien · Umsetzungsplan',...lines,'https://salisepp.ch/thurtal'].join('\n\n'));
};
const tabs=all('nav a'), chapters=tabs.map(a=>one(a.hash));let current=-1,ticking=false;
function nav(){
 const index=Math.max(0,chapters.filter(x=>x.getBoundingClientRect().top<=128).length-1);
 if(index!==current){current=index;tabs.forEach((v,i)=>i===index?v.setAttribute('aria-current','location'):v.removeAttribute('aria-current'));
 const bar=tabs[index].parentElement;if(bar.scrollWidth>bar.clientWidth)bar.scrollLeft+=tabs[index].getBoundingClientRect().left-bar.getBoundingClientRect().left-bar.clientWidth/2+tabs[index].offsetWidth/2}
 ticking=false;
}
addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(nav);ticking=true}},{passive:true});nav();
all('[data-choice]').forEach((button,index)=>button.onclick=()=>{
 all('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 one('#value').hidden=index!==0;one('#timing').hidden=index!==1;
});
