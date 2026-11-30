import { Download, Smartphone } from 'lucide-react';

interface PWAInstallButtonProps {
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onInstall: () => Promise<boolean>;
  onOpenMobileGuide: () => void;
}

export function PWAInstallButton({
  isInstallable,
  isInstalled,
  isIOS,
  onInstall,
  onOpenMobileGuide,
}: PWAInstallButtonProps) {
  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.currentTarget.blur();
          void onInstall();
        }}
        className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] active:translate-y-0.5 text-white font-display font-bold text-xs sm:text-sm border-[3px] border-[#2C1E0F] rounded-xl shadow-[0_3px_0_#2C1E0F] cursor-pointer whitespace-nowrap"
      >
        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Install App</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.currentTarget.blur();
        onOpenMobileGuide();
      }}
      className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 bg-[#FFFBEB] hover:bg-white active:translate-y-0.5 text-[#2C1E0F] font-display font-bold text-xs sm:text-sm border-[3px] border-[#2C1E0F] rounded-xl shadow-[0_3px_0_#2C1E0F] cursor-pointer whitespace-nowrap"
    >
      <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{isIOS ? 'Install iOS' : 'Mobile & Play'}</span>
    </button>
  );
}
