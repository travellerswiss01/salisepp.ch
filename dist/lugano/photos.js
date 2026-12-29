'use strict';
// Keep the picker outside the game panels. A turn from the other phone may
// repaint either panel, even while the native camera covers the whole screen.
(()=>{
 const dialog=qs('photoBook'), area=qs('pictureContent'), views=qs('pictureViews'), message=qs('pictureMessage');
 const picker=qs('selectPicture'), camera=qs('takePicture');
 const places=[...routeStops.map(p=>p.place), ...cities.map(c=>c.title)];
 const currentSpot=()=>stops[s.ids[s.at]]?.loc??5;
 const validSpot=n=>Number.isInteger(n)&&n>=0&&n<places.length;
 // The first pose at each stop matches the mission in the game.
 // The pose choice belongs to the local photo session and never changes quiz state.
 const poses=[
  [["Thị trưởng và vệ sĩ","Die Chefin von Lugano",...routeStops[0]?.task||[]],
   ["Bồ câu tấn công!","Taubenalarm!","Một đứa chúm môi làm mỏ, giơ khuỷu tay vỗ cánh. Đứa kia nhìn lên trời, hai tay che đầu!","Eine spitzt den Mund zum Schnabel und flattert mit den Ellbogen. Die andere schaut entsetzt nach oben und schützt ihre Frisur!"]],
  [["Túi triệu franc","Die Millionentasche",...routeStops[1]?.task||[]],
   ["Ma-nơ-canh bị lỗi","Defekt im Schaufenster","Hai đứa làm ma-nơ-canh. Một đứa tạo dáng sang chảnh, đứa kia bị kẹt giữa một cái hắt hơi.","Spielt zwei Schaufensterpuppen. Eine posiert wie ein Model, die andere ist mitten im Niesen stecken geblieben."]],
  [["Cá nóc gặp đầu bếp","Kugelfisch zum Znacht",...routeStops[2]?.task||[]],
   ["Hồ đâu rồi?","Wo ist bloss der See?","Quay lưng về phía hồ. Hai đứa lấy tay làm ống nhòm, mỗi đứa tìm hồ một hướng!","Stellt euch mit dem Rücken zum See. Macht Ferngläser mit den Händen und sucht den See in zwei völlig verschiedenen Richtungen!"]],
  [["Bạn thân bỏ túi","Freundin im Taschenformat",...routeStops[3]?.task||[]],
   ["Cây gặp bão","Sturm im Park","Một đứa giơ tay làm cây. Đứa kia phồng má thổi thật mạnh. Cây nghiêng theo gió, tóc tai bay tứ tung!","Eine ist ein Baum mit ausgebreiteten Ästen. Die andere pustet mit dicken Backen. Der Baum biegt sich im Sturm!"]],
  [["Công chúa và ếch","Prinzessin und Frosch",...routeStops[4]?.task||[]],
   ["Chìa khoá đâu?","Ausgesperrt!","Một đứa khoe biệt thự như chủ nhà. Đứa kia lộn túi áo ra, mặt tái mét vì quên chìa khoá.","Eine präsentiert stolz ihre Villa. Die andere stülpt die leeren Hosentaschen nach aussen. Der Schlüssel liegt drin!"]],
  [["Ai ăn hết rồi?","Das letzte Stück Schoggi",...routeStops[5]?.task||[]],
   ["Tại Sepp đấy!","Sepp war’s!","Hai đứa cùng chỉ vào một chỗ trống và đồng thanh hét “Sepp!”. Chụp đúng lúc miệng còn há to nhé!","Zeigt beide auf dieselbe leere Stelle neben euch. Ruft «Sepp!» und drückt genau dann ab, wenn beide Münder offen sind."]],
  [["Cầu sắp sập!","Schieflage in Luzern","Hai đứa chạm đầu ngón tay trên đầu làm mái cầu. Một đứa nghiêng sang bên, đứa kia trợn mắt nhìn lên!","Bildet mit euren Armen ein Brückendach. Eine kippt zur Seite, die andere schaut entsetzt nach oben!"],
   ["Thiên nga nổi cáu","Schwan mit Hunger","Một đứa dùng tay làm mỏ thiên nga. Đứa kia giấu chiếc bánh mì tưởng tượng sau lưng, mắt nhìn chỗ khác!","Eine schnappt mit der Hand wie ein hungriger Schwan. Die andere versteckt ihr unsichtbares Brötli hinter dem Rücken und schaut weg."]],
  [["Hai tháp buồn ngủ","Zwei müde Türme","Hai đứa đứng sát vai, mỗi đứa giơ một ngón tay lên đầu làm tháp. Một tháp ngủ gật, tháp kia liếc sang.","Schulter an Schulter, je ein Finger als Turm auf dem Kopf. Ein Turm nickt ein, der andere schaut genervt rüber."],
   ["Hoá đơn cà phê","Zürcher Kaffeepreis","Một đứa nhấp cà phê bằng chiếc tách bé xíu. Đứa kia mở hoá đơn dài tận đất, mắt tròn xoe!","Eine nippt am kleinsten Espresso der Welt. Die andere rollt mit riesigen Augen eine meterlange Rechnung aus!"]],
  [["Gấu mất ngủ","Winterschlaf verpasst","Hai đứa co tay làm vuốt gấu. Một con ngáp hết cỡ, con kia vừa bị đánh thức nên cau có.","Macht Bärentatzen. Ein Bär gähnt mit weit offenem Mund, der andere wurde gerade geweckt und ist stinksauer."],
   ["Đồng hồ chạy sai","Zytglogge spinnt","Hai đứa dùng tay làm kim đồng hồ. Một đứa chỉ mười hai giờ, đứa kia chỉ sáu giờ. Nhìn nhau đầy nghi ngờ!","Spielt Uhrzeiger mit den Armen. Eine zeigt zwölf Uhr, die andere sechs. Schaut euch äusserst misstrauisch an!"]],
  [["Trôi mất dép!","Tschüss, Badeschlappe!","Một đứa bịt mũi giả vờ lặn. Đứa kia chỉ ra xa, mặt hoảng hốt vì chiếc dép vừa trôi mất!","Eine hält sich zum Abtauchen die Nase zu. Die andere zeigt entsetzt in die Ferne. Die letzte Badeschlappe schwimmt davon!"],
   ["Ban nhạc im lặng","Stumme Fasnacht","Một đứa phồng má thổi kèn tưởng tượng. Đứa kia nhăn mặt bịt tai. Tuyệt đối không phát ra tiếng!","Eine bläst mit dicken Backen in eine unsichtbare Trompete. Die andere hält sich die Ohren zu. Keinen Ton machen!"]],
  [["Suỵt!","Pssst!","Một đứa há miệng như đang hát opera. Đứa kia đưa ngón tay lên môi, lườm như cô thủ thư khó tính.","Eine singt lautlos Oper. Die andere legt den Finger auf die Lippen und wirft ihr den strengsten Bibliotheksblick zu."],
   ["Sách gì mà dày thế?","Noch ein Kapitel","Một đứa dùng hai tay mở cuốn sách khổng lồ. Đứa kia đã ngủ gục trên vai bạn từ trang đầu!","Eine öffnet mit beiden Händen ein riesiges Buch. Die andere schläft schon auf Seite eins auf ihrer Schulter ein!"]],
  [["Đài phun nước hắt hơi","Der Brunnen niest","Một đứa giả vờ hắt hơi thật mạnh. Đứa kia nghiêng đầu né, giơ tay che mặt như vừa bị tạt nước!","Eine niest wie ein Springbrunnen. Die andere weicht zur Seite aus und schützt ihr Gesicht vor dem Wasserschwall!"],
   ["Bắt lấy tia nước!","Wasser marsch!","Một đứa giả vờ xoay vòi nước thật mạnh. Đứa kia ngửa mặt, há miệng hứng cả đài phun nước!","Eine dreht einen riesigen Wasserhahn auf. Die andere legt den Kopf in den Nacken und versucht, den ganzen Springbrunnen zu trinken!"]]
 ];
 const variants=new Map();
 function prompt(n){
  const pair=poses[n], index=variants.get(n)||0;
  const [vi,de,howVi,howDe]=pair[index];
  const title=t(vi,de), line=t(howVi||'',howDe||'');
  return {title,line}
 }
 function mission(){
  const {title,line}=prompt(spot);
  return '<section class="poseCard" aria-live="polite"><div class="poseHeading"><h3>'+title+'</h3>'+
   '<svg class="poseDuo" aria-hidden="true" viewBox="0 0 82 48">'+
   '<g transform="rotate(-13 23 24)"><circle cx="23" cy="24" r="20" fill="#ffcf50"/><path d="M12 19h6m10 0h6M16 31h14"/><path d="M8 16h30l-4 9-7-1-4-5-4 5-7 1Z" fill="currentColor"/></g>'+
   '<g transform="rotate(13 58 22)"><circle cx="58" cy="22" r="20" fill="#fffdf3"/><path d="M46 18l4-3 4 3m8 0 4-3 4 3M48 24h20c-2 14-18 14-20 0Z" fill="#ff876d"/></g></svg></div>'+
   '<p>'+line+'</p><button type="button" class="poseSwap" data-picture="switchPose">'+
   '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" transform="rotate(-9 12 12)"/><path stroke-width="3.3" d="M8 9h.01M12 12h.01M16 15h.01"/></svg>'+
   t('Đổi dáng','Andere Pose')+'</button></section>'
 }
 function route(){
  if(spot>=6||draft)return '';
  const count=routeStops.filter((_,n)=>saved.has(n)).length;
  return '<nav class="photoTour" aria-label="'+t('Chọn điểm chụp ảnh','Fotoort wählen')+'"><div><b>'+
   (count===6?t('Đủ bộ rồi!','Alle sechs geschafft!'):t('Ảnh ở Lugano','Lugano-Fotos'))+'</b><span>'+count+' / 6</span></div><div class="photoSteps">'+
   routeStops.map((place,n)=>'<button type="button" data-local="'+n+'" aria-pressed="'+(spot===n)+'" aria-label="'+(n+1)+' · '+place.place+
    (saved.has(n)?t(' · Đã lưu',' · Gespeichert'):'')+'" class="'+(saved.has(n)?'hasPhoto':'')+'">'+(n+1)+(saved.has(n)?'<span aria-hidden="true">✓</span>':'')+'</button>').join('')+'</div></nav>'
 }
 const maxBytes=512*1024;
 let saved=new Map(), spot=0, draft='', tab='local', loading=false, persistent=true;
 let session=0, poll, identity='', updates=0, fetching=false, busy=false;
 let shared={mine:null,theirs:null}, chosen='theirs';
 function status(text=''){message.textContent=text}
 function button(action,label,cls='picSoft',icon=''){
  return '<button type="button" class="'+cls+'" data-picture="'+action+'">'+(icon?ico(icon):'')+label+'</button>';
 }
 const current=()=>draft||saved.get(spot)||'';
 const locationLabel=n=>'<div class="picLocation">'+ico('pin')+'<span>'+places[n]+'</span></div>';
 const pairedNow=()=>paired()&&codeOk(token)&&token===identity&&get(passKey)===identity;
 const isJPEG=value=>typeof value==='string'&&value.length<=701000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(value);
 const footerNote=()=>persistent?'':t('Không lưu được trong trình duyệt này. Hãy tải ảnh xuống trước khi rời trang.','Dieser Browser speichert das Album nur vorübergehend. Lade dein Bild vor dem Verlassen herunter.');
 function dbAction(action,key,value){
  return new Promise((resolve,reject)=>{
   const open=indexedDB.open(mount+'swissduo-pictures',1);
   open.onupgradeneeded=()=>open.result.createObjectStore('pictures',{keyPath:'spot'});
   open.onblocked=open.onerror=()=>reject(Error('storage'));
   open.onsuccess=()=>{
    const db=open.result;
    try{
     const tx=db.transaction('pictures',action==='read'?'readonly':'readwrite');
     const store=tx.objectStore('pictures');
     const request=action==='read'?store.getAll():action==='save'?store.put({spot:key,value}):store.delete(key);
     tx.oncomplete=()=>{db.close();resolve(request.result)};
     tx.onabort=()=>{db.close();reject(Error('storage'))};
    }catch(e){db.close();reject(e)}
   };
  });
 }
 let albumLoaded;
 async function loadAlbum(){
  try{
   for(const row of await dbAction('read'))if(validSpot(row.spot)&&isJPEG(row.value))saved.set(row.spot,row.value);
  }catch{persistent=false}
 }
 function readPhoto(blob){
  return new Promise((resolve,reject)=>{
   const reader=new FileReader();
   reader.onload=()=>resolve(reader.result);
   reader.onerror=reader.onabort=()=>reject(Error('file'));
   reader.readAsDataURL(blob);
  });
 }
 async function compress(file){
  if(!file?.size||file.size>30*1024*1024)throw Error('size');
  if(file.type&&!/^image\/(?:jpe?g|png|webp|heic|heif|avif|gif|bmp)$/i.test(file.type))throw Error('format');
  let picture;
  try{
   try{picture=await createImageBitmap(file,{imageOrientation:'from-image'})}
   catch{
    picture=new Image();picture.src=await readPhoto(file);
    await picture.decode();
   }
   const width=picture.naturalWidth||picture.width,height=picture.naturalHeight||picture.height;
   if(!width||!height)throw Error('format');
   const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d',{alpha:false});
   // Re-encode only pixels. Do not retain location tags or the original filename.
   for(const [limit,quality] of [[1440,.86],[1280,.77],[1024,.73],[800,.66],[600,.6]]){
    const scale=Math.min(1,limit/Math.max(width,height));
    canvas.width=Math.max(1,Math.round(width*scale));canvas.height=Math.max(1,Math.round(height*scale));
    ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(picture,0,0,canvas.width,canvas.height);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));
    if(blob&&blob.size>0&&blob.size<=maxBytes&&blob.type==='image/jpeg')return await readPhoto(blob);
   }
   throw Error('size');
  }finally{picture?.close?.()}
 }
 function download(src,n){
  return '<a class="picSoft" href="'+src+'" download="Swissduo-'+(n+1)+'.jpg">'+ico('download')+t('Tải xuống','Herunterladen')+'</a>'
 }
 function framed(src,n){
  return '<figure class="picPrint"><img src="'+src+'" alt="'+t('Ảnh tại ','Foto bei ')+places[n]+'">'+locationLabel(n)+'</figure>'
 }
 function renderLocal(){
  const src=current(), has=saved.has(spot);
  let html=src?framed(src,spot):locationLabel(spot);
  if(!draft)html+=mission();
  if(src&&draft){
   html+='<div class="picRow">'+button('keep',has?t('Thay ảnh cũ','Bild ersetzen'):t('Lưu trên máy','Hier speichern'),'picPrimary','ok')+
    button('discard',t('Bỏ qua','Verwerfen'))+'</div>';
  }else{
   if(globalThis.navigator?.mediaDevices?.getUserMedia){
    html+=button('selfie',t('Selfie cùng nhau · 3 giây','Duo-Selfie · 3 Sek.'),'picSelfie','pair')
   }
   html+='<div class="picRow poseOptions">'+button('take',t('Chụp ảnh','Foto aufnehmen'),'picSoft','camera')+button('pick',t('Chọn ảnh','Aus Galerie'),'picSoft','gallery')+'</div>';
  }
  if(src&&pairedNow()){
   html+=button('share',t('Chia sẻ với bạn cùng chơi','Mit Duo teilen'),'picShare','pair')+
   '<p class="picHint">'+t('Ảnh bạn chia sẻ sẽ thay ảnh trước của bạn trong phòng. Chỉ hai bạn xem được cho đến khi bạn xoá hoặc thay ảnh.','Nur ihr zwei seht die geteilte Kopie. Sie ersetzt dein bisheriges Duo-Foto und bleibt, bis du sie löschst oder ersetzt.')+'</p>';
  }else{
   html+='<p class="picHint">'+t('Ảnh chỉ ở trên máy này.','Das Foto bleibt auf diesem Gerät.')+(pairedNow()?t(' Bạn tự chọn khi nào chia sẻ.',' Du entscheidest, ob du es teilst.'):'')+'</p>';
  }
  if(src)html+='<div class="picTools">'+download(src,spot)+(!draft?button('remove',t('Xoá trên máy','Lokal löschen'),'picRemove','bin'):'')+'</div>';
  if(!persistent)html+='<p class="picHint">'+footerNote()+'</p>';
  if(saved.size&&!draft){
   html+='<div class="picShelf"><h3>'+t('Ảnh trên máy','Auf diesem Gerät')+' · '+saved.size+'</h3><div class="picRoll">';
   for(const [n,img] of [...saved].sort((a,b)=>a[0]-b[0])){
    html+='<button type="button" data-local="'+n+'" aria-pressed="'+(n===spot)+'" aria-label="'+places[n]+'"><img alt="" src="'+img+'"></button>';
   }
   if(spot!==currentSpot()&&!saved.has(currentSpot()))html+='<button type="button" data-local="'+currentSpot()+'" aria-label="'+places[currentSpot()]+'">'+ico('camera')+'</button>';
   html+='</div></div>';
  }
  return html+route()+(!draft&&spot<6&&collageMode()?button('poster',missing().length?t('Xem ảnh ghép','Zur Collage'):collageTitle(),'collageJump','gallery'):'')
 }
 function renderShared(){
  const mine=shared.mine,other=shared.theirs;
  if(!mine&&!other)return '<div class="picEmpty">'+ico('pair')+'<p>'+t('Chưa có ảnh nào được chia sẻ. Chọn ảnh trên máy rồi nhấn “Chia sẻ với bạn cùng chơi”.','Noch keine gemeinsamen Bilder. Wähle auf deinem Gerät ein Foto und tippe auf «Mit Duo teilen».')+'</p></div>';
  if(!shared[chosen])chosen=other?'theirs':'mine';
  const picture=shared[chosen];
  const who=key=>key==='mine'?t('Ảnh của bạn','Dein Foto'):t('Ảnh của bạn cùng chơi','Vom zweiten Handy');
  let html='<div class="picPeople">';
  for(const key of ['mine','theirs'])if(shared[key])html+='<button type="button" data-who="'+key+'" aria-pressed="'+(chosen===key)+'">'+who(key)+'</button>';
  html+='</div>'+framed(picture.value,picture.spot)+'<div class="picTools">'+download(picture.value,picture.spot);
  if(chosen==='theirs'&&picture.spot<6&&!saved.has(picture.spot))
   html+=button('adopt',t('Thêm vào ảnh ghép','Zur Collage hinzufügen'),'picSoft','gallery');
  if(chosen==='mine')html+=button('unshare',t('Gỡ ảnh đã chia sẻ','Für beide löschen'),'picRemove','bin');
  html+='</div><p class="picHint">'+t('Mỗi người có thể chia sẻ một ảnh. Ảnh đã tải về máy vẫn được giữ.','Jede Person kann ein Foto teilen. Bereits heruntergeladene Kopien bleiben erhalten.')+'</p>';
  return html
 }
 // Only locally saved Lugano pictures count. Never add a teammate's photo automatically.
 const collageMode=()=>typeof swissCollage!=='undefined';
 const slots=()=>routeStops.map((_,n)=>saved.get(n));
 const missing=()=>routeStops.map((_,n)=>n).filter(n=>!saved.has(n));
 let poster=false,story=false,full=false,output=null,revision=0,rendering=false,renderError=false;
 const collageTitle=()=>t('Ảnh ghép Lugano','Eure Lugano-Collage');
 function invalidate(){
  revision++;output=null;rendering=false;renderError=false
 }
 function showPoster(){
  if(!collageMode())return;
  poster=true;tab='local';draft='';dialog.scrollTop=0;status();
 }
 function collagePage(){
  const holes=missing();
  const back=button('album',t('Quay lại thử thách','Zurück zu den Posen'),'collageBack');
  if(holes.length){
   const tiles=routeStops.map((place,n)=>{
    const value=saved.get(n);
    return '<button class="collageTile" data-picture="tile" data-slot="'+n+'" aria-label="'+(n+1)+' · '+place.place+'">'+
     (value?'<img src="'+value+'" alt="">':ico('camera'))+'<b>'+(n+1)+'</b></button>'
   }).join('');
   return '<div class="collageIntro"><b>'+t('Hai đứa ở Lugano','Zu zweit in Lugano')+'</b><span>'+(6-holes.length)+' / 6</span></div>'+
    '<p class="collageNote">'+t('Chạm vào một ô để chụp ảnh hoặc chọn ảnh có sẵn. Đủ 6 ảnh trên máy này là có ngay ảnh ghép!','Tippt auf ein Feld für die Fotoaufgabe oder wählt Bilder aus der Galerie. Sobald alle sechs Fotos auf diesem Gerät gespeichert sind, entsteht eure Collage.')+'</p>'+
    '<div class="collageTiles">'+tiles+'</div>'+
    button('import',t('Chọn ảnh từ thư viện','Aus Galerie ergänzen'),'picSelfie','gallery')+
    '<p class="collageNote">'+t('Chỉ điền vào ô trống, theo thứ tự bạn chọn. Ảnh được lưu trên máy này.','Die Bilder füllen nur leere Felder in Auswahlreihenfolge und bleiben auf diesem Gerät.')+'</p>'+back
  }
  const format=(name,label,on)=>'<button data-picture="'+name+'" type="button" aria-pressed="'+on+'">'+label+'</button>';
  const switcher='<div class="collageFormats">'+format('feed',t('Bài đăng','Beitrag')+' · 4∶5',!story)+format('story','Story · 9∶16',story)+'</div>';
  if(!output){
   if(renderError)return switcher+'<p class="collageNote">'+t('Không tạo được ảnh ghép. Hãy thử lại nhé.','Die Collage konnte nicht erstellt werden.')+'</p>'+button('retryPoster',t('Thử lại','Nochmals versuchen'),'picSelfie')+back;
   return switcher+'<p class="collageWait" role="status">'+t('Đang ghép 6 ảnh…','Eure sechs Fotos werden zusammengesetzt …')+'</p>'+back
  }
  const ready=swissCollage.canShare(output.file);
  const cta=ready?button('sendPoster',t('Chia sẻ ảnh ghép','Collage teilen'),'picSelfie','sendPhoto'):'';
  const save='<a class="'+(ready?'collageSave':'picSelfie')+'" href="'+output.src+'" download="'+output.name+'">'+ico('download')+t('Lưu ảnh JPG','Als JPG speichern')+'</a>';
  const hint=ready?t('Chọn WhatsApp hoặc Instagram trong mục chia sẻ. Nếu không thấy ứng dụng, hãy lưu ảnh rồi mở ứng dụng đó.','Wählt WhatsApp oder Instagram im Teilen-Menü. Fehlt die App, speichert das Bild und öffnet es dort.'):t('Lưu ảnh rồi chọn ảnh trong WhatsApp hoặc Instagram.','Speichert das Bild und wählt es in WhatsApp oder Instagram aus.');
  return switcher+'<div class="collageProof"><img alt="'+collageTitle()+'" src="'+output.src+'" width="1080" height="'+(story?1920:1350)+'"></div>'+
   '<button type="button" class="collageFit" data-picture="fit" aria-pressed="'+full+'">'+(full?'✓ ':'')+t('Giữ trọn khung hình','Ganze Fotos zeigen')+'</button>'+
   cta+save+'<p class="collageNote">'+hint+'</p>'+back
 }
 async function preparePoster(){
  if(!poster||rendering||renderError||output||missing().length)return;
  const tag=revision;
  rendering=true;
  try{
   const next=await swissCollage.make(slots(),story,full);
   if(tag===revision)output=next;
  }catch{if(tag===revision)renderError=true}
  finally{
   if(tag===revision){
    rendering=false;
    if(poster&&dialog.open&&!busy)renderBook()
   }
  }
 }
 async function sendPoster(){
  if(!output)return;
  const tag=revision;
  const answer=await swissCollage.share(output.file);
  if(answer==='save'&&tag===revision&&dialog.open&&poster){
   status(t('Hãy lưu ảnh rồi mở WhatsApp hoặc Instagram.','Bitte das JPG speichern und in WhatsApp oder Instagram öffnen.'));
   area.querySelector?.('.collageSave')?.focus?.()
  }
 }
 async function keep(n,value){
  await albumLoaded;
  if(persistent)try{await dbAction('save',n,value)}catch{persistent=false}
  saved.set(n,value);
  if(n<6)invalidate()
 }
 const batch=qs('albumImport');
 batch.addEventListener('change',()=>{
  const files=Array.from(batch.files||[]);batch.value='';
  if(!files.length||!dialog.open||!poster)return;
  run(async alive=>{
   await albumLoaded;const holes=missing();
   if(files.length>holes.length){
    status(t('Chỉ còn '+holes.length+' ô trống. Vui lòng chọn ít ảnh hơn.','Es sind noch '+holes.length+' Plätze frei. Bitte weniger Bilder wählen.'));return
   }
   loading=true;
   const pending=[];
   for(const file of files){
    if(!alive())return;
    status(t('Đang mở ảnh ','Bild wird vorbereitet ')+(pending.length+1)+' / '+files.length);
    const value=await compress(file);
    if(!isJPEG(value))throw Error('format');
    pending.push(value)
   }
   if(!alive())return;
   for(let i=0;i<pending.length;i++)await keep(holes[i],pending[i]);
   if(alive()){status(persistent?'':footerNote());dialog.scrollTop=0}
  })
 });

 function renderBook(){
  qs('pictureTitle').textContent=poster?collageTitle():t('Thử thách chụp ảnh','Foto-Challenge');
  if(poster){
   views.replaceChildren();
   area.innerHTML=collagePage();
   dialog.querySelectorAll('button:not(#photoClose)').forEach(b=>b.disabled=busy);
   if(!busy)preparePoster();
   return
  }
  const connected=pairedNow();
  if(!connected)tab='local';
  views.innerHTML=connected?'<div class="picTabs">'+button('local',t('Máy này','Mein Handy'),tab==='local'?'selected':'unselected')+button('duo',t('Hai đứa','Unser Duo')+(shared.theirs?' •':''),tab==='duo'?'selected':'unselected')+'</div>':'';
  area.innerHTML=tab==='duo'?renderShared():renderLocal();
  dialog.querySelectorAll('button:not(#photoClose)').forEach(b=>b.disabled=busy);
 }
 async function request(part,body){
  if(!pairedNow())throw Error('pair');
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),16000);
  try{
   const res=await fetch(apiBase+'/api/photo/'+part,{method:'POST',referrerPolicy:'origin',headers:{'X-Duo-Pass':identity},
    credentials:'omit',cache:'no-store',signal:controller.signal,body});
   if(!res.ok)throw Error(String(res.status));
   return res
  }finally{clearTimeout(timer)}
 }
 async function refresh(){
  if(!dialog.open||poster||!pairedNow()||document.hidden||busy||fetching)return;
  const stamp=++updates;
  fetching=true;
  try{
   const list=await (await request('list')).json();
   const next={mine:null,theirs:null};
   await Promise.all(['mine','theirs'].map(async key=>{
    const item=list[key];
    if(!item||!validSpot(Number(item.spot)))return;
    if(item.id&&item.id===shared[key]?.id){next[key]=shared[key];return}
    const blob=await (await request(key)).blob();
    if(blob.type!=='image/jpeg'||!blob.size||blob.size>maxBytes)throw Error('format');
    const value=await readPhoto(blob);
    if(!isJPEG(value))throw Error('format');
    next[key]={id:item.id,spot:Number(item.spot),value}
   }));
   if(stamp!==updates||!dialog.open||!pairedNow())return;
   const changed=shared.mine?.id!==next.mine?.id||shared.theirs?.id!==next.theirs?.id;
   shared=next;
   if(changed&&!busy&&!poster)renderBook();
   if(message.dataset.network==='1'){message.dataset.network='';status()}
  }catch{
   if(stamp===updates&&tab==='duo'&&dialog.open){
    message.dataset.network='1';status(t('Không tải được ảnh. Đang thử lại…','Duo-Fotos nicht erreichbar. Neuer Versuch läuft …'));
   }
  }finally{if(stamp===updates)fetching=false}
 }
 async function openAlbum(n){
  if(dialog.open)return;
  poster=n==='collage'&&collageMode();
  const id=++session;spot=validSpot(n)?n:currentSpot();draft='';tab='local';identity=token;
  shared={mine:null,theirs:null};chosen='theirs';busy=false;fetching=false;loading=false;
  qs('pictureTitle').textContent=t('Thử thách chụp ảnh','Foto-Challenge');
  qs('photoClose').setAttribute('aria-label',t('Đóng','Schliessen'));
  message.dataset.network='';status();renderBook();dialog.showModal();dialog.scrollTop=0;
  await (albumLoaded??=loadAlbum());
  if(id!==session||!dialog.open)return;
  if(!busy&&!draft)renderBook();
  let connected=pairedNow();
  if(connected)refresh();
  poll=setInterval(()=>{
   if(connected!==pairedNow()){
    connected=pairedNow();
    if(!connected)shared={mine:null,theirs:null};
    if(!busy)renderBook()
   }
   if(connected)refresh();
  },5000);
 }
 function errorText(error){
  if(error.message==='size'||error.message==='413')return t('Chọn ảnh nhỏ hơn 30 MB nhé.','Wähle ein Bild unter 30 MB.');
  if(error.message==='429')return t('Đợi vài giây rồi thử lại nhé.','Versuche es in ein paar Sekunden nochmals.');
  if(error.message==='format'||error.message==='415'||loading)return t('Không đọc được ảnh này. Hãy thử ảnh JPG hoặc PNG.','Dieses Bild lässt sich nicht öffnen. Probiere ein JPG oder PNG.');
  return t('Không thực hiện được. Hãy thử lại nhé.','Das hat nicht geklappt. Bitte nochmals versuchen.');
 }
 async function run(task){
  if(busy)return;
  const id=session;
  busy=true;updates++;fetching=false;message.dataset.network='';status();
  dialog.querySelectorAll('button:not(#photoClose)').forEach(b=>b.disabled=true);
  try{await task(()=>id===session&&dialog.open)}
  catch(error){if(id===session)status(errorText(error))}
  finally{if(id===session&&dialog.open){busy=false;loading=false;renderBook()}}
 }
 // Mobile devices use the native camera. Desktop browsers often ignore capture
 // and open a second file picker, so offer a viewfinder when a webcam is available.
 async function useWebcam(selfie=false){
  await run(async alive=>{
   let stream, stopped=false, cancel;
   const cancelled=new Promise(resolve=>{cancel=()=>{stopped=true;resolve(null)}});
   const stop=()=>stream?.getTracks().forEach(track=>track.stop());
   const hide=()=>{if(document.hidden)cancel()};
   const failed=()=>status(t('Không mở được camera. Hãy cho phép truy cập hoặc chọn ảnh có sẵn.','Kamera nicht verfügbar. Erlaube den Kamerazugriff oder wähle ein Bild aus der Galerie.'));
   views.replaceChildren();dialog.scrollTop=0;
   area.innerHTML=(selfie?'<p class="poseCue">'+prompt(spot).line+'</p>':locationLabel(spot))+
    '<div class="picFrame"><video class="picCamera'+(selfie?' front':'')+'" muted playsinline autoplay hidden></video><span class="picCount" role="status"></span></div><div class="picRow poseOptions">'+
    button('shutter',selfie?t('Bắt đầu · 3 giây','Start · 3 Sek.'):t('Chụp','Auslösen'),'picPrimary','camera')+button('cancelCamera',t('Huỷ','Abbrechen'))+'</div>';
   const video=area.querySelector('video'),shutter=area.querySelector('[data-picture="shutter"]'),back=area.querySelector('[data-picture="cancelCamera"]');
   shutter.disabled=true;
   back.addEventListener('click',cancel,{once:true});
   dialog.addEventListener('close',cancel);
   document.addEventListener('visibilitychange',hide);
   window.addEventListener('pagehide',cancel);
   try{
    status(t('Đang mở camera…','Kamera wird geöffnet …'));
    const request=navigator.mediaDevices.getUserMedia({video:{...(selfie?{facingMode:{ideal:'user'}}:{}),width:{ideal:1600},height:{ideal:1200}},audio:false}).then(cameraStream=>{
     stream=cameraStream;
     if(stopped||!alive()){stop();return null}
     return stream;
    });
    if(!await Promise.race([request,cancelled])||!alive())return;
    stream.getVideoTracks()[0].addEventListener('ended',cancel,{once:true});
    video.srcObject=stream;video.hidden=false;video.muted=true;
    await Promise.race([video.play(),cancelled]);
    if(stopped||!alive())return;
    status();shutter.disabled=false;shutter.focus({preventScroll:true});
    const shoot=new Promise(resolve=>shutter.addEventListener('click',()=>resolve(true),{once:true}));
    if(!await Promise.race([shoot,cancelled])||!alive())return;
    shutter.disabled=true;
    if(selfie){
     const count=area.querySelector('.picCount');
     for(let sec=3;sec>0;sec--){
      count.textContent=String(sec);
      await Promise.race([new Promise(resolve=>setTimeout(resolve,1000)),cancelled]);
      if(stopped||!alive()||document.hidden)return;
     }
     count.textContent='';
    }
    const frame=document.createElement('canvas');
    frame.width=video.videoWidth;frame.height=video.videoHeight;
    frame.getContext('2d').drawImage(video,0,0);
    stop();video.srcObject=null;video.hidden=true;
    const image=await new Promise(resolve=>frame.toBlob(resolve,'image/png'));
    if(!image||!alive()||stopped)return;
    const value=await compress(image);
    if(alive()&&!stopped&&isJPEG(value)){draft=value;dialog.scrollTop=0}
   }catch{if(alive()&&!stopped)failed()}
   finally{
    if(stopped&&alive())status();
    stopped=true;stop();video.srcObject=null;
    dialog.removeEventListener('close',cancel);
    document.removeEventListener('visibilitychange',hide);
    window.removeEventListener('pagehide',cancel);
   }
  });
 }
 for(const input of [camera,picker])input.addEventListener('change',()=>{
  const file=input.files?.[0];input.value='';
  if(!file||!dialog.open)return;
  run(async alive=>{
   loading=true;status(t('Đang mở ảnh…','Foto wird vorbereitet …'));
   const src=await compress(file);
   if(!isJPEG(src))throw Error('format');
   if(alive()){draft=src;status();dialog.scrollTop=0}
  })
 });
 document.addEventListener('click',event=>{
  const entry=event.target.closest('button[data-foto]');
  if(entry&&!entry.disabled)openAlbum(entry.dataset.foto==='collage'?'collage':Number(entry.dataset.foto));
 });
 dialog.addEventListener('click',event=>{
  const btn=event.target.closest('button');
  if(!btn||btn.disabled)return;
  if(btn.id==='photoClose')return dialog.close();
  if(busy)return;
  const action=btn.dataset.picture;
  if(action==='adopt'&&tab==='duo'&&chosen==='theirs'&&shared.theirs){
   const {spot:n,value}=shared.theirs;
   if(n<6&&!saved.has(n))return run(async alive=>{
    await keep(n,value);
    if(!alive())return;
    spot=n;tab='local';dialog.scrollTop=0;
    if(!missing().length)showPoster();
    if(!poster||!persistent)status(persistent?t('Đã lưu ảnh trên máy.','Im Album gespeichert.'):footerNote())
   })
  }
  if(action==='sendPoster')return sendPoster();
  if(action==='import'){batch.value='';batch.click();return}
  if(action==='poster'){showPoster();renderBook();return}
  if(action==='album'||action==='tile'){
   if(action==='tile')spot=Number(btn.dataset.slot);
   poster=false;tab='local';status();renderBook();dialog.scrollTop=0;return
  }
  if(['story','feed','fit','retryPoster'].includes(action)){
   if(action==='fit')full=!full;
   else if(action!=='retryPoster'){
    if(story===(action==='story'))return;
    story=action==='story'
   }
   invalidate();status();renderBook();return
  }
  if(action==='selfie')return useWebcam(true);
  if(action==='take'&&globalThis.navigator?.mediaDevices?.getUserMedia&&globalThis.matchMedia?.('(pointer:fine)').matches&&
     !navigator.userAgentData?.mobile&&!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent))return useWebcam();
  if(action==='pick'||action==='take'){
   status();const input=action==='take'?camera:picker;input.value='';
   try{input.click()}catch{status(t('Hãy chọn ảnh trong thư viện.','Bitte wähle ein Foto aus deiner Galerie.'))}
   return
  }
  status();message.dataset.network='';
  if(action==='switchPose'){
   variants.set(spot,((variants.get(spot)||0)+1)%poses[spot].length);
   renderBook();
   area.querySelector?.('.poseSwap')?.focus?.({preventScroll:true});
   return
  }
  if(btn.dataset.local!==undefined){const n=Number(btn.dataset.local);if(validSpot(n))spot=n}
  else if(btn.dataset.who&&['mine','theirs'].includes(btn.dataset.who))chosen=btn.dataset.who;
  else if(action==='local'||action==='duo'){tab=action;if(tab==='duo')refresh()}
  else if(action==='discard')draft='';
  else if(action==='keep'&&draft)return run(async alive=>{
   const value=draft,n=spot;
   await keep(n,value);
   if(alive()){
    draft='';
    if(n<6&&!missing().length&&collageMode())showPoster();
    if(!poster||!persistent)status(persistent?t('Đã lưu trên máy này.','Auf diesem Gerät gespeichert.'):footerNote())
   }
  });
  else if(action==='remove')return run(async alive=>{
   const n=spot;
   if(persistent)await dbAction('delete',n);
   else try{await dbAction('delete',n)}catch{}
   saved.delete(n);invalidate();if(alive())status(t('Đã xoá ảnh trên máy.','Lokales Bild entfernt.'))
  });
  else if(action==='share'&&current())return run(async alive=>{
   const n=spot, value=current();
   status(t('Đang chia sẻ…','Foto wird geteilt …'));
   const bytes=Uint8Array.from(atob(value.split(',')[1]),x=>x.charCodeAt(0));
   const result=await (await request('put/'+n,bytes)).json();
   if(!result.ok)throw Error('share');
   if(!alive())return;
   shared.mine={id:result.id,spot:n,value};chosen='mine';tab='duo';dialog.scrollTop=0;
   status(t('Đã chia sẻ trong phòng của hai bạn.','Mit deinem Duo geteilt.'));
  });
  else if(action==='unshare'&&chosen==='mine')return run(async alive=>{
   const result=await (await request('delete')).json();
   if(!result.ok)throw Error('delete');
   if(alive()){shared.mine=null;status(t('Đã gỡ ảnh khỏi phòng.','Aus dem Duo entfernt.'))}
  });
  renderBook();dialog.scrollTop=0;
 });
 dialog.addEventListener('close',()=>{
  poster=false;invalidate();session++;updates++;clearInterval(poll);identity='';shared={mine:null,theirs:null};draft='';
  camera.value=picker.value='';area.replaceChildren();views.replaceChildren();status()
 });
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&dialog.open)refresh()});
 let lastFinish=false;
 async function atFinish(){
  if(!collageMode()||lastFinish||modal.open||dialog.open||returned||document.hidden)return;
  lastFinish=true;
  await (albumLoaded??=loadAlbum());
  if(!missing().length&&s.at===stops.length&&!modal.open&&!dialog.open)openAlbum('collage')
 }
 document.addEventListener('swissduo-finish',atFinish);
 if(arrival.searchParams.get('collage')==='1'&&!modal.open&&!returned&&(!previousHost||codeOk(token))){
  const url=new URL(location.href);url.searchParams.delete('collage');history.replaceState(null,'',url);
  openAlbum('collage')
 }else if(arrival.searchParams.get('foto')==='1'&&!modal.open&&!returned&&(!previousHost||codeOk(token))){
  const url=new URL(location.href),target=url.searchParams.get('ort');
  url.searchParams.delete('foto');url.searchParams.delete('ort');history.replaceState(null,'',url);
  openAlbum(/^[1-6]$/.test(target)?Number(target)-1:currentSpot())
 }else if(s.at===stops.length&&s.ids.length===stops.length)atFinish();
})();
