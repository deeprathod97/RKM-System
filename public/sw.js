const CACHE_NAME = 'raj-khodiyar-metal-v3.0.0';
const STATIC_CACHE = 'static-v3.0.0';
const DYNAMIC_CACHE = 'dynamic-v3.0.0';
const API_CACHE = 'api-v3.0.0';
const DATA_CACHE = 'data-v3.0.0';
const IMAGE_CACHE = 'images-v3.0.0';

// Static assets to cache immediately
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/src/main.tsx',
  '/src/App.tsx',
  '/src/index.css',
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  'https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;500;700&display=swap',
  '/offline.html'
];

// Dynamic content patterns
const DYNAMIC_PATTERNS = [
  /\/src\/.+\.(tsx?|jsx?|css)$/,
  /\/node_modules\/.+/,
  /\/@vite\/.+/
];

// Data storage keys
const DATA_KEYS = [
  'rajKhodiyarBills',
  'rajKhodiyarKapshiBills',
  'rajKhodiyarSales',
  'rajKhodiyarCustomers',
  'rajKhodiyarPayments',
  'rajKhodiyarKapshiPayments',
  'rajKhodiyarSalePayments'
];
// Install event - cache static assets
self.addEventListener('install', (event) => {
  console.log('Service Worker installing...');
  event.waitUntil(
    Promise.all([
      caches.open(STATIC_CACHE).then((cache) => {
        console.log('Caching static assets');
        return cache.addAll(STATIC_ASSETS).catch((error) => {
          console.error('Failed to cache static assets:', error);
        });
      }),
      // Initialize data cache
      caches.open(DATA_CACHE).then((cache) => {
        console.log('Initializing data cache');
        return Promise.resolve();
      }),
      // Skip waiting to activate immediately
      self.skipWaiting()
    ])
  );
});

// Activate event - clean up old caches and claim clients
self.addEventListener('activate', (event) => {
  console.log('Service Worker activating...');
  event.waitUntil(
    Promise.all([
      // Clean up old caches
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== STATIC_CACHE && 
                cacheName !== DYNAMIC_CACHE && 
                cacheName !== API_CACHE &&
                cacheName !== DATA_CACHE) {
              console.log('Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      }),
      // Claim all clients immediately
      self.clients.claim()
    ])
  );
});

// Fetch event - implement caching strategies
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  // Handle different types of requests
  if (STATIC_ASSETS.some(asset => request.url.includes(asset))) {
    // Static assets - Cache First strategy
    event.respondWith(cacheFirst(request, STATIC_CACHE));
  } else if (DYNAMIC_PATTERNS.some(pattern => pattern.test(request.url))) {
    // Dynamic content - Stale While Revalidate
    event.respondWith(staleWhileRevalidate(request, DYNAMIC_CACHE));
  } else if (url.origin === location.origin) {
    // Same origin - Network First with fallback
    event.respondWith(networkFirst(request, DYNAMIC_CACHE));
  } else {
    // External resources - Cache First with network fallback
    event.respondWith(cacheFirst(request, DYNAMIC_CACHE));
  }
});

// Cache First Strategy
async function cacheFirst(request, cacheName) {
  try {
    const cache = await caches.open(cacheName);
    const cachedResponse = await cache.match(request);
    
    if (cachedResponse) {
      return cachedResponse;
    }
    
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    console.error('Cache First failed:', error);
    return new Response('Offline - Content not available', { 
      status: 503,
      statusText: 'Service Unavailable'
    });
  }
}

// Network First Strategy
async function networkFirst(request, cacheName) {
  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    console.log('Network failed, trying cache:', error);
    const cache = await caches.open(cacheName);
    const cachedResponse = await cache.match(request);
    
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Return offline page for navigation requests
    if (request.destination === 'document') {
      return caches.match('/') || new Response('Offline', { status: 503 });
    }
    
    return new Response('Offline - Content not available', { 
      status: 503,
      statusText: 'Service Unavailable'
    });
  }
}

// Stale While Revalidate Strategy
async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cachedResponse = await cache.match(request);
  
  const fetchPromise = fetch(request).then((networkResponse) => {
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  }).catch(() => cachedResponse);
  
  return cachedResponse || fetchPromise;
}

// Background sync for offline actions
self.addEventListener('sync', (event) => {
  console.log('Background sync triggered:', event.tag);
  
  if (event.tag === 'background-sync-bills') {
    event.waitUntil(syncOfflineBills());
  } else if (event.tag === 'background-sync-payments') {
    event.waitUntil(syncOfflinePayments());
  } else if (event.tag === 'offline-data-sync') {
    event.waitUntil(syncAllOfflineData());
  } else if (event.tag === 'visibility-sync') {
    event.waitUntil(performVisibilitySync());
  }
});

