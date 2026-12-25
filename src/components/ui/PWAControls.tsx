import React, { useEffect, useState } from 'react';
import { Download, WifiOff } from 'lucide-react';
import { Button3D } from '@/src/components/ui/Button3D';
import { Modal } from '@/src/components/ui/Overlay';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export const PWAInstallButton: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(standalone);
    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (isInstalled) return null;

  if (deferredPrompt) {
    return (
      <Button3D
        variant="accent"
        size="sm"
        onClick={async () => {
          await deferredPrompt.prompt();
          const { outcome } = await deferredPrompt.userChoice;
          if (outcome === 'accepted') {
            setIsInstalled(true);
            setDeferredPrompt(null);
          }
        }}
      >
        <Download className="h-4 w-4" />
        تثبيت التطبيق
      </Button3D>
    );
  }

  if (isIOS) {
    return (
      <>
        <Button3D variant="secondary" size="sm" onClick={() => setShowIOSGuide(true)}>
          <Download className="h-4 w-4" />
          تثبيت على آيفون
        </Button3D>
        <Modal open={showIOSGuide} onClose={() => setShowIOSGuide(false)} title="التثبيت على iPhone / iPad">
          <p className="text-sm leading-7 text-[#3C3C3C] dark:text-[#E5EFF4]">
            1. اضغط على زر <strong>المشاركة (Share)</strong> في شريط Safari.
            <br />
            2. مرّر للأسفل واختر <strong>إضافة إلى الشاشة الرئيسية</strong>.
            <br />
            3. افتح التطبيق ليعمل دون إنترنت.
          </p>
          <div className="mt-4">
            <Button3D fullWidth onClick={() => setShowIOSGuide(false)}>
              حسنًا
            </Button3D>
          </div>
        </Modal>
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const [online, setOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  if (online) return null;
  return (
    <div className="fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-xl border-2 border-[#CC7700] bg-[#FF9600] px-3 py-2 text-xs font-bold text-white lg:bottom-4">
      <WifiOff className="h-4 w-4" />
      وضع عدم الاتصال — الدروس المحلية تعمل بالكامل
    </div>
  );
};
