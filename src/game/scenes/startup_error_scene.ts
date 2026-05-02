import Phaser from 'phaser';
import { localization } from '../systems/localization_service';
import { restartSceneOnResize } from '../systems/scene_resize_helper';
import { addText } from '../ui/responsive_text';

export class StartupErrorScene extends Phaser.Scene {
  constructor() {
    super('startup-error');
  }

  create(): void {
    document.body.dataset.krukScene = 'startup-error';
    restartSceneOnResize(this, () => undefined);
    this.add.rectangle(this.scale.width / 2, this.scale.height / 2, this.scale.width, this.scale.height, 0x17324d);
    addText(this, this.scale.width / 2, this.scale.height / 2, localization.t('startup.error'), {
      fontSize: '26px',
      wordWrap: { width: Math.max(360, this.scale.width * 0.75) },
    });
  }
}
