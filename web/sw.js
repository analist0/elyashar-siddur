/* סידור כוונות אלישר · offline. The app shell is cached on install; pages and
   files are served from the cache first and refreshed in the background, so a
   synagogue without signal still opens the siddur. The sync API is never cached. */
const CACHE = 'elyashar-siddur-v1';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'og-cover.jpg', 'icons/icon-192.png', 'icons/icon-512.png',
  'next/next.css', 'next/boot.js', 'next/library.js', 'next/engine.js', 'next/app.js', 'next/studio.js', 'next/sync.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/api/')) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true });
    const fresh = fetch(req).then(r => { if (r.ok && r.type === 'basic') c.put(req, r.clone()); return r; }).catch(() => null);
    if (hit) { e.waitUntil(fresh); return hit; }
    return (await fresh) || (req.mode === 'navigate' ? c.match('index.html') : Response.error());
  }));
});
