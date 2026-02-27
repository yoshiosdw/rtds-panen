// ================================
// 🔄 SYNC STORE (ZUSTAND)
// ================================

import { create } from 'zustand';
import { getQueueCount, getQueueStats } from '../services/offlineQueue';
import { syncData, onSyncComplete, isOnline as checkOnline, SyncResult } from '../services/syncService';
import { useDataStore } from './dataStore';

interface SyncState {
  queueCount: number;
  isOnline: boolean;
  isSyncing: boolean;
  lastSyncTime: number | null;
  lastSyncResult: SyncResult | null;

  // Actions
  updateQueueCount: () => Promise<void>;
  updateOnlineStatus: () => void;
  performSync: () => Promise<SyncResult>;
  initialize: () => void;
}

export const useSyncStore = create<SyncState>((set, get) => ({
  queueCount: 0,
  isOnline: navigator.onLine,
  isSyncing: false,
  lastSyncTime: null,
  lastSyncResult: null,

  updateQueueCount: async () => {
    const count = await getQueueCount();
    set({ queueCount: count });
  },

  updateOnlineStatus: () => {
    set({ isOnline: checkOnline() });
  },

  performSync: async () => {
    if (get().isSyncing) {
      console.log('Sync already in progress');
      return get().lastSyncResult || {
        status: 'idle' as const,
        synced: 0,
        failed: 0,
        total: 0,
        errors: []
      };
    }

    set({ isSyncing: true });

    try {
      const result = await syncData();
      set({
        lastSyncResult: result,
        lastSyncTime: Date.now(),
        isSyncing: false
      });
      
      // Update queue count after sync
      await get().updateQueueCount();

      return result;
    } catch (error) {
      set({ isSyncing: false });
      throw error;
    }
  },

  initialize: () => {
    // Listen to online/offline events
    const handleOnline = () => {
      get().updateOnlineStatus();
      get().performSync();
    };

    const handleOffline = () => {
      get().updateOnlineStatus();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Listen to sync completion events
    const unsubscribe = onSyncComplete((result) => {
      set({
        lastSyncResult: result,
        lastSyncTime: Date.now()
      });
      get().updateQueueCount();
      
      // Refresh data store if items were synced
      if (result.synced > 0) {
        useDataStore.getState().refreshAll();
      }
    });

    // Initial queue count
    get().updateQueueCount();

    // Cleanup function (though we can't call it in Zustand)
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      unsubscribe();
    };
  }
}));
