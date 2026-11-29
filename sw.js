const CACHE = 'apex-v19', PAGE = './index.html';
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.add(PAGE)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('apex-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  const path = new URL(e.request.url).pathname, root = new URL('./', self.location).pathname;
  if (path !== root && path !== root + 'index.html') return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(PAGE, copy)).catch(() => {})); }
    return res;
  }).catch(async () => (await caches.match(PAGE)) || Response.error()));
});