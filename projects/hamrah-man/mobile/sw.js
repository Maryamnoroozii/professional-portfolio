/* Hamrah Man: cache only the public application shell, never private user records. */
const CACHE = 'hamrah-man-mobile-shell-v1.1.0';
const FILES = ['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
const SHELL_URL = new URL('./index.html', self.registration.scope).href;
const ALLOWED = new Set(FILES.map(p => new URL(p,self.registration.scope).href));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('hamrah-man-mobile-shell-') && k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if(event.request.method !== 'GET' || !ALLOWED.has(event.request.url)) return;
  event.respondWith(caches.open(CACHE).then(async cache=>{
    try {
      const response=await fetch(event.request);
      if(response.ok && response.type==='basic') await cache.put(event.request,response.clone());
      return response;
    } catch(error) {
      const cached=await cache.match(event.request);
      if(cached) return cached;
      if(event.request.mode==='navigate') {
        const shell=await cache.match(SHELL_URL);
        if(shell) return shell;
      }
      return Response.error();
    }
  }));
});
