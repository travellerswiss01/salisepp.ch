'use strict';
const compassMatrix = [[2,0,1],[6,8,7],[4,3,5]];
const flavours = [L('Mild','Mild','Doux','Delicato'),L('Würzig','Savoury','Relevé','Saporito'),L('Mit Gewürzen','Seasoned','Aromatisé','Aromatico')];
const moments = [L('Apéro','Apéritif','Apéritif','Aperitivo'),L('Zmorge','Breakfast','Petit-déjeuner','Colazione'),L('Zum Kochen','Cooking','Cuisine','In cucina')];
const notes = [
 L('Feine Scheiben auf Ruchbrot, dazu ein paar knackige Apfelschnitze. So bleibt der milde Geschmack beim Zmorge im Vordergrund.','Try thin slices on brown bread with a crisp apple. A gentle start to breakfast.','Sur du pain bis avec une pomme croquante, de fines tranches gardent toute leur douceur au petit-déjeuner.','Taglialo a fettine sul pane bigio e aggiungi una mela croccante. Una colazione dal sapore delicato.'),
 L('Dünn geschnitten auf Gschwellti legen. Die Wärme der Kartoffeln macht den Vollmilchkäse schön weich. Ein Löffel Birnel passt dazu.','Lay thin slices on hot potatoes in their skins. The heat softens the cheese. Try a little pear syrup with it.','Sur des pommes de terre en robe des champs, les tranches de fromage au lait entier fondent doucement. Ajoutez un trait de concentré de poire.','Disponi le fette sottili sulle patate calde con la buccia. Il calore le ammorbidisce. Provale con un po’ di sciroppo di pere.'),
 L('Schneide den kleinen Klassiker in schmale Schnitze. Zum Apéro passen Birnenspalten und eine Handvoll geröstete Baumnüsse.','Serve slim wedges of this little classic with pear slices and toasted walnuts for an apéritif.','Coupez ce petit classique en quartiers fins pour l’apéritif. Servez avec de la poire et des noix grillées.','Per l’aperitivo taglia questo piccolo classico a spicchi sottili. Abbina pere e noci tostate.'),
 L('Kümmel und dunkles Roggenbrot passen gut zusammen. Probier zum Zmorge eine dünne Scheibe mit etwas Butter und einem Radiesli.','Caraway goes well with dark rye bread. Try a thin slice with butter and a radish for breakfast.','Le carvi se marie bien au pain de seigle. Essayez une tranche fine avec un peu de beurre et un radis au petit-déjeuner.','Il cumino si sposa bene col pane di segale. Prova una fetta sottile con burro e un ravanello a colazione.'),
 L('Die Kräuter geben dem Apéro eine frische Note. Schneide das Mutschli in kleine Ecken und serviere dazu Radiesli und Nussbrot.','Herbs bring freshness to the apéritif. Cut the Mutschli into small wedges and serve with radishes and walnut bread.','Les herbes apportent de la fraîcheur à l’apéritif. Servez de petits quartiers de Mutschli avec des radis et du pain aux noix.','Le erbe danno freschezza all’aperitivo. Servi il Mutschli a spicchi con ravanelli e pane alle noci.'),
 L('Für Käseschnitten mit Knoblauch reicht eine dünne Lage Mutschli. Leg ein paar Tomatenscheiben darunter und überbacke das Brot goldbraun.','Layer a little garlic Mutschli over tomato slices on bread and grill until golden.','Recouvrez les tranches de tomate et de pain d’une fine couche de Mutschli à l’ail. Faites dorer au four.','Per i crostoni basta uno strato sottile di Mutschli all’aglio. Metti sotto qualche fetta di pomodoro e gratina.'),
 L('Brich kleine Stücke vom Bergkäse ab. Die Würze kommt mit reifen Birnen und Baumnüssen besonders gut zur Geltung.','Break off small pieces. Ripe pears and walnuts bring out the savoury flavour of mountain cheese.','Cassez le fromage de montagne en éclats. Poires mûres et noix font ressortir son caractère.','Spezza il formaggio di montagna in piccoli pezzi. Pere mature e noci ne esaltano il carattere.'),
 L('Reibe ihn direkt über heisse Knöpfli. Die kräftige Würze verträgt sich besonders gut mit knusprigen Zwiebeln.','Grate over hot spätzle. Its bold flavour pairs well with crisp onions.','Râpez-le sur des knöpfli bien chauds. Les oignons croustillants accompagnent ses arômes corsés.','Grattugialo sugli spätzli caldi. Il suo gusto deciso si sposa con le cipolle croccanti.'),
 L('Zum Zmorge bringt der mild-würzige Appenzeller® etwas mehr Würze aufs Brot. Dazu eine reife Birne in dünnen Scheiben.','This gently savoury Appenzeller® adds character to breakfast toast. Add a ripe pear, thinly sliced.','Pour relever légèrement une tartine du matin, ajoutez cet Appenzeller® et de fines lamelles de poire mûre.','Questo Appenzeller® leggermente speziato dà carattere al pane della colazione. Aggiungi una pera matura a fette sottili.')
];
const compass=q('#kompass');
let taste=2, occasion=0, angle=0;
function compassRose(){
 const ticks=Array.from({length:108},(_,i)=>`<path transform="rotate(${i*10/3} 200 200)" d="M200 14v${i%12===0?15:i%3===0?9:5}" stroke-width="${i%12===0?1.9:1}"/>`).join('');
 return `<svg class="rose" viewBox="0 0 400 400" fill="none" stroke="#ab8d5a" aria-hidden="true"><circle cx="200" cy="200" r="195" stroke-width=".8"/><circle cx="200" cy="200" r="167" stroke-width=".85"/>${ticks}</svg><svg class="pointer" viewBox="0 0 400 400" aria-hidden="true"><path d="M200 0 188 33h24Z" fill="#ba291b"/><path d="M200 0v30l-12 3Z" fill="#8c2013"/><path d="M200 398 192 373h16Z" fill="#ab8d5a"/></svg>`;
}
function choicesCompass(label,key,options){
 return `<fieldset><legend>${label}</legend><div class="answers">${options.map((v,n)=>`<button data-${key}="${n}">${v}</button>`).join('')}</div></fieldset>`;
}
function openCompass(id){
 if(id!=null){
  const pos=compassMatrix.flat().indexOf(Number(id));taste=Math.floor(pos/3);occasion=pos%3;
 }
 if(!compass.childElementCount){
  compass.innerHTML=`<a class="under" href="#start">${tr('Startseite')}</a>
   <div class="finder">
    <div class="finder-options">
     <h1 id="finder-title">${tr('Käsekompass')}</h1>
     <p>${L('Wähle Geschmack und Anlass. Der Kompass zeigt dir eine von neun Sorten.','Choose a flavour and occasion to discover one of nine cheeses.','Choisissez une saveur et une occasion pour découvrir l’un de nos neuf fromages.','Scegli un gusto e un’occasione per scoprire uno dei nove formaggi.')}</p>
     ${choicesCompass(L('Was magst du?','What flavours do you like?','Quel goût préférez-vous ?','Quale gusto preferisci?'),'taste',flavours)}
     ${choicesCompass(L('Wozu passt der Käse?','What’s the occasion?','Pour quelle occasion ?','Per quale occasione?'),'moment',moments)}
    </div>
    <div class="suggestion">
     <div class="instrument"><div class="disc"></div>${compassRose()}</div>
     <div class="match" aria-live="polite" aria-atomic="true"></div>
    </div>
   </div>
   <div class="finder-links"></div>`;
  compass.addEventListener('click',e=>{
    const b=e.target.closest('button[data-taste],button[data-moment]');
    if(!b)return;
    if(b.dataset.taste!=null)taste=+b.dataset.taste;
    if(b.dataset.moment!=null)occasion=+b.dataset.moment;
    setRecommendation(true);
  });
 }
 setRecommendation(false);
}
function setRecommendation(update){
 const id=compassMatrix[taste][occasion],p=product(id);
 all('[data-taste]',compass).forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.taste===taste)));
 all('[data-moment]',compass).forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.moment===occasion)));
 if(update)history.replaceState(history.state,'','#kompass-'+id);
 const next=(taste*3+occasion)*40+30;
 angle+=(((next-angle+180)%360+360)%360)-180;
 q('.pointer',compass).style.transform='rotate('+angle+'deg)';
 q('.disc',compass).innerHTML=`<button data-do="item" data-id="${id}" aria-label="${tr(p.name)}">${photo(p)}</button>`;
 q('.match',compass).innerHTML=`<p class="eyebrow">${L('Dein Käsetipp','Our pick for you','Notre conseil','Il nostro consiglio')}</p>
   <h2>${tr(p.name)}</h2><p>${notes[id]}</p>
   <div class="pair"><button data-do="item" data-id="${id}" class="btn dark">${L('Käse ansehen','View cheese','Voir le fromage','Scopri il formaggio')}</button>${recipeLink(id)}</div>
   <a class="compassBio" href="#biottos" data-bio-cheese="${id}">${L('Passender Balsamico von Biottos Lädeli','A matching balsamic from Biottos Lädeli','Le balsamique de Biottos Lädeli','Il balsamico di Biottos Lädeli')}</a>`;
 q('.finder-links',compass).innerHTML=`<button data-enquiry="basket" data-cheese="${id}">${L('Für den Geschenkkorb anfragen','Request in a gift basket','Demander dans un panier','Richiedi nel cesto regalo')} <span>↗</span></button>
   <button data-enquiry="tasting" data-cheese="${id}">${tr('Degustation anfragen')} <span>↗</span></button>`;
}


