/* A4 property sheet. Images and contact details never leave this browser.
   Base PDF objects contain only ASCII or hex data. No user text is PDF syntax. */
(() => {
  'use strict';
  const W=2100, H=2970, scale=595.276/W;
  const clean=(s,n)=>Array.from(String(s||'').replace(/[\x00-\x1f\x7f\s]+/g,' ').trim()).slice(0,n).join('');
  const hex=s=>s.split('').map(c=>c.charCodeAt(0).toString(16).padStart(4,'0')).join('');
  // Legacy viewers that ignore ActualText still get searchable Latin names.
  const latin=s=>Array.from(s,c=>{
    const code=c.codePointAt(0),ext='€_‚ƒ„…†‡ˆ‰Š‹Œ_Ž__‘’“”•–—˜™š›œ_žŸ'.indexOf(c);
    return (code<256?code:ext<0?63:128+ext).toString(16).padStart(2,'0');
  }).join('');
  const pt=n=>(n*scale).toFixed(2);
  let fonts;
  async function loadFonts(){
    if(!document.fonts)return;
    const jobs=[document.fonts.load('400 50px DM'),document.fonts.load('700 50px DM')];
    if(window.FontFace){
      const face=new FontFace('Folio','url(/assets/fraunces-regular-web.woff)');
      jobs.push(face.load().then(f=>document.fonts.add(f)));
    }
    await Promise.race([Promise.allSettled(jobs),new Promise(r=>setTimeout(r,1400))]);
  }
  function contactURI(s){
    if(/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(s))return 'mailto:'+s;
    if(/^\+?[\d ().-]+$/.test(s)&&s.replace(/\D/g,'').length>=7)return 'tel:'+s.replace(/[^\d+]/g,'');
    return '';
  }
  function pdf(jpeg,lines){
    // Use the browser's own font rasterisation for visual fidelity. The matching
    // ActualText layer makes each label, including accented names, copyable.
    let commands='q 595.276 0 0 841.89 0 0 cm /A4 Do Q\n', link='';
    const metrics=document.createElement('canvas').getContext('2d');
    metrics.font='100px Arial, sans-serif';
    for(const {text,size,x,y,w,uri} of lines){
      const left=pt(x), bottom=pt(H-y);
      const hscale=(10000*w/(size*Math.max(1,metrics.measureText(text).width))).toFixed(2);
      commands+='/Span << /ActualText <feff'+hex(text)+'> >> BDC\n'+
        'BT /F '+pt(size)+' Tf 3 Tr '+hscale+' Tz '+left+' '+bottom+' Td <'+latin(text)+'> Tj ET\nEMC\n';
      if(uri)link='<< /Type /Annot /Subtype /Link /Rect ['+left+' '+pt(H-y-size*.3)+' '+
        pt(x+w)+' '+pt(H-y+size)+'] /Border [0 0 0] /A << /S /URI /URI ('+uri+') >> >>';
    }
    const parts=[],offsets=[];let pos=0;
    function put(item){parts.push(item);pos+=typeof item==='string'?item.length:item.size}
    function object(...items){
      offsets.push(pos);put(offsets.length+' 0 obj\n');items.forEach(put);put('\nendobj\n');
    }
    put('%PDF-1.5\n');
    object('<< /Type /Catalog /Pages 2 0 R /Lang (de-CH) >>');
    object('<< /Type /Pages /Count 1 /Kids [3 0 R] >>');
    object('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.276 841.89] /Contents 4 0 R '+
      '/Resources << /XObject << /A4 5 0 R >> /Font << /F 6 0 R >> >> '+(link?'/Annots [7 0 R] ':'')+'>>');
    object('<< /Length '+commands.length+' >>\nstream\n',commands,'endstream');
    object('<< /Type /XObject /Subtype /Image /ColorSpace /DeviceRGB /BitsPerComponent 8 '+
      '/Width '+W+' /Height '+H+' /Filter /DCTDecode /Length '+jpeg.size+' >>\nstream\n',jpeg,'\nendstream');
    object('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    if(link)object(link);
    const start=pos,count=offsets.length+1;
    put('xref\n0 '+count+'\n0000000000 65535 f \n');
    offsets.forEach(n=>put(String(n).padStart(10,'0')+' 00000 n \n'));
    put('trailer\n<< /Size '+count+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
    return new Blob(parts,{type:'application/pdf'});
  }
  window.createFolio=async({photos,title,agency,contact,demo=false,onPreview})=>{
    if(!photos||photos.length!==3||!photos.every(p=>p?.width&&p?.height))
      throw Error('Bitte drei Ansichten wählen.');
    await (fonts||(fonts=loadFonts()));
    title=clean(title,45)||'Raumansichten';agency=clean(agency,48);contact=clean(contact,48);
    const page=document.createElement('canvas');page.width=W;page.height=H;
    const g=page.getContext('2d',{alpha:false}),lines=[];
    const dark='#172f30',accent='#86552e',quiet='#405454',paper='#fcfbf7';
    const m=110,r=W-m,body=r-m;
    g.fillStyle=paper;g.fillRect(0,0,W,H);
    function line(x1,y,x2){
      g.fillStyle='#b8bbae';g.fillRect(x1,y,x2-x1,3);
    }
    function text(t,x,y,size,limit,{serif=false,bold=false,right=false,ink=dark,tracking=0,uri=''}={}){
      if(!t)return;
      const font=()=>{g.font=(bold?'700 ':'400 ')+size+'px '+(serif?'Folio, Georgia, serif':'DM, Arial, sans-serif')};
      g.letterSpacing=tracking+'px';font();
      let w=g.measureText(t).width;
      if(w>limit){size=Math.floor(size*limit/w);font();w=g.measureText(t).width}
      if(right)x-=w;
      g.fillStyle=ink;g.fillText(t,x,y,limit);
      lines.push({text:t,x,y,w:Math.min(limit,w),size,uri});
    }
    function photo(p,x,y,w,h){
      const k=Math.max(w/p.width,h/p.height),sw=w/k,sh=h/k;
      g.drawImage(p,(p.width-sw)/2,(p.height-sh)/2,sw,sh,x,y,w,h);
    }
    try{
      g.imageSmoothingQuality='high';
      // Colophon and top rule.
      g.fillStyle=accent;g.fillRect(m,119,10,42);
      text('PANORAMA 360°',m+39,156,41,810,{bold:true,tracking:6});
      text(demo?'3D-Visualisierung · Beispiel':'Drei Perspektiven',r,156,42,995,{right:true,ink:accent});
      line(m,219,r);
      text(title,m,427,154,body-8,{serif:true});
      const top=agency||contact?535:600;
      photo(photos[0],m,top,body,1175);
      photo(photos[1],m,top+1205,925,578);
      photo(photos[2],m+955,top+1205,925,578);
      line(m,top+1870,r);
      if(agency||contact){
        text('KONTAKT',m,top+1980,38,body,{bold:true,ink:accent,tracking:6});
        if(agency)text(agency,m,top+2116,92,body,{serif:true});
        if(contact)text(contact,m,top+(agency?2222:2116),agency?58:76,body,{ink:quiet,uri:contactURI(contact)});
      }else{
        text('SALISEPP 360°',m,top+2125,51,770,{bold:true});
        text('Erstellt am '+new Date().toLocaleDateString('de-CH'),r,top+2125,43,970,{right:true,ink:quiet});
      }
      if(onPreview)onPreview(page);
      const jpeg=await new Promise(resolve=>page.toBlob(resolve,'image/jpeg',.955));
      if(!jpeg||jpeg.type!=='image/jpeg')throw Error('Das PDF konnte nicht erstellt werden.');
      return pdf(jpeg,lines);
    }finally{page.width=page.height=1}
  };
})();
