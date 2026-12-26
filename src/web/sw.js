// Rede primeiro: quem está conectado sempre recebe a versão nova. Sem internet, abre a última página guardada.
const N = 'blowfly-1';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(N).then(c => c.add('/')).catch(() => { })); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== N).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || e.request.mode !== 'navigate' || u.origin !== location.origin || u.pathname !== '/') return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(N).then(q => q.put('/', c))); } return r; }).catch(async () => await caches.match('/') || Response.error()));
});
