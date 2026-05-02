import { BALANCE } from '../data/balance';
import type { GameplayResult, LevelDefinition, SaveData } from '../types/game';

export class ScoringSystem {
  calculateStars(level: LevelDefinition, elapsedSeconds: number, integrity: number): number {
    if (integrity <= 0) {
      return 0;
    }

    let stars = 1;
    if (elapsedSeconds <= level.timeForTwoStars) {
      stars = 2;
    }

    if (elapsedSeconds <= level.timeForThreeStars && integrity >= 70) {
      stars = 3;
    }

    return stars;
  }

  calculateCoins(params: {
    collectedCoins: number;
    stars: number;
    integrity: number;
    newRecord: boolean;
  }): number {
    let coins = BALANCE.levelCompleteCoins + params.collectedCoins * 3;

    if (params.stars >= 2) {
      coins += BALANCE.twoStarBonus;
    }

    if (params.stars >= 3) {
      coins += BALANCE.threeStarBonus;
    }

    if (params.integrity >= 90) {
      coins += BALANCE.cleanDeliveryBonus;
    }

    if (params.newRecord) {
      coins += BALANCE.newRecordBonus;
    }

    return coins;
  }

  isNewRecord(save: SaveData, levelId: number, elapsedSeconds: number): boolean {
    const previous = save.levels[String(levelId)]?.bestTime;
    return previous === null || previous === undefined || elapsedSeconds < previous;
  }

  createSuccessResult(
    level: LevelDefinition,
    save: SaveData,
    elapsedSeconds: number,
    integrity: number,
    collectedCoinIds: string[],
  ): GameplayResult {
    const stars = this.calculateStars(level, elapsedSeconds, integrity);
    const newRecord = this.isNewRecord(save, level.id, elapsedSeconds);
    const awardedCoins = this.calculateCoins({
      collectedCoins: collectedCoinIds.length,
      stars,
      integrity,
      newRecord,
    });

    return {
      levelId: level.id,
      success: true,
      elapsedSeconds,
      integrity,
      collectedCoins: collectedCoinIds.length,
      collectedCoinIds,
      stars,
      awardedCoins,
      newRecord,
    };
  }

  createFailResult(
    levelId: number,
    reason: GameplayResult['reason'],
    elapsedSeconds: number,
    integrity: number,
    collectedCoinIds: string[],
  ): GameplayResult {
    return {
      levelId,
      success: false,
      reason,
      elapsedSeconds,
      integrity,
      collectedCoins: collectedCoinIds.length,
      collectedCoinIds,
      stars: 0,
      awardedCoins: 0,
      newRecord: false,
    };
  }
}

export const scoringSystem = new ScoringSystem();
