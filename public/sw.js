const CACHE_NAME = 'suja-v1';
const OFFLINE_QUEUE_KEY = 'suja-offline-orders';

const urlsToCache = [
  '/',
  '/offline.html',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(urlsToCache);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method === 'POST') {
    event.respondWith(
      fetch(event.request.clone()).catch(async () => {
        const body = await event.request.clone().text();

        const offlineQueue = await getOfflineQueue();
        offlineQueue.push({
          url: event.request.url,
          method: event.request.method,
          headers: Array.from(event.request.headers.entries()),
          body: body,
          timestamp: Date.now(),
        });

        await saveOfflineQueue(offlineQueue);

        return new Response(
          JSON.stringify({
            offline: true,
            message: 'Order saved offline and will be sent when connection is restored'
          }),
          {
            status: 202,
            headers: { 'Content-Type': 'application/json' }
          }
        );
      })
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});

self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-orders') {
    event.waitUntil(syncOfflineOrders());
  }
});

async function getOfflineQueue() {
  const cache = await caches.open(CACHE_NAME);
  const response = await cache.match(OFFLINE_QUEUE_KEY);

  if (response) {
    return await response.json();
  }

  return [];
}

async function saveOfflineQueue(queue) {
  const cache = await caches.open(CACHE_NAME);
  await cache.put(
    OFFLINE_QUEUE_KEY,
    new Response(JSON.stringify(queue))
  );
}

async function syncOfflineOrders() {
  const queue = await getOfflineQueue();

  if (queue.length === 0) return;

  const successful = [];

  for (const request of queue) {
    try {
      const response = await fetch(request.url, {
        method: request.method,
        headers: new Headers(request.headers),
        body: request.body,
      });

      if (response.ok) {
        successful.push(request);
      }
    } catch (error) {
      console.error('Failed to sync order:', error);
    }
  }

  if (successful.length > 0) {
    const remaining = queue.filter(item => !successful.includes(item));
    await saveOfflineQueue(remaining);

    self.clients.matchAll().then(clients => {
      clients.forEach(client => {
        client.postMessage({
          type: 'ORDERS_SYNCED',
          count: successful.length
        });
      });
    });
  }
}

self.addEventListener('online', () => {
  self.registration.sync.register('sync-orders');
});

self.addEventListener('push', (event) => {
  console.log('Push notification received:', event);

  let notificationData = {
    title: '🚗 Nouvelle commande !',
    body: 'Une nouvelle commande est prête à récupérer',
    icon: '/icon.svg',
    badge: '/icon.svg',
    tag: 'new-order',
    requireInteraction: true,
    vibrate: [200, 100, 200],
    data: {
      url: '/livreur'
    }
  };

  if (event.data) {
    try {
      const data = event.data.json();
      if (data.title) notificationData.title = data.title;
      if (data.body) notificationData.body = data.body;
      if (data.orderNumber) {
        notificationData.body = `Commande #${data.orderNumber} est prête à récupérer`;
        notificationData.data.orderNumber = data.orderNumber;
      }
    } catch (e) {
      notificationData.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification(notificationData.title, {
      body: notificationData.body,
      icon: notificationData.icon,
      badge: notificationData.badge,
      tag: notificationData.tag,
      requireInteraction: notificationData.requireInteraction,
      vibrate: notificationData.vibrate,
      data: notificationData.data
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      const url = event.notification.data?.url || '/livreur';

      for (let client of clientList) {
        if (client.url.includes('/livreur') && 'focus' in client) {
          return client.focus();
        }
      }

      if (clients.openWindow) {
        return clients.openWindow(url);
      }
    })
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SUBSCRIBE_PUSH') {
    console.log('Service Worker received subscription request');
  }
});
