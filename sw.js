/* Network only: do not pin deployments or intercept unrelated sites. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(r, r.mode === 'navigate' ? { cache: 'no-cache' } : undefined));
});
