import { describe, expect, it } from 'vitest';
import { LEVELS } from '../../src/game/data/levels';
import { scoringSystem } from '../../src/game/systems/scoring_system';
import { createDefaultSave } from '../../src/game/systems/save_service';

describe('ScoringSystem', () => {
  const level = LEVELS[0];

  it('awards stars by time and integrity', () => {
    expect(scoringSystem.calculateStars(level, level.timeForThreeStars - 1, 95)).toBe(3);
    expect(scoringSystem.calculateStars(level, level.timeForTwoStars - 1, 40)).toBe(2);
    expect(scoringSystem.calculateStars(level, level.timeForTwoStars + 10, 80)).toBe(1);
  });

  it('awards coins for collection, stars, clean delivery and record', () => {
    const coins = scoringSystem.calculateCoins({ collectedCoins: 3, stars: 3, integrity: 95, newRecord: true });
    expect(coins).toBeGreaterThan(60);
  });

  it('detects new record', () => {
    const save = createDefaultSave();
    expect(scoringSystem.isNewRecord(save, 1, 20)).toBe(true);
  });
});
