const CACHE='ch-studio-independent-v10';
const publicAssets=['','index.html','manifest.webmanifest','infinity-mark.svg','infinity-192.png','infinity-512.png','edition.js','edition.css','infinity.css','stage.js','stage.css','season.js','sphere.js','sphere.css','concert.js','studio.css','booking.css','ticket.css','hall.js','recital.css','salon.css','tour.css','bodoni.woff','bodoni-i.woff','dm.woff','dm-b.woff','hall-poster.webp','at-the-piano.jpg','portrait.jpg','atelier/portrait.jpg'].map(x=>'/chantal/'+x);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(publicAssets.filter(x=>!x.endsWith('/index.html')))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ch-studio-independent-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==self.location.origin||(!publicAssets.includes(u.pathname)&&u.pathname!=='/chantal/hall.webp'))return;
 // Keep only the public app shell. Never cache private pages, offers or personalised URLs.
 const key=u.pathname==='/chantal/index.html'?'/chantal/':u.pathname;
 const ready=caches.open(CACHE);
 const network=fetch(e.request);
 e.waitUntil(network.then(response=>{
  if(response.ok && !response.redirected && response.status===200) {
   const snapshot=response.clone();
   return ready.then(cache=>cache.put(key,snapshot));
  }
 }).catch(()=>{}));
 e.respondWith(network.then(async response=>{
  if(response.status<500)return response;
  return (await (await ready).match(key))||response;
 }).catch(async()=> (await (await ready).match(key)) || Response.error()));
});
