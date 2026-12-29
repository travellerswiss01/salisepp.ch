'use strict';
(()=>{
 const head=q('.head'), brand=q('.head .brand'), ink=q('#linienfilm');
 function reveal(){brand.classList.add('hasInk')}
 if(ink.readyState>=2) reveal();
 ink.addEventListener('playing',reveal);
 function sizeHeader(){head.classList.toggle('scrolledHeader',scrollY>84||q('#home').hidden)}
 sizeHeader();
 for(const ev of ['scroll','hashchange','pageshow','resize'])window.addEventListener(ev,sizeHeader,{passive:true});
 const tabs=all('.bioChoices button'),photos=all('.bioPhoto a');
 const notes=[
  L('Brich ein Stück Käse ab. Lege es auf einen dünnen Apfelschnitz und gib einen Tropfen Apfelbalsamico darauf.',
    'Break off a piece of cheese. Set it on a thin slice of apple and finish with one drop of apple balsamic.',
    'Déposez un morceau de fromage sur une fine tranche de pomme et ajoutez une goutte de balsamique de pomme.',
    'Metti un pezzo di formaggio su una fettina di mela e aggiungi una goccia di balsamico di mele.'),
  L('Leg eine Scheibe Käse auf eine reife Birnenspalte. Ein paar Tropfen Birnenbalsamico und eine halbe Baumnuss passen dazu.',
    'Lay a slice of cheese on a ripe pear wedge. Add a few drops of pear balsamic and half a walnut.',
    'Posez le fromage sur un quartier de poire mûre. Ajoutez quelques gouttes de balsamique de poire et un cerneau de noix.',
    'Appoggia il formaggio su uno spicchio di pera matura. Aggiungi qualche goccia di balsamico di pere e mezzo gheriglio di noce.'),
  L('Zwei Stücke vom selben Käse. Auf das erste kommt Apfelbalsamico, auf das zweite Birnenbalsamico. Welches magst du lieber?',
    'Two bites of the same cheese. Try apple balsamic on the first and pear on the second. Which do you prefer?',
    'Deux morceaux du même fromage. Sur le premier, du balsamique de pomme. Sur le second, de poire. Lequel préférez-vous ?',
    'Due assaggi dello stesso formaggio. Prova il balsamico di mele sul primo e quello di pere sul secondo. Quale preferisci?')
 ];
 let cheese=null;
 function choose(i){
   kauf(i);
   const id=cheese??[6,8,2][i], name=tr(product(id).name);
   for(const [j,btn] of tabs.entries()){
     btn.setAttribute('aria-pressed',String(i===j));photos[j].hidden=j!==i;
   }
   const title=q('img',photos[i]).alt;
   q('.bioNote h3').textContent=name+' & '+title;
   q('.bioNote p').textContent=notes[i];
   const shop=q('.bioDetails .btn');
   shop.href=photos[i].href;
   shop.setAttribute('aria-label',shop.textContent+' · '+title);
   const item=q('.bioDetails button');
   item.dataset.id=id;item.textContent=L('Zum Käse','See cheese','Voir le fromage','Vedi formaggio');
 }
 tabs.forEach((b,i)=>b.onclick=()=>choose(i));
 const biokauf=document.createElement('button');
 biokauf.type='button';biokauf.className='under bioKauf';biokauf.dataset.do='add';
 q('.bioDetails .pair').append(biokauf);
 function kauf(i){biokauf.dataset.id=14+i;biokauf.textContent=tr('In den Warenkorb')+' · '+price(product(14+i).options[0][1])}
 kauf(0);
 choose(0);
 document.addEventListener('click',ev=>{
   const link=ev.target.closest('a[href="#biottos"]');
   if(!link)return;
   const id=Number(link.dataset.bioCheese);
   cheese=Number.isInteger(id)&&id>=0&&id<9?id:null;
   choose(id===9?2:[1,3,7,8].includes(id)?1:0);
 },true);
 const addRecipe=(id,label,link)=>{
   const a=document.createElement('a');a.textContent=label;a.href='https://biottoslaedeli.ch/pages/'+link;
   a.target='_blank';a.rel='noopener noreferrer';a.className='under recipeAtBio';q(id).append(a);
 };
 addRecipe('#raclette .hotCopy',L('Von Biottos Lädeli · Apfel und Zwiebeln zum Raclette','Biottos Lädeli · Apple and onion with raclette','Biottos Lädeli · Pomme et oignons avec la raclette','Biottos Lädeli · Mele e cipolle con la raclette'),'walliser-raclette-balsamico');
 const pressed=new Map();
 function clean(id){const el=pressed.get(id);if(el){el.classList.remove('pressing');pressed.delete(id)}}
 const target=ev=>ev.target.closest?.('button:not(:disabled),a[href],summary,label:has(input[type=radio]),select');
 document.addEventListener('pointerdown',ev=>{
   if(ev.button!==0)return;
   const el=target(ev);
   if(!el)return;
   clean(ev.pointerId);pressed.set(ev.pointerId,el);el.classList.add('pressing');
 },{passive:true,capture:true});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,ev=>clean(ev.pointerId),true);
 window.addEventListener('blur',()=>{for(const id of pressed.keys())clean(id)});
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 document.addEventListener('click',ev=>{
   const el=target(ev);
   if(!el||reduce.matches||!el.animate||el.matches('.cardbody,.full-photo,.brand,.enlarge,select'))return;
   el.animate([{scale:'.967'},{scale:'1.015',offset:.65},{scale:'1'}],{duration:245,easing:'ease-out'});
 },true);
 const pop=new MutationObserver(records=>{
   if(reduce.matches)return;
   for(const rec of records)for(const el of rec.addedNodes){
     if(el.nodeType===1&&el.matches('.guestCount span,.step span,output,.bioPhoto a,.count'))el.animate?.([{scale:'.94'},{scale:'1.11'},{scale:'1'}],{duration:265,easing:'ease-out'});
   }
   if(!reduce.matches)for(const el of new Set(records.map(r=>r.target)))if(el.matches?.('.guestCount span,.step span,output'))el.animate?.([{opacity:.55},{opacity:1}],{duration:230});
 });
 pop.observe(document.body,{subtree:true,childList:true});
})();
