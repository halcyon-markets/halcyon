/* Halcyon service worker. It only makes the app installable and quick to reopen:
   - pages: network first, the last copy if offline
   - hashed bundle chunks (c-XXXXXXXX.js): cache first, they never change
   - everything else (prices, RPCs, Hyperliquid, LI.FI, wallet.js): straight to the network, never cached */
const V = '__VERSION__';
const CACHE = 'halcyon-' + V;
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['/'])).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('halcyon-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then((res) => { const cp = res.clone(); caches.open(CACHE).then((c) => c.put('/', cp)); return res; }).catch(() => caches.match('/')));
    return;
  }
  if (/\/assets\/c-[A-Z0-9]{8}\.js$/.test(u.pathname) || /\/icons\//.test(u.pathname)) {
    e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(r, cp)); } return res; })));
  }
});
