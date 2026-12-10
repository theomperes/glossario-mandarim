// Service worker: permite abrir o glossário sem internet.
// Estratégia "rede primeiro": com internet, sempre pega a versão mais nova publicada;
// sem internet, usa a última cópia salva. O áudio (VoiceRSS) não é guardado.
const CACHE = 'glossario-v10';
const ARQUIVOS = [
  './',
  './index.html',
  './dados/glossario-dados.js',
  './manifest.webmanifest',
  './icones/icone-192.png',
  './icones/icone-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then(resp => {
        if (resp.ok) { const copia = resp.clone(); caches.open(CACHE).then(c => c.put(req, copia)); }
        return resp;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
