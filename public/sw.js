const CACHE = 'dump-v1'

const PRECACHE = [
  '/today',
  '/all',
  '/dump',
]

// ── Install: precache app shell ───────────────────────────────────────────────
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE))
  )
  self.skipWaiting()
})

// ── Activate: drop old caches ─────────────────────────────────────────────────
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  )
  self.clients.claim()
})

// ── Fetch ─────────────────────────────────────────────────────────────────────
self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Only handle same-origin GET requests; skip API/auth routes entirely
  if (
    request.method !== 'GET' ||
    url.origin !== self.location.origin ||
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/auth/')
  ) {
    return
  }

  // Cache-first for immutable Next.js static chunks
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(
      caches.match(request).then(
        (cached) => cached ?? fetchAndCache(request)
      )
    )
    return
  }

  // Network-first for pages — fall back to cache when offline
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          cacheResponse(request, response.clone())
          return response
        })
        .catch(() =>
          caches.match(request).then((cached) => cached ?? caches.match('/today'))
        )
    )
    return
  }
})

function fetchAndCache(request) {
  return fetch(request).then((response) => {
    cacheResponse(request, response.clone())
    return response
  })
}

function cacheResponse(request, response) {
  if (response.ok) {
    caches.open(CACHE).then((cache) => cache.put(request, response))
  }
}
