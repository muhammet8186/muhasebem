const CACHE_NAME = 'profinans-shell-v26';
const APP_SHELL = [
  './index.html',
  './ProFinans-Son.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './vendor/tailwindcss.js',
  './vendor/inter.css',
  './vendor/inter/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa0ZL7SUc.woff2',
  './vendor/inter/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa1pL7SUc.woff2',
  './vendor/inter/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa1ZL7.woff2',
  './vendor/inter/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa25L7SUc.woff2',
  './vendor/inter/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa2JL7SUc.woff2',
  './vendor/inter/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa2pL7SUc.woff2',
  './vendor/inter/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa2ZL7SUc.woff2',
  './vendor/chart.umd.min.js',
  './vendor/xlsx.full.min.js',
  './vendor/fontawesome/all.min.css',
  './vendor/fontawesome/webfonts/fa-brands-400.ttf',
  './vendor/fontawesome/webfonts/fa-brands-400.woff2',
  './vendor/fontawesome/webfonts/fa-regular-400.ttf',
  './vendor/fontawesome/webfonts/fa-regular-400.woff2',
  './vendor/fontawesome/webfonts/fa-solid-900.ttf',
  './vendor/fontawesome/webfonts/fa-solid-900.woff2',
  './vendor/fontawesome/webfonts/fa-v4compatibility.ttf',
  './vendor/fontawesome/webfonts/fa-v4compatibility.woff2'
];
const APP_URL = new URL('./index.html', self.registration.scope).href;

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
});
