(() => {
  'use strict';
  const date = d => new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zurich'}).format(d);
  const iso = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s;
  const nice = s => new Intl.DateTimeFormat('de-CH',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(s));
  const price = x => 'CHF '+x.toFixed(Number.isInteger(x)?0:2);
  const amount = x => Number.isFinite(x) && x>0 && x<=9999 && Math.abs(x*100-Math.round(x*100))<1e-6;
  const pct = n => Number.isInteger(n) && n>0 && n<=100;
  const sources = {
    sbb:['rail','SBB','Spartageskarte','https://www.sbb.ch/de/angebote/spartageskarte'],
    jungfrau:['rail','Jungfraubahnen','Früh aufs Jungfraujoch','https://www.jungfrau.ch/de-ch/jungfraujoch-top-of-europe/good-morning-ticket/'],
    maag:['local','Zürich Tourismus','Lichthalle MAAG','https://www.zuerich.com/de/besuchen/kultur/lichthalle-maag'],
    wow:['local','Zürich Tourismus','WOW Museum','https://www.zuerich.com/de/besuchen/kultur/wow-museum']
  };
  function parse(rows,now=new Date()){
    const out=[],seen=new Set(),today=date(now);
    if(!Array.isArray(rows)) return out;
    for(const row of rows.slice(0,60)){
      if(!row||!iso(row.checked)||row.checked>today||typeof row.id!=='string'||seen.has(row.id)) continue;
      const {id,checked,discount,chf,start,end}=row;
      const days=(Date.parse(today)-Date.parse(checked))/86400000;
      if(days>=7)continue;
      if(id==='flugtipps'){
        if(days>=2||!Array.isArray(row.links))continue;
        const links=row.links.slice(0,10).filter(item=>item&&iso(item.day)&&item.day<=today&&Date.parse(today)-Date.parse(item.day)<=7*86400000&&Array.isArray(item.cities)&&item.cities.length>0&&item.cities.length<=4&&item.cities.every(n=>['Zürich','Basel','Genf','Schweiz'].includes(n))&&typeof item.url==='string'&&/^https:\/\/(?:(?:www\.)?travelfree\.info|www\.fly4free\.com)\/[a-zA-Z0-9_/-]{1,220}$/.test(item.url)&&new URL(item.url).href===item.url);
        if(links.length){seen.add(id);out.push({id,kind:'flight',checked,links})}
        continue;
      }
      if(id==='zurichcard'){
        if(!Array.isArray(row.places)||row.places.length>30)continue;
        const places=row.places.filter(p=>Array.isArray(p)&&p.length===2&&typeof p[0]==='string'&&/^[\p{L}\p{N} ,–’&.-]{3,75}$/u.test(p[0])&&pct(p[1]));
        if(!places.length)continue;
        seen.add(id);
        out.push({id,source:'Zürich Tourismus',kind:'local',checked,places,title:'Museen mit der Zürich Card',headline:places.length+' Vergünstigungen',href:'https://www.zuerich.com/de/zuerich-card-city-guide-app/zuerich-card',info:'Mit der separat erhältlichen Zürich Card sparst du beim Eintritt. Prüfe Öffnungszeiten, Sonderausstellungen und Ausnahmen vor dem Besuch.'});
        continue;
      }
      if(id==='aktion'){
        const {href,kind,headline,info,title}=row;
        if(!iso(end)||end<today||!['flight','rail','local'].includes(kind))continue;
        if(typeof href!=='string'||!/^https:\/\/(?:www\.)?(?:easyjet\.com|flyedelweiss\.com|helvetic\.com|flychair\.ch|switzerlandtravelcentre\.com|sbb\.ch|jungfrau\.ch|zuerich\.com|bls\.ch|rhb\.ch)\/[a-zA-Z0-9._/-]+$/.test(href)||new URL(href).href!==href||seen.has(href))continue;
        if(![title,headline,info].every(x=>typeof x==='string'&&x.trim()&&x.length<=350&&!/[<>@]|https?:/i.test(x))||title.length>80||headline.length>50)continue;
        seen.add(href);
        out.push({id,source:new URL(href).hostname.replace(/^www\./,''),href,kind,title,checked,headline,info:info+' Aktion bis '+nice(end)+'.'});
        continue;
      }
      if(id==='easyjet'||id==='stc'){
        const air=id==='easyjet';
        if(today>(air?'2027-01-19':'2027-01-31'))continue;
        seen.add(id);
        out.push(air?{id,kind:'flight',source:'easyJet',title:'Zwischen Genf und Grossbritannien',checked,
          href:'https://www.easyjet.com/en/news/airline/story/new-year-new-adventures-easyjet-and-easyjet-holidays-launch-their-big-orange-sale',
          headline:'bis zu 20 % Rabatt',info:'Ausgewählte Flüge von und nach Grossbritannien vom 4. Januar bis 12. Dezember 2027. Bis 19. Januar 2027 um 23.59 Uhr GMT buchen. Genf ist als Ziel genannt. Preise und Plätze ab Genf sind offen.'}
          :{id,kind:'local',source:'Switzerland Travel Centre',title:'Ferien in der Schweiz',checked,
          href:'https://switzerlandtravelcentre.com/de-ch/de/early-bird-rabatt',headline:'5 % mit EARLY27STC',
          info:'Schweizer Pauschalreisen bis 31. Januar 2027 online buchen und vom 1. März bis 31. Dezember 2027 reisen. Code vor der Bezahlung eingeben. Keine reinen Hotelbuchungen, Gutscheine oder Coupon-Pässe. Nicht kombinierbar.'});
        continue;
      }
      if(id==='flight'){
        // Only approved public airline campaigns with a dated primary source.
        if(days>=2||!amount(chf)||!iso(start)||!iso(end)||start<=today||end<=start||!['Zürich','Basel','Genf'].includes(row.origin)||
          !['London','Porto','Barcelona','Málaga','Rom','Lissabon'].includes(row.city)||typeof row.href!=='string'||!/^https:\/\/(www\.)?(flyedelweiss\.com|easyjet\.com|helvetic\.com|flychair\.ch)\/[a-zA-Z0-9_./-]+$/.test(row.href)) continue;
        const source=new URL(row.href).hostname.replace(/^www\./,'');
        out.push({id,source,href:row.href,kind:'flight',title:row.origin+' – '+row.city,origin:row.origin,city:row.city,start,end,checked,price:chf,readAt:checked+'T00:00:00Z',providerTime:'Geprüft am '+nice(checked),headline:'ab '+price(chf),info:nice(start)+' bis '+nice(end)+'. Economy, hin und zurück. Preise pro Person inkl. obligatorischer Gebühren. Aufgabegepäck separat prüfen.'});
        continue;
      }
      if(!Object.hasOwn(sources,id))continue;
      const [kind,source,title,href]=sources[id];
      let headline,info;
      if(id==='sbb'){
        if(!amount(chf)||!amount(row.regular)||row.regular<chf)continue;
        headline='ab '+price(chf);
        info='Einen Tag in der 2. Klasse im GA-Geltungsbereich fahren. Mit Halbtax ab '+price(chf)+', ohne ab '+price(row.regular)+'. Begrenzte Anzahl, 1 Tag bis 6 Monate im Voraus buchen.';
      } else if(id==='jungfrau'){
        if(!amount(chf)||!pct(discount)||!iso(start)||!iso(end)||end<start||end<today)continue;
        headline=discount+' % Rabatt';
        info='Good Morning Ticket ab '+price(chf)+' vom '+nice(start)+' bis '+nice(end)+'. Nur erste Verbindungen, Rückfahrt bis 13.17 Uhr ab Jungfraujoch. Reservation obligatorisch, Zuschläge prüfen. Nicht mit GA oder Halbtax kombinierbar.';
      } else {
        if(!pct(discount))continue;
        headline=discount+' % mit Zürich Card';
        info=(id==='maag'?'Kunstprojektionen in der ehemaligen Industriehalle in Zürich-West.':'Optische Täuschungen und Perspektivwechsel nahe dem Hauptbahnhof.')+' Rabatt nur mit gültiger, separat kostenpflichtiger Zürich Card. Prüfe die Bedingungen für deinen Besuch.';
      }
      seen.add(id);out.push({id,kind,source,title,href,headline,info,checked});
    }
    return out;
  }
  let raw=[];
  const set=rows=>{raw=Array.isArray(rows)?rows:[]};
  const all=()=>parse(raw);
  globalThis.ReisePreise={parse,set,all,date,nice,current:()=>all().filter(x=>x.id==='flight')};
})();
