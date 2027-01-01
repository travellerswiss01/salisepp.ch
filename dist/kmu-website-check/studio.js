'use strict';
(()=>{
const $=id=>document.getElementById(id);
const set=(id,v)=>$(id).textContent=v;
const short=(v,n)=>v.length<=n?v:v.slice(0,n-1).replace(/[\ud800-\udbff]$/,'').trimEnd()+'…';
const tidy=s=>s.replace(/[\s.‒–—|•·,-]+$/g,'').trim();
const generic=s=>!s||/^(?:home(?:page)?|start(?:seite)?|willkommen|herzlich willkommen|untitled(?: document)?|accueil|welcome|startpage|neue seite|index|website|default)(?:\s*[.!-]*)$/i.test(s);
const normal=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g,'');
const hostOf=s=>new URL(s).hostname.replace(/^www\./,'');
const quote=s=>'«'+short(s,110)+'»';
function analyse(data){
 const h=data.home,o=data.other,host=hostOf(h.url);
 const company=h.business&&h.business.length<=72&&!generic(h.business)?h.business:host;
 const date=new Intl.DateTimeFormat('de-CH',{timeZone:'Europe/Zurich',day:'numeric',month:'long',year:'numeric'}).format(new Date(data.checkedAt));
 const checks=[],priorities=[],good=[];
 const add=(name,value,state='info')=>checks.push({name,value,state});
 const note=(kind,title,proof,action)=>priorities.push({kind,title,proof,action});
 const title=h.title||'', desc=h.description||'', heading=h.h1s[0]||'';
 const label=host.split('.')[0];
 const names=[company,host,label].map(normal).filter(v=>v.length>2);
 const isName=s=>names.includes(normal(s));
 const basic=generic(title)||title.split(/\s+[–—|\-·]\s+|\s*\|\s*/).every(part=>generic(part)||isName(part));
 const tag=title?quote(title):'Kein Seitentitel gefunden.';
 const canAlien=h.canonical&&hostOf(h.canonical)!==host;
 const contact=[h.phone&&'Telefonlink',h.email&&'E-Mail-Link',h.contact&&'Kontaktverweis'].filter(Boolean).join(', ');
 const place=h.locality||'';
 const actions=fromSector(h,o);
 if(actions.service==='Immobilienberatung'&&/verkauf|verkaufen/i.test([title,desc,...h.h1s,...h.serviceHints,o?.title].join(' ')))actions.service='Immobilien verkaufen';
 const strong=heading.length>4&&!generic(heading)&&!isName(heading)&&!/^(herzlich )?willkommen\b/i.test(heading);
 const titleParts=title.split(/\s+[–—|\-·]\s+|\s*\|\s*/);
 const subject=[strong&&heading,...titleParts,actions.service,h.serviceHints.find(s=>s.length>6&&s.length<62&&!/cookie|newsletter|datenschutz|einstellungen|öffnungszeiten|kontakt|willkommen|nachrichten|news|über uns|unsere (leistungen|angebote)/i.test(s))].find(s=>s&&s.length>=5&&s.length<72&&!generic(s)&&!/^((herzlich )?willkommen|unsere |wir sind|mehr erfahren)/i.test(s)&&!isName(s)&&!/[!?]\s*$/.test(s));
 const core=subject?tidy(subject):actions.service||'[dein Angebot]';
 const location=place&&!core.toLowerCase().includes(place.toLowerCase())&&!/\b(in|im|für die region|aus|rund um|am|vom)\s+\S+/i.test(core)?' in '+place:'';
 const candidate=actions.service||core;
 const query=candidate.includes('[')||candidate.length>60||candidate.includes('…')?'':candidate+(place&&!candidate.toLowerCase().includes(place.toLowerCase())&&!/\b(im|in|aus|am|vom)\s+\S+/i.test(candidate)?' '+place:'');
 const brand=normal(company).length>=4&&normal(core).includes(normal(company))?'':' | '+company;
 const newTitle=core+location+brand;
 const copy=actions.question||'Welche Lösung passt zu Ihrem Vorhaben?';
 const newDesc=(actions.service?'':core+location+' · ')+copy+' '+(actions.follow||'Schildern Sie uns kurz, was Sie brauchen. Wir besprechen mit Ihnen den nächsten Schritt.');
 const after={title:newTitle,description:newDesc,cta:actions.cta||'Mein Anliegen besprechen'};
 const before={title:title||'Kein Seitentitel im HTML',description:desc||'Keine Meta-Beschreibung im HTML'};
 if(before.title.toLowerCase()===after.title.toLowerCase()&&!basic&&brand&&title.length<80)after.title=company+' – '+core+location;
 if(strong)good.push('Die Startseite begrüsst deine Kundschaft mit '+quote(tidy(heading))+'.');
 else if(!basic)good.push('Der Seitentitel lautet '+tag+'.');
 if(h.phone&&h.email)good.push('Wer dich erreichen möchte, kann direkt anrufen oder eine E-Mail schreiben.');
 else if(h.phone)good.push('Auf dem Handy ist deine Telefonnummer direkt anwählbar.');
 else if(h.email)good.push('Deine E-Mail-Adresse ist direkt verlinkt.');
 else if(h.contact)good.push('Ein Link weist den Weg zum Kontakt.');
 if(place)good.push('Der Ort «'+short(place,50)+'» ist in den strukturierten Daten hinterlegt.');
 if(!good.length&&strong)good.push('Die Hauptüberschrift nennt '+quote(heading)+'.');
 if(!good.length&&h.lang)good.push('Die Sprache der Seite ist mit «'+h.lang+'» gekennzeichnet.');
 add('Indexierung',h.noindex?'Hinweis «noindex» gefunden':'Kein «noindex» erkannt',h.noindex?'review':'info');
 add('Seitentitel',title?short(title,105):'Nicht gefunden',basic?'review':'ok');
 add('Kurzbeschreibung',desc?short(desc,130):'Keine Meta-Beschreibung',!desc?'review':'ok');
 add('Hauptüberschrift',heading?(h.h1s.length>1?(h.h1s.length===4?'4+':h.h1s.length)+' H1 · ':'')+short(heading,98):'Kein H1-Text erkannt',strong?'ok':'review');
 add('Kontaktweg',contact|| (h.form?'Formular vorhanden, Zweck offen':'Kein direkter Kontakt erkannt'),contact?'ok':'review');
 add('Mobile Darstellung',h.viewport?'Viewport-Angabe vorhanden':'Viewport-Angabe fehlt',h.viewport?'ok':'review');
 add('Bilder',h.images?h.images+' Bilder · '+h.missingAlt+' ohne Alt-Attribut · '+h.emptyAlt+' mit leerem Alt-Text':'Keine img-Elemente',h.missingAlt||(h.images>=4&&h.images===h.emptyAlt)?'review':'info');
 add('Verlinkung',h.internalLinks+' interne Verweise bei '+h.links+' erkannten Links',h.internalLinks?'info':'review');
 add('Hauptadresse',h.canonical?short(h.canonical.split('?')[0],98):'Keine Canonical-Angabe',canAlien?'review':'info');
 add('Sprache',h.lang||'Keine Sprachangabe',h.lang?'ok':'review');
 add('Unternehmensdaten',h.localBusiness?'Lokaler Betriebstyp erkannt':h.schema?'Strukturierte Daten erkannt':'Keine gängigen strukturierten Daten erkannt');
 add('Ortsangabe',place?'In den Firmendaten: '+place:'Kein Ort aus Firmendaten ausgelesen');
 add('Beim Teilen',[h.ogTitle&&'Titel',h.ogDescription&&'Text',h.ogImage&&'Bild'].filter(Boolean).join(' · ')||'Keine Vorschauangaben erkannt',h.ogTitle&&h.ogImage?'ok':'review');
 if(o){
  add('Zweite Seite',short(o.title||o.url,105),!o.title||o.title===title||o.noindex?'review':'info');
  add('Kontakt dort',[o.phone&&'Telefonlink',o.email&&'E-Mail-Link',o.contact&&'Kontaktverweis'].filter(Boolean).join(', ')||'Kein direkter Kontakt erkannt');
 }
 if(h.noindex)note('access','Soll deine Startseite in der Suche erscheinen?','Im Seitenkopf oder in der Serverantwort steht «noindex».','Kläre zuerst, ob das Absicht ist. Bei einer öffentlichen Startseite kannst du die Einstellung mit deinem Webteam prüfen und danach die URL in der Search Console kontrollieren.');
 if(canAlien)note('access','Die bevorzugte Adresse zeigt auf eine andere Domain.','Die Canonical-Angabe nennt '+hostOf(h.canonical)+'.','Prüfe, welche Adresse tatsächlich in der Suche erscheinen soll. Eine andere Domain kann bei einem Umzug beabsichtigt sein.');
 if(basic)note('intro','Zeig im Titel, was du anbietest.',tag,'Nenne die wichtigste Leistung und, wenn relevant, den Ort. Ergänze danach deinen Firmennamen. Den Entwurf findest du in der Vorschau.');
 if(!contact)note('contact','Verkürze den Weg zum ersten Gespräch.',h.form?'Ein Formular ist vorhanden. Ob es zu dir führt, ist aus dem HTML offen.':'Ich finde keinen direkten Link zu Telefon, E-Mail oder Kontakt.','Prüfe zuerst die sichtbare Seite auf dem Handy. Falls der direkte Weg fehlt, verlinke «'+after.cta+'» mit der passenden Anfrage.');
 if(!desc)note('intro','Gib der Startseite eine kurze Beschreibung.','Auf '+host+' fehlt eine auslesbare Meta-Beschreibung.','Beantworte die wichtigste Frage vor dem ersten Kontakt in zwei Sätzen. Google kann diesen Text für den Suchtreffer verwenden.');
 if(!strong)note('intro','Setze dein Angebot in die Hauptüberschrift.',heading?'Die erste Hauptüberschrift lautet '+quote(heading)+'.':'Im HTML finde ich keine ausgefüllte H1-Überschrift.','Prüfe den sichtbaren Einstieg. Was bietest du an, für wen und in welcher Region? Verwende dafür die Worte deiner Kundschaft.');
 if(o&&(!o.title||o.title===title||o.noindex))note(o.noindex?'access':'second','Prüfe die verlinkte Unterseite.',new URL(o.url).pathname+(o.noindex?' weist «noindex» aus.':o.title?' hat denselben Titel wie die Startseite.':' enthält keinen auslesbaren Titel.'),o.noindex?'Kläre, ob die Unterseite öffentlich auffindbar sein soll.':'Gib der Seite einen eigenen Titel, der die konkrete Leistung nennt. Verlinke sie mit einer passenden Frage auf der Startseite.');
 if(!h.viewport)note('mobile','Teste die Seite auf einem kleinen Handy.','Im HTML fehlt die Viewport-Angabe.','Öffne die Seite ohne Zoom. Sind Schrift, Navigation und die wichtigste Schaltfläche gut bedienbar? Den Darstellungsfehler kann nur ein Gerätetest bestätigen.');
 if(h.images>=4&&h.images===h.emptyAlt)note('image','Welche Bilder erklären dein Angebot?','Alle '+h.images+' erkannten Bilder haben einen leeren Alt-Text.','Prüfe ein wichtiges Produkt- oder Projektbild. Wenn es etwas zeigt, das im Text fehlt, beschreibe genau diesen Unterschied. Reine Dekoration darf leer bleiben.');
 if(h.missingAlt)note('image','Prüfe die Bildbeschreibungen.',h.missingAlt+' von '+h.images+' Bildern ohne Alt-Attribut.','Ergänze bei inhaltlich wichtigen Bildern eine kurze Beschreibung. Für rein dekorative Bilder ist ein bewusst leerer Alt-Text passend.');
 if(!h.ogTitle||!h.ogImage)note('social','Mach geteilte Links verständlicher.',!h.ogTitle&&!h.ogImage?'Für die Linkvorschau fehlen ein eigener Titel und ein Bild.':!h.ogImage?'Für die Linkvorschau fehlt ein Bild.':'Für die Linkvorschau fehlt ein eigener Titel.','Wähle ein freigegebenes Foto aus dem Betrieb. Prüfe gemeinsam mit einer Kollegin, wie Titel, Bild und Einstieg beim Teilen erscheinen.');
 if(title.length>80&&!basic)note('intro','Stell das Wichtigste im Titel nach vorne.',tag,'Der Titel ist ausführlich. Prüfe eine kürzere Fassung mit Angebot und Ort am Anfang. Die Darstellung hängt von Gerät und Suchanfrage ab.');
 if(!h.internalLinks)note('second','Gibt es einen nächsten Schritt zum Angebot?','Keine internen Seitenlinks im HTML erkannt.','Wenn du separate Angebotsseiten hast, verlinke eine davon direkt im Einstieg. Bei einer Einzelseite prüfe den Sprung zum Kontakt.');
 if(!place&&!priorities.length)note('local','Ist deine Region für neue Kundinnen klar?','Im ausgelesenen Unternehmensdatensatz steht kein Ort. Im sichtbaren Text kann er trotzdem vorkommen.','Falls du regional arbeitest, prüfe, ob das Einsatzgebiet beim Angebot steht und mit deiner Kontaktseite übereinstimmt.');
 if(priorities.length<2)note('trial','Teste eine echte Anfrage auf dem Handy.',contact?'Gefunden habe ich '+contact+'. Ob eine Anfrage ankommt, ist offen.':'Die Zustellung wurde nicht geprüft.','Bitte eine Kollegin, eine als Test markierte Anfrage zu starten. Wie schnell findet sie den Kontakt? Prüfe zusammen mit ihr den Eingang.');
 const top=priorities.slice(0,3);
 const offer=proposal(host,top[0],after);
 const plan=[
  {title:'Tag 1 · Ausgangslage festhalten',action:'Sichere die heutige Ansicht von '+host+' auf dem Handy. Notiere passende Anfragen und, falls verfügbar, die Google-Klicks der letzten 28 Tage.'},
  {title:'Tag 2–7 · Eine Änderung testen',action:top[0].action},
  {title:'Tag 30 · Bilanz ziehen',action:'Vergleiche gleich lange Zeiträume vor und nach der Änderung. Zähle echte Anfragen und daraus entstandene Gespräche getrennt. Bei kleinen Zahlen länger beobachten.'}
 ];
 return {...chooseScene(h),host,company,date,query,source:h.url,otherUrl:o?.url||'',positive:good.slice(0,2).join(' ')||'Die öffentliche Startseite war lesbar. Die folgenden Punkte kannst du direkt auf deiner Website prüfen.',priorities:top,checks,before,after,plan,offer,
 scope:'Automatische HTML-Stichprobe der Startseite'+(o?' und einer verlinkten Unterseite':'')+'. Nachgeladene Inhalte können fehlen. Keine Aussage über Google-Positionen, tatsächliche Indexierung oder verlorene Kundschaft. Es wurde keine Anfrage abgeschickt.'};
}
function fromSector(h,o){
 const words=[h.title,h.business,...h.h1s,h.description,...h.serviceHints,o?.title,...(o?.h1s||[])].filter(Boolean);
 // The suggestion is an editable example, never a measured outcome.
 const cases=[
 [/immobilien|liegenschaft|hausverkauf|maklerbüro/i,'Immobilienberatung','Was ist Ihre Immobilie heute wert?','Besprechen wir den möglichen Verkauf und den Zeitplan, der zu Ihnen passt.','Meine Immobilie besprechen'],
 [/treuhand|buchhaltung|steuerberatung/i,'Treuhand und Buchhaltung','Möchten Sie Ihre Buchhaltung abgeben?','Im ersten Gespräch klären wir, welche Aufgaben Sie abgeben möchten und welche Unterlagen dafür nötig sind.','Erstgespräch zur Buchhaltung anfragen'],
 [/malerarbeit|malergeschäft|malerbetrieb|malerei/i,'Malerarbeiten','Was kostet ein neuer Anstrich?','Schicken Sie uns ein Foto und die ungefähren Masse. Wir klären, was es für eine Offerte braucht.','Malerarbeiten anfragen'],
 [/gärtnerei|gartenpflege|gartenbau|landschaftsgärt/i,'Gartenpflege','Wo braucht Ihr Garten Unterstützung?','Zeigen Sie uns, was Sie verändern möchten. Gemeinsam klären wir, welche Arbeiten sinnvoll sind.','Gartenbesichtigung anfragen'],
 [/coiff|friseur|haarschnitt/i,'Haarschnitt und Beratung','Welcher Schnitt passt zu Ihrem Alltag?','Schreiben Sie uns, was Sie verändern möchten, und fragen Sie nach einem passenden Termin.','Termin im Salon anfragen'],
 [/hofladen|balsamico|direktverkauf|geschenkkorb/i,'Spezialitäten aus dem Hofladen','Suchen Sie ein Geschenk aus der Region?','Nennen Sie uns Anlass und Budget. Wir zeigen Ihnen, welche Produkte dazu passen.','Geschenk anfragen'],
 [/käse(rei|platte)|chäslädeli/i,'Käsespezialitäten','Welcher Käse passt zu Ihrem Anlass?','Nennen Sie uns die Gästezahl und Ihren Wunschtermin. Wir beraten Sie bei der Auswahl.','Käseauswahl besprechen'],
 [/restaurant|gaststätte|gasthaus|bankett|pizzeria/i,'Restaurant und Anlässe','Ist ein Tisch für Sie frei?','Nennen Sie uns Datum, Uhrzeit und die Anzahl Gäste. Wir prüfen, ob der Termin passt.','Tisch anfragen'],
 [/webdesign|webagentur|webentwicklung/i,'Webdesign für KMU','Wie kommen neue Kundinnen auf Ihrer Website zur Anfrage?','Senden Sie uns Ihren Link. Wir zeigen Ihnen, wo Sie den Weg zum ersten Gespräch vereinfachen können.','Meine Website besprechen'],
 [/schreinerei|innenausbau|möbel nach mass/i,'Schreinerei','Möchten Sie einen Raum neu einrichten?','Schicken Sie uns eine Skizze oder ein Foto und die ungefähren Masse. Wir besprechen die Möglichkeiten.','Mein Projekt besprechen'],
 [/fotogra(f|ph)|fotoshooting/i,'Fotografie','Welche Bilder wünschen Sie sich?','Nennen Sie uns Anlass, Ort und Wunschtermin. Wir klären, wie die Aufnahmen zu Ihrem Vorhaben passen.','Fototermin anfragen'],
 [/reinigungs(firma|service)|unterhaltsreinigung|endreinigung/i,'Reinigung','Welche Räume sollen gereinigt werden?','Teilen Sie uns Fläche, Ort und Wunschtermin mit. Wir klären die Details für Ihre Offerte.','Reinigung anfragen'],
 [/physiotherapie|physiopraxis/i,'Physiotherapie','Suchen Sie einen Termin für Physiotherapie?','Fragen Sie nach einem passenden Zeitpunkt und erfahren Sie, was Sie zum ersten Besuch mitbringen sollten.','Termin anfragen'],
 [/blumenladen|floristik|blumengeschäft/i,'Floristik','Zu welchem Anlass möchten Sie Blumen schenken?','Teilen Sie uns Ihren Wunschtermin, Ihre Lieblingsfarben und das Budget mit. Wir beraten Sie zur Auswahl.','Blumen anfragen'],
 [/elektroinstall|elektrotechnik|elektriker/i,'Elektroinstallationen','Planen Sie einen Umbau?','Beschreiben Sie kurz Ihr Vorhaben und den Standort. Wir besprechen, welche Arbeiten nötig sind.','Vorhaben besprechen'],
 [/kosmetikstudio|gesichtsbehandlung/i,'Kosmetikstudio','Welche Behandlung passt zu Ihnen?','Fragen Sie nach einem Beratungstermin und erfahren Sie, wie der erste Besuch abläuft.','Beratung anfragen'],
 [/velo(service|werkstatt|reparatur)|fahrrad/i,'Veloservice','Wann kann Ihr Velo in die Werkstatt?','Teilen Sie uns mit, was nicht funktioniert und wann Sie das Velo wieder brauchen.','Veloservice anfragen']
 ];
 const m=words.map(word=>cases.find(v=>v[0].test(word))).find(Boolean);
 return m?{service:m[1],question:m[2],follow:m[3],cta:m[4]}:{};
}
function proposal(host,first,after){
 const versions={
  intro:['Dein Einstieg in die Suche','Ich überarbeite Titel, Kurzbeschreibung und Hauptüberschrift der Startseite.','Ich überarbeite den Einstieg und passe die Schaltfläche «'+after.cta+'» an dein Angebot an.'],
  access:['Sichtbarkeit prüfen','Ich prüfe die gefundene Vorgabe und die bevorzugte Adresse mit dir oder deinem Webteam.','Ich dokumentiere die passende Einstellung und prüfe sie nach der freigegebenen Anpassung.'],
  contact:['Direkt zur Anfrage','Ich schreibe eine klare Schaltfläche für dein wichtigstes Angebot und verlinke sie mit dem bestehenden Kontakt.','Ich teste den Weg am Handy und Computer. Mit deinem Okay prüfen wir eine Testanfrage bis zum Eingang.'],
  second:['Deine Angebotsseite','Ich überarbeite Titel und Kurzbeschreibung einer bestehenden Angebotsseite.','Ich formuliere den Link von der Startseite und die Einladung zur Anfrage auf der Angebotsseite.'],
  image:['Bilder, die dein Angebot erklären','Ich prüfe bis zu zehn Bilder der Startseite auf Zweck und Bildbeschreibung.','Ich schreibe die passenden Alternativtexte und kennzeichne rein dekorative Bilder.'],
  mobile:['Startseite auf dem Handy','Ich prüfe die Startseite auf kleinen und grossen Bildschirmen mit einer konkreten Kundenaufgabe.','Du erhältst die wichtigsten Anpassungen mit Bildbelegen für dein Webteam und einen Nachtest.'],
  social:['Deine Vorschau beim Teilen','Ich erstelle Titel und Kurztext für die Linkvorschau der Startseite und wähle mit dir ein freigegebenes Bild aus.','Ich hinterlege die Angaben in deiner Vorlage und prüfe die Vorschau am Handy.'],
  local:['Dein Angebot vor Ort','Ich gleiche Ortsangaben und Einsatzgebiet auf der Startseite mit deinen Angaben ab.','Ich überarbeite den lokalen Einstieg, Seitentitel und Kurzbeschreibung.'],
  trial:['Den Anfrageweg testen','Ich teste eine konkrete Kundenaufgabe am Handy und Computer. Mit deiner Freigabe prüfen wir eine Testanfrage.','Du erhältst einen Vorher-Nachher-Vergleich und einen überarbeiteten Einstieg zur Anfrage.']
 };
 const [name,a,b]=versions[first.kind];
 const items=[a,b,'Eine Korrekturrunde. Nach 30 Tagen besprechen wir die verfügbaren Zahlen in 20 Minuten.'];
 const reason=first.kind==='intro'&&first.proof.startsWith('«')?'Dein Seitentitel '+first.proof+' nennt vor allem den Betrieb. Ich stelle die Leistung in den Vordergrund.':first.kind==='trial'?'Deine Seite enthält bereits viele wichtige Angaben. Teste zuerst selbst, ob eine Anfrage ankommt. Falls du dabei unsicher bist, prüfe ich den Ablauf für dich.':first.proof;
 const terms='Richtofferte für eine bestehende Website. Zugang und Umfang klären wir vorab. Programmierung und Fremdkosten sind ausgenommen. Start erst nach schriftlicher Bestätigung beider Seiten. Kein Abo.';
 const msg='Hoi Sepp, ich habe den SEO-Report für '+host+' angeschaut. Können wir die Offerte «'+name+'» für einmalig CHF 490 unverbindlich besprechen?';
 const wa='https://wa.me/41762552256?text='+encodeURIComponent(msg);
 const mail='mailto:sepp@salisepp.ch?subject='+encodeURIComponent('Website-Check · '+host)+'&body='+encodeURIComponent(msg);
 return {name,reason,items,terms,wa,mail};
}
const el=(parent,tag,value,cls)=>{
 const elem=document.createElement(tag);if(cls)elem.className=cls;
 elem.textContent=value||'';parent.appendChild(elem);return elem;
};
// Photo IDs from Unsplash. Only locally hosted editorial photos appear in a report.
const scenes=[
 ['wohnen','Wohnraum mit weissem Sofa und Pflanzen',/immobilien|liegenschaft|hausverkauf|maklerbüro|wohnungsverkauf|wohnungsvermietung|inneneinrichtung|raumgestaltung|möbel|einrichtungshaus/i],
 ['coiffure','Salon mit drei rosafarbenen Stühlen',/coiff|friseur|haarschnitt|haarstudio|haarsalon/i],
 ['garten','Blühender Gartenweg',/gärtnerei|gartengestaltung|gartenbau|gartenpflege|landschaftsgärt|gärten|floristik|blumengeschäft/i],
 ['obstgarten','Obstbäume in voller Blüte',/hofladen|obstbau|obstgarten|apfel|balsamico|direktverkauf|direktvermarktung/i],
 ['backstube','Frische Brotlaibe',/bäckerei|bäck|backstube|brotwaren|beckerei/i],
 ['kaffee','Kaffeetisch am Fenster',/café|kaffee|coffee shop|tea room|teestube|bistro/i],
 ['gaststube','Gastraum mit gedeckten Tischen',/restaurant|gastronom|gasthaus|gasthof|pizzeria|bankett|gaststätte|tisch reservieren/i],
 ['plaene','Ein Bauplan wird gezeichnet',/architekt|bauleitung|baumanagement|bauplanung|schreinerei|innenausbau|malerbetrieb|malergeschäft|zimmerei|holzbau|bauunternehm|handwerk|ingenieurbüro/i],
 ['beratung','Notizen auf einem Dokument',/treuhand|buchhaltung|steuerberatung|rechtsberatung|anwalts|kanzlei|versicherungs|finanzplanung/i],
 ['laden','Bekleidung in einem Geschäft',/boutique|kleidermode|herrenmode|damenmode|bekleidung|modestudio|modegeschäft|fashion/i],
 ['studio','Besprechungstisch im lichtdurchfluteten Büro',/agentur|firmenberatung|unternehmensberatung|coaching|consulting|fotostudio|workshop/i],
 ['bodensee','Abendstimmung am Bodensee',/bodensee|seehotel|bootstour|segeln|veranstaltung am see|ferienwohn|ausflugsziel|reisebüro/i],
 ['atelier','Arbeitstisch mit Laptop und Notizblock',/./]
];
function chooseScene(h){
 const signals=[h.business,h.title,...h.h1s,h.description,...h.serviceHints].filter(Boolean).join(' ');
 // Require an explicit signal for a sector. A neutral desk is the fallback.
 const shot=hostOf(h.url)==='salisepp.ch'?scenes.find(([id])=>id==='bodensee'):scenes.slice(0,-1).find(([,alt,re])=>re.test(signals))||scenes.at(-1);
 return {photo:shot[0]+'.jpg',photoAlt:shot[1]};
}
const sourceIDs={"atelier":"1499750310107-5fef28a66643","wohnen":"1600210492486-724fe5c67fb0","am-laptop":"1515378791036-0648a3ef77b2","gaststube":"1517248135467-4c7edcad34c4","garten":"1585320806297-9794b3e4eeae","backstube":"1509440159596-0249088772ff","laden":"1441986300917-64674bd600d8","coiffure":"1521590832167-7bcbfaa6381f","plaene":"1503387762-592deb58ef4e","beratung":"1450101499163-c8848c66ca85","studio":"1497366811353-6870744d04b2","kaffee":"1445116572660-236099ec97a0","obstgarten":"https://unsplash.com/photos/v4jQ8T3aaLU","bodensee":"https://unsplash.com/photos/Xfj32jnXCYw"};
sourceIDs.atelierbesuch='https://unsplash.com/photos/O9PEo38zOss';
sourceIDs.arbeit='1515378960530-7c0da6231fb1';
const examples=[
 ['Immobilien','Muster Immobilien','Herzlich willkommen bei Ihrer Immobilienagentur.','Wohnung in Frauenfeld verkaufen','Was ist Ihre Wohnung heute wert? Besprechen wir den Verkauf und Ihren Zeitplan.','Erstgespräch anfragen'],
 ['Gartenbau','Unsere Leistungen','Wir sind für Sie da, wenn es um Ihren Garten geht.','Obstbaumschnitt in Weinfelden','Wir bringen Ihre Apfelbäume in Form. Senden Sie uns ein Foto für eine erste Einschätzung.','Baumschnitt anfragen'],
 ['Gastronomie','Willkommen bei uns','Wir freuen uns auf Ihren Besuch in unserem Restaurant.','Sonntagsbrunch in Arbon','Frisches Brot, Käse und Konfi vom Hof. Sonntags ab 9 Uhr direkt am See.','Tisch reservieren'],
 ['Coiffure','Studio & Team','Schön, dass Sie unsere Website besuchen.','Lockenschnitt in Kreuzlingen','Welche Form passt zu Ihren Locken? Wir besprechen den Schnitt direkt am Spiegel.','Termin wählen'],
 ['Bäckerei','Startseite','Entdecken Sie unsere feinen Spezialitäten.','Frischer Sonntagszopf in Aadorf','Bis Freitag bestellen und am Sonntag ab 7 Uhr ofenfrisch abholen.','Zopf vorbestellen'],
 ['Architektur','Büro für Architektur','Hier finden Sie unsere Projekte und Kontaktdaten.','Altbau sanieren in Romanshorn','Was lässt sich erhalten? Wir schauen uns Ihr Haus an und besprechen den Umbau.','Besichtigung anfragen']
];
const all=(s,p=document)=>[...p.querySelectorAll(s)];
const svgIcon=id=>{
 const n=document.createElementNS('http://www.w3.org/2000/svg','svg');
 n.setAttribute('aria-hidden','true');
 const u=document.createElementNS(n.namespaceURI,'use');u.setAttribute('href','#'+id);n.append(u);return n;
};
const stepDetail=el(document.body,'dialog');stepDetail.id='stepDetail';
const stepPhoto=el(stepDetail,'img');stepPhoto.alt='';
const when=el(stepDetail,'p','','over'),what=el(stepDetail,'h2'),instruction=el(stepDetail,'p');
const stepNext=el(stepDetail,'button','','btn primary');
stepDetail.setAttribute('aria-labelledby','what');what.id='what';
function openBox(dialog){dialog.showModal();dialog.scrollTop=0}
for(const dlg of all('dialog')){
 const close=el(dlg,'button','','dismiss');
 close.setAttribute('aria-label','Schliessen');close.append(svgIcon('closeIcon'));dlg.prepend(close);
 close.onclick=()=>dlg.close();
 dlg.addEventListener('click',e=>{
  if(e.target!==dlg)return;
  const r=dlg.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close();
 });
}
for(const btn of all('[data-modal]'))btn.onclick=()=>openBox($(btn.dataset.modal));
$('teilen').addEventListener('close',()=>{if(location.hash==='#teilen')history.replaceState(null,'',location.pathname+location.search)});
$('credits').onclick=()=>{
 const list=$('photoList');list.replaceChildren();
 const names=[['atelierbesuch','Im Büro · Vitaly Gariev'],['arbeit','Arbeiten am Laptop'],...scenes.map(([v,alt])=>[v,alt]),['am-laptop','Arbeit am Fenster']];
 names.forEach(([key,label])=>{
  const id=sourceIDs[key];if(!id)return;
  const a=el(list,'a',label+' ↗');a.href=id.startsWith('https://')?id:'https://images.unsplash.com/photo-'+id;
  a.target='_blank';a.rel='noopener noreferrer';
 });
 openBox($('sources'))
};
function buildScreen(screen,wrap,d){
 screen.replaceChildren($('mobileView').content.cloneNode(true));
 screen.querySelector('.browserLine span').textContent=d.host;
 screen.querySelector('img').src=d.photo;
 const before=wrap.querySelector('.beforeSwitch'),after=wrap.querySelector('.afterSwitch');
 const box=screen.querySelector('.previewCopy');
 function show(suggest){
   const f=suggest?d.after:d.before;
   before.setAttribute('aria-pressed',String(!suggest));after.setAttribute('aria-pressed',String(suggest));
   box.querySelector('h3').textContent=f.title;
   box.querySelector('p').textContent=f.description;
   const call=box.querySelector('span');call.textContent=f.cta||'';call.hidden=!f.cta;
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&box.animate)box.animate([{opacity:.35,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:200,easing:'ease-out'});
 }
 before.onclick=()=>show(false);after.onclick=()=>show(true);show(true);
}
for(const btn of all('[data-pick]')){
 btn.onclick=()=>{
  const [name,oldTitle,oldDesc,title,description,cta]=examples[Number(btn.dataset.pick)];
  const photo=btn.querySelector('img').src;
  $('samplePhoto').src=photo;set('sampleTitle',name);
  buildScreen($('sampleScreen'),$('glimpse'),{photo,host:'beispiel.test',before:{title:oldTitle,description:oldDesc},after:{title,description,cta}});
  openBox($('glimpse'))
 }
}
$('sampleGo').onclick=()=>{$('glimpse').close();$('webaddress').focus({preventScroll:true});$('webaddress').scrollIntoView({block:'center'})};
const rail=$('cases');
function checkRail(){
 if(!rail.clientWidth)return;
 $('prevSlide').disabled=rail.scrollLeft<2;
 $('nextSlide').disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2;
}
for(const [id,n] of [['prevSlide',-1],['nextSlide',1]])$(id).onclick=()=>rail.scrollBy({left:n*(rail.children[1].offsetLeft-rail.children[0].offsetLeft),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
rail.addEventListener('scroll',checkRail,{passive:true});
if(window.ResizeObserver)new ResizeObserver(checkRail).observe(rail);else addEventListener('resize',checkRail);
checkRail();
const tabs=all('#chapters [data-go]');
function chapter(go){
 for(const pane of all('.chapter'))pane.hidden=pane.id!==go;
 for(const btn of tabs)btn.setAttribute('aria-pressed',String(btn.dataset.go===go));
 const i=tabs.findIndex(t=>t.dataset.go===go);
 const next=$('continue');next.textContent=['Befunde ansehen','Zum 30-Tage-Plan','Offerte ansehen','PDF speichern'][i];
 next.append(svgIcon(i===3?'down':'nextIcon'));
 next.onclick=i===3?()=>{if(!pdfButtons[0].disabled)savePdf()}:()=>tabs[i+1].click();
 $('afterReport').hidden=go==='offerte';
 if(!document.body.classList.contains('hasReport'))return;
 tabs[i].focus({preventScroll:true});window.scrollTo(0,0);
}
for(const btn of all('[data-go]')){
 btn.setAttribute('aria-controls',btn.dataset.go);
 btn.onclick=()=>chapter(btn.dataset.go);
}
function makePlan(d){
 const plan=$('schedule');plan.replaceChildren();
 const steps=['Heute','Tag 2–7','Tag 30'],photos=['atelier.jpg','arbeit.jpg',d.photo==='bodensee.jpg'?'studio.jpg':'bodensee.jpg'];
 function view(i){
  when.textContent=steps[i];stepPhoto.src=photos[i];what.textContent=d.plan[i].title.split(' · ').pop();
  instruction.textContent=d.plan[i].action;
  stepNext.textContent=i===2?'Zur Offerte':'Nächster Schritt';stepNext.append(svgIcon('nextIcon'));
  stepNext.onclick=()=>{if(i===2){stepDetail.close();chapter('offerte')}else view(i+1)};
  if(!stepDetail.open)openBox(stepDetail);stepDetail.scrollTop=0;
 }
 d.plan.forEach((v,i)=>{
  const row=el(plan,'button');const photo=el(row,'img');photo.src=photos[i];photo.alt='';
  el(row,'span',steps[i],'day');el(row,'b',v.title.split(' · ').pop());row.append(svgIcon('upRight'));
  el(row,'p',v.action,'printed');row.onclick=()=>view(i);
 });
}
function dashboard(d){
 const states=['ok','review','info'],colors=['#1445ed','#e46438','#b7c5df'];
 const counts=states.map(k=>d.checks.filter(row=>row.state===k).length),total=d.checks.length;
 set('totalChecks',total);set('nProofs',total);
 let last=0;
 const arc=[];
 counts.forEach((v,i)=>{
  set(states[i]+'Count',v);
  if(!v)return;
  const next=last+v/total*360;
  arc.push(colors[i]+' '+last+'deg '+(next-2)+'deg','#fff '+(next-2)+'deg '+next+'deg');last=next;
 });
 for(const ring of all('.ring,.miniRing'))ring.style.background='conic-gradient('+arc.join(',')+')';
 set('brief',counts[1]?counts[1]+' von '+total+' prüfen':total+' Punkte geprüft');
 const hero=$('sectorPhoto');
 hero.alt=d.photoAlt+' · Symbolbild';set('pictureNote','Beispiellayout mit Symbolbild');
 hero.onerror=()=>{hero.onerror=null;hero.src='am-laptop.jpg';hero.alt='Arbeit am Laptop · Symbolbild'};
 hero.src=d.photo;
 buildScreen($('reportScreen'),$('vorschau'),d);makePlan(d);
 set('offerLine',d.offer.items[0]);$('conditions').open=false;
 chapter('vorschau');
}
let printOpened=[];
window.addEventListener('beforeprint',()=>{if(!document.body.classList.contains('hasReport'))return;printOpened=all('#priorities details:not([open]),#conditions:not([open])');printOpened.forEach(x=>x.open=true)});
window.addEventListener('afterprint',()=>{printOpened.forEach(x=>x.open=false);printOpened=[]});

function render(d){
 set('reportDate','SEO-Report · '+d.date);set('reportTitle',d.company);$('reportTitle').classList.toggle('long',d.company.length>33);
 set('positive',d.positive);
 $('auditSource').href=d.source;set('auditSource',d.host+' ↗');$('auditOther').hidden=!d.otherUrl;
 if(d.otherUrl){$('auditOther').href=d.otherUrl;set('auditOther','Zweite Seite · '+new URL(d.otherUrl).pathname+' ↗')}
 const priorities=$('priorities');priorities.textContent='';
 d.priorities.forEach((v,i)=>{
  const div=el(priorities,'details');div.open=i===0;
  const head=el(div,'summary');el(head,'span','0'+(i+1),'number');el(head,'span',v.title);
  const box=el(div,'div');el(box,'p',v.proof,'proof');el(box,'p',v.action);
 });
 for(const [id,f] of [['oldSnippet',d.before],['newSnippet',d.after]]){
  const node=$(id);node.textContent='';
  el(node,'small',d.host);el(node,'h3',short(f.title,160));el(node,'p',short(f.description,270));
  if(f.cta)el(node,'p','Button-Vorschlag · «'+f.cta+'»','suggestedBtn');
 }
 $('localQuery').hidden=!d.query;
 if(d.query){set('queryIdea',d.query);$('tryQuery').href='https://www.google.ch/search?q='+encodeURIComponent(d.query)}
 const box=$('checklist');box.textContent='';
 for(const c of d.checks){
  const row=el(box,'div','','row '+c.state);
  el(row,'b',c.name);el(row,'span',c.value);el(row,'small',{ok:'Gefunden',info:'Info',review:'Prüfen'}[c.state]);
 }
 set('scope',d.scope);
 dashboard(d);
 const o=d.offer;
 set('offerName',o.name);set('offerFor','Für '+d.host);set('why',o.reason);
 $('offerItems').textContent='';o.items.forEach(t=>el($('offerItems'),'li',t));
 set('terms',o.terms);$('talkWa').href=o.wa;$('talkMail').href=o.mail;
 $('monthlyEmail').href='mailto:sepp@salisepp.ch?subject='+encodeURIComponent('Laufende Betreuung · '+d.host)+'&body='+encodeURIComponent('Hoi Sepp, können wir die optionale Betreuung von '+d.host+' für CHF 990 pro Monat unverbindlich besprechen?');
 $('monthly').open=false;
 $('home').hidden=true;$('autoReport').hidden=false;
 document.body.classList.add('hasReport');
 $('ask').href='#offerte';$('pdfFallback').hidden=true;
 $('reportTitle').focus({preventScroll:true});window.scrollTo(0,0);
}
function inputHost(val){
 const s=val.trim().replace(/^https?:\/\//i,'');
 if(!/^[^:/?#@\[\]%]+(?:[/?#]|$)/.test(s)||/[\s\\\x00-\x1f\x7f]/.test(s))return '';
 try{
  const u=new URL('https://'+s);
  if(u.username||u.password||u.port||!/\.(?:[a-z]{2,62}|xn--[a-z0-9-]{2,59})$/.test(u.hostname))return '';
  return u.hostname;
 }catch{return ''}
}
const why={
 address:'Gib eine vollständige Webadresse ein, zum Beispiel salisepp.ch.',
 blocked:'Die Website erlaubt gerade keinen automatischen Abruf. Daraus lässt sich nichts über ihre Qualität ableiten.',
 redirect:'Die Website leitet auf eine andere Adresse weiter. Gib die endgültige öffentliche Domain ein.',
 limit:'Die Seite ist für diesen Kurzcheck zu gross. Sepp kann sie mit dir persönlich anschauen.',
 html:'Unter dieser Adresse war keine auswertbare Webseite verfügbar.',
 dynamic:'Die Seite liefert zu wenig lesbaren Inhalt. Vielleicht lädt sie ihre Texte erst im Browser.',
 unavailable:'Die Startseite war über HTTPS gerade nicht erreichbar. Prüfe die Adresse oder versuche es später erneut.',
 busy:'Zu viele Anfragen in kurzer Zeit. Versuche es in einer Minute erneut.',
 offline:'Der Check ist gerade nicht erreichbar. Bitte versuche es später noch einmal oder nutze den Selbstcheck.'
};
let report=null,running=false;
function problem(code,host){
 $('progressMsg').hidden=true;
 $('errorBox').hidden=false;set('errorMsg',why[code]||why.offline);
 $('help').hidden=!host||code==='address';
 $('help').href='mailto:sepp@salisepp.ch?subject='+encodeURIComponent('Persönlicher Website-Check')+'&body='+encodeURIComponent('Hoi Sepp, könntest du meine Website '+host+' persönlich anschauen? Der automatische Check konnte sie nicht auswerten.');
 if(code==='address')$('webaddress').focus();
}
async function scan(){
 if(running)return;
 const host=inputHost($('webaddress').value);
 if(!host)return problem('address','');
 running=true;$('errorBox').hidden=true;
 $('webaddress').value=host;
 $('progressMsg').hidden=false;
 const buttons=['analyse','manualStart','peerStart','example','webaddress'];
 buttons.forEach(k=>$(k).disabled=true);all('[data-pick]').forEach(btn=>btn.disabled=true);
 $('seoForm').setAttribute('aria-busy','true');
 set('progressMsg','Ich prüfe '+host+' …');
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),19500);
 try{
  const response=await fetch('/api/kmu-seo',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({host}),credentials:'omit',referrerPolicy:'same-origin',cache:'no-store',signal:ctrl.signal});
  if(!(response.headers.get('content-type')||'').includes('application/json'))return problem('offline',host);
  const x=await response.json();
  if(!response.ok||x.error)return problem(x.error,host);
  if(x.host!==host||hostOf(x.home.url)!==host.replace(/^www\./,'')||!x.home.url.startsWith('https://')||(x.other&&(!x.other.url.startsWith('https://')||hostOf(x.other.url)!==hostOf(x.home.url))))throw Error('response');
  report=analyse(x);render(report);
 }catch(e){problem(e.name==='AbortError'?'unavailable':'offline',host)}
 finally{clearTimeout(timeout);running=false;buttons.forEach(k=>$(k).disabled=false);all('[data-pick]').forEach(btn=>btn.disabled=false);$('seoForm').removeAttribute('aria-busy');$('progressMsg').hidden=true}
}
$('seoForm').onsubmit=e=>{e.preventDefault();scan()};
if($('actionText'))set('actionText','Gratis prüfen');$('analyse').disabled=false;
$('example').onclick=()=>{$('webaddress').value='www.salisepp.ch';scan()};
$('resetReport').onclick=()=>{
 if(location.hash)history.replaceState(null,'',location.pathname+location.search);
 report=null;$('autoReport').hidden=true;$('home').hidden=false;
 document.body.classList.remove('hasReport');$('webaddress').value='';$('ask').href='#kontakt';$('webaddress').focus({preventScroll:true});window.scrollTo(0,0);checkRail();
};
$('copyText').onclick=async()=>{
 if(!report)return;
 const t=[report.after.title,report.after.description,report.after.cta].join('\n\n');
 try{await navigator.clipboard.writeText(t);set('copyText','Vorschlag kopiert');setTimeout(()=>set('copyText','Vorschlag kopieren'),2500)}
 catch{if($('manual').showModal){$('buffer').value=t;$('manual').showModal();$('buffer').select()}else window.prompt('Zum Kopieren markieren',t)}
};
$('printSeo').onclick=()=>window.print();
const pdfButtons=[...document.querySelectorAll('.savePdf')];
function loadScript(path){return new Promise((ok,fail)=>{
 const s=document.createElement('script');s.src=path;s.onload=ok;s.onerror=fail;document.head.appendChild(s)
})}
let loading;
async function savePdf(){
 if(!report)return;
 const data=report;
 $('pdfFallback').hidden=true;
 const names=pdfButtons.map(btn=>[...btn.childNodes]);
 pdfButtons.forEach(btn=>{btn.disabled=true;btn.textContent='PDF …'});
 try{
  if(!loading)loading=Promise.all([loadScript('pdf-1.17.1.js'),loadScript('bericht-pdf.js?v=foto1')]);
  await loading;
  const bytes=await window.makeSeoPdf(data);
  if(report!==data||$('autoReport').hidden)return;
  const link=document.createElement('a');
  const u=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
  link.href=u;link.download='SEO-Report-'+short(data.host,95)+'.pdf';
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(u),90000);
 }catch(e){loading=null;$('pdfFallback').hidden=false;$('pdfFallback').scrollIntoView({block:'center'})}
 finally{pdfButtons.forEach((btn,i)=>{btn.disabled=false;btn.replaceChildren(...names[i])})}
}
pdfButtons.forEach(btn=>btn.onclick=savePdf);
const deepDemo=['immobilien','gartenbau','gastronomie','coiffure','baeckerei','architektur'];
function deepLink(){
 const hash=location.hash.slice(1);
 if(document.querySelector('dialog[open]'))return;
 if(hash==='teilen')openBox($('teilen'));
 const i=deepDemo.indexOf(hash);
 if(i>=0&&!$('home').hidden&&!document.body.classList.contains('quizMode'))rail.children[i].click();
}
$('glimpse').addEventListener('close',()=>{if(deepDemo.includes(location.hash.slice(1)))history.replaceState(null,'',location.pathname+location.search)});
window.addEventListener('hashchange',deepLink);deepLink();
if(location.hash==='#beispiel')$('example').click();
})();
