// Internet bo'lsa, doim yangi fayl olinadi. Internet yo'q yoki juda sekin bo'lsa, saqlangan nusxa ochiladi.
const CACHE = "soglom-hayot-11";
const FILES = ["./", "style.css", "plate.js", "art.js", "app.js", "play.js", "extra.js", "mehr.js", "brain.js", "garden.js", "start.js", "motion.js", "manifest.json", "assets/icon-192.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((names) => Promise.all(names.filter((name) => name.startsWith("soglom-hayot-") && name !== CACHE).map((name) => caches.delete(name)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  const saved = () => caches.open(CACHE).then((cache) => cache.match(request, { ignoreSearch: true })
    .then((hit) => hit || (request.mode === "navigate" ? cache.match("./") : undefined)));
  const network = fetch(request).then((response) => {
    if (response.ok) {
      const copy = response.clone();
      const key = request.mode === "navigate" ? "./" : request.url.split("?")[0];
      event.waitUntil(caches.open(CACHE).then((cache) => cache.put(key, copy)));
    }
    return response;
  });
  const slow = new Promise((resolve) => { setTimeout(() => resolve(saved()), 5000); });
  event.respondWith(
    Promise.race([network, slow.then((hit) => hit || network)])
      .catch(() => saved().then((hit) => hit || Response.error())),
  );
});
