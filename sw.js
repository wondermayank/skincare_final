/* ===========================================================
   SERVICE WORKER — Care Helper
   Cache-first for the static app shell (pages, CSS, JS, DBs),
   so the planner works offline once visited. The /api/chat
   endpoint is explicitly NEVER cached — that always needs a
   live network round-trip to Groq.

   Bump CACHE_VERSION whenever any cached file changes, so
   returning visitors get the update instead of a stale cache.
   =========================================================== */

const CACHE_VERSION = "care-helper-v5";

const PRECACHE_URLS = [
  "index.html",
  "dashboard.html",
  "products.html",
  "ingredients.html",
  "colors.html",
  "progress.html",
  "404.html",
  "style.css",
  "icons.js",
  "store.js",
  "theme.js",
  "ui.js",
  "hero-560.webp",
  "hero-860.webp",
  "nav.js",
  "kit.js",
  "onboarding.js",
  "home.js",
  "quiz.js",
  "dashboard.js",
  "routine-engine.js",
  "tiny-ai.js",
  "progress-store.js",
  "db-skin-types.js",
  "db-skin-issues.js",
  "db-unsuitable-items.js",
  "db-skin-products.js",
  "db-hair-types.js",
  "db-hair-products.js",
  "db-bath-products.js",
  "db-personal-care.js",
  "db-makeup-products.js",
  "db-makeup-tutorials.js",
  "db-preferences.js",
  "db-ingredients.js",
  "db-colors.js",
  "manifest.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(PRECACHE_URLS)).catch(() => {
      // if precaching fails (e.g. offline install), don't block activation —
      // the runtime cache-as-you-go fetch handler below still works
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Never intercept the AI proxy — always go live to the network.
  if (url.pathname.startsWith("/api/")) return;

  // Only handle same-origin GET requests; let everything else (POST, cross-origin) pass through.
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => caches.match("404.html"));
    })
  );
});
