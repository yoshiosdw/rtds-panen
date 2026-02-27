import { useEffect } from 'react';
import { RouterProvider } from 'react-router';
import { router } from './routes';
import { Toaster } from './components/ui/sonner';
import { usePwaStore } from './stores/pwaStore';
import { useSyncStore } from './stores/syncStore';

export default function App() {
  const setDeferredPrompt = usePwaStore((state: any) => state.setDeferredPrompt);
  const initializeSync = useSyncStore((state: any) => state.initialize);

  useEffect(() => {
    // Initialize sync listeners and status tracking
    const cleanupSync = initializeSync();

    const handleBeforeInstallPrompt = (e: any) => {
      console.log('✅ PWA Install Prompt detected at Root (App.tsx)');
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      if (typeof cleanupSync === 'function') cleanupSync();
    };
  }, [setDeferredPrompt, initializeSync]);

  return (
    <>
      <RouterProvider router={router} />
      <Toaster position="top-center" richColors />
    </>
  );
}
