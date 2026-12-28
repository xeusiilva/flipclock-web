/* Flip Clock Online — Workstation Pro | Service Worker (Network-First HTML / SWR assets) */
const CACHE_NAME = 'flipclock-web-v21';

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './js/i18n.js',
  './js/app.js',
  './js/audio.js',
  './js/world-clock.js',
  './js/wake-lock.js',
  './js/scenes.js',
  './js/stats.js',
  './assets/favicon.svg',
  './manifest.webmanifest',
  './assets/icon-192.png',
  './assets/icon-512.png'
];

const BYPASS_HOSTS = new Set([
  'api.open-meteo.com'
]);

const FONT_HOSTS = new Set([
  'fonts.googleapis.com',
  'fonts.gstatic.com'
]);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') return;
  if (BYPASS_HOSTS.has(url.hostname)) return;

  const isSameOrigin = url.origin === self.location.origin;
  const isGoogleFont = FONT_HOSTS.has(url.hostname);
  if (!isSameOrigin && !isGoogleFont) return;

  // Navegação HTML e código core (JS/CSS): network-first para manter versões sincronizadas pós-deploy
  const isCoreAsset = request.mode === 'navigate'
    || (isSameOrigin && (request.destination === 'script' || request.destination === 'style'));
  if (isCoreAsset) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        try {
          const networkResponse = await fetch(request, { cache: 'no-cache' });
          if (networkResponse && networkResponse.ok) {
            cache.put(request, networkResponse.clone()).catch(() => {});
            if (request.mode === 'navigate') {
              cache.put('./index.html', networkResponse.clone()).catch(() => {});
            }
            return networkResponse;
          }
        } catch {}
        return (await cache.match(request))
          || (request.mode === 'navigate' ? await cache.match('./index.html') : null)
          || new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
      })
    );
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request);

      const networkFetch = fetch(request)
        .then((response) => {
          if (response && (response.ok || response.type === 'opaque')) {
            cache.put(request, response.clone()).catch(() => {});
          }
          return response;
        })
        .catch(() => null);

      if (cached) {
        event.waitUntil(networkFetch);
        return cached;
      }

      const networkResponse = await networkFetch;
      if (networkResponse) return networkResponse;

      if (request.mode === 'navigate') {
        const fallback = await cache.match('./index.html');
        if (fallback) return fallback;
      }

      return new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
    })
  );
});
