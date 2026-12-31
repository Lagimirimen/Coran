/* Tilawa : en ligne, on prend toujours la dernière version ; sans internet, la copie enregistrée */
const CACHE = 'tilawa-maj-1';
const BASE = ['./', 'manifest.json', 'icon-192.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c =>
    Promise.all(BASE.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))));
});

self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const r = e.request, url = new URL(r.url);
  if (r.method !== 'GET' || !url.protocol.startsWith('http')) return;
  if (r.headers.has('range') || r.destination === 'audio' || url.pathname.endsWith('.mp3')) return;
  const ici = url.origin === location.origin;
  if (!ici && !['script', 'style', 'font', 'image'].includes(r.destination)) return;
  const page = r.mode === 'navigate';
  const cle = page ? './' : r;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const rep = await (ici ? fetch(r.url, { cache: 'no-cache' }) : fetch(r));
      if (rep.ok || rep.type === 'opaque') cache.put(cle, rep.clone()).catch(() => {});
      return rep;
    } catch (err) {
      const garde = await cache.match(cle) || await caches.match(r);
      if (garde) return garde;
      throw err;
    }
  })());
});
