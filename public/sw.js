const CACHE_NAME = "diwa-shell-v3";

const APP_SHELL = [
  "/",
  "/offline.html",
  "/icons/icon.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)),
  );

  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      ),
  );

  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  // Firebase Authentication endpoints must bypass the service worker.
  // This includes Google OAuth redirect handlers and Firebase auth iframes.
  if (
    url.pathname.startsWith("/__/auth/") ||
    url.pathname.startsWith("/__/firebase/")
  ) {
    return;
  }

  // Navigation requests: network first, cache fallback.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(async (response) => {
          // Only cache the actual application homepage.
          // Never cache login, callback, or other navigation responses as "/".
          if (response.ok && url.pathname === "/") {
            const cache = await caches.open(CACHE_NAME);
            await cache.put("/", response.clone());
          }

          return response;
        })
        .catch(async () => {
          const cached = await caches.match("/");

          if (cached) return cached;

          const offline = await caches.match("/offline.html");

          return offline || Response.error();
        }),
    );

    return;
  }

  // Next.js static assets: cache first, then network.
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const fresh = fetch(request).then(async (response) => {
          if (response.ok) {
            const cache = await caches.open(CACHE_NAME);
            await cache.put(request, response.clone());
          }

          return response;
        });

        return cached || fresh;
      }),
    );
  }
});