// Sync all offline data
async function syncAllOfflineData() {
  try {
    console.log('Syncing all offline data...');
    
    await Promise.all([
      syncOfflineBills(),
      syncOfflinePayments(),
      syncOfflineCustomers(),
      syncOfflineSales()
    ]);
    
    // Notify success
    self.registration.showNotification('ડેટા સિંક સફળ! ✅', {
      body: 'તમામ ઓફલાઇન ડેટા સફળતાપૂર્વક સિંક થયો',
      icon: '/icons/icon-192x192.png',
      badge: '/icons/icon-72x72.png',
      tag: 'sync-success',
      actions: [
        {
          action: 'view',
          title: 'જોવો',
          icon: '/icons/icon-192x192.png'
        }
      ]
    });
    
  } catch (error) {
    console.error('Failed to sync all offline data:', error);
    
    self.registration.showNotification('સિંક એરર! ⚠️', {
      body: 'કેટલાક ડેટા સિંક થયા નથી, ફરીથી પ્રયાસ કરશે',
      icon: '/icons/icon-192x192.png',
      badge: '/icons/icon-72x72.png',
      tag: 'sync-error'
    });
  }
}
// Sync offline bills when connection is restored
async function syncOfflineBills() {
  try {
    console.log('Syncing offline bills...');
    
    // Get offline bills from IndexedDB or localStorage
    const offlineBills = JSON.parse(localStorage.getItem('offlineBills') || '[]');
    
    if (offlineBills.length > 0) {
      // Process each offline bill
      for (const bill of offlineBills) {
        // Here you would typically send to your backend API
        console.log('Syncing bill:', bill.billNumber);
        
        // Cache the bill data
        const cache = await caches.open(DATA_CACHE);
        await cache.put(`/bills/${bill.id}`, new Response(JSON.stringify(bill)));
      }
      
      // Clear offline bills after successful sync
      localStorage.removeItem('offlineBills');
    }
  } catch (error) {
    console.error('Failed to sync offline bills:', error);
  }
}

// Sync offline payments
async function syncOfflinePayments() {
  try {
    console.log('Syncing offline payments...');
    
    const offlinePayments = JSON.parse(localStorage.getItem('offlinePayments') || '[]');
    
    if (offlinePayments.length > 0) {
      for (const payment of offlinePayments) {
        console.log('Syncing payment:', payment.id);
        
        // Cache the payment data
        const cache = await caches.open(DATA_CACHE);
        await cache.put(`/payments/${payment.id}`, new Response(JSON.stringify(payment)));
      }
      
      localStorage.removeItem('offlinePayments');
    }
  } catch (error) {
    console.error('Failed to sync offline payments:', error);
  }
}

// Sync offline customers
async function syncOfflineCustomers() {
  try {
    console.log('Syncing offline customers...');
    
    const customers = JSON.parse(localStorage.getItem('rajKhodiyarCustomers') || '[]');
    
    if (customers.length > 0) {
      const cache = await caches.open(DATA_CACHE);
      await cache.put('/customers', new Response(JSON.stringify(customers)));
    }
  } catch (error) {
    console.error('Failed to sync offline customers:', error);
  }
}

// Sync offline sales
async function syncOfflineSales() {
  try {
    console.log('Syncing offline sales...');
    
    const sales = JSON.parse(localStorage.getItem('rajKhodiyarSales') || '[]');
    
    if (sales.length > 0) {
      const cache = await caches.open(DATA_CACHE);
      await cache.put('/sales', new Response(JSON.stringify(sales)));
    }
  } catch (error) {
    console.error('Failed to sync offline sales:', error);
  }
}

// Perform visibility sync
async function performVisibilitySync() {
  try {
    console.log('Performing visibility sync...');
    
    // Quick sync of critical data
    const cache = await caches.open(DATA_CACHE);
    
    // Cache current localStorage data
    for (const key of DATA_KEYS) {
      const data = localStorage.getItem(key);
      if (data) {
        await cache.put(`/data/${key}`, new Response(data));
      }
    }
    
  } catch (error) {
    console.error('Visibility sync failed:', error);
  }
}
// Push notifications
self.addEventListener('push', (event) => {
  console.log('Push notification received');
  
  let notificationData = {
    title: 'Raj Khodiyar Metal',
    body: 'નવું અપડેટ ઉપલબ્ધ છે',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-72x72.png',
    vibrate: [100, 50, 100],
    timestamp: Date.now(),
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1,
      url: '/'
    },
    actions: [
      {
        action: 'open',
        title: 'ખોલો',
        icon: '/icons/icon-192x192.png'
      },
      {
        action: 'close',
        title: 'બંધ કરો',
        icon: '/icons/icon-192x192.png'
      },
      {
        action: 'sync',
        title: 'સિંક કરો',
        icon: '/icons/icon-192x192.png'
      }
    ],
    requireInteraction: true,
    tag: 'raj-khodiyar-notification',
    renotify: true
  };

  if (event.data) {
    try {
      const pushData = event.data.json();
      notificationData = { ...notificationData, ...pushData };
    } catch (error) {
      console.error('Error parsing push data:', error);
    }
  }

  event.waitUntil(
    self.registration.showNotification(notificationData.title, notificationData)
  );
});

