const SHELL = 'anatomi-shell-v1', DATA = 'anatomi-data-v1';
const FILES = ['./', 'index.html', 'app.js', 'manifest.webmanifest', 'data/meta.json', 'icons/icon-192.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== SHELL && k !== DATA).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.includes('/data/glb/')) {
    // model 3D: ambil dari cache dulu, simpan saat pertama diunduh
    e.respondWith(caches.open(DATA).then((c) => c.match(e.request).then((r) => r || fetch(e.request).then((res) => { if (res.ok) c.put(e.request, res.clone()); return res; }))));
  } else {
    // tampilan aplikasi: coba jaringan dulu agar pembaruan langsung masuk, cadangan dari cache
    e.respondWith(fetch(e.request).then((res) => { if (res.ok) caches.open(SHELL).then((c) => c.put(e.request, res.clone())); return res; }).catch(() => caches.match(e.request)));
  }
});
