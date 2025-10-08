import { useState, useEffect } from 'react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}


export function usePWA() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const [installPromptShown, setInstallPromptShown] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState(Notification.permission);

  useEffect(() => {
    // Check if app is already installed
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    const isInWebAppiOS = (window.navigator as any).standalone === true;
    setIsInstalled(isStandalone || isInWebAppiOS);

    // Check if install prompt was already shown
    const promptShown = localStorage.getItem('pwa-install-prompt-shown');
    setInstallPromptShown(!!promptShown);

    // Register service worker and handle updates
    if ('serviceWorker' in navigator && !window.location.hostname.includes('stackblitz') && !window.location.hostname.includes('webcontainer')) {
      navigator.serviceWorker.register('/sw.js')
        .then((reg) => {
          console.log('Service Worker registered:', reg);
          setRegistration(reg);
          
          // Check for updates
          reg.addEventListener('updatefound', () => {
            const newWorker = reg.installing;
            if (newWorker) {
              newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                  setUpdateAvailable(true);
                  showNotification('નવું અપડેટ ઉપલબ્ધ!', {
                    body: 'એપ્લિકેશનનું નવું વર્ઝન ઉપલબ્ધ છે',
                    tag: 'app-update',
                    requireInteraction: true
                  });
                }
              });
            }
          });
          
          // Listen for messages from service worker
          navigator.serviceWorker.addEventListener('message', (event) => {
            if (event.data && event.data.type === 'CACHE_UPDATED') {
              console.log('Cache updated:', event.data.url);
            }
          });
        })
        .catch((error) => {
          console.error('Service Worker registration failed:', error);
        });

      // Enable periodic background sync if supported
      if ('serviceWorker' in navigator && 'periodicSync' in window.ServiceWorkerRegistration.prototype) {
        navigator.serviceWorker.ready.then(registration => {
          return (registration as any).periodicSync.register('daily-sync', {
            minInterval: 24 * 60 * 60 * 1000 // 24 hours
          });
        }).catch(err => console.log('Periodic sync registration failed:', err));
      }
    }
    
    // Listen for beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setIsInstallable(true);
      
      // Show prompt after delay if not shown before
      if (!promptShown) {
        setTimeout(() => {
          setInstallPromptShown(true);
        }, 30000); // 30 seconds
      }
    };

    // Listen for app installed event
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setIsInstallable(false);
      setDeferredPrompt(null);
      localStorage.setItem('pwa-install-prompt-shown', 'true');
      
      // Track installation
      if ('gtag' in window) {
        (window as any).gtag('event', 'pwa_install', {
          event_category: 'PWA',
          event_label: 'App Installed'
        });
      }
      
      // Show success notification
      showNotification('એપ સફળતાપૂર્વક ઇન્સ્ટોલ થઈ!', {
        body: 'હવે તમે ઓફલાઇન પણ ઉપયોગ કરી શકો છો',
        tag: 'app-installed'
      });
    };

    // Listen for online/offline events
    const handleOnline = () => {
      setIsOnline(true);
      // Trigger background sync when back online
      if (registration) {
        enableBackgroundSync('background-sync-bills');
        enableBackgroundSync('background-sync-payments');
      }
    };
    
    const handleOffline = () => {
      setIsOnline(false);
      showNotification('ઓફલાઇન મોડ', {
        body: 'તમે હવે ઓફલાઇન છો, પણ એપ કામ કરતી રહેશે',
        tag: 'offline-mode'
      });
    };

    // Listen for visibility change to sync data
    const handleVisibilityChange = () => {
      if (!document.hidden && isOnline && registration) {
        // Sync data when app becomes visible and online
        enableBackgroundSync('visibility-sync');
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Update notification permission state
  useEffect(() => {
    const checkPermission = () => {
      setNotificationPermission(Notification.permission);
    };
    
    // Check permission periodically
    const interval = setInterval(checkPermission, 5000);
    return () => clearInterval(interval);
  }, []);

  const installApp = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
      setIsInstallable(false);
      localStorage.setItem('pwa-install-prompt-shown', 'true');
      
      // Track successful installation
      if ('gtag' in window) {
        (window as any).gtag('event', 'pwa_install_accepted', {
          event_category: 'PWA',
          event_label: 'Install Prompt Accepted'
        });
      }
    } else {
      // Track installation dismissal
      if ('gtag' in window) {
        (window as any).gtag('event', 'pwa_install_dismissed', {
          event_category: 'PWA',
          event_label: 'Install Prompt Dismissed'
        });
      }
    }
  };

  const updateApp = async () => {
    if (!registration || !registration.waiting) return;
    
    // Tell the waiting service worker to skip waiting
    registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    
    // Reload the page to activate the new service worker
    window.location.reload();
  };

  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      console.log('This browser does not support notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
      return permission === 'granted';
    }

    return false;
  };

  const showNotification = async (title: string, options?: NotificationOptions) => {
    const hasPermission = await requestNotificationPermission();
    
    if (hasPermission && registration) {
      return registration.showNotification(title, {
        icon: '/icons/icon-192x192.png',
        badge: '/icons/icon-72x72.png',
        vibrate: [100, 50, 100],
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
          }
        ],
        ...options
      });
    }
  };

  const enableBackgroundSync = async (tag: string) => {
    if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
      try {
        const registration = await navigator.serviceWorker.ready;
        await registration.sync.register(tag);
        console.log('Background sync registered:', tag);
        
        // Show sync notification
        showNotification('બેકગ્રાઉન્ડ સિંક સક્રિય', {
          body: 'ડેટા ઓટોમેટિક સિંક થશે',
          tag: 'sync-enabled',
          icon: '/icons/icon-192x192.png'
        });
        
        return true;
      } catch (error) {
        console.error('Background sync registration failed:', error);
        return false;
      }
    }
    return false;
  };

  const cacheData = async (key: string, data: any) => {
    if (registration) {
      registration.active?.postMessage({
        type: 'CACHE_DATA',
        key,
        data
      });
    }
  };

  const scheduleNotification = async (title: string, body: string, delay: number) => {
    setTimeout(() => {
      showNotification(title, { body, tag: 'scheduled-notification' });
    }, delay);
  };

  const addToHomeScreen = () => {
    if (deferredPrompt) {
      installApp();
    } else {
      // Show manual instructions for different browsers
      const userAgent = navigator.userAgent.toLowerCase();
      let instructions = '';
      
      if (userAgent.includes('chrome')) {
        instructions = 'Chrome: Menu (⋮) → "Add to Home screen"';
      } else if (userAgent.includes('firefox')) {
        instructions = 'Firefox: Menu (☰) → "Install"';
      } else if (userAgent.includes('safari')) {
        instructions = 'Safari: Share button → "Add to Home Screen"';
      } else {
        instructions = 'Browser menu → "Add to Home screen" or "Install"';
      }
      
      showNotification('હોમ સ્ક્રીન પર ઍડ કરો', {
        body: instructions,
        tag: 'add-to-homescreen'
      });
    }
  };

  return {
    isInstallable,
    isInstalled,
    isOnline,
    updateAvailable,
    installPromptShown,
    notificationPermission,
    installApp,
    updateApp,
    showNotification,
    requestNotificationPermission,
    enableBackgroundSync,
    cacheData,
    scheduleNotification,
    addToHomeScreen,
    registration
  };
}