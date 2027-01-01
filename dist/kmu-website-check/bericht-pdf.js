/* All processing happens in this tab, using the site's own photos and fonts. */
(function(){
'use strict';
const assets=new URL('.',document.currentScript?.src||location.href);

// Both local OFL families are WOFF1 TrueType fonts with a Unicode format-4
// character map. Reuse those exact assets, keeping PDF text searchable. Only
// these four bundled files are decoded. Older browsers get PDF core fonts.
async function brandFont(name){
 const timer=new AbortController(),timeout=setTimeout(()=>timer.abort(),4500);
 let source;
 try{
  const res=await fetch('/assets/'+name+'-web.woff',{signal:timer.signal,mode:'same-origin'});
  source=new DataView(await res.arrayBuffer());
 }finally{clearTimeout(timeout)}
 const n=source.getUint16(12),length=source.getUint32(16);
 if(source.getUint32(0)!==0x774f4646||source.getUint32(4)!==0x10000||n>32||length>250000)throw Error('WOFF');
 const bytes=new Uint8Array(length),sfnt=new DataView(bytes.buffer),tables={};
 sfnt.setUint32(0,0x10000);sfnt.setUint16(4,n);
 const order=Math.floor(Math.log2(n)),span=16*(1<<order);
 sfnt.setUint16(6,span);sfnt.setUint16(8,order);sfnt.setUint16(10,16*n-span);
 let at=12+n*16;
 for(let i=0;i<n;i++){
  const src=44+i*20,dst=12+i*16,offset=source.getUint32(src+4);
  const zipped=source.getUint32(src+8),raw=source.getUint32(src+12);
  const tag=String.fromCharCode(...new Uint8Array(source.buffer,src,4));
  tables[tag]=at;
  let section=new Uint8Array(source.buffer,offset,zipped);
  if(zipped<raw){
   const pipe=new Blob([section]).stream().pipeThrough(new DecompressionStream('deflate'));
   section=new Uint8Array(await new Response(pipe).arrayBuffer());
  }
  if(section.length!==raw)throw Error('Font table');
  sfnt.setUint32(dst,source.getUint32(src));sfnt.setUint32(dst+4,source.getUint32(src+16));
  sfnt.setUint32(dst+8,at);sfnt.setUint32(dst+12,raw);
  bytes.set(section,at);at+=(raw+3)&~3;
 }
 sfnt.setUint32(tables.head+8,0);
 let sum=0;for(let i=0;i<length;i+=4)sum+=sfnt.getUint32(i);
 sfnt.setUint32(tables.head+8,0xb1b0afba-sum);
 return {bytes,tables};
}
function metrics(bytes,tables,postscriptName){
 const {head,cmap,hhea,hmtx,post}=tables,os=tables['OS/2'];
 const v=new DataView(bytes.buffer),u=i=>v.getUint16(i),s=i=>v.getInt16(i);
 const map=cmap+v.getUint32(cmap+8),segments=u(map+6)/2,glyphs=new Map();
 if(u(map)!==4||segments>1024)throw Error('Character map');
 const lastMetric=u(hhea+34)-1;
 for(let i=0;i<segments-1;i++){
  const end=map+14+i*2,start=end+2+2*segments,delta=start+2*segments,range=delta+2*segments;
  const first=u(start),offset=u(range);
  for(let cp=first;cp<=u(end);cp++){
   const raw=offset?u(range+offset+2*(cp-first)):cp;
   const id=(raw+s(delta))&65535;
   if(id&&raw)glyphs.set(cp,{id,advanceWidth:u(hmtx+4*Math.min(id,lastMetric)),codePoints:[cp]});
  }
 }
 return {
  postscriptName,unitsPerEm:u(head+18),ascent:s(hhea+4),descent:s(hhea+6),
  capHeight:s(os+88),xHeight:s(os+86),italicAngle:s(post+4),
  bbox:{minX:s(head+36),minY:s(head+38),maxX:s(head+40),maxY:s(head+42)},
  post:{isFixedPitch:false},head:{macStyle:{italic:!!s(post+4)}},
  characterSet:[...glyphs.keys()],glyphForCodePoint:c=>glyphs.get(c),
  layout:t=>({glyphs:Array.from(t,c=>glyphs.get(c.codePointAt(0))||glyphs.get(63))})
 };
}
async function typography(doc,core){
 try{
  if(!window.DecompressionStream)throw Error('Core fonts');
  const files=['dmsans-regular','dmsans-bold','fraunces-regular','fraunces-italic'];
  const names=['DMSans-Regular','DMSans-Bold','Fraunces-Regular','Fraunces-Italic'];
  const fonts=await Promise.all(files.map(brandFont));
  const map=new Map(fonts.map(({bytes,tables},i)=>[bytes,metrics(bytes,tables,names[i])]));
  doc.registerFontkit({create:b=>map.get(b)});
  return await Promise.all(fonts.map(({bytes},i)=>doc.embedFont(bytes,{customName:names[i]})));
 }catch{
  return Promise.all([core.Helvetica,core.HelveticaBold,core.TimesRoman,core.TimesRomanItalic].map(f=>doc.embedFont(f)));
 }
}

// The report can choose a local photograph, never a URL from a scanned website.
function localPhoto(src){
 try{
  const url=new URL(src,assets);
  const allowed=/^(wohnen|atelier|am-laptop|gaststube|garten|backstube|laden|coiffure|plaene|beratung|studio|kaffee|obstgarten|bodensee)\.jpg$/;
  if(url.origin===location.origin && !url.username&&!url.password &&
    url.pathname.startsWith(assets.pathname)&&allowed.test(url.pathname.slice(assets.pathname.length)))return url.pathname;
 }catch{}
 return 'atelier.jpg';
}
async function artwork(doc,src,kind,longName=false){
 try{
  const im=await new Promise((ok,fail)=>{
   const img=new Image(),t=setTimeout(fail,5200);
   img.onload=()=>{clearTimeout(t);ok(img)};img.onerror=()=>{clearTimeout(t);fail()};
   img.src=new URL(src,assets).href;
  });
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  const [w,h]=kind==='cover'?[1600,718]:kind==='plan'?[510,768]:kind==='portrait'?[440,440]:[704,200];
  canvas.width=w;canvas.height=h;ctx.imageSmoothingQuality='high';
  if(kind==='mark'){
   ctx.drawImage(im,48,287,704,200,0,0,w,h);
   return await doc.embedPng(canvas.toDataURL('image/png'));
  }
  if(kind==='portrait'){
   ctx.fillStyle='#faf7f0';ctx.fillRect(0,0,w,h);
   ctx.beginPath();ctx.arc(w/2,h/2,w/2,0,Math.PI*2);ctx.clip();
   ctx.drawImage(im,14,25,im.naturalWidth-28,im.naturalHeight-28,0,0,w,h);
  }else{
   const scale=Math.max(w/im.naturalWidth,h/im.naturalHeight);
   const iw=im.naturalWidth*scale,ih=im.naturalHeight*scale;
   ctx.drawImage(im,(w-iw)*(kind==='plan'? .59 : .5),(h-ih)*.47,iw,ih);
   const shade=ctx.createLinearGradient(0,0,0,h);
   const stops=kind==='plan'?[[0,0],[.83,0],[1,.76]]:
    [[0,.12],[.3,.04],[.52,longName? .55 : .23],[.71,.66],[1,.93]];
   for(const [t,a] of stops)shade.addColorStop(t,'rgba(4,16,43,'+a+')');
   ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
  }
  return await doc.embedJpg(canvas.toDataURL('image/jpeg',.91));
 }catch{return null}
}
function safeContact(raw,channel){
 const mail='mailto:sepp@salisepp.ch',wa='https://wa.me/41762552256';
 try{
  const u=new URL(String(raw));
  if(channel==='wa'&&u.origin==='https://wa.me'&&u.pathname==='/41762552256')
   return wa+'?text='+encodeURIComponent((u.searchParams.get('text')||'').slice(0,1400));
  if(channel==='mail'&&u.protocol==='mailto:'&&u.pathname.toLowerCase()==='sepp@salisepp.ch'){
   const subject=(u.searchParams.get('subject')||'SEO-Report').replace(/[\r\n]/g,' ').slice(0,200);
   return mail+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent((u.searchParams.get('body')||'').slice(0,1400));
  }
 }catch{}
 return channel==='wa'?wa:mail;
}
window.makeSeoPdf=async function(data){
 const {PDFDocument,PDFHexString,StandardFonts,rgb}=window.PDFLib;
 const doc=await PDFDocument.create(),W=595.28,H=841.89,M=37,R=W-M,L=W-2*M;
 const cover=localPhoto(data.photo);
 const [[base,bold,roman,italic],mark,photo,portrait,desk]=await Promise.all([
  typography(doc,StandardFonts),artwork(doc,'/assets/salisepp-original.webp','mark'),
  artwork(doc,cover,'cover',String(data.company||data.host).length>24),artwork(doc,'/assets/sepp-rotes-hemd.jpg','portrait'),
  artwork(doc,cover.endsWith('am-laptop.jpg')?'atelier.jpg':'am-laptop.jpg','plan')
 ]);
 const valid=new Set(base.getCharacterSet());
 function safe(t){
  return Array.from(String(t??'').slice(0,2400).normalize('NFC').replace(/[\u0000-\u0020\u007f-\u009f\u00ad\u200b-\u200f\u202a-\u202e\u2066-\u2069\s]+/g,' '),ch=>{
   if(valid.has(ch.codePointAt(0)))return ch;
   if(ch==='→')return '>';
   const plain=ch.normalize('NFKD').replace(/[\u0300-\u036f]/g,'');
   return /^[ -~]+$/.test(plain)?plain:'';
  }).join('').replace(/ +/g,' ').trim();
 }
 const host=safe(data.host)||'Website',company=safe(data.company)||host;
 doc.setTitle('SEO-Report für '+host);doc.setAuthor('Sepp Zehnder · salisepp.ch');doc.setLanguage('de-CH');
 if(photo&&data.photoAlt)doc.setSubject('Symbolbild · '+safe(data.photoAlt).slice(0,220));
 const col=v=>rgb(...v.match(/../g).map(c=>parseInt(c,16)/255));
 const navy=col('091737'),blue=col('153efd'),ivory=col('faf7f0'),grey=col('475674'),line=col('d7dce5'),white=col('ffffff');
 const orange=col('ff795b'),teal=col('087465'),rust=col('b3411f'),soft=col('eff3ff');
 let p;
 const rect=(x,y,w,h,color)=>p.drawRectangle({x,y:H-y-h,width:w,height:h,color});
 const stroke=(x,y,xx,yy,color,thickness=1)=>p.drawLine({start:{x,y:H-y},end:{x:xx,y:H-yy},color,thickness});
 const rule=(y,x=M,r=R,color=line)=>stroke(x,y,r,y,color,.7);
 const dot=(x,y,size,color)=>p.drawCircle({x,y:H-y,size,color});
 const tick=(x,y,color,k=1)=>{stroke(x,y,x+3.1*k,y+3*k,color,1.5*k);stroke(x+2.2*k,y+3*k,x+8.4*k,y-3.5*k,color,1.5*k)};
 const put=(img,x,y,w,h)=>p.drawImage(img,{x,y:H-y-h,width:w,height:h});
 const write=(s,x,y,font,size,color)=>{if(s)p.drawText(s,{x,y:H-y,font,size,color})};
 const width=(str,font,size)=>font.widthOfTextAtSize(str,size);
 const end=(str,right,y,font,size,color)=>write(str,right-width(str,font,size),y,font,size,color);
 const tag=(s,x,y,c=blue,size=9)=>write(s,x,y,bold,size,c);
 const headline=(lead,focus,y,size=32)=>{
  write(lead,M,y,roman,size,navy);
  write(focus,M+width(lead,roman,size),y,italic,size,blue);
 };
 // Each piece has a line budget. Fit long words, domains and headings without
 // allowing one field to overwrite the next. Keep labels and prices separate.
 function fit(str,w,font,sz,rows=1,min=sz){
  const txt=safe(str);
  for(;;){
   let rest=txt;const list=[];
   for(let i=0;i<rows&&rest;i++){
    if(width(rest,font,sz)<=w){list.push(rest);rest='';break}
    const tail=i===rows-1?'…':'';
    let a=0,b=rest.length;
    while(a+1<b){
     const n=(a+b)>>1;
     if(width(rest.slice(0,n)+tail,font,sz)<=w)a=n;else b=n;
    }
    const cut=rest.lastIndexOf(' ',a);
    if(cut>Math.floor(a*.52))a=cut;
    list.push(rest.slice(0,a).trim()+tail);
    rest=rest.slice(a).trim();
   }
   if(!rest||sz<=min)return {list,sz,font};
   sz=Math.max(min,sz-.5);
  }
 }
 function print(f,x,y,c,dy=14){
  f.list.forEach((s,i)=>write(s,x,y+i*dy,f.font,f.sz,c));return y+Math.max(0,f.list.length-1)*dy;
 }
 const block=(s,x,y,w,font=base,sz=11,c=navy,rows=1,dy=14,min=sz)=>print(fit(s,w,font,sz,rows,min),x,y,c,dy);
 function link(x,y,w,h,uri){
  const hex=Array.from(uri,c=>c.charCodeAt(0).toString(16).padStart(2,'0')).join('');
  const annot=doc.context.obj({Type:'Annot',Subtype:'Link',Rect:[x,H-y-h,x+w,H-y],Border:[0,0,0],A:{Type:'Action',S:'URI',URI:PDFHexString.of(hex)}});
  p.node.addAnnot(doc.context.register(annot));
 }
 function page(n,title){
  p=doc.addPage([W,H]);
  if(mark)put(mark,M-4,14,100,28.4);else write('salisepp.ch',M,34,bold,18,blue);
  end(title,R,32,bold,10,navy);
  const mid=R-width(title,bold,10)-12;
  dot(mid,28.6,2.1,orange);end('SEO-REPORT',mid-11,32,bold,9.3,blue);
  if(n>1)rule(54);
  rule(800);
  block(host,M,822,L-120,bold,10,navy);
  end('0'+n,R-33,823,bold,12,blue);
  end('/    03',R,822,base,10,grey);
 }
 const checks=data.checks.slice(0,16),priorities=data.priorities.slice(0,3);
 const counts={ok:0,review:0,info:0};
 const state=c=>c.state==='ok'||c.state==='review'?c.state:'info';
 for(const c of checks)counts[state(c)]++;
 const advice=s=>String(s).replace('Einen Entwurf findest du unten.','Den Entwurf findest du auf Seite 2.');

 // 01 · Full-bleed photograph, the business name and prioritised findings.
 page(1,safe(data.date).slice(0,30));
 if(photo)put(photo,0,54,W,267);else rect(0,54,W,267,navy);
 let title=fit(company,L,roman,46,1,33);
 if(title.list[0].endsWith('…'))title=fit(company,L,roman,36,2,22);
 const titleY=290-(title.list.length-1)*(title.sz+1);
 const kicker=titleY-title.sz-7;
 rect(M,kicker-5,24,2.7,orange);tag('DEIN WEBSITE-CHECK',M+34,kicker,white,9.6);
 print(title,M-1,titleY,white,title.sz+1);
 if(photo)end('Symbolbild',R,313,base,8.5,white);
 rect(0,321,W,67,ivory);
 dot(M+13,354.5,13,blue);tick(M+7.5,355,white,1.35);
 const intro=fit(data.positive,L-42,base,12.25,3,10.5);
 print(intro,M+42,358.5-(intro.list.length-1)*7.5,navy,15);
 const single=priorities.length===1;
 headline('Deine ',single?'Priorität.':'Prioritäten.',429,30);
 const start=445,stop=711,step=single?119:(stop-start)/Math.max(1,priorities.length);
 const tx=M+57,tw=L-57;
 priorities.forEach((it,i)=>{
  const y=start+i*step+(priorities.length===2?10:0);
  rule(start+i*step);
  write('0'+(i+1),M,y+34,italic,30,blue);
  block(it.title,tx,y+20,tw,bold,14,navy,1,16,11.5);
  const proof=fit(it.proof,tw,base,10.7,2,9.6);
  const last=print(proof,tx,y+36,grey,12.5);
  const maxRows=Math.max(2,Math.floor((step-(last-y)-9-(priorities.length===2?10:0))/14));
  block(advice(it.action),tx,last+16,tw,base,11.4,navy,maxRows,14,9.5);
 });
 if(single){
  const q=safe(data.query);
  rect(M,564,L,131,soft);
  tag(q?'EIN SUCHBEGRIFF ZUM TESTEN':'EINLADUNG ZUM KONTAKT',M+17,586);
  const focus=fit(q||data.after.cta,L-34,italic,23,2,17);
  const bottom=print(focus,M+17,617,blue,24);
  block(q?'Gib diese Wörter bei Google ein. Welche Treffer sprechen dich an? Vergleiche deren Titel mit deinem Entwurf auf Seite 2.':'Zeige einer Kundin diesen Text. Was erwartet sie nach dem Klick? Prüfe, ob die Schaltfläche genau dorthin führt.',M+17,bottom+20,L-34,base,11.4,navy,2,14,10);
 }
 rule(stop);
 tag('GEPRÜFT',M,730);
 block(data.source,M+59,730,L-59,bold,9.8,navy,1,11,8.5);
 if(data.otherUrl)block(data.otherUrl,M+59,743,L-59,base,9.4,grey,1,11,8.5);
 block(data.scope,M,data.otherUrl?760:754,L,base,9.7,grey,3,12.2,9);

 // 02 · Paired search snippets and the actual evidence, with status counts.
 page(2,'Suchvorschau und Befunde');
 headline('Dein Auftritt in der ','Suche.',100,32);
 block('Die Vorschau basiert auf deiner Startseite. Google kann andere Texte anzeigen.',M,121,L,base,11,grey);
 function preview(s,y,newText){
  const x=M+16,w=L-32;
  rect(M,y,L,108,newText?soft:ivory);
  if(newText)rect(M,y,3,108,blue);
  const a=fit(s.title||'Kein Titel erkannt',w,bold,15.2,2,12);
  const b=fit(s.description||'Keine Kurzbeschreibung erkannt',w,base,11.6,a.list.length===2?2:3,9.6);
  const v=y+Math.max(0,16-(a.list.length-1)*8-(b.list.length-1)*7);
  tag(newText?'TEXTVORSCHLAG':'HEUTE',x,v+18,newText?blue:grey);
  const offset=newText?95:45;
  block(host,x+offset,v+18,w-offset,base,9.5,grey);
  const t=print(a,x,v+41,newText?blue:navy,16.8);
  print(b,x,t+18,navy,14.2);
 }
 preview(data.before,139,false);preview(data.after,253,true);
 tag('SCHALTFLÄCHE',M,382);block('«'+data.after.cta+'»',M+83,382,L-83,bold,11.5,navy,1,14,9);
 headline('Die ','Befunde.',429,26);
 const statuses={ok:['Gefunden',teal],review:['Prüfen',rust],info:['Info',grey]};
 let right=R;
 for(const key of ['info','review','ok']){
  const [txt,c]=statuses[key],label=counts[key]+' '+(key==='info'?(counts.info===1?'Hinweis':'Hinweise'):txt.toLowerCase());
  end(label,right,427,bold,10.5,c);
  right-=width(label,bold,10.5)+9;dot(right,423.3,3,c);right-=18;
 }
 const rh=Math.min(32,347/Math.max(checks.length,1));
 checks.forEach((v,i)=>{
  const y=446+i*rh,t=y+rh/2+3.5;
  const [label,tone]=statuses[state(v)];
  rule(y);
  block(v.name,M,t,121,bold,10.5,navy,1,12,9.2);
  const cell=fit(v.value,L-211,base,10.5,1,9.5);
  if(cell.list[0]?.endsWith('…')&&rh>=23)block(v.value,M+129,t-5.3,L-211,base,9.7,grey,2,10.5,9);
  else print(cell,M+129,t,grey);
  dot(R-58,t-3.4,2.7,tone);write(label,R-49,t,bold,9.9,tone);
 });

 // 03 · An action plan and a separate, non-binding proposal.
 page(3,'30-Tage-Plan und Offerte');
 if(desk){
  put(desk,W-170,54,170,256);
  end('Symbolbild',W-12,299,base,8.5,white);
 }
 headline('Deine nächsten ','30 Tage.',100);
 const plan=data.plan.slice(0,3);
 const timeline=desk?W-170-21-M:L;
 stroke(M+6,127,M+6,127+(plan.length-1)*61,line,1.5);
 plan.forEach((it,i)=>{
  const y=131+i*61;
  dot(M+6,y-4,5.2,blue);dot(M+6,y-4,2.35,white);
  const parts=safe(it.title).split(' · ');
  const prefix=parts.length>1?parts.shift():'0'+(i+1);
  block(prefix,M+22,y,50,bold,11.4,blue,1,12,9.5);
  block(parts.join(' · '),M+78,y,timeline-78,bold,12.6,navy,1,14,10);
  block(advice(it.action),M+22,y+15,timeline-22,base,10.65,grey,3,12.6,9.4);
 });
 const o=data.offer;
 rect(0,310,W,340,ivory);
 tag('PERSÖNLICHE RICHTOFFERTE',M,336,blue,9.6);
 const ow=L-(portrait?124:0);
 block(o.name,M,370,ow,roman,26.5,navy,1,28,19);
 write('CHF 490',M,403,bold,25,blue);
 write('einmalig',M+width('CHF 490',bold,25)+8,402,base,12,navy);
 if(portrait){
  put(portrait,R-90,324,84,84);
  const label='Sepp Zehnder';
  write(label,R-48-width(label,bold,10.5)/2,422,bold,10.5,navy);
 }
 block(o.reason,M,427,ow,base,10.9,grey,3,13,9.5);
 rule(466);
 o.items.slice(0,3).forEach((s,i)=>{
  const y=487+34.5*i;
  tick(M+1,y-4,blue,1.1);
  block(s,M+21,y,L-21,base,11.3,navy,2,13.7,10);
 });
 rule(584);
 block(o.terms,M,603,L,base,9.8,grey,4,12,9.1);
 block('Optionale Betreuung · CHF 990 pro Monat',M,673,L,bold,11.5,navy);
 block('Eine Seite pro Monat, monatlich kündbar. Start erst nach separater schriftlicher Zusage.',M,690,L,base,10.5,grey,2,12.5);
 const button=(left,label,channel)=>{
  const b=(L-12)/2,y=714,h=42;
  rect(left,y,b,h,channel==='wa'?blue:navy);
  write(label,left+17,y+25.5,bold,12.4,white);
  const xx=left+b-18,yy=y+16;
  stroke(xx-10,yy+10,xx,yy,white,1.45);stroke(xx-9,yy,xx+.7,yy,white,1.45);stroke(xx,yy,xx,yy+9,white,1.45);
  link(left,y,b,h,safeContact(o[channel],channel));
 };
 button(M,'Per WhatsApp besprechen','wa');button(M+(L+12)/2,'Per E-Mail anfragen','mail');
 block('Sepp Zehnder   ·   Guntershausen TG   ·   076 255 22 56   ·   sepp@salisepp.ch',M,780,L,base,10.4,grey);
 return doc.save();
};
})();
