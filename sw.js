// Abre do cache (rápido e offline) e atualiza em segundo plano.
// Se mudar a lista de arquivos, troque a versão.
const CACHE = 'batalha-v3';
const FILES = [
  './', 'manifest.webmanifest',
  'fontes/barlow-latin-500-normal.woff2', 'fontes/barlow-latin-700-normal.woff2',
  'fontes/saira-stencil-one-latin-400-normal.woff2',
  'icones/icone-192.png', 'icones/icone-512.png', 'icones/apple-180.png',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('batalha-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  const fresh = fetch(e.request).then(async r => {
    if (r.ok) await (await caches.open(CACHE)).put(key, r.clone());
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.match(key).then(hit => hit || fresh));
});
