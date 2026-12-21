// Wandering service worker (ADR 0019): static files only, never data.
const CACHE = 'wandering-static-v1';
const BASE = "/creative-universe/demos/wandering";
const STATIC = [BASE + '/_expo/static/', BASE + '/assets/', BASE + '/icons/'];
const FILES = [BASE + '/sql-wasm.wasm', BASE + '/maplibre-gl-worker.mjs', BASE + '/favicon.ico'];

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Only this site's own build files. Pages, the API, storage links and map tiles go to the network.
  if (url.origin !== self.location.origin || url.search) return;
  const isStatic = STATIC.some((p) => url.pathname.startsWith(p)) || FILES.includes(url.pathname);
  if (!isStatic) return;
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok && res.type === 'basic') cache.put(req, res.clone());
      return res;
    }),
  );
});
