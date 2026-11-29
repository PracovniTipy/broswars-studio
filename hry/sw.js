/* BrosWars Games – offline úvodní stránka a rychlé načítání.
   Při každé úpravě webu zvyš číslo verze (build.js to dělá sám). */
const VERSION = 'bwg-81377dbbc4';
const SHELL = ['./', 'index.html', 'offline.html', 'about.html', 'config.js', 'games.js',
  'assets/style.css', 'assets/app.js', 'assets/home.js', 'assets/play.js', 'assets/og.jpg', 'assets/studio-emblem.png',
  'assets/fonts/lilita-one-latin-400-normal.woff2', 'assets/fonts/nunito-latin-800-normal.woff2', 'assets/fonts/nunito-latin-900-normal.woff2',
  'assets/icons/icon-192.png', 'assets/icons/icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== location.origin) return;
  const path = url.pathname;
  if (path.includes('/games/')) return;                       // hry se načítají vždy ze sítě
  if (req.mode === 'navigate' || /\/(config|games)\.js$/.test(path)) {   // stránky a seznam her: nejdřív síť
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); return r; })
      .catch(() => caches.match(req).then(r => r || (req.mode === 'navigate' ? caches.match('offline.html') : undefined))));
    return;
  }
  if (path.includes('/assets/') || path.includes('/covers/')) {  // obrázky a styly: z mezipaměti, na pozadí obnovit
    e.respondWith(caches.match(req).then(hit => {
      const net = fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); } return r; }).catch(() => hit);
      return hit || net;
    }));
  }
});
