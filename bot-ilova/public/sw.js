// Bu manzilda ilgari sayt turgan va o'z nusxasini telefonda saqlagan. Bu fayl eski nusxani olib tashlaydi.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name.startsWith("soglom-hayot-")) await caches.delete(name);
    await self.registration.unregister();
    for (const client of await self.clients.matchAll({ type: "window" })) client.navigate(client.url);
  })());
});
