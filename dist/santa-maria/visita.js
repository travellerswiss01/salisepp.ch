'use strict';
const one=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const words={
 it:{names:['Lungarno al tramonto','Palazzo della Carovana','Torre di Pisa'], copied:'Testo copiato',failed:'Seleziona e copia il testo',subject:'Santa Maria · Rif. 601 · Gardenia',wa:'Buongiorno Sepp, ho visto la sua anteprima di Santa Maria, rif. 601. Possiamo sentirci per valutare la versione con le fotografie della casa e il dossier riservato?'},
 de:{
 home:'Die Wohnung',area:'Das Quartier',dossier:'Dossier',place:'Pisa  ·  Toskana',headline:'Der Garten mit der Magnolie',explore:'Wohnung entdecken',neighbour:'Impressionen aus Pisa',names:['Abend am Arno','Palazzo della Carovana','Der Schiefe Turm'],
 preview:'Vorschau für Giovanni Carboni',surface:'Wohnung',garden:'Privater Garten',rooms:'Zimmer',beds:'Schlafzimmer',symbol:'Magnolienblüte · Symbolbild',reference:'Die Wohnung · Ref. 601',title1:'Mitten in Pisa.',title2:'Ein Garten für sich.',
 story:'Nur wenige Schritte von der Piazza dei Cavalieri entfernt spendet eine alte Magnolie Schatten im 400 m² grossen Privatgarten. Im ersten Stock fällt Tageslicht auf die verzierten Decken des Doppelsalons.',
 day:'Salon und Arbeitszimmer',daycopy:'Der grosszügige Eingangsbereich führt in den Doppelsalon. Das Esszimmer liegt neben der Küche. Das Arbeitszimmer erstreckt sich über zwei Ebenen.',night:'Schlafzimmer und Bäder',nightcopy:'Drei Schlafzimmer, zwei Bäder mit Badewanne und Dusche sowie ein Abstellraum ergänzen die Wohnung.',spec:'Etage und Energiedaten',speccopy:'Erster Stock ohne Lift. Eigene Heizung. Energieklasse F, 115 kWh/m² pro Jahr. Preis und Verfügbarkeit auf Anfrage bei der Agentur.',
 request:'Dossier anfragen',price:'Preis auf Anfrage',around:'Das Quartier · Pisa',hint:'Ziehen, um den Platz zu erkunden',context:'Die Fotos zeigen Pisa und ein botanisches Detail. Sie zeigen keine Ansichten der Immobilie.',credits:'Quellen und Fotos',
 personal:'Für Giovanni Carboni',letter1:'Herr Carboni, vor Ihrem Schaufenster in Pisa bin ich bei einem Satz über eine Magnolie hängen geblieben. Aus diesem Satz ist die Idee für diese Präsentation entstanden.',
 letter2:'Mit drei freigegebenen Fotos vom Garten, vom Salon und vom Arbeitszimmer können wir die Wohnung auch Interessenten in der Schweiz zeigen. Sie entscheiden, wer die Innenräume sehen darf. Mit Aufnahmen vor Ort lässt sich ein 360°-Rundgang ergänzen.',
 about:'SALISEPP · Schweiz',talk:'Per WhatsApp besprechen',unofficial:'Unabhängige Demo, kein offizielles Inserat.',legal:'Impressum',privacy:'Datenschutz',up:'Nach oben ↑',
 trial:'Demo · Ref. 601',dtitle:'Vertrauliches Dossier',choose:'Was möchten Sie bei Gardenia anfragen?',file:'Fotodossier',visit:'Besichtigung in Pisa',video:'Videoanruf',example:'Beispielanfrage auf Italienisch',notice:'Diese Vorschau versendet keine Anfragen und speichert keine Angaben.',copy:'Text kopieren',copied:'Text kopiert',failed:'Text markieren und kopieren',toSepp:'Für Giovanni · Zum Projekt',
 disclosure:'Entwurf von SALISEPP ohne Verkaufsmandat. Grundlage sind der Aushang bei Gardenia und das Inserat, abgerufen am 1. Januar 2027. Preis und Verfügbarkeit sind bei der Agentur zu erfragen.',
 resize:'Webformate verkleinert und je nach Bildschirm beschnitten. Die Creative-Commons-Fotos stehen weiterhin unter den jeweils angegebenen Lizenzen.',
 prev:'Vorheriges Bild',next:'Nächstes Bild',left:'Nach links schauen',right:'Nach rechts schauen',close:'Schliessen',subject:'Santa Maria · Ref. 601 · Gardenia',wa:'Guten Tag Sepp, ich habe Ihre Vorschau für Santa Maria, Ref. 601, gesehen. Können wir die Version mit den Originalfotos und dem vertraulichen Dossier besprechen?'
 },
 en:{
 home:'The residence',area:'Neighbourhood',dossier:'Dossier',place:'Pisa  ·  Tuscany',headline:'The magnolia garden',explore:'Explore the residence',neighbour:'Views of Pisa',names:['Dusk on the Arno','Palazzo della Carovana','The Leaning Tower'],
 preview:'Preview for Giovanni Carboni',surface:'Residence',garden:'Private garden',rooms:'Rooms',beds:'Bedrooms',symbol:'Magnolia flower · illustrative photograph',reference:'The residence · Ref. 601',title1:'In the heart of Pisa.',title2:'A garden of your own.',
 story:'Steps from Piazza dei Cavalieri, an old magnolia shades a private garden of 400 m². On the first floor, daylight picks out the details of the ornate ceilings in the double reception room.',
 day:'Reception rooms and study',daycopy:'A broad entrance hall leads to the double reception room. The dining room sits next to the kitchen. The study spans two levels.',night:'Bedrooms and bathrooms',nightcopy:'Three bedrooms, two bathrooms with a bath and shower, and a storage room complete the apartment.',spec:'Floor and energy rating',speccopy:'First floor, no lift. Independent heating. Energy class F, 115 kWh/m² per year. Check price and availability with the agency.',
 request:'Request the dossier',price:'Price on request',around:'The neighbourhood · Pisa',hint:'Drag to explore the square',context:'The photographs show Pisa and a botanical detail. None depict the property.',credits:'Sources and photographs',
 personal:'For Giovanni Carboni',letter1:'Mr Carboni, I stopped at your window in Pisa to read a line about a magnolia. That one detail gave me the idea for this presentation.',
 letter2:'With three approved photographs of the garden, reception room and study, we could introduce this home to buyers in Switzerland. You decide who sees the interiors. We could also add a 360° tour using on-site photography.',
 about:'SALISEPP · Switzerland',talk:'Discuss on WhatsApp',unofficial:'Independent preview, not an official listing.',legal:'Legal notice',privacy:'Privacy',up:'Back to top ↑',
 trial:'Demo · Ref. 601',dtitle:'Private dossier',choose:'What would you like to request from Gardenia?',file:'Photo dossier',visit:'Viewing in Pisa',video:'Video call',example:'Sample enquiry in Italian',notice:'This preview does not send enquiries or store any information.',copy:'Copy message',copied:'Message copied',failed:'Select and copy the text',toSepp:'For Giovanni · The project',
 disclosure:'A design by SALISEPP without a sales mandate. Details from the Gardenia window display and the listing accessed on 1 January 2027. Ask the agency to confirm price and availability.',
 resize:'Images have been resized for the web and cropped to fit the screen. Creative Commons photographs retain the licences listed above.',
 prev:'Previous photograph',next:'Next photograph',left:'Look left',right:'Look right',close:'Close',subject:'Santa Maria · Ref. 601 · Gardenia',wa:'Hello Sepp, I saw your preview of Santa Maria, Ref. 601. Could we discuss the version with real property photos and a private dossier?'
 }};
