import { detectIOS, detectStandalone, registerServiceWorker, watchInstallPrompt } from '@spaced/core';

export interface PwaInstallState {
  isStandalone: boolean;
  isIOS: boolean;
  canPrompt: boolean;
}

class PwaInstallController {
  private deferredPrompt: BeforeInstallPromptEvent | null = null;
  private standalone = false;
  private ios = false;
  private initialized = false;
  private listeners = new Set<() => void>();

  init(): void {
    if (this.initialized) return;
    this.initialized = true;
    this.standalone = detectStandalone();
    this.ios = detectIOS();

    registerServiceWorker('./sw.js', './');

    watchInstallPrompt({
      onReady: (ev) => {
        this.deferredPrompt = ev;
        this.emit();
      },
      onInstalled: () => {
        this.deferredPrompt = null;
        this.standalone = true;
        this.emit();
      },
    });
  }

  getState(): PwaInstallState {
    return {
      isStandalone: this.standalone,
      isIOS: this.ios,
      canPrompt: this.deferredPrompt !== null,
    };
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  async promptInstall(): Promise<boolean> {
    if (!this.deferredPrompt) return false;
    await this.deferredPrompt.prompt();
    const { outcome } = await this.deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      this.deferredPrompt = null;
      this.standalone = true;
      this.emit();
      return true;
    }
    return false;
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }
}

export const pwaController = new PwaInstallController();
