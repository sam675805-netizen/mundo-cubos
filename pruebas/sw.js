/* Zona de pruebas: sirve mundo-mario.js candidato solo a las paginas de /pruebas/.
   No toca la cache de lo publicado (app-v8xx) ni ninguna ruta del sitio. */
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var u = new URL(req.url);
  if (u.pathname === '/mundo-cubos/mundo-mario.js') {
    /* candidato: siempre de la red, sin cache */
    e.respondWith(fetch('/mundo-cubos/pruebas/mundo-mario.js?v=' + Date.now(), { cache: 'no-store' }));
    return;
  }
  /* el resto igual que siempre, sin cache para que la prueba vea lo vivo */
  e.respondWith(fetch(req, { cache: 'no-store' }).catch(function () { return fetch(req); }));
});
