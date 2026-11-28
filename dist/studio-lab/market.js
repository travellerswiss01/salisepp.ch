(() => {
'use strict';
const doc=document, langs=(navigator.languages?.length?navigator.languages:[navigator.language||'de-CH']);
const lang=doc.documentElement.lang.split('-')[0];
const regionGroups={
 EUR:'AT BE HR CY EE FI FR DE GR IE IT LV LT LU MT NL PT SK SI ES AD MC SM VA ME XK',CHF:'CH LI',USD:'US EC SV PA TL PR GU VI AS MP',GBP:'GB',MAD:'MA',MXN:'MX',CAD:'CA',AUD:'AU',NZD:'NZ',JPY:'JP',CNY:'CN',INR:'IN',BRL:'BR',ARS:'AR',CLP:'CL',COP:'CO',PEN:'PE',CRC:'CR',UYU:'UY',PYG:'PY',BOB:'BO',GTQ:'GT',HNL:'HN',NIO:'NI',DOP:'DO',SAR:'SA',AED:'AE',QAR:'QA',OMR:'OM',KWD:'KW',BHD:'BH',JOD:'JO',ILS:'IL',EGP:'EG',TND:'TN',DZD:'DZ',TRY:'TR',ZAR:'ZA',KES:'KE',NGN:'NG',GHS:'GH',XOF:'SN CI BJ BF GW ML NE TG',XAF:'CM CF TD CG GQ GA',UGX:'UG',TZS:'TZ',RWF:'RW',SGD:'SG',MYR:'MY',THB:'TH',IDR:'ID',PHP:'PH',VND:'VN',KRW:'KR',TWD:'TW',HKD:'HK',PKR:'PK',BDT:'BD',LKR:'LK',NPR:'NP',SEK:'SE',NOK:'NO',DKK:'DK',PLN:'PL',CZK:'CZ',HUF:'HU',RON:'RO',ISK:'IS',UAH:'UA',GEL:'GE',AMD:'AM',RSD:'RS',BAM:'BA',ALL:'AL',MKD:'MK',MDL:'MD',KZT:'KZ',UZS:'UZ',AZN:'AZ',IQD:'IQ',MUR:'MU',SCR:'SC'};
const regionToCurrency=Object.fromEntries(Object.entries(regionGroups).flatMap(([c,rs])=>rs.split(' ').map(r=>[r,c])));
const allowed=new Set(Object.keys(regionGroups));
const chosenRegion=langs.map(s=>{try{return new Intl.Locale(s).region}catch{return ''}}).find(s=>s&&regionToCurrency[s]);
function stored(){try{return localStorage.getItem('salisepp-display-currency')}catch{return null}}
let currency=allowed.has(stored())?stored():regionToCurrency[chosenRegion]||'CHF', generation=0, activeRate=null;
const cc=[...doc.querySelectorAll('[data-currency]')], quote=[...doc.querySelectorAll('[data-quote-currency]')];
const statuses=[...doc.querySelectorAll('[data-fx-status]')];
const diction=({
de:['CHF ist die Preisbasis.','Nur Richtwert. Referenzkurs vom','Kein aktueller Kurs verfügbar. Preise bleiben in CHF.'],
en:['CHF is the base currency.','Estimate only. Reference rate dated','Current rate unavailable. Prices remain in CHF.'],
fr:['Prix de base en CHF.','Estimation. Taux de référence du','Taux indisponible. Les prix restent en CHF.'],
it:['Prezzi base in CHF.','Stima. Cambio di riferimento del','Cambio non disponibile. I prezzi restano in CHF.'],
es:['Los precios base están en CHF.','Importe orientativo. Tipo de referencia del','Tipo no disponible. Los precios siguen en CHF.'],
ar:['الأسعار الأساسية بالفرنك السويسري.','قيمة تقديرية. سعر الصرف المرجعي بتاريخ','سعر الصرف غير متاح. تبقى الأسعار بالفرنك السويسري.'],
pt:['Os preços base são em CHF.','Estimativa. Taxa de referência de','Taxa indisponível. Os preços permanecem em CHF.'],
tr:['Temel fiyatlar CHF cinsindendir.','Yaklaşık tutar. Referans kur tarihi:','Güncel kur bulunamadı. Fiyatlar CHF olarak gösterilir.']
})[lang]||[];
const nodes=[...doc.querySelectorAll('[data-chf]')].map(el=>({val:Number(el.dataset.chf),local:el.querySelector('.ss-local')}));
for(const el of doc.querySelectorAll('.package-cost .offer-price,.larger-projects article strong')){
 const hit=el.textContent.match(/CHF\s+([0-9’'.,]+)/);
 if(!hit)continue;
 const val=Number(hit[1].replace(/[^0-9]/g,''));
 const local=doc.createElement('span');local.className='ss-local';local.hidden=true;el.after(local);nodes.push({val,local});
}
const calc=doc.getElementById('kosten-preis'), calcLocal=doc.getElementById('kosten-local');
function dateLabel(s){try{return new Intl.DateTimeFormat(doc.documentElement.lang,{timeZone:'UTC'}).format(new Date(s+'T00:00:00Z'))}catch{return s}}
function fmt(n,c,approx=false){
 const opt={style:'currency',currency:c,currencyDisplay:'code'};if(approx){opt.minimumFractionDigits=0;opt.maximumFractionDigits=0}
 return new Intl.NumberFormat(doc.documentElement.lang,opt).format(n);
}
function draw(){
 for(const {val,local} of nodes){if(!local)continue;local.hidden=currency==='CHF'||!activeRate;local.textContent=local.hidden?'':'≈ '+fmt(val*activeRate.rate,currency,true)}
 if(calc&&calcLocal){
  const hit=calc.textContent.match(/CHF\s+([0-9’'.,]+)/);
  calcLocal.hidden=!hit||currency==='CHF'||!activeRate;
  calcLocal.textContent=calcLocal.hidden?'':'≈ '+fmt(Number(hit[1].replace(/[^0-9]/g,''))*activeRate.rate,currency,true);
 }
}
if(calc&&typeof MutationObserver==='function')new MutationObserver(draw).observe(calc,{childList:true,characterData:true,subtree:true});
const displayCodes=[...allowed].sort();
let names;try{names=new Intl.DisplayNames([doc.documentElement.lang],{type:'currency',fallback:'code'})}catch{}
for(const el of [...cc,...quote]){
 for(const c of displayCodes)if(c!=='CHF')el.add(new Option(c+' · '+(names?.of(c)||c),c));
 el.value=currency;
}
function accepted(v,c){return v?.base==='CHF'&&v.quote===c&&Number.isFinite(v.rate)&&v.rate>0&&/^\d{4}-\d\d-\d\d$/.test(v.date)&&Date.now()-Date.parse(v.date)<8*86400000&&Date.parse(v.date)<=Date.now()+86400000}
async function get(url){
 const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),4500);
 try{const r=await fetch(url,{signal:ac.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error('rate');return await r.json()}finally{clearTimeout(timer)}
}
let snapshot;
async function fetchRate(c){
 try{const r=await get('https://api.frankfurter.dev/v2/rate/CHF/'+c);if(accepted(r,c))return r}catch{}
 try{
  snapshot??=get('/studio-lab/fx-snapshot.json').catch(()=>null);
  const data=await snapshot, point=data?.[c];
  const r={rate:point?.[0],date:point?.[1],base:'CHF',quote:c};
  if(accepted(r,c))return r;
 }catch{}
 return null;
}
function showStatus(value){for(const e of statuses)e.textContent=value}
async function refresh(){
 const id=++generation,c=currency;activeRate=null;draw();
 if(c==='CHF'){showStatus(diction[0]||'CHF');return}
 showStatus((diction[0]||'CHF')+' · '+c);
 const r=await fetchRate(c);if(id!==generation)return;
 activeRate=r;draw();
 showStatus(r?(diction[1]||'Reference rate')+' '+dateLabel(r.date)+' · CHF':(diction[2]||'CHF'));
}
cc.forEach(e=>e.addEventListener('change',()=>{
 if(!allowed.has(e.value))return;
 currency=e.value;for(const f of cc)f.value=currency;
 for(const q of quote)if(!q.dataset.independent)q.value=currency;
 try{localStorage.setItem('salisepp-display-currency',currency)}catch{}
 refresh();
}));
quote.forEach(e=>e.addEventListener('change',()=>{e.dataset.independent='yes'}));
function referenceCap(value,c){
 const digits=new Intl.NumberFormat('en',{style:'currency',currency:c}).resolvedOptions().maximumFractionDigits;
 const unit=10**digits;
 const scaled=value*unit;
 if(!(scaled>=1&&Number.isFinite(scaled)&&value<=1e9))return null;
 return Math.floor((scaled+1e-7)*9/10)/unit;
}
for(const box of doc.querySelectorAll('[data-guarantee]')){
 const form=box.querySelector('form'), result=box.querySelector('[role=status]'), link=box.querySelector('.ss-quote-mail');
 const base=link.href;
 function reset(){result.hidden=true;result.textContent='';link.href=base}
 form.addEventListener('input',reset);
 form.addEventListener('change',reset);
 for(const e of cc)e.addEventListener('change',reset);
 form.addEventListener('submit',e=>{
  e.preventDefault();reset();
  const n=Number(form.elements.namedItem('amount').value), c=form.elements.namedItem('quoteCurrency').value;
  const cap=allowed.has(c)?referenceCap(n,c):null;
  result.hidden=false;
  if(cap===null||!form.elements.namedItem('comparable').checked){result.textContent=box.dataset.error;return}
  const formatted=fmt(cap,c);
  result.textContent=box.dataset.result+' '+formatted;
  const body=box.dataset.email+' '+fmt(n,c)+'\n'+box.dataset.email2+' '+formatted+'\n\n'+box.dataset.email3+'\n';
  link.href=base+'&body='+encodeURIComponent(body);
 });
}
refresh();
})();
