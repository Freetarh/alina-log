/* Cache for app shell only; private Supabase responses are never cached. */
const CACHE='alina-cloud-shell-v20';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./family-dashboard.js','./family-dashboard.css','./google-calendar.js','./google-setup.html','./growth.js','./home.js','./household.js','./food.js','./household.css','./health.js','./health.css','./baby-rhythm.js','./baby-rhythm.css','./floral-theme.css','./night-theme.css','./contrast-player.css','./contrast-player.js','./kontrast.html','./art/bee-logo.svg','./art/meadow-header.svg','./art/flower-sprig.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('alina-cloud-shell-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
 if(e.request.mode==='navigate'){
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request).then(hit=>hit||(new URL(e.request.url).pathname.endsWith('/kontrast.html')?caches.match('./kontrast.html'):caches.match('./index.html')))));
 }else e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request)));
});