import { create } from 'zustand';

interface PwaState {
  deferredPrompt: any | null;
  showInstallBtn: boolean;
  setDeferredPrompt: (prompt: any) => void;
  setShowInstallBtn: (show: boolean) => void;
  clearPrompt: () => void;
}

export const usePwaStore = create<PwaState>((set) => ({
  deferredPrompt: null,
  showInstallBtn: false,
  setDeferredPrompt: (prompt) => set({ deferredPrompt: prompt, showInstallBtn: true }),
  setShowInstallBtn: (show) => set({ showInstallBtn: show }),
  clearPrompt: () => set({ deferredPrompt: null, showInstallBtn: false }),
}));
