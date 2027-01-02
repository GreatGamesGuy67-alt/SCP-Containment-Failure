/*=========================================================*/
/*=========[ SERVICE WORKER: SITE-19 SCP 3D PWA ]==========*/
/*=========================================================*/

const CACHE_NAME = "site19-scp-cache-v6";

// Core files at root, site/, assets/, and external_/ to pre-cache
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./site/script.js",
  "./site/maps/CDCZ.js",
  "./external_/cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js",
  "./assets/wall.png",
  "./assets/glass.png",
  "./site/maps/CDCZ.js",
  "./site/maps/Sector1.js",
  "./site/maps/Sector2.js",
  "./site/maps/Sector3.js",
  "./site/maps/elevator.js",
  "./assets/grate_catwalk.png",
  "./assets/ceiling.png"
];

// Install: pre-cache core assets (safely ignores any optional missing file)
self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(PRECACHE_URLS.map((url) => cache.add(url)))
    )
  );
});

// Activate: remove old cache versions
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Fetch: Network-First with offline cache fallback to root index.html
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return networkResponse;
      })
      .catch(async () => {
        const cached = await caches.match(event.request);
        if (cached) return cached;

        // If navigating offline, serve root index.html
        if (event.request.mode === "navigate") {
          return caches.match("./index.html");
        }
      })
  );
});
