'use strict';
const qs=id=>document.getElementById(id);
const play=qs('play'), modal=qs('dialog');
const art={
 pin:'<path d="M20 10c0 5-6 10-8 12C10 20 4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
 user:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a7 6 0 0 1 7-6h2a7 6 0 0 1 7 6v2Z"/>',
 ok:'<path d="m5 12 4.5 5L19 7" stroke-width="3"/>',
 bulb:'<path d="M8 16c0-3-3-4-3-8a7 7 0 1 1 14 0c0 4-3 5-3 8ZM9 20h6m-4 3h2"/>',
 pair:'<circle cx="8" cy="7" r="3.5"/><path d="M1 21v-2a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v2m0-17a3.5 3.5 0 0 1 0 7m3 3c3 1 4 3 4 7"/>',
 fold:'<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16"/>',
 voice:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 choco:'<g stroke="none"><rect x="3" y="0" width="18" height="24" rx="2.2" fill="#613625"/><path fill="#985535" d="M4.6 1.5h6.6v6H4.6zm8.3 0h6.6v6h-6.6zM4.6 9h6.6v5H4.6zM13 9h6.6v5H13z"/><path d="M3 10 12 14 21 10v12q0 2-2 2H5q-2 0-2-2Z" fill="#d94531"/><path d="M10.8 15h2.4v2.3h2.3v2.4h-2.3V22h-2.4v-2.3H8.5v-2.4h2.3Z" fill="#fffdf3"/></g>'};
