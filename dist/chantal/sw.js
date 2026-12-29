const CACHE='ch-studio-independent-v2';
const publicAssets=['','index.html','manifest.webmanifest','piano-mark.svg','piano-192.png','piano-512.png','stage.js','stage.css','season.js','sphere.js','sphere.css','concert.js','studio.css','booking.css','ticket.js','ticket.css'].map(x=>'/chantal/'+x);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(publicAssets.filter(x=>!x.endsWith('/index.html')))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ch-studio-independent-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==self.location.origin||!publicAssets.includes(u.pathname))return;
 e.respondWith(fetch(e.request).catch(()=>caches.match(u.pathname).then(x=>x||Response.error())));
});
