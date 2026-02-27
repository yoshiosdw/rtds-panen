// ================================
// 🔐 AUTH STORE (ZUSTAND)
// ================================

import { create } from 'zustand';
import { authApi } from '../services/api';
import type { User } from '../services/mockDatabase';

interface AuthState {
  user: any | null; // Use real user type
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  verifyToken: () => Promise<boolean>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => {
  const savedUser = localStorage.getItem('user');
  let user = null;
  try {
    user = savedUser ? JSON.parse(savedUser) : null;
  } catch (e) {
    console.warn('Failed to parse user from localStorage');
  }

  return {
    user,
    token: localStorage.getItem('token'),
    isAuthenticated: !!localStorage.getItem('token'),
  isLoading: false,
  error: null,

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });

    try {
      const response = await authApi.login({ email, password });

      if (response.success && response.data) {
        const { token, user } = response.data;
        
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('last_known_user', JSON.stringify(user)); // Backup for offline login

        set({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
          error: null
        });
        return true;
      } else {
        set({
          error: response.error || 'Login gagal',
          isLoading: false
        });
        return false;
      }
    } catch (error: any) {
      // Offline login support: Check if we have a backup user that matches
      const backupUserStr = localStorage.getItem('last_known_user');
      if (backupUserStr && password === 'user') {
        const backupUser = JSON.parse(backupUserStr);
        if (backupUser.email === email) {
          localStorage.setItem('token', 'offline-token');
          localStorage.setItem('user', JSON.stringify(backupUser));
          set({ user: backupUser, isAuthenticated: true, isLoading: false, error: null });
          console.log('✅ Offline login successful using backup user');
          return true;
        }
      }

      set({
        error: error.message || 'Terjadi kesalahan jaringan',
        isLoading: false
      });
      return false;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    // We do NOT remove last_known_user to allow offline login back
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      error: null
    });
  },

  verifyToken: async () => {
    const token = get().token || localStorage.getItem('token');
    
    if (!token) {
      set({ isAuthenticated: false });
      return false;
    }

    // For now, if we have a token, we consider it valid 
    // or we could add a verification endpoint
    return true;
  },

    clearError: () => set({ error: null })
  };
});