const ico=name=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+art[name]+'</svg>';
// Correct answer first in the data. A fresh permutation is saved for each game.
const stops=[
{place:'Piazza della Riforma',q:['Ở Lugano, người ta chủ yếu nói tiếng gì?','Welche Sprache spricht man in Lugano hauptsächlich?'],a:[['Tiếng Ý','Italienisch'],['Tiếng Pháp','Französisch'],['Tiếng Đức','Deutsch']],
hint:['Hãy nghĩ đến lời chào “Buongiorno!”','Denkt an die Begrüssung «Buongiorno!»'],
phrase:'Buongiorno!',pron:'buon · GIOR · no',meaning:['Xin chào!','Guten Tag!'],
why:['Lugano thuộc bang Ticino, vùng nói tiếng Ý của Thụy Sĩ.','Lugano liegt im italienischsprachigen Tessin.'],
task:['Chào nhau bằng tiếng Ý rồi tạo dáng như thể cả Lugano là của hai bạn!','Begrüsst euch auf Italienisch und posiert, als würde euch ganz Lugano gehören!']},
{place:'Via Nassa',q:['Bạn muốn hỏi giá một chiếc túi. Bạn nói gì?','Ihr wollt den Preis einer Tasche wissen. Was sagt ihr?'],
a:['Quanto costa?','Dov’è la stazione?','Come ti chiami?'],hint:['“Quanto” có nghĩa là “bao nhiêu”.','«Quanto» bedeutet «wie viel».'],
phrase:'Quanto costa?',pron:'QUAN · to   COS · ta',meaning:['Bao nhiêu tiền?','Wie viel kostet das?'],
why:['Via Nassa là một phố mua sắm ở Lugano.','Die Via Nassa ist eine Einkaufsstrasse in Lugano.'],
task:['Một bạn hỏi giá bằng tiếng Ý. Bạn kia bán chiếc túi vô hình với giá một triệu franc!','Eine fragt auf Italienisch nach dem Preis. Die andere verkauft eine unsichtbare Tasche für eine Million Franken!']},
{place:'Giardini Belvedere',map:'Giardini Belvedere, Riva Antonio Caccia',q:['“Lago di Lugano” là gì?','Was bedeutet «Lago di Lugano»?'],
a:[['Hồ Lugano','Luganersee'],['Ga Lugano','Bahnhof Lugano'],['Phố cổ Lugano','Altstadt von Lugano']],
hint:['Hãy nghĩ đến chỗ có thuyền buồm.','Wo fahren die Segelboote?'],
phrase:'Dov’è il lago?',pron:'do · VÈ   il   LA · go',meaning:['Hồ ở đâu?','Wo ist der See?'],
why:['“Lago” là hồ. “Lungolago” là đường dạo ven hồ.','«Lago» heisst See. «Lungolago» ist die Uferpromenade.'],
task:['Một bạn hỏi đường ra hồ. Bạn kia chỉ tay về phía hồ rồi kêu “Ụm bò!” Ai cười trước?','Eine fragt nach dem See. Die andere zeigt aufs Wasser und macht «Muuuuh!» Wer lacht zuerst?']},
{place:'Parco Ciani',q:['Bạn muốn nhờ chụp ảnh. Bạn nói gì?','Ihr möchtet um ein Foto bitten. Wie geht das?'],
a:['Una foto, per favore.','Un caffè, per favore.','Il conto, per favore.'],hint:['“Per favore” là “làm ơn”. Bạn muốn xin thứ gì?','«Per favore» heisst «bitte». Um was genau bittet ihr?'],
phrase:'Una foto, per favore.',pron:'U · na   FO · to   per   fa · VO · re',meaning:['Chụp giúp mình một tấm ảnh nhé.','Ein Foto, bitte.'],
why:['Ở công viên này, bạn có thể dạo bộ ngay bên hồ.','Im Parco Ciani könnt ihr direkt am See spazieren.'],
task:['Thử chụp sao cho một bạn trông như đang ngồi trên lòng bàn tay của bạn kia!','Eine steht weit hinten. Haltet die Hand vor die Kamera, bis die andere winzig klein darauf sitzt!']},
{place:'Villa Ciani',q:['Villa Ciani nằm trong công viên nào?','In welchem Park steht die Villa Ciani?'],
a:['Parco Ciani','Parco San Grato','Parco Tassino'],hint:['Tên biệt thự cũng là một phần tên công viên.','Der Name der Villa steckt im Namen des Parks.'],
phrase:'Che bello!',pron:'che   BEL · lo',meaning:['Đẹp quá!','Wie schön!'],
why:['Công viên mang tên gia đình Ciani, chủ cũ của biệt thự.','Der Park trägt den Namen der Familie Ciani, der die Villa einst gehörte.'],
task:['Một bạn bắt chước một con vật mà không phát ra tiếng. Đoán đúng thì cùng nói “Che bello!”','Eine macht stumm ein Tier nach. Sobald die andere es errät, sagt ihr zusammen «Che bello!»']},
{place:'Piazza Cioccaro',q:['Trong tiếng Ý, “cioccolato” có nghĩa là gì?','Was heisst «cioccolato» auf Deutsch?'],
a:[['Sô-cô-la','Schokolade'],['Phô mai','Käse'],['Bánh mì','Brot']],hint:['Một thanh ngọt làm từ ca cao.','Daraus macht man süsse Tafeln mit Kakao.'],
phrase:'Chi ha mangiato il cioccolato?',pron:'chi   ha   man · GIA · to   il   cioc · co · LA · to',meaning:['Ai ăn hết sô-cô-la rồi?','Wer hat die Schoggi verputzt?'],
why:['“Chi” là “ai”, “ha mangiato” là “đã ăn”.','«Chi» heisst «wer», «ha mangiato» heisst «hat gegessen».'],
task:['Một bạn hỏi câu trên bằng tiếng Ý. Bạn kia nhìn thật nghiêm và đáp “Sepp!”','Eine stellt die Frage auf Italienisch. Die andere schaut ganz ernst und antwortet «Sepp!»']}];
// Keep saved data separate when the game is mounted under a subdirectory.
const mount=new URL('.',location.href).pathname.slice(1);
const key=mount+'lugano-duo-v1';
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function initial(lang='vi',ids=[0,1,2,3,4,5]){return {lang,ids,orders:ids.map(()=>shuffle([0,1,2])),at:0,wrong:ids.map(()=>[]),solved:false}}
function valid(s){return s&&['vi','de'].includes(s.lang)&&Array.isArray(s.ids)&&s.ids.length>0&&s.ids.length<=6&&s.ids.every(v=>Number.isInteger(v)&&v>=0&&v<6)&&Number.isInteger(s.at)&&s.at>=0&&s.at<=s.ids.length&&typeof s.solved==='boolean'&&s.orders.length===s.ids.length&&s.orders.every(o=>o.slice().sort().join('')==='012'&&o.every(Number.isInteger))&&s.wrong.length===s.ids.length&&s.wrong.every(w=>Array.isArray(w)&&w.every(x=>x===1||x===2))}
let s=initial();
try{let old=JSON.parse(localStorage.getItem(key));if(valid(old))s=old}catch{}
const arrival=new URL(location.href);
const onSalisepp=['https://salisepp.ch','https://www.salisepp.ch'].includes(arrival.origin);
const serviceOrigin='https://lugano-duo.biottoslaedeli.chatgpt.site';
const apiBase=onSalisepp?serviceOrigin:'';
const previousHost=arrival.origin===serviceOrigin;
// Do not copy secret codes across origins. Existing owners can view their
// code on their original device. New checkouts start on their return origin.
function toSalisepp(purchase){
 const dest=new URL('https://www.salisepp.ch/lugano/');
 dest.searchParams.set('lang',s.lang);
 if(purchase)dest.searchParams.set('pass','1');
 location.replace(dest.href)
}
const returned=arrival.searchParams.get('checkout')==='return';
const sessionTag=returned?arrival.searchParams.get('session_id')||'':'';
if(returned){
 arrival.searchParams.delete('checkout');arrival.searchParams.delete('session_id');
 history.replaceState(null,'',arrival.pathname+arrival.search+arrival.hash);
}
const requested=new URL(location.href).searchParams.get('lang');if(['vi','de'].includes(requested))s.lang=requested;
const t=(v,d)=>s.lang==='vi'?v:d;
const tr=x=>Array.isArray(x)?t(...x):x;
const save=()=>{try{localStorage.setItem(key,JSON.stringify(s))}catch{}};
const loc=i=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent((stops[i].map||stops[i].place)+', Lugano, Switzerland');
const map=(i,body)=>'<a href="'+loc(i)+'" target="_blank" rel="noopener noreferrer" aria-label="'+t('Bản đồ','Karte')+' · '+stops[i].place+'">'+body+'</a>';
const act=(name,label,css='next')=>'<button class="'+css+'" data-do="'+name+'">'+label+'</button>';
function transition(){render();window.scrollTo(0,0);play.focus({preventScroll:true})}
function render(){
 save();
 document.documentElement.lang=s.lang;
 document.title='Lugano Duo · '+t('Chiến dịch Schoggi','Operation Schoggi');
 for(let l of ['vi','de'])qs(l).setAttribute('aria-pressed',l===s.lang);
 qs('book').title=t('Sổ tay tiếng Ý','Italienisch lernen');qs('book').setAttribute('aria-label',qs('book').title);qs('close').setAttribute('aria-label',t('Đóng','Schliessen'));
 const total=s.ids.length,finished=s.at===total,i=s.ids[s.at]??5,item=stops[i],count=finished?total:s.at+Number(s.solved),wrong=s.wrong[s.at]||[];
 document.querySelector('.lake').style.objectPosition=(finished?50:[42,59,32,49,60,44][i])+'% 55%';
 qs('step').textContent=finished?t('Hoàn thành','Geschafft'):t('Trạm ','Station ')+(s.at+1)+' / '+total;
 qs('segments').innerHTML=s.ids.map((n,j)=>'<i class="'+(j<count?'done':j===s.at?'now':'')+'"></i>').join('');
 qs('station').innerHTML=finished?'<div class="place"><h2>Bravissime!</h2></div>':'<button class="placewrap" data-do="atlas" data-lu="'+i+'"><span class="place">'+ico('pin')+'<span class="placename">'+item.place+'</span></span><span class="maptext">'+ico('fold')+t('Bản đồ','Karte')+'</span></button>';
 const score='<span class="score">'+ico('choco')+count+' / '+total+'</span>';
 let html='';
 if(finished){
  const misses=s.ids.filter((v,j)=>s.wrong[j].length>0);
  html='<div class="summary">'+ico('choco').repeat(total)+'</div><h1 class="win">'+t('Hai bạn làm được rồi!','Ihr habt’s geschafft!')+'</h1><p class="translate">'+t('Đúng ngay lần đầu','Auf Anhieb richtig')+' · '+(total-misses.length)+' / '+total+'</p><p class="notes">'+t('Sepp thú nhận “Mình chỉ ăn một miếng thôi. Cả thanh vẫn còn nguyên một miếng mà!”','Sepp gesteht «Ich wollte nur ein Stück essen. Und die ganze Tafel war ja noch am Stück!»')+'</p>'+
   (misses.length?act('practice',t('Ôn lại câu chưa đúng','Fehler nochmals üben')):act('phrases',t('Ôn tiếng Ý','Italienisch wiederholen')))+act('new',t('Chơi lại từ đầu','Neue Runde'),'replay')+(misses.length?act('phrases',t('Sổ tay tiếng Ý','Alle Sätze ansehen'),'linkbutton'):'');
 }else if(!s.solved){
  html='<div class="line"><span class="tag">'+ico('user')+t('Người chơi ','Spielerin ')+(s.at%2+1)+t('',' ist dran')+'</span>'+score+'</div><h1>'+tr(item.q)+'</h1><div class="options">'+s.orders[s.at].map((id,j)=>'<button data-answer="'+id+'" '+(wrong.includes(id)?'disabled class="bad"':'')+'><span class="key">'+(wrong.includes(id)?'×':'ABC'[j])+'</span><span>'+tr(item.a[id])+'</span></button>').join('')+'</div>';
  html+=wrong.length?'<p class="help miss">'+ico('bulb')+'<span>'+t('Thử lại nhé! ','Noch ein Versuch! ')+tr(item.hint)+'</span></p>':'<p class="help">'+ico('pair')+'<span>'+t('Hai bạn thay phiên nhau trả lời để cùng thu thập sô-cô-la.','Wechselt euch ab und sammelt gemeinsam Schoggi.')+'</span></p>';
 }else{
  html='<div class="line"><span class="tag good">'+ico('ok')+t('Đúng rồi!','Richtig!')+'</span>'+score+'</div><div class="lesson"><div class="phrase"><b lang="it">'+item.phrase+'</b>'+'</div><p class="translate">'+tr(item.meaning)+'</p><p class="speakstatus" role="status"></p><p class="notes">'+tr(item.why)+'</p></div><div class="act"><h3>'+t('Thử thách cho hai bạn','Jetzt seid ihr beide dran')+'</h3><p>'+tr(item.task)+'</p></div>'+
    act('next',s.at===total-1?t('Xem kết quả','Zum Ergebnis'):t('Lượt tiếp theo · Người chơi ','Weiter mit Spielerin ')+((s.at+1)%2+1));
 }
 if(!finished && s.solved)stamp('lugano-'+i);
 if(finished)stamp('lugano');
 qs('sources').innerText=t('Ảnh & nguồn tham khảo','Fotos und Quellen');
 const opened=unlocked();
 let promo=t('Khám phá Thụy Sĩ','Schweiz entdecken');
 if(finished)promo=t('Mở hộ chiếu Thụy Sĩ','Schweizer Reisepass öffnen');
 else if(s.solved)promo=(i===0||owned?t('Đã mở khóa · ','Freigeschaltet · '):t('Khám phá · ','Entdecken · '))+cities[i].title;
 else if(!opened)promo=t('Trả lời đúng để mở khóa Luzern','Mit der richtigen Antwort Luzern freischalten');
 else promo=t('Hộ chiếu Thụy Sĩ','Schweizer Reisepass');
 const action=s.solved&&!finished?'city'+i:'passport';
 html+='<button class="passbtn" data-do="'+action+'"><img alt="" src="'+cities[s.solved&&!finished?i:0].id+'.jpg"><span>'+promo+'</span><b>'+(s.solved&&!finished?(i?(owned?t('Đã mua','Gekauft'):'CHF 4.90'):t('Miễn phí','Gratis')):(opened?Number(owned?6:1):0)+' / 6')+'</b></button>';
 if(!owned&&!pending)html+=act('prepare',t('Mở thêm 5 thành phố · CHF 4.90','5 weitere Städte · CHF 4.90'),'passSale');
 play.innerHTML=html;play.classList.remove('appear');void play.offsetWidth;play.classList.add('appear');
}
function book(){
 
 qs('modalTitle').textContent=t('Sổ tay tiếng Ý','Italienisch für unterwegs');
 qs('modalbody').innerHTML='<p class="small">'+t('Cùng nhau luyện nói. Chạm vào tên địa điểm để xem bản đồ.','Sprecht zu zweit. Tippt auf den Ortsnamen für die Karte.')+'</p>'+stops.map((st,i)=>'<div class="entry">'+map(i,ico('pin')+st.place)+'<div><b lang="it">'+st.phrase+'</b>'+'</div><p>'+tr(st.meaning)+'</p><p class="speakstatus" role="status"></p></div>').join('')+act('back',t('Quay lại','Zurück zum Spiel'))+act('restart',t('Chơi lại từ đầu','Runde neu starten'),'linkbutton');
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function restart(){
 qs('modalTitle').textContent=t('Chơi lại từ đầu?','Neu anfangen?');
 qs('modalbody').innerHTML='<p>'+t('Kết quả hiện tại sẽ bị xóa.','Dabei wird der aktuelle Spielstand gelöscht.')+'</p>'+act('new',t('Bắt đầu lại','Neu starten'))+act('back',t('Tiếp tục chơi','Weiterspielen'),'replay');
 modal.scrollTop=0;
}
document.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.id==='de'||b.id==='vi'){
  s.lang=b.id;
  try{const u=new URL(location.href);u.searchParams.delete('lang');history.replaceState(null,'',u)}catch{}
  render();return;
 }
 if(b.id==='book')return book();
 if(b.id==='sources')return credits();
 if(b.id==='close')return modal.close();

 if(b.dataset.answer!==undefined&&!s.solved&&s.at<s.ids.length){
  const v=Number(b.dataset.answer);
  if(v===0){s.solved=true;transition()}
  else if(!s.wrong[s.at].includes(v)){s.wrong[s.at].push(v);render();play.querySelector('button:not(:disabled)')?.focus({preventScroll:true})}
  return
 }
 switch(b.dataset.do){
  case 'passport':return passport();
  case 'next':if(s.solved){s.at++;s.solved=false;transition()}break;
  case 'back':modal.close();break;
  case 'phrases':book();break;
  case 'restart':restart();break;
  case 'new':if(modal.open)modal.close();s=initial(s.lang);transition();break;
  case 'practice':{let ids=s.ids.filter((v,j)=>s.wrong[j].length);if(ids.length){s=initial(s.lang,ids);transition()}break}
 }
});

