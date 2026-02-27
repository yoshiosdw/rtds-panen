// ================================
// 📊 DATA STORE (ZUSTAND)
// ================================

import { create } from 'zustand';
import { panenApi, tbsApi, chatApi, giatPejabatApi, petugasApi, rekananApi } from '../services/api';
import { Panen, TbsTerima, Chat, GiatPejabat } from '../services/mockDatabase';
import { cacheData, getCachedData, getQueue } from '../services/offlineQueue';

interface DataState {
  // Panen
  panenList: Panen[];
  panenLoading: boolean;
  panenError: string | null;
  panenMeta: any;

  // TBS
  tbsList: TbsTerima[];
  tbsLoading: boolean;
  tbsError: string | null;
  tbsMeta: any;

  // Chat
  chatList: Chat[];
  chatLoading: boolean;
  chatError: string | null;
  chatMeta: any;

  // Giat Pejabat
  giatList: GiatPejabat[];
  giatLoading: boolean;
  giatError: string | null;
  giatMeta: any;

  // Reference Data
  petugasList: any[];
  petugasLoading: boolean;
  petugasError: string | null;
  
  rekananList: any[];
  rekananLoading: boolean;
  rekananError: string | null;

  // Actions
  fetchPanen: (params?: any) => Promise<void>;
  fetchTbs: (params?: any) => Promise<void>;
  fetchChat: (params?: any) => Promise<void>;
  fetchGiat: (params?: any) => Promise<void>;
  fetchPetugas: () => Promise<void>;
  fetchRekanan: () => Promise<void>;
  refreshAll: () => Promise<void>;
  addPanenOptimistic: (panen: Panen) => void;
  addTbsOptimistic: (tbs: TbsTerima) => void;
  addChatOptimistic: (chat: Chat) => void;
  addGiatOptimistic: (giat: GiatPejabat) => void;
  updateGiatOptimistic: (giat: GiatPejabat) => void;
}

