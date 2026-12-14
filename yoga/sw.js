// YogaPro + TaiChiPro offline cache. Bump VER when the apps change.
const VER = 'yoga-v3';
const CORE = ['./', './index.html', './YogaPro.html', './TaiChiPro.html', './yogapro.webmanifest', './taichipro.webmanifest',
  './yoga.webmanifest', './yoga-192.png', './yoga-512.png', './yogapro-192.png', './yogapro-512.png', './taichipro-192.png', './taichipro-512.png'];
const RUNTIME = /cdn\.jsdelivr\.net\/npm\/@mediapipe|storage\.googleapis\.com\/mediapipe-models|fonts\.(googleapis|gstatic)\.com/;
self.addEventListener('install', e => { e.waitUntil(caches.open(VER).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    // App pages: network first (get updates), fall back to the saved copy when offline.
    e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(VER).then(x => x.put(r, c)); } return res; })
      .catch(() => caches.match(r, {ignoreSearch: true}).then(m => m || caches.match('./index.html'))));
  } else if (RUNTIME.test(r.url)) {
    // Body tracker, wasm and fonts: cache first — they never change for a given version.
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(VER).then(x => x.put(r, c)); } return res; })));
  }
});
