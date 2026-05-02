import { describe, expect, it, vi } from 'vitest';
import { AdService } from '../../src/game/systems/ad_service';
import { AudioSystem } from '../../src/game/systems/audio_system';
import type { YandexSdkAdapter } from '../../src/game/systems/yandex_sdk_adapter';

describe('AdService and AudioSystem', () => {
  it('does not show interstitial during gameplay', () => {
    const service = new AdService({} as YandexSdkAdapter, new AudioSystem());
    service.setSessionStartedAtForTests(Date.now() - 120_000);
    service.setEndedLevelsForTests(3);
    service.setGameplayActive(true);
    expect(service.canShowInterstitial()).toBe(false);
  });

  it('shows interstitial only in logical pause', async () => {
    const sdk = {
      showFullscreenAd: vi.fn(async () => true),
      gameplayStop: vi.fn(),
    } as unknown as YandexSdkAdapter;
    const audio = new AudioSystem();
    const service = new AdService(sdk, audio);
    service.setSessionStartedAtForTests(Date.now() - 120_000);
    service.setEndedLevelsForTests(3);
    const shown = await service.showInterstitial('level_complete');
    expect(shown).toBe(true);
    expect(sdk.gameplayStop).toHaveBeenCalled();
    expect(audio.isPausedByAd()).toBe(false);
  });

  it('mutes for blur and ad', () => {
    const audio = new AudioSystem();
    audio.pauseForFocus();
    expect(audio.isPausedByFocus()).toBe(true);
    audio.resumeFromFocus();
    audio.pauseForAd();
    expect(audio.isPausedByAd()).toBe(true);
  });
});
