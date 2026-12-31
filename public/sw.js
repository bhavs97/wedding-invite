const CACHE_NAME = 'wedding-invite-media-v1';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('wedding-invite-media-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

function isCacheableAsset(url) {
  const isGoogleFont =
    url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (isGoogleFont) return true;
  if (url.origin !== self.location.origin) return false;
  return /\.(?:jpe?g|png|webp|svg|woff2?|mp3)$/i.test(url.pathname);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  // Never intercept byte-range media requests; let the browser stream MP3 natively.
  if (request.headers.has('range')) return;

  const url = new URL(request.url);
  if (!isCacheableAsset(url)) return;

  // Cache-first for high-res images, monogram, audio, and fonts.
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          // Only store complete 200 OK (or opaque Google Fonts) responses.
          if (response.status === 200 || response.type === 'opaque') {
            cache.put(request, response.clone()).catch(() => {});
          }
          return response;
        });
      })
    )
  );
});
