'use strict';
const pressName=L('Presse','Press','Presse','Stampa');
const news=[
 ['appenzell24.ch','07.08.2026','de','https://appenzell24.ch/news/goldene-wuerdigung-fuer-vier-ausserrhoder-kaesereien/',
 L('Ein Goldvreneli für Grub-Riemen','A Goldvreneli for Grub-Riemen','Un Vreneli d’or pour Grub-Riemen','Un Vreneli d’oro per Grub-Riemen'),
 L('Die Sortenorganisation würdigte Christian Fankhauser und Thomas Graf für die Qualität ihres Appenzeller® Standard.','The producers’ association recognised Christian Fankhauser and Thomas Graf for their Appenzeller® Standard.','L’interprofession a distingué Christian Fankhauser et Thomas Graf pour la qualité de leur Appenzeller® Standard.','L’organizzazione di categoria ha premiato Christian Fankhauser e Thomas Graf per la qualità del loro Appenzeller® Standard.')],
 ['Schweizer Bauer','22.10.2025','de','https://www.schweizerbauer.ch/artikel/regionen/ostschweiz/kaeser-bringen-14-medaillen-nach-hause',
 L('Bronze an der Käsiade in Tirol','Bronze at the Käsiade in Tyrol','Du bronze à la Käsiade au Tyrol','Bronzo alla Käsiade in Tirolo'),
 L('In Hopfgarten verlieh die Jury dem Appenzeller® aus Grub eine Bronzemedaille.','The jury in Hopfgarten awarded a bronze medal to the Appenzeller® made in Grub.','À Hopfgarten, le jury a décerné une médaille de bronze à l’Appenzeller® de Grub.','A Hopfgarten la giuria ha assegnato una medaglia di bronzo all’Appenzeller® di Grub.')],
 ['Cheese Connoisseur','29.10.2024','en','https://www.cheeseconnoisseur.com/appenzeller-a-swiss-favorite/',
 L('Thomas Graf über die Weiden im Vorderland','Thomas Graf on the pastures of the Vorderland','Thomas Graf évoque les pâturages du Vorderland','Thomas Graf racconta i pascoli del Vorderland'),
 L('Im amerikanischen Käsemagazin erzählt Thomas Graf, was die Kräuter auf den Wiesen rund um Grub mit der Milch zu tun haben.','Thomas Graf tells the US cheese magazine how the herbs growing in the meadows around Grub influence the milk.','Dans le magazine américain, Thomas Graf parle du lien entre les herbes des prairies de Grub et le lait de la région.','Sulla rivista americana Thomas Graf racconta il legame tra le erbe dei prati di Grub e il latte della regione.')],
 ['Schweizer Bauer','08.03.2024','de','https://www.schweizerbauer.ch/artikel/die-besten-appenzeller-der-welt',
 L('3. Platz in Wisconsin für Appenzeller® Mild-Würzig','Third in Wisconsin for Appenzeller® Mild-Würzig','3ᵉ place au Wisconsin pour l’Appenzeller® Mild-Würzig','3º posto in Wisconsin per l’Appenzeller® Mild-Würzig'),
 L('Beim World Championship Cheese Contest 2024 erhielten Christian Fankhauser und Thomas Graf 99,445 Punkte in der Kategorie junger Appenzeller.','Christian Fankhauser and Thomas Graf scored 99.445 points in the young Appenzeller category at the 2024 World Championship Cheese Contest.','Au World Championship Cheese Contest 2024, Christian Fankhauser et Thomas Graf ont obtenu 99,445 points dans la catégorie Appenzeller jeune.','Al World Championship Cheese Contest 2024 Christian Fankhauser e Thomas Graf hanno ottenuto 99,445 punti nella categoria Appenzeller giovane.')],
 ['foodaktuell','07.08.2026','de','https://www.foodaktuell.ch/2026/08/07/das-sind-die-besten-appenzeller-kaesereien',
 L('Qualität über ein ganzes Milchjahr','Quality across a full dairy year','La qualité sur toute une année laitière','Qualità per tutto l’anno lattiero'),
 L('Grub-Riemen gehört zu den acht Käsereien, die für ihren Appenzeller® im Milchjahr 2025/26 ein Goldvreneli erhielten.','Grub-Riemen was one of eight dairies to receive a Goldvreneli for their Appenzeller® in the 2025/26 dairy year.','Grub-Riemen fait partie des huit fromageries récompensées par un Vreneli d’or pour leur Appenzeller® en 2025/26.','Grub-Riemen è uno degli otto caseifici premiati con un Vreneli d’oro per l’Appenzeller® nell’anno lattiero 2025/26.')]
];
function articleRef(i,cls,title=news[i][4],short=false){
 const [media,date,language,href,,summary]=news[i];
 return `<a class="${cls}" target="_blank" rel="noopener noreferrer" hreflang="${language}" href="${href}"><span><small>${media}${short?'':' · '+date}${language===locale?'':' · '+language.toUpperCase()}</small><strong>${title}</strong>${short?'':'<span>'+summary+'</span>'}</span></a>`;
}
const buttonPress=`<a href="#presse" class="under">${L('Alle Medienberichte','All press coverage','Toute la presse','Rassegna stampa')}</a>`;
q('.picks').insertAdjacentHTML('beforeend',`<aside class="press-scoop">${articleRef(0,'news-link',L('Goldvreneli 2026 für den Appenzeller® aus Grub','2026 Goldvreneli for Appenzeller® from Grub','Vreneli d’or 2026 pour l’Appenzeller® de Grub','Vreneli d’oro 2026 per l’Appenzeller® di Grub'),true)}${buttonPress}</aside>`);
q('#kaeserei .copy').insertAdjacentHTML('beforeend',articleRef(2,'news-link news-mini',undefined,true));
q('#handel>div').insertAdjacentHTML('beforeend',articleRef(4,'news-link news-mini',undefined,true));
q('nav.wide').insertAdjacentHTML('beforeend',`<a class="inmenu" href="#presse">${pressName}</a>`);
q('.fine-links>div:nth-child(2)').insertAdjacentHTML('beforeend',`<a href="#presse">${pressName}</a>`);
q('#presse').innerHTML=`<a class="under" href="#start">${tr('Startseite')}</a><div class="press-intro"><h1>${L('Grub in der Presse','Grub in the press','Grub dans la presse','Grub sulla stampa')}</h1><p>${L('Aus dem Appenzeller Vorderland bis nach Wisconsin. Fünf Berichte über die Menschen und den Käse aus Grub-Riemen.','From the Appenzeller Vorderland to Wisconsin. Five stories about the people and cheese of Grub-Riemen.','Du Vorderland appenzellois au Wisconsin. Cinq articles sur les gens et les fromages de Grub-Riemen.','Dal Vorderland appenzellese al Wisconsin. Cinque articoli sulle persone e il formaggio di Grub-Riemen.')}</p></div>
 <div class="press-split"><div><div class="story-image"><img src="bilder/panorama.jpg" alt="Weiden im Appenzellerland"></div>${articleRef(2,'news-link lead-article')}</div>
 <div class="press-list">${[0,4,1,3].map(i=>articleRef(i,'news-link paper')).join('')}</div></div><div class="press-actions pair"><button class="btn dark" data-do="item" data-id="8">Appenzeller® Mild-Würzig</button><a class="under" href="#kaeserei">${tr('Unsere Käserei')}</a></div>`;

