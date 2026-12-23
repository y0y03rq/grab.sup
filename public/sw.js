const CACHE_NAME = 'grabsup-v4-shell';
const SHELL = ['/', '/index.html', '/manifest.webmanifest'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => { if (new URL(e.request.url).pathname.startsWith('/api/')) return; e.respondWith(fetch(e.request).catch(() => caches.match(e.request))); });
