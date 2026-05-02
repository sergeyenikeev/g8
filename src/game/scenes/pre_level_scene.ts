import Phaser from 'phaser';
import { getLevelById } from '../data/levels';
import { localization } from '../systems/localization_service';
import { responsiveLayout } from '../systems/responsive_layout_service';
import { services } from '../systems/game_services';
import { bindBackShortcut, bindConfirmShortcut } from '../systems/keyboard_shortcuts';
import { restartSceneOnResize } from '../systems/scene_resize_helper';
import { Button } from '../ui/button';
import { Panel } from '../ui/panel';
import { StarRating } from '../ui/star_rating';
import { addText } from '../ui/responsive_text';

type PreLevelData = {
  levelId?: number;
};

function formatTime(value: number | null): string {
  if (value === null) {
    return localization.t('prelevel.noBest');
  }

  return localization.t('prelevel.best', { time: localization.t('common.seconds', { value: value.toFixed(1) }) });
}

export class PreLevelScene extends Phaser.Scene {
  private levelId = 1;

  constructor() {
    super('pre-level');
  }

  init(data: PreLevelData): void {
    this.levelId = data.levelId ?? 1;
  }

  create(): void {
    document.body.dataset.krukScene = 'pre-level';
    restartSceneOnResize(this, () => ({ levelId: this.levelId }));
    services.sdk.gameplayStop();
    services.ads.setGameplayActive(false);
    const safe = responsiveLayout.getSafeArea(this.scale.width, this.scale.height);
    const level = getLevelById(this.levelId);
    const save = services.save.get();
    const progress = save.levels[String(level.id)];
    const startLevel = () => this.scene.start('gameplay', { levelId: level.id });
    const goBack = () => this.scene.start('level-select');

    this.add.image(this.scale.width / 2, this.scale.height / 2, 'city_bg').setDisplaySize(this.scale.width, this.scale.height);
    new Panel(this, this.scale.width / 2, this.scale.height / 2, Math.min(760, safe.width), Math.min(480, safe.height));
    addText(this, this.scale.width / 2, this.scale.height / 2 - 170, localization.t(level.titleKey), {
      fontSize: `${Math.max(30, safe.fontMain + 8)}px`,
      fontStyle: '700',
    });
    addText(this, this.scale.width / 2, this.scale.height / 2 - 112, localization.t('levels.level', { id: level.id }), {
      fontSize: `${safe.fontSecondary}px`,
      color: '#d9f7ff',
    });
    new StarRating(this, this.scale.width / 2, this.scale.height / 2 - 60, progress.stars, 34);
    addText(this, this.scale.width / 2, this.scale.height / 2 - 8, formatTime(progress.bestTime), {
      fontSize: `${safe.fontSecondary}px`,
    });
    addText(this, this.scale.width / 2, this.scale.height / 2 + 48, localization.t(level.tutorialKey ?? 'tutorial.short'), {
      fontSize: `${safe.fontSecondary}px`,
      wordWrap: { width: Math.min(620, safe.width - 80) },
    });

    new Button(this, this.scale.width / 2, this.scale.height / 2 + 130, {
      width: 280,
      height: safe.buttonHeight,
      label: localization.t('prelevel.start'),
      onClick: startLevel,
    });
    new Button(this, safe.x + 108, this.scale.height - safe.y - 28, {
      width: 216,
      height: safe.buttonHeight,
      label: localization.t('common.back'),
      variant: 'ghost',
      onClick: goBack,
    });
    bindConfirmShortcut(this, startLevel);
    bindBackShortcut(this, goBack);
  }
}
