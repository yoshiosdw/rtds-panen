import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token'); // matches authStore
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const panenApi = {
  create: async (data: any) => {
    try {
      const response = await api.post('/panen', data);
      return { success: true, data: response.data };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },
  getAll: async (params?: any) => {
    try {
      const response = await api.get('/panen', { params });
      return { success: true, data: response.data.data, meta: response.data.meta };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  }
};

export const tbsApi = {
  create: async (data: any) => {
    try {
      const response = await api.post('/tbs', data);
      return { success: true, data: response.data };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },
  getAll: async (params?: any) => {
    try {
      const response = await api.get('/tbs', { params });
      return { success: true, data: response.data.data, meta: response.data.meta };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  }
};

export const chatApi = {
  create: async (data: any) => {
    try {
      const response = await api.post('/chat', data);
      return { success: true, data: response.data };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },
  getAll: async (params?: any) => {
    try {
      const response = await api.get('/chat', { params });
      return { success: true, data: response.data.data, meta: response.data.meta };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  }
};

export const authApi = {
  login: async (credentials: any) => {
    try {
      const response = await api.post('/auth/login', credentials);
      return { success: true, data: response.data };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },
  getUsers: async (params?: any) => {
    try {
      const response = await api.get('/auth/users', { params });
      return { success: true, data: response.data.data, meta: response.data.meta };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },
  createUser: async (data: any) => {
    try {
      const response = await api.post('/auth/users', data);
      return { success: true, data: response.data };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },
};

export const petugasApi = {
  getAll: async (params?: any) => {
    try {
      const response = await api.get('/petugas', { params });
      return { success: true, data: response.data.data, meta: response.data.meta };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },
};

export const giatPejabatApi = {
  create: async (data: any) => {
    try {
      const response = await api.post('/giat-pejabat', data);
      return { success: true, data: response.data };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },
  getAll: async (params?: any) => {
    try {
      const response = await api.get('/giat-pejabat', { params });
      return { success: true, data: response.data.data, meta: response.data.meta };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },
  update: async (id: string, data: any) => {
    try {
      const response = await api.patch(`/giat-pejabat/${id}`, data);
      return { success: true, data: response.data };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  }
};

export const roleApi = {
  getAll: async () => {
    try {
      const response = await api.get('/roles');
      return { success: true, data: response.data.data };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },
  create: async (data: any) => {
    try {
      const response = await api.post('/roles', data);
      return { success: true, data: response.data.data };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },
  update: async (id: number, data: any) => {
    try {
      const response = await api.put(`/roles/${id}`, data);
      return { success: true, data: response.data.data };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },
  delete: async (id: number) => {
    try {
      const response = await api.delete(`/roles/${id}`);
      return { success: true, data: response.data };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  }
};

export const rekananApi = {
  getAll: async (params?: any) => {
    try {
      const response = await api.get('/rekanan', { params });
      return { success: true, data: response.data.data, meta: response.data.meta };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },
};

export const hierarkiApi = {
  getCompanies: async () => {
    try {
      const response = await api.get('/hierarki/companies');
      return { success: true, data: response.data.data };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },
  getAncestor: async (id: string) => {
    try {
      const response = await api.get(`/hierarki/ancestor/${id}`);
      return { success: true, data: response.data.data };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },
};

export const getImageUrl = (path: string | undefined | null) => {
  if (!path) return '';
  if (path.startsWith('data:')) return path;
  if (path.startsWith('http')) return path;
  
  const baseUrl = API_URL.replace('/api', '');
  return `${baseUrl}${path}`;
};

export const apiService = api;
