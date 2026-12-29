'use strict';
const qs=id=>document.getElementById(id);
const play=qs('play'), modal=qs('dialog');
const art={
 sendPhoto:'<path d="M12 16V3M7 8l5-5 5 5M5 12H3v9h18v-9h-2"/>',
 camera:'<path d="M3 6.8h4L9 4h6l2 2.8h4a1.5 1.5 0 0 1 1.5 1.5v10A1.7 1.7 0 0 1 21 20H3a1.7 1.7 0 0 1-1.5-1.7v-10A1.5 1.5 0 0 1 3 6.8Z"/><circle cx="12" cy="13" r="4"/>',
 gallery:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m3.5 18 5-4 3 2 5-6 4.5 5"/>',
 bin:'<path d="M3 6h18M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4 .3 7m3.7-7-.3 7"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
 card:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/>',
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
const routeStops=[
{place:'Piazza della Riforma',q:['Ở Lugano, người ta chủ yếu nói tiếng gì?','Welche Sprache spricht man in Lugano hauptsächlich?'],a:[['Tiếng Ý','Italienisch'],['Tiếng Pháp','Französisch'],['Tiếng Đức','Deutsch']],
hint:['Hãy nghĩ đến lời chào “Buongiorno!”','Denkt an die Begrüssung «Buongiorno!»'],
phrase:'Buongiorno!',pron:'buon · GIOR · no',meaning:['Xin chào!','Guten Tag!'],
why:['Lugano thuộc bang Ticino, vùng nói tiếng Ý của Thụy Sĩ.','Lugano liegt im italienischsprachigen Tessin.'],
task:["Một đứa vẫy tay chào cả quảng trường. Vệ sĩ bên cạnh áp tay vào tai, mặt lạnh như tiền. Chụp ngay trước khi bật cười!","Eine winkt der ganzen Piazza zu. Ihr Bodyguard hält sich einen Finger ans Ohr und schaut todernst. Knipst, bevor ihr loslacht!"]},
{place:'Via Nassa',q:['Bạn muốn hỏi giá một chiếc túi. Bạn nói gì?','Ihr wollt den Preis einer Tasche wissen. Was sagt ihr?'],
a:['Quanto costa?','Dov’è la stazione?','Come ti chiami?'],hint:['“Quanto” có nghĩa là “bao nhiêu”.','«Quanto» bedeutet «wie viel».'],
phrase:'Quanto costa?',pron:'QUAN · to   COS · ta',meaning:['Bao nhiêu tiền?','Wie viel kostet das?'],
why:['Via Nassa là một phố mua sắm ở Lugano.','Die Via Nassa ist eine Einkaufsstrasse in Lugano.'],
task:["Một đứa khoe chiếc túi vô hình giá một triệu franc. Đứa kia há hốc miệng, tay ôm tim!","Eine präsentiert eine unsichtbare Handtasche für eine Million Franken. Die andere reisst den Mund auf und greift sich ans Herz!"]},
{place:'Giardini Belvedere',map:'Giardini Belvedere, Riva Antonio Caccia',q:['“Lago di Lugano” là gì?','Was bedeutet «Lago di Lugano»?'],
a:[['Hồ Lugano','Luganersee'],['Ga Lugano','Bahnhof Lugano'],['Phố cổ Lugano','Altstadt von Lugano']],
hint:['Hãy nghĩ đến chỗ có thuyền buồm.','Wo fahren die Segelboote?'],
phrase:'Dov’è il lago?',pron:'do · VÈ   il   LA · go',meaning:['Hồ ở đâu?','Wo ist der See?'],
why:['“Lago” là hồ. “Lungolago” là đường dạo ven hồ.','«Lago» heisst See. «Lungolago» ist die Uferpromenade.'],
task:["Một đứa phồng má làm cá nóc. Đứa kia nhìn sang, vừa xoa bụng vừa liếm môi!","Eine bläst die Backen auf wie ein Kugelfisch. Die andere schaut hungrig rüber und reibt sich den Bauch!"]},
{place:'Parco Ciani',q:['Bạn muốn nhờ chụp ảnh. Bạn nói gì?','Ihr möchtet um ein Foto bitten. Wie geht das?'],
a:['Una foto, per favore.','Un caffè, per favore.','Il conto, per favore.'],hint:['“Per favore” là “làm ơn”. Bạn muốn xin thứ gì?','«Per favore» heisst «bitte». Um was genau bittet ihr?'],
phrase:'Una foto, per favore.',pron:'U · na   FO · to   per   fa · VO · re',meaning:['Chụp giúp mình một tấm ảnh nhé.','Ein Foto, bitte.'],
why:['Ở công viên này, bạn có thể dạo bộ ngay bên hồ.','Im Parco Ciani könnt ihr direkt am See spazieren.'],
task:["Một đứa đứng cách máy vài mét. Đứa cầm máy giơ tay lên, canh sao cho bạn mình đứng gọn trong lòng bàn tay!","Eine steht ein paar Meter entfernt. Die andere hält die Hand so ins Bild, dass die Freundin winzig klein darauf steht!"]},
{place:'Villa Ciani',q:['Villa Ciani nằm trong công viên nào?','In welchem Park steht die Villa Ciani?'],
a:['Parco Ciani','Parco San Grato','Parco Tassino'],hint:['Tên biệt thự cũng là một phần tên công viên.','Der Name der Villa steckt im Namen des Parks.'],
phrase:'Che bello!',pron:'che   BEL · lo',meaning:['Đẹp quá!','Wie schön!'],
why:['Công viên mang tên gia đình Ciani, chủ cũ của biệt thự.','Der Park trägt den Namen der Familie Ciani, der die Villa einst gehörte.'],
task:["Một đứa giơ ba ngón tay lên đầu làm vương miện. Đứa kia làm ếch, mắt tròn xoe, miệng rộng hết cỡ!","Eine krönt sich mit drei Fingern. Die andere macht als Frosch riesige Augen und zieht den Mund so breit wie möglich!"]},
{place:'Piazza Cioccaro',q:['Trong tiếng Ý, “cioccolato” có nghĩa là gì?','Was heisst «cioccolato» auf Deutsch?'],
a:[['Sô-cô-la','Schokolade'],['Phô mai','Käse'],['Bánh mì','Brot']],hint:['Một thanh ngọt làm từ ca cao.','Daraus macht man süsse Tafeln mit Kakao.'],
phrase:'Chi ha mangiato il cioccolato?',pron:'chi   ha   man · GIA · to   il   cioc · co · LA · to',meaning:['Ai ăn hết sô-cô-la rồi?','Wer hat die Schoggi verputzt?'],
why:['“Chi” là “ai”, “ha mangiato” là “đã ăn”.','«Chi» heisst «wer», «ha mangiato» heisst «hat gegessen».'],
task:["Một đứa chỉ thẳng vào thủ phạm. Đứa kia phồng hai má đầy sô-cô-la tưởng tượng, mắt nhìn lên trời thật ngây thơ.","Eine zeigt auf die Verdächtige. Die hat beide Backen voller imaginärer Schoggi und schaut so unschuldig wie möglich in den Himmel."]}];
const extras=[
  [
    {
      "q":["Hai bạn vào quán cà phê trên quảng trường. Hỏi bàn cho hai người thế nào?","Ihr kommt ins Café auf der Piazza. Wie fragt ihr nach einem Tisch für zwei?"],
      "a":["Un tavolo per due, per favore.","Due caffè, per favore.","Due minuti, per favore."],
      "hint":["“Due” là hai. Hai bạn cần chỗ ngồi trước đã!","«Due» heisst zwei. Zuerst braucht ihr einen Platz zum Sitzen!"],
      "phrase":"Un tavolo per due, per favore.",
      "pron":"un   TA · vo · lo   per   DU · e   per   fa · VO · re",
      "meaning":["Cho tụi mình một bàn hai người nhé.","Einen Tisch für zwei, bitte."],
      "why":["“Tavolo” là bàn. Nếu đi ba người, chỉ cần đổi “due” thành “tre”.","«Tavolo» heisst Tisch. Zu dritt sagt ihr einfach «per tre»."]
    },
    {
      "q":["Hai điệp viên đi vòng một hồi lại về đúng quán cũ. “Ci siamo perse!” nghĩa là gì?","Ihr Geheimagentinnen steht zum dritten Mal vor demselben Café. Was heisst «Ci siamo perse!»?"],
      "a":[["Tụi mình lạc rồi!","Wir haben uns verlaufen!"],["Tụi mình đói rồi!","Wir haben Hunger!"],["Tụi mình thắng rồi!","Wir haben gewonnen!"]],
      "hint":["Đến lúc mở bản đồ rồi đấy.","Zeit für einen Blick auf die Karte."],
      "phrase":"Ci siamo perse!",
      "pron":"ci   SIA · mo   PER · se",
      "meaning":["Tụi mình lạc rồi!","Wir haben uns verlaufen!"],
      "why":["Hai bạn nữ nói “Ci siamo perse!”. Nếu đi một mình, bạn nói “Mi sono persa!”.","Als zwei Frauen sagt ihr «Ci siamo perse!». Allein sagt jede von euch «Mi sono persa!»."]
    }
  ],
  [
    {
      "q":["Thấy một đôi kính râm cực ngầu. Bạn muốn đeo thử, nói sao?","Ihr entdeckt die perfekte Agentinnen-Sonnenbrille. Wie fragt ihr, ob ihr sie anprobieren dürft?"],
      "a":["Posso provarli?","Posso fotografarli?","Posso regalarli?"],
      "hint":["“Provare” có nghĩa là thử.","«Provare» heisst probieren."],
      "phrase":"Posso provarli?",
      "pron":"POS · so   pro · VAR · li",
      "meaning":["Mình đeo thử được không?","Darf ich sie anprobieren?"],
      "why":["Trong tiếng Ý, kính là “gli occhiali”, ở số nhiều. Vì thế “provare” đổi thành “provarli” khi nói “thử chúng”.","Eine Brille heisst auf Italienisch «gli occhiali». Das ist Mehrzahl, deshalb endet «provarli» auf «li»."]
    },
    {
      "q":["Chiếc túi giá một triệu franc. Bạn mỉm cười nói “Diamo solo un’occhiata”. Ý là gì?","Die Tasche kostet eine Million Franken. Ihr lächelt und sagt «Diamo solo un’occhiata». Was meint ihr?"],
      "a":[["Tụi mình chỉ xem thôi.","Wir schauen uns nur um."],["Tụi mình lấy hai cái.","Wir nehmen zwei."],["Tụi mình trả bằng thẻ.","Wir zahlen mit Karte."]],
      "hint":["“Occhio” là mắt. Hai bạn dùng mắt, ví vẫn đóng!","«Occhio» heisst Auge. Das Portemonnaie bleibt zu!"],
      "phrase":"Diamo solo un’occhiata.",
      "pron":"DIA · mo   SO · lo   u · noc · CHIA · ta",
      "meaning":["Tụi mình chỉ xem thôi.","Wir schauen uns nur um."],
      "why":["“Dare un’occhiata” nghĩa là xem qua. Thêm “grazie” ở cuối cho lịch sự nhé.","«Dare un’occhiata» heisst einen Blick werfen. Mit «grazie» am Schluss klingt es besonders freundlich."]
    }
  ],
  [
    {
      "q":["Bạn đi cùng chỉ ra hồ và reo “Guarda la barca!”. Bạn ấy thấy gì?","Deine Freundin zeigt auf den See und ruft «Guarda la barca!». Was hat sie entdeckt?"],
      "a":[["Một chiếc thuyền","Ein Boot"],["Một con vịt","Eine Ente"],["Một con cá","Einen Fisch"]],
      "hint":["Có thể chèo nó bằng mái chèo.","Man kann es mit Rudern bewegen."],
      "phrase":"Guarda la barca!",
      "pron":"GUAR · da   la   BAR · ca",
      "meaning":["Nhìn chiếc thuyền kìa!","Schau dir das Boot an!"],
      "why":["“Guarda!” là “Nhìn kìa!”. Thấy cá thì nói “Guarda il pesce!”.","«Guarda!» heisst «Schau!». Bei einem Fisch ruft ihr «Guarda il pesce!»."]
    },
    {
      "q":["Bạn hỏi đường ra hồ. Người ta nói “Sempre dritto!”. Đi hướng nào đây?","Ihr fragt nach dem Weg zum See. Die Antwort lautet «Sempre dritto!». Wohin geht ihr?"],
      "a":[["Cứ đi thẳng","Immer geradeaus"],["Rẽ trái","Nach links"],["Rẽ phải","Nach rechts"]],
      "hint":["Khỏi rẽ nhé!","Ihr braucht nicht abzubiegen."],
      "phrase":"Sempre dritto!",
      "pron":"SEM · pre   DRIT · to",
      "meaning":["Cứ đi thẳng!","Immer geradeaus!"],
      "why":["Nhớ thêm hai hướng nữa nhé. “A sinistra” là bên trái, “a destra” là bên phải.","Merkt euch noch zwei Richtungen. «A sinistra» heisst links, «a destra» rechts."]
    }
  ],
  [
    {
      "q":["Bạn thân tạo dáng nghiêm như chụp ảnh hộ chiếu. “Sorridi!” là bảo bạn ấy làm gì?","Deine Freundin schaut wie auf einem Passfoto. Was soll sie bei «Sorridi!» machen?"],
      "a":[["Cười lên","Lächeln"],["Nhắm mắt","Die Augen schliessen"],["Quay lưng lại","Sich umdrehen"]],
      "hint":["Khóe môi hướng lên nào!","Mundwinkel nach oben!"],
      "phrase":"Sorridi!",
      "pron":"sor · RI · di",
      "meaning":["Cười lên nào!","Lächle!"],
      "why":["Chụp cho một người thì nói “Sorridi!”. Chụp cả nhóm thì nói “Sorridete!”.","Für eine Person sagt ihr «Sorridi!». Bei einem Gruppenfoto ruft ihr «Sorridete!»."]
    },
    {
      "q":["Ảnh đẹp mà một bạn lại chớp mắt! Làm sao nhờ chụp thêm một tấm?","Perfektes Foto, bis auf die geschlossenen Augen! Wie bittet ihr um ein weiteres Bild?"],
      "a":["Ancora una, per favore!","Un po’ più a destra, per favore!","Un passo indietro, per favore!"],
      "hint":["“Ancora” ở đây nghĩa là thêm nữa.","«Ancora» bedeutet hier «noch»."],
      "phrase":"Ancora una, per favore!",
      "pron":"an · CO · ra   U · na   per   fa · VO · re",
      "meaning":["Thêm một tấm nữa nhé!","Noch eins, bitte!"],
      "why":["“Una” thay cho “una foto”. Đang chụp ảnh thì ai cũng hiểu bạn muốn thêm gì!","«Una» steht für «una foto». Wenn die Kamera schon bereit ist, könnt ihr «foto» weglassen."]
    }
  ],
  [
    {
      "q":["Bạn thân bỗng vỗ cánh trước biệt thự rồi hỏi “Chi sono?”. Bạn phải đoán gì?","Deine Freundin flattert vor der Villa mit den Armen und fragt «Chi sono?». Was sollst du erraten?"],
      "a":[["Bạn ấy đang đóng vai ai","Wen sie spielt"],["Bạn ấy muốn đi đâu","Wohin sie will"],["Bây giờ là mấy giờ","Wie spät es ist"]],
      "hint":["“Chi” là từ để hỏi về danh tính.","«Chi» fragt nach einer Person oder Figur."],
      "phrase":"Chi sono?",
      "pron":"chi   SO · no",
      "meaning":["Đố bạn mình là ai?","Wer bin ich?"],
      "why":["Trong “chi”, chữ h giúp chữ c phát âm như k. Đọc gần giống “ki” nhé!","Das h in «chi» sorgt für einen k-Laut. Sprecht das Wort wie «ki» aus!"]
    },
    {
      "q":["Bạn ấy đi lạch bạch, hai tay làm mỏ vịt. Đoán bằng tiếng Ý nào!","Sie watschelt und formt mit den Händen einen Entenschnabel. Wie ratet ihr auf Italienisch?"],
      "a":["Sei un’anatra!","Sei un gatto!","Sei una mucca!"],
      "hint":["Con vật này kêu “quạc quạc”. Tên tiếng Ý bắt đầu bằng chữ A.","Das Tier macht «quak, quak». Sein italienischer Name beginnt mit A."],
      "phrase":"Sei un’anatra!",
      "pron":"sei   u · NA · tra",
      "meaning":["Bạn là con vịt!","Du bist eine Ente!"],
      "why":["“Sei” nghĩa là “bạn là”. “Gatto” là mèo, còn “mucca” là bò. Ụm bò!","«Sei» bedeutet «du bist». «Gatto» ist eine Katze und «mucca» eine Kuh. Muuuuh!"]
    }
  ],
  [
    {
      "q":["Bạn muốn ăn kem sô-cô-la ốc quế. Gọi món thế nào?","Ihr habt Lust auf Schoggiglace im Cornet. Was bestellt ihr?"],
      "a":["Un cono al cioccolato.","Una coppetta al cioccolato.","Un cono al limone."],
      "hint":["“Cono” là ốc quế. Nhớ chọn đúng vị nhé!","«Cono» heisst Cornet. Achtet auch auf die Sorte!"],
      "phrase":"Un cono al cioccolato, per favore.",
      "pron":"un   CO · no   al   cioc · co · LA · to   per   fa · VO · re",
      "meaning":["Cho mình một cây kem sô-cô-la ốc quế nhé.","Ein Cornet mit Schoggiglace, bitte."],
      "why":["“Coppetta” là cốc nhỏ, còn “limone” là chanh. Muốn ăn kem chanh ốc quế thì gọi “un cono al limone”.","«Coppetta» ist ein kleiner Becher und «limone» heisst Zitrone. Für Zitronenglace bestellt ihr «un cono al limone»."]
    },
    {
      "q":["Miếng sô-cô-la cuối cùng biến mất. Một bạn giấu tay sau lưng và nói “Non sono stata io!”. Bạn ấy nói gì?","Das letzte Stück Schoggi ist weg. Eine versteckt die Hände hinter dem Rücken und sagt «Non sono stata io!». Was heisst das?"],
      "a":[["Không phải mình đâu!","Ich war’s nicht!"],["Chừa cho mình một miếng!","Heb mir ein Stück auf!"],["Chia đôi nhé!","Teilen wir es!"]],
      "hint":["“Non” là “không”. Ai đó đang chối đấy!","«Non» heisst «nicht». Da streitet jemand etwas ab!"],
      "phrase":"Non sono stata io!",
      "pron":"non   SO · no   STA · ta   I · o",
      "meaning":["Không phải mình đâu!","Ich war’s nicht!"],
      "why":["Mỗi bạn đều dùng “stata” khi nói về mình. Nếu Sepp chối, anh ấy sẽ nói “Non sono stato io!”.","Jede von euch sagt «stata». Wenn Sepp sich verteidigt, sagt er «Non sono stato io!»."]
    }
  ]
];
const secrets=[
 ["Palazzo Civico, Piazza della Riforma","Nếu cửa tòa thị chính mở, thử nhìn vào sảnh. Chàng Spartaco bằng đá đang tạo dáng. Ai bắt chước giống hơn?","Wenn die Rathaustür offen ist, schaut in die Halle. Da posiert Spartacus aus Stein. Wer kriegt die Pose besser hin?"],
 ["Via Pessina","Phố nhỏ này từng là nơi họp chợ. Chọn món quà hợp với cô bạn nhất trong ô kính. Đếm đến ba rồi cùng chỉ!","Auf der früheren Marktgasse sucht jede im Schaufenster ein Geschenk für die andere. Auf drei zeigt ihr gleichzeitig drauf!"],
 ["Piazza Manzoni","Tìm những họa tiết màu đất nung trên mặt tiền Palazzo Riva. Chụp cận cảnh một chi tiết để bạn kia đi tìm.","Sucht am Palazzo Riva den Schmuck aus Terrakotta. Zeigt der anderen nur ein Detailfoto. Findet sie das Original?"],
 ["Via Nassa","Dưới những mái vòm sang chảnh này, ngư dân từng phơi lưới. Lùi lại một nhịp để chụp trọn cả dãy vòm.","Hier trockneten Fischer ihre Netze. Für ein Foto mit endlos vielen Bögen stellt euch unter die Arkaden und schaut längs der Gasse."],
 ["Chiesa di San Carlo, Via Nassa","Giữa các tủ kính là nhà thờ San Carlo. Lần này chỉ được nhìn lên, ai tìm ra trước?","Zwischen den Schaufenstern versteckt sich San Carlo. Schaut mal über die Auslagen. Wer entdeckt die Kirche zuerst?"],
 ["Chiesa Santa Maria degli Angioli","Cuối phố có bức bích họa khổng lồ của Luini. Nếu nhà thờ mở, nhìn bức tường chia đôi gian bên trong nhé.","Am Ende der Gasse wartet Luinis riesiges Fresko. Falls die Kirche offen ist, schaut auf die Wand quer durch den Raum."],
 ["Giardino Belvedere, Riva Antonio Caccia","Bên hồ có cả một vườn tượng. Chụp bóng dáng cô bạn cạnh một tác phẩm, rồi đặt tên triển lãm.","Zwischen den Skulpturen am See fehlt ein Werk. Stellt euch daneben und erfindet einen Ausstellungstitel für das Foto."],
 ["LAC Lugano Arte e Cultura, Piazza Bernardino Luini","Đứng ngoài quảng trường, dùng góc tòa nhà LAC làm mái che tí hon cho cô bạn trong ảnh.","Nehmt auf der Piazza die vorspringende Ecke des LAC ins Bild. Mit dem richtigen Abstand wird sie zum Hütchen für eure Freundin."],
 ["Chiostro Santa Maria degli Angioli, LAC","Ngay cạnh LAC là sân tu viện cổ. Nếu lối vào mở, thử tìm những bức tranh tường dưới mái vòm.","Neben dem LAC liegt ein alter Kreuzgang. Wenn er zugänglich ist, sucht unter den Bögen nach Wandmalereien."],
 ["Cancello sul lago, Parco Ciani","Canh đỉnh San Salvatore lọt giữa hai cánh cổng sắt bên hồ. Thử chụp hai kiểu, một tấm bìa tạp chí, một tấm ảnh dìm!","Rahmt den San Salvatore mit dem eisernen Seetor ein. Macht ein Titelbild und zum Vergleich ein herrlich schräges Foto."],
 ["Darsena, Parco Ciani","Qua nhà thuyền Darsena, lối đi về phía sông dần giống một khu rừng nhỏ. Tắt màn hình và nghe thử mười giây.","Hinter dem Bootshaus Darsena wird der Park Richtung Fluss wilder. Hört zehn Sekunden mit geschlossenen Augen zu."],
 ["Foce del Cassarate","Đi tới nơi sông đổ ra hồ. Có một bãi nhỏ và ghế ngắm vịnh. Ngồi xuống, chụp một tấm từ góc nhìn của hai bạn.","An der Mündung gibt es einen kleinen Strand und Bänke mit Blick über die Bucht. Fotografiert den See aus eurer Sitzhöhe."],
 ["Villa Ciani","Đứng gần cổng sắt rồi quay lưng lại với hồ. Lấy hai hàng cây làm khung cho tấm hình “chủ nhân biệt thự”.","Dreht euch am Seetor um. Nutzt das Grün als Rahmen für euer erstes Porträt als frischgebackene Villenbesitzerinnen."],
 ["Giardino dei Giusti, Parco Ciani","Giữa thư viện và hồ có vườn ô liu tưởng nhớ những người từng cứu người gặp nạn. Tìm những tấm bảng nhỏ dưới cây.","Zwischen Bibliothek und See steht ein kleiner Olivenhain. Die Tafeln erinnern an Menschen, die Verfolgten das Leben retteten."],
 ["Museo cantonale di storia naturale, Lugano","Ngay trong công viên có bảo tàng thiên nhiên. Lưu lại làm phương án đi chơi nếu trời đổ mưa nhé.","Mitten im Park liegt das Naturmuseum. Merkt euch den Pin für einen Regentag in Lugano."],
 ["Via Cattedrale","Con dốc từ quảng trường đi theo dòng suối ngày xưa. Đi một đoạn rồi quay lại chụp con phố từ trên cao.","Die Gasse folgt dem Lauf eines einstigen Bachs. Geht ein Stück bergauf und dreht euch für den Blick in die Gasse um."],
 ["Cattedrale di San Lorenzo, Lugano","Lên tới nhà thờ, quay lưng về phía mặt tiền. Chụp những mái nhà xếp lớp với hồ phía xa.","Oben bei San Lorenzo dreht der Fassade den Rücken zu. Fangt die Dächer der Altstadt und dahinter den See ein."],
 ["Funicolare Lugano Centro, Piazza Cioccaro","Mỏi chân rồi hả? Cáp kéo từ quảng trường lên thẳng ga tàu. Nhớ xem giá vé trước khi đi nhé!","Müde Beine? Von der Piazza fährt eine Standseilbahn direkt zum Bahnhof hinauf. Prüft vor der Fahrt den Tarif."]
];
const stops=routeStops.flatMap((loc,n)=>[loc,...extras[n]].map((q,k)=>({...q,place:loc.place,map:loc.map,loc:n,task:k===2?loc.task:null})));
const idsAll=()=>stops.map((_,n)=>n);
const baseCities=cities.slice(1);
let room=null,roomBusy=false,roomPoll,roomOffline=false,roomPaused=false;
const paired=()=>!!room?.paired&&!roomPaused;
const guest=()=>room?.role===2;
const yourTurn=n=>!paired()||room.role===n;
const turnLabel=n=>paired()?yourTurn(n)?t('Đến lượt bạn!','Du bist dran!'):t('Đến lượt bạn kia','Deine Freundin ist dran'):t('Người chơi ','Spielerin ')+n+t('',' ist dran');
// Keep saved data separate when the game is mounted under a subdirectory.
const mount=new URL('.',location.href).pathname.slice(1);
const key=mount+'lugano-duo-v1';
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function initial(lang='vi',ids=idsAll()){return {v:2,lang,ids,orders:ids.map(()=>shuffle([0,1,2])),at:0,wrong:ids.map(()=>[]),solved:false}}
function valid(s){return s&&['vi','de'].includes(s.lang)&&Array.isArray(s.ids)&&s.ids.length>0&&s.ids.length<=stops.length&&s.ids.every(v=>Number.isInteger(v)&&v>=0&&v<stops.length)&&Number.isInteger(s.at)&&s.at>=0&&s.at<=s.ids.length&&typeof s.solved==='boolean'&&s.orders.length===s.ids.length&&s.orders.every(o=>o.slice().sort().join('')==='012'&&o.every(Number.isInteger))&&s.wrong.length===s.ids.length&&s.wrong.every(w=>Array.isArray(w)&&w.every(x=>x===1||x===2))}
let s=initial();
try{let old=JSON.parse(localStorage.getItem(key));if(valid(old)){
 if(old.v===2)s=old;
 else{
  // Preserve previous questions and move to the next unanswered question at this stop.
  s=initial(old.lang);
  s.at=old.at===old.ids.length?stops.length:old.ids[old.at]*3+Number(old.solved);
  old.ids.forEach((v,j)=>{s.wrong[v*3]=old.wrong[j];s.orders[v*3]=old.orders[j]})
 }
}}catch{}
const arrival=new URL(location.href);
const onSalisepp=['https://salisepp.ch','https://www.salisepp.ch'].includes(arrival.origin);
const apiBase=onSalisepp?arrival.origin+'/lugano':'';
const previousHost=arrival.hostname.startsWith('lugano-duo.')&&!onSalisepp;
// Do not copy secret codes across origins. Existing owners can view their
// code on their original device. New checkouts start on their return origin.
function toSalisepp(purchase){
 const dest=new URL('https://www.salisepp.ch/lugano/');
 if(arrival.searchParams.get('collage')==='1')dest.searchParams.set('collage','1');
 dest.searchParams.set('lang',s.lang);
 if(purchase)dest.searchParams.set('pass','1');
 if(arrival.searchParams.get('foto')==='1'){
  dest.searchParams.set('foto','1');
  const stop=arrival.searchParams.get('ort');
  if(/^[1-6]$/.test(stop))dest.searchParams.set('ort',stop)
 }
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
const save=()=>{if(paired())return;try{localStorage.setItem(key,JSON.stringify(s))}catch{}};
const loc=i=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent((stops[i].map||stops[i].place)+', Lugano, Switzerland');
const map=(i,body)=>'<a href="'+loc(i)+'" target="_blank" rel="noopener noreferrer" aria-label="'+t('Bản đồ','Karte')+' · '+stops[i].place+'">'+body+'</a>';
const act=(name,label,css='next')=>'<button class="'+css+'" data-do="'+name+'">'+label+'</button>';
function photoEntry(spot){
 return '<button type="button" class="photoEntry" data-foto="'+spot+'">'+ico('camera')+t('Chụp hoặc chọn ảnh','Foto aufnehmen oder auswählen')+'</button>';
}
function transition(){render();window.scrollTo(0,0);play.focus({preventScroll:true})}
function render(){
 save();
 document.documentElement.lang=s.lang;
 document.title='Swissduo · Lugano · '+t('Chiến dịch Schoggi','Operation Schoggi');
 for(let l of ['vi','de'])qs(l).setAttribute('aria-pressed',l===s.lang);
 qs('book').title=t('Sổ tay tiếng Ý','Italienisch lernen');qs('book').setAttribute('aria-label',qs('book').title);qs('close').setAttribute('aria-label',t('Đóng','Schliessen'));
 const total=s.ids.length,finished=s.at===total,qi=s.ids[s.at]??17,item=stops[qi],i=item.loc,count=finished?total:s.at+Number(s.solved),wrong=s.wrong[s.at]||[];
 document.querySelector('.lake').style.objectPosition=(finished?50:[42,59,32,49,60,44][i])+'% 55%';
 qs('openPhotos').innerHTML=ico('camera')+'<span>'+t('Ảnh vui','Fotos')+'</span>';
 qs('step').textContent=finished?t('Hoàn thành','Geschafft'):t('Trạm ','Ort ')+(i+1)+' / 6';
 qs('segments').innerHTML=routeStops.map((n,j)=>'<i class="'+(finished||j<i?'done':j===i?'now':'')+'"></i>').join('');
 qs('station').innerHTML=finished?'<div class="place"><h2>Bravissime!</h2></div>':'<button class="placewrap" data-do="atlas" data-lu="'+i+'"><span class="place">'+ico('pin')+'<span class="placename">'+item.place+'</span></span></button>';
 const score='<span class="score">'+ico('choco')+count+' / '+total+'</span>';
 let html='';
 if(finished){
  const misses=s.ids.filter((v,j)=>s.wrong[j].length>0);
  html='<div class="summary">'+ico('choco').repeat(6)+'</div><h1 class="win">'+t('Hai bạn làm được rồi!','Ihr habt’s geschafft!')+'</h1><p class="translate">'+t('Đúng ngay lần đầu','Auf Anhieb richtig')+' · '+(total-misses.length)+' / '+total+'</p><p class="notes">'+t('Sepp thú nhận “Mình chỉ ăn một miếng thôi. Cả thanh vẫn còn nguyên một miếng mà!”','Sepp gesteht «Ich wollte nur ein Stück essen. Und die ganze Tafel war ja noch am Stück!»')+'</p>'+
   (misses.length&&!paired()?act('practice',t('Ôn lại câu chưa đúng','Fehler nochmals üben')):act('phrases',t('Ôn tiếng Ý','Italienisch wiederholen')))+act('new',t('Chơi lại từ đầu','Neue Runde'),'replay')+(misses.length&&!paired()?act('phrases',t('Sổ tay tiếng Ý','Alle Sätze ansehen'),'linkbutton'):'');
 }else if(!s.solved){
  html='<div class="line"><span class="tag">'+ico('user')+turnLabel(s.at%2+1)+'</span>'+score+'</div><h1>'+tr(item.q)+'</h1><div class="options">'+s.orders[s.at].map((id,j)=>'<button data-answer="'+id+'" '+(wrong.includes(id)?'disabled class="bad"':yourTurn(s.at%2+1)?'':'disabled class="spectate"')+'><span class="key">'+(wrong.includes(id)?'×':'ABC'[j])+'</span><span>'+tr(item.a[id])+'</span></button>').join('')+'</div>';
  html+=wrong.length?'<p class="help miss">'+ico('bulb')+'<span>'+t('Thử lại nhé! ','Noch ein Versuch! ')+tr(item.hint)+'</span></p>':'<p class="help">'+ico('pair')+'<span>'+clueLine(i,qi)+'</span></p>';
 }else{
  html='<div class="line"><span class="tag good">'+ico('ok')+t('Đúng rồi!','Richtig!')+'</span>'+score+'</div><div class="lesson"><div class="phrase"><b lang="it">'+item.phrase+'</b>'+'</div><p class="translate">'+tr(item.meaning)+'</p><p class="speakstatus" role="status"></p><p class="notes">'+tr(item.why)+'</p></div>'+secretCard(secrets[qi],qi+1)+(item.task?'<div class="act"><h3>'+t('Thử thách chụp ảnh','Foto-Challenge')+' · '+(i+1)+' / 6</h3><p>'+tr(item.task)+'</p><b lang="it">'+routeStops[i].phrase+'</b>'+photoEntry(i)+'</div>'+letters(i+1):'')+
    act('next',s.at===total-1?t('Xem kết quả','Zum Ergebnis'):paired()?t('Câu tiếp theo','Nächste Frage'):t('Lượt tiếp theo · Người chơi ','Weiter mit Spielerin ')+((s.at+1)%2+1));
 }
 if(!finished&&s.solved){stamp('lugano-'+i);stamp('tip-'+qi)}
 if(finished&&total===stops.length)html=finale()+'<button type="button" class="finishCard" data-foto="collage">'+ico('gallery')+t('Ảnh ghép Lugano của hai đứa','Eure Lugano-Collage')+'</button>'+photoEntry(5)+html;
 html=roomBanner()+html;
 if(stamps.some(x=>x.startsWith('tip-')||x.startsWith('citytip-')))html+=act('secrets',ico('pin')+t('Sổ bí mật','Geheimtipps')+' · '+secrets.filter((_,k)=>stamps.includes('tip-'+k)).length+' / 18','collection');
 if(finished)stamp('lugano');
 if(!get(feedbackKey)&&(finished||s.solved&&qi===2))html+=act('feedback',t('Chơi có vui không? Góp ý cho Sepp','Wie läuft’s? Gib Sepp Feedback'),'linkbutton');
 qs('collageLink').textContent=t('Ảnh ghép','Collage');
 qs('feedbackLink').textContent=t('Góp ý','Feedback');
 qs('sources').innerText=t('Ảnh & nguồn tham khảo','Fotos und Quellen');
 const opened=unlocked();
 let promo=t('Khám phá Thụy Sĩ','Schweiz entdecken');
 if(finished)promo=t('Mở hộ chiếu Thụy Sĩ','Schweizer Reisepass öffnen');
 else if(s.solved)promo=(i===0||owned?t('Đã mở khóa · ','Freigeschaltet · '):t('Chơi thử · ','Ausprobieren · '))+cities[i].title;
 else if(!opened)promo=t('Trả lời đúng để mở khóa Luzern','Mit der richtigen Antwort Luzern freischalten');
 else promo=t('Hộ chiếu Thụy Sĩ','Schweizer Reisepass');
 const action=s.solved&&!finished?'city'+i:'passport';
 html+='<button class="passbtn" data-do="'+action+'"><img alt="" src="'+cities[s.solved&&!finished?i:0].id+'.jpg"><span>'+promo+'</span><b>'+(s.solved&&!finished?(i?(owned?t('Đã mua','Gekauft'):'CHF 4.90'):t('Miễn phí','Gratis')):(opened?Number(owned?6:1):0)+' / 6')+'</b></button>';
 if(!owned&&!pending&&!btcQuote?.seen&&(finished||s.solved&&item.task))html+=tryCard(finished?5:[5,1,3,4,2,5][i]);
 if(!owned&&!guest()){
  if(pending)html+=act('check',t('Kiểm tra thanh toán','Zahlungsstatus prüfen'),'passSale');
  else if(btcQuote?.seen)html+=act('btcView',t('Đã thấy BTC · Xem trạng thái','BTC erkannt · Status ansehen'),'passSale');
  else html+=act('prepare',ico('card')+t('5 thành phố cho cả hai · CHF 4.90','5 Städte für beide · CHF 4.90'),'passSale');
 }
 play.innerHTML=html;play.classList.remove('appear');void play.offsetWidth;play.classList.add('appear');
 if(finished&&total===stops.length)document.dispatchEvent?.(new Event('swissduo-finish'));
}
function book(){
 
 qs('modalTitle').textContent=t('Sổ tay tiếng Ý','Italienisch für unterwegs');
 qs('modalbody').innerHTML='<p class="small">'+t('Cùng nhau luyện nói. Chạm vào tên địa điểm để xem bản đồ.','Sprecht zu zweit. Tippt auf den Ortsnamen für die Karte.')+'</p>'+stops.map((st,i)=>'<div class="entry">'+map(i,ico('pin')+st.place)+'<div><b lang="it">'+st.phrase+'</b>'+'</div><p>'+tr(st.meaning)+'</p><p class="speakstatus" role="status"></p></div>').join('')+act('back',t('Quay lại','Zurück zum Spiel'))+act('restart',t('Chơi lại từ đầu','Runde neu starten'),'linkbutton');
 body.dataset.page='book';if(!modal.open)modal.showModal();modal.scrollTop=0;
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
 if(b.id==='close'){
  if(['atlas','feedback','feedbackDone'].includes(body.dataset.page)&&paired()&&room.state.city&&quiz)return cityQuiz();
  return modal.close()
 }

 if(b.dataset.answer!==undefined&&!s.solved&&s.at<s.ids.length){
  const v=Number(b.dataset.answer);
  if(v===0){s.solved=true;transition()}
  else if(!s.wrong[s.at].includes(v)){s.wrong[s.at].push(v);render();play.querySelector('button:not(:disabled)')?.focus({preventScroll:true})}
  return
 }
 switch(b.dataset.do){
  case 'passport':return passport();
  case 'next':if(s.solved){s.at++;s.solved=false;transition()}break;
  case 'back':if(['atlas','feedback','feedbackDone'].includes(body.dataset.page)&&paired()&&room.state.city&&quiz)return cityQuiz();modal.close();break;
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
function unlocked(){return owned||(paired()?room.state.stamps:stamps).includes('lugano-0')||s.at>0||s.solved}
const body=qs('modalbody'),title=qs('modalTitle');
const external=(href,label)=>'<a class="linkbutton" rel="noopener noreferrer" target="_blank" href="'+href+'">'+label+'</a>';
function show(heading,html,page){
 title.textContent=heading;body.innerHTML=html;body.dataset.page=page;
 if(!modal.open)modal.showModal();modal.scrollTop=0;qs('close').focus({preventScroll:true});
}
// The same optional two-person prompt appears on both screens. No answers or voices are recorded. The photo book is separate.
function afterParty(){
 if(!owned||!cities[1]?.duel)return '';
 const progress=paired()?room.state.stamps:stamps;
 const earned=cities.slice(1).filter(c=>progress.includes(c.id)).length;
 const [vi,de]=cities[1].duel[Math.min(5,earned)];
 return '<section class="duel"><div><b>'+t('Ai trong hai đứa?','Wer von euch …?')+'</b><span>'+t('Thưởng','Bonus')+' '+(earned+1)+' / 6</span></div><p>'+t(vi,de)+'</p><small>'+t('Đếm đến ba rồi cùng chỉ tay. Trùng ý hay đổ cho nhau đây?','Zählt bis drei und zeigt gleichzeitig auf eure Wahl. Seid ihr euch einig?')+'</small>'+
 (earned<5?'<small>'+t('Thêm một dấu ở thành phố mới để mở câu tiếp theo.','Der nächste Stempel aus einer der fünf Städte öffnet die nächste Frage.')+'</small>':'')+'</section>'
}
function passport(justPaid=false){
 let header=t('Mỗi thành phố có 3 câu hỏi và một thử thách.','Jede Stadt hat drei Fragen und eine Aufgabe für euch.');
 if(!unlocked())header=t('Trả lời đúng câu đầu ở Lugano để mở khóa Luzern miễn phí.','Beantwortet die erste Frage in Lugano richtig, dann öffnet sich Luzern gratis.');
 const list=cities.map((city,i)=>{
  let state=stamps.includes(city.id)&&(!i||owned)?t('✓ Đã đóng dấu','✓ Gestempelt'):i>0?(owned?t('Chơi ngay','Jetzt spielen'):t('Chơi thử miễn phí','Gratis ausprobieren')):(unlocked()?t('Miễn phí','Gratis'):t('Chơi ở Lugano','In Lugano starten'));
  return '<button class="postcard" data-do="city'+i+'"><img alt="" src="'+city.id+'.jpg"><b>'+city.title+'</b><span>'+state+'</span></button>';
 }).join('');
 const total=cities.filter((c,i)=>stamps.includes(c.id)&&(!i||owned)).length;
 const unlockedNotice=justPaid&&owned?'<p role="status" class="stamp">✓ '+t('Đã mở khóa 5 thành phố! Chơi ngay nhé!','Alle fünf Städte sind offen. Los geht’s!')+'</p>':'';
 show(t('Hộ chiếu Thụy Sĩ','Schweizer Reisepass'),unlockedNotice+afterParty()+'<button class="atlasTease" data-do="wideAtlas">'+ico('fold')+'<span>'+t('Khám phá bản đồ Thụy Sĩ','Schweizer Karte entdecken')+'</span><b>→</b></button><p>'+header+'</p><p class="stamp">'+t('Dấu thành phố','Stadtstempel')+' · '+total+' / 6</p><div class="grid">'+list+'</div>'+
 act('room',paired()?t('Đang chơi cùng nhau','Zu zweit verbunden'):t('Chơi trên 2 điện thoại','Auf zwei Handys spielen'),'replay')+(guest()?guestInfo():owned?act('access',t('Xem mã khôi phục','Zugangscode anzeigen'),'linkbutton'):act('prepare',t('Mua vé 5 thành phố · CHF 4.90','5 Städte kaufen · CHF 4.90')))+
 act('back',t('Quay lại Lugano','Zurück nach Lugano'),'replay')+(!get(feedbackKey)?act('feedback',feedbackTitle(),'linkbutton'):'')+(!owned&&!room?act('restore',t('Đã mua? Khôi phục','Schon gekauft? Pass wiederherstellen'),'linkbutton'):''),'passport')
}
let quiz=null;
function openCity(i){
 if(!unlocked()&&!i)return show('Lugano','<img class="cover" alt="" src="lugano.jpg"><h3>'+t('Khởi hành từ Lugano','Start in Lugano')+'</h3><p>'+t('Chọn câu trả lời đúng ở trạm đầu để mở khóa Luzern miễn phí.','Mit der ersten richtigen Antwort in Lugano öffnet sich Luzern kostenlos.')+'</p>'+act('back',t('Chơi ở Lugano','In Lugano spielen')),'brief');
 if(i&&!owned)return offer(i);
 if(paired())return roomMove('city',i);
 quiz={i,j:0,order:shuffle([0,1,2]),miss:new Set(),right:false};
 cityQuiz();
}
function cityQuiz(){
 const {i,j,order,miss,right}=quiz,c=cities[i],q=c.quiz[j];
 let art='<img class="cover" alt="'+c.title+'" src="'+c.id+'.jpg">';
 if(j===3){
  stamp(c.id);
  let loc='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(c.place+', Switzerland');
  show(c.title,art+(i?afterParty():'')+'<p class="stamp">✓ '+t('Đã nhận dấu ','Stempel für ')+c.title+'</p><h3>'+t('Khi đến đây','Wenn ihr dort seid')+'</h3><p>'+tr(c.tip)+'</p>'+photoEntry(6+i)+external(loc,t('Mở bản đồ','Ort auf der Karte'))+' · '+external(c.url,t('Khám phá thêm','Mehr entdecken'))+act('passport',t('Chọn thành phố','Städte entdecken'))+act('back',t('Quay lại Lugano','Zurück nach Lugano'),'replay'),'win');return;
 }
 art+='<div class="line"><span>'+turnLabel((i+j)%2+1)+'</span><span>'+(j+1)+' / 3</span></div><h3>'+tr(q.q)+'</h3>';
 if(!right){
  art+='<div class="options">'+order.map((n,k)=>'<button data-cityanswer="'+n+'" '+(miss.has(n)?'disabled class="bad"':yourTurn((i+j)%2+1)?'':'disabled class="spectate"')+'><span class="key">'+(miss.has(n)?'×':'ABC'[k])+'</span><span>'+tr(q.a[n])+'</span></button>').join('')+'</div>';
  if(miss.size)art+='<p class="miss" role="status">'+t('Thử lại nhé!','Noch ein Versuch!')+'</p>';
 }else{
  stamp('citytip-'+c.id+'-'+j);
  art+='<p class="stamp">✓ '+tr(q.a[0])+'</p><p>'+tr(q.why)+'</p>'+(q.secret?secretCard(q.secret,j+1,true):'')+act('citynext',j===2?t('Nhận dấu','Stempel holen'):t('Câu tiếp theo','Nächste Frage'));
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
 html+='<div class="sources">'+[['Lugano Centro','https://www.luganoregion.com/it/itemPages/commonDetail?itemId=2708'],['Via Pessina','https://patrimonio.luganocultura.ch/luoghi/8334-via-pessina'],['Via Nassa','https://patrimonio.luganocultura.ch/luoghi/8330-via-nassa'],['LAC','https://www.luganolac.ch/lac/about/architettura/convento-e-chiesa'],['Belvedere','https://patrimonio.luganocultura.ch/luoghi/8322-belvedere'],['Via Cattedrale','https://patrimonio.luganocultura.ch/luoghi/8660-via-cattedrale']].map(([label,url])=>urlTo(url,label)).join(' · ')+'</div>';
 show(t('Ảnh & nguồn','Fotos und Quellen'),html+act('back',t('Đóng','Schliessen')),'credits')
}
const codeOk=x=>/^[a-f0-9]{48}$/.test(x);
function ensureToken(){
 if(!codeOk(token))token=Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('');
 return set(passKey,token)
}
function codePanel(){return '<div class="ticket"><p class="small">'+t('Mã khôi phục riêng. Lưu lại và đừng chia sẻ mã này.','Persönlichen Zugangscode sichern und geheim halten.')+'</p><input aria-label="'+t('Mã khôi phục','Zugangscode')+'" readonly value="'+(codeOk(token)?token:'')+'">'+act('copy',t('Sao chép mã','Code kopieren'),'linkbutton')+'</div>'}
function access(){show('Swiss City Pass','<p class="stamp">✓ '+t('Đã mở khóa 5 thành phố!','Fünf Städte freigeschaltet!')+'</p>'+codePanel()+act('passport',t('Khám phá Thụy Sĩ','Schweiz entdecken')),'access')}
// Five short, free warm-ups. The 15 paid questions stay in the worker.
const samples=[
 null,
 [['Gương bên sông','Spiegelduell'],['Một đứa nháy mắt, chu môi, nhướng mày. Đứa kia làm gương. Theo kịp không?','Eine zwinkert, spitzt die Lippen und hebt eine Braue. Die andere ist der Spiegel. Kommt sie mit?'],['Ra bờ đối diện Grossmünster lúc trời chạng vạng. Thử chụp hai tòa tháp dưới nước trước nhé!','Geht in der Dämmerung ans Ufer gegenüber dem Grossmünster. Fotografiert zuerst nur die Spiegelung der Türme.']],
 [['Đồng hồ biết đi','Das lebende Uhrwerk'],['Nghĩ thầm một giờ đúng. Khi hết giờ, dùng hai tay làm kim đồng hồ. Hai đứa có trùng giờ không?','Denkt euch eine volle Stunde aus. Beim Stopp zeigt ihr sie mit den Armen. Habt ihr dieselbe Zeit gewählt?'],['Đến Zytglogge trước giờ tròn và nhìn sang bên cạnh mặt đồng hồ. Có ai đó sắp cử động!','Seid kurz vor der vollen Stunde am Zytglogge. Beobachtet die Figuren neben dem Zifferblatt.']],
 [['Phà không tiếng','Die lautlose Fähre'],['Một đứa giả vờ chèo thuyền. Đứa kia làm sóng to gió lớn. Cấm phát ra tiếng!','Eine rudert, die andere spielt den schlimmsten Sturm der Welt. Schafft ihr das lautlos?'],['Từ bến Münsterfähre phía Kleinbasel, canh chiếc phà lọt giữa hai tháp nhà thờ trong ảnh.','Am Steg der Münsterfähre in Kleinbasel bekommt ihr das Boot und das Münster aufs gleiche Bild.']],
 [['Cấm cười!','Kichern verboten!'],['Nhìn thẳng vào mắt nhau. Một đứa làm mặt xấu nhất có thể. Đứa kia mà bật cười là thua!','Schaut euch an. Eine zieht ihre frechste Grimasse. Die andere darf auf keinen Fall lachen!'],['Trong sân tu viện, lùi máy ra xa cho tới khi mỗi đứa đội một tòa tháp làm mũ.','Geht im Klosterhof mit der Kamera zurück, bis jede von euch einen Kirchturm als Hut trägt.']],
 [['Siêu năng lực','Die Superkraft'],['Một đứa xòe tay như sắp phun nước. Đứa kia diễn cảnh vừa bị tạt ướt. Càng lố càng tốt!','Eine streckt die Hand wie eine Wasserkanone aus. Die andere spielt, als würde sie klatschnass. Schön übertreiben!'],['Canh bàn tay khớp với chân vòi phun Jet d’Eau. Bấm máy lúc bạn kia giả vờ né nước!','Richtet die Hand am unteren Ende des Jet d’Eau aus. Drückt ab, wenn die andere dem Wasser ausweicht!']]
];
let sampleCity=5;
function sampleScene(){
 const c=cities[sampleCity],lines=samples[sampleCity];
 return '<div class="cityPreview"><img src="'+c.id+'.jpg" alt=""><b>'+c.title+'</b></div>'+
 '<div class="chooseCity">'+cities.slice(1).map((city,k)=>'<button data-trycity="'+(k+1)+'" aria-pressed="'+(k+1===sampleCity)+'">'+city.title+'</button>').join('')+'</div>'+
 '<section class="tryRound"><b>'+tr(lines[0])+'</b><p>'+tr(lines[1])+'</p>'+act('tryNow',t('Chơi thử miễn phí · 5 giây','Gratis ausprobieren · 5 Sek.'),'tryNow')+'<div role="status" id="sampleTip"></div></section>'
}
function playSample(btn){
 const scene=sampleCity,tip=qs('sampleTip'),until=Date.now()+5000;
 tip.textContent='';btn.disabled=true;
 function tick(){
  if(!btn.isConnected||!modal.open||scene!==sampleCity)return;
  const left=Math.ceil((until-Date.now())/1000);
  if(left>0){btn.textContent=t('Bắt đầu!','Los!')+'  '+left;setTimeout(tick,200);return}
  btn.textContent=t('Đổi vai · 5 giây','Rollen tauschen · 5 Sek.');btn.disabled=false;
  tip.innerHTML='<b>'+t('Góc chụp ở ','Euer Fototipp für ')+cities[scene].title+'</b><p>'+tr(samples[scene][2])+'</p>'+photoEntry(6+scene)
 }
 tick()
}
function tryCard(i){
 const c=cities[i];
 return '<button data-do="taste'+i+'" class="tryCard"><img alt="" src="'+c.id+'.jpg"><span><small>'+c.title+' · '+t('Chơi thử miễn phí','Gratis ausprobieren')+'</small><b>'+tr(samples[i][0])+' · '+t('5 giây','5 Sek.')+'</b></span><strong>›</strong></button>'
}
function offer(i){
 if(samples[i])sampleCity=i;
 return prepare()
}
async function prepare(switching=false){
 if(guest()&&!owned)return show(t('Chơi thử cùng nhau','Zusammen ausprobieren'),'<div id="previewBody">'+sampleScene()+'</div>'+guestInfo()+act('back',t('Chơi tiếp','Weiterspielen')),'sample');
 if(owned)return passport();
 if(pending)return waiting();
 if(!ensureToken())return show('Swiss City Pass','<p>'+t('Hãy cho phép trình duyệt lưu mã khôi phục trước khi mua.','Zum Kauf muss der Browser den Zugangscode speichern können.')+'</p>'+act('back','Lugano'),'error');
 const saveCode='<details class="keepCode"><summary>'+t('Lưu mã để chơi trên thiết bị khác','Code für ein anderes Gerät sichern')+'</summary>'+codePanel()+'</details>';
 show(t('Đi đâu tiếp nhỉ?','Wohin zu zweit?'),'<div id="previewBody">'+sampleScene()+'</div>'+
 '<div class="includes"><b>'+t('Mở cả 5 thành phố cho hai đứa','Alle 5 Städte für euch beide')+'</b><p>'+t('15 câu hỏi, 15 bí mật có bản đồ, 5 thử thách và trò “Ai trong hai đứa?”','15 Fragen, 15 Tipps mit Karte, 5 Aufgaben und «Wer von euch …?»')+'</p></div>'+
 '<p class="passPrice"><strong>CHF 4.90</strong><span>'+t('Một lần cho cả hai<br>Không gia hạn','Einmal für beide<br>Kein Abo')+'</span></p>'+
 '<p class="sharePrice">'+t('Chia đôi là CHF 2.45 mỗi người.','Geteilt sind das CHF 2.45 pro Person.')+'</p>'+
 act('pay',ico('card')+'<span>'+t('Trả bằng thẻ','Mit Karte bezahlen')+' · CHF 4.90</span>')+'<p id="issue" role="status"></p><div id="otherPay"></div>'+
 '<p class="small">'+t('Visa hoặc Mastercard có thanh toán quốc tế. Stripe hiển thị “Lugano Duo · Swiss City Pass”. Mở trên cả hai máy cùng phòng sau khi xác nhận. Không gồm vé đi lại hay vé tham quan.','Visa oder Mastercard für Onlinekäufe. Bei Stripe steht «Lugano Duo · Swiss City Pass». Nach Bestätigung auf beiden Handys im selben Raum spielbar. Ohne Fahrkarten oder Eintritte.')+'</p>'+
 (paired()?'<p class="stamp">'+t('✓ Hai máy đã kết nối','✓ Beide Handys verbunden')+'</p>':act('room',t('Kết nối máy thứ hai','Zweites Handy verbinden'),'replay'))+saveCode+'<div class="purchaseLinks">'+act('back',t('Chơi miễn phí','Gratis spielen'),'linkbutton')+(room?'':act('restore',t('Đã mua? Khôi phục','Pass wiederherstellen'),'linkbutton'))+'</div>','prepare');
 const button=body.querySelector('[data-do="pay"]');
 button.disabled=true;
 try{
  const result=await requestPass('checkout');
  if(!modal.open||!button.isConnected)return;
  if(result.pairedGuest){await syncRoom();return roomDialog()}
  if(grant(result))return passport(false);
  if(result.pending){pending=true;set(waitKey,'yes');return waiting()}
  if(previousHost&&get(bitcoinKey)!=='yes')return toSalisepp(true);
  if(result.bitcoinSeen)return openBitcoin(result.btc);
  if(new URL(result.url).origin!=='https://buy.stripe.com')throw Error('unavailable');
  if(result.invoice&&!switching)return displayInvoice(result.invoice);
  if(result.lightning)qs('otherPay').innerHTML=act('lnPay',result.invoice?t('Mở lại hóa đơn Lightning','Lightning-Rechnung öffnen'):t('Thanh toán bằng Bitcoin Lightning','Mit Bitcoin Lightning bezahlen'),'replay');
  if(result.bitcoin){
   if(result.bitcoinOpen){
    button.dataset.switchBtc='1';
    button.innerHTML=ico('card')+t('Chưa gửi BTC · Dùng thẻ','Keine BTC gesendet · Mit Karte zahlen');
    qs('issue').textContent=t('Đã gửi BTC? Hãy kiểm tra Bitcoin, đừng thanh toán bằng thẻ.','Schon BTC gesendet? Dann bitte den Bitcoin-Status prüfen und nicht zusätzlich mit Karte zahlen.');
   }
   qs('otherPay').innerHTML+=act('btcPay',result.bitcoinOpen?t('Kiểm tra Bitcoin','Bitcoin-Status prüfen'):t('Thanh toán bằng Bitcoin','Mit Bitcoin bezahlen'),'replay')+'<p class="small btcNote">'+t('Mạng Bitcoin · Có phí mạng và thời gian chờ xác nhận.','Bitcoin-Hauptnetz · Netzwerkgebühr und Wartezeit.')+'</p>';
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
async function requestPass(path,code=token,packet){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),11000);
 try{
  const headers={'X-Duo-Pass':code};
  if(returnSession&&path==='pass'&&code===token)headers['X-Duo-Checkout']=returnSession;
  const r=await fetch(apiBase+'/api/'+path,{method:'POST',referrerPolicy:'origin',credentials:'omit',headers,...(packet?{body:JSON.stringify(packet)}:{}),cache:'no-store',signal:controller.signal});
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
 show('Swiss City Pass','<h3>'+t('Đang chờ xác nhận','Zahlungsbestätigung ausstehend')+'</h3><p>'+t('Đừng trả tiền lần nữa. Khi Stripe xác nhận, các trò chơi sẽ tự mở.','Bitte nicht nochmals bezahlen. Sobald Stripe den Kauf bestätigt, öffnen sich die Stadtspiele.')+'</p><p id="issue" role="status"></p>'+act('check',t('Kiểm tra lại','Status prüfen'))+act('restore',t('Nhập mã khôi phục','Zugangscode eingeben'),'linkbutton')+act('back',t('Chơi tiếp ở Lugano','Weiter in Lugano'),'replay')+mapButton(true),'waiting')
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
  if(result.pairedGuest&&!room)syncRoom();
  if(result.bitcoinOpen&&!pending&&!recentDeparture()){
   set(bitcoinKey,'yes');watchBitcoin();return
  }
  if(result.invoice){
   if(get(lightningFlag)==='yes'&&!modal.open&&!pending)return displayInvoice(result.invoice);
   if(!pending)return;
  }
  if(result.failed){
   endWait();render();
   if(modal.open&&body.dataset.page==='waiting')show('Swiss City Pass','<p>'+t('Thanh toán không thành công. Bạn có thể thử lại.','Die Zahlung ist fehlgeschlagen. Ihr könnt es nochmals versuchen.')+'</p>'+act('offer',t('Thử lại','Erneut versuchen'))+act('back','Lugano','replay'),'failed');
   return;
  }
  const goToPassport=get(lightningFlag)==='yes'||showPurchase||recentDeparture()||manual||(modal.open&&['waiting','offer','prepare'].includes(body.dataset.page));
  if(grant(result)){
   if(goToPassport&&(!modal.open||!['room','atlas','feedback','feedbackDone'].includes(body.dataset.page)))passport(true);
   else if(modal.open&&body.dataset.page==='passport')passport();
   return
  }
  if(result.pending){if(!pending){pending=true;render()}showPurchase=true;set(waitKey,'confirmed')}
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
let btcTimer,btcBusy=false,btcQuote=null,btcWatcher=0,btcIdleBusy=false;
function onBitcoin(){return modal.open&&body.dataset.page==='btc'}
function stopBitcoin(){btcWatcher++;clearTimeout(btcTimer);btcQuote=null;set(bitcoinKey,'')}
// Read an existing invoice without taking over a map, team invitation, or game.
function nextBitcoinCheck(){
 clearTimeout(btcTimer);
 if(document.hidden||owned||guest()||pending||get(bitcoinKey)!=='yes')return;
 const delay=btcQuote?.expired&&!btcQuote.seen?180000:btcQuote?.seen?25000:40000;
 btcTimer=setTimeout(()=>{if(!document.hidden){if(onBitcoin())bitcoin();else watchBitcoin()}},delay)
}
async function watchBitcoin(){
 if(owned||btcBusy||btcIdleBusy||guest()||!codeOk(token)||pending||get(bitcoinKey)!=='yes')return;
 const active=token,seq=btcWatcher;btcIdleBusy=true;
 try{
  const result=await requestPass('bitcoin/status');
  if(seq!==btcWatcher||active!==token||owned||guest()||btcBusy)return;
  if(grant(result)){
   if(modal.open&&['btc','passport','prepare'].includes(body.dataset.page))passport(true);
   return
  }
  if(result.pending||result.pairedGuest)return;
  if(!result.btc){stopBitcoin();return}
  const changed=!!btcQuote?.seen!==!!result.btc.seen;
  btcQuote=result.btc;
  if(changed)render();
  if(btcQuote.seen&&modal.open&&body.dataset.page==='prepare')openBitcoin(btcQuote);
 }catch{/* No network is not evidence that a transfer failed. */}
 finally{btcIdleBusy=false;if(seq===btcWatcher)nextBitcoinCheck()}
}
function satBTC(sats){return (sats/100000000).toFixed(8)}
function openBitcoin(row){
 if(!/^bc1q[a-z0-9]{38}$/.test(row.address)||!Number.isSafeInteger(row.sats)||row.sats<1||!Number.isSafeInteger(row.expires))throw Error('invalid quote');
 const due=row.expires*1000>Date.now()&&!row.expired;
 const amount=satBTC(row.sats);
 const link='bitcoin:'+row.address+'?amount='+amount+'&label=Swissduo';
 const until=new Date(row.expires*1000).toLocaleTimeString(s.lang==='vi'?'vi-VN':'de-CH');
 let html='<h3>CHF 4.90 · '+row.sats+' sat</h3>';
 if(!row.seen)html+=act('btcBack',ico('card')+t('Chưa gửi BTC? Dùng thẻ','Noch keine BTC gesendet? Zur Karte'),'backToCard');
 if(row.seen)html+='<p class="stamp">'+t('Đã thấy giao dịch. Đang chờ xác nhận trên mạng Bitcoin. Đừng gửi lại.','Transaktion gesehen. Die Bestätigung im Bitcoin-Netzwerk steht noch aus. Bitte nicht erneut senden.')+'</p>';
 else if(due)html+='<p class="small">'+t('Gửi đúng số BTC trước ','Exakten BTC-Betrag senden bis ')+until+'. '+t('Phí mạng trả riêng. Chỉ dùng mạng Bitcoin, không dùng Lightning.','Netzwerkgebühr separat bezahlen. Nur Bitcoin-Hauptnetz, kein Lightning.')+'</p>'+
   '<div id="lnQR" role="img" aria-label="Bitcoin QR"></div><a class="next" href="'+link.replace('&','&amp;')+'">'+t('Mở ví Bitcoin','Bitcoin-Wallet öffnen')+'</a>'+
   '<div class="btcData"><strong>'+amount+' BTC</strong>'+act('btcAmount',t('Sao chép số BTC','Betrag kopieren'),'linkbutton')+
   '<code>'+row.address+'</code>'+act('btcAddress',t('Sao chép địa chỉ','Adresse kopieren'),'linkbutton')+'</div>';
 else html+='<p>'+t('Báo giá đã hết hạn. Nếu bạn đã gửi BTC, hãy chờ xác nhận.','Dieser Kurs ist abgelaufen. Falls ihr schon bezahlt habt, wartet auf die Bestätigung.')+'</p>'+
    act('btcNew',t('Chưa gửi BTC? Lấy báo giá mới','Noch nicht gesendet? Neuen Kurs holen'),'replay');
 html+='<p class="small">'+t('Sau lần xác nhận đầu tiên, 5 thành phố sẽ tự mở. Có thể mất hơn 10 phút. Không gửi tiền lần hai.','Alle fünf Städte öffnen sich nach der ersten Bestätigung. Das kann länger als 10 Minuten dauern. Bitte nur einmal bezahlen.')+'</p>'+
   '<p role="status" id="issue"></p>'+act('btcStatus',t('Kiểm tra thanh toán','Zahlung prüfen'),'replay')+
   act('back',t('Chơi tiếp','Weiterspielen'),'linkbutton')+act('atlas',t('Bản đồ Lugano','Karte von Lugano'),'linkbutton')+
   '<details class="keepCode"><summary>'+t('Lưu mã khôi phục','Zugangscode sichern')+'</summary>'+codePanel()+'</details>';
 show('Bitcoin · BTC',html,'btc');
 btcQuote=row;set(bitcoinKey,'yes');nextBitcoinCheck();
 if(!row.seen&&due)previewInvoice(link,true)
}
async function bitcoin(action='bitcoin/status',manual=false){
 if(btcBusy||busy||owned||!codeOk(token))return;
 const buying=action!=='bitcoin/status';
 const current=token;
 const priorPage=body.dataset.page;
 btcBusy=true;btcWatcher++;clearTimeout(btcTimer);
 const buttons=body.querySelectorAll('[data-do="btcPay"],[data-do="btcStatus"],[data-do="btcNew"],[data-do="pay"]');
 buttons.forEach(b=>b.disabled=true);
 if(qs('issue')&&(buying||manual))qs('issue').textContent=t('Đang kiểm tra…','Wird geprüft…');
 try{
  const result=await requestPass(action);
  if(current!==token||owned)return;
  const currentPage=priorPage===body.dataset.page&&modal.open;
  if(grant(result)){if(currentPage)passport(true);return}
  if(result.pending){pending=true;set(waitKey,'yes');if(currentPage)waiting();else check();return}
  if(result.btc)set(bitcoinKey,'yes');
  if(!currentPage)return;
  if(!result.btc){stopBitcoin();return prepare(true)}
  if(!onBitcoin()||!btcQuote||btcQuote.sats!==result.btc.sats||result.btc.seen!==btcQuote.seen||result.btc.expired!==btcQuote.expired)openBitcoin(result.btc);
  else if(qs('issue'))qs('issue').textContent=result.btc.seen?t('Đang chờ xác nhận trên mạng Bitcoin.','Die Netzwerkbestätigung steht noch aus.'):t('Chưa thấy giao dịch. Nếu đã gửi BTC, đừng gửi lại.','Bisher wurde keine Transaktion erkannt. Falls ihr schon gesendet habt, bitte nicht nochmals zahlen.');
 }catch{
  if(current===token&&priorPage===body.dataset.page&&modal.open&&qs('issue'))qs('issue').textContent=onBitcoin()?t('Chưa kiểm tra được giao dịch. Đừng gửi lại.','Eingang gerade nicht prüfbar. Bitte nicht nochmals senden.'):t('Hiện chưa có báo giá Bitcoin. Bạn có thể thanh toán qua Stripe.','Zurzeit gibt es keinen Bitcoin-Kurs. Ihr könnt mit Stripe bezahlen.')
 }finally{
  btcBusy=false;
  buttons.forEach(b=>b.disabled=false);
  nextBitcoinCheck()
 }
}
async function payment(b,mode){
 if(busy)return;busy=true;b.disabled=true;
 try{
  const recovery=mode==='restoreNow',value=recovery?body.querySelector('input').value.trim().toLowerCase():token;
  if(recovery&&(room||get(roomKey))&&value!==token){qs('issue').textContent=t('Máy này đã có phòng. Hãy dùng trình duyệt khác để khôi phục vé khác.','Dieses Handy gehört zu einem Raum. Einen anderen Pass bitte in einem anderen Browser öffnen.');return}
  if(!codeOk(value)){qs('issue').textContent=t('Mã không hợp lệ.','Ungültiger Code.');return}
  if(recovery&&body.dataset.page==='roomRestore'){
   const seat=await requestPass('duo',value,{action:'state'});
   if(!modal.open||!b.isConnected)return;
   if(!seat.role||!set(passKey,value)){qs('issue').textContent=t('Không tìm thấy phòng. Kiểm tra mã riêng của bạn.','Kein Raum gefunden. Bitte den persönlichen Code prüfen.');return}
   token=value;resetRoom();modal.close();applyRoom(seat,'restore');scheduleRoom();if(!seat.paired)roomDialog();return
  }
  const switching=mode==='pay'&&b.dataset?.switchBtc==='1';
  if(mode==='pay'&&qs('issue'))qs('issue').textContent=switching?t('Đang kiểm tra Bitcoin…','Bitcoin-Eingang wird geprüft …'):t('Đang mở Stripe…','Stripe wird geöffnet …');
  let result=await requestPass(recovery?'pass':mode==='lnPay'?'lightning':'checkout',value,switching?{switchFromBitcoin:true}:undefined);
  if(!modal.open||!b.isConnected)return;
  if(recovery&&!result.paid&&!result.pending&&result.bitcoinOpen){
   result=await requestPass('bitcoin/status',value);
   if(!modal.open||!b.isConnected)return;
  }
  if(result.paid&&grant(result)){token=value;set(passKey,token);if(recovery&&!room){resetRoom();syncRoom()}passport(true);return}
  if(recovery){qs('issue').textContent=t('Chưa có thanh toán được xác nhận cho mã này.','Für diesen Code liegt keine bestätigte Zahlung vor.');return}
  if(result.pending){pending=true;set(waitKey,'yes');waiting();return}
  if(result.pairedGuest){await syncRoom();return roomDialog()}
  if(result.bitcoinSeen)return openBitcoin(result.btc);
  if(mode==='pay'&&result.bitcoinOpen&&!switching)return prepare();
  if(mode==='lnPay')return displayInvoice(result.invoice);
  if(previousHost)return toSalisepp(true);
  const url=new URL(result.url);if(url.origin!=='https://buy.stripe.com')throw Error('unavailable');
  if(!/^ld_[a-f0-9]{64}$/.test(url.searchParams.get('client_reference_id')||''))throw Error('missing reference');
  url.searchParams.set('locale',s.lang==='vi'?'vi':'de');
  clearTimeout(btcTimer);btcWatcher++;markDeparture(true);location.assign(url.href)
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
 if(b.dataset.trycity&&samples[Number(b.dataset.trycity)]){
  sampleCity=Number(b.dataset.trycity);qs('previewBody').innerHTML=sampleScene();
  body.querySelector('[data-trycity][aria-pressed="true"]')?.focus({preventScroll:true});return
 }
 if(d==='tryNow')return playSample(b);
 if(/^taste[1-5]$/.test(d))return offer(Number(d.slice(-1)));
 if(d==='offer')offer();
 if(d==='prepare')prepare();
 if(d==='access')access();
 if(d==='restore')restore();
 if(d==='check'){if(pending&&!modal.open)waiting();else check(true)}
 if(d==='pay'||d==='restoreNow'||d==='lnPay')payment(b,d);
 if(d==='btcPay')return bitcoin('bitcoin',true);
 if(d==='btcNew')return bitcoin('bitcoin/renew',true);
 if(d==='btcStatus')return bitcoin('bitcoin/status',true);
 if(d==='btcBack')return prepare(true);
 if(d==='btcView'&&btcQuote)return openBitcoin(btcQuote);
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
const hooks=[
 ['Có một anh chàng bằng đá đang đợi hai đứa trong tòa thị chính…','Im Rathaus wartet ein Typ aus Stein auf euch …'],
 ['Trước khi có túi hiệu, người ta treo gì ở đây nhỉ?','Was hing hier lange vor den Designertaschen?'],
 ['Một khu vườn ven hồ đang thiếu đúng một bức tượng…','Im Garten am See fehlt genau eine Statue …'],
 ['Ở Lugano có một cánh cổng mở ra… mặt nước.','Ein eisernes Tor führt direkt ins Wasser. Wo ist es?'],
 ['Ai bảo phải mua biệt thự mới có ảnh như chủ nhà?','Wie posiert ihr als Besitzerinnen einer Villa?'],
 ['Ai ăn miếng sô-cô-la cuối cùng? Sắp lộ rồi!','Wer hat das letzte Stück Schoggi stibitzt? Gleich wisst ihr es!']
];
function clueLine(i,n){
 if(n%3===0)return tr(hooks[i]);
 return n%3===2?t('Đúng câu này là mở được một chữ cái bí mật!','Noch eine richtige Antwort, dann bekommt ihr einen Buchstaben!'):t('Mỗi câu đúng mở thêm một bí mật. Đoán được mật mã chưa?','Jede richtige Antwort verrät einen Tipp. Kennt ihr das Lösungswort schon?')
}
const safeText=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function secretCard(tip,n,other=false){
 const [place,vi,de]=tip;
 const url='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(place+(other?'':', Lugano')+', Switzerland');
 return '<article class="secret"><div>'+ico('pin')+'<strong>'+t('Mách nhỏ','Geheimtipp')+' · '+String(n).padStart(2,'0')+'</strong></div><p>'+safeText(t(vi,de))+'</p><a rel="noopener noreferrer" target="_blank" href="'+url+'">'+safeText(place.split(',')[0])+' ↗</a></article>'
}
function letters(count){
 return '<div class="word"><span>'+t('Mật mã','Geheimwort')+'</span>'+'GELATO'.split('').map((v,n)=>'<b>'+(n<count?v:'·')+'</b>').join('')+'</div>';
}
function finale(){
 const wins=[0,0];s.wrong.forEach((v,n)=>{if(!v.length)wins[n%2]++});
 const winner=wins[0]===wins[1]?0:wins[0]>wins[1]?1:2;
 return '<div class="final">'+letters(6)+'<h3>'+t('Kèo gelato! 🍦','Die Glace-Wette! 🍦')+'</h3><p>'+t('Đúng ngay lần đầu','Auf Anhieb richtig')+' · '+wins[0]+' – '+wins[1]+'</p><p>'+(winner?t('Bạn số '+winner+' chọn vị kem tưởng tượng. Bạn kia phải quảng cáo vị đó bằng giọng quyến rũ nhất trong 5 giây!','Spielerin '+winner+' erfindet eine Glacesorte. Die andere macht dafür fünf Sekunden Werbung mit ihrer verführerischsten Stimme!'):t('Hòa rồi! Nhìn vào mắt nhau và nói “Gelato” thật nghiêm túc. Ai cười trước phải làm mặt xấu trong ảnh kỷ niệm.','Gleichstand! Schaut euch an und sagt ganz ernst «Gelato». Wer zuerst lacht, zieht auf dem Erinnerungsfoto eine Grimasse.'))+'</p></div>'
}
function collection(){
 let html=secrets.map((v,n)=>stamps.includes('tip-'+n)?secretCard(v,n+1):'').join('');
 for(const c of cities){
  const found=c.quiz?.map((q,j)=>q.secret&&stamps.includes('citytip-'+c.id+'-'+j)?secretCard(q.secret,j+1,true):'').join('');
  if(found)html+='<h3>'+c.title+'</h3>'+found;
 }
 show(t('Sổ bí mật','Eure Geheimtipps'),html+act('back',t('Chơi tiếp','Weiterspielen')),'collection')
}
// Invitations use a one-use code in the URL fragment. Never send a purchaser's recovery code.
const feedbackKey=mount+'swissduo-feedback';
let feedbackStars=0,feedbackSending=false,feedbackId='';
const feedbackTitle=()=>t('Góp ý cho Swissduo','Feedback zu Swissduo');
function feedbackDone(){
 show(t('Cảm ơn bạn!','Danke dir!'),'<p class="stamp">'+t('Đã gửi góp ý riêng cho Sepp.','Dein Feedback wurde privat für Sepp gespeichert.')+'</p>'+act('back',t('Chơi tiếp','Weiterspielen')),'feedbackDone')
}
function feedback(){
 if(get(feedbackKey)==='sent')return feedbackDone();
 feedbackStars=0;
 const ratings=[['Chưa vui','Gar nicht'],['Tạm được','Eher wenig'],['Ổn','Okay'],['Vui','Gut'],['Mê luôn!','Super!']];
 const stars=ratings.map((label,i)=>'<button data-stars="'+(i+1)+'" aria-label="'+(i+1)+' · '+tr(label)+'" aria-pressed="false">★</button>').join('');
 const options=arr=>arr.map(([k,a,b])=>'<option value="'+k+'">'+t(a,b)+'</option>').join('');
 show(feedbackTitle(),'<div class="feedbackForm"><b>'+t('Chơi có vui không?','Wie viel Spass hattest du?')+'</b><div class="rating">'+stars+'</div>'+
 '<label>'+t('CHF 4.90 cho hai người, bạn thấy sao?','Wie findest du CHF 4.90 für zwei?')+'<select id="fair">'+options([['skip','Bỏ qua','Überspringen'],['fair','Hợp lý','Fair'],['high','Hơi đắt','Zu teuer'],['unsure','Chưa biết','Noch unsicher']])+'</select></label>'+
 '<label>'+t('Bạn muốn góp ý về phần nào?','Worum geht es dir?')+'<select id="feedbackTopic">'+options([['game','Trò chơi','Spiel'],['map','Bản đồ','Karte'],['payment','Thanh toán','Bezahlung'],['team','Chơi trên hai máy','Zwei Handys'],['other','Khác','Sonstiges']])+'</select></label>'+
 '<label>'+t('Bạn thích gì, có chỗ nào bị vướng không?','Was hat dir gefallen? Wo hat es gehakt?')+'<textarea id="feedbackNote" maxlength="350" rows="3" placeholder="'+t('Không bắt buộc','Freiwillig')+'"></textarea></label>'+
 '<p class="small">'+t('Góp ý của bạn sẽ được tự động dịch sang tiếng Đức và gửi riêng cho Sepp qua Formspree và WhatsApp. Đừng ghi thông tin cá nhân, mã hoặc thông tin thanh toán nhé.','Wir übersetzen dein Feedback automatisch ins Deutsche und senden es über Formspree und WhatsApp privat an Sepp. Bitte keine persönlichen Angaben, Codes oder Zahlungsdaten eingeben.')+'</p>'+
 '<p id="feedbackResult" role="status"></p>'+act('sendFeedback',t('Gửi góp ý','Feedback senden'))+act('back',t('Bỏ qua','Überspringen'),'linkbutton')+'</div>','feedback')
}
async function submitFeedback(btn){
 if(feedbackSending||body.dataset.page!=='feedback'||!modal.open)return;
 const result=qs('feedbackResult');
 if(!feedbackStars){result.textContent=t('Chọn số sao trước nhé.','Bitte zuerst Sterne auswählen.');return}
 if(!feedbackId)feedbackId=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
 const packet={submission:feedbackId,stars:feedbackStars,lang:s.lang,value:qs('fair').value,topic:qs('feedbackTopic').value,note:qs('feedbackNote').value.trim(),notice:'wa1'};
 feedbackSending=true;btn.disabled=true;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),11000);
 try{
  const res=await fetch(apiBase+'/api/feedback',{method:'POST',referrerPolicy:'origin',cache:'no-store',credentials:'omit',signal:controller.signal,body:JSON.stringify(packet)});
  if(res.status===400){result.textContent=t('Đừng ghi mã riêng hoặc dữ liệu thanh toán.','Bitte private Codes und Zahlungsdaten entfernen.');return}
  if(!res.ok||!(await res.json()).saved)throw Error('offline');
  set(feedbackKey,'sent');
  if(btn.isConnected&&modal.open)feedbackDone()
 }catch{result.textContent=t('Chưa nhận được xác nhận. Thử lại nhé.','Keine Bestätigung erhalten. Bitte nochmals versuchen.')}
 finally{clearTimeout(timer);feedbackSending=false;btn.disabled=false}
}
const roomKey=mount+'lugano-duo-room',ticketKey=roomKey+'-ticket';
let roomSeq=0,roomFetching=false,ticket=get(ticketKey),invite='';
const ticketValid=v=>/^[A-HJ-NP-Z2-9]{10}$/.test(v);
const roomTitle=()=>t('Hai máy, một đội','Zwei Handys, ein Team');
const guestInfo=()=>'<p class="small">'+(owned?t('Cả hai đã có vé.','Euer gemeinsamer Pass ist aktiv.'):t('Chỉ người tạo phòng mua vé cho cả hai. Bạn không cần thanh toán.','Nur die Gastgeberin kauft den Pass für beide. Du musst nichts bezahlen.'))+'</p>';
const roomLabel=()=>roomOffline?t('Mất kết nối · Thử lại','Verbindung fehlt · Erneut verbinden'):paired()?t('Bạn là số ','Du bist Nr. ')+room.role+' · '+t('Đã kết nối','Verbunden'):roomPaused?t('Quay lại chơi chung','Zurück ins Team'):room?t('Mời bạn vào phòng','Freundin einladen'):t('Chơi trên 2 điện thoại','Auf zwei Handys spielen');
function mapButton(long=false){
 return act('atlas','<span class="pinPic">'+ico('pin')+'</span><span>'+t('Bản đồ','Karte')+(long?' · Lugano':'')+'</span>'+(long?'<b>›</b>':''),'mapOpen'+(long?' large':''))
}
function roomBanner(){
 return '<div class="gameNav"><button class="team'+(paired()?' connected':'')+'" data-do="room">'+ico('pair')+'<span>'+roomLabel()+'</span><b>›</b></button>'+mapButton()+'</div>'
}
function roomLink(){
 const u=new URL('https://www.salisepp.ch/lugano/');u.searchParams.set('lang',s.lang);u.hash='join='+ticket;return u.href
}
function saveSeat(){
 return '<details class="roomSave"><summary>'+t('Lưu mã riêng để đổi máy','Eigenen Platz für Handywechsel sichern')+'</summary><p>'+t('Chỉ dùng mã này để trở lại đúng vị trí của bạn. Không gửi cho người khác.','Mit diesem privaten Code kommst du zurück auf deinen Platz. Gib ihn nicht weiter.')+'</p>'+codePanel()+'</details>'
}
function restoreSeat(){
 show(t('Vào lại đội','Team wiederherstellen'),'<p>'+t('Nhập mã riêng gồm 48 ký tự đã lưu trên máy cũ.','Gib deinen privaten Code mit 48 Zeichen vom bisherigen Handy ein.')+'</p><input name="accessCode" autocomplete="off" spellcheck="false" aria-label="Code" maxlength="60"><p id="issue" role="status"></p>'+act('restoreNow',t('Vào lại đội','Platz wiederherstellen'))+act('room',t('Quay lại','Zurück'),'linkbutton'),'roomRestore')
}
function roomDialog(error=''){
 const joining=t('Nhập mã phòng','Raumcode eingeben');
 let html='';
 if(room?.paired){
  html='<p class="stamp">'+t('Bạn là số ','Du bist Nr. ')+room.role+' · 2 / 2</p><p>'+t('Hai đứa thay phiên nhau trả lời. Mỗi đứa có 9 lượt ở Lugano. Đúng câu nào, cả hai cùng mở một bí mật.','Ihr habt je neun Züge in Lugano. Mit jeder richtigen Antwort entdeckt ihr beide einen Geheimtipp.')+'</p>'+
    (guest()?guestInfo():'<p class="small">'+(owned?t('Vé của bạn đã mở 5 thành phố cho cả hai.','Dein Pass hat fünf Städte für beide geöffnet.'):t('Bạn tạo phòng. Chỉ bạn mới cần mua vé nếu cả hai muốn mở thêm 5 thành phố.','Du hast den Raum eröffnet. Wenn ihr die fünf weiteren Städte möchtet, kaufst du einmal für beide.'))+'</p>')+
    act('resumeRoom',t('Chơi cùng nhau','Zusammen spielen'))+saveSeat()+(!roomPaused?act('pauseRoom',t('Chơi riêng trên máy này','Auf diesem Handy alleine spielen'),'linkbutton'):'');
 }else if(room){
  const valid=ticketValid(ticket)&&room.expires*1000>Date.now();
  html='<p>'+t('Bạn là số 1. Bạn kia quét mã QR bằng camera hoặc nhập mã này trên máy của mình.','Du bist Nr. 1. Deine Freundin scannt den QR-Code mit ihrer Kamera oder gibt diesen Raumcode ein.')+'</p>'+
   (valid?'<div class="inviteCode">'+ticket.slice(0,5)+' '+ticket.slice(5)+'</div><div id="lnQR"></div><p class="small">'+t('Mã dùng một lần, có hiệu lực 30 phút. Chỉ gửi cho bạn cùng chơi.','Einmalcode, 30 Minuten gültig. Nur mit deiner Mitspielerin teilen.')+'</p>'+act('shareRoom',t('Gửi link cho bạn','Einladung teilen')):'<p>'+t('Cần mã mời mới.','Bitte einen neuen Code erstellen.')+'</p>')+
   act('renewRoom',t('Tạo mã mới','Neuen Code erstellen'),valid?'linkbutton':'next')+act('cancelRoom',t('Hủy lời mời','Einladung zurückziehen'),'linkbutton');
 }else{
  const form='<label class="roomInput" for="roomCode">'+joining+'</label><input id="roomCode" maxlength="14" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXXX XXXXX" value="'+(ticketValid(invite)?invite:'')+'">'+act('joinRoom',t('Vào phòng','Beitreten'),invite?'next':'replay');
  const create=act('createRoom',t('Tạo phòng','Raum erstellen'),invite?'replay':'next');
  html='<p class="hook">'+t('Một đứa tạo phòng, đứa kia vào bằng mã. Mỗi đứa 9 lượt. Đố hai đứa giải được mật mã cuối cùng!','Eine erstellt den Raum, die andere gibt den Code ein. Je neun Züge. Wer errät das Geheimwort zuerst?')+'</p>'+
    '<p class="small">'+t('Lugano và Luzern miễn phí. Thêm 5 thành phố chỉ CHF 4.90 cho cả hai. Ai đã có vé thì tạo phòng nhé.','Lugano und Luzern gratis. Fünf weitere Städte kosten einmal CHF 4.90 für beide. Wer schon einen Pass hat, erstellt den Raum.')+'</p>'+
    (invite?form+create:create+form)+'<div class="joinLinks">'+act('back',t('Chơi trên một máy','Auf einem Handy spielen'),'linkbutton')+(!owned&&!pending?act('recoverRoom',t('Vào lại đội','Team wiederherstellen'),'linkbutton'):'')+'</div>';
 }
 show(roomTitle(),html+'<p class="sync" id="roomIssue" role="status">'+error+'</p>'+mapButton(true),'room');
 if(room&&!room.paired&&qs('lnQR'))previewInvoice(roomLink(),true)
}
function resetRoom(){
 roomSeq++;roomFetching=false;clearTimeout(roomPoll);room=null;roomPaused=false;roomOffline=false;
 ticket='';set(roomKey,'');set(ticketKey,'')
}
function showNetwork(offline){
 if(roomOffline!==offline){
  roomOffline=offline;
  const label=play.querySelector('.team span');if(label)label.textContent=roomLabel();
 }
 const el=qs('roomIssue')||qs('moveIssue');
 if(el)el.textContent=offline?t('Đang kết nối lại…','Verbindung wird wiederhergestellt …'):''
}
function applyRoom(data,action,move){
 if(data.problem){
  if(data.problem==='quote'){
   const join=body.querySelector('[data-do="joinRoom"]');
   if(join&&modal.open&&body.dataset.page==='room'){
    join.dataset.noBtc='1';
    join.textContent=t('Chưa gửi BTC · Vào phòng','Keine BTC gesendet · Beitreten');
    qs('roomIssue').textContent=t('Đã gửi BTC? Hãy tạo phòng bằng máy này.','Schon BTC gesendet? Dann erstelle den Raum auf diesem Handy.');
   }
   return
  }
  const issue=data.problem==='buyer'?t('Bạn đã có vé. Hãy tạo phòng rồi mời bạn kia nhé.','Du hast schon einen Pass. Erstelle selbst den Raum und lade deine Freundin ein.'):data.problem==='member'?t('Máy này đã có phòng.','Dieses Handy gehört schon zu einem Raum.'):t('Mã sai, đã dùng hoặc hết hạn. Xin mã mới nhé.','Der Code ist falsch, abgelaufen oder bereits verwendet. Bitte um einen neuen Code.');
  roomDialog(issue);return
 }
 if(data.unchanged)return;
 if(!data.role){
  if(room||get(roomKey)){resetRoom();render()}
  if(action==='cancel')roomDialog();
  return
 }
 const was=room,oldCity=was?.state?.city,first=data.paired&&!was?.paired,justPaid=!owned&&data.paid;
 room=data;set(roomKey,'yes');if(guest()&&get(bitcoinKey))stopBitcoin();
 if(data.code||data.paired){ticket=data.code||'';set(ticketKey,ticket)}
 if(owned&&!data.paid){owned=false;cities.splice(1,5,...baseCities);if(modal.open&&body.dataset.page!=='room')modal.close()}
 if(justPaid)grant(data);
 if(!data.paired&&justPaid&&modal.open&&body.dataset.page==='waiting')passport(true);
 if(!data.paired){
  render();
  if(['create','renew'].includes(action)||modal.open&&body.dataset.page==='room')roomDialog();
  return
 }
 if(roomPaused)return;
 const page=modal.open?body.dataset.page:'',active=data.state.city;
 for(const id of data.state.discovered||[])stamp(id);
 s={...data.state,lang:s.lang,ids:idsAll(),v:2};
 for(const id of data.state.stamps){
  if(id.startsWith('lugano-')){const k=Number(id.slice(7));stamp('tip-'+k);stamp('lugano-'+Math.floor(k/3))}
  else stamp(id)
 }
 render();
 if(active){
  if(active.i&&!owned){if(!data.paid)setTimeout(()=>roomMove('home'),30);return}
  quiz={...active,miss:new Set(active.miss)};
  if(!['atlas','feedback','feedbackDone'].includes(page)&&(!['waiting','btc','lightning'].includes(page)||owned)){cityQuiz();body.insertAdjacentHTML('beforeend','<p id="moveIssue" role="status"></p>')}
 }else{
  quiz=null;
  if((page==='room'&&first)||['city','win'].includes(page)||move?.kind==='restart')modal.close();
  if(move?.kind==='home'&&move.passport)passport();
  else if(justPaid&&(page==='waiting'||page==='prepare'||page==='passport'||page==='btc'||page==='lightning'||guest()&&!!was&&!['feedback','feedbackDone','atlas'].includes(page)))passport(true);
  else if(page==='passport'&&(oldCity||first))passport(!!body.querySelector('.stamp[role=status]'));
  else if(!modal.open&&(first||move||was?.rev!==data.rev))window.scrollTo(0,0);
 }
}
function scheduleRoom(delay=2300){
 clearTimeout(roomPoll);
 if(!document.hidden&&!roomPaused&&(room||get(roomKey)))roomPoll=setTimeout(()=>syncRoom(),delay)
}
async function syncRoom(action='state',payload={}){
 const writing=action!=='state';
 if(roomBusy||(!writing&&roomFetching))return;
 if(writing&&((token&&get(passKey)&&get(passKey)!==token)||!ensureToken()))return roomDialog(t('Hãy bật tính năng lưu trữ của trình duyệt.','Bitte Browser-Speicher erlauben.'));
 if(!codeOk(token))return;
 if(writing)roomBusy=true;
 const seq=++roomSeq,device=token;
 roomFetching=true;clearTimeout(roomPoll);
 const packet={action,owned,rev:room?.rev,...payload};
 if(payload.move){const {kind,value}=payload.move;packet.move=value===undefined?{kind}:{kind,value}}
 try{
  const result=await requestPass('duo',device,packet);
  if(seq!==roomSeq||token!==device)return;
  showNetwork(false);applyRoom(result,action,payload.move);
 }catch{
  if(seq!==roomSeq)return;
  showNetwork(true);
  if(action==='create'||action==='join')set(roomKey,'yes');
  if(writing&&qs('roomIssue'))qs('roomIssue').textContent=t('Chưa kết nối được. Thử lại nhé.','Keine Verbindung. Versucht es nochmals.');
 }finally{
  if(seq===roomSeq||!room)roomFetching=false;
  if(writing)roomBusy=false;
  if(seq===roomSeq)scheduleRoom(roomOffline?4500:2300);
 }
}
function roomMove(kind,value,passport=false){return syncRoom('move',{move:{kind,value,passport}})}
async function shareRoom(btn){
 if(!ticketValid(ticket))return;
 try{
  if(navigator.share)return await navigator.share({title:'Swissduo',url:roomLink()});
  await navigator.clipboard.writeText(roomLink());btn.textContent=t('Đã sao chép link','Link kopiert');
 }catch(e){if(e.name!=='AbortError')qs('roomIssue').textContent=t('Gửi mã phòng hoặc quét QR nhé.','Gebt den Code ein oder scannt den QR-Code.')}
}
function pauseRoom(){
 roomPaused=true;clearTimeout(roomPoll);modal.close();
 let local;try{local=JSON.parse(get(key))}catch{}
 s=valid(local)&&local.v===2?{...local,lang:s.lang}:initial(s.lang);transition()
}
function resumeRoom(){
 roomPaused=false;modal.close();if(room)applyRoom(room,'resume');syncRoom()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const d=b.dataset.do;
 const take=fn=>{e.stopImmediatePropagation();fn()};
 if(d==='room')return take(()=>{roomDialog();if(codeOk(token)&&!roomPaused)syncRoom()});
 if(d==='secrets')return take(collection);
 if(d==='feedback')return take(feedback);
 if(d==='sendFeedback')return take(()=>submitFeedback(b));
 if(b.dataset.stars)return take(()=>{
   feedbackStars=Number(b.dataset.stars);
   body.querySelectorAll('[data-stars]').forEach(x=>{x.setAttribute('aria-pressed',String(Number(x.dataset.stars)===feedbackStars));x.classList.toggle('filled',Number(x.dataset.stars)<=feedbackStars)});
   qs('feedbackResult').textContent=b.getAttribute('aria-label')
 });
 if(d==='recoverRoom')return take(restoreSeat);
 if(d==='createRoom')return take(()=>{invite='';syncRoom('create')});
 if(d==='cancelRoom')return take(()=>syncRoom('cancel'));
 if(d==='renewRoom')return take(()=>syncRoom('renew'));
 if(d==='shareRoom')return take(()=>shareRoom(b));
 if(d==='pauseRoom')return take(pauseRoom);
 if(d==='resumeRoom')return take(resumeRoom);
 if(d==='joinRoom')return take(()=>{
  const code=qs('roomCode').value.toUpperCase().replace(/[-\s]/g,'');
  if(!ticketValid(code)){qs('roomIssue').textContent=t('Nhập đủ 10 ký tự của mã phòng nhé.','Bitte alle zehn Zeichen eingeben.');return}
  if(owned||pending||recentDeparture()||btcQuote?.seen||get(lightningFlag)){roomDialog(t('Bạn mua vé thì hãy tạo phòng nhé.','Bitte als Käuferin selbst den Raum erstellen.'));return}
  invite=code;syncRoom('join',{code,noBTC:b.dataset.noBtc==='1'})
 });
 if(d==='restore'&&room)return take(()=>roomDialog());
 if(guest()&&['prepare','offer','restore','access','pay','btcPay','lnPay'].includes(d))return take(()=>roomDialog());
 if(!paired())return;
 if(room.state.city&&['city','win'].includes(body.dataset.page)&&(b.id==='close'||d==='back'||d==='passport'))return take(()=>roomMove('home',undefined,d==='passport'));
 if(b.dataset.answer!==undefined)return take(()=>roomMove('answer',Number(b.dataset.answer)));
 if(b.dataset.cityanswer!==undefined)return take(()=>roomMove('cityAnswer',Number(b.dataset.cityanswer)));
 if(d==='citynext')return take(()=>roomMove('cityNext'));
 if(d==='next')return take(()=>roomMove('next'));
 if(d==='new'||d==='practice')return take(()=>roomMove('restart'));
},true);
function bootRoom(){
 modal.addEventListener?.('cancel',e=>{if(paired()&&room.state.city){e.preventDefault();if(['atlas','feedback','feedbackDone'].includes(body.dataset.page)&&quiz)cityQuiz();else roomMove('home')}});
 const fragment=arrival.hash.slice(1);
 if(fragment.startsWith('join=')){
  const value=fragment.slice(5).toUpperCase();
  if(ticketValid(value))invite=value;
  history.replaceState(null,'',arrival.pathname+arrival.search)
 }
 const open=arrival.searchParams.get('duo')==='1'||invite;
 if(open){
  arrival.searchParams.delete('duo');
  history.replaceState(null,'',arrival.pathname+arrival.search);
  if(!modal.open&&!returned)roomDialog()
 }
 if(get(roomKey)&&codeOk(token))syncRoom();
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)clearTimeout(roomPoll);else if(!roomPaused&&get(roomKey))syncRoom()
 });
 window.addEventListener('online',()=>{if(!roomPaused&&get(roomKey))syncRoom()});
 window.addEventListener('pageshow',e=>{if(e.persisted&&!roomPaused&&get(roomKey))syncRoom()});
}
render();
if(pending&&returned)waiting();
else if(pending)check();
else if(previousHost&&!returned&&!codeOk(token))toSalisepp(arrival.searchParams.get('pass')==='1');
else if(arrival.searchParams.get('pass')==='1'&&!returned){
 arrival.searchParams.delete('pass');
 history.replaceState(null,'',arrival.pathname+arrival.search+arrival.hash);
 prepare()
}
else if(codeOk(token))check();
function resumeCheckout(){
 if(owned||!codeOk(token))return;
 if(recentDeparture()||pending){showPurchase=true;checkCount=0}
 check()
}
window.addEventListener('pageshow',e=>{if(e.persisted)resumeCheckout()});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){clearTimeout(btcTimer);return}
 if(onBitcoin())return bitcoin();
 if(!pending&&!recentDeparture()&&get(bitcoinKey)==='yes')watchBitcoin();
 if(!document.hidden&&invoiceOpen())return refreshInvoice();
 if(!document.hidden&&(recentDeparture()||pending||get(lightningFlag)==='yes'))resumeCheckout()
});
window.addEventListener('online',resumeCheckout);
window.addEventListener('storage',e=>{
 if(e.key===waitKey&&e.newValue===''&&pending)resumeCheckout()
});

bootRoom();
if(!modal.open&&!returned&&arrival.searchParams.get('feedback')==='1')feedback();
