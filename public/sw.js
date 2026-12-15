const CACHE_NAME = "dapurremaja-pwa-v4";
const STATIC_ASSETS = [
  "/manifest.webmanifest",
  "/drlogo.svg",
  "/icon-192.png",
  "/favicon-48x48.png",
];

const isDevelopment =
  self.location.hostname === "localhost" ||
  self.location.hostname === "127.0.0.1" ||
  self.location.port !== "";

self.addEventListener("install", (event) => {
  self.skipWaiting();
  if (!isDevelopment) {
    event.waitUntil(
      caches
        .open(CACHE_NAME)
        .then((cache) => cache.addAll(STATIC_ASSETS))
        .catch(() => {})
    );
  }
});

self.addEventListener("fetch", (event) => {
  if (isDevelopment) {
    return;
  }

  if (event.request.method !== "GET") {
    return;
  }

  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) {
    return;
  }

  const acceptHeader = event.request.headers.get("accept") || "";
  // Never cache HTML documents, RSC payloads, or API responses
  if (
    event.request.mode === "navigate" ||
    event.request.destination === "document" ||
    acceptHeader.includes("text/html") ||
    event.request.headers.get("rsc") === "1" ||
    requestUrl.searchParams.has("_rsc") ||
    requestUrl.pathname === "/" ||
    requestUrl.pathname.startsWith("/api/") ||
    requestUrl.pathname.includes("/sw.js")
  ) {
    return;
  }

  // Cache-first for immutable build assets (/ _next/static), icons & fonts (great for 3G)
  const isImmutableAsset =
    requestUrl.pathname.startsWith("/_next/static/") ||
    requestUrl.pathname.startsWith("/icon") ||
    requestUrl.pathname.startsWith("/favicon") ||
    requestUrl.pathname.startsWith("/apple-icon") ||
    requestUrl.pathname === "/drlogo.svg" ||
    requestUrl.pathname === "/manifest.webmanifest" ||
    event.request.destination === "font";

  if (isImmutableAsset) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(event.request).then((cached) => {
          if (cached) return cached;
          return fetch(event.request).then((response) => {
            if (response.ok && response.type === "basic") {
              cache.put(event.request, response.clone());
            }
            return response;
          });
        })
      )
    );
    return;
  }

  // Other same-origin static files: stale-while-revalidate via cache, else network
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request);
    })
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names.map((name) => (name !== CACHE_NAME ? caches.delete(name) : false))
        )
      )
      .then(() => self.clients.claim())
  );
});
