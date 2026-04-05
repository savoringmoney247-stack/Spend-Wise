/**
 * SpendWise Service Worker
 * Strategy: Cache-First for assets, Network-First for HTML
 * Supports: Offline, Background Sync, Push (stub), Update flow
 */

const APP_NAME   = 'SpendWise';
const CACHE_VER  = 'v1.0.0';
const STATIC_CACHE  = `${APP_NAME}-static-${CACHE_VER}`;
const DYNAMIC_CACHE = `${APP_NAME}-dynamic-${CACHE_VER}`;
const FONT_CACHE    = `${APP_NAME}-fonts-${CACHE_VER}`;

// ── Assets to pre-cache on install ──────────────────────────────────────────
const PRECACHE_URLS = [
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

// ── External CDN assets to cache on first use ────────────────────────────────
const FONT_ORIGINS = [
  'https://fonts.googleapis.com',
  'https://fonts.gstatic.com',
];

const CDN_ORIGINS = [
  'https://cdn.jsdelivr.net',
  'https://cdnjs.cloudflare.com',
  'https://unpkg.com',
];

// ── Offline fallback page (inline) ───────────────────────────────────────────
const OFFLINE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<meta name="theme-color" content="#0a0c1e"/>
<title>SpendWise — Offline</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{background:#060810;color:#e8ecff;font-family:'DM Sans',system-ui,sans-serif;
       display:flex;flex-direction:column;align-items:center;justify-content:center;
       min-height:100vh;padding:24px;text-align:center}
  .icon{font-size:64px;margin-bottom:24px;animation:pulse 2s ease-in-out infinite}
  @keyframes pulse{0%,100%{opacity:.8}50%{opacity:1}}
  h1{font-size:26px;font-weight:700;margin-bottom:12px;
     background:linear-gradient(135deg,#64f0b4,#4eb8ff);
     -webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
  p{color:#8892b0;font-size:15px;line-height:1.6;max-width:300px;margin-bottom:32px}
  button{background:linear-gradient(135deg,#64f0b4,#4eb8ff);color:#060810;
         border:none;padding:14px 32px;border-radius:50px;font-size:15px;
         font-weight:700;cursor:pointer;letter-spacing:.5px}
  .note{font-size:12px;color:#4a5280;margin-top:16px}
</style>
</head>
<body>
  <div class="icon">💸</div>
  <h1>You're Offline</h1>
  <p>SpendWise needs a connection to load for the first time. Once loaded, it works fully offline.</p>
  <button onclick="location.reload()">Try Again</button>
  <p class="note">Your data is always stored locally — nothing is lost.</p>
</body>
</html>`;

// ═══════════════════════════════════════════════════════════════════════════════
// INSTALL — pre-cache critical assets
// ═══════════════════════════════════════════════════════════════════════════════
self.addEventListener('install', event => {
  console.log(`[${APP_NAME} SW] Installing ${CACHE_VER}…`);
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()) // activate immediately
      .catch(err => console.warn(`[${APP_NAME} SW] Pre-cache failed:`, err))
  );
});

// ═══════════════════════════════════════════════════════════════════════════════
// ACTIVATE — clean up old caches
// ═══════════════════════════════════════════════════════════════════════════════
self.addEventListener('activate', event => {
  console.log(`[${APP_NAME} SW] Activated ${CACHE_VER}`);
  const validCaches = [STATIC_CACHE, DYNAMIC_CACHE, FONT_CACHE];

  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key.startsWith(APP_NAME) && !validCaches.includes(key))
          .map(key => {
            console.log(`[${APP_NAME} SW] Deleting old cache: ${key}`);
            return caches.delete(key);
          })
      ))
      .then(() => self.clients.claim()) // take control of all open tabs
  );
});

// ═══════════════════════════════════════════════════════════════════════════════
// FETCH — routing strategies
// ═══════════════════════════════════════════════════════════════════════════════
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  // Only handle GET requests
  if (request.method !== 'GET') return;

  // ── Skip chrome-extension, devtools, etc. ───────────────────────────────
  if (!['http:', 'https:'].includes(url.protocol)) return;

  // ── Google Fonts CSS → Stale-While-Revalidate ───────────────────────────
  if (FONT_ORIGINS.includes(url.origin)) {
    event.respondWith(staleWhileRevalidate(request, FONT_CACHE));
    return;
  }

  // ── CDN resources (Chart.js, etc.) → Cache-First ────────────────────────
  if (CDN_ORIGINS.some(o => url.href.startsWith(o))) {
    event.respondWith(cacheFirst(request, DYNAMIC_CACHE));
    return;
  }

  // ── Same-origin assets (icons, manifest) → Cache-First ──────────────────
  if (url.origin === self.location.origin) {
    const ext = url.pathname.split('.').pop().toLowerCase();
    if (['png', 'jpg', 'jpeg', 'svg', 'webp', 'ico', 'woff', 'woff2'].includes(ext)) {
      event.respondWith(cacheFirst(request, STATIC_CACHE));
      return;
    }
    if (ext === 'json') {
      event.respondWith(staleWhileRevalidate(request, STATIC_CACHE));
      return;
    }
    // HTML → Network-First with offline fallback
    if (request.headers.get('accept')?.includes('text/html') || ext === 'html' || url.pathname === '/') {
      event.respondWith(networkFirstWithOfflineFallback(request));
      return;
    }
    // JS/CSS → Stale-While-Revalidate
    if (['js', 'css'].includes(ext)) {
      event.respondWith(staleWhileRevalidate(request, DYNAMIC_CACHE));
      return;
    }
  }

  // ── Default: network only (analytics pings, etc.) ───────────────────────
  event.respondWith(fetch(request).catch(() => new Response('', { status: 408 })));
});

// ═══════════════════════════════════════════════════════════════════════════════
// STRATEGIES
// ═══════════════════════════════════════════════════════════════════════════════

/** Cache-First: serve from cache, fall back to network & cache result */
async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch {
    return new Response('', { status: 503, statusText: 'Offline' });
  }
}

/** Stale-While-Revalidate: serve cache instantly, update in background */
async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);

  const networkFetch = fetch(request)
    .then(response => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => null);

  return cached || await networkFetch || new Response('', { status: 503 });
}

/** Network-First with offline fallback for HTML */
async function networkFirstWithOfflineFallback(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(STATIC_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cache = await caches.open(STATIC_CACHE);
    const cached = await cache.match(request)
                || await cache.match('./index.html');
    if (cached) return cached;
    // Return inline offline page
    return new Response(OFFLINE_HTML, {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// BACKGROUND SYNC — queue failed expense saves (future-ready)
// ═══════════════════════════════════════════════════════════════════════════════
self.addEventListener('sync', event => {
  if (event.tag === 'sync-expenses') {
    console.log(`[${APP_NAME} SW] Background sync: expenses`);
    // SpendWise is fully local (localStorage), so nothing to sync yet.
    // This stub is ready for a future cloud backend.
    event.waitUntil(Promise.resolve());
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// PUSH NOTIFICATIONS — stub (ready for future budget alerts)
// ═══════════════════════════════════════════════════════════════════════════════
self.addEventListener('push', event => {
  const data = event.data?.json() ?? {};
  const title = data.title || 'SpendWise';
  const options = {
    body: data.body || 'You have a new notification.',
    icon: './icons/icon-192.png',
    badge: './icons/icon-192.png',
    vibrate: [100, 50, 100],
    data: { url: data.url || './' },
    actions: [
      { action: 'open', title: 'Open App' },
      { action: 'dismiss', title: 'Dismiss' },
    ],
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  if (event.action === 'dismiss') return;
  const url = event.notification.data?.url || './';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then(windowClients => {
        const existing = windowClients.find(c => c.url === url && 'focus' in c);
        if (existing) return existing.focus();
        return clients.openWindow(url);
      })
  );
});

// ═══════════════════════════════════════════════════════════════════════════════
// MESSAGE — allow pages to trigger SW actions
// ═══════════════════════════════════════════════════════════════════════════════
self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (event.data?.type === 'GET_VERSION') {
    event.ports[0]?.postMessage({ version: CACHE_VER });
  }
});

console.log(`[${APP_NAME} SW] Script loaded — ${CACHE_VER}`);
