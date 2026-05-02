import { describe, expect, it } from 'vitest';
import {
  createDefaultSave,
  MemoryStorageAdapter,
  migrateSave,
  SaveService,
  type StorageAdapter,
} from '../../src/game/systems/save_service';

class BrokenAdapter implements StorageAdapter {
  name = 'broken';
  async load(): Promise<unknown> {
    throw new Error('broken');
  }
  async save(): Promise<void> {
    throw new Error('broken');
  }
}

describe('SaveService', () => {
  it('creates default save', () => {
    const save = createDefaultSave(100);
    expect(save.currentLevel).toBe(1);
    expect(save.levels['1'].unlocked).toBe(true);
  });

  it('loads and saves through memory adapter', async () => {
    const memory = new MemoryStorageAdapter();
    const service = new SaveService([memory]);
    await service.init();
    await service.update((save) => {
      save.coins = 50;
      return save;
    });

    const second = new SaveService([memory]);
    await second.init();
    expect(second.get().coins).toBe(50);
  });

  it('recovers corrupted save', () => {
    const save = migrateSave('bad');
    expect(save.currentLevel).toBe(1);
    expect(save.coins).toBe(0);
  });

  it('migrates old save shape', () => {
    const save = migrateSave({ saveVersion: 1, coins: 12, levels: { '2': { unlocked: true } } });
    expect(save.saveVersion).toBe(2);
    expect(save.levels['2'].unlocked).toBe(true);
  });

  it('falls back when an adapter fails', async () => {
    const memory = new MemoryStorageAdapter();
    const service = new SaveService([new BrokenAdapter(), memory]);
    await service.init();
    await service.update((save) => {
      save.coins = 7;
      return save;
    });
    expect(service.get().coins).toBe(7);
  });
});
