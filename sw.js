/* Asientos de cuotas · service worker. Subir VERSION en cada versión nueva. */
var VERSION = '1.2.0';
var CACHE = 'ac-asientos-' + VERSION;
var ARCHIVOS = ['./', 'index.html', 'manifest.webmanifest', 'luilab-firma.js', 'xlsx.full.min.js',
  'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARCHIVOS); }));
});
self.addEventListener('message', function (e) { if (e.data === 'saltar') self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  // solo borra cachés propias de esta app (prefijo ac-asientos-); nunca las de otras apps del mismo dominio
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('ac-asientos-') === 0 && k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(function (hit) {
    return hit || fetch(r).then(function (resp) {
      if (resp && resp.ok) { var copia = resp.clone(); caches.open(CACHE).then(function (c) { c.put(r, copia); }); }
      return resp;
    }).catch(function () { return r.mode === 'navigate' ? caches.match('index.html') : Response.error(); });
  }));
});
