import React, { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { KgsLogo } from './KgsLogo';
import { IconButton } from './IconButton';
import { RoughBorder } from './RoughBorder';
import { RoughButton } from './RoughButton';

export const PwaInstallBanner: React.FC = () => {
  const { t } = useLanguage();
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Check if user dismissed recently
      const dismissed = localStorage.getItem('kgs_pwa_dismissed');
      if (!dismissed) {
        setShowBanner(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShowBanner(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setShowBanner(false);
    localStorage.setItem('kgs_pwa_dismissed', 'true');
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] md:bottom-4 left-3.5 right-3.5 sm:left-auto sm:right-6 sm:max-w-sm z-40 p-4 bg-[#FCF9F4] text-[#332B25] shadow-pencil-lg animate-slide-up flex flex-col gap-3 overflow-visible">
      <RoughBorder width={1.9} color="#8F775C" opacity={0.7} seed={800} />
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <KgsLogo size={28} />
          <div>
            <h4 className="text-base font-sans font-semibold text-[#332B25]">
              {t.pwa.installTitle}
            </h4>
            <p className="text-xs text-[#7A6F66] mt-0.5 leading-snug font-sans">
              {t.pwa.installDesc}
            </p>
          </div>
        </div>
        <IconButton
          onClick={handleDismiss}
          title={t.pwa.dismissButton || 'Schließen'}
          aria-label="Schließen"
          variant="ghost"
          size="sm"
        >
          <X className="w-3.5 h-3.5 stroke-[2.2]" />
        </IconButton>
      </div>

      <div className="relative z-10 flex items-center justify-end gap-2 pt-1">
        <RoughButton
          onClick={handleDismiss}
          variant="secondary"
          size="sm"
        >
          {t.pwa.dismissButton}
        </RoughButton>
        <RoughButton
          onClick={handleInstall}
          variant="primary"
          size="sm"
          seed={801}
        >
          <Download className="w-3.5 h-3.5 stroke-[2.2]" />
          <span>{t.pwa.installButton}</span>
        </RoughButton>
      </div>
    </div>
  );
};
