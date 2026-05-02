import { BALANCE } from '../data/balance';
import { audioSystem, AudioSystem } from './audio_system';
import { createLogger } from './logger';
import type { YandexSdkAdapter } from './yandex_sdk_adapter';
import { yandexSdk } from './yandex_sdk_adapter';

export type InterstitialReason = 'level_complete' | 'level_failed' | 'series_exit';

export class AdService {
  private sessionStartedAt = Date.now();
  private endedLevelsSinceAd = 0;
  private gameplayActive = false;
  private readonly logger = createLogger('ads');

  constructor(
    private readonly sdk: YandexSdkAdapter = yandexSdk,
    private readonly audio: AudioSystem = audioSystem,
  ) {}

  setGameplayActive(value: boolean): void {
    this.gameplayActive = value;
  }

  markLogicalPause(): void {
    this.endedLevelsSinceAd += 1;
  }

  canShowInterstitial(): boolean {
    if (this.gameplayActive) {
      return false;
    }

    if (Date.now() - this.sessionStartedAt < BALANCE.firstAdDelayMs) {
      return false;
    }

    return this.endedLevelsSinceAd >= BALANCE.levelEndsBeforeAd;
  }

  async showInterstitial(reason: InterstitialReason): Promise<boolean> {
    if (!this.canShowInterstitial()) {
      return false;
    }

    this.logger.info('show interstitial', reason);
    this.pauseBeforeAd();
    const shown = await this.sdk.showFullscreenAd();
    this.endedLevelsSinceAd = shown ? 0 : this.endedLevelsSinceAd;
    this.resumeAfterAd();
    return shown;
  }

  pauseBeforeAd(): void {
    this.sdk.gameplayStop();
    this.audio.pauseForAd();
  }

  resumeAfterAd(): void {
    this.audio.resumeAfterAd();
  }

  setSessionStartedAtForTests(value: number): void {
    this.sessionStartedAt = value;
  }

  setEndedLevelsForTests(value: number): void {
    this.endedLevelsSinceAd = value;
  }
}

export const adService = new AdService();
