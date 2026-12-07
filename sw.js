const CACHE_NAME = 'profinans-shell-v10';
const APP_SHELL = [
  './index.html',
  './ProFinans-Son.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];
const APP_URL = new URL('./index.html', self.registration.scope).href;
const CDN_HOSTS = new Set([
  'cdn.tailwindcss.com',
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'cdnjs.cloudflare.com',
  'cdn.jsdelivr.net',
  'cdn.sheetjs.com'
]);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('profinans-shell-') && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.origin === self.location.origin && request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(request);
        if (response.ok) {
          try { await cache.put(APP_URL, response.clone()); } catch (error) {}
        }
        return response;
      } catch (error) {
        return await cache.match(APP_URL) || Response.error();
      }
    })());
    return;
  }

  if (CDN_HOSTS.has(url.hostname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      try {
        const response = await fetch(request);
        if (response.ok || response.type === 'opaque') {
          try { await cache.put(request, response.clone()); } catch (error) {}
        }
        return response;
      } catch (error) {
        return cached || Response.error();
      }
    })());
  }
});
