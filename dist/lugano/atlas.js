'use strict';
// Pixel windows from swisstopo's EPSG:3857 WMTS. Coordinates are WGS 84.
// Markers use leader lines so the Villa and the gate are both easy to tap.
(()=>{
const views=[
 {id:'lugano',z:17,x:17611085,y:11936510,w:1210,h:1180},
 {id:'svizzera',z:9,x:67558,y:45554,w:1920,h:1290}
];
const local=[
 [46.003705,8.951274,44,36,'Piazza della Riforma','Quảng trường này là của hai bạn. Ai sẽ làm thị trưởng?','Euch gehört die Piazza. Wer hält die erste Rede vom Rathausbalkon?'],
 [46.00064,8.94942,15,62,'Via Nassa','Dưới mái vòm, chọn một món quà tưởng tượng cho nhau. Đừng nhìn giá!','Sucht unter den Arkaden ein Geschenk füreinander aus. Der Preis bleibt euer Geheimnis.'],
 [45.99905,8.94926,30,85,'Giardini Belvedere','Một người tạo dáng như tượng. Người kia đặt tên cho tác phẩm!','Eine wird zur Statue. Die andere gibt dem Kunstwerk einen italienischen Namen.'],
 [46.004233,8.956931,85,36,'Parco Ciani','Tìm chiếc cổng mở ra hồ. Chụp ảnh bìa album đầu tay của hai bạn!','Findet das Tor am See. Hier entsteht das Cover für euer erstes Album!'],
 [46.00463,8.95654,68,14,'Villa Ciani','Nếu đây là biệt thự của hai bạn, ai sẽ được mời đến dự tiệc?','Stellt euch vor, hier wäre eure Villa. Wer steht ganz oben auf der Gästeliste?'],
 [46.00489,8.95002,21,13,'Piazza Cioccaro','Nghe xem có tiếng tàu leo núi không. Giờ tìm thủ phạm ăn hết sô-cô-la!','Hört ihr die Standseilbahn? Hier klärt ihr den Fall der verschwundenen Schoggi.']
];
const country=[
 [46.003705,8.951274,72,81,'Lugano','Piazza della Riforma','Từ quảng trường đến chiếc cổng bên hồ. Hai bạn đã sẵn sàng chưa?','Von der Piazza bis zum Tor am See. Wo beginnt euer Abenteuer?'],
 [47.051192,8.306801,57,55,'Luzern','Kapellbrücke','Chụp tháp nước qua khung gỗ trên cầu nhé!','Nehmt die Holzbalken als Bilderrahmen für den Wasserturm.'],
 [47.37010,8.54397,55,14,'Zürich','Grossmünster','Săn bóng nhà thờ lung linh trên mặt nước lúc chạng vạng!','Findet am anderen Ufer die Spiegelung der beiden Türme.'],
 [46.94796,7.44781,26,48,'Bern','Zytglogge','Tìm cung hoàng đạo của mình trên đồng hồ nhé!','Findet ihr eure Sternzeichen auf der astronomischen Uhr?'],
 [47.55810,7.59435,23,17,'Basel','Münsterfähre · Kleinbasel','Đứng ở bến phà và ngắm nhà thờ bên kia sông nhé!','Am Fährsteg in Kleinbasel bekommt ihr das Münster und die Fähre aufs selbe Bild.'],
 [47.42275,9.37646,83,27,'St. Gallen','Stiftsbibliothek','Thử tìm đủ 20 tượng em bé trong thư viện nhé!','Findet ihr alle 20 kleinen Kinderfiguren in der Bibliothek?'],
 [46.20738,6.15589,19,80,'Genève','Jet d’Eau','Chụp sao cho tia nước phun từ tay bạn nhé!','Lasst den Wasserstrahl auf dem Foto aus eurer Hand schiessen!']
];
let wide=0,focus=0,fromPass=false,fromRoom=false;
const here=()=>stops[s.ids[s.at]]?.loc??0;
const dataset=()=>wide?country:local;
const point=([lat,lon])=>{
 const {z,x,y,w,h}=views[wide],n=256*2**z;
 return [100*(n*(lon+180)/360-x)/w,100*(n*(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2-y)/h];
};
function draw(){
 const all=dataset(),v=views[wide];
 let lines='',marks='';
 all.forEach((rec,i)=>{
  const [x,y]=point(rec),[,,a,b,name]=rec;
  const label=wide?name:(i+1)+' · '+name;
  lines+='<path d="M'+x+' '+y+' L'+a+' '+b+'"/><circle cx="'+x+'" cy="'+y+'" r="1.03"/>';
  marks+='<button type="button" class="spot" data-point="'+i+'" aria-pressed="'+(i===focus)+'" aria-label="'+label+'" style="left:'+a+'%;top:'+b+'%">'+(wide?name:i+1)+'</button>';
 });
 const tabs='<div class="scope"><button data-area="0" aria-pressed="'+!wide+'">Lugano</button><button data-area="1" aria-pressed="'+!!wide+'">'+t('Thụy Sĩ','Schweiz')+'</button></div>';
 const im='<div class="carto '+(wide?'country':'local')+'"><img class="base" src="atlas-'+v.id+'.jpg" alt="'+(wide?t('Bản đồ Thụy Sĩ','Schweizer Landeskarte'):t('Lugano nhìn từ trên cao','Luftbild von Lugano'))+'"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+lines+'</svg>'+marks+(!wide?'<span class="lago">Lago di Lugano</span>':'')+'<a class="provider" href="https://www.swisstopo.admin.ch/en/conditions-geodata" target="_blank" rel="noopener noreferrer">© swisstopo</a></div>';
 const tray='<div class="travel"><div class="flip"><button data-flip="-1" aria-label="'+t('Địa điểm trước','Vorheriger Ort')+'">‹</button><button class="surprise" data-mix="1">'+t('Chọn ngẫu nhiên','Überrascht uns')+'</button><button data-flip="1" aria-label="'+t('Địa điểm sau','Nächster Ort')+'">›</button></div><div id="landmark" aria-live="polite"></div></div>';
 show(t('Bản đồ','Karte')+' · '+(wide?t('Thụy Sĩ','Schweiz'):'Lugano'),tabs+'<div class="expedition">'+im+tray+'</div>','atlas');
 paint();
}
function paint(){
 const selected=dataset()[focus], [lat,lng,,,name]=selected,ix=focus-1;
 const done=stamps.includes(wide?focus?cities[ix].id:'lugano':'lugano-'+focus);
 const image=wide&&focus?cities[ix].id:'lugano';
 let caption=wide?selected[5]:t('Điểm ','Ort ')+(focus+1)+' / 6 · Lugano';
 let cta=t('Tiếp tục chơi','Weiterspielen'),attr='data-do="back"';
 if(wide&&focus===0){cta=t('6 điểm ở Lugano','6 Orte in Lugano');attr='data-area="0"'}
 if(wide&&focus){
  cta=ix&&!owned?t('Chơi thử miễn phí','Gratis ausprobieren'):!ix&&!unlocked()?t('Mở khóa Luzern','Luzern freispielen'):t('Chơi ngay','Jetzt spielen');
  attr='data-do="city'+ix+'"';
 }
 if(!wide&&fromRoom){cta=t('Vào phòng','Zum Team');attr='data-do="room"'}
 if(!wide&&fromPass){cta=t('Hộ chiếu','Reisepass');attr='data-do="passport"'}
 const nav='https://www.google.com/maps/dir/?api=1&destination='+lat+'%2C'+lng+'&travelmode=walking';
 const bio='<div class="where">'+(wide?'<img src="'+image+'.jpg" alt="">':'')+'<div><span>'+caption+'</span><h3>'+name+(done?' ✓':'')+'</h3></div></div>';
 const info='<p>'+tr(selected.slice(-2))+'</p>';
 const ctas='<div class="atlasActs"><a target="_blank" rel="noopener noreferrer" href="'+nav+'">'+ico('pin')+t('Chỉ đường','Fussweg')+'</a><button '+attr+'>'+cta+'</button></div>';
 qs('landmark').innerHTML=bio+info+photoEntry(wide?(focus?ix+6:0):focus)+ctas;
 body.querySelectorAll('[data-point]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===focus)));
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.do==='atlas'||d.do==='wideAtlas'){
  fromRoom=modal.open&&body.dataset.page==='room';fromPass=d.do==='wideAtlas';wide=Number(fromPass);focus=wide?0:here();return draw()
 }
 if(!modal.open||body.dataset.page!=='atlas')return;
 if(d.area!==undefined){
  if(wide!==Number(d.area)){wide=Number(d.area);focus=wide?0:here();draw()}
  return
 }
 const n=dataset().length;
 if(d.point!==undefined)focus=Number(d.point);
 else if(d.flip)focus=(focus+n+Number(d.flip))%n;
 else if(d.mix)focus=(focus+1+Math.floor(Math.random()*(n-1)))%n;
 else return;
 paint()
});
const mapKey=new URL(location.href).searchParams.get('map');
if(['lugano','ch'].includes(mapKey)&&!returned&&!modal.open){wide=Number(mapKey==='ch');focus=wide?0:here();draw()}
})();
