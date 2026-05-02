import { LEVELS } from '../data/levels';
import type { GameplayResult, SaveData } from '../types/game';

export class ProgressionSystem {
  applyResult(save: SaveData, result: GameplayResult): SaveData {
    const next: SaveData = structuredClone(save);
    next.updatedAt = Date.now();
    next.currentLevel = result.success ? Math.min(result.levelId + 1, LEVELS.length) : result.levelId;

    const progress = next.levels[String(result.levelId)];
    if (progress) {
      progress.unlocked = true;
      progress.stars = Math.max(progress.stars, result.stars);
      progress.bestIntegrity = Math.max(progress.bestIntegrity, result.integrity);
      progress.collectedCoinIds = Array.from(new Set([...progress.collectedCoinIds, ...result.collectedCoinIds]));
      if (result.success && (progress.bestTime === null || result.elapsedSeconds < progress.bestTime)) {
        progress.bestTime = result.elapsedSeconds;
      }
    }

    if (result.success) {
      next.coins += result.awardedCoins;
      next.tutorialCompleted = next.tutorialCompleted || result.levelId >= 3;
      const nextLevel = Math.min(result.levelId + 1, LEVELS.length);
      next.unlockedLevel = Math.max(next.unlockedLevel, nextLevel);
      next.levels[String(nextLevel)].unlocked = true;
    }

    return next;
  }

  unlockLevel(save: SaveData, levelId: number): SaveData {
    const next: SaveData = structuredClone(save);
    next.unlockedLevel = Math.max(next.unlockedLevel, levelId);
    if (next.levels[String(levelId)]) {
      next.levels[String(levelId)].unlocked = true;
    }
    next.updatedAt = Date.now();
    return next;
  }
}

export const progressionSystem = new ProgressionSystem();
