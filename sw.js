/* Tilawa : toujours la dernière version quand il y a internet, la copie gardée sinon */
const CACHE = 'tilawa-page';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  // seulement les fichiers du site : l'audio et les autres sites ne changent pas
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin || r.headers.has('range')) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const rep = await fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' });
      if (rep.status === 200) e.waitUntil(c.put(r, rep.clone()));
      return rep;
    } catch (err) {
      const garde = await c.match(r, { ignoreSearch: true });
      if (garde) return garde;
      throw err;
    }
  })());
});