const passKey=mount+'lugano-duo-access',historyKey=mount+'lugano-duo-stamps',waitKey=mount+'lugano-duo-return';
const checkoutKey=mount+'lugano-duo-departure';
function markDeparture(active){try{
 if(active)sessionStorage.setItem(checkoutKey,String(Date.now()));
 else sessionStorage.removeItem(checkoutKey)
}catch{}}
function recentDeparture(){
 try{const age=Date.now()-Number(sessionStorage.getItem(checkoutKey));return age>=0&&age<30*60*1000}catch{return false}
}
const get=k=>{try{return localStorage.getItem(k)||''}catch{return ''}};
const set=(k,v)=>{try{localStorage.setItem(k,v);return get(k)===v}catch{return false}};
let stamps=[];try{const a=JSON.parse(get(historyKey));if(Array.isArray(a))stamps=a.filter(x=>typeof x==='string')}catch{}
function stamp(id){if(!stamps.includes(id)){stamps.push(id);set(historyKey,JSON.stringify(stamps))}}
let owned=false,token=get(passKey),busy=false,checking=false,checkCount=0,pollTimer;
const priorWait=get(waitKey);
let pending=priorWait==='yes'||priorWait==='confirmed'||(returned&&(/^(cs_)(test|live)_[a-zA-Z0-9]{1,190}$/.test(sessionTag)||recentDeparture()));
let returnSession=pending&&/^cs_(test|live)_[a-zA-Z0-9]{1,190}$/.test(sessionTag)?sessionTag:'';
let showPurchase=pending||recentDeparture();
if(pending)set(waitKey,'yes');
function unlocked(){return owned||stamps.includes('lugano-0')||s.at>0||s.solved}
const body=qs('modalbody'),title=qs('modalTitle');
const external=(href,label)=>'<a class="linkbutton" rel="noopener noreferrer" target="_blank" href="'+href+'">'+label+'</a>';
function show(heading,html,page){
 title.textContent=heading;body.innerHTML=html;body.dataset.page=page;
 if(!modal.open)modal.showModal();modal.scrollTop=0;qs('close').focus({preventScroll:true});
}
function passport(justPaid=false){
 let header=t('Mỗi thành phố có 3 câu hỏi và một thử thách.','Jede Stadt hat drei Fragen und eine Aufgabe für euch.');
 if(!unlocked())header=t('Trả lời đúng câu đầu ở Lugano để mở khóa Luzern miễn phí.','Beantwortet die erste Frage in Lugano richtig, dann öffnet sich Luzern gratis.');
 const list=cities.map((city,i)=>{
  let state=stamps.includes(city.id)&&(!i||owned)?t('✓ Đã đóng dấu','✓ Gestempelt'):i>0?(owned?t('Chơi ngay','Jetzt spielen'):'Swiss City Pass'):(unlocked()?t('Miễn phí','Gratis'):t('Chơi ở Lugano','In Lugano starten'));
  return '<button class="postcard" data-do="city'+i+'"><img alt="" src="'+city.id+'.jpg"><b>'+city.title+'</b><span>'+state+'</span></button>';
 }).join('');
 const total=cities.filter((c,i)=>stamps.includes(c.id)&&(!i||owned)).length;
 const unlockedNotice=justPaid&&owned?'<p role="status" class="stamp">✓ '+t('Đã mở khóa 5 thành phố! Chọn một nơi để chơi.','Alle fünf Städte sind offen. Wählt eure nächste Stadt!')+'</p>':'';
 show(t('Hộ chiếu Thụy Sĩ','Schweizer Reisepass'),unlockedNotice+'<button class="atlasTease" data-do="wideAtlas">'+ico('fold')+'<span>'+t('Khám phá bản đồ Thụy Sĩ','Schweizer Karte entdecken')+'</span><b>→</b></button><p>'+header+'</p><p class="stamp">'+t('Dấu thành phố','Stadtstempel')+' · '+total+' / 6</p><div class="grid">'+list+'</div>'+
 (owned?act('access',t('Xem mã khôi phục','Zugangscode anzeigen'),'linkbutton'):act('prepare',t('Mua vé 5 thành phố · CHF 4.90','5 Städte kaufen · CHF 4.90')))+
 act('back',t('Quay lại Lugano','Zurück nach Lugano'),'replay')+(!owned?act('restore',t('Đã mua? Khôi phục','Schon gekauft? Pass wiederherstellen'),'linkbutton'):''),'passport')
}
let quiz=null;
function openCity(i){
 if(!unlocked()&&!i)return show('Lugano','<img class="cover" alt="" src="lugano.jpg"><h3>'+t('Khởi hành từ Lugano','Start in Lugano')+'</h3><p>'+t('Chọn câu trả lời đúng ở trạm đầu để mở khóa Luzern miễn phí.','Mit der ersten richtigen Antwort in Lugano öffnet sich Luzern kostenlos.')+'</p>'+act('back',t('Chơi ở Lugano','In Lugano spielen')),'brief');
 if(i&&!owned)return offer(i);
 quiz={i,j:0,order:shuffle([0,1,2]),miss:new Set(),right:false};
 cityQuiz();
}
function cityQuiz(){
 const {i,j,order,miss,right}=quiz,c=cities[i],q=c.quiz[j];
 let art='<img class="cover" alt="'+c.title+'" src="'+c.id+'.jpg">';
 if(j===3){
  stamp(c.id);
  let loc='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(c.place+', Switzerland');
  show(c.title,art+'<p class="stamp">✓ '+t('Đã nhận dấu ','Stempel für ')+c.title+'</p><h3>'+t('Khi đến đây','Wenn ihr dort seid')+'</h3><p>'+tr(c.tip)+'</p>'+external(loc,t('Mở bản đồ','Ort auf der Karte'))+' · '+external(c.url,t('Khám phá thêm','Mehr entdecken'))+act('passport',t('Chọn thành phố','Städte entdecken'))+act('back',t('Quay lại Lugano','Zurück nach Lugano'),'replay'),'win');return;
 }
 art+='<div class="line"><span>'+t('Người chơi ','Spielerin ')+((i+j)%2+1)+'</span><span>'+(j+1)+' / 3</span></div><h3>'+tr(q.q)+'</h3>';
 if(!right){
  art+='<div class="options">'+order.map((n,k)=>'<button data-cityanswer="'+n+'" '+(miss.has(n)?'disabled class="bad"':'')+'><span class="key">'+(miss.has(n)?'×':'ABC'[k])+'</span><span>'+tr(q.a[n])+'</span></button>').join('')+'</div>';
  if(miss.size)art+='<p class="miss" role="status">'+t('Thử lại nhé!','Noch ein Versuch!')+'</p>';
 }else{
  art+='<p class="stamp">✓ '+tr(q.a[0])+'</p><p>'+tr(q.why)+'</p>'+act('citynext',j===2?t('Nhận dấu','Stempel holen'):t('Câu tiếp theo','Nächste Frage'));
 }
 show(c.title,art+act('passport',t('Hộ chiếu','Reisepass'),'linkbutton'),'city')
}
function credits(){
 let photos=[
  ['Lugano','Mchernyavska','Lugano_from_Monte_Bre.jpg','by-sa/4.0'],
  ['Luzern','Chinalace','Lucerne_Chapel_Bridge.jpg','by/3.0'],
  ['Zürich','Barbara Steinemann','Zürich_mit_Altstadt,_Limmat_und_Grossmünster.jpg','by-sa/4.0'],
  ['Bern','Daniel Kraft','Bern_Panorama_von_Rosengarten_20211007.jpg','by-sa/3.0'],
  ['Basel','Dghosal','Alluring_Switzerland.jpg','by-sa/4.0'],
  ['St. Gallen','JoachimKohler-HB','Klosterhof_mit_Stiftskirche_St._Gallen.jpg','by-sa/4.0'],
  ['Genève','historicair','Geneve.JPG','by-sa/3.0']
 ];
 const urlTo=(url,label)=>'<a rel="noopener noreferrer" target="_blank" href="'+url+'">'+label+'</a>';
 let html='<p class="small">'+t('Ảnh từ Wikimedia Commons. Ảnh được thu nhỏ và hiển thị theo khung màn hình.','Fotos von Wikimedia Commons, verkleinert und je nach Bildschirm als Ausschnitt angezeigt.')+'</p>';
 html+=photos.map(([label,author,filename,lic],ix)=>'<div class="sources"><strong>'+label+'</strong> · '+author+'<br>'+urlTo('https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(filename),filename.replaceAll('_',' '))+'<br>'+urlTo('https://creativecommons.org/licenses/'+lic+'/','CC '+lic.toUpperCase().replace('/',' '))+' · '+urlTo(ix?cities[ix-1].url:'https://www.lugano.ch/de/vivere-a-lugano/',t('Nguồn','Quelle'))+'</div>').join('');
 html+='<div class="sources">'+urlTo('https://www.swisstopo.admin.ch/en/conditions-geodata',t('Bản đồ và ảnh chụp từ trên cao','Landeskarte und Luftbild')+' © swisstopo')+' · '+urlTo('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors')+'</div>';
 html+='<div class="sources">'+urlTo('https://www.lugano.ch/vivere-lugano/cultura-e-tempo-libero/parchi-aree-gioco/parco-ciani.html','Parco Ciani')+' · '+urlTo('https://www.luganoregion.com/en/itemPages/commonDetail?itemId=1151','Via Nassa')+' · '+urlTo('https://stiftsbezirk.ch/de/stiftsbibliothek/sondersammlungen','Stiftsbibliothek')+' · '+urlTo('https://www.kapellbruecke.com/kapellbruecke/','Kapellbrücke')+'</div>';
 show(t('Ảnh & nguồn','Fotos und Quellen'),html+act('back',t('Đóng','Schliessen')),'credits')
}
const codeOk=x=>/^[a-f0-9]{48}$/.test(x);
function ensureToken(){
 if(!codeOk(token))token=Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('');
 return set(passKey,token)
}
function codePanel(){return '<div class="ticket"><p class="small">'+t('Mã khôi phục riêng. Lưu lại trước khi thanh toán. Đừng chia sẻ mã này.','Persönlicher Zugangscode. Vor dem Kauf sichern und geheim halten.')+'</p><input aria-label="'+t('Mã khôi phục','Zugangscode')+'" readonly value="'+(codeOk(token)?token:'')+'">'+act('copy',t('Sao chép mã','Code kopieren'),'linkbutton')+'</div>'}
function access(){show('Swiss City Pass','<p class="stamp">✓ '+t('Đã mở khóa 5 thành phố!','Fünf Städte freigeschaltet!')+'</p>'+codePanel()+act('passport',t('Khám phá Thụy Sĩ','Schweiz entdecken')),'access')}
function offer(){return prepare()}
async function prepare(switching=false){
 if(owned)return passport();
 if(pending)return waiting();
 if(!ensureToken())return show('Swiss City Pass','<p>'+t('Hãy cho phép trình duyệt lưu mã khôi phục trước khi mua.','Zum Kauf muss der Browser den Zugangscode speichern können.')+'</p>'+act('back','Lugano'),'error');
 const photos=cities.slice(1).map(c=>'<img alt="" src="'+c.id+'.jpg">').join('');
 const names=t('Zürich, Bern, Basel, St. Gallen và Genève','Zürich, Bern, Basel, St. Gallen und Genf');
 const saveCode='<details class="keepCode"><summary>'+t('Lưu mã để chơi trên thiết bị khác','Code für ein anderes Gerät sichern')+'</summary>'+codePanel()+'</details>';
 show('Swiss City Pass','<div class="cityStrip">'+photos+'</div><h3>'+t('Cùng nhau khám phá 5 thành phố','Gemeinsam fünf Städte entdecken')+'</h3><p>'+names+'</p>'+
 '<p class="small">'+t('15 câu hỏi, 5 thử thách và 5 con dấu. Đây là trò chơi trên điện thoại, không bao gồm vé tàu hay vé tham quan.','15 Fragen, fünf Aufgaben und fünf Stempel. Nur das Handyspiel, ohne Fahrkarten oder Eintritte.')+'</p>'+
 '<p class="passPrice"><strong>CHF 4.90</strong><span>'+t('Thanh toán một lần<br>Không tự động gia hạn','Einmalig<br>Kein Abo')+'</span></p>'+
 act('pay',t('Thanh toán qua Stripe','Mit Stripe bezahlen'))+'<div id="otherPay"></div><p id="issue" role="status"></p>'+
 '<p class="small">'+t('Dùng thẻ Visa hoặc Mastercard có bật thanh toán quốc tế. Sau khi thanh toán, cả 5 thành phố tự mở trên trình duyệt này.','Mit einer für Onlinekäufe freigeschalteten Visa oder Mastercard bezahlen. Danach öffnen sich alle fünf Städte in diesem Browser.')+'</p>'+
 saveCode+'<div class="purchaseLinks">'+act('back',t('Chơi miễn phí','Gratis spielen'),'linkbutton')+act('restore',t('Đã mua? Khôi phục','Pass wiederherstellen'),'linkbutton')+'</div>','prepare');
 const button=body.querySelector('[data-do="pay"]');
 button.disabled=true;
 try{
  const result=await requestPass('checkout');
  if(!modal.open||!button.isConnected)return;
  if(grant(result))return passport(false);
  if(result.pending){pending=true;set(waitKey,'yes');return waiting()}
  if(previousHost&&get(bitcoinKey)!=='yes')return toSalisepp(true);
  if(new URL(result.url).origin!=='https://buy.stripe.com')throw Error('unavailable');
  if(result.invoice&&!switching)return displayInvoice(result.invoice);
  if(result.lightning)qs('otherPay').innerHTML=act('lnPay',result.invoice?t('Mở lại hóa đơn Lightning','Lightning-Rechnung öffnen'):t('Thanh toán bằng Bitcoin Lightning','Mit Bitcoin Lightning bezahlen'),'replay');
  if(result.bitcoin){
   if(get(bitcoinKey)==='yes'&&!switching)return resumeBitcoin();
   qs('otherPay').innerHTML+=act('btcPay',t('Thanh toán bằng Bitcoin','Mit Bitcoin bezahlen'),'replay')+'<p class="small btcNote">'+t('Mạng Bitcoin · Có phí mạng và thời gian chờ xác nhận.','Bitcoin-Hauptnetz · Netzwerkgebühr und Wartezeit.')+'</p>';
  }
  button.disabled=false
 }catch{
  if(modal.open&&button.isConnected){
   button.textContent=t('Thử lại','Erneut versuchen');
   button.dataset.do='prepare';button.disabled=false;
   qs('issue').textContent=t('Chưa thể mở trang thanh toán. Vui lòng thử lại.','Der Kauf ist gerade nicht verfügbar. Bitte erneut versuchen.');
  }
 }
}
async function requestPass(path,code=token){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),11000);
 try{
  const headers={'X-Duo-Pass':code};
  if(returnSession&&path==='pass'&&code===token)headers['X-Duo-Checkout']=returnSession;
  const r=await fetch(apiBase+'/api/'+path,{method:'POST',headers,cache:'no-store',signal:controller.signal});
  if(!r.ok)throw Error('offline');return await r.json()
 }finally{clearTimeout(timer)}
}
function endWait(){
 stopInvoice();stopBitcoin();
 clearTimeout(pollTimer);pending=false;showPurchase=false;returnSession='';set(waitKey,'');markDeparture(false)
}
// Only authenticated server responses can supply the full set of games.
function grant(data){
 if(data?.paid!==true||!Array.isArray(data.cities)||data.cities.length!==5)return false;
 const ordered=cities.slice(1).map(entry=>data.cities.find(c=>c?.id===entry.id));
 if(ordered.length!==5||!ordered.every(c=>Array.isArray(c?.quiz)&&c.quiz.length===3&&c.quiz.every(q=>Array.isArray(q.a)&&q.a.length===3)))return false;
 cities.splice(1,5,...ordered);
 owned=true;endWait();render();return true
}
function waiting(){
 if(owned)return passport(true);
 if(!codeOk(token)){endWait();return restore()}
 clearTimeout(pollTimer);checkCount=0;showPurchase=true;
 show('Swiss City Pass','<h3>'+t('Đang chờ xác nhận','Zahlungsbestätigung ausstehend')+'</h3><p>'+t('Đừng trả tiền lần nữa. Khi Stripe xác nhận, các trò chơi sẽ tự mở.','Bitte nicht nochmals bezahlen. Sobald Stripe den Kauf bestätigt, öffnen sich die Stadtspiele.')+'</p><p id="issue" role="status"></p>'+act('check',t('Kiểm tra lại','Status prüfen'))+act('restore',t('Nhập mã khôi phục','Zugangscode eingeben'),'linkbutton')+act('back',t('Chơi tiếp ở Lugano','Weiter in Lugano'),'replay'),'waiting')
 check();
}
const retryTimes=[250,400,700,1100,1600,2200,3200,4500];
async function check(manual=false){
 if(!codeOk(token)||checking||owned)return;
 checking=true;clearTimeout(pollTimer);
 const initialCode=token;
 try{
  const result=await requestPass('pass');
  if(initialCode!==token||owned)return;
  if(result.invoice){
   if(get(lightningFlag)==='yes'&&!modal.open&&!pending)return displayInvoice(result.invoice);
   if(!pending)return;
  }
  if(result.failed){
   endWait();
   if(modal.open&&body.dataset.page==='waiting')show('Swiss City Pass','<p>'+t('Thanh toán không thành công. Bạn có thể thử lại.','Die Zahlung ist fehlgeschlagen. Ihr könnt es nochmals versuchen.')+'</p>'+act('offer',t('Thử lại','Erneut versuchen'))+act('back','Lugano','replay'),'failed');
   return;
  }
  const goToPassport=get(lightningFlag)==='yes'||showPurchase||recentDeparture()||manual||(modal.open&&['waiting','offer','prepare'].includes(body.dataset.page));
  if(grant(result)){
   if(goToPassport)passport(true);
   else if(modal.open&&body.dataset.page==='passport')passport();
   return
  }
  if(result.pending){pending=true;showPurchase=true;set(waitKey,'confirmed')}
  if(manual&&qs('issue'))qs('issue').textContent=t('Chưa nhận được xác nhận.','Bisher fehlt die Bestätigung.');
 }catch{if(manual&&qs('issue'))qs('issue').textContent=t('Kiểm tra kết nối mạng.','Verbindung prüfen.')}
 finally{checking=false}
 if(owned||initialCode!==token)return;
 // On an ordinary Back navigation a cancellation must not trap the player.
 if(!pending&&!recentDeparture())return;
 if(checkCount<(pending?32:6)){
  const delay=retryTimes[checkCount++]||5000;
  pollTimer=setTimeout(()=>check(),delay);
 }
}
function restore(){
 show(t('Khôi phục','Pass wiederherstellen'),'<p>'+t('Nhập mã riêng đã lưu trước khi mua.','Gebt den vor dem Kauf gesicherten Zugangscode ein.')+'</p><input name="accessCode" autocomplete="off" spellcheck="false" aria-label="Code" maxlength="60"><p id="issue" role="status"></p>'+act('restoreNow',t('Kiểm tra mã','Code prüfen'))+act('passport',t('Quay lại','Zurück'),'linkbutton'),'restore')
}
const lightningFlag=mount+'lugano-duo-ln';
let lightningTimer, visibleInvoice='';
function invoiceOpen(){
 return modal.open&&body.dataset.page==='lightning'
}
function stopInvoice(){
 clearTimeout(lightningTimer);visibleInvoice='';set(lightningFlag,'')
}
async function previewInvoice(pr,chain=false){
 const box=qs('lnQR');
 try{
  if(typeof qrcode==='undefined')await new Promise((ok,fail)=>{
   const script=document.createElement('script');script.src='qr.js';script.onload=ok;script.onerror=fail;
   document.head.append(script);
  });
  const symbol=qrcode(0,'M');
  symbol.addData(chain?pr:pr.toUpperCase(),chain?'Byte':'Alphanumeric');symbol.make();
  if(box?.isConnected)box.innerHTML=symbol.createSvgTag({cellSize:4,margin:16,scalable:true});
 }catch{if(box?.isConnected)box.hidden=true}
}
function displayInvoice({pr,sats,expires}){
 if(!/^lnbc[0-9a-z]{160,2000}$/i.test(pr)||!Number.isSafeInteger(sats)||sats<1||!Number.isSafeInteger(expires))throw Error('invalid invoice');
 visibleInvoice=pr;
 set(lightningFlag,'yes');
 const when=new Date(expires*1000).toLocaleTimeString(s.lang==='vi'?'vi-VN':'de-CH');
 const quote=sats.toLocaleString(s.lang==='vi'?'vi-VN':'de-CH')+' sat';
 const due=expires*1000>Date.now();
 const details=due?'<p>'+t('Thanh toán một lần trước ','Einmalig bezahlen bis ')+when+' · '+t('Phí mạng tùy theo ví.','Netzwerkgebühr je nach Wallet.')+'</p>'+
   '<div id="lnQR" role="img" aria-label="Lightning QR"></div><a class="next" href="lightning:'+pr+'">'+t('Mở ví Lightning','Lightning-Wallet öffnen')+'</a>'+
   act('copyLn',t('Sao chép hóa đơn','Rechnung kopieren'),'linkbutton'):
   '<p>'+t('Hóa đơn đã hết hạn. Đang kiểm tra lần cuối.','Die Rechnung ist abgelaufen. Wir prüfen den Eingang nochmals.')+'</p>';
 show('Bitcoin Lightning','<h3>CHF 4.90 · '+quote+'</h3>'+details+
   '<p class="small">'+t('Chỉ thanh toán qua Lightning. Sau khi thanh toán, hãy quay lại đây. Không thanh toán lần hai.','Nur über Lightning bezahlen. Kehrt danach hierher zurück. Bitte nur einmal bezahlen.')+'</p>'+
   '<p id="issue" role="status">'+t('Đang chờ xác nhận…','Bestätigung ausstehend…')+'</p>'+
   act('lnCheck',t('Kiểm tra thanh toán','Zahlung prüfen'),'replay')+
   act('lnBack',t('Chưa thanh toán? Đổi cách thanh toán','Noch nicht bezahlt? Zahlungsart wechseln'),'linkbutton'),'lightning');
 if(due)previewInvoice(pr);
 clearTimeout(lightningTimer);
 lightningTimer=setTimeout(refreshInvoice,3800);
}
let lightningBusy=false;
async function refreshInvoice(){
 if(!invoiceOpen()||lightningBusy||owned)return;
 clearTimeout(lightningTimer);
 const initialCode=token;
 lightningBusy=true;
 try{
  const result=await requestPass('pass');
  if(initialCode!==token||owned||!invoiceOpen())return;
  if(grant(result))return passport(true);
  if(result.pending){pending=true;set(waitKey,'yes');return waiting()}
  if(!result.invoice){
   stopInvoice();
   return show('Bitcoin Lightning','<p>'+t('Hóa đơn đã hết hạn. Nếu ví đã trừ tiền, đừng thanh toán lại.','Die Rechnung ist abgelaufen. Wenn bereits abgebucht wurde, bitte nicht erneut bezahlen.')+'</p>'+act('prepare',t('Quay lại','Zurück')),'expired')
  }
  if(result.invoice.expires*1000<=Date.now()&&qs('lnQR'))return displayInvoice(result.invoice);
  qs('issue').textContent=t('Đang chờ xác nhận…','Bestätigung ausstehend…')
 }catch{if(invoiceOpen())qs('issue').textContent=t('Đang thử lại. Đừng thanh toán lần nữa.','Wir prüfen erneut. Bitte nicht nochmals bezahlen.')}
 finally{
  lightningBusy=false;
  clearTimeout(lightningTimer);
  if(invoiceOpen()&&!owned)lightningTimer=setTimeout(refreshInvoice,4500);
 }
}

