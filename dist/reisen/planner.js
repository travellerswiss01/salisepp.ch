/* Salisepp's local DE-CH search planner. No accounts, network, or API keys. */
(() => {
  'use strict';
  const fold = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const catalog = [
    ['London','Grossbritannien','Museen und Spaziergänge entlang der Themse.','stadt','london'],
    ['Málaga','Spanien','Meer, Altstadt und Hafen.','meer', 'malaga|andalusien'],
    ['Nizza','Frankreich','Küste und Altstadt lassen sich zu Fuss kombinieren.','meer','nizza|nice'],
    ['Valencia','Spanien','Stadtviertel und ein Tag am Stadtstrand.','meer','valencia'],
    ['Lissabon','Portugal','Stadt am Tejo mit Bahnverbindung an die Küste.','stadt','lissabon|lisbon|lisboa'],
    ['Porto','Portugal','Altstadt, Douro und Atlantikküste.','stadt','porto'],
    ['Mailand','Italien','Museen, Architektur und Anreise per Bahn.','stadt','mailand|milano|milan'],
    ['Innsbruck','Österreich','Stadt und Berglandschaft in einem Reiseziel.','berge','innsbruck'],
    ['Luzern','Schweiz','See, Berge und kurze Wege in der Altstadt.','berge','luzern|lucerne'],
    ['Nador','Marokko','Lagune und Mittelmeerküste.','meer','nador'],
    ['Marrakesch','Marokko','Märkte und Architektur in der Medina.','stadt','marrakesch|marrakech'],
    ['Barcelona','Spanien','Architektur und Strand in einer Stadt.','meer','barcelona'],
    ['Rom','Italien','Antike Stätten und Stadtviertel am Tiber.','stadt','rom|rome|roma'],
    ['Dubai','Vereinigte Arabische Emirate','Stadt und Küste am Persischen Golf.','meer','dubai'],
    ['Paris','Frankreich','Museen und Spaziergänge entlang der Seine.','stadt','paris'],
    ['Tokio','Japan','Stadtviertel und gute Bahnverbindungen.','stadt','tokio|tokyo']
  ];
  const url = (base, params) => base + '?' + new URLSearchParams(params);
  const link = (label,url) => ({label,url});
  const iso = date => date.toISOString().slice(0,10);
  const dateObj = str => new Date(str + 'T12:00:00Z');
  const shift = (str,days) => {const date = dateObj(str);date.setUTCDate(date.getUTCDate()+days);return iso(date);};
  const valid = str => /^\d{4}-\d{2}-\d{2}$/.test(str) && Number.isFinite(+dateObj(str)) && iso(dateObj(str)) === str;
  const swissToday = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zurich',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const niceDate = str => new Intl.DateTimeFormat('de-CH',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(dateObj(str));
  const sources = [link('EDA · Einreise und Reisehinweise','https://www.eda.admin.ch/de/reisen-ins-ausland')];
  const empty = message => ({title:'Eine Angabe fehlt',summary:message,origin:'',budget:null,start:'',end:'',destinations:[],notes:[message],sources:[]});
  function place(text,preposition) {
    const after = new RegExp('(?:^|\\s)(?:'+preposition+')\\s+','iu').exec(text);
    if (!after) return '';
    const fragment = text.slice(after.index+after[0].length);
    const stop = /\s+(?=(?:aus|nach|ab|von|vom|bis|für|fuer|mit|zum|zur|zumindest|über|ohne|nächste\w*|kommende\w*|heute|morgen|ans|ins|aufs|an die|an den|fürs|zwischen|am\s+\d|im\s+(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)|und|budget|maximal|unter|max|fliegen|fahren|reisen|starten|direkt|für|for|to|on|at|with)\b|\d)/iu;
    const value = fragment.split(stop)[0].split(/[,.!?;:\n]/)[0].trim();
    return /^[\p{L}][\p{L}’' -]{0,69}$/u.test(value) ? value : '';
  }
  const monthNames = 'januar|februar|marz|maerz|april|mai|juni|juli|august|september|oktober|november|dezember';
  function parseDates(text,today) {
    const months=['januar','februar','marz','april','mai','juni','juli','august','september','oktober','november','dezember'];
    const monthNumber = value => /^\d+$/.test(value) ? Number(value) : months.indexOf(value.replace('maerz','marz'))+1;
    const isoDate = (day,month,year) => [year,String(month).padStart(2,'0'),String(day).padStart(2,'0')].join('-');
    const parts=[];
    const expanded=text.replace(/\b(\d{1,2})\.?\s*(?:–|—|-|bis)\s*(\d{1,2})\.\s*(\d{1,2}\.|[a-z]+)(?!\w)/g,'$1. $3 – $2. $3');
    const re = new RegExp('\\b(\\d{4}-\\d{2}-\\d{2})\\b|\\b(\\d{1,2})\\.\\s*(\\d{1,2}|'+monthNames+')(?:\\.?\\s*(\\d{4})\\b)?\\.?','g');
    for (const match of expanded.matchAll(re)) {
      if (match[1]) {
        const [year,month,day]=match[1].split('-').map(Number);
        parts.push({year,month,day});
      } else {
        parts.push({day:Number(match[2]),month:monthNumber(match[3]),year:Number(match[4])||null});
      }
    }
    if (!parts.length) return [];
    const first=parts[0], second=parts[1];
    if (!first.year) {
      first.year = second?.year ? second.year-Number(first.month>second.month) : Number(today.slice(0,4));
      if (!second?.year && isoDate(first.day,first.month,first.year)<today) first.year++;
    }
    if (second && !second.year) second.year=first.year+Number(second.month<first.month);
    return parts.map(({day,month,year})=>isoDate(day,month,year));
  }
  function plan(input, options={}) {
    const raw = String(input || '').trim().slice(0,1200);
    const text = fold(raw);
    if (!raw && !options.destination && !options.origin) return empty('Nenne einen Abreiseort und ein Ziel oder einen Reisewunsch.');
    const knownTopic = /reis|flug|ferien|urlaub|stadt|stadte|meer|strand|berg|bahn|zug|budget|chf|nach |hotel|wochenende|sonne|wandern|kultur/.test(text);
    if (!knownTopic && !options.destination && !catalog.some(d=>new RegExp('\\b(?:'+d[4]+')\\b').test(text))) return empty('Wohin zieht es dich? Nenne eine Stadt oder ein Thema wie Meer, Berge oder Kultur.');
    const today = swissToday();
    const notes = [];
    const givenOrigin = options.origin || place(raw,'von|Von|ab|Ab|from|From');
    if (!givenOrigin && /\b(?:von|ab|from)\s+(?!\d)/i.test(raw)) return empty('Welcher Ort ist dein Startpunkt? Nenne ihn bitte mit «ab», zum Beispiel «ab Zürich».');
    const origin = givenOrigin || 'Zürich';
    if (!givenOrigin) notes.push('Zürich als Startpunkt angenommen.');
    const amount = "(\\d{1,3}(?:[’' ]\\d{3})+(?:[.,]\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)";
    const parsedAmount = text.match(new RegExp(amount+'\\s*(?:chf|franken|fr\\.)'))?.[1] || text.match(new RegExp('(?:chf|budget|maximal|max\\.)\\s*'+amount))?.[1];
    const budget = options.budget || parsedAmount ? Number(String(options.budget || parsedAmount).replace(/[’' ]/g,'').replace(',','.')) : null;
    if (budget !== null && (!Number.isFinite(budget) || budget <= 0)) return empty('Bitte gib einen positiven Budgetbetrag in CHF an.');
    if (/\beur\b|€|\busd\b|\$/.test(text) && !options.budget) return empty('Bitte rechne dein Budget in CHF um und gib den Betrag mit CHF an.');
    const dateText=text.replace(new RegExp(amount+'\\s*(?:chf|franken|fr\\.)|(?:chf|budget|maximal|max\\.)\\s*'+amount,'g'),'');
    const dates = parseDates(dateText,today);
    if (dates.length > 2) return empty('Bitte gib genau ein Reisedatum oder einen Zeitraum mit Abreise und Rückreise an.');
    let start = options.start || dates[0], end = options.end || dates[1];
    if (!start) {
      const weekday = (dateObj(today).getUTCDay()+6)%7;
      if (/nachste woche|kommende woche|next week/.test(text)) start=shift(today,7-weekday);
      else if (/wochenende|weekend/.test(text)) start=shift(today,(5-weekday+7)%7);
      else if (/ubermorgen/.test(text)) start=shift(today,2);
      else if (/heute/.test(text)) start=today;
      else if (/morgen/.test(text)) start=shift(today,1);
      else if (new RegExp('\\b(?:'+monthNames+')\\b|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|ostern|weihnacht|silvester|\\d{1,2}/\\d{1,2}|\\b(?:am|vom|bis zum)\\s+\\d','i').test(text)) return empty('Welche Reisedaten meinst du genau? Gib Abreise und Rückreise an, zum Beispiel 14. bis 18. Mai.');
      else {start=shift(today,7);notes.push('Ohne Reisedatum beginnt der Suchvorschlag in sieben Tagen.');}
    }
    if (!valid(start) || start < today) return empty('Bitte gib ein gültiges zukünftiges Abreisedatum an, z. B. im Format JJJJ-MM-TT.');
    const duration = text.match(/\b(\d+)\s*(nacht|nacht[e]?|tage?)/);
    if (!end) {
      const nights = duration ? Number(duration[1]) - Number(duration[2].startsWith('tag')) : /wochenende|weekend/.test(text) ? 1 : 3;
      if (nights < 1 || nights > 365) return empty('Wähle für diese Suche eine Reise mit 1 bis 365 Übernachtungen.');
      end=shift(start,nights);
      if (!duration) notes.push(nights+' '+(nights===1?'Nacht':'Nächte')+' als Vorschlag für die Suche.');
    }
    if (!valid(end) || end <= start) return empty('Die Rückreise muss nach der Abreise liegen. Prüfe bitte die beiden Reisedaten.');
    const group = Number(options.travelers || text.match(/\b(\d+)\s*(?:personen|erwachsene|reisende)/)?.[1] || 1);
    if (!Number.isInteger(group) || group<1 || group>30) return empty('Gib für die Suche zwischen 1 und 30 Erwachsene an.');
    const explicit = options.destination || place(raw,'nach|Nach|to|To');
    const region = explicit && catalog.some(d=>fold(d[1])===fold(explicit));
    let picks = catalog.filter(d=>new RegExp('\\b(?:'+d[4]+')\\b').test(fold(explicit || raw)) && fold(d[0]) !== fold(origin));
    if (explicit && !region && !picks.length) picks=[[explicit,'','Von dir gewähltes Ziel.','', '']];
    if (!picks.length) {
      const theme = /meer|strand|sonne|beach|kuste/.test(text)?'meer':/berg|wandern|natur|ski/.test(text)?'berge':'stadt';
      const country = catalog.find(d=>fold(explicit || text).includes(fold(d[1])))?.[1];
      picks = catalog.filter(d=>(country?d[1]===country:d[3]===theme) && fold(d[0])!==fold(origin)).slice(0,3);
    }
    const rail = /\b(?:zug|bahn|ga|interrail)\b/.test(text);
    const fareObservations=rail ? [] : (globalThis.ReisePreise?.current() || []);
    const destinations = picks.map(([name,country,reason])=>{
      const location = [name,country].filter(Boolean).join(', ');
      const query = 'Flights from '+origin+' to '+name+' on '+start+' returning '+end+' for '+group+' adults';
      const flight = link('Flüge prüfen',url('https://www.google.com/travel/flights',{q:query,hl:'de',curr:'CHF'}));
      const train = link('ÖV-Route prüfen',url('https://www.google.com/maps/dir/',{api:1,origin,destination:location,travelmode:'transit'}));
      const hotels = link('Unterkünfte prüfen',url('https://www.booking.com/searchresults.de.html',{ss:location,checkin:start,checkout:end,group_adults:group,no_rooms:1,selected_currency:'CHF'}));
      const links=rail?[train,hotels]:[flight,hotels,train];
      if (/wetter|regen|sonnenstunden|temperatur|klima/.test(text)) links.push(link('Wetter prüfen',url('https://www.google.com/search',{q:'Wetter '+location+' '+start+' '+end})));
      if (/aktivit|sehensw|ausflug|museum|kultur/.test(text)) links.push(link('Aktivitäten auf der Karte',url('https://www.google.com/maps/search/',{api:1,query:'Sehenswürdigkeiten '+location})));
      const routeFares=fareObservations.filter(f=>fold(f.origin)===fold(origin) && fold(f.city)===fold(name));
      const exact=group===1 && routeFares.find(f=>f.start===start && f.end===end);
      if (exact) {
        const observed='Ab '+exact.price+' CHF für den Hin- und Rückflug einer Person. '+exact.source+' · '+exact.providerTime+'. Heutige Verfügbarkeit offen.';
        links.push(link('Quelle des Flugpreises',exact.href));
        return {name,reason:reason+' '+observed,links,quote:exact};
      }
      if (routeFares.some(f=>f.start!==start || f.end!==end)) links.push(link('Weitere Angebote ansehen','#angebote'));
      return {name,reason,links};
    });
    notes.push('Beim Anbieter prüfst du die aktuelle Verfügbarkeit, Reisedaten, Personenzahl, Gepäck und Gesamtpreis.');
    const nights = Math.round((dateObj(end)-dateObj(start))/86400000);
    if(budget) notes.push('Dein Gesamtbudget entspricht '+new Intl.NumberFormat('de-CH',{maximumFractionDigits:2}).format(budget/group)+' CHF pro Person für die ganze Reise.');
    const planSources=[...sources];
    const swissAirports=['Zürich','Basel','Genf'];
    if (!rail && swissAirports.some(city=>fold(city)===fold(origin)) && destinations[0]) {
      const first=destinations[0].name;
      for (const airport of swissAirports.filter(city=>fold(city)!==fold(origin))) {
        const q='Flights from '+airport+' to '+first+' on '+start+' returning '+end+' for '+group+' adults';
        planSources.push(link('Ab '+airport+' nach '+first,url('https://www.google.com/travel/flights',{q,hl:'de',curr:'CHF'})));
      }
    }
    return {title:picks.length===1?'Dein Suchplan für '+picks[0][0]:'Deine Reiseideen',summary:'Ab '+origin+' · '+niceDate(start)+' – '+niceDate(end)+' · '+nights+' '+(nights===1?'Nacht':'Nächte')+' · '+group+' '+(group===1?'Person':'Personen')+(budget?' · '+budget+' CHF Budget':''),origin,budget,start,end,group,destinations,notes,sources:planSources};
  }
  globalThis.Salisepp = Object.assign(globalThis.Salisepp || {}, {plan});
})();
