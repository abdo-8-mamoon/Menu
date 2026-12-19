/* Milex — service worker: makes the screens installable and keeps them
   opening fast. Pages and assets are always fetched fresh when online;
   the saved copy is only used when the network is down. Live data
   (Supabase) is never cached. */
const CACHE = "milex-v3";
const SHELL = ["./", "./index.html", "./kitchen.html", "./cashier.html", "./manager.html",
  "./assets/css/milex.css", "./assets/js/config.js", "./assets/js/core.js",
  "./assets/img/logo.png", "./assets/img/logo-light.png", "./assets/img/icon-192.png", "./assets/img/favicon-32.png"];

self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(()=>{})); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if(req.method !== "GET" || url.origin !== location.origin) return;   // Supabase, Paymob, CDNs: straight to network
  e.respondWith(fetch(req).then(res => {
    if(res.ok){ const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true })));
});
