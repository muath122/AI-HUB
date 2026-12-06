const offlineCache = 'aih-offline-v2';
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(offlineCache).then((cache) => cache.add('/offline.html')).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith('aih-offline-') && key !== offlineCache).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (event) => {
  if (event.request.mode !== 'navigate' || event.request.method !== 'GET') return;
  event.respondWith(fetch(event.request).catch(() => caches.match('/offline.html')));
});
self.addEventListener('push', (event) => {
  let payload;
  try {
    payload = event.data?.json();
  } catch {
    // Older or malformed payloads still produce a usable notification.
  }
  const title = typeof payload?.title === 'string' && payload.title.trim()
    ? payload.title : 'AI HUB';
  const body = typeof payload?.body === 'string' && payload.body.trim()
    ? payload.body : 'New announcement · إعلان جديد';
  event.waitUntil(self.registration.showNotification(title, {
    body, icon: '/icon-192.png', tag: 'aih-announcement',
  }));
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow('/builders#announcements'));
});
