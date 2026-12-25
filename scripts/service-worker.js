// The production build supplies CACHE and PRECACHE.
const precachedPaths = new Set(PRECACHE);

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(PRECACHE.map((url) => new Request(url, { cache: 'reload' })));
  })());
});

// Let existing tabs keep their release until they close. The new worker
// activates only after its complete set of assets has been downloaded.
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter((name) => name.startsWith('restovant-pwa-') && name !== CACHE)
      .map((name) => caches.delete(name)));
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match('/index.html')) ?? Response.error();
    }));
    return;
  }

  if (url.search || !precachedPaths.has(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (url.pathname.startsWith('/assets/')) {
      return (await cache.match(request)) ?? fetch(request);
    }
    // Public images and icons retain their URLs between builds.
    try {
      return await fetch(request);
    } catch {
      return (await cache.match(request)) ?? Response.error();
    }
  })());
});
