// MAGB Offline Service Worker (magb-exec-v2.2.176)
const CACHE_NAME = 'magb-exec-v2.2.176';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css?v=2.2.176',
  './styles-v2.css?v=2.2.176',
  './js/core.js?v=2.2.176',
  './js/views.js?v=2.2.176',
  './js/modals-ai.js?v=2.2.176',
  './js/ops-tasks.js?v=2.2.176',
  './js/firebase.js?v=2.2.176',
  './js/switchboard-v2.js?v=2.2.176',
  './icons/exec-icon-192.png',
  './icons/exec-icon-512.png?v=2.2.176',
  './icons/slime_gb.png?v=2.2.176',
  './icons/slime_sw.png?v=2.2.176',
  './icons/slime_rgb.png?v=2.2.176',
  './icons/slime_atc.png?v=2.2.176',
  './icons/slime_sumerian.png?v=2.2.176',
  './manifest.webmanifest'
];
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((c) => Promise.allSettled(CORE_ASSETS.map((u) => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = req.url || '';
  if (url.includes('script.google.com') || url.includes('script.googleusercontent.com') || url.includes('accounts.google.com') || url.includes('firestore.googleapis.com') || url.includes('fcmregistrations.googleapis.com') || url.includes('fcm.googleapis.com') || url.includes('firebaseinstallations.googleapis.com') || url.includes('identitytoolkit.googleapis.com') || url.includes('securetoken.googleapis.com')) return;
  const isCodeOrDoc = req.mode === 'navigate' || /\.(js|css|html|webmanifest)(\?|$)/i.test(url);
  if (isCodeOrDoc) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) { const cp = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(req, cp)); }
          return res;
        })
        .catch(() => caches.match(req).then((m) => m || caches.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? caches.match('./index.html') : undefined)))
    );
    return;
  }
  event.respondWith(caches.match(req).then((cached) => {
    const net = fetch(req).then((res) => {
      if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(req, cp)); }
      return res;
    }).catch(() => cached);
    return cached || net;
  }));
});
