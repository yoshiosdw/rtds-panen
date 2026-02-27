import { Link, useLocation } from 'react-router';
import { LayoutDashboard, Shield, RefreshCw } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import { forceSyncNow } from '../services/syncService';
import { useDataStore } from '../stores/dataStore';
import { useState } from 'react';
import { toast } from 'sonner';

export function BottomNav() {
  const location = useLocation();
  const { user } = useAuthStore();
  const { refreshAll } = useDataStore();
  const [syncing, setSyncing] = useState(false);

  if (!user) return null;

  const handleSync = async () => {
    setSyncing(true);
    try {
      const result = await forceSyncNow();
      if (result.synced > 0) {
        toast.success(`Berhasil sinkronisasi ${result.synced} data`);
        refreshAll();
      } else if (result.total === 0) {
        toast.info('Data sudah sinkron');
      }
    } catch (e) {
      toast.error('Gagal sinkronisasi');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 pb-safe z-50 shadow-lg">
      <nav className="flex items-center justify-around max-w-lg mx-auto">
        <Link 
          to="/dashboard" 
          className={`flex flex-col items-center p-2 rounded-lg transition-colors ${
            location.pathname === '/dashboard' ? 'text-green-600 bg-green-50' : 'text-gray-500'
          }`}
        >
          <LayoutDashboard className="w-6 h-6" />
          <span className="text-[10px] font-medium mt-1">Beranda</span>
        </Link>
        
        <button
          onClick={handleSync}
          disabled={syncing}
          className={`flex flex-col items-center p-2 rounded-lg transition-colors text-gray-500`}
        >
          <RefreshCw className={`w-6 h-6 ${syncing ? 'animate-spin text-green-600' : ''}`} />
          <span className="text-[10px] font-medium mt-1">Sinkron</span>
        </button>

        {(() => {
          const roleName = typeof user.role === 'string' ? user.role : user.role?.name;
          if (roleName?.toLowerCase().includes('admin')) {
            return (
              <Link 
                to="/admin" 
                className={`flex flex-col items-center p-2 rounded-lg transition-colors ${
                  location.pathname === '/admin' ? 'text-green-600 bg-green-50' : 'text-gray-500'
                }`}
              >
                <Shield className="w-6 h-6" />
                <span className="text-[10px] font-medium mt-1">Manajemen</span>
              </Link>
            );
          }
          return null;
        })()}
      </nav>
    </div>
  );
}
