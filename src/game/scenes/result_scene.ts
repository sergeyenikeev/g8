import Phaser from 'phaser';
import type { GameplayResult } from '../types/game';
import { LEVELS } from '../data/levels';
import { localization } from '../systems/localization_service';
import { responsiveLayout } from '../systems/responsive_layout_service';
import { services } from '../systems/game_services';
import { bindBackShortcut, bindConfirmShortcut } from '../systems/keyboard_shortcuts';
import { Button } from '../ui/button';
import { Panel } from '../ui/panel';
import { StarRating } from '../ui/star_rating';
import { addText } from '../ui/responsive_text';

type ResultData = {
  result?: GameplayResult;
};

export class ResultScene extends Phaser.Scene {
  private result!: GameplayResult;

  constructor() {
    super('result');
  }

  init(data: ResultData): void {
    this.result =
      data.result ??
      ({
        levelId: 1,
        success: true,
        elapsedSeconds: 0,
        integrity: 100,
        collectedCoins: 0,
        collectedCoinIds: [],
        stars: 1,
        awardedCoins: 0,
        newRecord: false,
      } satisfies GameplayResult);
  }

  create(): void {
    document.body.dataset.krukScene = 'result';
    services.sdk.gameplayStop();
    services.ads.setGameplayActive(false);
    void services.ads.showInterstitial('level_complete');
    const safe = responsiveLayout.getSafeArea(this.scale.width, this.scale.height);
    this.add.image(this.scale.width / 2, this.scale.height / 2, 'city_bg').setDisplaySize(this.scale.width, this.scale.height);
    new Panel(this, this.scale.width / 2, this.scale.height / 2, 650, 510);
    addText(this, this.scale.width / 2, this.scale.height / 2 - 190, localization.t('result.title'), {
      fontSize: `${Math.max(32, safe.fontMain + 8)}px`,
      fontStyle: '700',
    });
    new StarRating(this, this.scale.width / 2, this.scale.height / 2 - 118, this.result.stars, 46);
    addText(this, this.scale.width / 2, this.scale.height / 2 - 52, localization.t('result.time', { time: localization.t('common.seconds', { value: this.result.elapsedSeconds.toFixed(1) }) }), {
      fontSize: `${safe.fontSecondary}px`,
    });
    addText(this, this.scale.width / 2, this.scale.height / 2 - 8, localization.t('result.coins', { coins: this.result.awardedCoins }), {
      fontSize: `${safe.fontSecondary}px`,
    });
    addText(this, this.scale.width / 2, this.scale.height / 2 + 36, localization.t('result.integrity', { value: Math.ceil(this.result.integrity) }), {
      fontSize: `${safe.fontSecondary}px`,
    });
    addText(
      this,
      this.scale.width / 2,
      this.scale.height / 2 + 78,
      localization.t(this.result.newRecord ? 'result.record' : 'result.noRecord'),
      {
        fontSize: `${safe.fontSecondary}px`,
        color: '#ffdf6e',
      },
    );

    const nextId = Math.min(this.result.levelId + 1, LEVELS.length);
    const hasNextLevel = this.result.levelId < LEVELS.length;
    const y = this.scale.height / 2 + 158;
    const retry = () => this.scene.start('gameplay', { levelId: this.result.levelId });
    const goNext = () => {
      if (hasNextLevel) {
        this.scene.start('pre-level', { levelId: nextId });
      }
    };
    const openLevels = () => this.scene.start('level-select');
    new Button(this, this.scale.width / 2 - 210, y, {
      width: 190,
      height: safe.buttonHeight,
      label: localization.t('common.retry'),
      variant: 'secondary',
      onClick: retry,
    });
    new Button(this, this.scale.width / 2, y, {
      width: 190,
      height: safe.buttonHeight,
      label: localization.t('common.next'),
      disabled: !hasNextLevel,
      onClick: goNext,
    });
    new Button(this, this.scale.width / 2 + 210, y, {
      width: 190,
      height: safe.buttonHeight,
      label: localization.t('menu.levels'),
      variant: 'ghost',
      onClick: openLevels,
    });
    bindConfirmShortcut(this, goNext);
    bindBackShortcut(this, openLevels);
  }
}
