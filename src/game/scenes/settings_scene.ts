import Phaser from 'phaser';
import { localization } from '../systems/localization_service';
import { responsiveLayout } from '../systems/responsive_layout_service';
import { services } from '../systems/game_services';
import { bindBackShortcut } from '../systems/keyboard_shortcuts';
import { restartSceneOnResize } from '../systems/scene_resize_helper';
import { Button } from '../ui/button';
import { Modal } from '../ui/modal';
import { Panel } from '../ui/panel';
import { addText } from '../ui/responsive_text';

type SettingsData = {
  from?: string;
  levelId?: number;
};

export class SettingsScene extends Phaser.Scene {
  private from = 'main-menu';
  private levelId = 1;
  private modal: Modal | null = null;

  constructor() {
    super('settings');
  }

  init(data: SettingsData): void {
    this.from = data.from ?? 'main-menu';
    this.levelId = data.levelId ?? 1;
  }

  create(): void {
    document.body.dataset.krukScene = 'settings';
    restartSceneOnResize(this, () => ({ from: this.from, levelId: this.levelId }));
    services.sdk.gameplayStop();
    services.ads.setGameplayActive(false);
    const safe = responsiveLayout.getSafeArea(this.scale.width, this.scale.height);
    this.add.image(this.scale.width / 2, this.scale.height / 2, 'city_bg').setDisplaySize(this.scale.width, this.scale.height);
    new Panel(this, this.scale.width / 2, this.scale.height / 2, 620, 500);
    addText(this, this.scale.width / 2, this.scale.height / 2 - 190, localization.t('menu.settings'), {
      fontSize: `${Math.max(32, safe.fontMain + 8)}px`,
      fontStyle: '700',
    });
    this.drawButtons();
    bindBackShortcut(this, () => this.handleBackShortcut());
  }

  private drawButtons(): void {
    const safe = responsiveLayout.getSafeArea(this.scale.width, this.scale.height);
    const save = services.save.get();
    const width = 330;
    const startY = this.scale.height / 2 - 104;
    const gap = 68;

    new Button(this, this.scale.width / 2, startY, {
      width,
      height: safe.buttonHeight,
      label: localization.t(save.settings.music ? 'settings.musicOn' : 'settings.musicOff'),
      variant: 'secondary',
      onClick: () => void this.toggleMusic(),
    });
    new Button(this, this.scale.width / 2, startY + gap, {
      width,
      height: safe.buttonHeight,
      label: localization.t(save.settings.sfx ? 'settings.sfxOn' : 'settings.sfxOff'),
      variant: 'secondary',
      onClick: () => void this.toggleSfx(),
    });
    new Button(this, this.scale.width / 2, startY + gap * 2, {
      width,
      height: safe.buttonHeight,
      label: localization.t(save.settings.quality === 'high' ? 'settings.qualityHigh' : 'settings.qualityStandard'),
      variant: 'ghost',
      onClick: () => void this.toggleQuality(),
    });
    new Button(this, this.scale.width / 2, startY + gap * 3, {
      width,
      height: safe.buttonHeight,
      label: localization.t('settings.reset'),
      variant: 'danger',
      onClick: () => this.showResetModal(),
    });
    new Button(this, this.scale.width / 2, startY + gap * 4, {
      width,
      height: safe.buttonHeight,
      label: localization.t('common.back'),
      variant: 'ghost',
      onClick: () => this.goBack(),
    });
  }

  private async toggleMusic(): Promise<void> {
    await services.save.update((save) => {
      save.settings.music = !save.settings.music;
      return save;
    });
    services.audio.applySettings(services.save.get());
    this.scene.restart({ from: this.from, levelId: this.levelId });
  }

  private async toggleSfx(): Promise<void> {
    await services.save.update((save) => {
      save.settings.sfx = !save.settings.sfx;
      return save;
    });
    services.audio.applySettings(services.save.get());
    this.scene.restart({ from: this.from, levelId: this.levelId });
  }

  private async toggleQuality(): Promise<void> {
    await services.save.update((save) => {
      save.settings.quality = save.settings.quality === 'high' ? 'standard' : 'high';
      return save;
    });
    this.scene.restart({ from: this.from, levelId: this.levelId });
  }

  private showResetModal(): void {
    if (this.modal) {
      return;
    }

    this.modal = new Modal(this, {
      title: localization.t('settings.resetTitle'),
      body: localization.t('settings.resetText'),
      confirm: localization.t('common.confirm'),
      cancel: localization.t('common.cancel'),
      onConfirm: () => void this.resetSave(),
      onCancel: () => {
        this.modal?.destroy();
        this.modal = null;
      },
    });
  }

  private async resetSave(): Promise<void> {
    await services.save.reset();
    services.audio.applySettings(services.save.get());
    this.scene.start('main-menu');
  }

  private goBack(): void {
    if (this.from === 'pause') {
      this.scene.start('pause', { levelId: this.levelId, fromBlur: false });
      return;
    }

    this.scene.start('main-menu');
  }

  private handleBackShortcut(): void {
    if (this.modal) {
      this.modal.destroy();
      this.modal = null;
      return;
    }

    this.goBack();
  }
}
