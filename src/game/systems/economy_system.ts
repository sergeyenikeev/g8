import { ALL_SKINS } from '../data/skins';
import type { CourierSkinId, HookSkinId, PackageSkinId, SaveData, SkinDefinition, SkinId } from '../types/game';

export type SkinActionResult = {
  ok: boolean;
  reason?: 'missing' | 'not-enough-coins' | 'not-owned';
  save: SaveData;
};

export class EconomySystem {
  getSkin(id: SkinId): SkinDefinition | undefined {
    return ALL_SKINS.find((skin) => skin.id === id);
  }

  buySkin(save: SaveData, id: SkinId): SkinActionResult {
    const skin = this.getSkin(id);
    if (!skin) {
      return { ok: false, reason: 'missing', save };
    }

    if (save.skins.owned.includes(id)) {
      return { ok: true, save };
    }

    if (save.coins < skin.price) {
      return { ok: false, reason: 'not-enough-coins', save };
    }

    const next: SaveData = structuredClone(save);
    next.coins -= skin.price;
    next.skins.owned.push(id);
    next.updatedAt = Date.now();
    return { ok: true, save: next };
  }

  selectSkin(save: SaveData, id: SkinId): SkinActionResult {
    const skin = this.getSkin(id);
    if (!skin) {
      return { ok: false, reason: 'missing', save };
    }

    if (!save.skins.owned.includes(id)) {
      return { ok: false, reason: 'not-owned', save };
    }

    const next: SaveData = structuredClone(save);
    if (skin.kind === 'courier') {
      next.skins.selectedCourier = id as CourierSkinId;
    }

    if (skin.kind === 'hook') {
      next.skins.selectedHook = id as HookSkinId;
    }

    if (skin.kind === 'package') {
      next.skins.selectedPackage = id as PackageSkinId;
    }

    next.updatedAt = Date.now();
    return { ok: true, save: next };
  }
}

export const economySystem = new EconomySystem();
