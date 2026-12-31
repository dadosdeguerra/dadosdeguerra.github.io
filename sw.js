// Funciona offline e se atualiza sozinho.
// Troque a versão a cada publicação: é isso que avisa os celulares.
// Use o mesmo número em "Versão", no fim do index.html (1.001, 1.002, 1.003...).
const CACHE = 'batalha-1.004';
const FILES = [
  './', 'manifest.webmanifest',
  'fontes/barlow-latin-300-normal.woff2',
  'fontes/barlow-latin-500-normal.woff2', 'fontes/barlow-latin-700-normal.woff2',
  'fontes/saira-stencil-one-latin-400-normal.woff2',
  'icones/icone-192.png', 'icones/icone-512.png', 'icones/apple-180.png',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('batalha-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.mode !== 'navigate') {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
    return;
  }
  // Página: tenta a rede sem cache; se falhar ou passar de 2,5 s, usa a cópia guardada.
  const fresh = fetch(e.request.url, {cache: 'no-store'}).then(async r => {
    if (!r.ok) throw new Error(r.status);
    await (await caches.open(CACHE)).put('./', r.clone());
    return r;
  });
  const saved = () => caches.match('./');
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(Promise.race([
    fresh.catch(async () => (await saved()) || fetch(e.request)),
    new Promise(r => setTimeout(r, 2500)).then(async () => (await saved()) || fresh),
  ]));
});
