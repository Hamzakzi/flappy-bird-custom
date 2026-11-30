import { Download, Hand, Share, Smartphone, Store, X } from 'lucide-react';

interface MobileGuideModalProps {
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onInstall: () => Promise<boolean>;
  onClose: () => void;
}

export function MobileGuideModal({
  isInstallable,
  isInstalled,
  isIOS,
  onInstall,
  onClose,
}: MobileGuideModalProps) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center sm:p-4 bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile App and Play Store Guide"
    >
      <div className="w-full max-w-[460px] max-h-[90vh] flex flex-col bg-[#DED895] border-t-[4px] sm:border-[4px] border-[#543847] rounded-t-2xl sm:rounded-xl shadow-[0_8px_0_#543847] overflow-hidden pb-[env(safe-area-inset-bottom)]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b-[3px] border-[#C3BB76] bg-[#D4CD84]">
          <div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#2C1E0F]">
              Mobile &amp; App Setup
            </h2>
            <p className="text-xs font-semibold text-[#543847]">
              Android, iOS home screen, and Play Store setup
            </p>
          </div>
          <button
            type="button"
            aria-label="Close mobile guide"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#F8FAFC] hover:bg-white border-[3px] border-[#2C1E0F] rounded-lg text-[#2C1E0F] shadow-[0_2px_0_#2C1E0F] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Cards */}
        <div className="p-4 sm:p-5 overflow-y-auto flex flex-col gap-3">
          {/* Direct Android / Chrome Install Button when ready */}
          {!isInstalled && isInstallable && (
            <button
              type="button"
              onClick={async () => {
                const ok = await onInstall();
                if (ok) onClose();
              }}
              className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-display font-extrabold text-base border-[3px] border-[#2C1E0F] rounded-xl shadow-[0_4px_0_#2C1E0F] active:translate-y-0.5 cursor-pointer"
            >
              <Download className="w-5 h-5" />
              <span>Install App on This Device</span>
            </button>
          )}

          {/* How to Play on Mobile */}
          <div className="bg-[#FFFBEB] border-[3px] border-[#543847] rounded-xl p-3.5">
            <div className="flex items-center gap-2 font-display font-extrabold text-sm text-[#2C1E0F] mb-1">
              <Hand className="w-4 h-4 text-[#EA580C]" />
              <span>How to Play on Mobile</span>
            </div>
            <p className="text-xs sm:text-sm font-medium text-[#3F2D1D] leading-relaxed">
              Tap anywhere on the screen with one thumb to flap your Angry Flappy logo upward.
              Time taps rhythmically to clear pipe gaps without touching pipes or ground. Play{' '}
              <strong>Endless Sky</strong> for nonstop speed escalation, or beat all{' '}
              <strong>10 Levels</strong>.
            </p>
          </div>

          {/* Android & iOS Install */}
          <div className="bg-[#F5F0C6] border-[3px] border-[#543847] rounded-xl p-3.5 flex flex-col gap-2">
            <div className="flex items-center gap-2 font-display font-extrabold text-sm text-[#2C1E0F]">
              <Smartphone className="w-4 h-4 text-[#2563EB]" />
              <span>Run as Native App (Android &amp; iOS)</span>
            </div>
            <div className="text-xs sm:text-sm font-medium text-[#3F2D1D] space-y-1.5 leading-relaxed">
              {isInstalled ? (
                <p className="font-bold text-[#15803D]">
                  Installed: running in standalone fullscreen app mode with offline support.
                </p>
              ) : (
                <>
                  <p>
                    <strong>Android (Chrome):</strong> Tap{' '}
                    {isInstallable ? 'Install App above' : 'the browser menu (⋮) → Install app'}{' '}
                    for a fullscreen home-screen app that plays offline.
                  </p>
                  <p className="flex flex-wrap items-center gap-1">
                    <span>
                      <strong>iPhone / iPad (Safari):</strong> Tap{' '}
                    </span>
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-white border border-[#543847] rounded text-xs font-bold">
                      <Share className="w-3 h-3" /> Share
                    </span>
                    <span>
                      then <strong>Add to Home Screen</strong>.
                      {isIOS ? ' (Recommended on this device)' : ''}
                    </span>
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Google Play Store TWA Readiness */}
          <div className="bg-[#F5F0C6] border-[3px] border-[#543847] rounded-xl p-3.5 flex flex-col gap-1.5">
            <div className="flex items-center gap-2 font-display font-extrabold text-sm text-[#2C1E0F]">
              <Store className="w-4 h-4 text-[#16A34A]" />
              <span>Google Play Store (.aab) Ready</span>
            </div>
            <p className="text-xs sm:text-sm font-medium text-[#3F2D1D] leading-relaxed">
              This project includes a standalone Web App Manifest, 512px maskable app icon, offline
              Service Worker, and <code>/.well-known/assetlinks.json</code>. Once hosted on HTTPS,
              wrap it into a signed Android App Bundle (<code>.aab</code>) using{' '}
              <strong>PWABuilder</strong> or <strong>Bubblewrap CLI</strong> and add your Play
              Console SHA-256 fingerprint to <code>assetlinks.json</code>.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-5 py-3 border-t-[3px] border-[#C3BB76] bg-[#D4CD84]">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[46px] px-5 bg-[#73BF2E] hover:bg-[#82D139] text-white font-display font-extrabold text-base border-[3px] border-[#2C1E0F] rounded-lg shadow-[0_3px_0_#2C1E0F] cursor-pointer"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
