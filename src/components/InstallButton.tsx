import React, { useState, useEffect } from 'react';
import { Download, Monitor, Smartphone } from 'lucide-react';

export default function InstallButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [platform, setPlatform] = useState<'windows' | 'android' | 'other'>('other');

  useEffect(() => {
    // Detect platform
    const userAgent = window.navigator.userAgent.toLowerCase();
    if (userAgent.includes('windows') || userAgent.includes('win32') || userAgent.includes('win64')) {
      setPlatform('windows');
    } else if (userAgent.includes('android')) {
      setPlatform('android');
    } else {
      setPlatform('other');
    }

    // Listen for install prompt
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstallable(false);
    }

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === 'accepted') {
      setIsInstallable(false);
    }

    setDeferredPrompt(null);
  };

  if (!isInstallable) return null;

  return (
    <button
      onClick={handleInstall}
      className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-4 py-2 rounded-lg font-medium transition-all transform hover:scale-105 shadow-lg"
      title={platform === 'windows' ? 'Windows એપ તરીકે ઇન્સ્ટોલ કરો' : 'એપ ઇન્સ્ટોલ કરો'}
    >
      {platform === 'windows' ? (
        <Monitor className="w-5 h-5" />
      ) : (
        <Smartphone className="w-5 h-5" />
      )}
      <span className="hidden sm:inline">
        {platform === 'windows' ? 'PC પર ઇન્સ્ટોલ કરો' : 'ઇન્સ્ટોલ કરો'}
      </span>
      <Download className="w-4 h-4 sm:hidden" />
    </button>
  );
}
