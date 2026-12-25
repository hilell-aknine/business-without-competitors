/**
 * Service worker of the library. Sits at the site root so its scope is the whole site.
 *
 * The one rule: the network comes first for everything that can change (pages,
 * scripts, styles). The cache is only a fallback for no connection, so a new
 * deploy never leaves old JS in front of a learner, with or without a version bump.
 *
 * Never cached, never even intercepted: Supabase and every other origin, anything
 * that is not a GET, /api/, admin pages, requests carrying Authorization, Range.
 */
const CACHE_VERSION = 'v1';
const CODE_CACHE = 'library-code-' + CACHE_VERSION;    // pages, JS, CSS
const IMAGE_CACHE = 'library-images-' + CACHE_VERSION; // images, fonts
const IMAGE_LIMIT = 120;

const SCOPE = new URL(self.registration.scope);
const CODE_RE = /\.(js|mjs|css|webmanifest)$/i;
const IMAGE_RE = /\.(png|jpe?g|gif|svg|webp|avif|ico|woff2?|ttf|otf)$/i;

const OFFLINE_HTML = '<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="UTF-8">' +
  '<meta name="viewport" content="width=device-width, initial-scale=1"><title>אין חיבור · הספרייה</title>' +
  '<style>body{margin:0;min-height:100vh;display:grid;place-content:center;text-align:center;padding:24px;' +
  'background:#e4ded5;color:#161d21;font-family:Heebo,system-ui,sans-serif}button{font:inherit;font-weight:700;' +
  'border:0;border-radius:999px;padding:12px 28px;background:#C4521F;color:#fff}</style></head><body>' +
  '<h1>אין כרגע חיבור לאינטרנט</h1><p>כשהחיבור יחזור אפשר להמשיך מאותה נקודה.</p>' +
  '<p><button onclick="location.reload()">לנסות שוב</button></p></body></html>';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((k) => k.startsWith('library-') && k !== CODE_CACHE && k !== IMAGE_CACHE)
        .map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function store(cacheName, key, response, limit) {
  if (!response || response.status !== 200 || response.type !== 'basic') return Promise.resolve();
  if (/no-store|private/i.test(response.headers.get('cache-control') || '')) return Promise.resolve();
  const copy = response.clone();
  return caches.open(cacheName).then((cache) => cache.put(key, copy).then(() => {
    if (!limit) return;
    return cache.keys().then((keys) =>
      Promise.all(keys.slice(0, Math.max(0, keys.length - limit)).map((k) => cache.delete(k))));
  })).catch(() => {});
}

function networkFirst(event, key, init, offline) {
  const request = event.request;
  return fetch(request, init).then((response) => {
    event.waitUntil(store(CODE_CACHE, key, response));
    return response;
  }).catch(() => caches.match(key, { cacheName: CODE_CACHE }).then((hit) => hit || offline()));
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  if (request.headers.has('range') || request.headers.has('authorization')) return;

  const url = new URL(request.url);
  if (url.origin !== SCOPE.origin || !url.pathname.startsWith(SCOPE.pathname)) return;
  const path = url.pathname.slice(SCOPE.pathname.length);
  if (/^(api|auth|rest|functions|supabase)(\/|$)/i.test(path)) return;
  if (/(^|\/)admin/i.test(path)) return;

  if (request.mode === 'navigate') {
    // The key drops the query string: a login or reset link can carry a token in it.
    event.respondWith(networkFirst(event, url.origin + url.pathname, { cache: 'no-cache' },
      () => new Response(OFFLINE_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
    return;
  }

  if (CODE_RE.test(path)) {
    // no-cache: revalidate with the server, so the browser's own HTTP cache cannot serve old code.
    event.respondWith(networkFirst(event, request.url, { cache: 'no-cache' }, () => Response.error()));
    return;
  }

  if (IMAGE_RE.test(path)) {
    event.respondWith(caches.match(request, { cacheName: IMAGE_CACHE }).then((hit) => {
      const fresh = fetch(request).then((response) => {
        event.waitUntil(store(IMAGE_CACHE, request.url, response, IMAGE_LIMIT));
        return response;
      }).catch(() => hit || Response.error());
      if (hit) event.waitUntil(fresh);
      return hit || fresh;
    }));
  }
});
