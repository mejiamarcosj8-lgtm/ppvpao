// Politécnico Prof. Víctor Pascual Agüero (PPVPA) - Service Worker
// Provides high-reliability background push notifications, custom vibration, and deep linking.

const CACHE_NAME = 'ppvpa-cache-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/src/main.tsx',
  '/src/App.tsx'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS).catch(() => {});
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Cache-first for static assets, network-first otherwise
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.pathname.startsWith('/api/')) {
    // Let api requests bypass cache
    return;
  }
  
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).catch(() => {});
    })
  );
});

// State
let currentUser = null;
const seenNotificationIds = new Set();
let isFirstRun = true;

// Listen to parent tab messages (user session sync, focus actions)
self.addEventListener('message', (event) => {
  if (event.data) {
    if (event.data.type === 'SET_USER') {
      currentUser = event.data.user;
      console.log('[SW] User session synced to service worker:', currentUser);
      // Trigger instant check when user session changes
      checkForNewNotifications();
    }
  }
});

// Background Polling Engine for Real-Time Notification Detection
async function checkForNewNotifications() {
  try {
    const response = await fetch('/api/comunicaciones');
    if (!response.ok) return;
    const communications = await response.json();
    
    if (!Array.isArray(communications)) return;

    if (isFirstRun) {
      // Warm up cache of seen IDs on first load so we don't spam notifications
      communications.forEach(c => seenNotificationIds.add(c.id));
      isFirstRun = false;
      console.log('[SW] Notification engine loaded with', seenNotificationIds.size, 'cached alerts.');
      return;
    }

    for (const com of communications) {
      if (!seenNotificationIds.has(com.id)) {
        seenNotificationIds.add(com.id);

        // Verify if this communication is targeted to this user
        let isTargeted = false;
        if (com.audiencia === 'todos') {
          isTargeted = true;
        } else if (currentUser) {
          if (com.audiencia === 'padres' && currentUser.role === 'padre') {
            if (com.estudianteId) {
              if (currentUser.estudiantesVinculadosIds && currentUser.estudiantesVinculadosIds.includes(com.estudianteId)) {
                isTargeted = true;
              }
            } else {
              isTargeted = true;
            }
          } else if (com.audiencia === 'estudiantes' && currentUser.role === 'estudiante') {
            isTargeted = true;
          } else if (com.audiencia === 'docentes' && (currentUser.role === 'docente' || currentUser.role === 'admin' || currentUser.role === 'director')) {
            isTargeted = true;
          }
        } else {
          // Default fallback for guest/un-synced service worker
          if (com.audiencia === 'todos') {
            isTargeted = true;
          }
        }

        if (isTargeted) {
          console.log('[SW] New targeted notification found! Triggering system tray alert:', com.titulo);
          
          self.registration.showNotification(com.titulo, {
            body: com.mensaje,
            icon: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=150&auto=format&fit=crop&q=80',
            badge: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=150&auto=format&fit=crop&q=80',
            vibrate: [300, 100, 300, 100, 400], // Professional persistent physical vibration
            tag: com.id,
            requireInteraction: true,
            data: {
              url: '/',
              comunicadoId: com.id
            }
          });
        }
      }
    }
  } catch (err) {
    console.error('[SW] Error polling notifications:', err);
  }
}

// Check every 10 seconds for instant notification delivery
setInterval(checkForNewNotifications, 10000);

// Hardware-level Web Push Notification listener
self.addEventListener('push', (event) => {
  console.log('[SW] Push notification event received.');
  let data = { title: 'Politécnico Víctor Pascual Agüero', body: 'Nueva notificación recibida.' };
  
  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data = { title: 'Politécnico Víctor Pascual Agüero', body: event.data.text() };
    }
  }

  const options = {
    body: data.body,
    icon: data.icon || 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=150&auto=format&fit=crop&q=80',
    badge: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=150&auto=format&fit=crop&q=80',
    vibrate: [300, 100, 300, 100, 400], // Professional vibration sequence
    tag: data.tag || 'ppvpa-push-alert',
    requireInteraction: true,
    data: data.data || { url: '/?tab=comunicaciones' }
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Deep Link Click Routing: opens or focuses the app, then routes to communications tab
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  const targetUrl = (event.notification.data && event.notification.data.url) || '/?tab=comunicaciones';
  
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Look for any existing focused or background tab
      for (const client of clientList) {
        if ('focus' in client) {
          // Tell the window to switch tab
          client.postMessage({ type: 'ROUTE_TO_TAB', tab: 'comunicaciones' });
          return client.focus();
        }
      }
      // If no tab is open, launch a new one
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
