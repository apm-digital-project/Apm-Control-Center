// Service worker: aset statis cache-dulu (disegarkan di latar), navigasi jaringan-dulu.
// Permintaan ke Google Apps Script (data, sandi, pembayaran) TIDAK PERNAH di-cache.
const VERSI = 'apm-1.0.0';
const ASET = ['./', './index.html', './offline.html', './css/app.css?v=1.0.0', './js/config.js?v=1.0.0', './js/ikon.js?v=1.0.0', './js/inti.js?v=1.0.0', './js/efek.js?v=1.0.0', './js/admin.js?v=1.0.0', './js/portal.js?v=1.0.0', './js/qrcode.js', './font/inter.woff2', './font/poppins-600.woff2', './font/poppins-700.woff2', './img/icon-192.png', './manifest.json'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSI).then((c) => c.addAll(ASET))); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== VERSI).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('message', (e) => { if (e.data === 'lewati') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;   // GAS & pihak ketiga: langsung ke jaringan
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).catch(() => caches.match('./index.html').then((r) => r || caches.match('./offline.html')))); return; }
  e.respondWith(caches.match(e.request).then((hit) => {
    const jaringan = fetch(e.request).then((r) => { if (r.ok) caches.open(VERSI).then((c) => c.put(e.request, r.clone())); return r; }).catch(() => hit);
    return hit || jaringan;
  }));
});
