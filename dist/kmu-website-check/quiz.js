'use strict';
(()=>{
const $=id=>document.getElementById(id);
const url='https://www.salisepp.ch/kmu-website-check/';
const prompts=[
 ['Angebot & Ort','Sind Angebot und Ort sofort sichtbar?', 'Öffne die Startseite auf dem Handy. Was steht dort, bevor du scrollst?',
  'Nenne Leistung und Ort in der ersten Zeile.', 'Schreib in die Überschrift, was Kundinnen bei dir buchen oder kaufen können. Ergänze deinen Ort oder dein Einsatzgebiet.',
  'Zeig einer Kollegin die Startseite für fünf Sekunden. Lass sie danach dein Angebot und die Region nennen.',
  'Leistung und Ort sind auf den ersten Blick erkennbar.'],
 ['Kundenfrage','Beantwortet deine Seite die häufigste Kundenfrage?', 'Denk an deine letzten drei Gespräche. Steht die Antwort direkt beim Angebot?',
  'Beantworte die häufigste Frage beim Angebot.', 'Nimm die Frage deiner Kundin als Überschrift. Gib gleich darunter in ein bis zwei Sätzen die Antwort.',
  'Bitte eine Kollegin, die Antwort auf deiner Seite zu suchen. Achte darauf, welche Überschrift sie zuerst liest.',
  'Die Antwort steht direkt beim Angebot.'],
 ['Praxisbeispiel','Zeigst du einen abgeschlossenen Auftrag?', 'Prüfe, ob das Beispiel den Wunsch der Kundin und das Ergebnis zeigt.',
  'Zeig einen Auftrag aus deiner Praxis.', 'Beschreibe in zwei Sätzen, was die Kundin brauchte und wie du den Auftrag gelöst hast. Wähle ein freigegebenes Beispiel.',
  'Zeig einer Kollegin das Beispiel. Lass sie in eigenen Worten beschreiben, was du für die Kundin erreicht hast.',
  'Ein Auftrag zeigt deine Arbeit und das Ergebnis.'],
 ['Anfrage','Führt ein Tipp vom Angebot zur Anfrage?', 'Teste den Kontakt direkt beim Angebot. Öffnet sich die Anruffunktion, das Formular oder die Buchung?',
  'Verlinke die Anfrage direkt beim Angebot.', 'Beschrifte den Button mit der konkreten Handlung. Verknüpfe ihn mit dem passenden Formular, der Buchung oder deiner Telefonnummer.',
  'Öffne die Angebotsseite auf einem zweiten Handy. Prüfe, ob ein Tipp zum passenden Formular, zur Buchung oder zum Anruf führt.',
  'Der Kontakt ist vom Angebot aus direkt erreichbar.'],
 ['Rückmeldung','Steht beim Kontakt, wie du antwortest?', 'Prüfe, ob die Kundin vor dem Absenden weiss, wie es weitergeht.',
  'Erkläre, was nach der Anfrage passiert.', 'Schreib beim Kontakt, wie du dich meldest und was ihr dann besprecht. Nenne eine Antwortzeit, die du einhalten kannst.',
  'Bitte eine Kollegin, den Text beim Kontakt zu lesen. Frag sie, auf welchem Weg und mit welchen Angaben du dich meldest.',
  'Die Kundin weiss vor dem Absenden, wie sie von dir hört.']
];
// Fiktive Textbeispiele. Das Ergebnis kennzeichnet sie auch beim Kopieren als Beispiele.
const content={
 all:[
 'Gartenpflege in Frauenfeld',
 'Braucht es für die Offerte einen Besuch vor Ort? Für die erste Einschätzung reichen Fotos und die ungefähre Gartenfläche.',
 'Die steile Böschung war schwer zu mähen. Wir ersetzten den Rasen durch ein Staudenbeet.',
 'Gartenbesichtigung anfragen',
 'Wir rufen Sie an und vereinbaren einen Termin in Ihrem Garten.'
 ],
 immo:[
 'Haus oder Wohnung in Frauenfeld verkaufen',
 'Wann muss ich ausziehen? Den Übergabetermin legen wir mit Ihnen und der Käuferschaft vor dem Verkauf fest.',
 'Der Eigentümer zog erst im Mai um. Wir vereinbarten mit der Käuferin die Schlüsselübergabe für Ende Mai.',
 'Hausverkauf besprechen',
 'Ich rufe Sie an. Wir besprechen Ihren Zeitplan und die Unterlagen für die Bewertung.'
 ],
 bau:[
 'Malerarbeiten in Kreuzlingen und Umgebung',
 'Muss ich das Zimmer leeren? Räumen Sie Kleinteile weg. Wir decken Ihre Möbel vor dem Streichen ab.',
 'Die Familie wollte während der Arbeiten in der Wohnung bleiben. Wir strichen ein Zimmer nach dem anderen.',
 'Malerofferte anfragen',
 'Wir prüfen Ihre Fotos und rufen Sie an, um die Masse für die Offerte zu klären.'
 ],
 beratung:[
 'Buchhaltung für KMU im Thurgau',
 'Kann ich das Treuhandbüro im laufenden Jahr wechseln? Ja. Wir vereinbaren mit Ihrem bisherigen Büro den Stichtag für die Übergabe.',
 'Eine Ladeninhaberin sammelte Belege an drei Orten. Wir richteten für alle Rechnungen ein gemeinsames Postfach ein.',
 'Erstgespräch vereinbaren',
 'Ich schicke Ihnen per E-Mail zwei Terminvorschläge und eine Liste der Unterlagen für unser erstes Gespräch.'
 ],
 handel:[
 'Geschenkkörbe aus dem Thurgau in Aadorf abholen',
 'Kann ich den Inhalt selbst wählen? Ja. Wir stellen Ihren Korb nach Ihren Wünschen und Ihrem Budget zusammen.',
 'Ein Betrieb bestellte zwölf Geschenke ohne Alkohol. Wir packten Most, Käse und Birnenbalsamico in jeden Korb.',
 'Geschenkkörbe anfragen',
 'Wir senden Ihnen Inhalt, Preis und Abholzeit per E-Mail. Nach Ihrer Zusage packen wir die Körbe.'
 ],
 gastro:[
 'Firmenapéro in Weinfelden',
 'Was passiert bei Regen? Neben der Terrasse reservieren wir für Ihren Apéro auch einen Raum im Haus.',
 'Eine Gruppe wollte draussen anstossen. Als es regnete, war der Tisch im Wintergarten bereits gedeckt.',
 'Wunschtermin anfragen',
 'Wir prüfen Ihr Wunschdatum und senden Ihnen per E-Mail Menüvorschläge mit Preisen pro Person.'
 ],
 salon:[
 'Lockenschnitt und Farbberatung in Romanshorn',
 'Wie bereite ich mich auf den Lockenschnitt vor? Tragen Sie Ihr Haar offen und trocken. So sehe ich, wie Ihre Locken fallen.',
 'Eine Kundin wollte morgens weniger Zeit fürs Styling brauchen. Wir passten den Schnitt an den natürlichen Fall ihrer Locken an.',
 'Farbberatung buchen',
 'Ich bestätige Ihren Termin per SMS und teile Ihnen mit, wie lange die Beratung dauert.'
 ],
 service:[
 'Veloreparaturen und E-Bike-Service in Arbon',
 'Kann ich mein Velo vor der Arbeit bringen? Ja. Wir vereinbaren die Abgabezeit bei der Anmeldung.',
 'Ein Pendler brauchte sein Velo am selben Abend zurück. Wir bestellten die passenden Bremsbeläge vor seinem Termin.',
 'Velo zum Service anmelden',
 'Wir bestätigen die Abgabezeit per E-Mail. Vor zusätzlichen Reparaturen besprechen wir die Kosten mit Ihnen am Telefon.'
 ],
 kurse:[
 'Töpferkurse für Einsteigerinnen in Frauenfeld',
 'Brauche ich Vorkenntnisse? Nein. Im ersten Kurs formen wir gemeinsam eine kleine Schale.',
 'Ein Team suchte einen gemeinsamen Kreativkurs. In zwei Stunden drehte jede Teilnehmerin ihre eigene Tasse.',
 'Freie Kursplätze anfragen',
 'Sie erhalten per E-Mail den Kurstermin, den Preis und eine Wegbeschreibung zum Atelier.'
 ]
};
const topicLabels=['Überschrift','Frage und Antwort','Referenz','Button','Rückmeldung'];
const answers={yes:'Ja',no:'Nein',check:'Offen'};
const empty=()=>Array(5).fill(null);
let mine=empty(),guest=null,step=0,second=false,editing=false,plan='',timer;
const keys=[...document.querySelectorAll('[data-answer]')];
const bars=[...document.querySelectorAll('.steps i')];
const section=()=>$('sector').value;
const example=i=>content[section()][i];
const mode=()=>second?guest:mine;
const complete=list=>!!list&&list.every(Boolean);
const text=(id,value)=>{$(id).textContent=value};
function focusStep(node){
 node.focus({preventScroll:true});
 const card=$('start').getBoundingClientRect();
 if(card.top<0||card.top>innerHeight*.32||card.bottom>innerHeight)$('start').scrollIntoView({block:'start'});
}
function resetContact(){
 $('contactHome').appendChild($('channels'));$('ask').href='#kontakt';
 $('callout').textContent='';
}
function question(focus=true){
 document.body.classList.remove('finished');
 const a=mode(), [name,title,help]=prompts[step];
 $('quiz').hidden=false;$('result').hidden=true;
 $('sector').disabled=second;
 $('sector').previousElementSibling.textContent=second?'Branche':'Deine Branche';
 text('step',(second?'Kollegin · ':'Frage ')+(step+1)+' von 5');
 text('topic',name);
 text('question',second?[
  'Erkennst du sofort Angebot und Ort?',
  'Findest du die Antwort auf deine wichtigste Frage?',
  'Siehst du einen abgeschlossenen Auftrag?',
  'Führt ein Tipp vom Angebot zur Anfrage?',
  'Weisst du, wie du eine Antwort erhältst?'
 ][step]:title);
 text('desc',second?[
  'Schau dir die Startseite fünf Sekunden an. Was bietet der Betrieb in welcher Region an?',
  'Was möchtest du vor deiner Anfrage wissen? Suche die Antwort direkt beim Angebot.',
  'Schau dir das Beispiel an. Was wollte die Kundin und wie hat der Betrieb den Auftrag gelöst?',
  'Öffne den Kontakt beim Angebot. Der Test endet vor dem Absenden oder Anrufen.',
  'Lies den Text beim Kontakt. Auf welchem Weg meldet sich der Betrieb bei dir?'
 ][step]:help);
 $('hint').hidden=second;
 const hint=example(step);
 text('sample','«'+hint+'»');
 bars.forEach((b,i)=>b.className=i===step?'now':i<step?'passed':'');
 keys.forEach(k=>k.setAttribute('aria-pressed',String(k.dataset.answer===a[step])));
 $('back').hidden=step===0;
 $('cancel').hidden=!second;
 $('undo').hidden=!editing;
 if(focus)focusStep($('question'));
}
function action(i,value){
 return prompts[i][value==='yes'?6:value==='check'?5:4];
}
function entry(parent,tag,value){
 const e=document.createElement(tag);e.textContent=value;parent.appendChild(e);return e;
}
function result(){
 second=false;editing=false;
 const pair=complete(guest);
 const priority=[3,0,1,4,2];
 const mismatch=i=>pair&&guest[i]!==mine[i];
 const issue=i=>mine[i]==='no'||(pair&&guest[i]==='no')?'no':mine[i]==='check'||(pair&&guest[i]==='check')?'check':'yes';
 const count=mine.filter(v=>v==='yes').length;
 const diff=priority.filter(mismatch);
 const open=priority.filter(i=>issue(i)==='no').concat(priority.filter(i=>issue(i)==='check'));
 const first=open[0],focus=first==null?3:first;
 const tally=pair?(diff.length===0?'5 gleiche Antworten':diff.length===1?'1 Unterschied bei 5 Fragen':diff.length+' Unterschiede bei 5 Fragen'):count+' von 5 Punkten bestätigt';
 text('tally',tally);
 const title=first==null?'Teste den Weg bis zur Antwort.':issue(first)==='check'?prompts[first][0]+' prüfen':prompts[first][3];
 text('resTitle',title);
 const extra=pair&&first!=null&&mismatch(first)?'Du hast «'+answers[mine[first]]+'» gewählt, deine Kollegin «'+answers[guest[first]]+'». ':'';
 const test='Bitte eine Kollegin, eine Testanfrage zu stellen. Prüft gemeinsam, ob ihre Anfrage bei dir und deine Antwort bei ihr ankommen.';
 text('lead',extra+(first==null?test:action(first,issue(first))));
 const branch=$('sector').selectedOptions[0].textContent;
 text('type','Textbeispiel · '+topicLabels[focus]);
 text('sampleResult',example(focus));
 const lines=['Website-Check · '+branch,tally,title,$('lead').textContent,'Deine fünf Prüfpunkte'];
 $('todos').textContent='';
 text('moreLabel',pair?'Eure Antworten vergleichen':'Alle Antworten und Textbeispiele');
 $('more').open=false;
 prompts.forEach((p,i)=>{
  const div=entry($('todos'),'div','');
  const label=(i+1)+'. '+p[0];
  const summary=pair?'Du · '+answers[mine[i]]+' | Kollegin · '+answers[guest[i]]:answers[mine[i]];
  entry(div,'b',label);entry(div,'span',summary);
  const instruction=action(i,issue(i));
  entry(div,'p',instruction);
  const idea=entry(div,'p','«'+example(i)+'»');
  idea.className='copyIdea';
  const btn=entry(div,'button','Text kopieren');
  btn.className='link';btn.setAttribute('aria-label',topicLabels[i]+' kopieren');
  btn.onclick=()=>copyText(example(i));
  lines.push([label,summary,i===first?'':instruction,'Beispiel · «'+example(i)+'»'].filter(Boolean).join('\n'));
 });
 const note='Passe die Beispiele an deinen Betrieb an. Verwende für Referenzen eigene, freigegebene Aufträge.';
 entry($('todos'),'p',note);lines.push(note);
 plan=[...lines,'Website-Check · Sepp Zehnder · sepp@salisepp.ch\n'+url].join('\n\n');
 resetContact();
 const by=entry($('callout'),'div','');
 const photo=entry(by,'img','');photo.src='/assets/sepp-rotes-hemd.jpg';photo.width=47;photo.height=47;photo.alt='';
 entry(by,'h3','Website mit Sepp besprechen');
 $('ask').href='#callout';
 $('callout').appendChild($('channels'));
 $('duo').hidden=pair;
 $('edit').hidden=pair;
 text('again',pair?'Vergleich löschen und neu starten':'Neu starten');
 $('quiz').hidden=true;$('result').hidden=false;
 document.body.classList.add('finished');
 focusStep($('resTitle'));
}
let lastClick=-Infinity;
keys.forEach(k=>k.onclick=e=>{
 const now=performance.now();
 if(e.detail>0&&now-lastClick<275)return;
 lastClick=now;
 mode()[step]=k.dataset.answer;
 if(step===4)result();else{step++;question()}
});
$('back').onclick=()=>{if(step>0){step--;question()}};
$('sector').onchange=()=>{
 if(!second)question(false);
};
function erase(){
 resetContact();
 $('todos').textContent='';$('more').open=false;
 ['tally','resTitle','lead','sampleResult','type','buffer'].forEach(id=>text(id,''));
 $('buffer').value='';plan='';
}
$('again').onclick=()=>{
 erase();mine=empty();guest=null;step=0;second=false;editing=false;lastClick=-Infinity;
 $('sector').value='all';question();
};
$('edit').onclick=()=>{erase();step=0;editing=true;question()};
$('undo').onclick=result;
$('second').onclick=()=>{erase();guest=empty();step=0;second=true;lastClick=-Infinity;question()};
$('cancel').onclick=()=>{guest=null;result()};
function tell(s){
 clearTimeout(timer);($('teilen').open?$('teilen'):document.body).append($('message'));text('message',s);timer=setTimeout(()=>text('message',''),2500);
}
async function copyText(s){
 try{await navigator.clipboard.writeText(s);tell('Kopiert')}
 catch(err){
  if(!$('manual').showModal){window.prompt('Zum Kopieren markieren',s);return}
  $('buffer').value=s;$('manual').showModal();$('buffer').select()
 }
}
$('copySample').onclick=()=>copyText($('sampleResult').textContent);
$('copy').onclick=()=>copyText(plan);
$('url').onclick=()=>copyText(url);
let prevOpen=false;
window.addEventListener('beforeprint',()=>{prevOpen=$('more').open;$('more').open=true});
window.addEventListener('afterprint',()=>{$('more').open=prevOpen});
$('print').onclick=()=>window.print();
$('qr').onclick=()=>{
 if($('code').showModal)$('code').showModal();else window.open('check.svg','_blank','noopener')
};
// Nachrichten enthalten weder Antworten noch Branche oder Angaben zu anderen Teilnehmerinnen.
const contactText='Hoi Sepp\n\nIch möchte den Weg vom Angebot zur Anfrage auf meiner Website mit dir prüfen. Wann passt dir ein kurzes Gespräch?';
$('whatsapp').href='https://wa.me/41762552256?text='+encodeURIComponent(contactText);
$('email').href='mailto:sepp@salisepp.ch?subject='+encodeURIComponent('Website-Check · Gespräch mit Sepp Zehnder')+'&body='+encodeURIComponent(contactText);
const shareText='Hier kannst du deine Website gratis prüfen. Deine Webadresse genügt. Du erhältst einen SEO-Report mit Textvorschlag, 30-Tage-Plan und Offerte.';
$('forward').href='https://wa.me/?text='+encodeURIComponent(shareText+'\n\n'+url);
$('mailShare').href='mailto:?subject='+encodeURIComponent('Dein persönlicher Website-Check')+'&body='+encodeURIComponent(shareText+'\n\n'+url);
if(navigator.share){
 $('share').hidden=false;
 $('share').onclick=async()=>{
  try{await navigator.share({title:'Dein persönlicher SEO-Report',text:shareText,url})}
  catch(e){if(e.name!=='AbortError')await copyText(url)}
 };
}
function switchMode(manual){
 document.body.classList.toggle('quizMode',manual);
 $('ask').href='#kontakt';
 $('addressPanel').hidden=manual;$('backSeo').hidden=!manual;$('quiz').hidden=!manual;
 $('result').hidden=true;
 document.body.classList.remove('finished');
 $('mainTitle').textContent=manual?'Vom Angebot zur Anfrage':'SEO-Check für ';
 if(!manual)entry($('mainTitle'),'em','deine Website.');
 document.querySelector('.deck').textContent=manual?'Fünf Fragen aus Kundensicht':'Für Unternehmerinnen im Thurgau';
 if(manual){erase();mine=empty();guest=null;step=0;second=false;editing=false;lastClick=-Infinity;$('sector').value='all';question()}
 else {erase();$('webaddress').focus({preventScroll:true});window.scrollTo(0,0)}
}
if(!$('manualStart')){question(false);return}
$('manualStart').onclick=()=>switchMode(true);
$('peerStart').onclick=()=>{$('teilen').close();$('autoReport').hidden=true;$('home').hidden=false;document.body.classList.remove('hasReport');switchMode(true)};
$('backSeo').onclick=()=>switchMode(false);
})();
