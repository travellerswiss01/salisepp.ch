'use strict';
const atlasCountries={Grossbritannien:['vereinigtes-koenigreich','United Kingdom'],
 Portugal:['portugal','Portugal'],Italien:['italien','Italy'],Marokko:['marokko','Morocco'],Spanien:['spanien','Spain'],
 Brasilien:['brasilien','Brazil'],Japan:['japan','Japan'],Südafrika:['suedafrika','South Africa'],USA:['vereinigte-staaten-von-amerika','United States'],Australien:['australien','Australia']
};
const forecastCache=new Map();
const swissTime=value=>new Intl.DateTimeFormat('de-CH',{timeZone:'Europe/Zurich',dateStyle:'short',timeStyle:'short'}).format(new Date(value));
function atlasForecastUrl(p){return 'https://api.met.no/weatherapi/locationforecast/2.0/compact?'+new URLSearchParams({lat:p.lat,lon:p.lon});}
async function requestForecast(p){
 const cached=forecastCache.get(p.name);if(cached&&cached.expiry>Date.now())return cached;
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),9000);
 try{
  const response=await fetch(atlasForecastUrl(p),{signal:ctl.signal,credentials:'omit'});
  if(!response.ok)throw Error('Weather service '+response.status);
  const data=await response.json(),meta=data.properties.meta;
  const future=data.properties.timeseries.filter(x=>Date.parse(x.time)>=Date.now()-3600000);
  if(!future.length||!Number.isFinite(Date.parse(meta.updated_at))||!Number.isFinite(future[0].data.instant.details.air_temperature))throw Error('Incomplete forecast');
  const expiry=Date.parse(response.headers.get('expires'));
  const record={temp:future[0].data.instant.details.air_temperature,time:future[0].time,model:meta.updated_at,fetched:new Date().toISOString(),expiry:Number.isFinite(expiry)?Math.max(expiry,Date.now()+60000):Date.now()+1800000};
  forecastCache.set(p.name,record);return record;
 }finally{clearTimeout(timer);}
}
function renderAtlasLayer(layer,p){
 const panel=el('atlas-info');panel.replaceChildren();if(!p&&layer==='deals'){panel.append(link('Andere Sparangebote ansehen','#angebote'));return;}if(!p||['all','saved','visited'].includes(layer))return;
 const [slug,countryEnglish]=atlasCountries[p.country];
 const heading=tag('strong',p.name+' · '+p.country),copy=tag('p'),actions=tag('div',null,'actions');
 panel.append(heading,copy,actions);
 const add=(name,url)=>actions.append(link(name,url));
 const fare=window.ReisePreise.current().filter(f=>f.city===p.name).sort((a,b)=>a.price-b.price)[0];
 function showFare(){if(!fare)return;const text=tag('p','Ab '+fare.price+' CHF hin und zurück pro Person · '+fare.origin+' → '+fare.city+' · '+fare.start+' bis '+fare.end+'. '+fare.providerTime+'. Quelle eingesehen '+swissTime(fare.readAt)+' Uhr (Schweiz). Verfügbarkeit offen.');panel.insertBefore(text,actions);add(fare.source+' · Preisquelle',fare.href);}
 const route='https://www.google.com/travel/flights?'+new URLSearchParams({q:'Flights from Zurich to '+p.name,hl:'de',curr:'CHF'});
 switch(layer){
  case 'deals':
   copy.textContent='Die Karte zeigt Ziele mit einer Flugpreisbeobachtung innerhalb des Prüfzeitraums. Die Auswahl ist nach dem niedrigsten beobachteten Preis sortiert. Reisetage und Abflughäfen können abweichen.';showFare();
   add('Preisbeobachtungen ansehen','#angebote');add('Flüge nach '+p.name,route);break;
  case 'flights':
   copy.textContent='Flugsuche ab Zürich in CHF. Der Anbieter zeigt den Preis für die gewählten Reisedaten.';
   showFare();add('Aktuelle Preise für '+p.name,route);break;
  case 'costs':
   copy.textContent='Länderwerte als Orientierung für Essen, Transport und Alltag. Numbeo basiert auf Nutzerangaben. Prüfe Datenstand und regionale Unterschiede an der Quelle.';
   add('Numbeo · '+p.country,'https://www.numbeo.com/cost-of-living/country_result.jsp?'+new URLSearchParams({country:countryEnglish}));break;
  case 'budget':
   copy.textContent='Trage die Preise für Anreise, Unterkunft und weitere Ausgaben ein. Der Rechner zeigt, wie viel von deinem Reisebudget übrig bleibt.';
   add('Kosten zusammenrechnen','budget');add('Anreise nach '+p.name,route);break;
  case 'entry':
   copy.textContent='Das Länderprofil des EDA verweist auf zuständige Stellen für die Einreise. Prüfe die Bedingungen für deinen Pass, Aufenthaltszweck und Reisetag.';
   add('EDA-Länderprofil · '+p.country,'https://www.eda.admin.ch/de/land-'+slug);break;
  case 'advice':
   copy.textContent='Lies beim EDA die aktuellen Reisehinweise und den angegebenen Stand für dein Reiseziel.';
   add('EDA-Reisehinweise · '+p.country,'https://www.eda.admin.ch/de/reisehinweise-fuer-'+slug);break;
  case 'weather':{
   copy.textContent='Kurzfristige Prognose für '+p.name+'. Beim Abruf erhält MET Norway deine IP-Adresse und die Koordinaten dieses Reiseziels.';
   const status=tag('p');status.setAttribute('role','status');
   const fetchButton=button('Wetter jetzt laden',async()=>{
    fetchButton.disabled=true;status.textContent='Prognose wird geladen …';
    try{const item=await requestForecast(p);
     status.textContent=item.temp.toLocaleString('de-CH')+' °C prognostiziert für '+swissTime(item.time)+' Uhr. Modellstand '+swissTime(item.model)+' Uhr · abgerufen '+swissTime(item.fetched)+' Uhr (Schweizer Zeit).';}
    catch{status.textContent='Wetterdienst nicht erreichbar oder keine aktuelle Prognose verfügbar. Öffne die Quelle oder versuche es erneut.';}
    finally{fetchButton.disabled=false;}
   },'primary');
   actions.append(fetchButton);add('MET Norway · Rohdaten',atlasForecastUrl(p));add('Weltbank · historisches Länderklima','https://climateknowledgeportal.worldbank.org/country/'+countryEnglish.toLowerCase().replaceAll(' ','-')+'/climate-data-historical');
   panel.append(status,link('Wetterdaten © MET Norway · CC BY 4.0','https://creativecommons.org/licenses/by/4.0/'));break;
  }
 }
}
