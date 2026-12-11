import React, { useEffect, useState } from 'react';
import { Download, WifiOff, CheckCircle2 } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

export const OfflineIndicator: React.FC = () => {
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const goOffline = () => setIsOffline(true);
    const goOnline = () => setIsOffline(false);
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-[#FF8A3D]/20 text-[#FFD4B2] border-b border-[#FF8A3D]/40 px-4 py-2 text-sm font-semibold flex items-center justify-center gap-2 backdrop-blur-md"
    >
      <WifiOff className="w-4 h-4 shrink-0 text-[#FF8A3D]" aria-hidden="true" />
      <span>You are offline. Focus keeps working and saves everything on your device.</span>
    </div>
  );
};

export const PWAInstallButton: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState<boolean>(false);
  const [showManualHint, setShowManualHint] = useState<boolean>(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    if (standalone) {
      setInstalled(true);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) {
      setShowManualHint((prev) => !prev);
      return;
    }
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstalled(true);
    }
    setDeferredPrompt(null);
  };

  if (installed) {
    return (
      <div className="inline-flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-emerald-500/15 border border-emerald-400/35 font-semibold text-emerald-300">
        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
        <span>Focus is installed on this device</span>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={handleInstall}
        className="btn-blue min-h-[48px] px-5 py-3 inline-flex items-center gap-2.5 text-sm cursor-pointer"
      >
        <Download className="w-5 h-5" aria-hidden="true" />
        <span>Install Focus App</span>
      </button>
      {showManualHint && (
        <p className="text-sm text-[var(--text-secondary)] glass-tile p-3.5 leading-relaxed">
          Open your browser menu and tap <strong className="text-[var(--text-primary)]">Add to Home screen</strong>{' '}
          or <strong className="text-[var(--text-primary)]">Install app</strong> to launch Focus full-screen with its
          dark navy &amp; orange icon.
        </p>
      )}
    </div>
  );
};
