// ================================
// 🔄 OFFLINE QUEUE SERVICE
// ================================
// Using localforage (IndexedDB) for persistent offline storage

import localforage from 'localforage';

export interface QueueItem {
  id: string;
  method: 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  endpoint: string;
  payload: any;
  timestamp: number;
  retries: number;
}

// Create isolated instance for offline queue
const queueStore = localforage.createInstance({
  name: 'PlantationApp',
  storeName: 'offlineQueue',
  description: 'Offline sync queue for plantation operations'
});

// ================================
// QUEUE OPERATIONS (OPTIMIZED)
// ================================

export async function addToQueue(item: Omit<QueueItem, 'id' | 'timestamp' | 'retries'>): Promise<void> {
  const id = `queue_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const queueItem: QueueItem = {
    ...item,
    id,
    timestamp: Date.now(),
    retries: 0
  };

  // Save item individually for performance with large payloads (photos)
  await queueStore.setItem(id, queueItem);
  console.log('✅ Item added to offline queue:', id);
}

export async function getQueue(): Promise<QueueItem[]> {
  const queue: QueueItem[] = [];
  await queueStore.iterate((value: QueueItem) => {
    queue.push(value);
  });
  // Sort by timestamp
  return queue.sort((a, b) => a.timestamp - b.timestamp);
}

export async function clearQueue(): Promise<void> {
  await queueStore.clear();
  console.log('🧹 Queue cleared');
}

export async function removeFromQueue(id: string): Promise<void> {
  await queueStore.removeItem(id);
  console.log('🗑️ Item removed from queue:', id);
}

export async function updateQueueItem(id: string, updates: Partial<QueueItem>): Promise<void> {
  const item = await queueStore.getItem<QueueItem>(id);
  if (item) {
    await queueStore.setItem(id, { ...item, ...updates });
  }
}

export async function getQueueCount(): Promise<number> {
  const length = await queueStore.length();
  return length;
}

// ================================
// STATISTICS
// ================================

export async function getQueueStats() {
  const queue = await getQueue();
  
  const stats = {
    total: queue.length,
    pending: queue.filter(q => q.retries === 0).length,
    retrying: queue.filter(q => q.retries > 0).length,
    oldestTimestamp: queue.length > 0 ? Math.min(...queue.map(q => q.timestamp)) : null,
    newestTimestamp: queue.length > 0 ? Math.max(...queue.map(q => q.timestamp)) : null
  };

  return stats;
}

// ================================
// CACHE FOR OFFLINE DATA
// ================================

const cacheStore = localforage.createInstance({
  name: 'PlantationApp',
  storeName: 'dataCache',
  description: 'Cached data for offline viewing'
});

export async function cacheData<T>(key: string, data: T): Promise<void> {
  await cacheStore.setItem(key, {
    data,
    timestamp: Date.now()
  });
}

export async function getCachedData<T>(key: string): Promise<T | null> {
  const cached = await cacheStore.getItem<{ data: T; timestamp: number }>(key);
  return cached ? cached.data : null;
}

export async function clearCache(): Promise<void> {
  await cacheStore.clear();
  console.log('🧹 Cache cleared');
}
