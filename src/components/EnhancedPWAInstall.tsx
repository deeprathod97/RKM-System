import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone, RefreshCw, Bell, Wifi, WifiOff, Settings, Star, Zap, Shield, Globe, Monitor, Tablet } from 'lucide-react';
import { usePWA } from '../hooks/usePWA';

export default function EnhancedPWAInstall() {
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

  const [showPrompt, setShowPrompt] = useState(false);
  const [showUpdatePrompt, setShowUpdatePrompt] = useState(false);
  const [showPWAFeatures, setShowPWAFeatures] = useState(false);
  const [showAdvancedFeatures, setShowAdvancedFeatures] = useState(false);
  const [installStep, setInstallStep] = useState(0);
  const [platform, setPlatform] = useState<'windows' | 'android' | 'ios' | 'other'>('other');

  useEffect(() => {
    // Detect platform
    const userAgent = window.navigator.userAgent.toLowerCase();
    if (userAgent.includes('windows') || userAgent.includes('win32') || userAgent.includes('win64')) {
      setPlatform('windows');
    } else if (userAgent.includes('android')) {
      setPlatform('android');
    } else if (userAgent.includes('iphone') || userAgent.includes('ipad')) {
      setPlatform('ios');
    } else {
      setPlatform('other');
    }
  }, []);

  useEffect(() => {
    if (isInstallable && !installPromptShown) {
      // Show enhanced prompt after 20 seconds
      const timer = setTimeout(() => {
        setShowPrompt(true);
      }, 20000);
      return () => clearTimeout(timer);
    }
  }, [isInstallable]);

  useEffect(() => {
    if (updateAvailable) {
      setShowUpdatePrompt(true);
    }
  }, [updateAvailable]);

  useEffect(() => {
    if (isInstalled) {
      const timer = setTimeout(() => {
        setShowPWAFeatures(true);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isInstalled]);

  const handleInstall = async () => {
    setInstallStep(1);
    await installApp();
    setInstallStep(2);
    setTimeout(() => {
      setShowPrompt(false);
      setInstallStep(0);
    }, 2000);
  };

  const handleUpdate = () => {
    updateApp();
    setShowUpdatePrompt(false);
  };

  const handleNotificationRequest = async () => {
    const granted = await requestNotificationPermission();
    
    if (granted) {
      showNotification('🎉 નોટિફિકેશન સક્રિય!', {
        body: 'તમને હવે મહત્વપૂર્ણ અપડેટ્સ અને રિમાઇન્ડર મળશે',
        tag: 'notification-enabled',
        actions: [
          { action: 'test', title: 'ટેસ્ટ નોટિફિકેશન', icon: '/icons/icon-192x192.png' }
        ]
      });
      
      // Schedule welcome notifications
      scheduleNotification('🚀 સ્વાગત છે!', 'રાજ ખોડિયાર મેટલ સિસ્ટમ તૈયાર છે', 3000);
      scheduleNotification('💡 ટિપ', 'તમે હવે ઓફલાઇન પણ કામ કરી શકો છો!', 10000);
    }
  };

  // Enhanced PWA Features Panel
  if (showPWAFeatures && isInstalled) {
    return (
      <div className="fixed bottom-4 right-4 w-96 bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 text-white rounded-xl shadow-2xl p-6 z-50 border border-white/20">
        <div className="flex items-start gap-4">
          <div className="bg-white/20 p-3 rounded-full flex-shrink-0 backdrop-blur-sm">
            <Zap className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-300" />
              PWA સુપર પાવર્સ સક્રિય!
            </h3>
            
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3 bg-white/10 rounded-lg p-2 backdrop-blur-sm">
                {isOnline ? (
                  <Wifi className="w-5 h-5 text-green-300" />
                ) : (
                  <WifiOff className="w-5 h-5 text-orange-300" />
                )}
                <div>
                  <div className="font-medium">{isOnline ? '🌐 ઓનલાઇન મોડ' : '📱 ઓફલાઇન મોડ'}</div>
                  <div className="text-xs opacity-80">
                    {isOnline ? 'રિયલ-ટાઇમ સિંક સક્રિય' : 'લોકલ સ્ટોરેજ સક્રિય'}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-3 bg-white/10 rounded-lg p-2 backdrop-blur-sm">
                <Bell className={`w-5 h-5 ${notificationPermission === 'granted' ? 'text-green-300' : 'text-gray-300'}`} />
                <div>
                  <div className="font-medium">
                    🔔 નોટિફિકેશન: {notificationPermission === 'granted' ? 'સક્રિય' : 'બંધ'}
                  </div>
                  <div className="text-xs opacity-80">
                    {notificationPermission === 'granted' ? 'અલર્ટ અને રિમાઇન્ડર મળશે' : 'અલર્ટ મેળવવા માટે ચાલુ કરો'}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-3 bg-white/10 rounded-lg p-2 backdrop-blur-sm">
                <Shield className="w-5 h-5 text-blue-300" />
                <div>
                  <div className="font-medium">🛡️ સુરક્ષિત સ્ટોરેજ</div>
                  <div className="text-xs opacity-80">તમારો ડેટા સુરક્ષિત છે</div>
                </div>
              </div>
              
              <div className="flex items-center gap-3 bg-white/10 rounded-lg p-2 backdrop-blur-sm">
                <Download className="w-5 h-5 text-purple-300" />
                <div>
                  <div className="font-medium">⚡ ઝડપી લોડિંગ</div>
                  <div className="text-xs opacity-80">કેશ્ડ ડેટા સાથે</div>
                </div>
              </div>
            </div>
            
            <div className="flex gap-2 mt-4">
              {notificationPermission !== 'granted' && (
                <button
                  onClick={handleNotificationRequest}
                  className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 px-3 py-2 rounded-lg text-sm font-medium transition-all transform hover:scale-105"
                >
                  🔔 નોટિફિકેશન ચાલુ કરો
                </button>
              )}
              <button
                onClick={() => setShowAdvancedFeatures(true)}
                className="flex-1 bg-white/20 hover:bg-white/30 px-3 py-2 rounded-lg text-sm font-medium transition-colors backdrop-blur-sm"
              >
                વધુ ફીચર્સ
              </button>
            </div>
          </div>
          <button
            onClick={() => setShowPWAFeatures(false)}
            className="text-white/70 hover:text-white p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  // Advanced Features Modal
  if (showAdvancedFeatures) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Settings className="w-7 h-7" />
                PWA એડવાન્સ ફીચર્સ
              </h2>
              <button
                onClick={() => setShowAdvancedFeatures(false)}
                className="text-white/80 hover:text-white p-2"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>
          
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-xl border border-blue-200">
                <div className="flex items-center gap-3 mb-3">
                  <Globe className="w-6 h-6 text-blue-600" />
                  <h3 className="font-bold text-gray-800">ઓફલાઇન કેપેબિલિટી</h3>
                </div>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• સંપૂર્ણ ઓફલાઇન કામકાજ</li>
                  <li>• ઓટોમેટિક ડેટા સિંક</li>
                  <li>• બેકગ્રાઉન્ડ અપડેટ્સ</li>
                  <li>• કેશ મેનેજમેન્ટ</li>
                </ul>
              </div>
              
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-xl border border-green-200">
                <div className="flex items-center gap-3 mb-3">
                  <Bell className="w-6 h-6 text-green-600" />
                  <h3 className="font-bold text-gray-800">સ્માર્ટ નોટિફિકેશન</h3>
                </div>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• બિલ રિમાઇન્ડર</li>
                  <li>• પેમેન્ટ અલર્ટ</li>
                  <li>• દૈનિક સારાંશ</li>
                  <li>• કસ્ટમ અલર્ટ</li>
                </ul>
              </div>
              
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-xl border border-purple-200">
                <div className="flex items-center gap-3 mb-3">
                  <Shield className="w-6 h-6 text-purple-600" />
                  <h3 className="font-bold text-gray-800">સિક્યુરિટી</h3>
                </div>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• એન્ક્રિપ્ટેડ સ્ટોરેજ</li>
                  <li>• સિક્યોર કનેક્શન</li>
                  <li>• ડેટા બેકઅપ</li>
                  <li>• પ્રાઇવસી પ્રોટેક્શન</li>
                </ul>
              </div>
              
              <div className="bg-gradient-to-br from-orange-50 to-red-50 p-4 rounded-xl border border-orange-200">
                <div className="flex items-center gap-3 mb-3">
                  <Zap className="w-6 h-6 text-orange-600" />
                  <h3 className="font-bold text-gray-800">પરફોર્મન્સ</h3>
                </div>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• ઝડપી લોડિંગ</li>
                  <li>• મેમરી ઓપ્ટિમાઇઝેશન</li>
                  <li>• બેટરી સેવિંગ</li>
                  <li>• સ્માર્ટ કેશિંગ</li>
                </ul>
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-xl border border-indigo-200">
              <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-500" />
                PWA ફાયદા
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <div className="font-medium text-gray-700">📱 નેટિવ એપ જેવો અનુભવ</div>
                  <div className="text-gray-600">હોમ સ્ક્રીન પર ઇન્સ્ટોલ</div>
                </div>
                <div>
                  <div className="font-medium text-gray-700">⚡ ઝડપી અને હળવું</div>
                  <div className="text-gray-600">ઓછો ડેટા વપરાશ</div>
                </div>
                <div>
                  <div className="font-medium text-gray-700">🔄 ઓટો અપડેટ</div>
                  <div className="text-gray-600">હંમેશા લેટેસ્ટ વર્ઝન</div>
                </div>
              </div>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={handleNotificationRequest}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-4 py-3 rounded-xl font-medium transition-all transform hover:scale-105"
              >
                🔔 નોટિફિકેશન સેટઅપ
              </button>
              <button
                onClick={() => setShowAdvancedFeatures(false)}
                className="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl font-medium transition-colors"
              >
                બંધ કરો
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Update prompt
  if (showUpdatePrompt) {
    return (
      <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-xl shadow-2xl border border-white/20 p-6 z-50">
        <div className="flex items-start gap-4">
          <div className="bg-white/20 p-3 rounded-full flex-shrink-0 backdrop-blur-sm">
            <RefreshCw className="w-6 h-6 animate-spin" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-300" />
              🚀 નવું અપડેટ તૈયાર!
            </h3>
            <p className="text-sm text-green-100 mb-4">
              નવા ફીચર્સ, બગ ફિક્સ અને પરફોર્મન્સ સુધારા સાથે તમારી એપ અપડેટ કરો.
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleUpdate}
                className="flex items-center gap-2 bg-white text-green-600 hover:bg-green-50 px-4 py-2 rounded-lg text-sm font-medium transition-all transform hover:scale-105"
              >
                <RefreshCw className="w-4 h-4" />
                હવે અપડેટ કરો
              </button>
              <button
                onClick={() => setShowUpdatePrompt(false)}
                className="text-green-100 hover:text-white px-3 py-2 text-sm"
              >
                પછીથી
              </button>
            </div>
          </div>
          <button
            onClick={() => setShowUpdatePrompt(false)}
            className="text-green-200 hover:text-white p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  // Floating Install Button (always visible when installable)
  if (isInstallable && !isInstalled && !showPrompt) {
    return (
      <button
        onClick={() => setShowPrompt(true)}
        className="fixed bottom-20 right-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white p-4 rounded-full shadow-2xl z-40 transition-all transform hover:scale-110 animate-pulse"
        title="એપ ઇન્સ્ટોલ કરો"
      >
        <Download className="w-6 h-6" />
      </button>
    );
  }

  // Enhanced Install prompt
  if (!isInstallable || !showPrompt) return null;

  const getPlatformIcon = () => {
    switch (platform) {
      case 'windows':
        return <Monitor className="w-6 h-6" />;
      case 'android':
        return <Smartphone className="w-6 h-6" />;
      case 'ios':
        return <Tablet className="w-6 h-6" />;
      default:
        return <Download className="w-6 h-6" />;
    }
  };

  const getPlatformText = () => {
    switch (platform) {
      case 'windows':
        return {
          title: 'Windows એપ તરીકે ઇન્સ્ટોલ કરો',
          subtitle: '💻 તમારા કમ્પ્યુટર પર નેટિવ એપ જેવું'
        };
      case 'android':
        return {
          title: 'Android એપ તરીકે ઇન્સ્ટોલ કરો',
          subtitle: '📱 હોમ સ્ક્રીન પર ઍડ કરો'
        };
      case 'ios':
        return {
          title: 'iOS એપ તરીકે ઇન્સ્ટોલ કરો',
          subtitle: '📱 હોમ સ્ક્રીન પર ઍડ કરો'
        };
      default:
        return {
          title: 'એપ ઇન્સ્ટોલ કરો',
          subtitle: '🚀 બેહતર અનુભવ માટે'
        };
    }
  };

  const platformText = getPlatformText();

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-white/20 p-2 rounded-full backdrop-blur-sm">
              {getPlatformIcon()}
            </div>
            <h3 className="text-xl font-bold">{platformText.title}</h3>
          </div>
          <p className="text-blue-100">
            {platformText.subtitle}
          </p>
        </div>
        
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-3 rounded-xl border border-green-200">
              <div className="text-green-600 font-medium text-sm">📱 ઓફલાઇન કામ</div>
              <div className="text-xs text-gray-600">ઇન્ટરનેટ વિના પણ</div>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-3 rounded-xl border border-blue-200">
              <div className="text-blue-600 font-medium text-sm">⚡ ઝડપી લોડિંગ</div>
              <div className="text-xs text-gray-600">તુરંત ખુલે છે</div>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-3 rounded-xl border border-purple-200">
              <div className="text-purple-600 font-medium text-sm">🔔 અલર્ટ</div>
              <div className="text-xs text-gray-600">રિમાઇન્ડર મળશે</div>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-red-50 p-3 rounded-xl border border-orange-200">
              <div className="text-orange-600 font-medium text-sm">🛡️ સુરક્ષિત</div>
              <div className="text-xs text-gray-600">ડેટા સેફ છે</div>
            </div>
          </div>
          
          {installStep === 0 && (
            <div className="space-y-3">
              <button
                onClick={handleInstall}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 shadow-lg"
              >
                <Download className="w-5 h-5 inline mr-2" />
                ઇન્સ્ટોલ કરો
              </button>

              {platform === 'windows' && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm">
                  <p className="font-medium text-blue-900 mb-2">💡 Windows માં ઇન્સ્ટોલ કરવાની રીત:</p>
                  <ol className="text-blue-800 space-y-1 list-decimal list-inside">
                    <li>ઉપરનું બટન દબાવો</li>
                    <li>અથવા address bar માં <span className="font-bold">⊕ Install</span> આઇકન પર ક્લિક કરો</li>
                    <li>એપ Start Menu અને Desktop પર ઉમેરાશે</li>
                  </ol>
                </div>
              )}

              {platform === 'android' && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm">
                  <p className="font-medium text-green-900 mb-2">💡 Android માં ઇન્સ્ટોલ કરવાની રીત:</p>
                  <ol className="text-green-800 space-y-1 list-decimal list-inside">
                    <li>ઉપરનું બટન દબાવો</li>
                    <li>અથવા menu (⋮) માં "Add to Home screen" પસંદ કરો</li>
                    <li>એપ હોમ સ્ક્રીન પર ઉમેરાશે</li>
                  </ol>
                </div>
              )}

              {platform === 'ios' && (
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-sm">
                  <p className="font-medium text-purple-900 mb-2">💡 iPhone/iPad માં ઇન્સ્ટોલ કરવાની રીત:</p>
                  <ol className="text-purple-800 space-y-1 list-decimal list-inside">
                    <li>Safari માં નીચે <span className="font-bold">Share</span> બટન દબાવો</li>
                    <li>"Add to Home Screen" પસંદ કરો</li>
                    <li>એપ હોમ સ્ક્રીન પર ઉમેરાશે</li>
                  </ol>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  onClick={addToHomeScreen}
                  className="flex-1 text-gray-600 hover:text-gray-800 px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  મેન્યુઅલ ગાઇડ
                </button>
                <button
                  onClick={() => setShowPrompt(false)}
                  className="flex-1 text-gray-500 hover:text-gray-700 px-4 py-2 text-sm"
                >
                  પછીથી
                </button>
              </div>
            </div>
          )}
          
          {installStep === 1 && (
            <div className="text-center py-4">
              <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-3"></div>
              <p className="text-gray-600">ઇન્સ્ટોલ થઈ રહ્યું છે...</p>
            </div>
          )}
          
          {installStep === 2 && (
            <div className="text-center py-4">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-white text-xl">✓</span>
              </div>
              <p className="text-green-600 font-medium">સફળતાપૂર્વક ઇન્સ્ટોલ થયું!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}