// Notification click handling
self.addEventListener('notificationclick', (event) => {
  console.log('Notification clicked:', event.notification.tag);
  
  event.notification.close();

  if (event.action === 'sync') {
    // Trigger background sync
    event.waitUntil(syncAllOfflineData());
  } else if (event.action === 'open' || !event.action) {
    event.waitUntil(
      clients.matchAll({ type: 'window' }).then((clientList) => {
        // Check if app is already open
        for (const client of clientList) {
          if (client.url === self.registration.scope && 'focus' in client) {
            return client.focus();
          }
        }
        
        // Open new window if app is not open
        if (clients.openWindow) {
          const url = event.notification.data?.url || '/';
          return clients.openWindow(url);
        }
      })
    );
  }
});

// Notification close handling
self.addEventListener('notificationclose', (event) => {
  console.log('Notification closed:', event.notification.tag);
  
  // Track notification close analytics if needed
  event.waitUntil(
    fetch('/api/analytics/notification-close', {
      method: 'POST',
      body: JSON.stringify({
        tag: event.notification.tag,
        timestamp: Date.now()
      })
    }).catch(() => {
      // Ignore analytics errors
    })
  );
});

// Message handling for communication with main thread
self.addEventListener('message', (event) => {
  console.log('Service Worker received message:', event.data);
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (event.data && event.data.type === 'GET_VERSION') {
    event.ports[0].postMessage({ version: CACHE_NAME });
  } else if (event.data && event.data.type === 'CACHE_DATA') {
    // Cache data from main thread
    const { key, data } = event.data;
    caches.open(DATA_CACHE).then(cache => {
      cache.put(`/data/${key}`, new Response(JSON.stringify(data)));
    });
  } else if (event.data && event.data.type === 'CACHE_BILL') {
    // Cache bill data for offline use
    const billData = event.data.bill;
    caches.open(DATA_CACHE).then(cache => {
      cache.put(`/bills/${billData.id}`, new Response(JSON.stringify(billData)));
    });
  } else if (event.data && event.data.type === 'FORCE_SYNC') {
    // Force sync all data
    syncAllOfflineData();
  }
});

// Periodic background sync (if supported)
self.addEventListener('periodicsync', (event) => {
  console.log('Periodic sync triggered:', event.tag);
  
  if (event.tag === 'daily-sync') {
    event.waitUntil(performDailySync());
  } else if (event.tag === 'hourly-sync') {
    event.waitUntil(performHourlySync());
  }
});

async function performDailySync() {
  try {
    console.log('Performing daily sync...');
    
    // Sync any pending data
    await Promise.all([
      syncOfflineBills(),
      syncOfflinePayments(),
      syncOfflineCustomers(),
      syncOfflineSales()
    ]);
    
    // Clean up old cached data
    const caches_to_clean = [DYNAMIC_CACHE, API_CACHE, DATA_CACHE];
    for (const cacheName of caches_to_clean) {
      const cache = await caches.open(cacheName);
      const requests = await cache.keys();
      
      // Remove entries older than 7 days
      const oneWeekAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
      for (const request of requests) {
        const response = await cache.match(request);
        if (response) {
          const dateHeader = response.headers.get('date');
          if (dateHeader && new Date(dateHeader).getTime() < oneWeekAgo) {
            await cache.delete(request);
          }
        }
      }
    }
    
    // Send daily summary notification
    const bills = JSON.parse(localStorage.getItem('rajKhodiyarBills') || '[]');
    const todayBills = bills.filter(bill => {
      const billDate = new Date(bill.date);
      const today = new Date();
      return billDate.toDateString() === today.toDateString();
    });
    
    if (todayBills.length > 0) {
      self.registration.showNotification('આજનો સારાંશ 📊', {
        body: `આજે ${todayBills.length} બિલ્સ બનાવ્યા`,
        icon: '/icons/icon-192x192.png',
        badge: '/icons/icon-72x72.png',
        tag: 'daily-summary'
      });
    }
    
    console.log('Daily sync completed');
  } catch (error) {
    console.error('Daily sync failed:', error);
  }
}

async function performHourlySync() {
  try {
    console.log('Performing hourly sync...');
    
    // Light sync - just cache current data
    const cache = await caches.open(DATA_CACHE);
    
    for (const key of DATA_KEYS) {
      const data = localStorage.getItem(key);
      if (data) {
        await cache.put(`/data/${key}`, new Response(data));
      }
    }
    
    console.log('Hourly sync completed');
  } catch (error) {
    console.error('Hourly sync failed:', error);
  }
}