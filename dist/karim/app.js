'use strict';
const $=q=>document.querySelector(q);
const $$=q=>Array.from(document.querySelectorAll(q));
const panel=$('#panel'), content=$('#content');
let ar=new URLSearchParams(location.search).get('lang')==='ar';
const t=(en,arabic)=>ar?arabic:en;
const local=pair=>pair[ar?1:0];
const number=x=>x.toLocaleString('en-US');
const amount=x=>ar?number(x)+' درهم':'AED '+number(x);
const icon=(name,cls='')=>'<svg aria-hidden="true" class="'+cls+'"><use href="#'+name+'"/></svg>';
const btn=(action,text,symbol='arrow',cls='diagonal')=>'<button class="btn" data-action="'+action+'">'+text+icon(symbol,cls)+'</button>';
const original=$$('[data-ar],[data-label],[data-alt]').map(el=>[el,el.dataset.ar?el.textContent:el.dataset.alt?el.alt:el.ariaLabel]);
const homes=[
 {name:['Al Yasmeen 1','الياسمين 1'],img:'stone',line:['A rooftop terrace and a private entrance','سطح واسع ومدخل مستقل'],detail:['An unfurnished annex with three en-suite bedrooms, two balconies and a small courtyard.','ملحق غير مفروش بثلاث غرف نوم ماستر وشرفتين وفناء صغير.'],beds:3,baths:4,area:2156,rent:60000,ref:'RNT-7DX7G7',path:'al-yasmeen-al-yasmeen-1-183820536'},
 {name:['Al Jurf 3','الجرف 3'],img:'sun',line:['Two suites opposite Woodlem Park School','غرفتا نوم ماستر مقابل مدرسة وودلم بارك'],detail:['An unfurnished apartment in a new building, with a balcony and separate laundry room.','شقة غير مفروشة في مبنى جديد مع شرفة وغرفة غسيل مستقلة.'],beds:2,baths:3,area:1544,rent:45000,ref:'RNT-NV7GL3',path:'al-jurf-al-jurf-3-180957892'},
 {name:['Al Nuaimiya 2','النعيمية 2'],img:'oak',line:['A studio by the Afghan Kebab junction','استوديو بجوار إشارة كباب الأفغاني'],detail:['Listed as an unfurnished studio with split air conditioning in Nuaimia Two Tower. Please confirm the layout with Karim.','استوديو غير مفروش بمكيّف سبليت بحسب وصف الإعلان في برج النعيمية 2. يرجى تأكيد التقسيم الداخلي مع كريم.'],beds:0,baths:1,area:430,rent:15000,ref:'RNT-U6WF8G',path:'al-nuaimiya-al-nuimiya-2-nuaimia-two-tower-186917503'}
];
const caption=[['Ajman Corniche, UAE','كورنيش عجمان، الإمارات'],['Ajman skyline, UAE','أفق عجمان، الإمارات'],['Ajman dunes, UAE','كثبان عجمان، الإمارات']];
const karim='971558225980',sepp='41762552256';
const saved=new Set();
let onlySaved=false,slide=0,viewer,selected=-1,previous,panoramaLoad,viewNo=0;
function scene(delta=0){
  slide=(slide+delta+3)%3;
  const imgs=$$('.scenery img');
  if(!imgs[slide].hasAttribute('src')) imgs[slide].src=imgs[slide].dataset.src;
  imgs.forEach((img,i)=>img.classList.toggle('active',i===slide));
  $('#current').textContent='0'+(slide+1);
  $('#caption').textContent=local(caption[slide]);
  $('.track i').style.transform='translateX('+slide*100+'%)';
}
let touch;
$('.hero').addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null;},{passive:true});
$('.hero').addEventListener('touchend',e=>{
  if(!touch)return;
  const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
  if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.6)scene((ar?1:-1)*Math.sign(dx));
  touch=null;
},{passive:true});
function setLanguage(){
  document.documentElement.lang=t('en','ar');
  document.documentElement.dir=t('ltr','rtl');
  document.title=t('At home in Ajman · A preview for Karim Salah','بيتك في عجمان · عرض خاص لكريم صلاح');
  original.forEach(([el,en])=>{
    if(el.dataset.ar)el.textContent=t(en,el.dataset.ar);
    else if(el.dataset.alt)el.alt=t(en,el.dataset.alt);
    else el.setAttribute('aria-label',t(en,el.dataset.label));
  });
  $('#language span').lang=t('ar','en');
  $('#language span').textContent=t('العربية','English');
  scene();render();
}
$('#language').onclick=()=>{
  ar=!ar;
  const url=new URL(location.href);
  if(ar)url.searchParams.set('lang','ar');else url.searchParams.delete('lang');
  history.replaceState(null,'',url);setLanguage();
};
const beds=n=>n===0?t('Studio','استوديو'):t(n+(n===1?' bed':' beds'),['','غرفة نوم','غرفتان','٣ غرف'][n]);
function facts(h){
  return '<div class="features"><span>'+icon('bed')+beds(h.beds)+'</span><span>'+icon('bath')+(ar?['','حمام','','٣ حمامات','٤ حمامات'][h.baths]:h.baths+(h.baths===1?' bath':' baths'))+'</span><span>'+icon('area')+'<bdi>'+number(h.area)+t(' ft²',' قدم²')+'</bdi></span></div>';
}
const price=h=>'<div class="price"><b>'+amount(h.rent)+'</b> '+t('/ year','سنوياً')+'</div>';
const photo=(h,cls)=>'<div class="'+cls+'"><img src="'+h.img+'.jpg" alt="" '+(cls==='frame'?'loading="lazy"':'')+'><span class="tag">'+t('Style reference','صورة توضيحية')+'</span></div>';
function render(){
  const wanted=homes.map((h,i)=>i).filter(i=>saved.has(i));
  if(!wanted.length)onlySaved=false;
  $('#saved').innerHTML=icon('heart')+(onlySaved?t('All homes','كل العقارات'):t('Saved','المفضلة')+' · '+saved.size);
  $('#saved').setAttribute('aria-pressed',String(onlySaved));
  $('#cards').innerHTML=homes.map((h,i)=>onlySaved&&!saved.has(i)?'':'<article>'+photo(h,'frame')+
    '<button data-action="save" data-id="'+i+'" class="like round" aria-pressed="'+saved.has(i)+'" aria-label="'+
    (saved.has(i)?t('Remove from saved','إزالة من المفضلة'):t('Save','حفظ'))+' · '+local(h.name)+'">'+icon('heart')+'</button>'+
    '<div class="unit"><h3><button data-action="details" class="details" data-id="'+i+'">'+local(h.name)+'</button></h3>'+icon('arrow','diagonal')+'</div>'+
    '<p class="desc">'+local(h.line)+'</p>'+facts(h)+price(h)+'</article>').join('');
  $('.compare').hidden=!saved.size;
  $('#compareText').textContent=wanted.map(i=>local(homes[i].name)).join('  ·  ');
}
$('#saved').onclick=()=>{
  if(saved.size){onlySaved=!onlySaved;render();}
  else openBox(wrap(t('Saved homes','المفضلة'),t('Your shortlist','قائمتك المختصرة'),'<p>'+t('Tap the heart on a home to save it. You can ask Karim about all your favourites in one message.','اضغط على القلب لحفظ أي عقار، ثم استفسر عن كل ما اخترته في رسالة واحدة لكريم.')+'</p><div class="actions">'+btn('close',t('View homes','عرض العقارات'))+'</div>'));
};
function wrap(tag,title,body){return '<div class="pad"><div class="overline">'+tag+'</div><h2 id="modalTitle">'+title+'</h2>'+body+'</div>'}
function cleanup(){
  if(viewer){viewer.destroy();viewer=null;}
}
function openBox(html,cls=''){
  cleanup();panel.className=cls;
  content.innerHTML=html;
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
  $('.close').focus({preventScroll:true});
}
panel.addEventListener('close',()=>{cleanup();content.replaceChildren()});
panel.addEventListener('click',e=>{
  if(e.target!==panel)return;
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();
});
const source=h=>'https://www.propertyfinder.ae/en/plp/rent/apartment-for-rent-ajman-'+h.path+'.html';
function details(i){
  selected=i;
  const h=homes[i],terms=h.beds===3?t('4 cheques','٤ شيكات'):t('4 or 6 instalments','٤ أو ٦ دفعات');
  openBox(photo(h,'topPic')+wrap('Ajman · '+h.ref,local(h.name),
    '<p>'+local(h.line)+'</p>'+facts(h)+price(h)+'<p>'+local(h.detail)+'</p>'+
    '<p class="fine">'+t('Annual lease','عقد سنوي')+' · '+terms+'</p>'+
    '<a class="textLink" target="_blank" rel="noopener noreferrer" href="'+source(h)+'">'+t('Original photos on Property Finder','الصور الأصلية على بروبرتي فايندر')+icon('arrow','diagonal')+'</a>'+
    '<div class="actions">'+btn('property',t('Request a viewing','اطلب معاينة'))+'</div>'+
    '<button data-action="short" class="textLink">'+t('Need a shorter stay?','تبحث عن مدة أقصر؟')+'</button>'));
}
const wa=(no,msg)=>'https://wa.me/'+no+'?text='+encodeURIComponent(msg);
function message(text,from){
  previous=from;
  openBox(wrap(t('To Karim Salah','إلى كريم صلاح'),t('Your enquiry','طلبك'),
    '<div class="note" id="message"></div><div class="actions"><a class="btn" id="chat" target="_blank" rel="noopener noreferrer">'+icon('wa')+t('Open WhatsApp','افتح واتساب')+'</a><button class="btn ghost" data-action="copy">'+icon('copy')+'<span>'+t('Copy','نسخ')+'</span></button></div><p class="fine" id="copyHint" aria-live="polite">'+t('Opens a draft in Karim’s business chat. You choose whether to send it.','تُفتح مسودة في محادثة كريم التجارية. الإرسال متروك لك.')+'</p><button class="textLink" data-action="back">'+icon('arrow','back')+t('Back','رجوع')+'</button>'));
  $('#message').textContent=text;
  $('#chat').href=wa(karim,text);
}
async function copyText(){
  const el=$('#message');
  try{await navigator.clipboard.writeText(el.textContent);
    $('[data-action=copy]').innerHTML=icon('tick')+t('Copied','تم النسخ');}
  catch{
    const range=document.createRange();range.selectNodeContents(el);
    const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
    $('#copyHint').textContent=t('Text selected. Choose Copy on your device.','تم تحديد النص. اختر نسخ على جهازك.');
  }
}
function askFor(ids,action){
  const summary=ids.map(i=>{const h=homes[i];return local(h.name)+' · '+h.ref+' · '+amount(h.rent)+t('/year',' سنوياً')}).join('\n');
  message(t('Hi Karim, I’d like to arrange a viewing in Ajman.\n','مرحباً أستاذ كريم، أرغب في تحديد موعد للمعاينة في عجمان.\n')+summary+
    t('\nCould you confirm availability, the total move-in cost including deposit and fees, and your next viewing slots? Thank you!','\nهل يمكنك تأكيد التوفر والتكلفة الإجمالية عند الانتقال بما فيها التأمين والرسوم وأقرب مواعيد المعاينة؟ شكراً لك.') ,action);
}
let criteria={months:12,rooms:0,furniture:'any',budget:'',date:''};
const durations={1:['1 month','شهر'],3:['3 months','٣ أشهر'],6:['6 months','٦ أشهر'],12:['1 year','سنة']};
const furniture={any:['Either','لا فرق'],yes:['Furnished','مفروش'],no:['Unfurnished','غير مفروش']};
function pills(key,options){
  return '<div class="pills">'+options.map(([value,txt])=>'<button type="button" aria-pressed="'+(criteria[key]===value)+'" data-action="set" data-key="'+key+'" data-value="'+value+'">'+txt+'</button>').join('')+'</div>';
}
const annual=()=>criteria.months===12;
function updateMatches(){
  const {rooms,furniture,budget}=criteria;
  const found=homes.findIndex(h=>h.beds===rooms&&annual()&&furniture!=='yes'&&(!budget||h.rent<=Number(budget)));
  $('#period').textContent=annual()?t('Yearly budget · AED','الميزانية السنوية بالدرهم'):t('Monthly budget · AED','الميزانية الشهرية بالدرهم');
  $('#match').innerHTML=found<0?t('No exact match here. Ask Karim to find other options.','لا يوجد تطابق هنا. اطلب من كريم اقتراح خيارات أخرى.'):
    t('Possible match · ','خيار مناسب · ')+'<button type="button" data-action="details" data-id="'+found+'">'+local(homes[found].name)+' · '+amount(homes[found].rent)+'</button>';
}
function brief(){
  const options=Object.entries(furniture).map(([v,txt])=>'<option value="'+v+'" '+(v===criteria.furniture?'selected':'')+'>'+local(txt)+'</option>').join('');
  openBox(wrap(t('Rental enquiry','طلب إيجار'),t('Your home in <em>Ajman</em>','بيتك في <em>عجمان</em>'),
    '<form id="request"><fieldset><legend>'+t('Rental period','مدة الإيجار')+'</legend>'+pills('months',[1,3,6,12].map(m=>[m,local(durations[m])]))+'</fieldset>'+
    '<fieldset><legend>'+t('Home size','حجم العقار')+'</legend>'+pills('rooms',[0,1,2,3].map(n=>[n,beds(n)]))+'</fieldset>'+
    '<div class="pair"><label>'+t('Furnishing','الأثاث')+'<select id="furniture">'+options+'</select></label>'+
    '<label><span id="period"></span><input id="budget" type="number" step="1" min="1" max="99999999" inputmode="numeric" placeholder="'+t('Flexible','مرنة')+'"></label></div>'+
    '<label>'+t('Move-in date (optional)','تاريخ الانتقال (اختياري)')+'<input type="date" id="date"></label>'+
    '<div id="match" aria-live="polite"></div><div class="actions"><button type="submit" class="btn">'+t('Preview my message','مراجعة الرسالة')+icon('arrow','go')+'</button></div></form>'));
  const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());
  $('#date').min=d.toISOString().slice(0,10);
  ['date','budget','furniture'].forEach(k=>{
    const el=$('#'+k);el.value=criteria[k];
    el.oninput=()=>{criteria[k]=el.value;updateMatches();};
  });
  $('#request').onsubmit=e=>{e.preventDefault();previewBrief()};
  updateMatches();
}
function previewBrief(){
  const {months,rooms,furniture:chosen,budget,date}=criteria;
  const when=date?new Intl.DateTimeFormat(t('en-GB','ar-AE'),{dateStyle:'long'}).format(new Date(date+'T12:00:00')):t('Flexible','مرن');
  const duration=local(durations[months])+(annual()?'':t(' only, no annual contract',' فقط، من دون عقد سنوي'));
  const text=[t('Hi Karim, could you help me find a home in Ajman?','مرحباً أستاذ كريم، أبحث عن عقار للإيجار في عجمان.'),
    t('Rental period: ','مدة الإيجار: ')+duration,
    t('Size: ','عدد الغرف: ')+beds(rooms),
    t('Furnishing: ','الأثاث: ')+local(furniture[chosen]),
    t('Budget: ','الميزانية: ')+(budget?amount(Number(budget))+(annual()?t(' per year',' سنوياً'):t(' per month, all in',' شهرياً شاملة جميع التكاليف')):t('Flexible','مرنة')),
    t('Move-in: ','الانتقال: ')+when,
    t('Please send your best options with photos, the total including bills and fees, and any refundable deposit separately. Thanks!','هل يمكنك إرسال أفضل الخيارات مع الصور والسعر الإجمالي شاملاً الفواتير والرسوم، ومبلغ التأمين المسترد بشكل منفصل؟ شكراً لك.')];
  message(text.join('\n'),'brief');
}
function changeFilter(button){
  const key=button.dataset.key,val=Number(button.dataset.value),wasYear=annual();
  criteria[key]=val;
  if(wasYear!==annual()){$('#budget').value='';criteria.budget=''}
  $$('[data-key="'+key+'"]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
  updateMatches();
}
function agent(){
  const request=t('Hi Sepp, I tried the Ajman demo. Could we put one of my properties online in English and Arabic? Please send me the scope and price for a pilot.','مرحباً سيب، جرّبت نموذج عجمان. هل يمكننا إطلاق صفحة لأحد عقاراتي بالعربية والإنجليزية؟ أرسل لي تفاصيل التجربة وتكلفتها من فضلك.');
  openBox(wrap(t('A personal demo by Sepp','عرض خاص من سيب'),t('Karim, <em>welcome.</em>','أهلاً بك <em>يا كريم</em>'),
    '<p>'+t('You asked me what I was looking for. That gave me an idea for your clients. Here’s what you could receive on WhatsApp before the first viewing.','سألتني عمّا أبحث عنه، فألهمني سؤالك فكرة لعملائك. هكذا يمكن أن تصلك تفاصيل طلبهم على واتساب قبل أول معاينة.')+'</p>'+
    '<div class="note"><span class="label">'+t('Example enquiry','مثال على طلب')+'</span>'+t('Hi Karim, can I view the two-bedroom in Al Jurf 3 this week? My annual budget is AED 45,000. I can move in next month. Are six payments possible?','مرحباً كريم، هل أستطيع معاينة الشقة ذات الغرفتين في الجرف 3 هذا الأسبوع؟ ميزانيتي 45,000 درهم سنوياً ويمكنني الانتقال الشهر القادم. هل يمكن الدفع على ست دفعات؟')+'</div>'+
    '<p>'+t('Pick one property. I can build its English and Arabic page with your own photos and a 360° tour from your panorama.','اختر عقاراً واحداً. يمكنني إعداد صفحته بالعربية والإنجليزية باستخدام صورك وإضافة جولة تفاعلية من صورك البانورامية.')+'</p>'+
    '<div class="actions"><a class="btn" target="_blank" rel="noopener noreferrer" href="'+wa(sepp,request)+'">'+icon('wa')+t('Discuss a pilot with Sepp','تواصل مع سيب لتجربة عقار')+'</a></div>'+
    '<p class="fine">'+t('WhatsApp draft · Sepp Zehnder, SALISEPP Switzerland','مسودة واتساب · سيب تسيندر، ساليسيب سويسرا')+'</p>'+
    '<button class="textLink" data-action="brief">'+t('Try the renter’s form','جرّب نموذج المستأجر')+icon('arrow','go')+'</button>'));
}
const angles=[{yaw:151.6,pitch:-9,name:['Kitchen','المطبخ']},{yaw:-26,pitch:-13,name:['Bed','السرير']},{yaw:-87,pitch:-11,name:['Lounge','الجلوس']}];
function loadPlayer(){
  if(window.pannellum)return Promise.resolve();
  if(panoramaLoad)return panoramaLoad;
  panoramaLoad=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='/360/pannellum.js';script.onload=resolve;
    script.onerror=()=>{panoramaLoad=null;reject(new Error('player'))};
    document.head.appendChild(script);
  });
  return panoramaLoad;
}
function changeView(i){
  if(!viewer||!viewer.isLoaded())return;
  viewNo=i;
  const a=angles[i];
  viewer.lookAt(a.pitch,a.yaw,innerWidth<660?77:98,matchMedia('(prefers-reduced-motion: reduce)').matches?0:900);
  $$('[data-action="angle"]').forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
}
async function tour(){
  viewNo=0;
  openBox('<h2 id="modalTitle" class="sceneTitle">'+t('360° · Sample studio','٣٦٠° · استوديو نموذجي')+'</h2><div id="sphere"></div><div class="sceneTools"><div class="pills">'+angles.map((a,i)=>'<button data-action="angle" aria-pressed="'+(i===0)+'" data-id="'+i+'">'+local(a.name)+'</button>').join('')+'</div><small id="tip" aria-live="polite">'+t('Loading the studio…','جارٍ تحميل الاستوديو…')+'</small><div class="zoom"><button class="round" data-action="out" aria-label="'+t('Zoom out','تصغير')+'">'+icon('minus')+'</button><button class="round" data-action="in" aria-label="'+t('Zoom in','تكبير')+'">'+icon('plus')+'</button></div></div>','tour');
  const box=$('#sphere');
  const failed=()=>{
    if(!box.isConnected)return;
    cleanup();
    box.className='flat';box.replaceChildren();
    $('.sceneTools').innerHTML='<p style="color:white">'+t('Static preview · ','معاينة ثابتة · ')+'<a style="text-decoration:underline" target="_blank" rel="noopener noreferrer" href="/41/nordlicht.webp">'+t('View the full panorama','شاهد الصورة البانورامية')+'</a></p>';
  };
  try{
    await loadPlayer();if(!box.isConnected)return;
    viewer=window.pannellum.viewer('sphere',{
      type:'equirectangular',panorama:'/41/nordlicht.webp',autoLoad:true,
      showControls:false,showFullscreenCtrl:false,showZoomCtrl:false,
      yaw:angles[0].yaw,pitch:angles[0].pitch,hfov:innerWidth<660?77:98,minHfov:42,maxHfov:116,
      backgroundColor:[.06,.14,.15],mouseZoom:true,keyboardZoom:true,touchPanSpeedCoeffFactor:1,
      strings:{loadingLabel:t('Loading…','جارٍ التحميل…')}
    });
    viewer.on('load',()=>{
      if(!box.isConnected)return;
      $('#tip').textContent=t('Drag to look around · Sample only','اسحب لتغيير اتجاه النظر · نموذج فقط');
      viewer.resize();
    });
    viewer.on('error',()=>setTimeout(failed,0));
  }catch{failed()}
}
function credits(){
  const link=(url,txt)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+txt+'</a>';
  const slugs={8319468:'dubai-sea-shore-with-bahi-ajman-palace-hotel',8319452:'beach-in-dubai-at-sunset',26651573:'dunes-of-desert',27059631:'decor-in-luxurious-apartment',29149090:'modern-living-room-interior-with-beige-sofa',7534562:'light-bedroom-with-comfortable-bed'};
  const pic=(id,person)=>link('https://www.pexels.com/photo/'+slugs[id]+'-'+id+'/',person);
  openBox(wrap('SALISEPP',t('Credits','المصادر'),'<p>'+t('An independent design demo for Karim Salah. Listing details come from Property Finder. Interior photos are illustrative.','تصميم تجريبي مستقل لكريم صلاح. تفاصيل العقارات من بروبرتي فايندر والصور الداخلية توضيحية.')+'</p><ul>'+
   homes.map(h=>'<li>'+link(source(h),local(h.name)+' · '+h.ref)+'</li>').join('')+
   '<li>Ajman · '+pic('8319468','Mikhail Nilov')+' / '+pic('8319452','Mikhail Nilov')+' / '+pic('26651573','Imthiyaz Syed')+'</li>'+
   '<li>Interiors · '+pic('27059631','Wilcle Nunes')+' / '+pic('29149090','AJ Ahamad')+' / '+pic('7534562','Max Vakhtbovych')+' · '+link('https://www.pexels.com/license/','Pexels')+'</li>'+
   '<li>360° · '+link('https://polyhaven.com/a/brown_photostudio_04','Sergej Majboroda, Poly Haven')+' (CC0) · '+link('https://pannellum.org/','Pannellum')+'</li>'+
   '<li>'+link('font-licenses.txt','Instrument Serif, DM Sans, Amiri, Noto Sans Arabic · SIL OFL')+'</li></ul>'));
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-action]');if(!button)return;
  const id=Number(button.dataset.id);
  switch(button.dataset.action){
    case 'prev':scene(-1);break;
    case 'next':scene(1);break;
    case 'save':{
      const pos=scrollY;
      if(saved.has(id))saved.delete(id);else saved.add(id);
      render();($('[data-action=save][data-id="'+id+'"]')||$('#saved')).focus({preventScroll:true});
      if(!onlySaved&&Math.abs(scrollY-pos)>5)window.scrollTo({top:pos,behavior:'instant'});break;
    }
    case 'details':details(id);break;
    case 'property':askFor([selected],'details');break;
    case 'compare':askFor(Array.from(saved),'compare');break;
    case 'set':changeFilter(button);break;
    case 'short':
      if(button.closest('dialog'))criteria.rooms=homes[selected].beds;
      if(annual()){criteria.months=1;criteria.budget=''}
      brief();break;
    case 'brief':brief();break;
    case 'copy':copyText();break;
    case 'close':panel.close();break;
    case 'back':if(previous==='details')details(selected);else if(previous==='brief')brief();else panel.close();break;
    case 'agent':agent();break;
    case 'credits':credits();break;
    case 'tour':tour();break;
    case 'angle':changeView(id);break;
    case 'in':case 'out':if(viewer)viewer.setHfov(viewer.getHfov()+(button.dataset.action==='in'?-15:15),250);break;
  }
});
setLanguage();
if(location.hash==='#karim')agent();
