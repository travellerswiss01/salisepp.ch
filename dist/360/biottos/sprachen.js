'use strict';
const TOUR_LANGUAGES=Object.freeze({de:'Deutsch',en:'English',fr:'Français',it:'Italiano',es:'Español',ar:'العربية',pt:'Português',tr:'Türkçe'});
const TOUR_KEYS='path vinegar gifts toward show hide cart prev next shop close price date group1 group2 group3 full openprice groups posterShop posterGift viewVinegar viewGifts pickup qty add limit basket empty remove checkout subtotal loading error tap from stations farm bottle singular plural lang'.split(' ');
const TOUR_TEXT={
de:'Zum Wägeli|Bruchsch Essig?|Geschenke vom Hof|Zum Öpfelbalsamico|Geschenkplakat zeigen|Geschenkplakat ausblenden|Warenkorb|Vorherige Station|Weiter|Zum Shop|Schliessen|Preisliste|Shoppreise · Stand 3. Dezember 2026|Essig & Balsamico|Aus dem Lädeli|Geschenke|Zum ganzen Sortiment|Preisliste auf dem Tisch öffnen|Warengruppen|Zu üsem Shop|Geschenkkörbe entdecken|Apfelessig ansehen|Geschenkkörbe entdecken|Abholung in Guntershausen.|Menge|In den Warenkorb|Das Maximum dieser Vorschau ist erreicht.|Dein Warenkorb|Dein Warenkorb ist leer.|Entfernen|Zur sicheren Kasse|Zwischensumme|Ansicht wird geladen …|Ansicht nicht geladen. Bitte lade die Seite neu.|Antippen|ab|Begehbare Stationen|DIREKT VOM HOF|Öpfelbalsamico · 500 ml|Flasche|Flaschen|Sprache',
en:'To the cart|Need some vinegar?|Gifts from the farm|To the apple balsamic|Show gift poster|Hide gift poster|Basket|Previous stop|Next|Shop|Close|Price list|Shop prices · 3 December 2026|Vinegar & balsamic|From the shop|Gifts|View all products|Open the price list on the table|Product categories|Visit our shop|Explore gift baskets|View apple vinegar|Explore gift baskets|Pickup in Guntershausen.|Quantity|Add to basket|You have reached the limit for this preview.|Your basket|Your basket is empty.|Remove|Secure checkout|Subtotal|Loading the view …|This view could not load. Please reload the page.|Tap to open|from|Tour stops|STRAIGHT FROM THE FARM|Öpfelbalsamico · 500 ml|bottle|bottles|Language',
fr:'Vers le chariot|Envie de vinaigre ?|Cadeaux de la ferme|Vers le balsamique de pomme|Afficher l’affiche cadeaux|Masquer l’affiche cadeaux|Panier|Étape précédente|Suivant|Boutique|Fermer|Tarifs|Prix de la boutique · 3 décembre 2026|Vinaigre et balsamique|De la boutique|Cadeaux|Voir tout l’assortiment|Ouvrir les tarifs sur la table|Catégories de produits|Notre boutique|Découvrir les paniers cadeaux|Voir le vinaigre de pomme|Découvrir les paniers cadeaux|Retrait à Guntershausen.|Quantité|Ajouter au panier|Vous avez atteint la limite de cet aperçu.|Votre panier|Votre panier est vide.|Supprimer|Paiement sécurisé|Sous-total|Chargement de la vue…|Impossible de charger la vue. Rechargez la page.|Toucher pour ouvrir|dès|Étapes de la visite|DIRECT DE LA FERME|Öpfelbalsamico · 500 ml|bouteille|bouteilles|Langue',
it:'Verso il carretto|Ti serve dell’aceto?|Regali della fattoria|Verso il balsamico di mela|Mostra il poster dei regali|Nascondi il poster dei regali|Carrello|Tappa precedente|Avanti|Negozio|Chiudi|Listino prezzi|Prezzi del negozio · 3 dicembre 2026|Aceto e balsamico|Dal negozio|Regali|Vedi tutti i prodotti|Apri il listino sul tavolo|Categorie di prodotti|Il nostro negozio|Scopri i cesti regalo|Vedi l’aceto di mela|Scopri i cesti regalo|Ritiro a Guntershausen.|Quantità|Aggiungi al carrello|Hai raggiunto il limite di questa anteprima.|Il tuo carrello|Il carrello è vuoto.|Rimuovi|Pagamento sicuro|Subtotale|Caricamento della vista…|Impossibile caricare la vista. Ricarica la pagina.|Tocca per aprire|da|Tappe della visita|DIRETTAMENTE DALLA FATTORIA|Öpfelbalsamico · 500 ml|bottiglia|bottiglie|Lingua',
es:'Al carrito del patio|¿Quieres vinagre?|Regalos de la granja|Al balsámico de manzana|Mostrar cartel de regalos|Ocultar cartel de regalos|Cesta|Parada anterior|Siguiente|Tienda|Cerrar|Lista de precios|Precios de la tienda · 3 de diciembre de 2026|Vinagre y balsámico|De la tienda|Regalos|Ver todo el catálogo|Abrir la lista de precios de la mesa|Categorías de productos|Nuestra tienda|Descubre las cestas de regalo|Ver vinagre de manzana|Descubre las cestas de regalo|Recogida en Guntershausen.|Cantidad|Añadir a la cesta|Has alcanzado el límite de esta vista previa.|Tu cesta|Tu cesta está vacía.|Eliminar|Pago seguro|Subtotal|Cargando la vista…|No se pudo cargar la vista. Recarga la página.|Toca para abrir|desde|Paradas del recorrido|DIRECTO DE LA GRANJA|Öpfelbalsamico · 500 ml|botella|botellas|Idioma',
ar:'إلى عربة العرض|هل تريد الخل؟|هدايا من المزرعة|إلى بلسميك التفاح|إظهار ملصق الهدايا|إخفاء ملصق الهدايا|السلة|المحطة السابقة|التالي|المتجر|إغلاق|قائمة الأسعار|أسعار المتجر · ٣ ديسمبر ٢٠٢٦|الخل والبلسميك|من المتجر|الهدايا|عرض جميع المنتجات|افتح قائمة الأسعار على الطاولة|فئات المنتجات|متجرنا|اكتشف سلال الهدايا|عرض خل التفاح|اكتشف سلال الهدايا|الاستلام في Guntershausen.|الكمية|أضف إلى السلة|بلغت الحد الأقصى لهذه المعاينة.|سلتك|سلتك فارغة.|إزالة|الدفع الآمن|المجموع الفرعي|جارٍ تحميل العرض…|تعذّر تحميل العرض. أعد تحميل الصفحة.|اضغط للفتح|من|محطات الجولة|مباشرةً من المزرعة|Öpfelbalsamico · 500 ml|زجاجة|زجاجات|اللغة',
pt:'Até ao carrinho|Precisa de vinagre?|Presentes da quinta|Até ao balsâmico de maçã|Mostrar cartaz de presentes|Ocultar cartaz de presentes|Cesto|Paragem anterior|Seguinte|Loja|Fechar|Lista de preços|Preços da loja · 3 de dezembro de 2026|Vinagre e balsâmico|Da loja|Presentes|Ver todos os produtos|Abrir a lista de preços na mesa|Categorias de produtos|A nossa loja|Descobrir cabazes de oferta|Ver vinagre de maçã|Descobrir cabazes de oferta|Recolha em Guntershausen.|Quantidade|Adicionar ao cesto|Atingiu o limite desta pré-visualização.|O seu cesto|O seu cesto está vazio.|Remover|Pagamento seguro|Subtotal|A carregar a vista…|Não foi possível carregar a vista. Recarregue a página.|Toque para abrir|desde|Paragens da visita|DIRETAMENTE DA QUINTA|Öpfelbalsamico · 500 ml|garrafa|garrafas|Idioma',
tr:'Tezgâh arabasına|Sirke ister misiniz?|Çiftlikten hediyeler|Elma balzamiğine|Hediye afişini göster|Hediye afişini gizle|Sepet|Önceki durak|İleri|Mağaza|Kapat|Fiyat listesi|Mağaza fiyatları · 3 Aralık 2026|Sirke ve balzamik|Mağazadan|Hediyeler|Tüm ürünleri gör|Masadaki fiyat listesini aç|Ürün kategorileri|Mağazamız|Hediye sepetlerini keşfet|Elma sirkesini gör|Hediye sepetlerini keşfet|Guntershausen’den teslim alınır.|Adet|Sepete ekle|Bu önizlemenin sınırına ulaştınız.|Sepetiniz|Sepetiniz boş.|Kaldır|Güvenli ödeme|Ara toplam|Görünüm yükleniyor…|Görünüm yüklenemedi. Sayfayı yenileyin.|Açmak için dokunun|itibaren|Tur durakları|DOĞRUDAN ÇİFTLİKTEN|Öpfelbalsamico · 500 ml|şişe|şişe|Dil'
};
const tourBase=x=>String(x||'').toLowerCase().split('-')[0];
let remembered='';try{remembered=localStorage.getItem('biottos-hof-sprache')}catch{}
const tourURL=new URL(location.href);
const TOUR_LANG=[tourURL.searchParams.get('lang'),remembered,...(navigator.languages||[navigator.language]),'de'].map(tourBase).find(x=>Object.hasOwn(TOUR_LANGUAGES,x));
const TOUR_EXTRA={
de:['Öpfelbalsamico kaufen','Welche Flaschengrösse möchtest du?','Wie sieht dein Betrieb in 360° aus?','Diesen Hof kannst du schon online betreten. So könnte es auch bei dir aussehen.','360°-Rundgänge entdecken','Kaufen','Balsamico & Essig'],
en:['Buy apple balsamic','Choose your bottle size.','What would your business look like in 360°?','You can already step inside this farm online. Imagine doing the same for your business.','Explore 360° tours','Buy','Balsamic & vinegar'],
fr:['Acheter le balsamique de pomme','Choisissez la taille de votre bouteille.','À quoi ressemblerait votre commerce en 360° ?','Visitez déjà cette ferme en ligne. Imaginez la même chose pour votre commerce.','Découvrir les visites à 360°','Acheter','Balsamique et vinaigre'],
it:['Acquista il balsamico di mela','Scegli il formato della bottiglia.','Come sarebbe il tuo locale a 360°?','Puoi già visitare questa fattoria online. Immagina di fare lo stesso per la tua attività.','Scopri i tour a 360°','Acquista','Balsamico e aceto'],
es:['Comprar balsámico de manzana','Elige el tamaño de la botella.','¿Cómo se vería tu negocio en 360°?','Ya puedes visitar esta finca en línea. Imagina hacer lo mismo con tu negocio.','Descubre los recorridos en 360°','Comprar','Balsámico y vinagre'],
ar:['شراء بلسميك التفاح','اختر حجم الزجاجة.','كيف سيبدو مكان عملك بتقنية ٣٦٠°؟','يمكنك التجول في هذه المزرعة عبر الإنترنت. تخيل أن تتيح ذلك في مكان عملك.','اكتشف الجولات بزاوية ٣٦٠°','شراء','البلسميك والخل'],
pt:['Comprar balsâmico de maçã','Escolhe o tamanho da garrafa.','Como seria o teu negócio em 360°?','Já podes visitar esta quinta online. Imagina fazer o mesmo com o teu negócio.','Descobrir visitas em 360°','Comprar','Balsâmico e vinagre'],
tr:['Elma balzamiği satın al','Şişe boyutunu seç.','İş yerin 360° nasıl görünürdü?','Bu çiftliği internetten gezebilirsin. Sen de iş yerin için aynısını yapabilirsin.','360° turları keşfet','Satın al','Balzamik ve sirke']
};
const extraKeys=['buyApple','chooseSize','saliseppHook','saliseppBody','saliseppLink','buy','group1'];
const TOUR_DICT=Object.fromEntries(TOUR_KEYS.map((k,i)=>[k,TOUR_TEXT[TOUR_LANG].split('|')[i]]));
extraKeys.forEach((k,i)=>TOUR_DICT[k]=TOUR_EXTRA[TOUR_LANG][i]);
TOUR_DICT.mapTitle={de:'Hofkarte',en:'Farm map',fr:'Plan de la ferme',it:'Mappa della fattoria',es:'Mapa de la finca',ar:'خريطة المزرعة',pt:'Mapa da quinta',tr:'Çiftlik haritası'}[TOUR_LANG];
TOUR_DICT.menu={de:'Menü',en:'Menu',fr:'Menu',it:'Menu',es:'Menú',ar:'القائمة',pt:'Menu',tr:'Menü'}[TOUR_LANG];
const controlLabels = {
  de: {
    toolbar: 'Rundgang steuern', gallery: 'Stationsübersicht',
    left: 'Nach links schauen', right: 'Nach rechts schauen', up: 'Nach oben schauen', down: 'Nach unten schauen',
    zoomIn: 'Vergrössern', zoomOut: 'Verkleinern', fullEnter: 'Vollbild öffnen', fullExit: 'Vollbild beenden',
    collapse: 'Steuerung ausblenden', expand: 'Steuerung einblenden',
    eyeEnter: 'VR-Ansicht öffnen', eyeExit: 'VR-Ansicht schliessen', fullOpen: 'Rundgang in eigenem Tab öffnen'
  },
  en: {
    toolbar: 'Tour controls', gallery: 'Scene gallery',
    left: 'Look left', right: 'Look right', up: 'Look up', down: 'Look down',
    zoomIn: 'Zoom in', zoomOut: 'Zoom out', fullEnter: 'Enter fullscreen', fullExit: 'Exit fullscreen',
    collapse: 'Hide controls', expand: 'Show controls',
    eyeEnter: 'Open VR view', eyeExit: 'Exit VR view', fullOpen: 'Open the tour in a new tab'
  },
  fr: {
    toolbar: 'Commandes de la visite', gallery: 'Aperçu des étapes',
    left: 'Regarder à gauche', right: 'Regarder à droite', up: 'Regarder en haut', down: 'Regarder en bas',
    zoomIn: 'Zoomer', zoomOut: 'Dézoomer', fullEnter: 'Passer en plein écran', fullExit: 'Quitter le plein écran',
    collapse: 'Masquer les commandes', expand: 'Afficher les commandes',
    eyeEnter: 'Ouvrir la vue VR', eyeExit: 'Quitter la vue VR', fullOpen: 'Ouvrir la visite dans un nouvel onglet'
  },
  it: {
    toolbar: 'Comandi del tour', gallery: 'Panoramica delle tappe',
    left: 'Guarda a sinistra', right: 'Guarda a destra', up: 'Guarda in alto', down: 'Guarda in basso',
    zoomIn: 'Ingrandisci', zoomOut: 'Riduci', fullEnter: 'Apri a schermo intero', fullExit: 'Esci da schermo intero',
    collapse: 'Nascondi i comandi', expand: 'Mostra i comandi',
    eyeEnter: 'Apri la vista VR', eyeExit: 'Esci dalla vista VR', fullOpen: 'Apri il tour in una nuova scheda'
  },
  es: {
    toolbar: 'Controles del recorrido', gallery: 'Galería de paradas',
    left: 'Mirar a la izquierda', right: 'Mirar a la derecha', up: 'Mirar hacia arriba', down: 'Mirar hacia abajo',
    zoomIn: 'Acercar', zoomOut: 'Alejar', fullEnter: 'Abrir en pantalla completa', fullExit: 'Salir de pantalla completa',
    collapse: 'Ocultar los controles', expand: 'Mostrar los controles',
    eyeEnter: 'Abrir la vista de realidad virtual', eyeExit: 'Salir de la vista de realidad virtual', fullOpen: 'Abrir el recorrido en una pestaña nueva'
  },
  ar: {
    toolbar: 'أدوات التحكم في الجولة', gallery: 'معرض محطات الجولة',
    left: 'انظر إلى اليسار', right: 'انظر إلى اليمين', up: 'انظر إلى الأعلى', down: 'انظر إلى الأسفل',
    zoomIn: 'تكبير', zoomOut: 'تصغير', fullEnter: 'العرض بملء الشاشة', fullExit: 'الخروج من وضع ملء الشاشة',
    collapse: 'إخفاء أدوات التحكم', expand: 'إظهار أدوات التحكم',
    eyeEnter: 'فتح عرض الواقع الافتراضي', eyeExit: 'إغلاق عرض الواقع الافتراضي', fullOpen: 'فتح الجولة في علامة تبويب جديدة'
  },
  pt: {
    toolbar: 'Controlos da visita', gallery: 'Galeria das paragens',
    left: 'Olhar para a esquerda', right: 'Olhar para a direita', up: 'Olhar para cima', down: 'Olhar para baixo',
    zoomIn: 'Aproximar', zoomOut: 'Afastar', fullEnter: 'Abrir em ecrã inteiro', fullExit: 'Sair do ecrã inteiro',
    collapse: 'Ocultar os controlos', expand: 'Mostrar os controlos',
    eyeEnter: 'Abrir a vista de realidade virtual', eyeExit: 'Sair da vista de realidade virtual', fullOpen: 'Abrir a visita num novo separador'
  },
  tr: {
    toolbar: 'Tur kontrolleri', gallery: 'Durak galerisi',
    left: 'Sola bak', right: 'Sağa bak', up: 'Yukarı bak', down: 'Aşağı bak',
    zoomIn: 'Yakınlaştır', zoomOut: 'Uzaklaştır', fullEnter: 'Tam ekranı aç', fullExit: 'Tam ekrandan çık',
    collapse: 'Kontrolleri gizle', expand: 'Kontrolleri göster',
    eyeEnter: 'VR görünümünü aç', eyeExit: 'VR görünümünden çık', fullOpen: 'Turu yeni sekmede aç'
  }
};
Object.assign(TOUR_DICT, controlLabels[TOUR_LANG]);
const t=k=>TOUR_DICT[k]||k;
document.documentElement.lang=TOUR_LANG;document.documentElement.dir=TOUR_LANG==='ar'?'rtl':'ltr';
for(const el of document.querySelectorAll('[data-i18n]'))el.textContent=t(el.dataset.i18n);
for(const el of document.querySelectorAll('[data-i18n-label]'))el.setAttribute('aria-label',t(el.dataset.i18nLabel));
const languageSelect=document.getElementById('tour-language');
for(const [l,name] of Object.entries(TOUR_LANGUAGES))languageSelect.add(new Option(name,l));
languageSelect.value=TOUR_LANG;
