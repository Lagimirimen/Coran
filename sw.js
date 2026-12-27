// Tilawa : l'appli s'ouvre même sans internet
const CACHE='tilawa-appli-v1';
const BASE=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(BASE.map(u=>c.add(new Request(u,{cache:'reload'}))))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// Internet d'abord (pour recevoir les mises à jour), sinon la copie gardée sur le téléphone.
// Les sons ne passent pas ici : les sourates téléchargées sont gardées par l'appli elle-même.
self.addEventListener('fetch',e=>{const q=e.request;
  if(q.method!=='GET'||new URL(q.url).origin!==location.origin||q.headers.has('range'))return;
  const reseau=fetch(q).then(async r=>{if(r.status===200){const c=await caches.open(CACHE);await c.put(q,r.clone())}return r});
  e.waitUntil(reseau.catch(()=>{}));
  e.respondWith((async()=>{
    const garde=await caches.match(q,{ignoreSearch:true})||(q.mode==='navigate'?await caches.match('./')||await caches.match('index.html'):null);
    if(!garde)return reseau;
    // connexion très lente : on n'attend pas plus de 3 secondes
    return Promise.race([reseau.then(r=>r.ok?r:garde,()=>garde),new Promise(ok=>setTimeout(()=>ok(garde),3000))]);
  })())});
