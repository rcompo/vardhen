/* Vardhen offline worker: keeps the game playable without a connection.
   Bump CACHE whenever any file below changes, so phones pick up the new copy. */
const CACHE = 'vardhen-v3';
const FILES = ['./', './index.html', './manifest.webmanifest',
               './icons/apple-touch-icon.png', './icons/icon-192.png',
               './icons/icon-512.png', './icons/icon-512-maskable.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/* network first, so updates arrive when online; cache when offline */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r && r.ok && new URL(e.request.url).origin === location.origin) {
          const copy = r.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return r;
      })
      .catch(() => caches.match(e.request, {ignoreSearch: true})
        .then(m => m || caches.match('./index.html')))
  );
});