let held=false,requesting=false,theatreStill=null,timer=0,session=0,lastPosition=-1,frozen=0;
function resetTheatre(pause=false){
  clearTimeout(timer);
  session++;requesting=false;held=pause;lastPosition=-1;frozen=0;
  theatreStill?.remove();theatreStill=null;screen.hidden=false;
}
function refreshPlayer(){
 const btn=q('#screenPlay');
 btn.innerHTML=svg(held?'repeat':'pause');
 btn.setAttribute('aria-label',tr(held?'Film abspielen':'Film anhalten'));
 btn.setAttribute('aria-pressed',String(held));
}
function cinemaFallback(){
 if(held||!cinema.open||theatreStill)return;
 clearTimeout(timer);session++;requesting=false;
 const img=theatreStill=new Image();
 img.className='cinema-backup';img.alt=screen.getAttribute('aria-label');
 img.onload=()=>{if(img===theatreStill&&cinema.open){screen.hidden=true;screen.after(img)}};
 img.onerror=()=>{if(img===theatreStill){resetTheatre();setTimeout(continueCinema,1500)}};
 screen.autoplay=false;screen.pause();screen.muted=true;
 img.src=typeof localAsset==='function'?localAsset(screen.dataset.motion):screen.dataset.motion;
 refreshPlayer();
}
function continueCinema(){
 if(!cinema.open||held||document.hidden||theatreStill||requesting)return;
 if(screen.ended)screen.currentTime=0;
 if(!screen.paused){
   if(lastPosition===screen.currentTime&&++frozen>=5){cinemaFallback();return}
   if(lastPosition!==screen.currentTime)frozen=0;
   lastPosition=screen.currentTime;
   return;
 }
 const current=++session;
 requesting=true;screen.autoplay=true;
 clearTimeout(timer);
 timer=setTimeout(()=>{if(current===session&&cinema.open&&!held&&!document.hidden&&(screen.paused||screen.readyState<2||requesting))cinemaFallback()},4300);
 screen.play().then(()=>{if(current===session)requesting=false}).catch(()=>{
   if(current!==session)return;
   requesting=false;
   if(document.hidden||!cinema.open||held)return;
   cinemaFallback();
 });
}

