const CACHE_NAME = "emarat-guide-v11";
const ASSETS = ["./", "./index.html", "./style.css", "./data.js", "./app.js", "./tools.js", "./community.js", "./map3d.js", "./admin_extras.js", "./extras2.js", "./handover.js"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)).catch(() => {}));
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then((cached) => cached || fetch(e.request).catch(() => cached))
  );
});
