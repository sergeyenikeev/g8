import Phaser from 'phaser';
import { LEVELS } from '../data/levels';
import { localization } from '../systems/localization_service';
import { responsiveLayout } from '../systems/responsive_layout_service';
import { services } from '../systems/game_services';
import { bindBackShortcut } from '../systems/keyboard_shortcuts';
import { restartSceneOnResize } from '../systems/scene_resize_helper';
import { Button } from '../ui/button';
import { StarRating } from '../ui/star_rating';
import { addText } from '../ui/responsive_text';

export class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super('level-select');
  }

  create(): void {
    document.body.dataset.krukScene = 'level-select';
    restartSceneOnResize(this, () => undefined);
    services.sdk.gameplayStop();
    services.ads.setGameplayActive(false);
    const safe = responsiveLayout.getSafeArea(this.scale.width, this.scale.height);
    this.add.image(this.scale.width / 2, this.scale.height / 2, 'city_bg').setDisplaySize(this.scale.width, this.scale.height);
    addText(this, this.scale.width / 2, safe.y + 28, localization.t('levels.title'), {
      fontSize: `${Math.max(28, safe.fontMain + 6)}px`,
      fontStyle: '700',
    });

    const save = services.save.get();
    const columns = responsiveLayout.getGridColumns(this.scale.width);
    const tileW = Math.min(150, (safe.width - 18 * (columns - 1)) / columns);
    const tileH = Math.max(86, safe.buttonHeight + 32);
    const startX = safe.x + tileW / 2;
    const startY = safe.y + 94;
    const goBack = () => this.scene.start('main-menu');

    LEVELS.forEach((level, index) => {
      const col = index % columns;
      const row = Math.floor(index / columns);
      const x = startX + col * (tileW + 18);
      const y = startY + row * (tileH + 16);
      const progress = save.levels[String(level.id)];
      const unlocked = progress?.unlocked;
      const label = unlocked ? String(level.id) : localization.t('levels.locked');
      const hitTile = this.add.rectangle(x, y + 24, tileW + 18, tileH + 20, 0xffffff, 0.001);
      hitTile.setInteractive({ useHandCursor: Boolean(unlocked) });
      hitTile.on('pointerdown', () => {
        if (unlocked) {
          this.scene.start('pre-level', { levelId: level.id });
        }
      });
      new Button(this, x, y, {
        width: tileW,
        height: 56,
        label,
        variant: unlocked ? 'secondary' : 'ghost',
        disabled: !unlocked,
        onClick: () => this.scene.start('pre-level', { levelId: level.id }),
      });

      if (unlocked) {
        new StarRating(this, x, y + 46, progress.stars, 20);
      }
    });

    new Button(this, safe.x + 108, this.scale.height - safe.y - 28, {
      width: 216,
      height: safe.buttonHeight,
      label: localization.t('common.back'),
      variant: 'ghost',
      onClick: goBack,
    });
    bindBackShortcut(this, goBack);
  }
}
