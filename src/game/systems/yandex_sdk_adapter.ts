import { createLogger } from './logger';

type SdkData = Record<string, unknown>;

function isLocalHost(): boolean {
  if (typeof window === 'undefined') {
    return true;
  }

  return ['localhost', '127.0.0.1', '::1'].includes(window.location.hostname);
}

function createMockSdk(lang = 'ru'): YandexGamesSdk {
  const playerData: Record<string, unknown> = {};

  return {
    environment: {
      i18n: {
        lang,
      },
    },
    features: {
      LoadingAPI: {
        ready: () => undefined,
      },
      GameplayAPI: {
        start: () => undefined,
        stop: () => undefined,
      },
    },
    adv: {
      showFullscreenAdv: (payload) => {
        payload?.callbacks?.onOpen?.();
        payload?.callbacks?.onClose?.(true);
      },
    },
    getPlayer: async () => ({
      getData: async () => ({ ...playerData }),
      setData: async (data: SdkData) => {
        Object.assign(playerData, data);
      },
    }),
  };
}

export class YandexSdkAdapter {
  private ysdk: YandexGamesSdk | null = null;
  private initPromise: Promise<void> | null = null;
  private loadingReadyCalled = false;
  private gameplayActive = false;
  private readonly logger = createLogger('sdk');

  constructor(private readonly sdkTimeoutMs = 2500) {}

  async init(): Promise<void> {
    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = this.initInternal();
    return this.initPromise;
  }

  isAvailable(): boolean {
    return this.ysdk !== null;
  }

  getLang(): string {
    return this.ysdk?.environment?.i18n?.lang ?? 'ru';
  }

  loadingReady(): void {
    if (this.loadingReadyCalled) {
      return;
    }

    this.loadingReadyCalled = true;
    this.logger.info('LoadingAPI.ready');
    this.ysdk?.features?.LoadingAPI?.ready?.();
  }

  gameplayStart(): void {
    if (this.gameplayActive) {
      return;
    }

    this.gameplayActive = true;
    this.logger.info('GameplayAPI.start');
    this.ysdk?.features?.GameplayAPI?.start?.();
  }

  gameplayStop(): void {
    if (!this.gameplayActive) {
      return;
    }

    this.gameplayActive = false;
    this.logger.info('GameplayAPI.stop');
    this.ysdk?.features?.GameplayAPI?.stop?.();
  }

  async showFullscreenAd(): Promise<boolean> {
    const adv = this.ysdk?.adv;
    if (!adv?.showFullscreenAdv) {
      return false;
    }

    return new Promise((resolve) => {
      let resolved = false;
      const finish = (value: boolean) => {
        if (!resolved) {
          resolved = true;
          resolve(value);
        }
      };

      try {
        const result = adv.showFullscreenAdv({
          callbacks: {
            onOpen: () => this.logger.info('fullscreen ad open'),
            onClose: (wasShown) => finish(Boolean(wasShown)),
            onError: (error) => {
              this.logger.warn('fullscreen ad error', error);
              finish(false);
            },
            onOffline: () => finish(false),
          },
        });

        Promise.resolve(result)
          .then(() => setTimeout(() => finish(true), 0))
          .catch((error) => {
            this.logger.warn('fullscreen ad rejected', error);
            finish(false);
          });
      } catch (error) {
        this.logger.warn('fullscreen ad failed', error);
        finish(false);
      }
    });
  }

  async getPlayerSafe(): Promise<YandexGamesPlayer | null> {
    try {
      return (await this.ysdk?.getPlayer?.({ scopes: false })) ?? null;
    } catch (error) {
      this.logger.warn('player unavailable', error);
      return null;
    }
  }

  async saveData(data: SdkData): Promise<void> {
    const player = await this.getPlayerSafe();
    if (!player?.setData) {
      return;
    }

    await player.setData(data, true);
  }

  async loadData(): Promise<SdkData | null> {
    const player = await this.getPlayerSafe();
    if (!player?.getData) {
      return null;
    }

    const data = await player.getData();
    return data ?? null;
  }

  resetForTests(): void {
    this.ysdk = null;
    this.initPromise = null;
    this.loadingReadyCalled = false;
    this.gameplayActive = false;
  }

  useSdkForTests(ysdk: YandexGamesSdk): void {
    this.ysdk = ysdk;
    this.initPromise = Promise.resolve();
    this.loadingReadyCalled = false;
    this.gameplayActive = false;
  }

  private async initInternal(): Promise<void> {
    this.logger.info('init start');

    if (this.shouldUseMock()) {
      const lang = new URLSearchParams(window.location.search).get('mockLang') ?? 'ru';
      this.ysdk = createMockSdk(lang);
      this.logger.info('mock sdk ready', { lang });
      return;
    }

    await this.waitForSdkScript();

    if (!window.YaGames?.init) {
      this.logger.warn('sdk unavailable, fallback to mock');
      this.ysdk = createMockSdk('ru');
      return;
    }

    this.ysdk = await window.YaGames.init();
    this.logger.info('real sdk ready', { lang: this.getLang() });
  }

  private shouldUseMock(): boolean {
    if (typeof window === 'undefined') {
      return true;
    }

    const params = new URLSearchParams(window.location.search);
    return import.meta.env.DEV || import.meta.env.MODE === 'test' || isLocalHost() || params.get('mockSdk') === '1';
  }

  private async waitForSdkScript(): Promise<void> {
    if (window.YaGames?.init) {
      return;
    }

    await new Promise<void>((resolve) => {
      const startedAt = Date.now();
      const timer = window.setInterval(() => {
        if (window.YaGames?.init) {
          window.clearInterval(timer);
          resolve();
        }

        if (Date.now() - startedAt > this.sdkTimeoutMs) {
          window.clearInterval(timer);
          resolve();
        }
      }, 50);
    });
  }
}

export const yandexSdk = new YandexSdkAdapter();
