const CACHE_NAME = 'chord-snap-cache-v5';
const CACHE_PREFIX = 'chord-snap-cache-';
const REPO_SCOPE = '/chord-snap/';

const ASSETS = [
  '/chord-snap/',
  '/chord-snap/index.html',
  '/chord-snap/manifest.json?v=5',
  '/chord-snap/style.css?v=5',
  '/chord-snap/script.js?v=5',
  '/chord-snap/icons/icon-192.png?v=5',
  '/chord-snap/icons/icon-512.png?v=5'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(REPO_SCOPE)) return;

  // Network-first so new deployments always show up right away, with offline cache fallback
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() =>
        caches.match(event.request).then((cached) => {
          if (cached) return cached;
          return caches.match('/chord-snap/index.html').then((fallback) => fallback || caches.match('/chord-snap/'));
        })
      )
  );
});
