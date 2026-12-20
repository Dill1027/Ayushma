self.addEventListener('install', (event) =>
  event.waitUntil(caches.open('ayushma-safe-v1').then((c) => c.add('/offline.html'))),
)
self.addEventListener('fetch', (event) => {
  if (event.request.mode === 'navigate' && new URL(event.request.url).pathname === '/')
    event.respondWith(fetch(event.request).catch(() => caches.match('/offline.html')))
})
