'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const url='https://www.salisepp.ch/kmu-website-check/';
 const q=[
  ['Angebot und Ort','Weiss ich nach fünf Sekunden, was ich hier bekomme und wo?','Lies nur den ersten Bildschirm. Sind die konkrete Leistung und das bediente Gebiet erkennbar?','Nenne Leistung und Ort in der ersten Überschrift.','Zeige den ersten Bildschirm fünf Sekunden einer Person, die deinen Betrieb kaum kennt. Kann sie beides nennen?'],
  ['Kundenfrage','Finde ich die Antwort, die ich vor einer Anfrage brauche?','Denk an die letzte echte Frage am Telefon. Findet man die Antwort vor dem Kontaktformular?','Schreibe die häufigste Frage als Überschrift auf die Angebotsseite. Beantworte sie in zwei Sätzen.','Lass eine Person die Antwort suchen, ohne ihr den Weg zu zeigen.'],
  ['Erfahrung','Sehe ich, wie ihr eine ähnliche Aufgabe gelöst habt?','Suche einen konkreten Auftrag mit Ausgangslage und Lösung. Ein allgemeines Versprechen reicht hier kaum.','Erzähle einen echten Fall aus deinem Betrieb in drei Sätzen. Verwende nur freigegebene Inhalte.','Prüfe, ob das Beispiel die Frage des Kunden und die konkrete Lösung zeigt.'],
  ['Kontaktweg','Komme ich mit einem Tippen zum passenden Kontakt?','Tippe auf dem Handy auf die wichtigste Schaltfläche. Landest du direkt beim richtigen Formular, der passenden Nummer oder der Buchung?','Benenne den nächsten Schritt konkret und verlinke ihn direkt. Prüfe, dass nichts die Eingabefelder verdeckt.','Teste den Weg auf einem zweiten Handy. Sind das erste Feld und die richtige Ansprechperson sofort zu finden?'],
  ['Eingang','Weiss ich, ob die Anfrage im Betrieb ankommt?','Denke an die letzte Testanfrage. Kam sie im richtigen Postfach an und war klar, wer antwortet?','Schicke im eigenen Betrieb eine als Test markierte Anfrage. Prüfe Bestätigung, Posteingang und Zuständigkeit.','Prüfe den letzten Eingang mit der zuständigen Person. Vermerkt ihr, wie der Kunde euch gefunden hat?']
 ];
 const samples=[
  ['Vorlage für die erste Zeile','«[Leistung] für [Zielgruppe] in [Ort und Region]»'],
  ['Mögliche Kundenfrage','«Was muss ich für ein erstes Gespräch bereithalten?»'],
  ['Gerüst für einen echten Fall','«Gewünscht war … Die Schwierigkeit lag bei … So haben wir sie gelöst …»'],
  ['Vorschlag für eine Schaltfläche','«Rückruf zu meinem Anliegen anfragen»'],
  ['Text für die interne Probe','«TEST · Bitte kurz bestätigen, wem diese Nachricht zugestellt wurde. Keine Bestellung.»']
 ];
 const sectors=[
  [],
  ['«Fenster ersetzen in Frauenfeld und Umgebung»','«Können wir während des Fenstertauschs im Haus bleiben?»','Zeige an einem realen Auftrag, wie ihr Zimmer für Zimmer vorgegangen seid.','«Termin fürs Ausmessen anfragen»'],
  ['«Buchhaltung für kleine Betriebe im Thurgau»','«Kann ich während des Jahres die Treuhand wechseln?»','Erkläre an einem anonymisierten Beispiel den Ablauf der Übergabe und den ersten gemeinsamen Abschluss.','«Erstgespräch zur Buchhaltung vereinbaren»'],
  ['«Geschenkkörbe aus dem Thurgau zum Abholen in Aadorf»','«Kann ich zehn Geschenke bis Freitag abholen?»','Zeige eine echte Zusammenstellung mit Stückzahl, Vorlaufzeit und Abholung.','«Geschenke für meinen Abholtag anfragen»'],
  ['«Firmenapéro für kleine Teams in Weinfelden»','«Was passiert bei schlechtem Wetter?»','Beschreibe an einem Anlass, wie das Team kurzfristig von der Terrasse nach drinnen gewechselt hat.','«Freies Datum für meinen Apéro prüfen»']
 ];
 const captions=['Formulierungsbeispiel','Mögliche Kundenfrage','Idee für ein Beispiel aus deinem Betrieb','Vorschlag für eine Schaltfläche'];
 const choices=[...document.querySelectorAll('[data-answer]')];
 const dots=[...document.querySelectorAll('.steps i')];
 const a=Array(5).fill(null);
 let step=0,plan='',timer;
 const place=(el)=>{el.focus({preventScroll:true});const rect=$('start').getBoundingClientRect();if(rect.top<0||rect.top>innerHeight*.32||innerWidth<731)$('start').scrollIntoView({block:'start'})};
 function show(focus=true){
   $('quiz').hidden=false;$('result').hidden=true;
   const [label,title,detail]=q[step];
   $('step').textContent=(step+1)+' von 5  ·  '+label;
   $('question').textContent=title;
   $('desc').textContent=detail;
   dots.forEach((d,i)=>d.className=i===step?'now':i<step?'passed':'');
   choices.forEach(c=>c.setAttribute('aria-pressed',String(c.dataset.answer===a[step])));
   $('back').disabled=step===0;
   $('back').style.visibility=step?'visible':'hidden';
   $('next').disabled=!a[step];$('next').textContent=step===4?'Auswertung →':'Weiter →';
   if(focus)place($('question'));
 }
 function result(){
   const order=[4,3,0,1,2];
   const todo=order.filter(i=>a[i]==='no').concat(order.filter(i=>a[i]==='check'));
   const first=todo[0], count=a.filter(i=>i==='yes').length;
   const action=i=>q[i][a[i]==='check'?4:3];
   const titles=['Dein Angebot auf den Punkt bringen','Die Frage vor dem Anruf beantworten','Einen echten Fall zeigen','Den Kontaktweg verkürzen','Den Eingang der Anfragen sichern'];
   const sector=Number($('sector').value);
   $('tally').textContent=count+' von 5 mit Ja beantwortet';
   $('resTitle').textContent=todo.length?(a[first]==='check'?'Zuerst prüfen · '+q[first][0]:titles[first]):'Alle fünf Punkte sind klar.';
   $('lead').textContent=todo.length?action(first):'Teste jetzt mit einer zweiten Person. Bitte sie, in einer Minute ein Angebot zu finden und den passenden Kontakt zu zeigen. Was hat sie gesucht und nicht sofort gefunden?';
   const index=first==null?1:first;
   $('type').textContent=sector&&index<4?captions[index]:samples[index][0];
   $('sample').textContent=sectors[sector][index]||samples[index][1];
   const lines=[$('tally').textContent,$('resTitle').textContent,$('lead').textContent,$('type').textContent+'\n'+$('sample').textContent];
   if($('todos').replaceChildren)$('todos').replaceChildren();else $('todos').textContent='';
   todo.slice(1).forEach(i=>{
     const block=document.createElement('div'),b=document.createElement('b'),p=document.createElement('p');
     b.textContent=(a[i]==='check'?'Prüfen · ':'Danach · ')+q[i][0];p.textContent=action(i);
     block.append(b,p);$('todos').append(block);lines.push(b.textContent+'\n'+p.textContent);
   });
   plan=[...lines,'Website-Check für KMU · Sepp Zehnder\n'+url].join('\n\n');
   $('quiz').hidden=true;$('result').hidden=false;
   place($('resTitle'));
 }
 async function copyText(s){
   try{await navigator.clipboard.writeText(s);clearTimeout(timer);$('message').textContent='Kopiert';timer=setTimeout(()=>$('message').textContent='',2400)}
   catch(err){ $('buffer').value=s;$('manual').showModal();$('buffer').select() }
 }
 choices.forEach(c=>c.addEventListener('click',()=>{a[step]=c.dataset.answer;show(false)}));
 $('back').onclick=()=>{if(step){step--;show()}};
 $('next').onclick=()=>{if(!a[step])return;if(step===4)result();else{step++;show()}};
 $('edit').onclick=()=>{step=0;show()};
 $('again').onclick=()=>{a.fill(null);step=0;plan='';if($('todos').replaceChildren)$('todos').replaceChildren();else $('todos').textContent='';show()};
 $('copy').onclick=()=>copyText(plan);
 $('url').onclick=()=>copyText(url);
 $('print').onclick=()=>window.print();
 if(navigator.share){$('share').hidden=false;$('share').onclick=async()=>{
    try{await navigator.share({title:'Website-Check für KMU',text:'Fünf Fragen zur eigenen Website. Die Auswertung funktioniert ohne Anmeldung.',url})}
    catch(e){if(e.name!=='AbortError')await copyText(url)}
 }};
 show(false);
})();
