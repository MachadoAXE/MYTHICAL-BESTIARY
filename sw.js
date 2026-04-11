/* ============================================================
   SERVICE WORKER — Mythical Bestiary offline cache
   ============================================================ */

const CACHE = "mb-v2";

const PRECACHE = [
  "/",
  "/index.html",
  "/style.css",
  "/manifest.json",
  "/data/creatures.json",
  "/script/main.js",
  "/script/state.js",
  "/script/data.js",
  "/script/audio.js",
  "/script/images.js",
  "/script/achievements.js",
  "/script/discovery.js",
  "/script/favorites.js",
  "/script/modal.js",
  "/script/cards.js",
  "/script/filters.js",
  "/script/map.js",
  "/script/router.js",
  "/script/theme.js",
  "/script/compare.js",
  "/script/quiz.js",
  "/script/i18n.js",
  "/images/baba_yaga.webp",
  "/images/banshee.webp",
  "/images/chupacabra.webp",
  "/images/curupira.webp",
  "/images/iara.webp",
  "/images/kappa.webp",
  "/images/kraken.webp",
  "/images/roc.webp",
  "/images/siren.webp",
  "/images/wendigo.webp",
  "/images/werewolf.webp",
  "/images/yeti.webp",
];

// Install: precache all static assets
self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(PRECACHE))
  );
  self.skipWaiting();
});

// Activate: clean old caches
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch: cache-first for local assets, network-first for CDN (Leaflet, fonts)
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);

  // CDN resources: network-first, fallback to cache
  if (url.hostname !== self.location.hostname) {
    e.respondWith(
      fetch(e.request)
        .then(res => {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
          return res;
        })
        .catch(() => caches.match(e.request))
    );
    return;
  }

  // Local assets: cache-first
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(res => {
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone));
        return res;
      });
    })
  );
});