function updatePlayer(){
 const time=screen.currentTime;
 const line=cinema.classList.contains('roulade')?'Gruber Kräuter-Mutschli':cinema.classList.contains('lettering')?'Grub · Appenzellerland':time<3?
  L('Das Geheimrezept?','The secret recipe?','La recette secrète ?','La ricetta segreta?'):time<5.68?
  tr('Das Rezept bleibt in Grub.'):tr('Das Mutschli teilen wir.');
 const caption=q('.subtitle',cinema);
 if(caption.textContent!==line){caption.textContent=line;caption.getAnimations().forEach(a=>{a.cancel();a.play()})}
 q('#scrub').value=screen.duration?1000*time/screen.duration:0;
}
function startCinema(){
 const portrait=matchMedia('(orientation: portrait)').matches;
 cinema.classList.add('trailer');
 cinema.classList.toggle('portrait',portrait);
 screen.controls=false;
 screen.poster='bilder/fondue-stand.webp';
 screen.src=portrait?'bilder/genussfilm-mobil-hd.mp4':'bilder/genussfilm-kino-hd.mp4';
 screen.autoplay=screen.loop=screen.playsInline=true;
 screen.defaultMuted=screen.muted=true;
 screen.dataset.motion='bilder/auftakt.webp';
 screen.setAttribute('aria-label',tr('Genusstrailer der Käserei Graf'));
 resetTheatre();
 if(!cinema.open)cinema.showModal();
 shopTrack.theatre(false);
 shopMotion.sync();refreshPlayer();updatePlayer();continueCinema();
}
all('[data-trailer]').forEach(b=>b.onclick=()=>startCinema());
q('.exit-cinema').onclick=()=>cinema.close();
cinema.onclose=()=>{
 if(location.hash==='#trailer')history.replaceState(null,'','#start');
 resetTheatre();shopTrack.theatre(false);screen.autoplay=false;screen.pause();screen.removeAttribute('src');screen.load();shopMotion.sync()
};
screen.onended=()=>{if(cinema.open&&!held){screen.currentTime=0;continueCinema()}};
screen.onpause=()=>{if(cinema.open&&!held&&!theatreStill&&!document.hidden)setTimeout(continueCinema,200)};
screen.onvolumechange=refreshPlayer;
screen.onplaying=()=>{if(!cinema.open||held||theatreStill)screen.pause();else{clearTimeout(timer);requesting=false;refreshPlayer()}};
screen.onerror=()=>{if(cinema.open&&!held)cinemaFallback()};
screen.ontimeupdate=screen.onloadedmetadata=updatePlayer;
q('#screenPlay').onclick=()=>{
 held=!held;shopTrack.theatre(held);
 if(held){resetTheatre(true);screen.pause()}
 else continueCinema();
 refreshPlayer();
};
cinema.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.target.closest('button,input')){e.preventDefault();q('#screenPlay').click()}});
navigate(location.hash||'#start',true);
shopMotion.start();
