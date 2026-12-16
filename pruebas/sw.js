/* Zona de pruebas: sirve los candidatos de mundo-mario.js y guardado-sitio.js
   solo a las paginas de /pruebas/. No toca la cache de lo publicado. */
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
var CANDIDATOS = {
  '/mundo-cubos/mundo-mario.js': '/mundo-cubos/pruebas/mundo-mario.js',
  '/mundo-cubos/guardado-sitio.js': '/mundo-cubos/pruebas/guardado-sitio.js'
};
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var u = new URL(req.url);
  var cand = CANDIDATOS[u.pathname];
  if (cand) {
    e.respondWith(fetch(cand + '?t=' + Date.now(), { cache: 'no-store' }));
    return;
  }
  e.respondWith(fetch(req, { cache: 'no-store' }).catch(function () { return fetch(req); }));
});
