// Creative Universe is a website, not an installable app. For a while (21 Dec 2026) it shipped
// a service worker; this replacement clears that worker's saved files and removes itself from
// any browser that installed it. Safe to delete once old visitors have been back.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('creative-universe-')).map((k) => caches.delete(k))))
      .then(() => self.registration.unregister()),
  );
});
