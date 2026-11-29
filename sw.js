/**
 * Production Cache-First Service Worker for gvara.site.
 * Pre-caches static shell assets, purges outdated caches on activate,
 * and explicitly bypasses non-GET and external form submission requests.
 */

const CACHE_VERSION = "gvara-ict-v1.0.0";

const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/tokens.css",
  "./css/base.css",
  "./css/layout.css",
  "./css/components.css",
  "./js/config.js",
  "./js/state.js",
  "./js/validators.js",
  "./js/api.js",
  "./js/ui.js",
  "./js/main.js"
];

const BYPASS_HOSTS = [
  "script.google.com",
  "script.googleusercontent.com",
  "docs.google.com"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter((name) => name !== CACHE_VERSION)
            .map((obsoleteName) => caches.delete(obsoleteName))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Never intercept POST, PUT, PATCH, DELETE, or other non-GET requests
  if (request.method !== "GET") {
    return;
  }

  let requestUrl;
  try {
    requestUrl = new URL(request.url);
  } catch {
    return;
  }

  // Bypass unsupported schemes (e.g., chrome-extension:) and external API/form hosts
  if (requestUrl.protocol !== "http:" && requestUrl.protocol !== "https:") {
    return;
  }

  if (BYPASS_HOSTS.includes(requestUrl.hostname)) {
    return;
  }

  const isSameOrigin = requestUrl.origin === self.location.origin;
  const isGoogleFont =
    requestUrl.hostname === "fonts.googleapis.com" ||
    requestUrl.hostname === "fonts.gstatic.com";

  if (!isSameOrigin && !isGoogleFont) {
    return;
  }

  // Cache-First strategy with safe runtime caching and offline navigation fallback
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(request)
        .then((networkResponse) => {
          const canCache =
            networkResponse &&
            networkResponse.status === 200 &&
            (networkResponse.type === "basic" || isGoogleFont);

          if (canCache) {
            const responseCopy = networkResponse.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, responseCopy));
          }

          return networkResponse;
        })
        .catch(() => {
          if (request.mode === "navigate") {
            return caches.match("./index.html");
          }
          return new Response("", { status: 503, statusText: "Offline" });
        });
    })
  );
});
