'use strict';
const LANGS=['it','zh-CN','en','de','fr'], labels=['IT','中文','EN','DE','FR'], locales=['it-IT','zh-CN','en-IE','de-DE','fr-FR'];
// IT/ZH/EN/DE/FR — all display text follows the current locale.
const STR={
 demo:['DEMO · SABBIERA','演示 · 测试模式','DEMO · SANDBOX','DEMO · TESTMODUS','DÉMO · TEST'],
 heroTitle:['Il tuo viaggio<br>nel gusto.','开启你的<br>日式美味之旅。','Your journey<br>through flavour.','Deine Reise<br>durch den Geschmack.','Ton voyage<br>au cœur des saveurs.'],
 heroIntro:['Componi il tuo momento giapponese. Tocca, scegli e assapora.','轻触屏幕，自选美味，享受日式用餐时光。','Create your Japanese moment. Tap, choose and savour.','Gestalte deinen japanischen Genussmoment. Wählen, kombinieren, geniessen.','Compose ton moment japonais. Touche, choisis et savoure.'],
 heroButton:['Scopri i ramen →','探索拉面 →','Discover ramen →','Ramen entdecken →','Découvrir les ramen →'],
 galleryButton:['Dentro Akito ▶','走进 Akito ▶','Inside Akito ▶','Ein Blick ins Akito ▶','Dans Akito ▶'],
 heroCaption:['Foto originale dal locale','餐厅现场实拍','Original restaurant photo','Originalfoto aus dem Restaurant','Photo originale du restaurant'],
 menuOverline:['IL MENU • PISA','菜单 • 比萨','THE MENU • PISA','SPEISEKARTE • PISA','LA CARTE • PISE'],
 menuHeading:['Scegli il tuo piatto','请选择你的美食','Choose your dish','Wähle dein Gericht','Choisis ton plat'],
 search:['Cerca nel menu','搜索菜单','Search the menu','Speisekarte suchen','Rechercher un plat'],
 cats:[['Antipasti','前菜','Starters','Vorspeisen','Entrées'],['Gyoza · 4 pz','饺子 · 4个','Gyoza · 4 pcs','Gyoza · 4 Stück','Gyoza · 4 pièces'],['Ramen','拉面','Ramen','Ramen','Ramen'],['Ramen piccanti','辣味拉面','Spicy ramen','Scharfe Ramen','Ramen épicés'],['Dolci','甜点','Desserts','Desserts','Desserts'],['Bevande','饮品','Drinks','Getränke','Boissons'],['Tutto','全部','All','Alle','Tout']],
 menuCount:['piatti','项','items','Gerichte','plats'],
 comboOver:['ABBINAMENTO CONSIGLIATO','推荐搭配','OUR SUGGESTED COMBINATION','EMPFOHLENE KOMBINATION','NOTRE COMBINAISON CONSEILLÉE'],
 comboTitle:['Il tuo momento Akito','你的 Akito 美味时光','Your Akito moment','Dein Akito-Moment','Ton moment Akito'],
 comboAdd:['Aggiungi tutto','全部加入','Add all','Alles hinzufügen','Tout ajouter'],
 cartOverline:['IL TUO TAVOLO','你的餐桌','YOUR TABLE','DEIN TISCH','TA TABLE'],
 cartHeading:['Il tuo ordine','你的订单','Your order','Deine Bestellung','Ta commande'],
 cartDesc:['Crea la tua selezione.','挑选心仪的菜品。','Create your selection.','Stelle deine Auswahl zusammen.','Compose ta sélection.'],
 tableLabel:['Tavolo di prova','测试桌号','Test table','Testtisch','Table de test'],
 pickTable:['Seleziona un tavolo di prova','选择测试桌号','Choose a test table','Testtisch wählen','Choisis une table de test'],
 table:['Tavolo','桌号','Table','Tisch','Table'],
 totalLabel:['Totale','合计','Total','Total','Total'],
 reviewBtn:['Rivedi ordine di prova →','检查测试订单 →','Review test order →','Testbestellung prüfen →','Vérifier la commande test →'],
 checkoutNote:['Demo SALISEPP. Nessun ordine reale viene inviato.','SALISEPP 演示。不会发送真实订单。','SALISEPP demo. No real order is sent.','SALISEPP-Demo. Es wird keine echte Bestellung übermittelt.','Démo SALISEPP. Aucune commande réelle n’est envoyée.'],
 empty:['Il tuo carrello è vuoto. Scegli un piatto dal menu.','购物车为空，请在菜单中选择菜品。','Your cart is empty. Choose a dish from the menu.','Dein Warenkorb ist leer. Wähle etwas aus der Karte.','Ton panier est vide. Choisis un plat dans le menu.'],
 add:['Aggiungi','加入','Add','Hinzufügen','Ajouter'],
 minus:['Riduci quantità','减少数量','Decrease quantity','Menge reduzieren','Diminuer la quantité'],
 plus:['Aumenta quantità','增加数量','Increase quantity','Menge erhöhen','Augmenter la quantité'],
 pairing:['Completa il tuo pasto','搭配你的餐点','Complete your meal','Runde dein Essen ab','Complète ton repas'],
 noResults:['Nessun piatto trovato. Prova un altro termine.','未找到菜品。请尝试其他关键词。','No dish found. Try a different search.','Kein Gericht gefunden. Suche mit einem anderen Begriff.','Aucun plat trouvé. Essaie un autre terme.'],
 noPrice:['Prezzo da confermare','价格待餐厅确认','Price to confirm','Preis nicht bestätigt','Prix à confirmer'],
 onlineLabel:['Menu online · prezzo da confermare','餐厅线上菜单 · 价格待确认','Online menu · price to confirm','Onlinekarte · Preis bestätigen','Menu en ligne · prix à confirmer'],
 originalPhoto:['Foto dal menu originale','原菜单照片','Original menu photo','Foto von der Originalkarte','Photo de la carte originale'],
 realPhoto:['Foto originale dal locale','现场实拍','Original restaurant photo','Originalfoto aus dem Lokal','Photo originale du restaurant'],
 allergyNotice:['Anteprima non ufficiale. I prezzi dei piatti provengono dalle foto leggibili del menu; le bevande sono dal menu online di Pisa e da confermare. Ingredienti principali (non esaustivi): verifica allergeni, contaminazione, prezzi e disponibilità con il personale. I numeri allergeni non sono stati interpretati. Le immagini sono originali; nessuna foto generata. Categorie non leggibili non riprodotte.',
'非官方演示。菜品价格摘自清晰可读的纸质菜单；饮品价格摘自比萨餐厅线上菜单，需确认。仅列出部分主要食材；过敏原、交叉接触、价格和供应情况请向员工确认。未推断过敏原编号。照片全部为原始拍摄，没有 AI 生成的菜品图。未录入模糊菜单内容。',
'Unofficial preview. Dish prices are from legible menu photos; drinks are from Pisa’s online menu and need confirmation. Main ingredients only (not exhaustive): ask staff to confirm allergens, cross-contact, prices and availability. Allergen codes have not been inferred. All photos are original, with no generated food images. Unreadable categories excluded.',
'Inoffizielle Vorschau. Gerichtspreise stammen aus lesbaren Kartenfotos; Getränke aus der Onlinekarte Pisa, Preise bitte bestätigen. Nur Hauptzutaten (nicht vollständig): Allergene, Kreuzkontakt, Preise und Verfügbarkeit beim Personal klären. Allergencodes wurden nicht interpretiert. Ausschliesslich Originalfotos, keine KI-Gerichte. Unlesbare Kategorien fehlen.',
'Aperçu non officiel. Les prix des plats viennent des photos lisibles du menu ; les boissons du menu en ligne de Pise sont à confirmer. Ingrédients principaux non exhaustifs : confirme auprès du personnel les allergènes, contaminations croisées, prix et disponibilités. Codes allergènes non interprétés. Photos originales, aucune image de plat générée. Catégories illisibles non reproduites.'],
 source:['Menu online originale','餐厅线上原版菜单','Original online menu','Original-Onlinekarte','Carte originale en ligne'],
 kitchenLink:['Cucina ↗','厨房 ↗','Kitchen ↗','Küche ↗','Cuisine ↗'],
 galleryTitle:['Dentro Akito','走进 Akito','Inside Akito','Ein Blick ins Akito','Dans Akito'],
 video1Text:['Un ramen al tavolo — video originale.','餐桌上的拉面 — 原创实拍。','A ramen at the table — original video.','Ramen am Tisch – Originalvideo.','Un ramen à table — vidéo originale.'],
 video2Text:['Uno sguardo al locale — video originale.','餐厅一角 — 原创实拍。','A glimpse of the restaurant — original video.','Ein Blick ins Lokal – Originalvideo.','Un regard sur le restaurant — vidéo originale.'],
 close:['Chiudi','关闭','Close','Schliessen','Fermer'],
 kitchenTitle:['Cucina dimostrativa','厨房演示','Demo kitchen','Demo-Küche','Cuisine de démonstration'],
 kitchenInfo:['Ordini di prova visibili nelle schede dello stesso browser e della stessa origine. Nessun collegamento alla cucina reale o sincronizzazione tra dispositivi.','同一浏览器、同源标签页之间显示测试订单。未接入实际厨房，不支持跨设备同步。','Test orders are shared among tabs of this browser on the same origin. No real kitchen connection or cross-device sync.','Testbestellungen sind in Tabs desselben Browsers und derselben Website sichtbar. Keine Verbindung zur echten Küche, keine geräteübergreifende Synchronisation.','Les commandes test sont visibles dans les onglets du même navigateur et de la même origine. Pas de connexion à la vraie cuisine ni de synchronisation entre appareils.'],
 backGuest:['← Menu','← 返回菜单','← Menu','← Speisekarte','← Menu'],
 testOrders:['Ordini di prova','测试订单数','Test orders','Testbestellungen','Commandes test'],
 testTotal:['Valore test','测试总金额','Test order value','Test-Bestellsumme','Valeur des tests'],
 testAOV:['Valore medio test','测试平均客单价','Test average order','Ø Test-Bestellwert','Panier moyen test'],
 completed:['Pronti','已完成','Ready','Bereit','Prêts'],
 kitchenEmpty:['Nessun ordine di prova. Confermane uno nella demo.','暂无测试订单。请在演示菜单中确认一笔。','No test orders. Confirm one in the demo.','Keine Testbestellungen. Bestätige eine in der Demo.','Aucune commande test. Confirme-en une dans la démo.'],
 status:['Ricevuto','已接收','Received','Eingegangen','Reçue'],
 ready:['Pronto','已就绪','Ready','Bereit','Prête'],
 makeReady:['Segna come pronto','标记为完成','Mark as ready','Als bereit markieren','Marquer prête'],
 reset:['Cancella solo ordini di prova','仅清空测试订单','Clear test orders only','Nur Testbestellungen löschen','Effacer les tests uniquement'],
 resetConfirm:['Cancellare gli ordini di prova di questo browser?','清除此浏览器内的测试订单？','Clear this browser’s test orders?','Testbestellungen dieses Browsers löschen?','Effacer les commandes test de ce navigateur ?'],
 reviewTitle:['Controlla il tuo ordine','请核对测试订单','Review your order','Prüfe deine Bestellung','Vérifie ta commande'],
 reviewNote:['Ordine di prova. Non verrà inviato al ristorante.','测试订单。不会发送至餐厅。','Test order. It will not be sent to the restaurant.','Testbestellung. Sie wird nicht an das Restaurant gesendet.','Commande test. Elle ne sera pas envoyée au restaurant.'],
 confirm:['Conferma test','确认测试','Confirm test','Test bestätigen','Confirmer le test'],
 continue:['Aggiungi altro','继续点餐','Keep ordering','Weiter auswählen','Continuer'],
 receiptTitle:['Test registrato!','测试订单已保存！','Test order saved!','Testbestellung gespeichert!','Test enregistré !'],
 receiptNote:['Nessun cibo ordinato, nessun pagamento. Esegui la prova nella vista cucina.','没有下真实订单，没有付款。可打开厨房演示查看测试订单。','No food ordered, no payment. View the test in the demo kitchen.','Kein Essen bestellt, keine Zahlung. Schau in der Demo-Küche nach.','Aucun plat commandé, aucun paiement. Consulte la cuisine de démonstration.'],
 newOrder:['Nuovo test','新建测试','New test','Neuer Test','Nouveau test'],
 openKitchen:['Apri cucina demo ↗','查看厨房演示 ↗','Open demo kitchen ↗','Demo-Küche öffnen ↗','Ouvrir cuisine démo ↗'],
 footerText:['AKITO RAMEN · Anteprima personalizzata da SALISEPP · Demo non ufficiale','AKITO RAMEN · SALISEPP 定制演示 · 非官方预览','AKITO RAMEN · Personalised preview by SALISEPP · Unofficial demo','AKITO RAMEN · Personalisierte SALISEPP-Vorschau · Inoffizielle Demo','AKITO RAMEN · Aperçu personnalisé par SALISEPP · Démo non officielle'],
 presentationLink:['Presentazione per il ristorante ↗','餐厅专属介绍 ↗','Presentation for restaurant ↗','Verkaufspräsentation ↗','Présentation pour le restaurant ↗'],
 storageError:['Memoria locale non disponibile. Impossibile salvare il test.','本地存储不可用，无法保存测试订单。','Local storage unavailable. Cannot save test order.','Lokaler Speicher nicht verfügbar. Testbestellung kann nicht gespeichert werden.','Stockage local indisponible. Impossible d’enregistrer le test.'],
 item:['piatto','项','item','Artikel','article'],
 items:['piatti','项','items','Artikel','articles']
};
Object.assign(STR,{"demo":["ANTEPRIMA","预览","PREVIEW","VORSCHAU","APERÇU"],"tableLabel":["Tavolo","桌号","Table","Tisch","Table"],"pickTable":["Seleziona un tavolo","选择桌号","Choose a table","Tisch wählen","Choisis une table"],"reviewBtn":["Rivedi ordine →","核对订单 →","Review order →","Bestellung prüfen →","Vérifier la commande →"],"checkoutNote":["Anteprima SALISEPP · Gli ordini di esempio restano qui: nessun invio al ristorante e nessun pagamento.","SALISEPP 预览 · 示例订单仅存于此处，不向餐厅发送，也不付款。","SALISEPP preview · Example orders stay here: no restaurant transmission or payment.","SALISEPP-Vorschau · Beispielbestellungen bleiben hier: kein Versand ans Restaurant, keine Zahlung.","Aperçu SALISEPP · Les exemples restent ici : aucun envoi au restaurant ni paiement."],"kitchenTitle":["Gestione ordini · anteprima","订单管理 · 预览","Order management · preview","Bestellverwaltung · Vorschau","Gestion des commandes · aperçu"],"kitchenInfo":["In futuro, con l’approvazione del ristorante e una connessione dedicata, le ordinazioni potranno arrivare direttamente sul tablet della cucina o sul telefono del personale. Questa anteprima condivide gli esempi solo tra schede dello stesso browser: nessun collegamento alla cucina reale.","餐厅批准并完成系统连接后，订单可直接送到厨房平板或员工手机。本预览仅在同一浏览器的标签页间共享示例，未连接实际厨房。","After the restaurant approves and a live connection is set up, orders can arrive directly on a kitchen tablet or staff phone. This preview shares examples only among tabs in the same browser; no live kitchen connection.","Nach Freigabe und Einrichtung einer Live-Verbindung können Bestellungen direkt auf einem Küchen-Tablet oder Mitarbeiter-Handy eingehen. Diese Vorschau teilt Beispiele nur zwischen Tabs desselben Browsers; keine echte Küchenanbindung.","Après accord du restaurant et mise en place d’une connexion, les commandes pourront arriver sur la tablette de cuisine ou le téléphone du personnel. Cet aperçu partage les exemples uniquement entre onglets du même navigateur ; aucune connexion réelle."],"testOrders":["Ordini di esempio","示例订单","Example orders","Beispielbestellungen","Commandes exemples"],"testTotal":["Valore complessivo","总金额","Example order value","Beispiel-Bestellsumme","Valeur des exemples"],"testAOV":["Valore medio ordine","平均客单价","Average example order","Ø Beispiel-Bestellwert","Panier moyen des exemples"],"kitchenEmpty":["Nessun ordine ancora. Crea un esempio dal menu.","暂无订单。请从菜单创建示例订单。","No orders yet. Create an example from the menu.","Noch keine Bestellungen. Erstelle ein Beispiel über die Karte.","Aucune commande. Crée un exemple depuis le menu."],"reset":["Cancella gli esempi","清除示例订单","Clear examples","Beispiele löschen","Effacer les exemples"],"resetConfirm":["Cancellare gli ordini di esempio di questo browser?","清除此浏览器内的示例订单？","Clear this browser’s example orders?","Beispielbestellungen in diesem Browser löschen?","Effacer les commandes exemples de ce navigateur ?"],"reviewTitle":["Controlla il tuo ordine","请核对订单","Review your order","Prüfe deine Bestellung","Vérifie ta commande"],"reviewNote":["Ordine di esempio · Non verrà inviato al ristorante.","示例订单 · 不会发送至餐厅。","Example order · It will not be sent to the restaurant.","Beispielbestellung · Sie wird nicht an das Restaurant gesendet.","Commande exemple · Elle ne sera pas envoyée au restaurant."],"confirm":["Conferma esempio","确认示例","Confirm example","Beispiel bestätigen","Confirmer l’exemple"],"receiptTitle":["Ordine registrato","订单已保存","Order saved","Bestellung gespeichert","Commande enregistrée"],"receiptNote":["Il tuo esempio è salvato nella vista ordini. Non hai ordinato cibo e non è stato effettuato alcun pagamento.","示例已保存至订单视图。没有下真实订单，也没有付款。","Your example is saved in order management. No food has been ordered and no payment has been made.","Dein Beispiel wurde in der Bestellverwaltung gespeichert. Kein Essen bestellt und keine Zahlung ausgelöst.","Ton exemple est enregistré dans la gestion des commandes. Aucun plat commandé et aucun paiement effectué."],"newOrder":["Nuovo ordine","新建订单","New order","Neue Bestellung","Nouvelle commande"],"openKitchen":["Apri gestione ordini ↗","打开订单管理 ↗","Open order management ↗","Bestellverwaltung öffnen ↗","Ouvrir gestion des commandes ↗"],"kitchenLink":["Gestione ordini ↗","订单管理 ↗","Order management ↗","Bestellverwaltung ↗","Gestion des commandes ↗"],"footerText":["AKITO RAMEN · Anteprima personalizzata da SALISEPP · Non ufficiale","AKITO RAMEN · SALISEPP 定制预览 · 非官方","AKITO RAMEN · Personalised preview by SALISEPP · Unofficial","AKITO RAMEN · Personalisierte SALISEPP-Vorschau · Inoffiziell","AKITO RAMEN · Aperçu personnalisé par SALISEPP · Non officiel"],"storageError":["Memoria locale non disponibile. Impossibile salvare l’esempio.","本地存储不可用，无法保存示例订单。","Local storage unavailable. Cannot save example order.","Lokaler Speicher nicht verfügbar. Beispielbestellung kann nicht gespeichert werden.","Stockage local indisponible. Impossible d’enregistrer l’exemple."],"allergyNotice":["Anteprima non ufficiale. I prezzi dei piatti vengono dalle foto leggibili del menu; le bevande e Tan Tan Yasai provengono dal menu online di Pisa e sono da confermare. Ingredienti principali (non esaustivi): verifica allergeni, contaminazione, prezzi e disponibilità con il personale. I numeri allergeni non sono stati interpretati. Le immagini sono originali; nessuna foto generata. Categorie non leggibili non riprodotte.","非官方预览。菜品价格摘自清晰可读的纸质菜单；饮品与蔬菜担担拉面价格摘自比萨餐厅线上菜单，需确认。仅列出部分主要食材；过敏原、交叉接触、价格和供应情况请向员工确认。未推断过敏原编号。照片全部为原始拍摄，没有 AI 生成的菜品图。未录入模糊菜单内容。","Unofficial preview. Dish prices are from legible menu photos; drinks and Tan Tan Yasai are from Pisa’s online menu and need confirmation. Main ingredients only (not exhaustive): ask staff to confirm allergens, cross-contact, prices and availability. Allergen codes have not been inferred. All photos are original, with no generated food images. Unreadable categories excluded.","Inoffizielle Vorschau. Gerichtspreise stammen aus lesbaren Kartenfotos; Getränke und Tan Tan Yasai aus der Onlinekarte Pisa, Preise bitte bestätigen. Nur Hauptzutaten (nicht vollständig): Allergene, Kreuzkontakt, Preise und Verfügbarkeit beim Personal klären. Allergencodes wurden nicht interpretiert. Ausschliesslich Originalfotos, keine KI-Gerichte. Unlesbare Kategorien fehlen.","Aperçu non officiel. Les prix des plats viennent des photos lisibles du menu ; les boissons et Tan Tan Yasai du menu en ligne de Pise sont à confirmer. Ingrédients principaux non exhaustifs : confirme auprès du personnel les allergènes, contaminations croisées, prix et disponibilités. Codes allergènes non interprétés. Photos originales sans génération. Catégories illisibles non reproduites."]});
let lang=0,cat=2,cart={},table='',lastReceipt=null;
const URLS=Object.fromEntries(DATA.map(d=>[d.id,d]));
const $=id=>document.getElementById(id);
const tr=k=>STR[k][lang];
const name=d=>d.names[lang];
const esc=v=>String(v).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const money=c=>new Intl.NumberFormat(locales[lang],{style:'currency',currency:'EUR'}).format(c/100);
const cartItems=()=>Object.entries(cart).filter(([id,q])=>URLS[id]?.price!=null&&Number.isInteger(q)&&q>0);
const total=()=>cartItems().reduce((s,[id,q])=>s+URLS[id].price*q,0);
const qty=()=>cartItems().reduce((s,[,q])=>s+q,0);
const storageKey='salisepp-akita-test-orders-v1';
const kitchenMode=new URLSearchParams(location.search).get('view')==='kitchen';
let channel;
try{channel=new BroadcastChannel('salisepp-akita-demo-v1');channel.onmessage=()=>{if(kitchenMode)renderKitchen();};}catch{}
function readOrders(){try{const arr=JSON.parse(localStorage.getItem(storageKey)||'[]');return Array.isArray(arr)?arr.filter(o=>o.test===true&&typeof o.id==='string'&&Array.isArray(o.lines)&&Number.isSafeInteger(o.total)&&o.total>=0&&typeof o.table==='string'):[];}catch{return []}}
function saveOrders(arr){try{localStorage.setItem(storageKey,JSON.stringify(arr));channel?.postMessage({updated:true});return true;}catch{return false}}
window.addEventListener('storage',e=>{if(e.key===storageKey&&kitchenMode)renderKitchen();});
function setLanguage(l){lang=Math.min(4,Math.max(0,+l||0));document.documentElement.lang=LANGS[lang];render();try{localStorage.setItem('salisepp-akita-lang',String(lang));}catch{}}
function renderLanguages(){
 $('languages').innerHTML=labels.map((v,i)=>'<button data-lang="'+i+'" class="'+(lang===i?'active':'')+'" aria-pressed="'+(lang===i)+'">'+v+'</button>').join('');
 $('demoBadge').textContent='● '+tr('demo');$('kitchen-link').textContent=tr('kitchenLink');$('kitchen-link').href='?view=kitchen&lang='+LANGS[lang];
 for(const id of ['heroIntro','heroButton','galleryButton','heroCaption','menuOverline','menuHeading','cartOverline','cartHeading','cartDesc','tableLabel','totalLabel','reviewBtn','checkoutNote','galleryTitle','video1Text','video2Text','kitchenTitle','kitchenInfo','backGuest','footerText','presentationLink'])$(id).textContent=tr(id);
 $('heroTitle').innerHTML=tr('heroTitle');$('search').placeholder=tr('search');$('search').setAttribute('aria-label',tr('search'));$('table').setAttribute('aria-label',tr('tableLabel'));document.querySelector('[data-close=galleryDialog]').setAttribute('aria-label',tr('close'));
 $('table').innerHTML='<option value="">'+tr('pickTable')+'</option>'+Array.from({length:30},(_,i)=>'<option value="'+(i+1)+'">'+tr('table')+' '+(i+1)+'</option>').join('');
 $('table').value=table;
}
const glyph=['M7 25h34c-2 12-8 17-17 17S9 37 7 25zm3-4c0-6 7-11 13-9 5-6 15-2 16 6','M7 28c6-17 16-17 17 0 1-17 12-17 17 0-5 8-29 8-34 0zm13-15v5m8-5v5','M7 25h34c0 11-7 18-17 18S7 36 7 25zm23-18L17 24m21-17L25 24','M7 25h34c0 11-7 18-17 18S7 36 7 25zm14-21c7 5-1 9 2 15m7-16c7 5-1 9 1 16','M8 28h32l-7 14H15zm6-4c2-7 7-10 10-10 6 0 9 5 10 10','M15 8h20l-4 34H19zm11 8 8-12'] ;
function renderMenu(){
 $('categories').innerHTML=STR.cats.map((c,i)=>'<button data-cat="'+i+'" class="'+(cat===i?'active':'')+'" aria-pressed="'+(cat===i)+'">'+c[lang]+'</button>').join('');
 const q=$('search').value.toLocaleLowerCase().trim();
 const list=DATA.filter(d=>(q||cat===6||d.cat===cat)&&(!q||[d.id,...d.names,...d.ingredients].join(' ').toLocaleLowerCase().includes(q)));
 $('results').textContent=list.length+' '+tr('menuCount');
 $('dishes').innerHTML=list.length?list.map(d=>{
 const img=d.photo?'<img class="photo" src="'+esc(d.photo)+'" loading="lazy" alt="'+esc(name(d))+'">':'<div class="dishvisual" aria-hidden="true"><span>AKITO • '+esc(d.id)+'</span><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyph[d.cat]+'"/></svg></div>';
 const disabled=d.price===null;
 return '<article class="dish '+(d.photo?'withphoto':'')+'" data-dish="'+d.id+'">'+img+'<div class="dishbody"><div class="dish-id">'+d.id+'</div><h3>'+esc(name(d))+'</h3>'+(d.ingredients[lang]?'<p>'+esc(d.ingredients[lang])+'</p>':'<p></p>')+'<div class="dishbase"><span class="dishprice '+(disabled?'unknown':'')+'">'+(disabled?tr('noPrice'):money(d.price))+'</span>'+(disabled?'':'<button class="add" data-add="'+d.id+'" aria-label="'+esc(tr('add')+' '+name(d))+'">+</button>')+'</div>'+(d.online?'<div class="online-label">'+tr('onlineLabel')+'</div>':d.photo?'<div class="photo-label">'+tr(d.id==='D3'?'realPhoto':'originalPhoto')+'</div>':'')+'</div></article>'
 }).join(''):'<p class="empty-note">'+tr('noResults')+'</p>';
 // Suggested combination is the literal sum, not a fictional discount or menu item.
 const combo=chooseCombo();$('comboBox').innerHTML='<div class="combo-text"><small>'+tr('comboOver')+'</small><h3>'+tr('comboTitle')+'</h3><p>'+combo.map(id=>esc(name(URLS[id]))).join(' · ')+'</p></div><button class="gold" data-combo>'+tr('comboAdd')+' · '+money(combo.reduce((s,id)=>s+URLS[id].price,0))+'</button>';
 $('allergyNotice').innerHTML=esc(tr('allergyNotice'))+' <a class="toplink" target="_blank" rel="noopener noreferrer" href="https://akitoramen.it/menu-pisa.pdf">'+tr('source')+' ↗</a>';
}
function chooseCombo(){if(cat===3)return ['R10','G3','B1'];if(cat===4)return ['D3','B7'];if(cat===5)return ['B4','G1'];if(cat===1||cat===0)return ['G1','R1','B1'];return ['R1','G1','D3'];}
function add(id){if(URLS[id]?.price==null)return;cart[id]=Math.min(99,(cart[id]||0)+1);renderCart()}
function recommendIds(){let ids=cartItems().map(x=>x[0]);if(!ids.length)return [];let hasMain=ids.some(id=>[2,3].includes(URLS[id].cat)),result=[];
 if(hasMain&&!ids.some(id=>[0,1].includes(URLS[id].cat)))result.push(ids.includes('R7')||ids.includes('R6')?'G3':'G1');
 if(!ids.some(id=>URLS[id].cat===5))result.push('B1');
 if(!ids.some(id=>URLS[id].cat===4))result.push('D3');
 return result.slice(0,3);}
