// Service Worker for offline support
const CACHE_VERSION = 'slbus-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/css/style.css',
  '/js/app.js',
  '/js/api.js',
  '/js/navbar.js',
  '/js/offline.js',
  '/pages/routes.html',
  '/pages/favorites.html',
  '/pages/timetable.html',
  '/pages/route-detail.html'
];

// Install event: cache resources
self.addEventListener('install', (event) => {
  console.log('Service Worker installing...');
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => {
      console.log('Caching app shell');
      return cache.addAll(urlsToCache).catch(err => {
        console.warn('Some resources could not be cached:', err);
        // Continue anyway - non-critical resources may fail
      });
    })
  );
  self.skipWaiting();
});

// Activate event: clean up old caches
self.addEventListener('activate', (event) => {
  console.log('Service Worker activating...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_VERSION) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch event: serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Skip API calls and external requests
  if (request.url.includes('/api') || request.url.includes('maps.google')) {
    event.respondWith(
      fetch(request).catch(() => {
        // Return offline response for API calls
        return new Response(
          JSON.stringify({ 
            success: false, 
            message: 'Offline - unable to fetch data',
            offline: true 
          }),
          { headers: { 'Content-Type': 'application/json' } }
        );
      })
    );
    return;
  }

  // Cache-first strategy for static assets
  if (!request.url.includes('?.')) { // Ignore query strings
    event.respondWith(
      caches.match(request).then((response) => {
        if (response) {
          return response;
        }
        return fetch(request).then((response) => {
          // Don't cache non-successful responses or non-GET requests
          if (!response || response.status !== 200 || request.method !== 'GET') {
            return response;
          }

          // Clone and cache successful responses
          const responseToCache = response.clone();
          caches.open(CACHE_VERSION).then((cache) => {
            cache.put(request, responseToCache);
          });

          return response;
        });
      }).catch(() => {
        // Return offline page or generic response
        if (request.destination === 'document') {
          return caches.match('/index.html') || new Response('Offline - please check connection');
        }
        return new Response('Resource not available offline');
      })
    );
  }
});

// Handle messages from clients
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
