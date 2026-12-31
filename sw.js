/* Offline cache. Bump VERSION on every content release so phones pick up changes. */
const VERSION = "ncc-v0.3.1";
const FILES = [
  "./", "index.html", "css/app.css", "js/app.js", "js/calculators.js", "js/firebase-config.js", "js/content-sync.js", "js/analytics.js",
  "content/modules.js", "content/quiz.js", "content/algorithms.js",
  "manifest.webmanifest", "fonts/mukta-400.woff2", "fonts/mukta-600.woff2", "fonts/mukta-800.woff2", "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Cache first (fast on slow networks), then refresh the cache in the background. */
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(VERSION).then((cache) =>
      cache.match(req, { ignoreSearch: true }).then((hit) => {
        const net = fetch(req).then((res) => { if (res && res.ok) cache.put(req, res.clone()); return res; }).catch(() => hit);
        return hit || net;
      })
    )
  );
});
