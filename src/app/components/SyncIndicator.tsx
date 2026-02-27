// ================================
// 🔄 SYNC INDICATOR COMPONENT
// ================================

import { useEffect } from 'react';
import { useSyncStore } from '../stores/syncStore';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { CloudOff, Cloud, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export function SyncIndicator() {
  const { 
    queueCount, 
    isOnline, 
    isSyncing, 
    lastSyncResult,
    updateQueueCount, 
    performSync,
    initialize 
  } = useSyncStore();

  useEffect(() => {
    initialize();
    updateQueueCount();

    // Update queue count periodically
    const interval = setInterval(() => {
      updateQueueCount();
    }, 5000);

    return () => clearInterval(interval);
  }, [initialize, updateQueueCount]);

  useEffect(() => {
    if (lastSyncResult && lastSyncResult.status === 'success' && lastSyncResult.synced > 0) {
      toast.success(`✅ ${lastSyncResult.synced} data berhasil disinkronisasi`);
    } else if (lastSyncResult && lastSyncResult.status === 'error') {
      toast.error(`❌ Gagal sinkronisasi ${lastSyncResult.failed} data`);
    }
  }, [lastSyncResult]);

  const handleManualSync = async () => {
    if (isSyncing || !isOnline) return;
    
    toast.info('🔄 Memulai sinkronisasi...');
    await performSync();
  };

  return (
    <div className="flex items-center gap-2">
      {/* Online/Offline Status */}
      {isOnline ? (
        <Badge variant="outline" className="gap-1">
          <Cloud className="w-3 h-3 text-green-600" />
          <span className="text-xs">Online</span>
        </Badge>
      ) : (
        <Badge variant="outline" className="gap-1">
          <CloudOff className="w-3 h-3 text-red-600" />
          <span className="text-xs">Offline</span>
        </Badge>
      )}

      {/* Queue Count */}
      {queueCount > 0 && (
        <Badge variant="secondary" className="gap-1">
          <AlertCircle className="w-3 h-3" />
          <span className="text-xs">{queueCount} pending</span>
        </Badge>
      )}

      {/* Sync Status */}
      {isSyncing && (
        <Badge variant="outline" className="gap-1">
          <RefreshCw className="w-3 h-3 animate-spin" />
          <span className="text-xs">Syncing...</span>
        </Badge>
      )}

      {/* Manual Sync Button */}
      <Button
        size="sm"
        variant="ghost"
        onClick={handleManualSync}
        disabled={isSyncing || !isOnline || queueCount === 0}
        className="h-7 px-2"
      >
        <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
      </Button>
    </div>
  );
}
