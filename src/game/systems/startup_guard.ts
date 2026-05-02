import { localization } from './localization_service';
import { createLogger } from './logger';

const logger = createLogger('startup');

function renderFallback(): void {
  const message = localization.t('startup.error');
  document.body.innerHTML = '';
  const root = document.createElement('main');
  root.style.cssText =
    'min-height:100vh;display:grid;place-items:center;background:#17324d;color:#fff;font:700 24px Arial,sans-serif;text-align:center;padding:32px;';
  const panel = document.createElement('div');
  panel.style.cssText = 'max-width:720px;line-height:1.35;';
  panel.textContent = message;
  root.append(panel);
  document.body.append(root);
}

export class StartupGuard {
  private installed = false;

  install(): void {
    if (this.installed || typeof window === 'undefined') {
      return;
    }

    this.installed = true;
    window.addEventListener('error', (event) => {
      logger.error('startup error', event.error ?? event.message);
      renderFallback();
    });
    window.addEventListener('unhandledrejection', (event) => {
      logger.error('startup rejection', event.reason);
      renderFallback();
    });
  }

  async startSafely(start: () => Promise<void> | void): Promise<void> {
    try {
      if (window.__KRUK_FORCE_STARTUP_ERROR__) {
        throw new Error('forced startup failure');
      }

      await start();
    } catch (error) {
      logger.error('start failed', error);
      renderFallback();
    }
  }
}

export const startupGuard = new StartupGuard();