for(const [attr,key] of [['data-t','textContent'],['data-a','aria-label']]){
 all('['+attr+']').forEach(el=>{words.it[el.getAttribute(attr)]=key==='textContent'?el.textContent:el.getAttribute(key)});
}
const photos=all('.land img'),names=one('#caption');
let lang='it',idx=0;
function slide(n){
 idx=(n+photos.length)%photos.length;
 photos.forEach((p,i)=>p.classList.toggle('active',i===idx));
 names.textContent=words[lang].names[idx];
 one('#num').textContent='0'+(idx+1);
 one('.meter i').style.width=((idx+1)*100/photos.length)+'%';
}
function setLang(code){
 lang=['it','de','en'].includes(code)?code:'it';
 const t=words[lang];
 document.documentElement.lang=lang;
 document.title='Santa Maria, Pisa — '+t.preview+' · SALISEPP';
 all('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
 all('[data-t]').forEach(el=>el.textContent=t[el.dataset.t]);
 all('[data-a]').forEach(el=>el.setAttribute('aria-label',t[el.dataset.a]));
 one('#whatsapp').href='https://wa.me/41762552256?text='+encodeURIComponent(t.wa);
 one('#mail').href='mailto:sepp@salisepp.ch?subject='+encodeURIComponent(t.subject)+'&body='+encodeURIComponent(t.wa);
 slide(idx);
}
setLang(new URLSearchParams(location.search).get('lang'));
all('[data-lang]').forEach(b=>b.onclick=()=>{
 setLang(b.dataset.lang);
 const u=new URL(location.href);if(lang==='it')u.searchParams.delete('lang');else u.searchParams.set('lang',lang);
 history.replaceState(null,'',u);
});
one('#prev').onclick=()=>slide(idx-1);one('#next').onclick=()=>slide(idx+1);
one('header').onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))slide(idx+(e.key==='ArrowLeft'?-1:1))};
let start=null;
one('header').addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
one('header').addEventListener('touchend',e=>{if(!start)return;const x=e.changedTouches[0].clientX-start.clientX,y=e.changedTouches[0].clientY-start.clientY;if(Math.abs(x)>46&&Math.abs(x)>Math.abs(y)*1.6)slide(idx+(x<0?1:-1));start=null},{passive:true});
const pan=one('.pan'),view=one('.pan img'),meter=one('.track i');
let pos=.5,origin=null;
function move(next){
 pos=Math.max(0,Math.min(1,next));
 const w=Math.max(0,view.offsetWidth-pan.clientWidth);
 view.style.transform='translate3d('+(-pos*w)+'px,0,0)';
 const part=pan.clientWidth/view.offsetWidth;
 meter.style.width=part*100+'%';meter.style.left=(1-part)*pos*100+'%';
 one('#left').disabled=pos<=0;one('#right').disabled=pos>=1;
}
new ResizeObserver(()=>move(pos)).observe(view);
view.onload=()=>move(pos);window.addEventListener('resize',()=>move(pos));move(pos);
pan.onpointerdown=e=>{
 if(e.target.closest('button')||e.button!==0||!e.isPrimary)return;
 origin=[e.clientX,pos];pan.setPointerCapture(e.pointerId);
};
pan.onpointermove=e=>{if(origin&&e.isPrimary)move(origin[1]-(e.clientX-origin[0])/Math.max(1,view.offsetWidth-pan.clientWidth))};
pan.onlostpointercapture=pan.onpointercancel=pan.onpointerup=()=>origin=null;
one('#left').onclick=()=>move(pos-.25);one('#right').onclick=()=>move(pos+.25);
pan.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(pos+(e.key==='ArrowLeft'?-.1:.1))}};
const dossier=one('#dossier'), msg=one('#message'), copy=one('#copymsg');
const requests={file:'Potrei ricevere il dossier fotografico, comprese le immagini del giardino e del salone?',visit:'Sarebbe possibile concordare una visita a Pisa? Quali date avete a disposizione?',video:'Potremmo fissare una videochiamata per conoscere meglio la casa prima di venire a Pisa?'};
function choose(k){
 all('[data-wish]').forEach(b=>b.setAttribute('aria-pressed',String(k===b.dataset.wish)));
 msg.textContent='Buongiorno, vi contatto per la residenza di Santa Maria a Pisa, rif. 601. '+requests[k]+' Grazie.';
 copy.textContent=words[lang].copy;
}
all('.opener').forEach(b=>b.onclick=()=>{choose('file');dossier.showModal()});
all('[data-wish]').forEach(b=>b.onclick=()=>choose(b.dataset.wish));
copy.onclick=async()=>{try{await navigator.clipboard.writeText(msg.textContent);copy.textContent=words[lang].copied}catch{const range=document.createRange();range.selectNodeContents(msg);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);copy.textContent=words[lang].failed}};
one('#toSepp').onclick=()=>{dossier.close();location.hash='giovanni';one('#giovanni').scrollIntoView()};
one('#sources').onclick=()=>one('#credit').showModal();
all('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close();
 d.onclick=e=>{const r=d.getBoundingClientRect();if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close()};
});
