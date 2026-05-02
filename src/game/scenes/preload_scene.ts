import Phaser from 'phaser';
import { localization } from '../systems/localization_service';

const imageAssets = [
  'city_bg',
  'building',
  'coin',
  'star_full',
  'star_empty',
  'finish',
  'hook_point',
  'hook_point_boost',
  'drone',
  'wire',
  'sign',
  'pipe',
  'antenna',
  'logo',
  'cover',
  'icon',
  'courier_default',
  'courier_mint',
  'courier_sun',
  'courier_night',
  'courier_ruby',
  'courier_sky',
  'courier_lime',
  'courier_violet',
  'hook_default',
  'hook_copper',
  'hook_ice',
  'hook_lime',
  'package_default',
  'package_blue',
  'package_green',
  'package_pink',
];

const audioAssets = [
  'music_loop',
  'sfx_hook',
  'sfx_release',
  'sfx_flight',
  'sfx_coin',
  'sfx_hit',
  'sfx_damage',
  'sfx_win',
  'sfx_fail',
  'sfx_star',
  'sfx_button',
];

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('preload');
  }

  preload(): void {
    const width = this.scale.width;
    const height = this.scale.height;
    this.add.rectangle(width / 2, height / 2, width, height, 0x17324d);
    this.add
      .text(width / 2, height / 2 - 42, localization.t('loading.title'), {
        fontFamily: 'Arial, sans-serif',
        fontSize: '34px',
        color: '#ffffff',
        fontStyle: '700',
      })
      .setOrigin(0.5);
    this.add
      .text(width / 2, height / 2 + 8, localization.t('loading.subtitle'), {
        fontFamily: 'Arial, sans-serif',
        fontSize: '22px',
        color: '#cfefff',
      })
      .setOrigin(0.5);
    const bar = this.add.rectangle(width / 2, height / 2 + 68, 440, 18, 0x0b2134).setStrokeStyle(2, 0x8ec8f2);
    const fill = this.add.rectangle(width / 2 - 216, height / 2 + 68, 0, 12, 0x35c678).setOrigin(0, 0.5);
    this.load.on('progress', (value: number) => {
      fill.width = 432 * value;
    });
    this.load.on('loaderror', () => {
      this.scene.start('startup-error');
    });

    for (const asset of imageAssets) {
      this.load.svg(asset, `./assets/images/${asset}.svg`);
    }

    for (const asset of audioAssets) {
      this.load.audio(asset, `./assets/audio/${asset}.wav`);
    }

    bar.setDepth(2);
    fill.setDepth(3);
  }

  create(): void {
    this.scene.start('main-menu');
  }
}