const bitcoinKey=mount+'lugano-duo-btc';
let btcTimer,btcBusy=false,btcQuote=null;
function onBitcoin(){return modal.open&&body.dataset.page==='btc'}
function stopBitcoin(){clearTimeout(btcTimer);btcQuote=null;set(bitcoinKey,'')}
function satBTC(sats){return (sats/100000000).toFixed(8)}
function openBitcoin(row){
 if(!/^bc1q[a-z0-9]{38}$/.test(row.address)||!Number.isSafeInteger(row.sats)||row.sats<1||!Number.isSafeInteger(row.expires))throw Error('invalid quote');
 const due=row.expires*1000>Date.now()&&!row.expired;
 const amount=satBTC(row.sats);
 const link='bitcoin:'+row.address+'?amount='+amount+'&label=Lugano%20Duo';
 const until=new Date(row.expires*1000).toLocaleTimeString(s.lang==='vi'?'vi-VN':'de-CH');
 let html='<h3>CHF 4.90 · '+row.sats+' sat</h3>';
 if(row.seen)html+='<p class="stamp">'+t('Đã thấy giao dịch. Đang chờ xác nhận trên mạng Bitcoin. Đừng gửi lại.','Transaktion gesehen. Die Bestätigung im Bitcoin-Netzwerk steht noch aus. Bitte nicht erneut senden.')+'</p>';
 else if(due)html+='<p class="small">'+t('Gửi đúng số BTC trước ','Exakten BTC-Betrag senden bis ')+until+'. '+t('Phí mạng trả riêng. Chỉ dùng mạng Bitcoin, không dùng Lightning.','Netzwerkgebühr separat bezahlen. Nur Bitcoin-Hauptnetz, kein Lightning.')+'</p>'+
   '<div id="lnQR" role="img" aria-label="Bitcoin QR"></div><a class="next" href="'+link.replace('&','&amp;')+'">'+t('Mở ví Bitcoin','Bitcoin-Wallet öffnen')+'</a>'+
   '<div class="btcData"><strong>'+amount+' BTC</strong>'+act('btcAmount',t('Sao chép số BTC','Betrag kopieren'),'linkbutton')+
   '<code>'+row.address+'</code>'+act('btcAddress',t('Sao chép địa chỉ','Adresse kopieren'),'linkbutton')+'</div>';
 else html+='<p>'+t('Báo giá đã hết hạn. Nếu bạn đã gửi BTC, hãy chờ xác nhận.','Dieser Kurs ist abgelaufen. Falls ihr schon bezahlt habt, wartet auf die Bestätigung.')+'</p>'+
    act('btcNew',t('Chưa gửi BTC? Lấy báo giá mới','Noch nicht gesendet? Neuen Kurs holen'),'replay');
 html+='<p class="small">'+t('Sau lần xác nhận đầu tiên, 5 thành phố sẽ tự mở. Có thể mất hơn 10 phút. Không gửi tiền lần hai.','Alle fünf Städte öffnen sich nach der ersten Bestätigung. Das kann länger als 10 Minuten dauern. Bitte nur einmal bezahlen.')+'</p>'+
   '<p role="status" id="issue"></p>'+act('btcStatus',t('Kiểm tra thanh toán','Zahlung prüfen'),'replay')+
   (row.seen?'':act('btcBack',t('Chưa thanh toán? Quay lại','Noch nicht bezahlt? Zurück'),'linkbutton'))+
   '<details class="keepCode"><summary>'+t('Lưu mã khôi phục','Zugangscode sichern')+'</summary>'+codePanel()+'</details>';
 show('Bitcoin · BTC',html,'btc');
 btcQuote=row;set(bitcoinKey,'yes');
 if(!row.seen&&due)previewInvoice(link,true)
}
async function bitcoin(action='bitcoin/status',manual=false){
 if(btcBusy||busy||owned||!codeOk(token))return;
 const buying=action!=='bitcoin/status';
 const current=token;
 const priorPage=body.dataset.page;
 btcBusy=true;clearTimeout(btcTimer);
 const buttons=body.querySelectorAll('[data-do="btcPay"],[data-do="btcStatus"],[data-do="btcNew"],[data-do="pay"]');
 buttons.forEach(b=>b.disabled=true);
 if(qs('issue')&&(buying||manual))qs('issue').textContent=t('Đang kiểm tra…','Wird geprüft…');
 try{
  const result=await requestPass(action);
  if(current!==token||owned)return;
  if(grant(result))return passport(true);
  if(result.pending){pending=true;set(waitKey,'yes');return waiting()}
  if(priorPage!==body.dataset.page||!modal.open)return;
  if(!result.btc){stopBitcoin();return prepare(true)}
  if(!onBitcoin()||!btcQuote||btcQuote.sats!==result.btc.sats||result.btc.seen!==btcQuote.seen||result.btc.expired!==btcQuote.expired)openBitcoin(result.btc);
  else if(qs('issue'))qs('issue').textContent=t('Đang chờ xác nhận.','Bestätigung ausstehend.');
 }catch{
  if(current===token&&qs('issue'))qs('issue').textContent=onBitcoin()?t('Chưa kiểm tra được giao dịch. Đừng gửi lại.','Eingang gerade nicht prüfbar. Bitte nicht nochmals senden.'):t('Hiện chưa có báo giá Bitcoin. Bạn có thể thanh toán qua Stripe.','Zurzeit gibt es keinen Bitcoin-Kurs. Ihr könnt mit Stripe bezahlen.')
 }finally{
  btcBusy=false;
  buttons.forEach(b=>b.disabled=false);
  if(onBitcoin()&&!owned)btcTimer=setTimeout(()=>{if(onBitcoin()&&!document.hidden)bitcoin()},20000)
 }
}
async function resumeBitcoin(){
 if(owned||btcBusy||!codeOk(token))return;
 show('Bitcoin · BTC','<p id="issue" role="status">'+t('Đang kiểm tra giao dịch…','Zahlung wird geprüft…')+'</p>'+act('btcStatus',t('Kiểm tra lại','Erneut prüfen'),'replay')+act('back','Lugano','linkbutton'),'btc');
 await bitcoin()
}

