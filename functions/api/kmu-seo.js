// Only extract public page signals. No assets, linked documents or scripts are loaded.
async function extractPage(response, pageURL) {
  const page = new URL(pageURL);
  const out = {
    title: '', description: '', h1s: [], lang: '', canonical: '', viewport: false, noindex: false,
    ogTitle: '', ogDescription: '', ogImage: false, images: 0, missingAlt: 0, emptyAlt: 0,
    links: 0, internalLinks: 0, phone: false, email: false, contact: false, form: false,
    schema: false, localBusiness: false, business: '', locality: '', serviceHints: [], pages: []
  };
  const names = {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',auml:'ä',Auml:'Ä',ouml:'ö',Ouml:'Ö',uuml:'ü',Uuml:'Ü',szlig:'ss',eacute:'é',egrave:'è',agrave:'à',ndash:'–',mdash:'—',hellip:'…',laquo:'«',raquo:'»',rsquo:'’',lsquo:'‘',bdquo:'„',ldquo:'“',rdquo:'”',middot:'·',shy:''};
  function decode(s) {
    return s.replace(/&(#x[\da-f]{1,6}|#\d{1,7}|[a-z]{2,12});/gi, (whole,code) => {
      if (code[0] !== '#') return Object.hasOwn(names,code) ? names[code] : whole;
      const cp = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2),16) : Number(code.slice(1));
      return cp && cp <= 0x10ffff && !(cp>=0xd800 && cp<=0xdfff) ? String.fromCodePoint(cp) : '';
    });
  }
  function clean(value, max=180) {
    if (typeof value !== 'string') return '';
    const s = decode(value.slice(0,2400)).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069\u00ad]/g,' ')
      .replace(/<[^<>]{0,500}>/g,' ').replace(/[^\s<>@]{1,128}@[^\s<>@]{1,180}/g,' ')
      .replace(/(?:\+|00|\b0)\d(?:[ ().\/-]*\d){7,15}\b/g,' ')
      .replace(/\s+/g,' ').trim();
    return s.length > max ? s.slice(0,max-1).replace(/[\ud800-\udbff]$/,'').trimEnd()+'…' : s;
  }
  const attr=(el,key)=> (el.getAttribute(key)||'').slice(0,2400).trim();
  const url=(raw,base)=>{
    if (!raw) return null;
    try {
      const u=new URL(decode(raw),base);
      return /^https?:$/.test(u.protocol) && !u.username && !u.password ? u : null;
    } catch { return null; }
  };
  const robot=s=>/(?:^|[\s,:;])(?:noindex|none)(?:$|[\s,;])/i.test(s);
  out.noindex=robot(response.headers.get('x-robots-tag')||'');
  const contactWord=/(?:^|[^a-z])(?:kontakt(?:ieren|formular|aufnahme)?|contact(?:ez|o)?|contatt[oi]|anfrag(?:e|en)|termin(?:e|buchung)?|rückruf|booking|reservier(?:ung|en)|offerte)(?:[^a-z]|$)/i;
  const host=u=>u.hostname.toLowerCase().replace(/^www\./,'');
  const localType=/^(?:LocalBusiness|AnimalShelter|ArchiveOrganization|AutomotiveBusiness|Auto(?:BodyShop|Dealer|PartsStore|Rental|Repair|Wash)|Bakery|BankOrCreditUnion|BarOrPub|BeautySalon|BedAndBreakfast|BikeStore|CafeOrCoffeeShop|ClothingStore|Dentist|DryCleaningOrLaundry|Electrician|EmploymentAgency|EntertainmentBusiness|ExerciseGym|FinancialService|Florist|FoodEstablishment|GeneralContractor|GroceryStore|HairSalon|HealthAndBeautyBusiness|HomeAndConstructionBusiness|Hotel|HousePainter|InsuranceAgency|LegalService|LodgingBusiness|MedicalBusiness|MedicalClinic|MovingCompany|Optician|Pharmacy|Physician|Plumber|ProfessionalService|RealEstateAgent|Restaurant|RoofingContractor|SportsActivityLocation|Store|TravelAgency|Winery|AccountingService|Locksmith|DaySpa|VeterinaryCare)$/i;
  let site='',base=page,baseSeen=false,canonicalRaw='',active=null,anchor=null,script=null,ignore=0;
  let jsonBudget=160*1024, nodesLeft=1100;
  const candidates=[],byID=new Map();
  function recordType(type,obj) {
    if (typeof type!=='string' || type.length>130) return;
    const token=type.replace(/^https?:\/\/(?:www\.)?schema\.org\//i,'').replace(/^schema:/i,'');
    if (!/^[a-z][a-z0-9]*$/i.test(token)) return;
    out.schema=true;
    const local=localType.test(token);
    if(local) out.localBusiness=true;
    if(obj && candidates.length<96 && (local||/^(?:organization|corporation|ngo|educationalorganization|medicalorganization|onlinebusiness)$/i.test(token))) candidates.push({obj,local});
  }
  function parseLD(source) {
    let root;
    try {root=JSON.parse(source.trim().replace(/^<!--|-->$/g,''));} catch {return;}
    const queue=[root];
    for(let i=0;i<queue.length && nodesLeft>0;i++){
      const obj=queue[i];
      if(!obj||typeof obj!=='object')continue;
      nodesLeft--;
      if(typeof obj['@id']==='string' && obj['@id'].length<=500 && (obj['@type']||obj.addressLocality))byID.set(obj['@id'],obj);
      const types=obj['@type'];
      if(Array.isArray(types))types.slice(0,12).forEach(t=>recordType(t,obj));
      else recordType(types,obj);
      for(const key in obj) {
        if(queue.length>=1100)break;
        if(key!=='@context' && obj[key] && typeof obj[key]==='object')queue.push(obj[key]);
      }
    }
  }
  const ranked=[];
  function candidate(u,raw) {
    if(!u||u.origin!==page.origin||u.search||u.hash||/[?#%\\]/.test(raw)||raw.startsWith('//'))return;
    const path=u.pathname;
    if(path.length>140||path.replace(/\/$/,'')===page.pathname.replace(/\/$/,'')||
       !/^\/(?:[a-z][a-z0-9_-]{0,47}\/){0,3}[a-z][a-z0-9_-]{0,47}\/?$/i.test(path))return;
    if(/(?:admin|wp-|login|logout|anmeld|abmeld|registr|profil|account|api|cart|checkout|shopware|kundenbereich|portal|konto|warenkorb|reservier|booking|buchung|payment|user|passwort|password|token|storno|abonn|newsletter|confirm|delete|reset|download|subscri|bestell|kasse|cookie|datenschutz|privacy|impressum|terms|private|internal|intranet|auth|abbrechen|remove|unsubscribe|cancel|preview|redirect|sign-in|sign-out|session|secure|sitemap|agb|captcha|\d{5})/i.test(path))return;
    const prior=ranked.find(x=>x.path===path);
    if(prior)return prior;
    const rank=/(?:angebot|leistung|service|produ[ck]t|prestazioni|offres?|solutions?|beratung|sortiment|verkauf|bewertung|kompetenz|formulare-call-to-action|ablauf-zusammenarbeit|angebote|preise|pricing)/i.test(path)?3:
      contactWord.test(path)?2:/(?:ueber-uns|team|about|portrait|referenz|projekte|portfolio)/i.test(path)?1:0;
    if(!rank&&/^\/(?:[a-z]{2}(?:-[a-z]{2})?|home|startseite|index)\/?$/i.test(path))return;
    if(ranked.length>=8&&ranked[7].rank>=rank)return;
    const item={path,label:'',rank};
    ranked.push(item);ranked.sort((a,b)=>b.rank-a.rank);ranked.length=Math.min(8,ranked.length);
    return item;
  }
  const parser=new HTMLRewriter()
    .on('html',{element(el){
      const lang=attr(el,'lang')||attr(el,'xml:lang');
      if(!out.lang&&/^[a-z]{2,8}(?:[-_][a-z0-9]{1,8}){0,6}$/i.test(lang))out.lang=lang;
    }})
    .on('meta',{element(el){
      const name=(attr(el,'property')||attr(el,'name')).toLowerCase(), value=attr(el,'content');
      if(!value)return;
      if(name==='description'&&!out.description)out.description=clean(value,440);
      if(name==='viewport')out.viewport=true;
      if((name==='robots'||name==='googlebot')&&robot(value))out.noindex=true;
      if(name==='og:title'&&!out.ogTitle)out.ogTitle=clean(value,240);
      if(name==='og:description'&&!out.ogDescription)out.ogDescription=clean(value,440);
      if(/^og:image(?::(?:url|secure_url))?$/.test(name)&&url(value,base))out.ogImage=true;
      if(name==='og:site_name'&&!site)site=clean(value,110);
    }})
    .on('base[href]',{element(el){if(!baseSeen){base=url(attr(el,'href'),page)||page;baseSeen=true;}}})
    .on('link[rel]',{element(el){
      if(!canonicalRaw&&attr(el,'rel').toLowerCase().split(/\s+/).includes('canonical')){
        const raw=attr(el,'href');
        if(url(raw,base))canonicalRaw=raw;
      }
    }})
    .on('img',{element(el){
      out.images++;
      if(!el.hasAttribute('alt'))out.missingAlt++;
      else if(!decode(attr(el,'alt')).trim())out.emptyAlt++;
    }})
    .on('a[href]',{element(el){
      const raw=attr(el,'href');
      if(!raw||raw==='#'||/^(?:javascript|data|blob):/i.test(raw))return;
      out.links++;
      if(/^tel:\s*\+?\d/i.test(raw))out.phone=true;
      if(/^mailto:[^?\s]+/i.test(raw))out.email=true;
      const u=url(raw,base);
      if(u && host(u)===host(page) && !raw.startsWith('#'))out.internalLinks++;
      if((u&&contactWord.test(u.pathname+u.hash))||contactWord.test(attr(el,'aria-label')))out.contact=true;
      const item=candidate(u,raw);
      const a=anchor={s:'',fallback:item?attr(el,'aria-label')||attr(el,'title'):''};
      el.onEndTag(()=>{
        const label=clean(a.s,85)||clean(a.fallback,85);
        if(contactWord.test(label))out.contact=true;
        if(item&&!item.label)item.label=label;
        if(anchor===a)anchor=null;
      });
    }})
    .on('form',{element(){out.form=true;}})
    .on('[itemscope][itemtype]',{element(el){
      for(const t of attr(el,'itemtype').split(/\s+/))if(/^https?:\/\/(?:www\.)?schema\.org\//i.test(t))recordType(t);
    }})
    .on('svg,style,template,noscript',{element(el){
      if(el.selfClosing)return;
      ignore++;
      el.onEndTag(()=>{ignore=Math.max(ignore-1,0);});
    }})
    .on('script',{element(el){
      const ld=!ignore&&jsonBudget>0&&/^application\/ld\+json(?:\s*;|$)/i.test(attr(el,'type'));
      const part=script={ld,s:''};
      el.onEndTag(()=>{if(part.ld&&part.s)parseLD(part.s);if(script===part)script=null;});
    }})
    .on('title,h1,h2',{element(el){
      const tag=el.tagName.toLowerCase();
      if(ignore || (tag==='title'&&out.title) || (tag==='h1'&&out.h1s.length>=4) || (tag==='h2'&&out.serviceHints.length>=5))return;
      const heading=active={s:''};
      el.onEndTag(()=>{
        const s=clean(heading.s,tag==='title'?240:tag==='h1'?175:115);
        if(s){
          if(tag==='title'&&!out.title)out.title=s;
          else if(tag==='h1'&&out.h1s.length<4)out.h1s.push(s);
          else if(tag==='h2'&&out.serviceHints.length<5&&!out.serviceHints.includes(s))out.serviceHints.push(s);
        }
        if(active===heading)active=null;
      });
    }})
    .on('br',{element(){if(active&&active.s.length<2400)active.s+=' ';}})
    .onDocument({text(chunk){
      if(script){
        if(script.ld){
          jsonBudget-=chunk.text.length;
          if(jsonBudget<0)script.ld=false;
          else script.s+=chunk.text;
        }
        return;
      }
      if(ignore)return;
      if(active&&active.s.length<2400)active.s+=chunk.text.slice(0,2400-active.s.length);
      if(anchor&&anchor.s.length<240)anchor.s+=chunk.text.slice(0,240-anchor.s.length);
    }});
  await parser.transform(response).arrayBuffer();
  const canonical=url(canonicalRaw,base);
  if(canonical&&canonical.href.length<=1200&&!/@|%40|[?&](?:token|key|auth|secret|signature|e?mail|phone|pass(?:word)?)=/i.test(canonical.href)){
    canonical.hash='';out.canonical=canonical.href;
  }
  let best=-1;
  for(const {obj,local} of candidates){
    const name=clean(obj.name,110)||clean(obj.legalName,110);
    const address=Array.isArray(obj.address)?obj.address[0]:obj.address;
    const city=clean(address?.addressLocality,80)||clean(byID.get(address?.['@id'])?.addressLocality,80)||clean(obj.addressLocality,80);
    if(!name&&!city)continue;
    const rank=(local?4:0)+(name?2:0)+(city?1:0);
    if(rank>best){out.business=name;out.locality=city;best=rank;}
  }
  if(!out.business)out.business=site;
  out.pages=ranked.map(({path,label})=>({path,label}));
  return out;
}

// Public, read-only SEO check. Pages Functions uses the deployed Workers global fetch.
// No authenticated subrequests, arbitrary input paths or third-party scoring.
const agent = 'SaliseppCheck';
const inFlight = new Map(), bursts = new Map();
const bad = code => { throw new Error(code); };
const base = h => h.replace(/^www\./,'');
const answer = (value,status=200)=>new Response(JSON.stringify(value),{
 status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex','Referrer-Policy':'no-referrer'}
});
function checkHost(host){
 if(host.length>253||!host.includes('.')||!host.split('.').every(p=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(p)))bad('address');
 if(!/\.(?:[a-z]{2,62}|xn--[a-z0-9-]{2,59})$/.test(host)||/(^|\.)(?:localhost|internal|local|lan|home|localdomain|test|invalid|example|onion|intranet|arpa|private|corp|alt|svc|cluster|metadata\.google\.internal|nip\.io|sslip\.io|localtest\.me|lvh\.me)$/.test(host))bad('address');
 return host;
}
function submitted(input){
 if(typeof input!=='string'||input.length>512||!input.trim()||/[\s\\\x00-\x1f\x7f]/.test(input.trim()))bad('address');
 const raw=input.trim().replace(/^https?:\/\//i,'');
 if(!/^[^:/?#@\[\]%]+(?:[/?#]|$)/.test(raw))bad('address');
 let u;try{u=new URL('https://'+raw)}catch{bad('address')}
 if(u.port||u.username||u.password)bad('address');
 return checkHost(u.hostname);
}
function allowed(u,root){
 if(u.protocol!=='https:'||u.port||u.username||u.password||base(checkHost(u.hostname))!==root)bad('redirect');
 // Ignore all user-supplied paths. Only allow short, plain landing page redirects.
 if(u.pathname.length>145||!/^\/(?:[a-zA-Z0-9_-]+\/){0,4}(?:[a-zA-Z0-9_-]+(?:\.(?:html?|php|aspx?))?)?$/.test(u.pathname)||
    /(?:^|\/)(?:admin|wp-admin|wp-login|api|cdn-cgi|private|logout|login|account|cart|checkout|remove|delete|delete-account|unsubscribe|anmelden|abmelden|bestellen)(?:[./_-]|$)/i.test(u.pathname))bad('redirect');
 u.search='';u.hash='';
 return u;
}
function discard(r){if(r.body)r.body.cancel().catch(()=>{});}
async function limited(r,cap){
 if(+r.headers.get('content-length')>cap){discard(r);bad('limit')}
 if(!r.body)return '';
 const rd=r.body.getReader(), chunks=[];
 let n=0;
 for(;;){
  const x=await rd.read();if(x.done)break;
  n+=x.value.byteLength;if(n>cap){rd.cancel().catch(()=>{});bad('limit')}
  chunks.push(x.value);
 }
 const full=new Uint8Array(n);let off=0;
 for(const chunk of chunks){full.set(chunk,off);off+=chunk.byteLength}
 const latin=/charset\s*=\s*['"]?(?:iso-8859-1|windows-1252)\b/i.test(r.headers.get('content-type')||'');
 return new TextDecoder(latin?'windows-1252':'utf-8').decode(full);
}
async function requestPublic(u,ctx,plain=false){
 const {signal}=ctx;
 if(ctx.assets && ctx.root==='salisepp.ch' && ['www.salisepp.ch','salisepp.ch'].includes(u.hostname)){
  return ctx.assets.fetch(new Request('https://www.salisepp.ch'+u.pathname,{method:'GET',redirect:'manual'}));
 }
 const r=await fetch(u.href,{method:'GET',redirect:'manual',signal,headers:{
  'Accept':plain?'text/plain,*/*;q=0.1':'text/html,application/xhtml+xml;q=0.9',
  'Accept-Language':'de-CH,de;q=0.9,en;q=0.5',
  'User-Agent':'SaliseppCheck/1.0 (+https://www.salisepp.ch/kmu-website-check/)'
 }});
 return r;
}
const isRedirect=r=>[301,302,303,307,308].includes(r.status);
function robotRules(raw){
 const groups=[];let g=null;
 for(const str of raw.split('\n',2400)){
  const line=str.split('#',1)[0].trim();
  const i=line.indexOf(':');if(i<1)continue;
  const name=line.slice(0,i).trim().toLowerCase(),v=line.slice(i+1).trim();
  if(name==='user-agent'){
   if(!g||g.started){g={agents:[],rules:[],started:false};groups.push(g)}
   g.agents.push(v.toLowerCase());
  }else if(g&&(name==='disallow'||name==='allow')){
   g.started=true;if(v&&v.length<400)g.rules.push([v,name==='allow']);
  }
 }
 const exact=groups.filter(x=>x.agents.includes(agent.toLowerCase()));
 return (exact.length?exact:groups.filter(x=>x.agents.includes('*'))).flatMap(x=>x.rules);
}
function canRead(rules,path){
 let best=-1,ok=true;
 for(const [pat,allow] of rules){
  const end=pat.endsWith('$'),v=end?pat.slice(0,-1):pat;
  const parts=v.split('*');if(!path.startsWith(parts[0]))continue;
  let p=parts[0].length;
  for(let i=1;i<parts.length;i++){
   const j=path.indexOf(parts[i],p);if(j<0){p=-1;break}p=j+parts[i].length;
  }
  if(p<0||(end&&p!==path.length&&!v.endsWith('*')))continue;
  if(v.length>best||(v.length===best&&allow)){ok=allow;best=v.length}
 }
 return ok;
}
async function policy(origin,ctx){
 if(ctx.rules.has(origin))return ctx.rules.get(origin);
 const visited=[];
 let u=new URL('/robots.txt',origin);
 for(let i=0;i<4;i++){
  if(ctx.rules.has(u.origin))return ctx.rules.get(u.origin);
  visited.push(u.origin);
  const r=await requestPublic(u,ctx,true);
  if(isRedirect(r)){
   const loc=r.headers.get('location');discard(r);
   if(!loc)bad('unavailable');
   u=new URL(loc,u);if(u.protocol!=='https:'||u.port||u.username||u.password||u.pathname!=='/robots.txt'||base(checkHost(u.hostname))!==ctx.root)bad('redirect');
   u.search='';u.hash='';continue;
  }
  if(r.status===401||r.status===403||r.status===429||r.status>=500){discard(r);bad('blocked')}
  let rules=[];
  if(r.ok&&!(r.headers.get('content-type')||'').includes('text/html'))rules=robotRules(await limited(r,128*1024));
  else discard(r);
  for(const name of visited)ctx.rules.set(name,rules);
  return rules;
 }
 bad('unavailable');
}
async function page(start,ctx,related=false){
 let u=new URL(start);
 const seen=new Set();
 for(let jump=0;jump<4;jump++){
  u=allowed(u,ctx.root);
  if(seen.has(u.href))bad('redirect');seen.add(u.href);
  if(!canRead(await policy(u.origin,ctx),u.pathname))bad('blocked');
  const r=await requestPublic(u,ctx);
  if(isRedirect(r)){
   const target=r.headers.get('location');discard(r);
   if(!target)bad('redirect');
   u=new URL(target,u);continue;
  }
  if(r.status!==200||r.headers.get('cf-mitigated')==='challenge'){
   discard(r);bad([401,403,429].includes(r.status)?'blocked':'unavailable');
  }
  if(!/^(?:text\/html|application\/xhtml\+xml)(?:\s*;|$)/i.test(r.headers.get('content-type')||'')){discard(r);bad('html')}
  const html=await limited(r,related?680000:1500000);
  if(!/<(?:html|head|body|title|h1)(?:\s|>)/i.test(html.slice(0,32000)))bad('html');
  const parsed=await extractPage(new Response(html,{headers:{'content-type':'text/html;charset=UTF-8'}}),u.href);
  if(/just a moment|attention required|access denied|robot check|captcha|checking your browser|zugriff verweigert|verifying you are human|seite nicht gefunden|^404\b|domain (?:for sale|zu verkaufen)/i.test(parsed.title))bad('blocked');
  if(!parsed.h1s.length&&!parsed.serviceHints.length&&parsed.links<2)bad('dynamic');
  const {pages,...facts}=parsed;
  facts.noindex=!!facts.noindex||/\b(?:noindex|none)\b/i.test(r.headers.get('x-robots-tag')||'');
  return {facts:{...facts,url:u.href},pages:pages||[],size:html.length};
 }
 bad('redirect');
}
async function analyse(host,assets){
 const controller=new AbortController();
 const stop=setTimeout(()=>controller.abort(),12500);
 const ctx={assets,root:base(host),rules:new Map(),signal:controller.signal};
 try{
  const {facts:home,pages,size}=await page('https://'+host+'/',ctx);
  let other=null;
  const candidates=pages.filter(item=>item.path!==new URL(home.url).pathname&&/^\/(?:(?:de|de-ch|fr|en|it)\/)?(?:angebot[e]?|dienstleistungen|leistungen|services?|(?:immobilien?|haus|wohnung|liegenschaft)-verkaufen|hausverkauf|verkauf|verkaufen|bewertung|immobilienbewertung|ablauf-zusammenarbeit|formulare-call-to-action|beratung|leistungen-und-preise|sortiment|werkstatt|behandlungen|online-shop|shop|produkte|kontakt|contact|kontaktieren|ueber-uns|about|unser-angebot|unser-service|anfrage|reservation|speisekarte)(?:\.(?:html?|php))?\/?$/i.test(item.path));
  if(candidates.length&&size<460000&&!controller.signal.aborted){
   const next=candidates[0];
   const cut=setTimeout(()=>controller.abort(),3700);
   try{
    const more=await page(new URL(next.path,home.url),ctx,true);
    if(more.facts.url!==home.url&&new URL(more.facts.url).pathname!=='/')other=more.facts;
   }catch{/* A secondary page is optional. Its failure is never scored. */}
   finally{clearTimeout(cut)}
  }
  return {host,home,other,checkedAt:new Date().toISOString()};
 }finally{clearTimeout(stop)}
}
function busy(ip){
 const t=Date.now();
 if(bursts.size>500){for(const [k,v] of bursts)if(t>v.until)bursts.delete(k)}
 if(bursts.size>1024)bursts.clear();
 const v=bursts.get(ip);
 if(!v||t>=v.until){bursts.set(ip,{count:1,until:t+60000});return false}
 return ++v.count>10;
}
export async function onRequest({request,env}){
 const origin=new URL(request.url).origin;
 if(request.method!=='POST')return answer({error:'method'},405);
 if(request.headers.get('origin')!==origin||!['https://salisepp.ch','https://www.salisepp.ch'].includes(origin)||!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type')||''))return answer({error:'origin'},403);
 if(busy(request.headers.get('cf-connecting-ip')||'other')||inFlight.size>=20)return answer({error:'busy'},429);
 let host;
 try{const b=JSON.parse(await limited(request,900));host=submitted(b.host)}catch{return answer({error:'address'},400)}
 try{
  if(!inFlight.has(host))inFlight.set(host,analyse(host,env?.ASSETS).finally(()=>inFlight.delete(host)));
  return answer(await inFlight.get(host));
 }catch(e){
  const why=['blocked','limit','html','redirect','dynamic'].includes(e?.message)?e.message:'unavailable';
  return answer({error:why},422);
 }
}
