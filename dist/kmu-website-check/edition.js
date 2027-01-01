'use strict';
(()=>{
const $=id=>document.getElementById(id);
const set=(id,v)=>$(id).textContent=v;
const short=(v,n)=>v.length<=n?v:v.slice(0,n-1).replace(/[\ud800-\udbff]$/,'').trimEnd()+'…';
const tidy=s=>s.replace(/[\s.‒–—|•·,-]+$/g,'').trim();
// Separate the observations in the returned HTML from proposed website copy.
const generic=s=>!s||/^(?:home(?:page)?|start(?:seite)?|(?:herzlich )?willkommen|untitled(?: document)?|accueil|welcome|startpage|neue seite|index|website|default|aktuell(?:es)?|news|über uns|angebote?|kontakt|leistungen|mehr erfahren|unser(?:e)? (?:angebot|leistungen|angebote|team)|[a-z]{2}(?:[-_][a-z]{2})?)(?:\s*[.!-]*)$/i.test(s);
const normal=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g,'');
const hostOf=s=>new URL(s).hostname.replace(/^www\./,'');
const quote=s=>'«'+short(s,145)+'»';
function analyse(data){
 const h=data.home,o=data.other,host=hostOf(h.url);
 const company=h.business&&h.business.length<=72&&!generic(h.business)?h.business:host;
 const date=new Intl.DateTimeFormat('de-CH',{timeZone:'Europe/Zurich',day:'numeric',month:'long',year:'numeric'}).format(new Date(data.checkedAt));
 const checks=[],priorities=[],good=[];
 const add=(name,value,state='info')=>checks.push({name,value,state});
 const note=(kind,title,proof,action,focus,step)=>priorities.push({kind,title,proof,action,focus,step});
 const title=h.title||'',desc=h.description||'',heading=h.h1s[0]||'';
 const names=[company,host,host.split('.')[0]].map(normal).filter(v=>v.length>2);
 const isName=s=>names.includes(normal(s));
 const compact=s=>s.replace(/\s+/g,' ').replace(/\s+(?:ag|gmbh|genossenschaft)$/i,'').trim();
 const split=s=>s.split(/\s+[–—|\-·]\s+|\s*[|•]\s*/).map(tidy).filter(Boolean);
 const parts=split(title),named=parts.filter(isName);
 const normalizedName=normal(compact(company));
 const repeats=Math.max(named.length,normalizedName.length>=5?normal(title).split(normalizedName).length-1:0);
 const repeat=repeats>1;
 const basic=!title||generic(title)||parts.every(s=>generic(s)||isName(s));
 const stock=s=>generic(s)||isName(s)||/^(?:(?:herzlich )?willkommen|bienvenue|welcome|wir sind|mehr erfahren|entdecken sie|schön, dass|aktuelle meldungen|unsere (leistungen|angebote|dienstleistungen|projekte)|aus meiner werkstatt|projekte und einblicke|aktuelles|impressum|jetzt buchen|jetzt anfragen)\b/i.test(s);
 const strong=heading.length>4&&!stock(heading);
 const canAlien=h.canonical&&hostOf(h.canonical)!==host;
 const contact=[h.phone&&'Telefonlink',h.email&&'E-Mail-Link',h.contact&&'Kontaktlink'].filter(Boolean).join(', ');
 const place=(h.locality||'').trim();
 const service=fromSector(h,o);
 const usable=s=>s&&s.length>=4&&s.length<=58&&!stock(s)&&!/[!?…]|\[|\]|https?:|@|cookie|newsletter|datenschutz|einstellungen|öffnungszeiten|kontakt|nachrichten|über uns|herzlich|aktuelle projekte|angebote ansehen|navigation|mehr dazu|\b(?:home|startseite)\b/i.test(s);
 // Keep stated specialities. Never infer a town from the audience or the domain.
 const cleanSubject=s=>{
  const bits=split(s).filter(v=>!isName(v)&&!generic(v));
  return bits.length===1?bits[0]:tidy(s);
 };
 const headline=strong&&cleanSubject(heading);
 const key=parts.find(s=>usable(s)&&!isName(s));
 const hint=h.serviceHints.find(usable);
 let core=(usable(headline)&&headline)||key||service.name||hint||'';
 if(host==='salisepp.ch'&&service.name&&/360°/.test(service.name))core=service.name;
 if(service.name&&(!core||/^(?:liegenschaften|immobilien|angebote|dienstleistungen|unser team|wir über uns|unsere kompetenzen|garten|galerie|willkommen|was wir tun)$/i.test(core)))core=service.name;
 if(service.name&&core&&core.length>42&&normal(core).includes(normal(company)))core=service.name;
 if(core&&!usable(core))core=service.name||'';
 const withPlace=s=>{
  if(!s||!place||place.length>38||normal(s).includes(normal(place))||/\b(in|im|für die region|aus|rund um|am|vom)\s+\S+/i.test(s))return s;
  return s+' in '+place;
 };
 let subject=withPlace(core);
 const query=core&&(service.name||subject).length<=64?withPlace(service.name||core):'';
 const branded=s=>normal(company).length>=4&&normal(s).includes(normal(company));
 // When no specific service is evidenced, draft a contact text instead of inventing one.
 const contactDraft=!subject;
 if(contactDraft)subject='Kontakt';
 let newTitle=subject;
 if(!branded(subject)&&subject.length+company.length+3<=79)newTitle+=' | '+company;
 if(contactDraft&&newTitle==='Kontakt')newTitle='Kontakt zu '+short(company,54);
 const cta=service.cta||(h.phone&&!h.email?'Jetzt anrufen':h.email&&!h.phone?'E-Mail schreiben':'Anfrage senden');
 const conciseDescription=desc&&desc.length<=155&&!/willkommen|herzlich|auf unserer (web)?seite/i.test(desc);
 const newDesc=service.description||(conciseDescription?desc:
   h.phone&&h.email?'Rufen Sie uns an oder schreiben Sie uns eine E-Mail. Nennen Sie uns Ihr Anliegen und Ihre Rückrufnummer.':
   h.phone?'Rufen Sie uns an und schildern Sie Ihr Anliegen. Nennen Sie uns auch Ihren gewünschten Termin.':
   h.email?'Schreiben Sie uns eine E-Mail mit Ihrem Anliegen, Ihrem Wunschtermin und einer Rückrufnummer.':
   'Beschreiben Sie kurz Ihr Anliegen und geben Sie Ihre E-Mail-Adresse oder Telefonnummer für die Antwort an.');
 const after={title:newTitle,description:newDesc,cta};
 const before={title:title||'Seitentitel fehlt',description:desc||'Keine Kurzbeschreibung hinterlegt.'};
 const lo=s=>s.toLocaleLowerCase('de-CH').trim();
 // A good existing title can stay. Only label a change where the text actually differs.
 const unchangedTitle=lo(title)===lo(newTitle);
 const proofTitle=repeat?'Der aktuelle Titel lautet '+quote(title)+'.':!title?'Die Startseite hat keinen Seitentitel.':basic?'Der Titel '+quote(title)+' nennt keine konkrete Leistung.':title.length>80?'Der Seitentitel umfasst '+title.length+' Zeichen.':'Der aktuelle Titel lautet '+quote(title)+'.';
 if(h.phone&&h.email)good.push('Telefon und E-Mail sind auf der Startseite direkt verlinkt.');
 else if(h.phone)good.push('Deine Kundschaft kann dich direkt von der Startseite aus anrufen.');
 else if(h.email)good.push('Auf der Startseite ist deine E-Mail-Adresse direkt verlinkt.');
 else if(h.contact)good.push('Die Startseite verlinkt den Kontakt.');
 if(place)good.push('In den Firmendaten ist '+quote(short(place,44))+' hinterlegt.');
 else if(strong&&heading.length<75)good.push('Die Hauptüberschrift lautet '+quote(heading)+'.');
 else if(!basic&&!repeat&&title.length<=68)good.push('Der Seitentitel lautet '+quote(title)+'.');
 if(!good.length&&h.viewport)good.push('Die Startseite enthält die Einstellung für die Bildschirmbreite auf dem Handy.');
 if(!good.length&&h.lang)good.push('Die Seitensprache ist im Quelltext angegeben.');
 const tagProblem=basic||repeat||title.length>80;
 add('Google-Suche',h.noindex?'«noindex» schliesst die Seite von der Indexierung aus':'Keine «noindex»-Anweisung im Abruf',h.noindex?'review':'info');
 add('Seitentitel',title?short(title,105):'Fehlt auf der Startseite',tagProblem?'review':'ok');
 add('Kurzbeschreibung',desc?short(desc,130):'Keine Meta-Beschreibung hinterlegt',!desc?'review':'ok');
 add('Hauptüberschrift',heading?(h.h1s.length>1?(h.h1s.length===4?'4+':h.h1s.length)+' Überschriften · ':'')+short(heading,98):'Keine Hauptüberschrift im Quelltext',strong?'ok':'review');
 add('Kontakt',contact||(h.form?'Formular vorhanden, kein direkter Kontaktlink':'Kein Telefon-, E-Mail- oder Kontaktlink'),contact?'ok':'review');
 add('Handyansicht',h.viewport?'Bildschirmbreite im Quelltext definiert':'Angabe zur Bildschirmbreite fehlt',h.viewport?'ok':'review');
 add('Bildtexte',h.images?[h.images+(h.images===1?' Bild':' Bilder'),h.missingAlt&&h.missingAlt+' ohne Alt-Attribut',h.emptyAlt&&h.emptyAlt+' mit leerem Alt-Text'].filter(Boolean).join(' · '):'Keine Bildelemente im Quelltext',h.missingAlt||(h.images>=4&&h.images===h.emptyAlt)?'review':'info');
 add('Interne Links',h.links?h.internalLinks+' von '+h.links+(h.links===1?' Link':' Links'):'Keine Links im Quelltext',h.internalLinks?'info':'review');
 add('Hauptadresse',h.canonical?short(h.canonical.split('?')[0],98):'Keine bevorzugte URL angegeben',canAlien?'review':'info');
 add('Sprache',h.lang||'Keine Sprachangabe im Quelltext',h.lang?'ok':'info');
 add('Firmendaten',h.localBusiness?'Lokaler Betrieb im Quelltext ausgezeichnet':h.schema?'Strukturierte Daten vorhanden':'Keine strukturierten Daten im Abruf');
 add('Standort',place||'Keine Ortsangabe in den strukturierten Firmendaten');
 add('Linkvorschau',[h.ogTitle&&'Titel',h.ogDescription&&'Text',h.ogImage&&'Bild'].filter(Boolean).join(' · ')||'Titel und Vorschaubild fehlen',h.ogTitle&&h.ogImage?'ok':'review');
 if(o){
  add('Unterseite',short(o.title||o.url,105),!o.title||o.title===title||o.noindex?'review':'info');
  add('Kontakt dort',[o.phone&&'Telefonlink',o.email&&'E-Mail-Link',o.contact&&'Kontaktlink'].filter(Boolean).join(', ')||'Kein direkter Kontaktlink im Abruf');
 }
 if(h.noindex)note('access','Freigabe für die Suche klären','Die Startseite enthält die Anweisung «noindex».','Soll Google die Seite aufnehmen, entferne «noindex» und kontrolliere die URL in der Search Console. Bei einer privaten Seite bleibt die Anweisung bestehen.','«noindex» schliesst die Startseite von der Suche aus.','Freigabe klären');
 if(canAlien)note('access','Hauptadresse abgleichen','Als bevorzugte Adresse ist '+hostOf(h.canonical)+' eingetragen.','Vergleiche die hinterlegte Adresse mit der gewünschten Zielseite. Bei einem Domainwechsel zählt die neue Adresse.','Die bevorzugte Adresse führt zu einer anderen Domain.','Adresse abgleichen');
 if(tagProblem)note('intro',repeat?'Firmennamen nur einmal nennen':!title?'Seitentitel ergänzen':basic?'Leistung im Titel nennen':'Seitentitel kürzen',proofTitle,
  contactDraft?'Schreibe zuerst, welche Leistung du anbietest. Setze den Firmennamen ans Ende.':unchangedTitle?'Nenne die wichtigste Leistung am Anfang und den Firmennamen einmal am Ende.':'Stelle die Leistung vor den Firmennamen. Verwende '+quote(newTitle)+'.',
  repeat?(repeats===2?'Im Seitentitel steht der Firmenname zweimal.':'Im Seitentitel steht der Firmenname mehrfach.'):!title?'Der Startseite fehlt ein Seitentitel.':basic?'Im Seitentitel fehlt die Leistung.':'Der Titel umfasst '+title.length+' Zeichen.','Titel überarbeiten');
 if(!contact)note('contact','Kontakt direkt verlinken',h.form?'Die Seite enthält ein Formular, aber keinen direkten Kontaktlink.':'Im Quelltext fehlt ein Telefon-, E-Mail- oder Kontaktlink.','Setze «'+cta+'» direkt unter dein Angebot und verlinke '+(h.form?'das Formular.':'deine Kontaktseite oder E-Mail-Adresse.'),'Im Quelltext fehlt ein direkter Kontaktlink.','Kontakt verlinken');
 if(!desc)note('intro','Kurzbeschreibung ergänzen','Für '+host+' ist keine Meta-Beschreibung hinterlegt.',contactDraft?'Nenne deine Hauptleistung im ersten Satz. Ergänze im zweiten Satz, welche Angaben du für eine Anfrage brauchst.':'Verwende als Kurzbeschreibung '+quote(newDesc),'Auf der Startseite fehlt die Kurzbeschreibung.','Kurztext ergänzen');
 if(!strong)note('intro','Hauptüberschrift präzisieren',heading?'Die Überschrift lautet '+quote(heading)+'.':'Im Quelltext fehlt eine Hauptüberschrift.',contactDraft?'Setze die wichtigste Leistung als Hauptüberschrift über das erste Angebot.':'Setze '+quote(subject)+' als Hauptüberschrift über das Angebot.','Die Hauptüberschrift benennt noch keine Leistung.','Überschrift ergänzen');
 if(o&&(!o.title||o.title===title||o.noindex))note(o.noindex?'access':'second',o.noindex?'Freigabe der Unterseite klären':'Unterseite eindeutig benennen',short(new URL(o.url).pathname,65)+(o.noindex?' enthält «noindex».':o.title?' hat denselben Titel wie die Startseite.':' hat keinen eigenen Seitentitel.'),o.noindex?'Prüfe, ob die Unterseite öffentlich auffindbar sein soll. Entferne «noindex» nur für eine öffentliche Suchseite.':'Beginne den Titel der Unterseite mit der dort beschriebenen Leistung. Verlinke sie auf der Startseite unter demselben Namen.',o.noindex?'Die verlinkte Unterseite ist von der Suche ausgeschlossen.':'Der Unterseite fehlt ein eigener Titel.',o.noindex?'Freigabe prüfen':'Unterseite benennen');
 if(!h.viewport)note('mobile','Handyansicht prüfen','Die Einstellung für die Bildschirmbreite fehlt im Quelltext.','Öffne die Startseite auf einem Handy. Prüfe, ob sich die Seite ohne seitliches Schieben lesen und der Kontakt ohne Zoomen antippen lässt.','Im Quelltext fehlt die Einstellung für die Handybreite.','Handyansicht testen');
 if(h.missingAlt||h.images>=4&&h.images===h.emptyAlt)note('image','Bilder mit Inhalt beschreiben',h.missingAlt?(h.images===1?'Beim Bild fehlt das Alt-Attribut.':'Bei '+h.missingAlt+' von '+h.images+' Bildern fehlt das Alt-Attribut.'):'Alle '+h.images+' Bilder haben einen leeren Alternativtext.','Beschreibe bei Produkt- und Projektfotos das wichtigste sichtbare Detail. Bei reinen Schmuckbildern bleibt der Alternativtext leer.',h.missingAlt?h.missingAlt+(h.missingAlt===1?' Bild hat kein Alt-Attribut.':' Bilder haben kein Alt-Attribut.'):'Alle '+h.images+' Bilder haben leere Alternativtexte.','Bildtexte ergänzen');
 if(!h.ogTitle||!h.ogImage)note('social','Linkvorschau vervollständigen',!h.ogTitle&&!h.ogImage?'Für geteilte Links fehlen Titel und Vorschaubild.':!h.ogImage?'Für geteilte Links fehlt das Vorschaubild.':'Für geteilte Links fehlt ein Titel.','Hinterlege einen kurzen Titel und ein freigegebenes Foto aus deinem Betrieb. Kontrolliere die Vorschau, bevor du den Link verschickst.','Für geteilte Links fehlen Vorschauangaben.','Linkbild auswählen');
 if(!h.internalLinks)note('second','Das Angebot direkt verlinken','Die Startseite enthält keine internen Seitenlinks.','Verlinke die passende Angebotsseite direkt beim Angebot. Bei einer einseitigen Website führt der Link zum Kontaktabschnitt.','Die Startseite enthält keine internen Seitenlinks.','Angebot verlinken');
 if(!h.lang&&priorities.length)note('language','Seitensprache angeben','Im Quelltext fehlt die Angabe der Seitensprache.','Wähle die Sprache der Startseite in der Seitenverwaltung. Für Schweizer Hochdeutsch lautet der Sprachcode «de-CH».','Im Quelltext fehlt die Sprachangabe.','Sprache festlegen');
 if(!place&&!priorities.length&&h.localBusiness)note('local','Einsatzgebiet sichtbar machen','Die strukturierten Firmendaten enthalten keinen Ort.','Wenn du regional arbeitest, nenne deinen Standort dort, wo du deine Leistung beschreibst. Gleiche die Ortsangabe mit deiner Kontaktseite ab.','In den strukturierten Firmendaten fehlt der Ort.','Region ergänzen');
 if(!priorities.length)note('trial','Eine Anfrage bis zum Eingang testen','Im automatischen Check ist der Kontakt auf der Startseite direkt verlinkt.','Öffne die Startseite am Handy. Starte eine gekennzeichnete Testanfrage und vergleiche die Uhrzeit mit dem Eingang im Betrieb.',h.phone&&h.email?'Telefon und E-Mail sind direkt verlinkt.':h.phone?'Die Telefonnummer ist direkt anwählbar.':h.email?'Die E-Mail-Adresse ist direkt verlinkt.':'Ein Link führt direkt zum Kontakt.','Kontaktweg testen');
 const top=priorities.slice(0,3);
 const offer=proposal(host,top[0],after);
 const implementation={
  'Titel überarbeiten':'Trage den neuen Titel in der Seitenverwaltung ein. Öffne die Startseite in einem neuen Browser-Tab und kontrolliere den Titel.',
  'Kurztext ergänzen':'Trage die Beschreibung in den SEO-Einstellungen ein. Starte den Check erneut und vergleiche den ausgelesenen Text.',
  'Überschrift ergänzen':'Passe die Überschrift an. Öffne die Startseite am Handy und prüfe, ob das Angebot ohne Scrollen zu sehen ist.',
  'Kontakt verlinken':'Verlinke den Button direkt mit deiner Kontaktseite oder E-Mail-Adresse. Teste ihn am Handy und am Computer.',
  'Kontaktweg testen':'Teste den Weg vom ersten Klick bis zum Eingang der Anfrage. Halte die Zahl der Schritte und die Zeit fest.',
  'Bildtexte ergänzen':'Ergänze die Bildbeschreibungen in der Medienverwaltung. Kontrolliere an einem Bild, welchen Text ein Screenreader vorliest.',
  'Linkbild auswählen':'Hinterlege einen Titel und ein freigegebenes Foto. Füge den Link in einen Nachrichtenentwurf ein und kontrolliere die Vorschau.',
  'Region ergänzen':'Ergänze bei deiner Hauptleistung das tatsächliche Einsatzgebiet und vergleiche es mit der Region auf der Kontaktseite.'
 };
 const plan=[
  {title:'Tag 1 · Stand erfassen',action:'Speichere ein Bildschirmfoto der Startseite von '+host+'. Notiere die Zahl der Website-Anfragen der letzten 30 Tage.'},
  {title:'Tag 2–7 · '+top[0].step,action:implementation[top[0].step]||top[0].action},
  {title:'Tag 30 · Anfragen vergleichen',action:'Vergleiche gleich viele Tage vor und nach der Änderung. Zähle die Anfragen über die Website und die daraus entstandenen Gespräche getrennt.'}
 ];
 return {...chooseScene(h),host,company,date,query,source:h.url,otherUrl:o?.url||'',positive:good.slice(0,2).join(' ')||'Die Startseite von '+host+' ist über HTTPS erreichbar.',priorities:top,checks,before,after,plan,offer,contactDraft,
 scope:'Geprüft wurde der beim Abruf gelieferte Quelltext der Startseite'+(o?' und einer Unterseite':'')+'. Google-Platzierungen und die Zustellung von Anfragen erfordern separate Tests.'};
}
function fromSector(h,o){
 const words=[h.business,h.title,...h.h1s,h.description,...h.serviceHints,o?.title,...(o?.h1s||[])].filter(Boolean);
 const allText=words.join(' ');
 // The chosen words describe the field. Copy invites a concrete enquiry without promising a result.
 const cases=[
 [/immobilien|liegenschaft|hausverkauf|maklerbüro/i,'Immobilienberatung','Wir bereiten Ihr Erstgespräch vor. Nennen Sie uns dafür Ort, Objektart und Ihre Fragen.','Beratung anfragen'],
 [/treuhand|buchhaltung/i,'Treuhand','Welche Aufgaben möchten Sie abgeben? Nennen Sie uns die Rechtsform und die Grösse Ihres Betriebs.','Erstgespräch anfragen'],
 [/steuerberatung|steuererklärung/i,'Steuerberatung','Nennen Sie Kanton und Steuerjahr. Wir klären, welche Unterlagen Sie für die Beratung brauchen.','Steuerberatung anfragen'],
 [/malerarbeit|malergeschäft|malerbetrieb|malerei/i,'Malerarbeiten','Welche Räume sollen einen neuen Anstrich erhalten? Senden Sie uns Fotos und die ungefähren Masse.','Offerte anfragen'],
 [/gartenpflege|gartenbau|landschaftsgärt|gärtnerei|gartengestaltung/i,'Gartenbau','Nennen Sie uns den Ort, die Gartenfläche und die gewünschten Arbeiten. Ein Foto hilft bei der Planung.','Gartenprojekt anfragen'],
 [/coiff|friseur|haarschnitt|haarstudio/i,'Haarschnitt und Beratung','Nennen Sie Ihren Wunschtermin und die gewünschte Haarlänge. Bringen Sie gern ein Foto zum Termin mit.','Termin anfragen'],
 [/käse(rei|platte)|chäslädeli/i,'Käsespezialitäten','Für wie viele Gäste planen Sie? Nennen Sie uns Anlass und Datum für Ihre Käseauswahl.','Käseauswahl anfragen'],
 [/hofladen|balsamico|direktverkauf|produkte vom hof|geschenkkorb/i,'Produkte vom Hof','Welche Produkte möchten Sie abholen? Fragen Sie mit Menge und Abholdatum nach der Verfügbarkeit.','Verfügbarkeit anfragen'],
 [/bäckerei|konditorei|backstube|beckerei/i,'Backwaren','Geben Sie für Ihre Vorbestellung die gewünschten Backwaren, die Menge und den Abholtag an.','Vorbestellung anfragen'],
 [/restaurant|gaststätte|gasthaus|gasthof|pizzeria|bistro|café/i,'Tischreservation','Nennen Sie uns Datum, Uhrzeit und Personenzahl für Ihre Tischanfrage.','Tisch anfragen'],
 [/webdesign|webagentur|webentwicklung/i,'Webdesign','Senden Sie uns Ihre Webadresse und nennen Sie uns das Angebot, für das Sie mehr Anfragen wünschen.','Website besprechen'],
 [/architekt|bauplanung|bauleitung/i,'Architektur','Schildern Sie Ihr Bauvorhaben mit Ort, Zeitrahmen und Budget. Vorhandene Pläne helfen beim Erstgespräch.','Bauvorhaben besprechen'],
 [/schreinerei|innenausbau|möbel nach mass/i,'Innenausbau','Senden Sie uns eine Skizze oder ein Foto mit den ungefähren Massen und Ihrem Materialwunsch.','Projekt anfragen'],
 [/fotogra(f|ph)|fotoshooting/i,'Fotografie','Für Ihre Terminanfrage brauchen wir Anlass, Aufnahmeort und Datum.','Fototermin anfragen'],
 [/reinigungs(firma|service)|unterhaltsreinigung|endreinigung/i,'Reinigung','Welche Räume sollen gereinigt werden? Nennen Sie Fläche, Ort und Wunschtermin für eine Offerte.','Reinigung anfragen'],
 [/physiotherapie|physiopraxis/i,'Physiotherapie','Fragen Sie nach einem freien Termin und den Unterlagen für Ihren ersten Besuch.','Termin anfragen'],
 [/blumenladen|floristik|blumengeschäft/i,'Floristik','Nennen Sie uns Anlass, Lieblingsfarben und Budget für Ihren Blumenschmuck.','Blumen anfragen'],
 [/elektroinstall|elektrotechnik|elektriker/i,'Elektroinstallationen','Beschreiben Sie die gewünschte Installation. Geben Sie die Adresse und den Zeitrahmen an.','Installation anfragen'],
 [/kosmetikstudio|gesichtsbehandlung/i,'Kosmetikstudio','Wählen Sie die gewünschte Behandlung und nennen Sie zwei Termine, die Ihnen passen.','Termin anfragen'],
 [/velo(service|werkstatt|reparatur)|fahrrad/i,'Veloservice','Nennen Sie das Velomodell und beschreiben Sie die gewünschte Reparatur.','Veloservice anfragen'],
 [/autogarage|autoreparatur|autoservice/i,'Autoservice','Nennen Sie uns Fahrzeugmodell, Kilometerstand und gewünschten Werkstatttermin.','Werkstatttermin anfragen'],
 [/rechtsanw|rechtsberatung|kanzlei/i,'Rechtsberatung','Fragen Sie nach einem Erstgespräch und den Unterlagen, die Sie dafür benötigen.','Erstgespräch anfragen'],
 [/hotel|ferienwohnung|übernachtung/i,'Übernachtung','Geben Sie Anreise, Abreise und die Anzahl Gäste für Ihre Buchungsanfrage an.','Verfügbarkeit anfragen'],
 [/weiterbildung|sprachkurs|kursangebot/i,'Kursangebot','Fragen Sie nach freien Plätzen für den gewünschten Kurs und dem nächsten Starttermin.','Kursplatz anfragen']
 ];
 const m=words.map(word=>cases.find(v=>v[0].test(word))).find(Boolean);
 if(!m)return {};
 let [,name,description,cta]=m;
 if(name==='Immobilienberatung'){
  if(/(?:haus|wohnungs|immobilien|liegenschafts)?verkauf(?:en|s)?\b|veräusser/i.test(allText)){
   name='Immobilien verkaufen';description='Für das erste Verkaufsgespräch genügen Ort, Objektart und Ihr gewünschter Verkaufszeitpunkt.';cta='Verkauf besprechen';
  }else if(/vermietung|mietwohnung|zu vermieten/i.test(allText)){
   name='Immobilien mieten';description='Teilen Sie uns Wunschort, Zimmerzahl und Mietbudget für Ihre Wohnungssuche mit.';cta='Mietanfrage stellen';
  }
 }
 if(name==='Gartenbau'&&/gartenpflege/i.test(allText))name='Gartenpflege';
 if(name==='Gartenbau'&&/gärtnerei/i.test(allText)&&!/gartenbau|gartengestaltung|landschaftsgärt/i.test(allText)){
  name='Gärtnerei';description='Für welche Fläche suchen Sie Pflanzen? Nennen Sie uns die Grösse und die Lichtverhältnisse am Standort.';cta='Pflanzen anfragen';
 }
 if(name==='Treuhand'&&/buchhaltung/i.test(allText))name='Buchhaltung';
 if(name==='Webdesign'&&hostOf(h.url)==='salisepp.ch'&&/360°/.test(allText)&&/\bthurgau\b/i.test(allText)){
  name='Webdesign und 360° im Thurgau';description='Website, Onlineshop oder 360°-Rundgang? Senden Sie mir den Link zu Ihrem Betrieb und Ihr Projektziel.';cta='Projekt besprechen';
 }
 return {name,description,cta};
}
function proposal(host,first,after){
 const versions={
  intro:['Texte für die Startseite','Ich überarbeite Seitentitel, Kurzbeschreibung, Hauptüberschrift und Kontaktbutton.',
   'Du erhältst einen Seitentitel und eine Kurzbeschreibung für die Suche sowie die Hauptüberschrift für die Startseite.',
   'Ich stimme den Button «'+after.cta+'» auf dein Angebot und den gewünschten Kontaktweg ab.'],
  access:['Freigabe für die Suche','Ich prüfe mit dir oder deinem Webteam die Suchfreigabe und die bevorzugte Webadresse.',
   'Ich dokumentiere die aktuelle Einstellung und die gewünschte Zieladresse.',
   'Nach der freigegebenen Anpassung kontrolliere ich die Angaben im Quelltext.'],
  contact:['Vom Angebot zur Anfrage','Ich verlinke dein Angebot direkt mit dem Kontakt und teste die Anfrage am Handy und Computer.',
   'Ich formuliere den Button und verknüpfe ihn mit dem bestehenden Kontaktweg.',
   'Mit deiner Freigabe sende ich eine Testanfrage und prüfe mit dir den Eingang.'],
  second:['Texte für die Angebotsseite','Ich überarbeite eine Angebotsseite und den Link, der von deiner Startseite dorthin führt.',
   'Ich schreibe den Seitentitel und die Kurzbeschreibung für eine bestehende Angebotsseite.',
   'Ich formuliere den Link auf der Startseite und die Einladung zur Anfrage.'],
  image:['Bildtexte für die Startseite','Ich prüfe bis zu zehn Bilder und schreibe die passenden Alternativtexte.',
   'Ich unterscheide zwischen Bildern mit Informationen und reinen Schmuckbildern.',
   'Ich beschreibe relevante Details und kennzeichne dekorative Bilder mit einem leeren Alternativtext.'],
  mobile:['Startseite auf dem Handy','Ich teste eine Kundenaufgabe bei verschiedenen Bildschirmgrössen und dokumentiere die nötigen Anpassungen.',
   'Ich prüfe die Lesbarkeit und die Bedienung am Handy und am Computer.',
   'Dein Webteam erhält Screenshots mit konkreten Hinweisen. Nach der Anpassung prüfe ich die Seite erneut.'],
  social:['Linkvorschau mit Foto','Ich gestalte die Vorschau, die beim Teilen deiner Startseite erscheint.',
   'Ich schreibe Titel und Kurztext und wähle mit dir ein freigegebenes Foto aus.',
   'Ich hinterlege die Angaben in deiner Vorlage und kontrolliere die Vorschau am Handy.'],
  local:['Dein Angebot in der Region','Ich ergänze deinen Standort und dein Einsatzgebiet im Seitentitel und in der Beschreibung.',
   'Wir gleichen den Firmensitz und die Region ab, in der du Aufträge annimmst.',
   'Ich überarbeite Seitentitel, Kurzbeschreibung und den Einstieg auf der Startseite.'],
  trial:['Kontaktweg im Praxistest','Ich teste die Kontaktaufnahme auf zwei Geräten und überarbeite den Einstieg zur Anfrage.',
   'Mit deiner Freigabe verfolgen wir eine Testanfrage bis zum Eingang.',
   'Du erhältst einen Vorher-Nachher-Vergleich und einen neuen Einstieg für die Kontaktaufnahme.']
 };
 const [name,summary,a,b]=versions[first.kind];
 const items=[a,b,'Eine Korrekturrunde ist inbegriffen. Nach 30 Tagen werten wir die Ergebnisse in einem 20-minütigen Gespräch aus.'];
 const reason=first.proof;
 const terms='Richtofferte für die bestehende Website. Vorab klären wir Umfang und Zugang. Programmierung und Fremdkosten sind ausgenommen. Der Auftrag beginnt mit der schriftlichen Bestätigung beider Seiten.';
 const msg='Hoi Sepp, ich habe den Check für '+host+' gemacht. Ich möchte die Offerte «'+name+'» (einmalig CHF 490) mit dir besprechen. Wann passt es dir?';
 const wa='https://wa.me/41762552256?text='+encodeURIComponent(msg);
 const mail='mailto:sepp@salisepp.ch?subject='+encodeURIComponent(name+' · '+host)+'&body='+encodeURIComponent(msg);
 return {name,summary,reason,items,terms,wa,mail};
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
 ['Immobilien','Muster Immobilien','Verkauf, Vermietung und Verwaltung von Immobilien.','Wohnung in Frauenfeld verkaufen','Wie viel ist Ihre Wohnung wert? Nennen Sie uns Lage, Wohnfläche und Baujahr für das erste Gespräch.','Erstgespräch anfragen'],
 ['Gartenbau','Unsere Leistungen','Gartenunterhalt und Baumschnitt für Privatgärten.','Obstbaumschnitt in Weinfelden','Senden Sie uns ein Foto Ihres Apfelbaums und die ungefähre Höhe für eine erste Offerte.','Baumschnitt anfragen'],
 ['Gastronomie','Willkommen bei uns','Restaurant am See mit Brunch am Wochenende.','Sonntagsbrunch in Arbon','Frisches Brot, Käse und Konfi vom Hof. Sonntags ab 9 Uhr direkt am See.','Tisch reservieren'],
 ['Coiffure','Studio & Team','Haarschnitte, Farbe und Styling für lockiges Haar.','Lockenschnitt in Kreuzlingen','Wir schneiden Ihre Locken trocken, damit Sie Länge und Form direkt im Spiegel sehen.','Termin wählen'],
 ['Bäckerei','Startseite','Brot, Zopf und Kleingebäck aus der eigenen Backstube.','Frischer Sonntagszopf in Aadorf','Bis Freitag bestellen und am Sonntag ab 7 Uhr ofenfrisch abholen.','Zopf vorbestellen'],
 ['Architektur','Büro für Architektur','Wir planen Neubauten und Sanierungen.','Altbau sanieren in Romanshorn','Wir besichtigen Ihr Haus und zeigen Ihnen, welche Bauteile Sie beim Umbau erhalten können.','Besichtigung anfragen']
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
 const proof=screen.id==='reportScreen';
 screen.replaceChildren($(proof?'proofView':'mobileView').content.cloneNode(true));
 if(!proof){
  screen.querySelector('.browserLine span').textContent=d.host;
  screen.querySelector('img').src=d.photo;
 }
 const before=wrap.querySelector('.beforeSwitch'),after=wrap.querySelector('.afterSwitch');
 const box=screen.querySelector('.previewCopy');
 function show(suggest){
   const f=suggest?d.after:d.before;
   before.setAttribute('aria-pressed',String(!suggest));after.setAttribute('aria-pressed',String(suggest));
   const heading=box.querySelector('h3');
   heading.textContent=f.title;
   if(!proof&&suggest&&d.company&&f.title.endsWith(' | '+d.company)){
    heading.textContent=f.title.slice(0,-d.company.length-3);
    el(heading,'small',d.company,'mockBrand');
   }
   box.querySelector('p').textContent=f.description;
   const call=box.querySelector('span');call.textContent=f.cta||'';call.hidden=!f.cta;
   if(proof){
    if(f.cta)call.textContent='Kontaktbutton · «'+f.cta+'»';
    $('directCopy').hidden=!suggest;
    set('directLabel','Kopieren');
   }
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&box.animate)box.animate([{opacity:.35,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:200,easing:'ease-out'});
 }
 before.onclick=()=>show(false);after.onclick=()=>show(true);show(true);
}
for(const btn of all('[data-pick]')){
 btn.onclick=()=>{
  const [name,oldTitle,oldDesc,title,description,cta]=examples[Number(btn.dataset.pick)];
  const photo=btn.querySelector('img').src;
  $('samplePhoto').src=photo;set('sampleTitle',name);
  buildScreen($('sampleScreen'),$('glimpse'),{photo,host:'Musterbetrieb · '+name,before:{title:oldTitle,description:oldDesc},after:{title,description,cta}});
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
 const states=['ok','review','info'],colors=['#115446','#b7522d','#b6c8bd'];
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
 set('brief',total+' Punkte geprüft');
 const hero=$('sectorPhoto');
 hero.alt=d.photoAlt+' · Symbolbild';set('pictureNote','Symbolbild');
 hero.onerror=()=>{hero.onerror=null;hero.src='am-laptop.jpg';hero.alt='Arbeit am Laptop · Symbolbild'};
 hero.src=d.photo;
 buildScreen($('reportScreen'),$('vorschau'),d);makePlan(d);
 set('leadFinding',d.priorities[0].focus);set('draftLabel',d.contactDraft?'Entwurf für den Kontakt':d.before.title===d.after.title&&d.before.description===d.after.description?'Text beibehalten':'Textvorschlag');
 set('offerLine',d.offer.summary);$('conditions').open=false;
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
  el(node,'small',d.host);el(node,'h3',f.title);el(node,'p',f.description);
  if(f.cta)el(node,'p','Kontaktbutton · «'+f.cta+'»','suggestedBtn');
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
 set('offerName',o.name);set('offerFor',d.host);set('why',o.reason);
 $('offerItems').textContent='';o.items.forEach(t=>el($('offerItems'),'li',t));
 set('terms',o.terms);$('talkWa').href=o.wa;$('talkMail').href=o.mail;
 $('monthlyEmail').href='mailto:sepp@salisepp.ch?subject='+encodeURIComponent('Laufende Betreuung · '+d.host)+'&body='+encodeURIComponent('Hoi Sepp, ich interessiere mich für die Betreuung von '+d.host+' für CHF 990 pro Monat. Bitte sende mir die Offerte.');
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
 address:'Gib deine Webadresse ein, zum Beispiel salisepp.ch.',
 blocked:'Die Website blockiert den automatischen Abruf. Du kannst direkt eine persönliche Prüfung anfragen.',
 redirect:'Die Website leitet weiter. Kopiere die Adresse aus dem Browser, nachdem die Seite geladen hat.',
 limit:'Die Startseite überschreitet die Grösse für den automatischen Check. Frage eine persönliche Prüfung an.',
 html:'Diese Adresse liefert keine Webseite. Gib die Adresse der Startseite ein.',
 dynamic:'Der Quelltext enthält zu wenig Text für einen automatischen Report. Frage eine persönliche Prüfung an.',
 unavailable:'Die Startseite ist über HTTPS nicht erreichbar. Kontrolliere die Schreibweise der Webadresse.',
 busy:'Zu viele Anfragen in kurzer Zeit. Versuche es in einer Minute erneut.',
 offline:'Der Abruf ist fehlgeschlagen. Starte die Prüfung erneut oder nutze den Selbstcheck.'
};
let report=null,running=false;
function problem(code,host){
 $('progressMsg').hidden=true;
 $('errorBox').hidden=false;set('errorMsg',why[code]||why.offline);
 $('help').hidden=!host||code==='address';
 $('help').href='mailto:sepp@salisepp.ch?subject='+encodeURIComponent('Persönlicher Website-Check')+'&body='+encodeURIComponent('Hoi Sepp, ich möchte '+host+' persönlich mit dir prüfen. Wann hast du Zeit?');
 if(code==='address')$('webaddress').focus();
}
async function scan(){
 if(running)return;
 const host=inputHost($('webaddress').value);
 if(!host)return problem('address','');
 running=true;$('errorBox').hidden=true;
 $('webaddress').value=host;personalise();
 $('progressMsg').hidden=false;
 const buttons=['analyse','manualStart','peerStart','example','openDossier','webaddress'];
 buttons.forEach(k=>$(k).disabled=true);all('[data-pick]').forEach(btn=>btn.disabled=true);
 $('seoForm').setAttribute('aria-busy','true');
 set('progressMsg','SEO-Check für '+host+' läuft …');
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
 document.body.classList.remove('hasReport');$('webaddress').value='';personalise();$('ask').href='#kontakt';$('webaddress').focus({preventScroll:true});window.scrollTo(0,0);checkRail();
};
function personalise(){
 const host=inputHost($('webaddress').value).replace(/^www\./,'');
 const button=$('openDossier');
 set('owner',host||'salisepp.ch');
 $('owner').classList.toggle('longDomain',host.length>25);
 $('owner').title=host;
 button.toggleAttribute('data-personal',!!host);
 set('openLabelText',host?'Gratis prüfen':'Beispiel ansehen');
 button.setAttribute('aria-label',host?'SEO-Check für '+host+' starten':'Beispielreport für salisepp.ch öffnen');
}
$('webaddress').addEventListener('input',()=>{
 $('errorBox').hidden=true;
 personalise();
});
$('openDossier').onclick=()=>{if(inputHost($('webaddress').value))scan();else $('example').click()};
personalise();
$('directCopy').onclick=$('copyText').onclick=async()=>{
 if(!report)return;
 const t=[report.after.title,report.after.description,report.after.cta].join('\n\n');
 try{await navigator.clipboard.writeText(t);set('copyText','Vorschlag kopiert');set('directLabel','Kopiert');setTimeout(()=>{set('copyText','Vorschlag kopieren');set('directLabel','Kopieren')},2500)}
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
  if(!loading)loading=Promise.all([loadScript('pdf-1.17.1.js'),loadScript('bericht-pdf.js?v=edition1')]);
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