export const useDataStore = create<DataState>((set, get) => ({
  // Initial state
  panenList: [],
  panenLoading: false,
  panenError: null,
  panenMeta: null,

  tbsList: [],
  tbsLoading: false,
  tbsError: null,
  tbsMeta: null,

  chatList: [],
  chatLoading: false,
  chatError: null,
  chatMeta: null,

  giatList: [],
  giatLoading: false,
  giatError: null,
  giatMeta: null,

  // Reference Data
  petugasList: [],
  petugasLoading: false,
  petugasError: null,

  rekananList: [],
  rekananLoading: false,
  rekananError: null,

  // Fetch Panen
  fetchPanen: async (params?: any) => {
    set({ panenLoading: true, panenError: null });

    try {
      const response = await panenApi.getAll(params);
      let dataList = [];
      let meta = null;

      if (response.success && response.data) {
        dataList = response.data;
        meta = response.meta;
        if (!params) await cacheData('panen', response.data);
      } else {
        const cached = await getCachedData<Panen[]>('panen');
        dataList = cached || [];
        if (!cached) set({ panenError: response.error || 'Failed to fetch' });
      }

      // Merge offline items
      if (!params || (params.page === 1)) {
        const queue = await getQueue();
        const pendingPanen = queue
          .filter(q => q.endpoint.includes('/api/panen') && q.method === 'POST')
          .map(q => ({ ...q.payload, isPending: true }));
        dataList = [...pendingPanen, ...dataList] as Panen[];
      }

      set({ panenList: dataList, panenMeta: meta, panenLoading: false });
    } catch (error: any) {
      const cached = await getCachedData<Panen[]>('panen');
      let dataList = cached || [];
      
      // Merge offline items even on catch
      const queue = await getQueue();
      const pendingPanen = queue
        .filter(q => q.endpoint === '/api/panen' && q.method === 'POST')
        .map(q => ({ ...q.payload, isPending: true }));
      dataList = [...pendingPanen, ...dataList];
      
      set({ panenList: dataList, panenError: error.message, panenLoading: false });
    }
  },

  // Fetch TBS
  fetchTbs: async (params?: any) => {
    set({ tbsLoading: true, tbsError: null });

    try {
      const response = await tbsApi.getAll(params);
      let dataList = [];
      let meta = null;

      if (response.success && response.data) {
        dataList = response.data;
        meta = response.meta;
        if (!params) await cacheData('tbs', response.data);
      } else {
        const cached = await getCachedData<TbsTerima[]>('tbs');
        dataList = cached || [];
        if (!cached) set({ tbsError: response.error || 'Failed to fetch' });
      }

      // Merge offline items
      if (!params || (params.page === 1)) {
        const queue = await getQueue();
        const pendingTbs = queue
          .filter(q => q.endpoint.includes('/api/tbs') && q.method === 'POST')
          .map(q => ({ ...q.payload, isPending: true }));
        dataList = [...pendingTbs, ...dataList] as TbsTerima[];
      }

      set({ tbsList: dataList, tbsMeta: meta, tbsLoading: false });
    } catch (error: any) {
      const cached = await getCachedData<TbsTerima[]>('tbs');
      let dataList = cached || [];
      
      const queue = await getQueue();
      const pendingTbs = queue
        .filter(q => q.endpoint === '/api/tbs' && q.method === 'POST')
        .map(q => ({ ...q.payload, isPending: true }));
      dataList = [...pendingTbs, ...dataList];

      set({ tbsList: dataList, tbsError: error.message, tbsLoading: false });
    }
  },

  // Fetch Chat
  fetchChat: async (params?: any) => {
    set({ chatLoading: true, chatError: null });

    try {
      const response = await chatApi.getAll(params);
      let dataList = [];
      let meta = null;

      if (response.success && response.data) {
        dataList = response.data;
        meta = response.meta;
        if (!params) await cacheData('chat', response.data);
      } else {
        const cached = await getCachedData<Chat[]>('chat');
        dataList = cached || [];
        if (!cached) set({ chatError: response.error || 'Failed to fetch' });
      }

      // Merge offline items
      if (!params || (params.page === 1)) {
        const queue = await getQueue();
        const pendingChat = queue
          .filter(q => q.endpoint.includes('/api/chat') && q.method === 'POST')
          .map(q => ({ ...q.payload, isPending: true }));
        dataList = [...pendingChat, ...dataList] as Chat[];
      }

      set({ chatList: dataList, chatMeta: meta, chatLoading: false });
    } catch (error: any) {
      const cached = await getCachedData<Chat[]>('chat');
      let dataList = cached || [];
      
      const queue = await getQueue();
      const pendingChat = queue
        .filter(q => q.endpoint === '/api/chat' && q.method === 'POST')
        .map(q => ({ ...q.payload, isPending: true }));
      dataList = [...pendingChat, ...dataList];

      set({ chatList: dataList, chatError: error.message, chatLoading: false });
    }
  },

  // Fetch Giat Pejabat
  fetchGiat: async (params?: any) => {
    set({ giatLoading: true, giatError: null });

    try {
      const response = await giatPejabatApi.getAll(params);
      let dataList: GiatPejabat[] = [];
      let meta = null;
 
      if (response.success && response.data) {
        dataList = response.data;
        meta = response.meta;
        if (!params) await cacheData('giat', response.data);
      } else {
        const cached = await getCachedData<GiatPejabat[]>('giat');
        dataList = cached || [];
        if (!cached) set({ giatError: response.error || 'Failed to fetch' });
      }

      // Merge offline items
      if (!params || (params.page === 1)) {
        const queue = await getQueue();
        
        // Handle New Items (POST)
        const pendingNew = queue
          .filter(q => q.endpoint.includes('/api/giat-pejabat') && q.method === 'POST')
          .map(q => ({ ...q.payload, isPending: true }));
        
        dataList = [...pendingNew, ...dataList];

        // Handle Updated Items (PATCH)
        const pendingUpdates = queue.filter(q => q.endpoint.includes('/api/giat-pejabat') && q.method === 'PATCH');
        pendingUpdates.forEach(q => {
          const index = dataList.findIndex(item => item.id === q.payload.id || item.client_id === q.payload.client_id);
          if (index !== -1) {
            dataList[index] = { ...dataList[index], ...q.payload, isPending: true };
          }
        });
      }

      set({ giatList: dataList, giatMeta: meta, giatLoading: false });
    } catch (error: any) {
      const cached = await getCachedData<GiatPejabat[]>('giat');
      let dataList: GiatPejabat[] = cached || [];
      
      const queue = await getQueue();
      
      // Handle New Items (POST)
      const pendingNew = queue
        .filter(q => q.endpoint.includes('/api/giat-pejabat') && q.method === 'POST')
        .map(q => ({ ...q.payload, isPending: true }));
      
      dataList = [...pendingNew, ...dataList];

      // Handle Updated Items (PATCH)
      const pendingUpdates = queue.filter(q => q.endpoint.includes('/api/giat-pejabat') && q.method === 'PATCH');
      pendingUpdates.forEach(q => {
        const index = dataList.findIndex(item => item.id === q.payload.id || item.client_id === q.payload.client_id);
        if (index !== -1) {
          dataList[index] = { ...dataList[index], ...q.payload, isPending: true };
        }
      });

      set({ giatList: dataList, giatError: error.message, giatLoading: false });
    }
  },

  // Fetch Petugas
  fetchPetugas: async () => {
    set({ petugasLoading: true, petugasError: null });
    try {
      const response = await petugasApi.getAll();
      if (response.success && response.data) {
        set({ petugasList: response.data, petugasLoading: false });
        await cacheData('petugas_list', response.data);
      } else {
        const cached = await getCachedData<any[]>('petugas_list');
        set({ petugasList: cached || [], petugasLoading: false });
        if (!cached) set({ petugasError: response.error || 'Failed to fetch petugas' });
      }
    } catch (error: any) {
      const cached = await getCachedData<any[]>('petugas_list');
      set({ petugasList: cached || [], petugasError: error.message, petugasLoading: false });
    }
  },

  // Fetch Rekanan
  fetchRekanan: async () => {
    set({ rekananLoading: true, rekananError: null });
    try {
      const response = await rekananApi.getAll();
      if (response.success && response.data) {
        set({ rekananList: response.data, rekananLoading: false });
        await cacheData('rekanan_list', response.data);
      } else {
        const cached = await getCachedData<any[]>('rekanan_list');
        set({ rekananList: cached || [], rekananLoading: false });
      }
    } catch (error: any) {
      const cached = await getCachedData<any[]>('rekanan_list');
      set({ rekananList: cached || [], rekananError: error.message, rekananLoading: false });
    }
  },

  refreshAll: async () => {
    const { fetchPanen, fetchTbs, fetchChat, fetchGiat, fetchPetugas, fetchRekanan } = get();
    await Promise.all([
      fetchPanen(), 
      fetchTbs(), 
      fetchChat(), 
      fetchGiat(),
      fetchPetugas(),
      fetchRekanan()
    ]);
  },

  // Optimistic updates (for offline mode)
  addPanenOptimistic: (panen: Panen) => {
    set(state => ({
      panenList: [panen, ...state.panenList]
    }));
  },

  addTbsOptimistic: (tbs: TbsTerima) => {
    set(state => ({
      tbsList: [tbs, ...state.tbsList]
    }));
  },

  addChatOptimistic: (chat: Chat) => {
    set(state => ({
      chatList: [chat, ...state.chatList]
    }));
  },

  addGiatOptimistic: (giat: GiatPejabat) => {
    set(state => ({
      giatList: [giat, ...state.giatList]
    }));
  },

  updateGiatOptimistic: (giat: GiatPejabat) => {
    set(state => ({
      giatList: state.giatList.map(item => (item.id === giat.id || item.client_id === giat.client_id) ? giat : item)
    }));
  }
}));
