// A concert programme in two faces. This button has no ticketing privileges.
window.Edition=(()=>{
 'use strict';
 const esc=s=>String(s??'').replace(/[<>"'&]/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[k]);
 const languages=['de','en','fr','it'];
 const mounts=new WeakMap();
 let serial=0;
 const round=value=>Math.round(value*10)/10;
 const star=(x,y,n,col='#ffecbf')=>`<path fill="${col}" transform="translate(${x} ${y}) scale(${n/10})" d="M0 -12Q.65 -1 8 0Q.65 1 0 12Q-.65 1 -8 0Q-.65 -1 0 -12Z"/>`;
 const stops=colors=>colors.split(' ').map((color,i,all)=>`<stop offset="${i/(all.length-1)}" stop-color="#${color}"/>`).join('');
 const edge='M19 1H401Q419 1 419 19V455A13 13 0 0 0 419 481V581Q419 599 401 599H19Q1 599 1 581V481A13 13 0 0 0 1 455V19Q1 1 19 1Z';
 function frame(back){
  return `<path d="${edge}" fill="none" stroke="url(#ec-id-foil)" stroke-width="2"/>
   <path d="M10 449V28Q28 28 28 10H392Q392 28 410 28V449M10 487V572Q28 572 28 590H392Q392 572 410 572V487" stroke="url(#ec-id-foil)" stroke-width="1" opacity=".85" fill="none"/>
   <path d="M15 443V33Q33 33 33 15H387Q387 33 405 33V443" fill="none" stroke="${back?'#352819':'#ece1bb'}" stroke-width=".6" opacity=".55"/>
   <path d="M16 468H404" fill="none" stroke="${back?'#e6c997':'#5a3822'}" stroke-width="1.5" stroke-dasharray="4 5" opacity=".65"/>
   ${[20,400].map(x=>[20,580].map(y=>star(x,y,5,y>468!==back?'#865327':'#eecd9d')).join('')).join('')}`;
 }
 function definitions(id,kind){
  const upper=kind==='cello'?'442638':kind==='basel'?'163535':'152840';
  const rim=kind==='cello'?'c35067':kind==='basel'?'9cbd96':'c85c4c';
  const linear=(key,colors,x2='100%',y2='20%')=>`<linearGradient id="${id+key}" x2="${x2}" y2="${y2}">${stops(colors)}</linearGradient>`;
  return `<defs>
   <clipPath id="${id}cut"><path d="${edge}"/></clipPath>
   ${linear('foil','936442 e6bb7c fff3cd fbd79d b77d52 fde5bb d0b391 ffeecc 996249','85%','64%')}
   ${linear('paper','b38358 eed097 f8e1b4 f7ddb0 e7c08d ffeecb d6a573','92%','45%')}
   ${linear('letter','deb888 fff3dd fff9e7 f3cf97','70%','80%')}
   ${linear('sky','090d1c '+upper+' 081221 040912','19%','95%')}
   ${linear('horizon',upper+' 11182c 070e18 09101d','0%','99%')}
   ${linear('ivory','ebb171 f4d4a9 fff5d0 f5d8a2','42%','90%')}
   ${linear('ebony','101518 121119 4a3230 0a1020 131e37 01030a 111525','87%','16%')}
   ${linear('wood','26191a 070915 261a23 855044 25191d 101223','90%','44%')}
   ${linear('lid','402121 0b0c19 141f35 070a13 151526 474051','80%','66%')}
   <radialGradient id="${id}cosmos" cx="52%" cy="47%" r="46%">
    <stop stop-color="#ffeacb"/><stop offset=".31" stop-color="#fcbb84"/><stop offset=".4" stop-color="#e48c58" stop-opacity=".85"/>
    <stop offset=".56" stop-color="#${rim}" stop-opacity=".55"/><stop offset=".76" stop-color="#65536d" stop-opacity=".18"/><stop offset="1" stop-color="#13213c" stop-opacity="0"/>
   </radialGradient>
   <radialGradient id="${id}sun" cx="69%" cy="55%" r="60%">
    <stop stop-color="#fce4b5"/><stop offset=".46" stop-color="#edbf83"/><stop offset=".92" stop-color="#cc865e"/><stop offset="1" stop-color="#ffdda5"/>
   </radialGradient>
   <radialGradient id="${id}lake">
    <stop stop-color="#edd193" stop-opacity=".65"/><stop offset=".45" stop-color="#c58660" stop-opacity=".22"/><stop offset="1" stop-color="#66506b" stop-opacity="0"/>
   </radialGradient>
   <radialGradient id="${id}light"><stop stop-color="#ffefc0"/><stop offset=".19" stop-color="#ffd686" stop-opacity=".54"/><stop offset="1" stop-color="#edab5e" stop-opacity="0"/></radialGradient>
  </defs>`
 }
 // Deterministic engraving keeps the sky stable as the visitor changes language or flips the card.
 function sky(){
  let seed=3415;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const dust=['','',''],waves=['','',''],rays=[];
  for(let i=0;i<357;i++){
   const x=round(21+rand()*378),y=round(34+rand()*359);
   if(y<149&&x>51&&x<369)continue;
   const band=Math.floor(rand()*3);
   dust[band]+=`M${x} ${y}h.1`
  }
  for(let i=0;i<160;i++){
   const x=round(23+rand()*368),y=round(344+rand()*77);
   waves[i%3]+=`M${x} ${y}h${round(.5+rand()*Math.min(399-x,32))}`
  }
  for(let i=0;i<116;i++){
   const a=(i*.0195-.17)*Math.PI;
   const radius=92+rand()*7;
   const length=i%4?rand()*10:rand()*25;
   rays.push(`M${round(223+radius*Math.cos(a))} ${round(273+radius*Math.sin(a))}l${round(length*Math.cos(a))} ${round(length*Math.sin(a))}`)
  }
  const lines=paths=>paths.map((d,i)=>`<path d="${d}" opacity="${[.8,.4,.25][i]}" stroke-width="${[1.65,1.3,1][i]}"/>`).join('');
  return `<path d="M0 0H420V470H0Z" fill="url(#ec-id-sky)"/>
   <path d="M0 0H420V470H0Z" fill="url(#ec-id-cosmos)"/>
   <g stroke="#ffedc7" stroke-linecap="round">${lines(dust)}</g>
   <g stroke="url(#ec-id-foil)" fill="none">
    <circle cx="223" cy="273" r="115" stroke-width=".6" stroke-dasharray="1 3" opacity=".82"/>
    <circle cx="223" cy="273" r="106" stroke-width=".65" opacity=".67"/>
    <circle cx="223" cy="273" r="88" opacity=".68"/>
    <path d="${rays.join('')}" stroke-width=".76" opacity=".6"/>
   </g>
   <circle cx="223" cy="273" r="83" fill="url(#ec-id-sun)" stroke="#ffedbb" stroke-width="1.4"/>
   <path d="M150 233A83 83 0 0 1 288 221A78 78 0 0 0 150 233" fill="#ffffdd"/>
   <g fill="none" stroke="#ffe0a6" stroke-width="1" opacity=".62">
    <path d="M159 222Q193 177 247 198M149 260C169 214 232 190 288 230M140 283Q206 200 303 256M145 299Q214 217 305 270"/>
   </g>
   <g stroke-width=".8" fill="none">
    <ellipse cx="221" cy="269" rx="200" ry="48" transform="rotate(-27 221 269)" stroke="#fdd396" opacity=".63"/>
    <ellipse cx="225" cy="267" rx="195" ry="45" transform="rotate(-25 225 267)" stroke="#fff4c2" opacity=".32"/>
    <ellipse cx="218" cy="270" rx="153" ry="54" transform="rotate(26 218 270)" stroke="#ffebbc" opacity=".47"/>
    <path d="M53 275L76 214L55 187L91 176M343 99L364 152L342 190L381 223" opacity=".45" stroke="#ffeabe"/>
   </g>
   <circle cx="342" cy="190" r="15" fill="url(#ec-id-light)"/>
   <circle cx="76" cy="214" r="13" fill="url(#ec-id-light)"/>
   ${[[53,275,2],[76,214,11],[55,187,3],[91,176,3.8],[343,99,2],[364,152,4],[342,190,10],[381,223,3],[43,120,5],[127,191,4],[285,179,3],[375,284,6],[45,325,6]].map(p=>star(...p)).join('')}
   <path d="M0 339H420V468H0Z" fill="url(#ec-id-horizon)"/>
   <ellipse cx="210" cy="359" rx="220" ry="47" fill="url(#ec-id-lake)"/>
   <path d="M0 338.5H420" stroke="#f7cf9f" opacity=".5"/>
   <g fill="none" stroke="#e0b176" stroke-linecap="round" opacity=".5">${lines(waves)}</g>
   <ellipse cx="210" cy="407" rx="159" ry="10" fill="#050814" opacity=".7"/>`;
 }
 function piano(){
  // Project the keyboard along the front rail. The seven-key sequence starts on A.
  let whites='',blacks='';
  for(let i=0;i<52;i++){
   whites+=`M${i*3} 0v15`;
   if(i<51&&![1,4].includes(i%7))blacks+=`M${i*3+2} 0h1.85v9.7h-1.85Z`;
  }
  const leg=(x,y,n)=>`<g transform="translate(${x} ${y}) scale(1 ${n})">
    <path d="M-9 0H9L7 9L3.5 46H-3.5L-7 9Z" fill="url(#ec-id-ebony)" stroke="#d0a76d" stroke-width=".85"/>
    <path d="M-7 2L-2 43M-7 10H7" stroke="#f1cab0" fill="none" stroke-width=".9"/>
    <path d="M-4 43H4L5 49H-5Z" fill="url(#ec-id-foil)"/>
    <circle cy="51" r="3" fill="#c49857" stroke="#161528"/>
   </g>`;
  return `<g stroke-linejoin="round" stroke-linecap="round">
    ${leg(311,316,1.08)}${leg(84,352,.99)}${leg(207,378,.94)}
    <path d="M125 356L155 394L169 362M143 367V399L162 402V371" stroke="#a88651" stroke-width="1.5" fill="#10131a"/>
    <path d="M140 397L165 400V407L141 403Z" fill="url(#ec-id-wood)" stroke="#e1ba7c" stroke-width="1"/>
    <path d="M146 403L139 406M151 404L144 407M156 405L149 408" stroke="#efcc8d" stroke-width="2.7"/>
    <path d="M100 318L266 256Q321 246 348 272L348 301C346 320 300 321 287 329C246 354 262 358 221 374L98 341Z" fill="url(#ec-id-ebony)" stroke="#e9b881" stroke-width="1.3"/>
    <path d="M101 317L267 255C316 248 343 259 348 272C350 288 311 293 286 301C248 313 245 333 220 348Z" fill="url(#ec-id-wood)" stroke="#ffdda5" stroke-width="1.4"/>
    <path d="M115 315L270 260C310 252 338 261 342 272C343 283 304 290 282 297C252 308 242 326 218 342Z" fill="url(#ec-id-foil)"/>
    <g stroke="#82603a" stroke-width=".9" fill="none">
     <path d="M133 318L278 257M143 320L288 258M154 323L297 258M165 325L305 258M175 328L315 260M186 331L323 262M196 334L335 265M206 336L339 269M214 339L342 273"/>
     <path d="M187 288Q262 289 274 304L267 309Q245 297 178 292Z" fill="url(#ec-id-ivory)"/>
    </g>
    <path d="M259 321L223 231" stroke="#101016" stroke-width="6"/>
    <path d="M258 320L222 231" stroke="#fae2ad" stroke-width="1.3"/>
    <path d="M105 315L130 214C148 203 183 211 205 219C238 231 270 217 302 238Q319 249 316 262Z" fill="url(#ec-id-lid)" stroke="#ebbf83" stroke-width="1.5"/>
    <path d="M108 315L132 218C153 209 180 214 203 223C238 235 270 222 301 242Q314 251 313 261Z" fill="url(#ec-id-ebony)" stroke="url(#ec-id-foil)" stroke-width="1.1"/>
    <path d="M114 307L135 221Q165 214 204 228C235 239 274 227 301 248" stroke="#ecd29b" stroke-width=".7" fill="none"/>
    <path d="M136 224Q163 218 190 226L132 301L117 305Z" fill="#d9d3f0" opacity=".055"/>
    <path d="M208 229Q216 232 231 233L184 289L157 296Z" fill="#ffd7a3" opacity=".066"/>
    <path d="M114 312L315 259L319 265L119 316Z" fill="#0b0b16" stroke="#d8ac73" stroke-width="1.2"/>
    <path d="M174 295L185 292M254 275L265 272" stroke="#ffe0a2" stroke-width="3"/>
    <path d="M69 337L101 308L229 337V365L218 376L69 344Z" fill="url(#ec-id-ebony)" stroke="#edba7b"/>
    <path d="M93 305L229 337V354L93 321Z" fill="url(#ec-id-wood)" stroke="#e4b580"/>
    <path d="M95 309L226 340M94 319L227 351" stroke="#eeb97d" stroke-width=".85"/>
    <path d="M229 337C253 316 249 311 287 300C312 293 350 286 348 272V301C348 318 309 319 290 328C256 343 259 355 229 365Z" fill="url(#ec-id-lid)" stroke="#efc68b" stroke-width="1.2"/>
    <path d="M232 339C256 319 253 313 290 302C314 295 345 291 348 280M232 361C261 345 256 338 289 324C319 312 345 316 348 299" stroke="#ecca91" stroke-width=".8" fill="none" opacity=".7"/>
    <path d="M274 305Q283 302 288 301L289 326L274 333Z" fill="#fff3d4" opacity=".15"/>
    <path d="M295 298L298 297L298 324L295 325Z" fill="#ffd7ad" opacity=".4"/>
    <path d="M73 331L218 365V379L73 346Z" fill="url(#ec-id-wood)" stroke="#eac792" stroke-width="1.4"/>
    <g transform="matrix(.859 .204 -1.17 .87 95 321)">
     <path d="M0 0H156V15H0Z" fill="url(#ec-id-ivory)"/>
     <path d="${whites}" stroke="#523329" stroke-width=".52"/>
     <path d="${blacks}" fill="#10121b"/>
    </g>
    <path d="M69 329L93 305V322L75 335Z M211 368L229 352V337Q230 352 217 349L211 354Z" stroke="#efbd81" fill="#0d0e19" stroke-width="1"/>
    <path d="M69 331L217 367V381L69 346Z" fill="url(#ec-id-ebony)" stroke="#efc786" stroke-width="1.1"/>
    <path d="M71 335L214 369M72 343L214 376" fill="none" stroke="#e7c296" stroke-width=".8"/>
    <path d="M217 367L229 352V365L217 381Z" stroke="#eec48a" fill="url(#ec-id-lid)"/>
    <path d="M132 307L144 290L204 304L194 322Z" stroke="#e0b171" stroke-width="1" fill="#16182a"/>
    <path d="M139 305L146 294L199 306L192 318ZM128 306L195 322" fill="none" stroke="#ffdda3" stroke-width="1.2"/>
    <circle cx="217" cy="368" r="17" fill="url(#ec-id-light)"/>${star(217,368,9)}
    ${star(130,214,5)}
   </g>`
 }
 function concertData(s,lang){
  const i=Math.max(0,languages.indexOf(lang)),t=(...opts)=>opts[i];
  const parts=String(s.place||'').split(' · '),city=parts.pop(),venue=parts.join(' · ');
  const start=new Date(s.date||s.fromDay+'T12:00Z');
  const stamp=opts=>new Intl.DateTimeFormat('de-CH',{timeZone:'Europe/Zurich',...opts}).format(start);
  const dated=Number.isFinite(+start);
  const date=dated?stamp({day:'2-digit',month:'2-digit',year:'numeric'}):'';
  const time=dated&&s.date?stamp({hour:'2-digit',minute:'2-digit',hourCycle:'h23'}):'';
  const brunnen=['planet','cello'].includes(s.kind);
  const address=brunnen?'Klosterstrasse 14':s.kind==='basel'?'Spalenberg 12':'';
  const programme={
   planet:t('Klavier im Planetarium','Piano in the planetarium','Piano au planétarium','Pianoforte al planetario'),
   cello:t('Mit Florian Rohn am Cello','With Florian Rohn on cello','Avec Florian Rohn au violoncelle','Con Florian Rohn al violoncello'),
   basel:t('Von Klassik bis Pop','From classical to pop','De la musique classique à la pop','Dalla classica al pop')
  }[s.kind]||city;
  const from=t('ab','from','dès','da');
  const price=s.pricing||(brunnen?from+' CHF 32':s.kind==='basel'?'CHF 35 / 45':'');
  const doors=brunnen?t('Einlass','Doors','Ouverture','Apertura')+' 19:00':'';
  const note=t('Vorschau · Kein Einlass','Preview · Not valid for entry','Aperçu · Ne donne pas accès','Anteprima · Non vale per l’ingresso');
  return {t,city,venue,date,time,address,programme,price,doors,note,title:String(s.title||'Chantal Largier'),kind:s.kind};
 }
 const type=(x,y,n,value,opts={})=>{
  const {font='DM, DM Sans, sans-serif',color='#191727',weight=400,anchor='middle',spacing=0,italic=false}=opts;
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${font}" font-style="${italic?'italic':'normal'}" font-size="${n}" letter-spacing="${spacing}" font-weight="${weight}" fill="${color}">${esc(value)}</text>`
 };
 const book='Bodoni, Bodoni Moda, Georgia, serif';
 const artist=(back)=>type(210,back?110:52,16.3,'CHANTAL LARGIER',{weight:700,spacing:4.2,color:back?'#35202a':'#ffe6b4'});
 const turn=(ink)=>`<g transform="translate(355 533)" fill="none" stroke="${ink}">
   <circle r="27" opacity=".62"/>
   <g stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">
    <path d="M-12 -2A12.3 12.3 0 0 1 10 -7L12 -4M12 -11V-4H5M12 2A12.3 12.3 0 0 1 -10 7L-12 4M-12 11V4H-5"/>
    <rect x="-3.6" y="-5.5" width="7.2" height="11" rx="1" transform="rotate(18)"/>
   </g></g>`;
 function front(d){
  const size=d.kind==='planet'?97:Math.min(57,690/Math.max(1,d.title.length));
  return `${sky()}
   ${piano()}
   <path d="M38 46H84M336 46H382" stroke="#dcaf7e" opacity=".8"/>
   ${star(84,46,5)}${star(336,46,5)}
   ${artist(false)}
   ${type(210,d.kind==='planet'?134:121,size,d.title,{font:book,italic:true,spacing:-.7,color:'url(#ec-id-letter)'})}
   ${type(210,449,17,d.city.toLocaleUpperCase(),{weight:700,color:'#fde4b6',spacing:4.4})}
   <path d="M52 442H132M288 442H368" stroke="#dcaf7e" opacity=".8"/>
   ${star(132,442,5)}${star(288,442,5)}
   <path d="M0 468H420V600H0Z" fill="url(#ec-id-paper)"/>
   <path d="M10 490V571Q29 571 29 590H391Q391 571 410 571V490" stroke="#674729" opacity=".56" stroke-width="1" fill="none"/>
   ${type(35,527,33,d.date,{font:book,anchor:'start',weight:400})}
   ${d.time?star(206,515,5,'#634127'):''}
   ${type(222,527,33,d.time,{font:book,anchor:'start',weight:400})}
   ${type(36,558,Math.min(19,506/Math.max(1,d.venue.length)),d.venue,{anchor:'start'})}
   ${turn('#4b311f')}`;
 }
 function back(d){
  const ink='#33202a';
  return `<path d="M0 0H420V468H0Z" fill="url(#ec-id-paper)"/>
   <g stroke="#784326" fill="none" opacity=".32" stroke-width=".66">
    ${Array.from({length:13},(_,i)=>`<ellipse cx="210" cy="51" rx="${148-5*i}" ry="${24+.9*i}" transform="rotate(${i*.6-3.6} 210 51)"/>`).join('')}
   </g>
   <path fill="url(#ec-id-sky)" d="M-1 0H422V7H-1ZM124 54Q210 -4 296 54Q210 112 124 54"/>
   ${star(105,54,8,ink)}${star(315,54,8,ink)}
   ${artist(true)}
   ${type(210,170,Math.min(58,662/Math.max(1,d.title.length)),d.title,{font:book,italic:true,spacing:-.5,color:ink})}
   ${type(210,204,Math.min(21,620/Math.max(1,d.programme.length)),d.programme)}
   <path d="M46 228H195M225 228H374M46 373H195M225 373H374" stroke="#754428" opacity=".55"/>
   ${star(210,228,7,ink)}${star(210,373,7,ink)}
   ${type(210,267,32,[d.date,d.time].filter(Boolean).join('  ·  '),{font:book,color:ink})}
   ${type(210,297,18,d.doors)}
   ${type(210,328,Math.min(21,650/Math.max(1,d.venue.length)),d.venue,{weight:700,color:ink})}
   ${type(210,353,19,[d.address,d.city].filter(Boolean).join(' · '))}
   ${type(210,425,36,d.price,{font:book,color:ink})}
   <path d="M0 468H420V600H0Z" fill="url(#ec-id-sky)"/>
   ${type(36,529,27,d.t('Konzertkarte','Concert card','Carte de concert','Carta del concerto'),{font:book,anchor:'start',color:'#ffecc6'})}
   ${type(36,556,Math.min(17,519/d.note.length),d.note,{anchor:'start',color:'#f9eacc'})}
   ${turn('#f6d19c')}`;
 }
 function face(d,reverse){
  const id='ec'+(++serial)+'-';
  const content=(reverse?back(d):front(d))+frame(reverse);
  return `<span class="ec-face ec-${reverse?'reverse':'cover'}" aria-hidden="true">
   <svg viewBox="0 0 420 600" xmlns="http://www.w3.org/2000/svg" focusable="false">
    ${definitions(id,d.kind)}
    <g clip-path="url(#${id}cut)">${content.replaceAll('ec-id-',id)}</g>
   </svg>
   ${reverse?'<img alt="" class="ec-mark" src="/chantal/infinity-mark.svg">':''}
   <span class="ec-glare"></span><span class="ec-sweep"></span>
  </span>`
 }
 function art(show,lang='de'){
  if(!show)return '';
  const d=concertData(show,lang);
  const name=d.t('Konzertkarte drehen','Turn concert card','Retourner la carte','Gira la carta');
  const desc=[d.title,'Chantal Largier',d.programme,d.date,d.time,d.doors,d.venue,d.address,d.city,d.price,d.note].filter(Boolean).join(' · ');
  const id='ec-desc-'+(++serial);
  return `<button type="button" class="ec-ticket" aria-label="${esc(name+' · '+d.title)}" aria-pressed="false" aria-describedby="${id}">
   <span class="ec-tilt"><span class="ec-open"><span class="ec-spin">${face(d,false)}${face(d,true)}</span></span></span>
   <span id="${id}" class="ec-desc">${esc(desc)}</span>
  </button>`
 }
 function bind(card){
  mounts.get(card)?.();
  const tilt=card.querySelector('.ec-tilt');
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  function move(e){
   if(reduced?.matches)return;
   const box=card.getBoundingClientRect();
   if(!box.width||!box.height)return;
   const clamp=v=>Math.min(1,Math.max(-1,v));
   const x=clamp(2*(e.clientX-box.left)/box.width-1);
   const y=clamp(2*(e.clientY-box.top)/box.height-1);
   tilt.style.transform='rotateX('+round(-y*7)+'deg) rotateY('+round(x*10)+'deg)';
   tilt.style.setProperty('--ec-light-x',round(50+x*47)+'%');
   tilt.style.setProperty('--ec-light-y',round(50+y*47)+'%');
   card.classList.add('ec-active');
  }
  function rest(){
   card.classList.remove('ec-active');
   tilt.style.removeProperty('transform');
  }
  function flip(){
   card.setAttribute('aria-pressed',String(card.getAttribute('aria-pressed')!=='true'));
  }
  const handlers={click:flip,pointermove:move,pointerdown:move,pointerup:e=>{if(e.pointerType!=='mouse')rest();},pointerleave:rest,pointercancel:rest,blur:rest};
  for(const [event,fn] of Object.entries(handlers))card.addEventListener(event,fn,{passive:true});
  if(!reduced?.matches)card.classList.add('ec-enter');
  function cleanup(){
   if(mounts.get(card)!==cleanup)return;
   for(const [event,fn] of Object.entries(handlers))card.removeEventListener(event,fn);
   rest();
   card.classList.remove('ec-enter');
   mounts.delete(card);
  }
  mounts.set(card,cleanup);
  return cleanup;
 }
 function mount(container=document){
  const cards=Array.from(container.querySelectorAll('.ec-ticket'));
  if(container.matches?.('.ec-ticket'))cards.unshift(container);
  const destroy=cards.map(bind);
  return ()=>destroy.forEach(cleanup=>cleanup());
 }
 return {art,mount};
})();
