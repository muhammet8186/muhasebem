'use strict';

// ProFinans çevrimdışı uygulama kabuğu.
// Sürüm değiştiğinde eski uygulama kabukları etkinleştirme sırasında temizlenir.
const CACHE_NAME = 'profinans-settings-theme-bottom-v2-settings-light-v1-settings-theme-final-hero-darkmode-exit-confirm-v1-exit-dialog-polished-header-button-size-planpro-initial-theme-main-area-theme-all-modules-cards-card-visibility-fix-card-emphasis-restored-menu-panel-emphasis-mobile-mixed-buttons-menu-layout-v2-tr-money-format-v1-sidebar-order-fixed-cariler-vehicle-compact-v1-vehicle-form-match-v3-vehicle-record-layout-v1-receipt-history-columns-v1-admin-makbuz-delete-v1-task-excel-fields-v1-modal-opaque-v1-planpro-header-right-v1-cash-bank-four-cards-v1-planpro-header-right-final-v2-planpro-header-edge-right-v3-vehicle-edit-filter-four-cards-v1-task-cards-four-columns-v1-notes-four-column-v1-section-typography-normalized-v1-global-typography-v1-match-cari-typography-v2-logo-token-only-clean-v2-fix1';
const APP_URL = new URL('./index.html', self.registration.scope).href;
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
    await Promise.all(
      keys
        .filter(key => key.startsWith('profinans-shell-') && key !== CACHE_NAME)
        .map(key => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Sayfalar önce ağdan alınır; bağlantı yoksa kayıtlı uygulama açılır.
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          await cache.put(request, response.clone()).catch(() => {});
          await cache.put(APP_URL, response.clone()).catch(() => {});
        }
        return response;
      } catch (error) {
        return (await cache.match(request)) ||
          (await cache.match(APP_URL)) ||
          Response.error();
      }
    })());
    return;
  }

  // Aynı kaynaktaki uygulama dosyaları çevrimdışıyken önbellekten sunulur.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;

    try {
      const response = await fetch(request);
      if (response && response.ok) {
        await cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    } catch (error) {
      return Response.error();
    }
  })());
});

// cache revision: vade-general-sync2
