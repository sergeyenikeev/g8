import { BALANCE } from '../data/balance';
import { LEVELS } from '../data/levels';
import { ALL_SKINS } from '../data/skins';
import type { LevelProgress, SaveData } from '../types/game';
import type { YandexSdkAdapter } from './yandex_sdk_adapter';
import { createLogger } from './logger';

const saveKey = 'kruk_courier_save';
const logger = createLogger('save');

export interface StorageAdapter {
  name: string;
  load(): Promise<unknown | null>;
  save(data: SaveData): Promise<void>;
}

export class YandexPlayerStorageAdapter implements StorageAdapter {
  name = 'yandex-player';

  constructor(private readonly sdk: YandexSdkAdapter) {}

  async load(): Promise<unknown | null> {
    const data = await this.sdk.loadData();
    return data?.[saveKey] ?? null;
  }

  async save(data: SaveData): Promise<void> {
    await this.sdk.saveData({ [saveKey]: data });
  }
}

export class LocalStorageAdapter implements StorageAdapter {
  name = 'local-storage';

  async load(): Promise<unknown | null> {
    try {
      const raw = window.localStorage.getItem(saveKey);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      logger.warn('localStorage load failed', error);
      return null;
    }
  }

  async save(data: SaveData): Promise<void> {
    window.localStorage.setItem(saveKey, JSON.stringify(data));
  }
}

export class MemoryStorageAdapter implements StorageAdapter {
  name = 'memory';
  private data: SaveData | null = null;

  async load(): Promise<unknown | null> {
    return this.data ? structuredClone(this.data) : null;
  }

  async save(data: SaveData): Promise<void> {
    this.data = structuredClone(data);
  }
}

function defaultProgress(id: number): LevelProgress {
  return {
    unlocked: id === 1,
    stars: 0,
    bestTime: null,
    bestIntegrity: 0,
    collectedCoinIds: [],
  };
}

export function createDefaultSave(now = Date.now()): SaveData {
  const levels = Object.fromEntries(LEVELS.map((level) => [String(level.id), defaultProgress(level.id)]));
  const owned = ALL_SKINS.filter((skin) => skin.defaultOwned).map((skin) => skin.id);

  return {
    saveVersion: BALANCE.saveVersion,
    createdAt: now,
    updatedAt: now,
    currentLevel: 1,
    unlockedLevel: 1,
    levels,
    coins: 0,
    skins: {
      owned,
      selectedCourier: 'courier_default',
      selectedHook: 'hook_default',
      selectedPackage: 'package_default',
    },
    settings: {
      music: true,
      sfx: true,
      quality: 'standard',
    },
    tutorialCompleted: false,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function migrateSave(raw: unknown): SaveData {
  const fallback = createDefaultSave();
  if (!isRecord(raw)) {
    return fallback;
  }

  const save = raw as Partial<SaveData>;
  const levels = { ...fallback.levels, ...(isRecord(save.levels) ? save.levels : {}) } as SaveData['levels'];
  for (const level of LEVELS) {
    levels[String(level.id)] = {
      ...fallback.levels[String(level.id)],
      ...(isRecord(levels[String(level.id)]) ? levels[String(level.id)] : {}),
    };
  }

  const owned = Array.isArray(save.skins?.owned) ? save.skins.owned : fallback.skins.owned;

  return {
    ...fallback,
    ...save,
    saveVersion: BALANCE.saveVersion,
    createdAt: typeof save.createdAt === 'number' ? save.createdAt : fallback.createdAt,
    updatedAt: Date.now(),
    currentLevel: Number(save.currentLevel) || fallback.currentLevel,
    unlockedLevel: Math.max(1, Number(save.unlockedLevel) || fallback.unlockedLevel),
    levels,
    coins: Math.max(0, Number(save.coins) || 0),
    skins: {
      owned: Array.from(new Set([...fallback.skins.owned, ...owned])),
      selectedCourier: save.skins?.selectedCourier ?? fallback.skins.selectedCourier,
      selectedHook: save.skins?.selectedHook ?? fallback.skins.selectedHook,
      selectedPackage: save.skins?.selectedPackage ?? fallback.skins.selectedPackage,
    },
    settings: {
      music: save.settings?.music ?? fallback.settings.music,
      sfx: save.settings?.sfx ?? fallback.settings.sfx,
      quality: save.settings?.quality === 'high' ? 'high' : 'standard',
    },
    tutorialCompleted: Boolean(save.tutorialCompleted),
  };
}

export class SaveService {
  private saveData = createDefaultSave();
  private activeAdapter: StorageAdapter | null = null;

  constructor(private readonly adapters: StorageAdapter[]) {}

  async init(): Promise<SaveData> {
    for (const adapter of this.adapters) {
      try {
        const raw = await adapter.load();
        if (raw) {
          this.saveData = migrateSave(raw);
          this.activeAdapter = adapter;
          await adapter.save(this.saveData);
          logger.info('loaded save', adapter.name);
          return this.get();
        }
      } catch (error) {
        logger.warn(`adapter failed: ${adapter.name}`, error);
      }
    }

    this.activeAdapter = this.adapters.at(-1) ?? null;
    await this.persist();
    return this.get();
  }

  get(): SaveData {
    return structuredClone(this.saveData);
  }

  async set(next: SaveData): Promise<void> {
    this.saveData = migrateSave(next);
    await this.persist();
  }

  async update(mutator: (save: SaveData) => SaveData): Promise<SaveData> {
    this.saveData = migrateSave(mutator(this.get()));
    await this.persist();
    return this.get();
  }

  async reset(): Promise<SaveData> {
    this.saveData = createDefaultSave();
    await this.persist();
    return this.get();
  }

  private async persist(): Promise<void> {
    const adapters = this.activeAdapter ? [this.activeAdapter, ...this.adapters.filter((item) => item !== this.activeAdapter)] : this.adapters;
    for (const adapter of adapters) {
      try {
        await adapter.save(this.saveData);
        this.activeAdapter = adapter;
      } catch (error) {
        logger.warn(`save failed: ${adapter.name}`, error);
      }
    }
  }
}
