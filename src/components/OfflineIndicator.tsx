import React from 'react';
import { WifiOff, Wifi, Database, FolderSync as Sync, AlertTriangle } from 'lucide-react';
import { usePWA } from '../hooks/usePWA';

export default function OfflineIndicator() {
  const { isOnline, enableBackgroundSync } = usePWA();
  const [showOfflineMessage, setShowOfflineMessage] = React.useState(false);
  const [offlineData, setOfflineData] = React.useState(0);
  const [syncInProgress, setSyncInProgress] = React.useState(false);

  React.useEffect(() => {
    if (!isOnline) {
      setShowOfflineMessage(true);
      // Count offline data
      const bills = JSON.parse(localStorage.getItem('rajKhodiyarBills') || '[]');
      const kapshiBills = JSON.parse(localStorage.getItem('rajKhodiyarKapshiBills') || '[]');
      const sales = JSON.parse(localStorage.getItem('rajKhodiyarSales') || '[]');
      setOfflineData(bills.length + kapshiBills.length + sales.length);
    } else {
      // Sync data when back online
      if (showOfflineMessage && offlineData > 0) {
        handleSync();
      }
      // Hide message after 3 seconds when back online
      const timer = setTimeout(() => {
        setShowOfflineMessage(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isOnline]);

  const handleSync = async () => {
    setSyncInProgress(true);
    try {
      await enableBackgroundSync('offline-data-sync');
      setTimeout(() => {
        setSyncInProgress(false);
        setOfflineData(0);
      }, 2000);
    } catch (error) {
      console.error('Sync failed:', error);
      setSyncInProgress(false);
    }
  };

  if (!showOfflineMessage) return null;

  return (
    <div className={`fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 rounded-lg shadow-xl p-3 z-50 transition-all transform ${
      isOnline
        ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white'
        : 'bg-gradient-to-r from-orange-500 to-red-500 text-white'
    }`}>
      <div className="flex items-center gap-3">
        {isOnline ? (
          <Wifi className="w-5 h-5 flex-shrink-0" />
        ) : (
          <WifiOff className="w-5 h-5 flex-shrink-0" />
        )}
        <div className="flex-1 min-w-0">
          <p className="font-bold text-sm">
            {isOnline ? 'ઓનલાઇન' : 'ઓફલાઇન'}
          </p>
          <p className="text-xs opacity-90 truncate">
            {isOnline
              ? syncInProgress
                ? 'સિંક થઈ રહ્યું છે...'
                : 'કનેક્ટેડ'
              : `${offlineData} રેકોર્ડ્સ સેવ થયા`
            }
          </p>
        </div>
        {syncInProgress && (
          <Sync className="w-4 h-4 animate-spin flex-shrink-0" />
        )}
      </div>

      <div className="mt-2 pt-2 border-t border-white border-opacity-30">
        <p className="text-xs font-medium text-center">Raj Khodiyar Metal</p>
      </div>
    </div>
  );
}