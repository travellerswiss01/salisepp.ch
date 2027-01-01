/* The report is built in this tab. The only images used are SALISEPP's own assets. */
(function(){
'use strict';
const assets = new URL('.',document.currentScript?.src || location.href);
const imageData = (src,w,h,crop=false)=>new Promise(resolve=>{
 const img=new Image(), t=setTimeout(()=>resolve(null),5000);
 img.onerror=()=>{clearTimeout(t);resolve(null)};
 img.onload=()=>{
  clearTimeout(t);
  try{
   const canvas=document.createElement('canvas');
   canvas.width=w;canvas.height=h;
   const ctx=canvas.getContext('2d');
   ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);
   if(crop)ctx.drawImage(img,48,287,704,200,0,0,w,h);
   else ctx.drawImage(img,0,0,w,h);
   resolve(canvas.toDataURL('image/jpeg',.94));
  }catch{resolve(null)}
 };
 img.src=new URL(src,assets).href;
});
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
 const doc=await PDFDocument.create(),W=595.28,H=841.89,M=43,R=W-M,L=W-2*M;
 const [base,bold,roman,italic]=await Promise.all([StandardFonts.Helvetica,StandardFonts.HelveticaBold,StandardFonts.TimesRoman,StandardFonts.TimesRomanItalic].map(f=>doc.embedFont(f)));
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
 const [mark,hills]=await Promise.all([imageData('/assets/salisepp-original.webp',704,200,true),imageData('thurgau.svg',1320,422)].map(async p=>{
  try{const im=await p;return im?await doc.embedJpg(im):null}catch{return null}
 }));
 const col=v=>rgb(...v.match(/../g).map(c=>parseInt(c,16)/255));
 const navy=col('091737'),blue=col('123ed5'),soft=col('f3f6ff'),grey=col('3b5071'),line=col('d2dcee'),white=col('ffffff'),green=col('06604c'),gold=col('97540b');
 let p;
 const rect=(x,y,w,h,color)=>p.drawRectangle({x,y:H-y-h,width:w,height:h,color});
 const rule=y=>rect(M,y,L,.65,line);
 const write=(s,x,y,font,size,color)=>{if(s)p.drawText(s,{x,y:H-y,font,size,color})};
 const width=(str,font,size)=>font.widthOfTextAtSize(str,size);
 // Every field has an independent line and character budget. Fit before truncating.
 function block(str,x,y,w,font=base,sz=11,c=navy,rows=1,dy=14,min=sz){
  const txt=safe(str);if(!txt)return;
  function fit(size){
   let rest=txt;const list=[];
   for(let i=0;i<rows&&rest;i++){
    if(width(rest,font,size)<=w){list.push(rest);rest='';break}
    const last=i===rows-1,tail=last?'…':'';
    let a=0,b=rest.length;
    while(a+1<b){
     const n=(a+b)>>1;
     if(width(rest.slice(0,n)+tail,font,size)<=w)a=n;else b=n;
    }
    const cut=rest.lastIndexOf(' ',a);
    if(cut>Math.floor(a*.48))a=cut;
    list.push(rest.slice(0,a).trim()+tail);
    rest=rest.slice(a).trim();
   }
   return {list,rest};
  }
  let result=fit(sz);
  while(result.rest&&sz>min){sz=Math.max(min,sz-.5);result=fit(sz)}
  result.list.forEach((s,i)=>write(s,x,y+i*dy,font,sz,c));
 }
 function link(x,y,w,h,uri){
  // URI bytes here are ASCII, with query parameters percent-encoded.
  const hex=Array.from(uri,c=>c.charCodeAt(0).toString(16).padStart(2,'0')).join('');
  const annot=doc.context.obj({Type:'Annot',Subtype:'Link',Rect:[x,H-y-h,x+w,H-y],Border:[0,0,0],A:{Type:'Action',S:'URI',URI:PDFHexString.of(hex)}});
  p.node.addAnnot(doc.context.register(annot));
 }
 function right(s,y,font=base,size=10,color=grey){
  const t=safe(s);write(t,R-width(t,font,size),y,font,size,color);
 }
 function page(n,title){
  p=doc.addPage([W,H]);
  if(mark)p.drawImage(mark,{x:M-3,y:H-57,width:103,height:29.26});
  else write('salisepp.ch',M,49,bold,18,blue);
  right(title,47,bold,9.5,blue);
  rule(68);rule(784);
  block(host,M,807,L-112,bold,10,navy);
  right('0'+n+'   /   03',807,bold,10,blue);
 }
 const tag=(s,y,x=M,w=L)=>block(s,x,y,w,bold,9.5,blue);
 const dated=safe(data.date).slice(0,30);
 page(1,'SEO-REPORT    /    '+dated);
 if(hills)p.drawImage(hills,{x:330,y:H-172,width:222,height:71});
 tag('KOSTENLOSER WEBSITE-CHECK',99);
 block(company,M,135,280,roman,30,navy,2,28,21);
 block(host,M,186,L,bold,11,blue);
 rect(M,205,L,72,soft);rect(M,205,3,72,blue);
 tag('ERSTER EINDRUCK',225,M+15);
 block(data.positive,M+15,244,L-30,base,11,navy,2,14,9);
 block('Was du zuerst angehen kannst',M,315,L,italic,24);
 const priorities=data.priorities.slice(0,3);
 const step=priorities.length===3?112:145;
 priorities.forEach((item,i)=>{
  const y=347+i*step;
  rule(y-14);
  block('0'+(i+1),M,y+6,30,italic,19,blue);
  block(item.title,M+38,y+5,L-38,bold,13,navy,1,16,10);
  block(item.proof,M+38,y+25,L-38,base,10.5,grey,2,13,9);
  block(item.action,M+38,y+57,L-38,base,11.3,navy,priorities.length===3?3:4,14,9.3);
 });
 rule(681);tag('GEPRÜFTE SEITEN',701);
 block(data.source,M,719,L,bold,10,navy,1,12,8.5);
 if(data.otherUrl)block(data.otherUrl,M,733,L,base,10,navy,1,12,8.5);
 block(data.scope,M,749,L,base,9.5,grey,3,12,8.6);
 page(2,'BEFUNDE    /    SUCHVORSCHAU');
 block('Dein Auftritt in der Suche',M,109,L,roman,28);
 block('Eine Vorschau aus dem Seiteninhalt. Google kann andere Texte anzeigen.',M,131,L,base,11,grey);
 const snippet=(s,y,after)=>{
  if(after)rect(M,y,L,110,soft);
  else rule(y);
  tag(after?'TEXTVORSCHLAG':'AUF DER STARTSEITE',y+19,M+13,200);
  block(host,M+220,y+19,L-232,base,9.4,grey);
  block(s.title||'Kein Titel erkannt',M+13,y+41,L-26,bold,14,blue,2,16,11.5);
  block(s.description||'Keine Kurzbeschreibung erkannt',M+13,y+73,L-26,base,10.8,navy,3,13,9.5);
 };
 snippet(data.before,148,false);snippet(data.after,260,true);
 tag('NÄCHSTER KLICK',393);
 block(data.after.cta,M+104,393,L-104,bold,11.5,navy,1,14,9);
 block('Die Prüfung im Detail',M,431,L,italic,21);
 const checks=data.checks.slice(0,16),row=Math.min(25,327/Math.max(1,checks.length));
 checks.forEach((v,i)=>{
  const y=446+i*row;
  const [label,tone]=v.state==='ok'?['Erkannt',green]:v.state==='review'?['Prüfen',gold]:['Hinweis',grey];
  rule(y);
  block(v.name,M,y+row*.67,131,bold,10,navy,1,12,8.5);
  block(v.value,M+140,y+row*.67,L-210,base,10,grey,1,11,8.5);
  right(label,y+row*.67,bold,9.5,tone);
 });
 page(3,'30-TAGE-PLAN    /    UNVERBINDLICHE OFFERTE');
 block('Deine nächsten Schritte',M,108,L,roman,27);
 data.plan.slice(0,3).forEach((item,i)=>{
  const y=137+55*i;
  block('0'+(i+1),M,y,32,italic,18,blue);
  block(item.title,M+37,y,L-37,bold,12,navy,1,14,10);
  block(item.action,M+37,y+16,L-37,base,10.8,grey,2,13,9);
 });
 const o=data.offer;
 rect(M,298,L,339,soft);
 const x=M+17,w=L-34;
 tag('OFFERTE VON SEPP ZEHNDER',323,x);
 block(o.name,x,355,w,roman,24,navy,1,26,17);
 block('CHF 490 einmalig',x,381,w,bold,15,blue);
 block(o.reason,x,402,w,base,11,navy,3,13,9.5);
 o.items.slice(0,3).forEach((s,i)=>{
  rect(x,446+35*i,5,5,blue);
  block(s,x+14,451+35*i,w-14,base,11,navy,2,13.4,9.3);
 });
 rect(x,549,w,.7,line);
 block(o.terms,x,568,w,base,10,grey,5,13,9);
 block('Auf Wunsch · CHF 990 pro Monat',M,661,L,bold,11.5,navy);
 block('Eine Seite pro Monat, monatlich kündbar. Die Betreuung beginnt erst nach separater schriftlicher Zusage.',M,678,L,base,10.5,grey,2,13);
 const button=(left,label,channel)=>{
  const b=(L-12)/2;rect(left,708,b,38,channel==='wa'?blue:navy);
  write(label,left+(b-width(label,bold,11.5))/2,732,bold,11.5,white);
  link(left,708,b,38,safeContact(o[channel],channel));
 };
 button(M,'Per WhatsApp besprechen','wa');button(M+(L+12)/2,'Per E-Mail anfragen','mail');
 block('Sepp Zehnder   ·   Guntershausen TG   ·   076 255 22 56   ·   sepp@salisepp.ch',M,768,L,base,10.4,grey);
 return doc.save();
};
})();
