'use strict';
(()=>{
const $=id=>document.getElementById(id);
const url='https://www.salisepp.ch/kmu-website-check/';
const prompts=[
 ['Angebot & Ort','Erkennt man sofort, was du anbietest und wo?', 'Öffne deine Startseite. Was siehst du in fünf Sekunden, ohne zu scrollen?',
  'Sag im ersten Satz, was du wo anbietest.', 'Ersetze eine allgemeine Begrüssung durch deine wichtigste Leistung und den Ort. Verwende die Wörter deiner Kundinnen.',
  'Zeig einer Person den ersten Bildschirm für fünf Sekunden. Kann sie danach Leistung und Ort nennen?'],
 ['Kundenfrage','Findet eine Kundin die Antwort auf ihre wichtigste Frage?', 'Denk an die letzte Frage vor einem Auftrag. Steht die Antwort beim Angebot, noch bevor man dich kontaktieren muss?',
  'Beantworte die Frage vor dem Anruf.', 'Nimm eine Frage aus einem echten Kundengespräch als Überschrift. Gib gleich darunter eine kurze Antwort und sag, was als Nächstes hilft.',
  'Lass jemanden eine häufige Frage auf deiner Seite nachschlagen. Achte darauf, unter welcher Überschrift die Person sucht.'],
 ['Vertrauen','Zeigst du, wie du einen ähnlichen Auftrag gelöst hast?', 'Suche auf deiner Angebotsseite nach einem echten Beispiel. Sieht man den Wunsch der Kundin und deine Lösung?',
  'Zeig einen Auftrag aus deiner Praxis.', 'Beschreibe kurz, was jemand brauchte und wie du geholfen hast. Nutze nur freigegebene Beispiele. Die Formulierung unten ist eine Vorlage.',
  'Zeig deiner Kollegin das Beispiel. Kann sie ohne deine Erklärung sagen, welches Problem du gelöst hast?'],
 ['Anfrage','Kommt eine Kundin mit einem Tippen zur richtigen Person?', 'Tippe beim Angebot auf die wichtigste Schaltfläche. Erreichst du direkt den Anruf, die Buchung oder das passende Formular?',
  'Mach aus «Kontakt» eine konkrete Einladung.', 'Sag direkt auf der Schaltfläche, was die Kundin tun kann. Verlinke sie mit der passenden Nummer, dem Formular oder der Buchung.',
  'Probiere die Schaltfläche auf einem zweiten Handy aus. Ist der nächste Schritt sofort sichtbar und erreichbar?'],
 ['Rückmeldung','Weiss die Kundin, wie es nach ihrer Anfrage weitergeht?', 'Schau direkt beim Kontakt nach. Steht dort, wer sich wie meldet und was als Nächstes passiert?',
  'Sag, was nach der Anfrage passiert.', 'Schreib beim Kontakt, wie du antwortest. Nenne nur eine Frist, die du einhalten kannst. Prüfe mit einer markierten Testanfrage, ob sie bei dir ankommt.',
  'Prüfe mit einer internen Testanfrage den Eingang und die Bestätigung. Weiss eine Kundin danach, wann und wie sie von dir hört?']
];
// Texte für fiktive Branchenbeispiele, keine Referenzen oder Zusagen von Dritten.
const content={
 all:[
 'Gartenpflege in Frauenfeld',
 'Muss ich für die Offerte zu Hause sein? Für eine erste Einschätzung reichen uns Fotos und die ungefähre Fläche.',
 'Ein Garten sollte weniger Arbeit machen. Wir ersetzten den steilen Rasen durch ein pflegeleichtes Staudenbeet.',
 'Besichtigung meines Gartens anfragen',
 'Wir rufen Sie an und vereinbaren gemeinsam einen Termin vor Ort.'
 ],
 immo:[
 'Haus oder Wohnung in Frauenfeld verkaufen',
 'Kann ich mein Haus verkaufen, wenn ich noch keine neue Wohnung habe? Wir besprechen zuerst, wie viel Spielraum Sie beim Auszug brauchen.',
 'Ein Eigentümer suchte noch eine Gartenwohnung. Wir fanden Käufer, die beim Einzugstermin flexibel waren.',
 'Meinen Hausverkauf besprechen',
 'Ich rufe Sie an. Wir besprechen Ihren Zeitplan und klären, welche Unterlagen für die Bewertung hilfreich sind.'
 ],
 bau:[
 'Malerarbeiten für Wohnungen in Kreuzlingen und Umgebung',
 'Muss ich das Zimmer vorher leeren? Kleine Gegenstände räumen Sie weg. Welche Möbel wir abdecken können, besprechen wir vor Ort.',
 'Die Wohnung sollte während der Arbeiten bewohnbar bleiben. Wir strichen ein Zimmer nach dem anderen.',
 'Offerte für Malerarbeiten anfragen',
 'Wir sehen uns Ihre Fotos an und rufen Sie an, falls wir für die Offerte noch Masse brauchen.'
 ],
 beratung:[
 'Buchhaltung für kleine Unternehmen im Thurgau',
 'Kann ich die Treuhand mitten im Jahr wechseln? Wir klären zuerst, welche Abschlüsse vorliegen und wie die Übergabe ablaufen kann.',
 'Eine Ladeninhaberin hatte Belege in drei verschiedenen Ablagen. Wir richteten mit ihr einen einzigen Eingang für alle Belege ein.',
 'Erstgespräch zur Buchhaltung vereinbaren',
 'Ich schicke Ihnen zwei Terminvorschläge und eine kurze Liste der Unterlagen für unser erstes Gespräch.'
 ],
 handel:[
 'Geschenkkörbe mit Thurgauer Spezialitäten zum Abholen in Aadorf',
 'Kann ich zehn Geschenkkörbe bis Freitag abholen? Nennen Sie uns Stückzahl und Budget. Wir prüfen, was bis dahin frisch bereitsteht.',
 'Für einen Firmenanlass waren zwölf Geschenke ohne Alkohol gefragt. Wir packten Most, Käse und Birnenbalsamico in jeden Korb.',
 'Geschenkkörbe für meinen Abholtag anfragen',
 'Wir bestätigen Ihnen Inhalt, Preis und Abholzeit per E-Mail. Erst mit Ihrer Zusage packen wir die Körbe.'
 ],
 gastro:[
 'Firmenapéro für kleine Teams in Weinfelden',
 'Was machen wir, wenn es regnet? Für Ihren Apéro reservieren wir neben der Terrasse auch einen Raum im Haus.',
 'Eine Gruppe wollte draussen anstossen. Als es regnete, war der Tisch im Wintergarten schon gedeckt.',
 'Datum für meinen Apéro anfragen',
 'Wir prüfen Ihr Wunschdatum und senden Ihnen per E-Mail eine Auswahl mit Preisen pro Person.'
 ],
 salon:[
 'Lockenschnitt und Farbberatung in Romanshorn',
 'Wie komme ich zum ersten Lockenschnitt? Tragen Sie Ihre Haare offen und trocken, damit ich den natürlichen Fall sehen kann.',
 'Eine Kundin wollte morgens weniger Zeit fürs Styling brauchen. Wir passten den Schnitt an ihre natürlichen Locken an.',
 'Termin für eine Farbberatung anfragen',
 'Ich bestätige Ihren Termin per SMS und teile Ihnen mit, wie lange Sie für die Beratung einplanen können.'
 ],
 service:[
 'Veloreparaturen und E-Bike-Service in Arbon',
 'Kann ich mein Velo vor der Arbeit bringen? Wir vereinbaren bei der Anmeldung eine passende Abgabezeit.',
 'Ein Pendler brauchte sein Velo am Abend wieder. Wir klärten vorab, welche Bremsbeläge passen, und legten sie für den Termin bereit.',
 'Mein Velo zum Service anmelden',
 'Wir bestätigen den Abgabetermin. Vor zusätzlichen Reparaturen rufen wir Sie an und besprechen die Kosten.'
 ],
 kurse:[
 'Töpferkurse für Einsteigerinnen in Frauenfeld',
 'Brauche ich Vorkenntnisse? Im ersten Kurs formen wir gemeinsam eine kleine Schale. Das Material liegt für Sie bereit.',
 'Ein Team wollte zusammen etwas gestalten. In zwei Stunden formte jede Person ihre eigene Tasse.',
 'Freie Plätze im Töpferkurs anfragen',
 'Sie erhalten per E-Mail den Kurstermin, den Preis und eine Wegbeschreibung zum Atelier.'
 ]
};
const topicLabels=['Erste Zeile','Frage & Antwort','Kundenbeispiel','Schaltfläche','Nächster Schritt'];
const answers={yes:'Ja',no:'Nein',check:'Unsicher'};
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
  'Erkennst du sofort, was es hier gibt und wo?',
  'Findest du die Antwort auf deine wichtigste Frage?',
  'Siehst du, wie ein ähnlicher Auftrag gelöst wurde?',
  'Erreichst du mit einem Tippen den passenden Kontakt?',
  'Weisst du, was nach deiner Anfrage passiert?'
 ][step]:title);
 text('desc',second?[
  'Schau dir die Website deiner Kollegin fünf Sekunden an. Was bietet sie an und in welcher Region?',
  'Überlege, was du vor dem ersten Anruf wissen möchtest. Kannst du die Antwort auf der Website finden?',
  'Suche ein Beispiel, das dir zeigt, wie der Betrieb einer Kundin geholfen hat.',
  'Tippe auf die wichtigste Schaltfläche beim Angebot. Kommst du ans Ziel? Du brauchst nichts abzuschicken.',
  'Lies den Text beim Kontakt. Sagt er dir, wie du eine Rückmeldung bekommst?'
 ][step]:help);
 $('hint').hidden=second;
 const hint=example(step);
 text('sample','«'+(step===1?hint.split('?')[0]+'?':hint)+'»');
 bars.forEach((b,i)=>b.className=i===step?'now':i<step?'passed':'');
 keys.forEach(k=>k.setAttribute('aria-pressed',String(k.dataset.answer===a[step])));
 $('back').hidden=step===0;
 $('cancel').hidden=!second;
 $('undo').hidden=!editing;
 if(focus)focusStep($('question'));
}
function action(i,value){
 return value==='yes'?'Das ist aus deiner Sicht klar.':prompts[i][value==='check'?5:4];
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
 const tally=pair?(diff.length===0?'Ihr seid euch einig':diff.length===1?'1 Unterschied bei 5 Fragen':diff.length+' Unterschiede bei 5 Fragen'):count+' von 5 mit Ja beantwortet';
 text('tally',tally);
 text('resTitle',open.length?(issue(first)==='check'?'Zuerst prüfen · '+prompts[first][0]:prompts[first][3]):pair?'Fünfmal ein doppeltes Ja.':'Fünfmal Ja. Und deine Kundin?');
 const extra=pair&&open.length&&mismatch(first)?'Bei «'+prompts[first][0]+'» sagst du «'+answers[mine[first]]+'», deine Kollegin «'+answers[guest[first]]+'». ':'';
 text('lead',extra+(open.length?action(first,issue(first)):pair?'Probiert jetzt eine als Test markierte Anfrage. Prüft den Eingang im Betrieb und die Rückmeldung an die Absenderin.':'Zeig einer Kollegin deine Website. Kann sie ohne einen Tipp von dir das Angebot finden und die passende Anfrage starten?'));
 const branch=$('sector').selectedOptions[0].textContent;
 text('type',(section()==='all'?'Beispiel':branch)+' · '+topicLabels[focus]);
 text('sampleResult',example(focus));
 const lines=['Dein Website-Check · '+branch,'Beispieltexte vor der Verwendung an deinen Betrieb anpassen.',tally,$('resTitle').textContent,$('lead').textContent,$('type').textContent+'\n'+example(focus)];
 $('todos').textContent='';
 text('moreLabel',pair?'Vergleich und fünf Textideen':'Alle fünf Textideen und Tipps');
 $('more').open=pair;
 prompts.forEach((p,i)=>{
  const div=entry($('todos'),'div','');
  const label=(i+1)+'. '+p[0];
  const summary=pair?'Du: '+answers[mine[i]]+' · Kollegin: '+answers[guest[i]]:answers[mine[i]];
  entry(div,'b',label);entry(div,'span',summary);
  const instruction=pair&&issue(i)==='yes'?'Das ist für euch beide klar.':action(i,issue(i));
  entry(div,'p',instruction);
  const idea=entry(div,'p','«'+example(i)+'»');
  idea.className='copyIdea';
  const btn=entry(div,'button','Text kopieren');
  btn.className='link';btn.setAttribute('aria-label',topicLabels[i]+' kopieren');
  btn.onclick=()=>copyText(example(i));
  lines.push([label,summary,instruction,example(i)].join('\n'));
 });
 entry($('todos'),'p','Die Texte sind Beispiele. Passe Orte, Abläufe und Leistungen an deinen Betrieb an. Nutze nur echte, freigegebene Kundengeschichten.');
 plan=[...lines,'Website-Check · Sepp Zehnder · sepp@salisepp.ch\n'+url].join('\n\n');
 resetContact();
 const by=entry($('callout'),'div','');
 const photo=entry(by,'img','');photo.src='/assets/sepp-rotes-hemd.jpg';photo.width=47;photo.height=47;photo.alt='';
 entry(by,'h3','Soll ich kurz auf deine Website schauen?');
 $('ask').href='#callout';
 $('callout').appendChild($('channels'));
 $('duo').hidden=pair;
 $('edit').hidden=pair;
 text('again',pair?'Vergleich löschen & neu starten':'Neu starten');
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
const send='Hoi Sepp, ich komme vom Website-Check. Wo würdest du als Kunde zögern? Ich wünsche mir mehr Anfragen für …\n\nMeine Website: ';
const sendmail='Hoi Sepp\n\nWas würdest du auf meiner Website als Erstes ändern?\n\nMeine Website: \nMehr Anfragen wünsche ich mir für: ';
$('whatsapp').href='https://wa.me/41762552256?text='+encodeURIComponent(send);
$('email').href='mailto:sepp@salisepp.ch?subject='+encodeURIComponent('Ein zweiter Blick auf meine Website')+'&body='+encodeURIComponent(sendmail);
const shareText='Was erfahren neue Kundinnen auf deiner Website? Gib deine Webadresse ein und hol dir deinen kostenlosen SEO-Report mit konkreten Tipps und einer unverbindlichen Offerte. Ohne Anmeldung.';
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
 $('mainTitle').textContent=manual?'Würdest du bei dir anfragen?':'Wie wirkt deine ';
 if(!manual)entry($('mainTitle'),'em','Website?');
 document.querySelector('.deck').textContent=manual?'Fünf Fragen aus Kundensicht':'Für Unternehmerinnen im Thurgau';
 if(manual){erase();mine=empty();guest=null;step=0;second=false;editing=false;lastClick=-Infinity;$('sector').value='all';question()}
 else {erase();$('webaddress').focus({preventScroll:true});window.scrollTo(0,0)}
}
if(!$('manualStart')){question(false);return}
$('manualStart').onclick=()=>switchMode(true);
$('peerStart').onclick=()=>{$('teilen').close();$('autoReport').hidden=true;$('home').hidden=false;document.body.classList.remove('hasReport');switchMode(true)};
$('backSeo').onclick=()=>switchMode(false);
})();
