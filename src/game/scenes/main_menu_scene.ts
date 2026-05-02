import Phaser from 'phaser';
import { localization } from '../systems/localization_service';
import { responsiveLayout } from '../systems/responsive_layout_service';
import { services } from '../systems/game_services';
import { bindConfirmShortcut } from '../systems/keyboard_shortcuts';
import { restartSceneOnResize } from '../systems/scene_resize_helper';
import { Button } from '../ui/button';
import { CoinCounter } from '../ui/coin_counter';
import { addText } from '../ui/responsive_text';

export class MainMenuScene extends Phaser.Scene {
  constructor() {
    super('main-menu');
  }

  create(): void {
    document.body.dataset.krukScene = 'main-menu';
    restartSceneOnResize(this, () => undefined);
    services.sdk.gameplayStop();
    services.ads.setGameplayActive(false);
    services.audio.playMusic(this);
    this.drawBackground();

    const safe = responsiveLayout.getSafeArea(this.scale.width, this.scale.height);
    const centerX = this.scale.width / 2;
    const logoHeight = Math.max(86, Math.min(150, safe.height * 0.2));
    const logoTop = safe.y + Math.max(36, safe.height * 0.05);
    this.add
      .image(centerX, logoTop + logoHeight / 2, 'logo')
      .setDisplaySize(Math.min(560, safe.width * 0.46), logoHeight);
    const slogan = addText(this, centerX, logoTop + logoHeight + Math.max(22, safe.height * 0.045), localization.t('app.slogan'), {
      fontSize: `${Math.min(32, Math.max(22, safe.fontMain))}px`,
      color: '#d9f7ff',
    });

    const width = responsiveLayout.getButtonWidth(this.scale.width);
    const gap = Math.max(12, Math.min(18, safe.height * 0.028));
    const step = safe.buttonHeight + gap;
    const startY = Math.max(slogan.getBounds().bottom + safe.buttonHeight / 2 + 24, safe.y + safe.height * 0.36);
    const save = services.save.get();
    const startGame = () => this.scene.start('pre-level', { levelId: save.currentLevel });

    const playButton = new Button(this, centerX, startY, {
      width,
      height: safe.buttonHeight,
      label: localization.t('menu.play'),
      onClick: startGame,
    });
    new Button(this, centerX, startY + step, {
      width,
      height: safe.buttonHeight,
      label: localization.t('menu.levels'),
      variant: 'secondary',
      onClick: () => this.scene.start('level-select'),
    });
    new Button(this, centerX, startY + step * 2, {
      width,
      height: safe.buttonHeight,
      label: localization.t('menu.courier'),
      variant: 'ghost',
      onClick: () => this.scene.start('courier'),
    });
    new Button(this, centerX, startY + step * 3, {
      width,
      height: safe.buttonHeight,
      label: localization.t('menu.settings'),
      variant: 'ghost',
      onClick: () => this.scene.start('settings', { from: 'main-menu' }),
    });

    new CoinCounter(this, safe.x + 110, safe.y + 26, localization.t('menu.coins', { coins: save.coins }));
    bindConfirmShortcut(this, startGame);
    this.installTestApi(slogan, playButton);
    services.sdk.loadingReady();
  }

  private drawBackground(): void {
    this.add.image(this.scale.width / 2, this.scale.height / 2, 'city_bg').setDisplaySize(this.scale.width, this.scale.height);
    const skylineY = this.scale.height - 92;
    for (let x = -60; x < this.scale.width + 120; x += 150) {
      const h = 130 + ((x + 300) % 4) * 28;
      this.add.image(x, skylineY - h / 2, 'building').setDisplaySize(140, h).setAlpha(0.85);
    }
  }

  private installTestApi(slogan: Phaser.GameObjects.Text, playButton: Button): void {
    const params = new URLSearchParams(window.location.search);
    if (!(import.meta.env.DEV || import.meta.env.MODE === 'test' || params.get('testApi') === '1')) {
      return;
    }

    window.__KRUK_TEST_API__ = {
      ...window.__KRUK_TEST_API__,
      resetSave: async () => {
        await services.save.reset();
      },
      grantCoins: async (amount: number) => {
        await services.save.update((save) => {
          save.coins += amount;
          return save;
        });
      },
      getSave: () => services.save.get(),
      getMenuLayout: () => ({
        sloganBottom: slogan.getBounds().bottom,
        playTop: playButton.getBounds().top,
        width: this.scale.width,
        height: this.scale.height,
      }),
    };
  }
}