function recommendationMarkup(){const ids=recommendIds();return ids.length?'<h3>'+tr('pairing')+'</h3>'+ids.map(id=>'<div class="recommend-card"><span>'+esc(name(URLS[id]))+(URLS[id].online?'<small class="online-label"><br>'+tr('onlineLabel')+'</small>':'')+'</span><button data-add="'+id+'">+ '+money(URLS[id].price)+'</button></div>').join(''):''}
function renderCart(){
 const entries=cartItems();
 $('cartRows').innerHTML=entries.length?entries.map(([id,n])=>'<div class="cart-row"><div><div class="cart-row-name">'+esc(name(URLS[id]))+'</div><div class="cart-row-price">'+money(n*URLS[id].price)+'</div></div><div class="stepper"><button data-sub="'+id+'" aria-label="'+esc(tr('minus')+' '+name(URLS[id]))+'">−</button><span>'+n+'</span><button data-add="'+id+'" aria-label="'+esc(tr('plus')+' '+name(URLS[id]))+'">+</button></div></div>').join(''):'<p class="empty">'+tr('empty')+'</p>';
 $('recommend').innerHTML=recommendationMarkup();$('total').textContent=money(total());$('reviewBtn').disabled=!entries.length||!table;
 $('mobileCart').hidden=!entries.length;$('mobileCart').textContent=tr('cartHeading')+' • '+qty()+' '+tr(qty()===1?'item':'items')+' • '+money(total());
}
function linesMarkup(lines){return '<div class="modal-lines">'+lines.map(l=>'<p><span>'+esc(l.qty)+' × '+esc(name(URLS[l.id]||{names:Array(5).fill(l.id)}))+'</span><span>'+money(l.price*l.qty)+'</span></p>').join('')+'</div>';}
function showReview(){
 if(!qty()||!table)return;
 $('reviewContent').innerHTML='<div class="modal-head"><h2>'+tr('reviewTitle')+'</h2><button class="close" data-close="reviewDialog" aria-label="'+tr('close')+'">×</button></div><p>'+tr('reviewNote')+' · '+tr('table')+' '+esc(table)+'</p>'+linesMarkup(cartItems().map(([id,q])=>({id,qty:q,price:URLS[id].price})))+'<section class="recommend">'+recommendationMarkup()+'</section><div class="cart-total"><span>'+tr('totalLabel')+'</span><strong>'+money(total())+'</strong></div><div id="reviewError" class="error"></div><div class="modal-actions"><button class="outline" data-close="reviewDialog">'+tr('continue')+'</button><button class="gold" id="confirmTest">'+tr('confirm')+'</button></div>';
 if(!$('reviewDialog').open)$('reviewDialog').showModal();
}
function confirmTest(){
 if(!qty()||!table)return;
 const records=readOrders();
 const order={id:'TEST-'+Date.now().toString(36).toUpperCase()+Math.random().toString(36).slice(2,5).toUpperCase(),test:true,table,lines:cartItems().map(([id,q])=>({id,qty:q,price:URLS[id].price})),total:total(),at:new Date().toISOString(),status:'received'};
 if(!saveOrders([order,...records].slice(0,200))){$('reviewError').textContent=tr('storageError');return}
 lastReceipt=order;cart={};$('reviewDialog').close();renderCart();showReceipt(order);
}
function showReceipt(o){
 $('receiptContent').innerHTML='<div class="receipt"><div class="seal">✓</div><p class="overline">'+tr('demo')+' · '+esc(o.id)+'</p><h2>'+tr('receiptTitle')+'</h2><p>'+tr('receiptNote')+'<br>'+tr('table')+' '+esc(o.table)+'</p></div>'+linesMarkup(o.lines)+'<div class="cart-total"><span>'+tr('totalLabel')+'</span><strong>'+money(o.total)+'</strong></div><div class="modal-actions"><button class="outline" data-close="receiptDialog">'+tr('newOrder')+'</button><a class="gold" href="?view=kitchen&lang='+LANGS[lang]+'" target="_blank" rel="noopener">'+tr('openKitchen')+'</a></div>';
 if(!$('receiptDialog').open)$('receiptDialog').showModal();
}
function renderKitchen(){
 const orders=readOrders();
 const revenue=orders.reduce((s,o)=>s+o.total,0),ready=orders.filter(o=>o.status==='ready').length,aov=orders.length?Math.round(revenue/orders.length):0;
 $('metrics').innerHTML=[['testOrders',orders.length],['testTotal',money(revenue)],['testAOV',money(aov)],['completed',ready]].map(([k,v])=>'<div class="metric"><span>'+tr(k)+'</span><strong>'+v+'</strong></div>').join('');
 $('orders').innerHTML=orders.length?orders.map(o=>'<article class="order"><div class="order-badge">'+tr('demo')+' • '+esc(o.id)+'</div><h3>'+tr('table')+' '+esc(o.table)+'</h3><p class="tiny">'+esc(new Date(o.at).toLocaleString(locales[lang]))+' · '+tr(o.status==='ready'?'ready':'status')+'</p><section class="order-lines">'+o.lines.filter(l=>URLS[l.id]&&Number.isInteger(l.qty)).map(l=>'<p><strong>'+esc(l.qty)+' × '+esc(name(URLS[l.id]))+'</strong><span>'+esc(l.id)+'</span></p>').join('')+'</section><div class="cart-total"><span>'+tr('totalLabel')+'</span><strong>'+money(o.total)+'</strong></div><div class="order-actions">'+(o.status==='ready'?'':'<button class="gold" data-ready="'+esc(o.id)+'">'+tr('makeReady')+'</button>')+'</div></article>').join('')+'<button id="clearTests" class="outline">'+tr('reset')+'</button>':'<p class="empty-note">'+tr('kitchenEmpty')+'</p>';
}
function render(){renderLanguages();if(kitchenMode){$('guest').hidden=true;$('kitchen').hidden=false;renderKitchen();}else{renderMenu();renderCart();}}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.lang!==undefined){setLanguage(b.dataset.lang);return;}
 if(b.dataset.cat!==undefined){cat=Number(b.dataset.cat);$('search').value='';renderMenu();if(b.id==='heroButton')$('menuHeading').scrollIntoView({behavior:'smooth'});return;}
 if(b.dataset.add){add(b.dataset.add);if($('reviewDialog').open)showReview();return;}
 if(b.dataset.sub){const id=b.dataset.sub;cart[id]=Math.max(0,(cart[id]||0)-1);renderCart();return;}
 if(b.hasAttribute('data-combo')){chooseCombo().forEach(add);return;}
 if(b.dataset.close){$(b.dataset.close).close();return;}
 if(b.id==='galleryButton'){$('galleryDialog').showModal();return;}
 if(b.id==='reviewBtn'){showReview();return;}
 if(b.id==='confirmTest'){confirmTest();return;}
 if(b.id==='mobileCart'){$('cartPanel').scrollIntoView({behavior:'smooth'});return;}
 if(b.dataset.ready){const orders=readOrders().map(o=>o.id===b.dataset.ready?{...o,status:'ready'}:o);if(saveOrders(orders))renderKitchen();return;}
 if(b.id==='clearTests'){if(window.confirm(tr('resetConfirm'))&&saveOrders([]))renderKitchen();return;}
});
$('galleryDialog').addEventListener('close',()=>document.querySelectorAll('#galleryDialog video').forEach(v=>v.pause()));
$('search').addEventListener('input',renderMenu);
$('table').addEventListener('change',()=>{table=$('table').value;renderCart()});
const qLang=new URLSearchParams(location.search).get('lang');
if(kitchenMode&&qLang&&LANGS.includes(qLang))lang=LANGS.indexOf(qLang);
render();
