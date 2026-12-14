// Service worker: only for watch alerts (Web Push). No fetch handler, so page
// loading and the build/version reload work exactly as before.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("push", (e) => {
  let m = {};
  try { m = e.data ? e.data.json() : {}; } catch (err) { m = { title: e.data ? e.data.text() : "" }; }
  // Always show something: iOS drops push access for silent pushes.
  e.waitUntil(self.registration.showNotification(m.title || "Rest is over", {
    body: m.body || "Time for your next set.",
    tag: m.tag || "rest",
    renotify: true,
    icon: "icon.png",
    badge: "icon.png",
    vibrate: [120, 80, 120],
    data: { url: self.registration.scope },
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) if ("focus" in c) return c.focus();
    if (self.clients.openWindow) return self.clients.openWindow(e.notification.data && e.notification.data.url || "./");
  })());
});
