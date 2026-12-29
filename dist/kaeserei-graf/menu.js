function openGrafMenu(){
 const draw=d=>`<svg aria-hidden="true" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>`;
 const groups=[
 [L('Käse & Milchprodukte','Cheese & dairy','Fromages & laitages','Formaggi e latticini'),'M3 13 17 4Q24 6 25 13H3V23H25V13M10 16a2 2 0 1 0 .01 0M19 19a1 1 0 1 0 .01 0M14 10h1',['sortiment','kaeselexikon','kompass','schmelz','mutschli','milchprodukte']],
 [L('Schenken & Bestellen','Gifts & orders','Cadeaux & commandes','Regali e ordini'),'M3 10H25V15H3ZM5 15V24H23V15M14 10V24M14 10C-2 10 10-5 14 10C30 10 18-5 14 10',['genusskorb','chaes-abo','geschenke','kaeseplatten','firmengeschenke']],
 [L('Genuss & Rezepte','Food & recipes','Plaisirs & recettes','Sapori e ricette'),'M2 21H26M4 18a10 10 0 0 1 20 0ZM14 8V5M12 5H16M10 12l-2 2',['genusswelt','rezepte','kaeseschule','geheimrezept']],
 [L('Unsere Käserei','Our dairy','Notre fromagerie','Il caseificio'),'M2 14 10 4 15 10 19 6 26 15M6 9l4 1 2-3M5 18l9-6 9 6M8 16v8h12v-8M12 24v-5h4v5',['kaeserei','besichtigung','degustation']]
 ];
 const label=id=>q('nav.wide [href="#'+id+'"]').textContent.trim();
 const arrow=draw('M4 14h19m-7-7 7 7-7 7');
 const link=id=>`<a href="#${id}">${label(id)}</a>`;
 const items=groups.map(([name,d,ids])=>`<details name="graf"><summary>${draw(d)}<span>${name}</span></summary>${ids.map(link).join('')}</details>`).join('');
 present('menu','<a href="#start"><img src="bilder/graf-marke.svg" alt="Käserei Graf AG"></a>',`
 <nav class="grubNav" aria-label="${tr('Menü')}">
 <a class="dinner" href="#schmelz"><img src="bilder/raclette.jpg" alt=""><span>${label('schmelz')}</span>${arrow}</a>
 <a class="biottosLink" href="#biottos">${draw('M14 9C10 5 3 6 3 14c0 5 4 11 7 11 1 0 3-1 4-1s3 1 4 1c3 0 7-6 7-11 0-8-7-9-11-5ZM14 9Q14 2 10 2M15 7Q22 7 22 1Q16 1 15 7Z')}<span>Biottos Lädeli</span></a>
 ${items}
 <div class="aux">${['kontakt','handel','presse'].map(link).join('')}</div>
 </nav>`,`<a class="discover" href="#sortiment">${L('Käse entdecken','Discover our cheeses','Découvrir nos fromages','Scopri i formaggi')}${arrow}</a><a class="byGraf" href="https://salisepp.ch/" target="_blank" rel="noopener">SALISEPP.CH</a>`);
 panel.classList.add('grafDrawer');
 all('details',panel).forEach(el=>el.ontoggle=()=>{if(el.open)el.scrollIntoView({block:'nearest'})});
}
if(new URLSearchParams(location.search).get('menu')==='1')openGrafMenu();
const directProduct=new URLSearchParams(location.search).get('produkt');
if(directProduct && product(directProduct) && !panel.open) detail(product(directProduct));
