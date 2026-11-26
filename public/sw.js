// Push notifications only. Deliberately no fetch handler, so nothing private is ever cached.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data?.json() ?? {}; } catch { /* show the generic notification */ }
  const url = typeof data.url === "string" ? data.url : "/";
  event.waitUntil(self.registration.showNotification(data.title || "Duet", {
    body: data.body || "",
    icon: "/icon-192.png",
    tag: url.startsWith("/reminders?") ? url : undefined,
    data: { url },
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/", self.location.origin);
  const url = target.origin === self.location.origin ? target.href : self.location.origin;
  event.waitUntil((async () => {
    const [client] = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    if (!client) return self.clients.openWindow(url);
    await client.focus();
    return client.navigate(url).catch(() => self.clients.openWindow(url));
  })());
});
