// ================================
// 🔄 SYNC SERVICE (PRODUCTION READY)
// ================================
// Handles automatic background sync when online

import { getQueue, removeFromQueue, updateQueueItem, clearQueue, QueueItem } from './offlineQueue';
import { panenApi, tbsApi, chatApi, giatPejabatApi } from './api';

export type SyncStatus = 'idle' | 'syncing' | 'success' | 'error';

export interface SyncResult {
  status: SyncStatus;
  synced: number;
  failed: number;
  total: number;
  errors: Array<{ item: QueueItem; error: string }>;
}

// Sync event listeners
type SyncListener = (result: SyncResult) => void;
const syncListeners: SyncListener[] = [];

export function onSyncComplete(listener: SyncListener) {
  syncListeners.push(listener);
  return () => {
    const index = syncListeners.indexOf(listener);
    if (index > -1) {
      syncListeners.splice(index, 1);
    }
  };
}

function notifySyncComplete(result: SyncResult) {
  syncListeners.forEach(listener => listener(result));
}

// ================================
// SYNC LOGIC
// ================================

let isSyncing = false;
const MAX_RETRIES = 3;

export async function syncData(): Promise<SyncResult> {
  // Prevent concurrent sync
  if (isSyncing) {
    console.log('⏳ Sync already in progress...');
    return {
      status: 'idle',
      synced: 0,
      failed: 0,
      total: 0,
      errors: []
    };
  }

  // Check online status
  if (!navigator.onLine) {
    console.log('📴 Device is offline, skipping sync');
    return {
      status: 'idle',
      synced: 0,
      failed: 0,
      total: 0,
      errors: []
    };
  }

  isSyncing = true;
  console.log('🔄 Starting sync...');

  const queue = await getQueue();
  const total = queue.length;

  if (total === 0) {
    console.log('✅ Queue is empty, nothing to sync');
    isSyncing = false;
    return {
      status: 'success',
      synced: 0,
      failed: 0,
      total: 0,
      errors: []
    };
  }

  let synced = 0;
  let failed = 0;
  const errors: Array<{ item: QueueItem; error: string }> = [];

  const token = localStorage.getItem('token');
  if (!token) {
    console.error('❌ No auth token found, cannot sync');
    // We try to sync anyway if the API doesn't require token for some reason, 
    // or we let the API fail. But our api.ts handles token injection.
    // If we return error here, we strip the user of ability to sync public data (if any).
    // But for this app, everything is likely protected.
    // Let's proceed and let the API fail if token is missing/invalid.
  }

  // Process each item in queue
  for (const item of queue) {
    try {
      // Skip if max retries exceeded
      if (item.retries >= MAX_RETRIES) {
        console.warn(`⚠️ Max retries exceeded for item ${item.id}`);
        failed++;
        errors.push({ item, error: 'Max retries exceeded' });
        await removeFromQueue(item.id);
        continue;
      }

      console.log(`📤 Syncing item ${item.id}:`, item.endpoint);

      // Route to appropriate API based on endpoint and method
      let response;
      const { method, endpoint, payload } = item;
      
      if (endpoint.includes('/panen')) {
        response = await panenApi.create(payload);
      } else if (endpoint.includes('/tbs')) {
        response = await tbsApi.create(payload);
      } else if (endpoint.includes('/chat')) {
        response = await chatApi.create(payload);
      } else if (endpoint.includes('/giat-pejabat')) {
        // Giat Pejabat can be POST (create) or PATCH (update)
        if (method === 'PATCH' && payload.id) {
          response = await giatPejabatApi.update(payload.id, payload);
        } else {
          response = await giatPejabatApi.create(payload);
        }
      } else {
        throw new Error(`Unknown endpoint: ${endpoint}`);
      }

      if (response.success) {
        console.log(`✅ Successfully synced item ${item.id}`);
        synced++;
        await removeFromQueue(item.id);
      } else {
        throw new Error((response as any).error || 'Sync failed');
      }

    } catch (error: any) {
      console.error(`❌ Failed to sync item ${item.id}:`, error);
      
      // Increment retry count
      await updateQueueItem(item.id, {
        retries: item.retries + 1
      });

      failed++;
      errors.push({ item, error: error.message });
    }
  }

  isSyncing = false;

  const result: SyncResult = {
    status: failed === 0 ? 'success' : 'error',
    synced,
    failed,
    total,
    errors
  };

  console.log('🏁 Sync completed:', result);

  // Notify listeners
  notifySyncComplete(result);

  return result;
}

// ================================
// AUTO SYNC ON ONLINE
// ================================

let autoSyncEnabled = false;

export function enableAutoSync() {
  if (autoSyncEnabled) return;

  autoSyncEnabled = true;

  // 1. Sync when coming online
  window.addEventListener('online', handleOnline);

  // 2. Sync on page visibility change (when user returns to tab)
  document.addEventListener('visibilitychange', handleVisibilityChange);

  // 3. Register Background Sync (if supported by browser/PWA)
  if ('serviceWorker' in navigator && 'SyncManager' in window) {
    navigator.serviceWorker.ready.then((registration: any) => {
      registration.sync.register('sync-plantation-data')
        .then(() => console.log('✅ Background Sync registered'))
        .catch((err: any) => console.warn('⚠️ Background Sync registration failed:', err));
    });
  }

  console.log('✅ Auto-sync system enabled');
}

export function disableAutoSync() {
  if (!autoSyncEnabled) return;

  autoSyncEnabled = false;

  window.removeEventListener('online', handleOnline);
  document.removeEventListener('visibilitychange', handleVisibilityChange);

  console.log('⏸️ Auto-sync disabled');
}

async function handleOnline() {
  console.log('🌐 Device came online, triggering sync...');
  await syncData();
}

async function handleVisibilityChange() {
  if (!document.hidden && navigator.onLine) {
    console.log('👁️ Page visible and online, triggering sync...');
    await syncData();
  }
}

// ================================
// MANUAL SYNC TRIGGER
// ================================

export async function forceSyncNow(): Promise<SyncResult> {
  console.log('🔄 Manual sync triggered');
  return await syncData();
}

// ================================
// SYNC STATUS
// ================================

export function isSyncInProgress(): boolean {
  return isSyncing;
}

export function isOnline(): boolean {
  return navigator.onLine;
}
