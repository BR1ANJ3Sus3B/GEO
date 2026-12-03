const CACHE='geopwa-planet-v3-qr';
const SHELL=['./','./index.html','./styles.css','./app.js','./globe.js','./qr-lib.js','./install-qr.js','./earth.png','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('geopwa-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const req=event.request; if(req.method!=='GET')return;
  const url=new URL(req.url);
  // No almacenar teselas de OpenStreetMap ni respuestas ajenas a la aplicación.
  const local=url.origin===self.location.origin;
  const leaflet=url.origin==='https://unpkg.com'&&url.pathname.startsWith('/leaflet@1.9.4/dist/');
  if(!local&&!leaflet)return;
  event.respondWith(caches.match(req).then(async cached=>{
    if(cached)return cached;
    try {const response=await fetch(req);if(response.ok||response.type==='opaque'){const cache=await caches.open(CACHE);await cache.put(req,response.clone());}return response;}
    catch(err){if(req.mode==='navigate')return caches.match('./index.html');return Response.error();}
  }));
});
