import Phaser from 'phaser';
import { localization } from '../systems/localization_service';
import { responsiveLayout } from '../systems/responsive_layout_service';
import { services } from '../systems/game_services';
import { bindBackShortcut } from '../systems/keyboard_shortcuts';
import { restartSceneOnResize } from '../systems/scene_resize_helper';
import { Button } from '../ui/button';
import { Panel } from '../ui/panel';
import { addText } from '../ui/responsive_text';
import type { GameplayScene } from './gameplay_scene';

type PauseData = {
  levelId?: number;
  fromBlur?: boolean;
};

export class PauseScene extends Phaser.Scene {
  private levelId = 1;
  private fromBlur = false;

  constructor() {
    super('pause');
  }

  init(data: PauseData): void {
    this.levelId = data.levelId ?? 1;
    this.fromBlur = Boolean(data.fromBlur);
  }

  create(): void {
    document.body.dataset.krukScene = 'pause';
    restartSceneOnResize(this, () => ({ levelId: this.levelId, fromBlur: this.fromBlur }));
    const safe = responsiveLayout.getSafeArea(this.scale.width, this.scale.height);
    this.add.rectangle(this.scale.width / 2, this.scale.height / 2, this.scale.width, this.scale.height, 0x06131f, 0.68);
    new Panel(this, this.scale.width / 2, this.scale.height / 2, 520, 430);
    addText(this, this.scale.width / 2, this.scale.height / 2 - 150, localization.t('pause.title'), {
      fontSize: `${Math.max(32, safe.fontMain + 10)}px`,
      fontStyle: '700',
    });
    if (this.fromBlur) {
      addText(this, this.scale.width / 2, this.scale.height / 2 - 102, localization.t('pause.fromBlur'), {
        fontSize: `${safe.fontSecondary}px`,
      });
    }

    const width = 280;
    const y = this.scale.height / 2 - 42;
    const gap = 68;
    new Button(this, this.scale.width / 2, y, {
      width,
      height: safe.buttonHeight,
      label: localization.t('common.continue'),
      onClick: () => this.resumeGameplay(),
    });
    new Button(this, this.scale.width / 2, y + gap, {
      width,
      height: safe.buttonHeight,
      label: localization.t('common.restart'),
      variant: 'secondary',
      onClick: () => {
        this.scene.stop('gameplay');
        this.scene.start('gameplay', { levelId: this.levelId });
      },
    });
    new Button(this, this.scale.width / 2, y + gap * 2, {
      width,
      height: safe.buttonHeight,
      label: localization.t('menu.settings'),
      variant: 'ghost',
      onClick: () => this.scene.start('settings', { from: 'pause', levelId: this.levelId }),
    });
    new Button(this, this.scale.width / 2, y + gap * 3, {
      width,
      height: safe.buttonHeight,
      label: localization.t('common.menu'),
      variant: 'ghost',
      onClick: () => {
        services.sdk.gameplayStop();
        services.ads.setGameplayActive(false);
        this.scene.stop('gameplay');
        this.scene.start('main-menu');
      },
    });
    bindBackShortcut(this, () => this.resumeGameplay());
  }

  private resumeGameplay(): void {
    const gameplay = this.scene.get('gameplay') as GameplayScene;
    this.scene.stop();
    this.scene.resume('gameplay');
    gameplay.resumeAfterPause();
  }
}