async function payment(b,mode){
 if(busy)return;busy=true;b.disabled=true;
 try{
  const recovery=mode==='restoreNow',value=recovery?body.querySelector('input').value.trim().toLowerCase():token;
  if(!codeOk(value)){qs('issue').textContent=t('Mã không hợp lệ.','Ungültiger Code.');return}
  let result=await requestPass(recovery?'pass':mode==='lnPay'?'lightning':'checkout',value);
  if(!modal.open||!b.isConnected)return;
  if(recovery&&!result.paid&&!result.pending&&result.bitcoinOpen){
   result=await requestPass('bitcoin/status',value);
   if(!modal.open||!b.isConnected)return;
  }
  if(result.paid&&grant(result)){token=value;set(passKey,token);passport(true);return}
  if(recovery){qs('issue').textContent=t('Chưa có thanh toán được xác nhận cho mã này.','Für diesen Code liegt keine bestätigte Zahlung vor.');return}
  if(result.pending){pending=true;set(waitKey,'yes');waiting();return}
  if(mode==='lnPay')return displayInvoice(result.invoice);
  if(previousHost)return toSalisepp(true);
  const url=new URL(result.url);if(url.origin!=='https://buy.stripe.com')throw Error('unavailable');
  if(!/^ld_[a-f0-9]{64}$/.test(url.searchParams.get('client_reference_id')||''))throw Error('missing reference');
  url.searchParams.set('locale',s.lang==='vi'?'vi':'de');
  markDeparture(true);location.assign(url.href)
 }catch{if(qs('issue'))qs('issue').textContent=t('Không kết nối được. Hãy thử lại sau.','Verbindung fehlgeschlagen. Bitte später nochmals versuchen.')}
 finally{busy=false;b.disabled=false}
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const d=b.dataset.do;
 if(/^city[0-5]$/.test(d))return openCity(Number(d.slice(-1)));
 if(b.dataset.cityanswer!==undefined&&quiz&&!quiz.right){
   let a=Number(b.dataset.cityanswer);if(a===0)quiz.right=true;else quiz.miss.add(a);return cityQuiz()
 }
 if(d==='citynext'&&quiz?.right){quiz.j++;quiz.right=false;quiz.miss.clear();quiz.order=shuffle([0,1,2]);return cityQuiz()}
 if(d==='offer')offer();
 if(d==='prepare')prepare();
 if(d==='access')access();
 if(d==='restore')restore();
 if(d==='check')check(true);
 if(d==='pay'||d==='restoreNow'||d==='lnPay')payment(b,d);
 if(d==='btcPay')return bitcoin('bitcoin',true);
 if(d==='btcNew')return bitcoin('bitcoin/renew',true);
 if(d==='btcStatus')return bitcoin('bitcoin/status',true);
 if(d==='btcBack'){stopBitcoin();return prepare(true)}
 if(['btcAddress','btcAmount'].includes(d)&&btcQuote&&onBitcoin()){
  try{await navigator.clipboard.writeText(d==='btcAddress'?btcQuote.address:satBTC(btcQuote.sats));b.textContent=t('Đã sao chép','Kopiert')}
  catch{qs('issue').textContent=t('Hãy quét mã QR.','Bitte den QR-Code scannen.')}
 }
 if(d==='lnCheck')return refreshInvoice();
 if(d==='lnBack'){stopInvoice();return prepare(true)}
 if(d==='copyLn'&&invoiceOpen()&&visibleInvoice){
  try{await navigator.clipboard.writeText(visibleInvoice);b.textContent=t('Đã sao chép','Kopiert')}
  catch{qs('issue').textContent=t('Hãy quét mã QR hoặc mở ví.','Bitte den QR-Code scannen oder die Wallet öffnen.')}
 }
 if(d==='copy'){
  try{await navigator.clipboard.writeText(token);b.textContent=t('Đã sao chép','Kopiert')}catch{body.querySelector('input')?.select();b.textContent=t('Sao chép mã đã chọn','Markierten Code kopieren')}
 }
});
render();
if(pending)waiting();
else if(previousHost&&!returned&&!codeOk(token))toSalisepp(arrival.searchParams.get('pass')==='1');
else if(arrival.searchParams.get('pass')==='1'&&!returned){
 arrival.searchParams.delete('pass');
 history.replaceState(null,'',arrival.pathname+arrival.search+arrival.hash);
 prepare()
}
else if(codeOk(token)&&get(bitcoinKey)==='yes'&&!returned&&!recentDeparture())resumeBitcoin();
else if(codeOk(token))check();
function resumeCheckout(){
 if(owned||!codeOk(token))return;
 if(recentDeparture()||pending){showPurchase=true;checkCount=0}
 check()
}
window.addEventListener('pageshow',e=>{if(e.persisted)resumeCheckout()});
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&onBitcoin())return bitcoin();
 if(!document.hidden&&invoiceOpen())return refreshInvoice();
 if(!document.hidden&&(recentDeparture()||pending||get(lightningFlag)==='yes'))resumeCheckout()
});
window.addEventListener('online',resumeCheckout);
window.addEventListener('storage',e=>{
 if(e.key===waitKey&&e.newValue===''&&pending)resumeCheckout()
});
