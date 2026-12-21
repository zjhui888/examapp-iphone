/* PWA offline cache. No analytics or background user-data sync. */
const CACHE_PREFIX = 'tcm-department-exam-';
const CACHE_NAME = CACHE_PREFIX + 'v2026-12-21-watermark';
const BASE = self.registration.scope;
const APP_FILES = [
  './','./index.html','./style.css?v=20261221-watermark','./app.js?v=20261221-watermark','./questions.js','./manifest.webmanifest',
  './assets/icon-180.png','./assets/icon-192.png','./assets/icon-512.png',
  './assets/icon-maskable-512.png',
  './assets/submit.png','./assets/refresh.png','./assets/card.png',
  './assets/mark.png','./assets/home.png','./assets/ai.png',
  './assets/online.png','./assets/exam.png','./assets/teach.png','./assets/mine.png'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME)
    .then(cache => cache.addAll(APP_FILES.map(file => new URL(file, BASE).href)))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys
      .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
      .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(new URL(BASE).pathname)) return;
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then(response => {
        if (response.ok) {
          const copy=response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy)).catch(()=>{});
        }
        return response;
      }).catch(async () => {
        const cached = await caches.match(request);
        return cached || caches.match(new URL('./index.html', BASE).href);
      })
    );
    return;
  }
  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy)).catch(()=>{});
      }
      return response;
    }))
  );
});
