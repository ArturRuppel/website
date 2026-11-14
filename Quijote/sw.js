// Keeps the whole book on the device, so it reads without a connection.
// A new build changes CACHE, which installs a fresh copy and drops the old one.
const CACHE = "quijote-c91213d8d2";
const FILES = ["./", "manifest.webmanifest", "icon.png", "v1-6caad21b.json", "v2-6608d87e.json", "v3-7a4c3e56.json", "v4-8f7d7197.json", "v5-5a387dfb.json", "v6-aa132bac.json"];

self.addEventListener("install", (e) =>
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith("quijote-") && k !== CACHE).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
// The page goes network first (so a new build shows up), everything else cache first.
self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  if (request.mode === "navigate") {
    e.respondWith(
      fetch(request)
        .then((r) => {
          if (r.ok) caches.open(CACHE).then((c) => c.put("./", r.clone()));
          return r;
        })
        .catch(() => caches.match("./", { ignoreSearch: true })),
    );
    return;
  }
  e.respondWith(caches.match(request).then((hit) => hit || fetch(request)));
});
