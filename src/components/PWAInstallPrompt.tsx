import React from 'react';
import { Download, X, Smartphone, RefreshCw, Bell, Wifi, WifiOff, Settings } from 'lucide-react';
import { usePWA } from '../hooks/usePWA';

export default function PWAInstallPrompt() {
  const { 
    isInstallable, 
    isInstalled,
    isOnline,
    installApp, 
    updateAvailable, 
    updateApp, 
    showNotification, 
    requestNotificationPermission,
    installPromptShown,
    notificationPermission,
    addToHomeScreen,
    scheduleNotification
  } = usePWA();
  const [showPrompt, setShowPrompt] = React.useState(false);
  const [showUpdatePrompt, setShowUpdatePrompt] = React.useState(false);
  const [showPWAFeatures, setShowPWAFeatures] = React.useState(false);

  React.useEffect(() => {
    if (isInstallable && !installPromptShown) {
      // Show prompt after 30 seconds
      const timer = setTimeout(() => {
        setShowPrompt(true);
      }, 30000);

      return () => clearTimeout(timer);
    }
  }, [isInstallable]);

  React.useEffect(() => {
    if (updateAvailable) {
      setShowUpdatePrompt(true);
    }
  }, [updateAvailable]);
  // Show PWA features panel for installed apps
  React.useEffect(() => {
    if (isInstalled) {
      const timer = setTimeout(() => {
        setShowPWAFeatures(true);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isInstalled]);

  const handleInstall = () => {
    installApp();
    setShowPrompt(false);
  };

  const handleUpdate = () => {
    updateApp();
    setShowUpdatePrompt(false);
  };

  const handleNotificationRequest = async () => {
    const granted = await requestNotificationPermission();
    
    if (granted) {
      showNotification('નોટિફિકેશન ચાલુ!', {
        body: 'તમને હવે મહત્વપૂર્ણ અપડેટ્સ મળશે',
        tag: 'notification-enabled'
      });
      
      // Schedule a welcome notification
      scheduleNotification(
        'સ્વાગત છે!', 
        'રાજ ખોડિયાર મેટલ સિસ્ટમ તૈયાર છે', 
        3000
      );
    }
  };

  // PWA Features Panel for installed apps
  if (showPWAFeatures && isInstalled) {
    return (
      <div className="fixed bottom-4 right-4 w-80 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg shadow-lg p-4 z-50">
        <div className="flex items-start gap-3">
          <div className="bg-white bg-opacity-20 p-2 rounded-full flex-shrink-0">
            <Settings className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold mb-2">PWA ફીચર્સ સક્રિય!</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                {isOnline ? (
                  <Wifi className="w-4 h-4 text-green-300" />
                ) : (
                  <WifiOff className="w-4 h-4 text-orange-300" />
                )}
                <span>{isOnline ? 'ઓનલાઇન' : 'ઓફલાઇન મોડ'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Bell className={`w-4 h-4 ${notificationPermission === 'granted' ? 'text-green-300' : 'text-gray-300'}`} />
                <span>નોટિફિકેશન: {notificationPermission === 'granted' ? 'ચાલુ' : 'બંધ'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Download className="w-4 h-4 text-green-300" />
                <span>ઓફલાઇન સ્ટોરેજ: સક્રિય</span>
              </div>
            </div>
            {notificationPermission !== 'granted' && (
              <button
                onClick={handleNotificationRequest}
                className="mt-3 w-full bg-white bg-opacity-20 hover:bg-opacity-30 px-3 py-1.5 rounded text-sm font-medium transition-colors"
              >
                નોટિફિકેશન ચાલુ કરો
              </button>
            )}
          </div>
          <button
            onClick={() => setShowPWAFeatures(false)}
            className="text-white text-opacity-70 hover:text-opacity-100 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }
  // Update prompt
  if (showUpdatePrompt) {
    return (
      <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 bg-blue-600 text-white rounded-lg shadow-lg border border-blue-500 p-4 z-50">
        <div className="flex items-start gap-3">
          <div className="bg-blue-500 p-2 rounded-full flex-shrink-0">
            <RefreshCw className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold mb-1">
              નવું અપડેટ ઉપલબ્ધ છે!
            </h3>
            <p className="text-sm text-blue-100 mb-3">
              નવા ફીચર્સ અને સુધારા સાથે તમારી એપ અપડેટ કરો.
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleUpdate}
                className="flex items-center gap-1 bg-white text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded text-sm font-medium transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                અપડેટ કરો
              </button>
              <button
                onClick={() => setShowUpdatePrompt(false)}
                className="text-blue-100 hover:text-white px-2 py-1.5 text-sm"
              >
                પછીથી
              </button>
            </div>
          </div>
          <button
            onClick={() => setShowUpdatePrompt(false)}
            className="text-blue-200 hover:text-white p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // Install prompt
  if (!isInstallable || !showPrompt) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 bg-gradient-to-br from-white to-blue-50 rounded-lg shadow-xl border border-blue-200 p-4 z-50 space-y-4">
      <div className="flex items-start gap-3">
        <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-full flex-shrink-0">
          <Smartphone className="w-5 h-5 text-blue-600" />
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-gray-800 mb-1">
            એપ ઇન્સ્ટોલ કરો
          </h3>
          <p className="text-sm text-gray-600 mb-3">
            🚀 ઝડપી એક્સેસ, ઓફલાઇન કામ, અને બેહતર પરફોર્મન્સ મેળવો!
          </p>
          <div className="flex flex-wrap gap-1 mb-3">
            <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">ઓફલાઇન</span>
            <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full">ઝડપી</span>
            <span className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded-full">સુરક્ષિત</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleInstall}
              className="flex items-center gap-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all transform hover:scale-105 shadow-lg"
            >
              <Download className="w-4 h-4" />
              ઇન્સ્ટોલ
            </button>
            <button
              onClick={addToHomeScreen}
              className="text-gray-600 hover:text-gray-800 px-2 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              મેન્યુઅલ
            </button>
            <button
              onClick={() => setShowPrompt(false)}
              className="text-gray-500 hover:text-gray-700 px-2 py-1.5 text-sm"
            >
              પછીથી
            </button>
          </div>
        </div>
        <button
          onClick={() => setShowPrompt(false)}
          className="text-gray-400 hover:text-gray-600 p-1"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      
      {/* Notification permission prompt */}
      {notificationPermission === 'default' && (
        <div className="border-t pt-3">
          <div className="flex items-center gap-2 mb-2">
            <Bell className="w-4 h-4 text-orange-600" />
            <span className="text-sm font-medium text-gray-700">નોટિફિકેશન ચાલુ કરો</span>
          </div>
          <p className="text-xs text-gray-600 mb-2">
            📱 બિલ રિમાઇન્ડર, પેમેન્ટ અલર્ટ અને અપડેટ્સ મેળવો
          </p>
          <button
            onClick={handleNotificationRequest}
            className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-all transform hover:scale-105"
          >
            નોટિફિકેશન ચાલુ કરો
          </button>
        </div>
      )}
    </div>
  );
}