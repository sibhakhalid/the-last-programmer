import { useState } from 'react';
import { Download, Share2, Smartphone, WifiOff, X } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { usePWAInstall } from '../../hooks/usePWAInstall';

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          soundEngine.playUiClick();
          void install();
        }}
        className={`inline-flex items-center justify-center gap-2 border border-[#D95D24] bg-[#1A1310] text-xs font-semibold text-[#F4F6F9] transition-colors hover:bg-[#261B15] whitespace-nowrap ${
          compact ? 'min-h-[38px] px-3 py-1.5' : 'min-h-[44px] w-full px-4 py-2.5'
        }`}
      >
        <Download className="h-3.5 w-3.5 text-[#EA7338]" aria-hidden="true" />
        Install App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => {
            soundEngine.playUiClick();
            setShowIOSGuide(true);
          }}
          className={`inline-flex items-center justify-center gap-2 border border-[#282E38] bg-[#0E1117] text-xs font-medium text-[#DCE2EC] transition-colors hover:border-[#EA7338] whitespace-nowrap ${
            compact ? 'min-h-[38px] px-3 py-1.5' : 'min-h-[44px] w-full px-4 py-2.5'
          }`}
        >
          <Smartphone className="h-3.5 w-3.5 text-[#EA7338]" aria-hidden="true" />
          Install on iOS
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#040507]/88 p-4"
          >
            <div className="w-full max-w-sm border border-[#2C3340] bg-[#0B0D12] p-5">
              <div className="flex items-start justify-between gap-3 border-b border-[#1D222B] pb-3">
                <h3
                  id="ios-install-title"
                  className="font-display text-base font-bold text-[#F4F6F9]"
                >
                  Install on iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close guide"
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center border border-[#282E38] bg-[#13171E] text-[#9CA5B4]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <ol className="mt-3 space-y-2 text-xs leading-relaxed text-[#C4CCD8]">
                <li className="flex items-center gap-2">
                  <Share2 className="h-4 w-4 shrink-0 text-[#EA7338]" aria-hidden="true" />
                  <span>
                    1. Tap the <strong>Share</strong> button in Safari&apos;s toolbar.
                  </span>
                </li>
                <li>
                  2. Scroll down and tap <strong>Add to Home Screen</strong>.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 min-h-[42px] w-full bg-[#D95D24] text-xs font-bold text-[#07080A] hover:bg-[#EA7338]"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineStatusBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-3 left-3 z-40 flex items-center gap-2 border border-[#D95D24] bg-[#0B0D12]/95 px-3 py-1.5 font-mono-tech text-[11px] text-[#F4F6F9] shadow-lg"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#EA7338]" aria-hidden="true" />
      <span>Offline Mode · Local Cache &amp; Saves Active</span>
    </div>
  );
}
