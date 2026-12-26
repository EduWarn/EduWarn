import React, { useState, useEffect, useCallback } from 'react';
import { Download, X, Smartphone } from 'lucide-react';
import { Button } from './ui/button';
import { usePWA } from '@/hooks/usePWA';
import { toast } from 'sonner';

const PWA_DISMISS_KEY = 'pwa-prompt-dismissed-at';
const PWA_SHOW_INTERVAL = 30 * 24 * 60 * 60 * 1000;

const PWAInstallPrompt: React.FC = () => {
  const { isInstallable, isInstalled, installApp } = usePWA();
  const [isVisible, setIsVisible] = useState(false);
  const isIOS = typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);

  useEffect(() => {
    if (isInstalled || (!isInstallable && !isIOS)) return;

    const dismissedAt = Number(localStorage.getItem(PWA_DISMISS_KEY) || 0);
    if (dismissedAt && Date.now() - dismissedAt < PWA_SHOW_INTERVAL) return;

    const timer = window.setTimeout(() => setIsVisible(true), 12000);
    return () => window.clearTimeout(timer);
  }, [isInstalled, isInstallable, isIOS]);

  const handleInstall = useCallback(async () => {
    if (!isInstallable) {
      toast.info('On iPhone or iPad, open the Share menu and choose “Add to Home Screen”.', {
        duration: 7000,
      });
      return;
    }

    try {
      await installApp();
      setIsVisible(false);
    } catch {
      toast.error('The app could not be installed. Please try again from your browser menu.');
    }
  }, [installApp, isInstallable]);

  const handleClose = useCallback(() => {
    setIsVisible(false);
    localStorage.setItem(PWA_DISMISS_KEY, String(Date.now()));
  }, []);

  if (isInstalled || !isVisible) return null;

  return (
    <aside className="fixed bottom-4 left-4 right-4 z-50 sm:left-auto sm:right-4 sm:max-w-sm" aria-label="Install EduWarn">
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
        <div className="flex items-center gap-3 border-b border-border bg-subtle p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
            <Smartphone className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-foreground">Use EduWarn like an app</h2>
            <p className="text-xs text-muted-foreground">Add a shortcut to your home screen.</p>
          </div>
          <Button onClick={handleClose} size="icon" variant="ghost" className="h-8 w-8 shrink-0" aria-label="Dismiss install prompt">
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex items-center gap-2 p-4">
          <Button onClick={handleInstall} className="h-10 flex-1" size="sm">
            <Download className="mr-1.5 h-4 w-4" />
            {isInstallable ? 'Install app' : 'How to add'}
          </Button>
          <Button onClick={handleClose} variant="ghost" className="h-10 text-sm text-muted-foreground" size="sm">
            Not now
          </Button>
        </div>
      </div>
    </aside>
  );
};

export default PWAInstallPrompt;
