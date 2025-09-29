const CACHE_NAME = "pwa-cache-v2";
const DYNAMIC_CACHE = "pwa-dynamic-v2";

const FILES_TO_CACHE = [
  "/",
  "/index.html",
  "/pages/page1.html",
  "/pages/offline.html",
  "/pages/404.html",
  "/js/index.js",
  "/css/index.css",
  "/css/page1.css",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => {
        console.log("caching...");
        cache.addAll(FILES_TO_CACHE);
      })
      .catch((err) => console.log("Error", err))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME && key !== DYNAMIC_CACHE)
            .map((key) => caches.delete(key))
        )
      )
  );
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((cacheRes) => {
      if (cacheRes) return cacheRes;
      return fetch(event.request)
        .then((fetchRes) => {
          if (fetchRes.status === 404) {
            return caches.match("/pages/404.html");
          }
          return caches.open(DYNAMIC_CACHE).then((cache) => {
            cache.put(event.request.url, fetchRes.clone());
            return fetchRes;
          });
        })
        .catch(() => {
          return caches.match("/pages/offline.html");
        });
    })
  );
});
