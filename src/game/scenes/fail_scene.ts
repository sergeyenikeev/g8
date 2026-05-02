import Phaser from 'phaser';
import type { GameplayResult } from '../types/game';
import { localization } from '../systems/localization_service';
import { responsiveLayout } from '../systems/responsive_layout_service';
import { services } from '../systems/game_services';
import { bindBackShortcut, bindConfirmShortcut } from '../systems/keyboard_shortcuts';
import { Button } from '../ui/button';
import { Panel } from '../ui/panel';
import { addText } from '../ui/responsive_text';

type FailData = {
  result?: GameplayResult;
};

export class FailScene extends Phaser.Scene {
  private result!: GameplayResult;

  constructor() {
    super('fail');
  }

  init(data: FailData): void {
    this.result =
      data.result ??
      ({
        levelId: 1,
        success: false,
        reason: 'fall',
        elapsedSeconds: 0,
        integrity: 0,
        collectedCoins: 0,
        collectedCoinIds: [],
        stars: 0,
        awardedCoins: 0,
        newRecord: false,
      } satisfies GameplayResult);
  }

  create(): void {
    document.body.dataset.krukScene = 'fail';
    services.sdk.gameplayStop();
    services.ads.setGameplayActive(false);
    void services.ads.showInterstitial('level_failed');
    const safe = responsiveLayout.getSafeArea(this.scale.width, this.scale.height);
    this.add.image(this.scale.width / 2, this.scale.height / 2, 'city_bg').setDisplaySize(this.scale.width, this.scale.height);
    new Panel(this, this.scale.width / 2, this.scale.height / 2, 600, 410);
    addText(this, this.scale.width / 2, this.scale.height / 2 - 132, localization.t('fail.title'), {
      fontSize: `${Math.max(30, safe.fontMain + 6)}px`,
      fontStyle: '700',
    });
    addText(this, this.scale.width / 2, this.scale.height / 2 - 62, localization.t(`fail.${this.result.reason ?? 'fall'}`), {
      fontSize: `${safe.fontMain}px`,
      color: '#ffdf6e',
    });

    const y = this.scale.height / 2 + 42;
    const retry = () => this.scene.start('gameplay', { levelId: this.result.levelId });
    const openMenu = () => this.scene.start('main-menu');
    new Button(this, this.scale.width / 2 - 200, y, {
      width: 190,
      height: safe.buttonHeight,
      label: localization.t('common.retry'),
      onClick: retry,
    });
    new Button(this, this.scale.width / 2, y, {
      width: 190,
      height: safe.buttonHeight,
      label: localization.t('menu.levels'),
      variant: 'secondary',
      onClick: () => this.scene.start('level-select'),
    });
    new Button(this, this.scale.width / 2 + 200, y, {
      width: 190,
      height: safe.buttonHeight,
      label: localization.t('common.menu'),
      variant: 'ghost',
      onClick: openMenu,
    });
    bindConfirmShortcut(this, retry);
    bindBackShortcut(this, openMenu);
  }
}
