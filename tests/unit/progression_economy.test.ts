import { describe, expect, it } from 'vitest';
import { LEVELS } from '../../src/game/data/levels';
import { economySystem } from '../../src/game/systems/economy_system';
import { progressionSystem } from '../../src/game/systems/progression_system';
import { createDefaultSave } from '../../src/game/systems/save_service';
import { scoringSystem } from '../../src/game/systems/scoring_system';

describe('ProgressionSystem and EconomySystem', () => {
  it('unlocks next level and keeps best stars', () => {
    const save = createDefaultSave();
    const result = scoringSystem.createSuccessResult(LEVELS[0], save, 12, 95, ['c1_1']);
    const next = progressionSystem.applyResult(save, result);
    expect(next.levels['2'].unlocked).toBe(true);
    expect(next.levels['1'].stars).toBeGreaterThanOrEqual(1);
  });

  it('does not worsen best result', () => {
    const save = createDefaultSave();
    const first = progressionSystem.applyResult(save, scoringSystem.createSuccessResult(LEVELS[0], save, 10, 100, []));
    const second = progressionSystem.applyResult(first, scoringSystem.createSuccessResult(LEVELS[0], first, 20, 100, []));
    expect(second.levels['1'].bestTime).toBe(10);
  });

  it('buys and selects a skin with coins', () => {
    const save = createDefaultSave();
    save.coins = 200;
    const bought = economySystem.buySkin(save, 'courier_mint');
    expect(bought.ok).toBe(true);
    const selected = economySystem.selectSkin(bought.save, 'courier_mint');
    expect(selected.save.skins.selectedCourier).toBe('courier_mint');
  });

  it('prevents buying without coins', () => {
    const save = createDefaultSave();
    const result = economySystem.buySkin(save, 'courier_mint');
    expect(result.ok).toBe(false);
  });
});
