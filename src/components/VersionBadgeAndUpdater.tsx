import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Sparkles, X } from 'lucide-react';

export interface VersionInfo {
  version: string;
  commit: string;
  buildTime: string;
}

export const CURRENT_APP_VERSION: VersionInfo = {
  version: typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'v1.0.dev',
  commit: typeof __APP_COMMIT__ !== 'undefined' ? __APP_COMMIT__ : 'dev',
  buildTime: typeof __BUILD_TIME__ !== 'undefined' ? __BUILD_TIME__ : '',
};

export async function fetchLatestDeployedVersion(): Promise<VersionInfo | null> {
  try {
    const res = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = (await res.json()) as VersionInfo;
    if (!data?.commit) return null;
    return data;
  } catch {
    return null;
  }
}

export async function applyAppUpdate(): Promise<void> {
  try {
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.update().catch(() => {})));
      regs.forEach((r) => r.waiting?.postMessage('SKIP_WAITING'));
    }
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
  } catch {
    // ignore cache cleanup errors
  }
  window.location.reload();
}

export const VersionBadgeAndUpdater: React.FC = () => {
  const [newVersion, setNewVersion] = useState<VersionInfo | null>(null);
  const [dismissed, setDismissed] = useState(false);

  const checkForUpdate = useCallback(async () => {
    const remote = await fetchLatestDeployedVersion();
    if (
      remote &&
      remote.commit !== 'dev' &&
      CURRENT_APP_VERSION.commit !== 'dev' &&
      remote.commit !== CURRENT_APP_VERSION.commit
    ) {
      setNewVersion(remote);
      setDismissed(false);
    }
  }, []);

  useEffect(() => {
    const initialTimer = setTimeout(() => {
      void checkForUpdate();
    }, 3000);

    const interval = setInterval(() => {
      void checkForUpdate();
    }, 60_000);

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void checkForUpdate();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [checkForUpdate]);

  return (
    <>
      {/* Subtle version pill */}
      <div className="fixed bottom-16 md:bottom-3 left-3 z-30 pointer-events-none">
        <span className="px-2 py-0.5 rounded-full bg-slate-900/70 text-white text-[10px] font-bold tracking-tight backdrop-blur-xs">
          {CURRENT_APP_VERSION.version}
        </span>
      </div>

      {/* New commit / version available toast */}
      {newVersion && !dismissed && (
        <div className="fixed top-3 inset-x-3 sm:left-auto sm:right-4 sm:max-w-sm z-50 rounded-2xl border-2 border-emerald-400 bg-emerald-600 text-white p-3.5 shadow-xl flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-black flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 shrink-0" /> नया वर्ज़न उपलब्ध है! (New Update)
            </div>
            <p className="text-[11px] font-bold text-emerald-100 truncate mt-0.5">
              {CURRENT_APP_VERSION.commit} → {newVersion.version}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => void applyAppUpdate()}
              className="px-3 py-1.5 rounded-xl bg-white text-emerald-700 font-black text-xs inline-flex items-center gap-1 cursor-pointer hover:bg-emerald-50"
            >
              <RefreshCw className="w-3.5 h-3.5" /> अपडेट करें
            </button>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="p-1 rounded-lg hover:bg-white/20 cursor-pointer"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};
