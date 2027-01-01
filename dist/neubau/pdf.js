'use strict';
// Single-page, offline PDF. All offsets are measured in bytes in the WinAnsi stream.
function offerPDF(s,jpeg,day) {
  const esc=t=>String(t).replace(/’/g,'\x92').replace(/–/g,'\x96').replace(/[^\x20-\xff]/g,' ').replace(/[()\\]/g,m=>'\\'+m);
  const green='0.078 0.255 0.204',ink='0.1 0.17 0.15',grey='.29 .35 .32';
  let stream='';
  function text(x,y,str,size=11,font=1,color=ink){
    stream+='BT /F'+font+' '+size+' Tf '+color+' rg 1 0 0 1 '+x+' '+(842-y)+' Tm ('+esc(str)+') Tj ET\n'
  }
  const line=y=>stream+='.86 .88 .85 RG .65 w 40 '+(842-y)+' m 555 '+(842-y)+' l S\n';
  const right=(y,amt,size=11,weight=1,force=false)=>{
    const str=amt||force?money(amt):'Inklusive';
    const width=amt||force?(2.111+.278+.556*String(amt).length+.222*(str.split('’').length-1)):4.18;
    text(550-size*width,y,str,size,weight)
  };
  text(41,42,'SALISEPP 360°   /   WOHNATELIER',10,2,green);text(400,42,'A2–'+code(s)+'   ·   '+day,10,1,grey);line(55);
  text(40,94,'Am Obstgarten',31,3,green);
  text(41,117,'Aadorf TG   ·   Wohnung A2   ·   4½ Zimmer   ·   118 m²',11,1,grey);
  if(jpeg)stream+='q 515 0 0 218.67 40 488 cm /Img Do Q\n';
  else text(42,250,'Musterprojekt Aadorf TG',26,3,green);
  text(40,390,'Ihre Musterofferte',21,3,green);
  text(40,418,'POSITION',9,2,grey);text(223,418,'AUSWAHL',9,2,grey);text(502,418,'BETRAG',9,2,grey);line(427);
  let y=448;
  for(const [a,b,n] of lines(s)){
    text(40,y,a);text(223,y,b,11,2);right(y,n);line(y+9);y+=29
  }
  y+=7;text(40,y,'Aufpreise insgesamt',11,1,grey);right(y,price(s)-basePrice,11,1,true);y+=33;
  text(40,y,'Gesamtpreis',17,2,green);right(y,price(s),17,2);
  line(767);text(40,789,'Fiktives Musterprojekt mit Beispielpreisen in CHF. Diese Darstellung ist unverbindlich.',10,1,grey);
  text(40,805,'Zum Öffnen in der Demo unter «Info» den Code A2–'+code(s)+' eingeben. Keine Reservation oder Bestellung.',10,1,grey);
  const obj=[
   '<< /Type /Catalog /Pages 2 0 R >>',
   '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
   '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R >> '+(jpeg?'/XObject << /Img 8 0 R >>':'')+' >> /Contents 7 0 R >>',
   ...['Helvetica','Helvetica-Bold','Times-Roman'].map(n=>'<< /Type /Font /Subtype /Type1 /BaseFont /'+n+' /Encoding /WinAnsiEncoding >>'),
   '<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream'
  ];
  if(jpeg)obj.push('<< /Type /XObject /Subtype /Image /ColorSpace /DeviceRGB /Width 1260 /Height 535 /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.length+' >>\nstream\n'+jpeg+'\nendstream');
  let file='%PDF-1.4\n%\xff\xff\xff\xff\n',offsets=[0];
  obj.forEach((v,i)=>{offsets.push(file.length);file+=(i+1)+' 0 obj\n'+v+'\nendobj\n'});
  const x=file.length;file+='xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(o=>(''+o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+x+'\n%%EOF';
  const data=new Uint8Array(file.length);for(let i=0;i<file.length;i++)data[i]=file.charCodeAt(i);return data
}
