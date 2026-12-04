const CACHE_VERSION = 'hydrated-v3.4.0';
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const RUNTIME_CACHE = `${CACHE_VERSION}-runtime`;

const STATIC_ASSETS = ['/', '/offline/', '/favicon.svg', '/manifest.json', '/robots.txt'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) => key.startsWith('hydrated-') && key !== STATIC_CACHE && key !== RUNTIME_CACHE,
            )
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip cross-origin and API requests (they have their own caching).
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  // Navigations: stale-while-revalidate (NET-08). A cached page renders
  // INSTANTLY on repeat visits while the network refresh happens in the
  // background. Safe because every asset URL is content-addressed or
  // build-versioned — a cached page can only reference assets from its
  // own build (the 2026-11-20 stale-WASM incident cannot recur). First
  // visits and offline fallbacks still come from the network.
  if (request.mode === 'navigate' || request.destination === 'document') {
    const refresh = fetch(request)
      .then((response) => {
        const copy = response.clone();
        caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
        return response;
      })
      .catch(() => undefined);

    event.respondWith(
      caches
        .match(request)
        .then((cached) => {
          if (cached) {
            refresh.then((fresh) => {
              if (fresh && fresh.ok && fresh.url === request.url) {
                caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, fresh.clone()));
              }
            });
            return cached;
          }
          return refresh.then((fresh) => fresh || caches.match('/offline/'));
        })
        .catch(() => caches.match('/offline/')),
    );
    return;
  }

  // Cache-first for static assets (_astro, wasm, fonts, images).
  if (
    url.pathname.startsWith('/_astro/') ||
    url.pathname.startsWith('/wasm/') ||
    url.pathname.startsWith('/images/') ||
    url.pathname.startsWith('/fonts/') ||
    url.pathname.startsWith('/og-images/') ||
    request.destination === 'style' ||
    request.destination === 'script' ||
    request.destination === 'font'
  ) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            const copy = response.clone();
            caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
            return response;
          }),
      ),
    );
    return;
  }
});
