import Phaser from 'phaser';

export type BoundsIssue = {
  key: string;
  reason: string;
};

export class UiBoundsChecker {
  check(scene: Phaser.Scene, items: Array<{ key: string; object: Phaser.GameObjects.GameObject }>): BoundsIssue[] {
    const width = scene.scale.width;
    const height = scene.scale.height;
    const issues: BoundsIssue[] = [];

    for (const item of items) {
      const object = item.object as Phaser.GameObjects.GameObject & { getBounds?: () => Phaser.Geom.Rectangle };
      const bounds = object.getBounds?.();
      if (!bounds) {
        continue;
      }

      if (bounds.left < -1 || bounds.top < -1 || bounds.right > width + 1 || bounds.bottom > height + 1) {
        issues.push({ key: item.key, reason: 'outside screen' });
      }
    }

    return issues;
  }
}

export const uiBoundsChecker = new UiBoundsChecker();
