const CACHE_NAME = 'english-kids-primary-open-' + self.registration.scope + '-92-v1';
const ASSETS = ['./', './index.html', './manifest.json', './icon-192.svg', './icon-512.svg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => (k.startsWith('english-kids-primary-open-' + self.registration.scope + '-') || k === 'english-kids-primary-preview-v1') && k !== CACHE_NAME).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if(e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  if(e.request.mode === 'navigate'){
    e.respondWith(fetch(e.request).catch(() => caches.open(CACHE_NAME).then(c => c.match('./index.html'))));
    return;
  }
  e.respondWith(caches.open(CACHE_NAME).then(c=>c.match(e.request)).then((cached) => cached || fetch(e.request)));
});
