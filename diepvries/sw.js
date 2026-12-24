const CACHE = 'diepvries-v3';
const FILES = ['./', 'styles.css', 'config.js', 'kennis.js', 'recepten.js', 'opslag.js', 'app.js', 'manifest.webmanifest',
  'img/binnen.webp', 'img/deur-binnen.webp', 'img/deur-buiten.webp', 'img/icoon-192.png', 'vendor/figtree.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('diepvries') && k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
// Eerst het net (zo zijn updates er meteen), zonder verbinding de bewaarde versie.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const k = r.clone(); caches.open(CACHE).then(c => c.put(e.request, k)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
