const CACHE_NAME = 'pushit-cache';

const PRECACHE_URLS = [
    './',
    './index.html',
    './design-tokens.css',
    './css/styles.css',
    './js/db.js',
    './js/utils.js',
    './js/app.js',
    './js/components/icons.js',
    './js/components/header.js',
    './js/components/toast.js',
    './js/components/modal.js',
    './js/pages/counter.js',
    './js/pages/history.js',
    './js/pages/settings.js',
    './manifest.json',
    './icons/icon-192.png',
    './icons/icon-512.png'
];

// Install — precache
self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(PRECACHE_URLS))
            .then(() => self.skipWaiting())
    );
});

// Activate — cleanup old caches
self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            )
        ).then(() => self.clients.claim())
    );
});

// Fetch — Network-first, then cache
self.addEventListener('fetch', (e) => {
    if (e.request.method !== 'GET') return;

    if (!e.request.url.startsWith(self.location.origin)) return;

    e.respondWith(
        fetch(e.request).then(response => {
            if (response.status === 200 || response.type === 'opaque') {
                const clone = response.clone();
                caches.open(CACHE_NAME).then(cache => cache.put(e.request, clone));
            }
            return response;
        }).catch(() => {
            return caches.match(e.request).then(cached => {
                if (cached) return cached;
                if (e.request.mode === 'navigate') {
                    return caches.match('./index.html');
                }
                return Response.error();
            });
        })
    );
});
