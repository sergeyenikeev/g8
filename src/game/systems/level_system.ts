import { LEVELS, getLevelById } from '../data/levels';
import type { LevelDefinition, SaveData } from '../types/game';

export class LevelSystem {
  all(): LevelDefinition[] {
    return LEVELS;
  }

  get(id: number): LevelDefinition {
    return getLevelById(id);
  }

  isUnlocked(save: SaveData, id: number): boolean {
    return Boolean(save.levels[String(id)]?.unlocked);
  }

  getNextPlayable(save: SaveData): LevelDefinition {
    return this.get(Math.min(save.currentLevel, save.unlockedLevel, LEVELS.length));
  }
}

export const levelSystem = new LevelSystem();
