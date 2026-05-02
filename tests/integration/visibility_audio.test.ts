import { describe, expect, it } from 'vitest';
import { AudioSystem } from '../../src/game/systems/audio_system';
import { AdService } from '../../src/game/systems/ad_service';
import type { YandexSdkAdapter } from '../../src/game/systems/yandex_sdk_adapter';

describe('pause, focus and ad integration', () => {
  it('audio does not resume itself after focus pause', () => {
    const audio = new AudioSystem();
    audio.pauseForFocus();
    expect(audio.isPausedByFocus()).toBe(true);
    audio.resumeFromFocus();
    expect(audio.isPausedByFocus()).toBe(false);
  });

  it('ad pause stops gameplay before showing ad', async () => {
    let stopped = false;
    const sdk = {
      gameplayStop: () => {
        stopped = true;
      },
      showFullscreenAd: async () => true,
    } as unknown as YandexSdkAdapter;
    const service = new AdService(sdk, new AudioSystem());
    service.setSessionStartedAtForTests(Date.now() - 120_000);
    service.setEndedLevelsForTests(3);
    await service.showInterstitial('series_exit');
    expect(stopped).toBe(true);
  });
});
