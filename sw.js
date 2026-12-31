/* Abre la app sin conexión: primero intenta la red y, si tarda, usa la última copia */
const C = 'gastos-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), fuente = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !fuente) || u.pathname.endsWith('servidor.txt')) return;
  e.respondWith((async () => {
    const c = await caches.open(C), hay = await c.match(e.request);
    if (fuente && hay) return hay;
    const red = fetch(e.request, fuente ? {} : { cache:'no-cache' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!hay) return red;
    red.catch(() => {}); return Promise.race([red.catch(() => hay), new Promise(s => setTimeout(() => s(hay), 2500))]);
  })());
});
