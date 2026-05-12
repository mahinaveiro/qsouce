const CACHE_NAME = "qsouce-shell-v2";
const APP_SHELL = ["/offline", "/icons/icon.svg"];
const STATIC_PREFIXES = ["/_next/static/", "/icons/"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all([
        ...keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)),
        self.clients.claim(),
      ]),
    ),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  const acceptsHtml = event.request.headers.get("accept")?.includes("text/html");

  if (
    url.pathname.includes("/api/") ||
    url.pathname.includes("/rest/v1/") ||
    url.pathname.endsWith(".pdf") ||
    url.hostname.includes("supabase.co")
  ) {
    return;
  }

  if (event.request.method === "GET" && acceptsHtml) {
    event.respondWith(
      fetch(event.request).catch(() => caches.match("/offline")),
    );
    return;
  }

  if (
    event.request.method === "GET" &&
    url.origin === self.location.origin &&
    STATIC_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))
  ) {
    event.respondWith(
      caches.match(event.request).then((cached) => cached || fetch(event.request)),
    );
  }
});
