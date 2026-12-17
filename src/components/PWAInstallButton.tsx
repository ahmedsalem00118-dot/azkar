import React, { useState } from 'react';
import { Download, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { PWAInstallGuide } from './PWAInstallGuide';

export const PWAInstallButton: React.FC<{ compact?: boolean; showIOSGuideButton?: boolean }> = ({
  compact = false,
  showIOSGuideButton = true,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // If already running as an installed PWA, hide the button
  if (isInstalled) {
    return null;
  }

  // iOS Safari flow
  if (isIOS || !isInstallable) {
    if (!showIOSGuideButton) return null;
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className={`flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 active:scale-95 transition ${
            compact ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-xs font-medium'
          }`}
          title="تثبيت التطبيق على الآيفون"
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>تثبيت على الآيفون</span>
        </button>

        <PWAInstallGuide isOpen={showIOSGuide} onClose={() => setShowIOSGuide(false)} />
      </>
    );
  }

  // Chromium / Android / Desktop flow
  return (
    <button
      onClick={install}
      className={`flex items-center gap-1.5 rounded-full bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95 transition shadow-sm ${
        compact ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-xs font-semibold'
      }`}
    >
      <Download className="w-3.5 h-3.5" />
      <span>تثبيت التطبيق</span>
    </button>
  );
};
