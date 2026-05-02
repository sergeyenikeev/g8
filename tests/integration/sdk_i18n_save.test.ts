import { describe, expect, it, vi } from 'vitest';
import { YandexSdkAdapter } from '../../src/game/systems/yandex_sdk_adapter';
import { LocalizationService } from '../../src/game/systems/localization_service';
import { createDefaultSave, MemoryStorageAdapter, SaveService } from '../../src/game/systems/save_service';
import { progressionSystem } from '../../src/game/systems/progression_system';
import { scoringSystem } from '../../src/game/systems/scoring_system';
import { LEVELS } from '../../src/game/data/levels';

describe('SDK, i18n and save integration', () => {
  it('mock SDK initializes locally and provides language', async () => {
    const adapter = new YandexSdkAdapter();
    await adapter.init();
    expect(adapter.isAvailable()).toBe(true);
    expect(adapter.getLang()).toBe('ru');
  });

  it('LoadingAPI.ready is called once after explicit readiness', () => {
    const ready = vi.fn();
    const adapter = new YandexSdkAdapter();
    adapter.useSdkForTests({
      environment: { i18n: { lang: 'ru' } },
      features: { LoadingAPI: { ready }, GameplayAPI: { start: vi.fn(), stop: vi.fn() } },
    });
    adapter.loadingReady();
    adapter.loadingReady();
    expect(ready).toHaveBeenCalledTimes(1);
  });

  it('GameplayAPI start and stop are idempotent', () => {
    const start = vi.fn();
    const stop = vi.fn();
    const adapter = new YandexSdkAdapter();
    adapter.useSdkForTests({
      environment: { i18n: { lang: 'ru' } },
      features: { LoadingAPI: { ready: vi.fn() }, GameplayAPI: { start, stop } },
    });
    adapter.gameplayStart();
    adapter.gameplayStart();
    adapter.gameplayStop();
    adapter.gameplayStop();
    expect(start).toHaveBeenCalledTimes(1);
    expect(stop).toHaveBeenCalledTimes(1);
  });

  it('LocalizationService receives SDK language and falls back to ru', () => {
    const service = new LocalizationService();
    service.init('de');
    expect(service.getRequestedLang()).toBe('de');
    expect(service.getCurrentLang()).toBe('ru');
  });

  it('saved level completion unlocks second level', async () => {
    const memory = new MemoryStorageAdapter();
    const service = new SaveService([memory]);
    await service.init();
    const save = service.get();
    const result = scoringSystem.createSuccessResult(LEVELS[0], save, 12, 95, ['c1_1']);
    await service.set(progressionSystem.applyResult(save, result));
    expect(service.get().levels['2'].unlocked).toBe(true);
  });

  it('skin selection persists through save reload', async () => {
    const memory = new MemoryStorageAdapter();
    const service = new SaveService([memory]);
    await service.init();
    const save = createDefaultSave();
    save.coins = 200;
    save.skins.owned.push('courier_mint');
    save.skins.selectedCourier = 'courier_mint';
    await service.set(save);

    const second = new SaveService([memory]);
    await second.init();
    expect(second.get().skins.selectedCourier).toBe('courier_mint');
  });
});
