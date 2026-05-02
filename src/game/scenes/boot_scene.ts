import Phaser from 'phaser';
import { localization } from '../systems/localization_service';
import { services } from '../systems/game_services';
import { createLogger } from '../systems/logger';

export class BootScene extends Phaser.Scene {
  private readonly logger = createLogger('boot');

  constructor() {
    super('boot');
  }

  async create(): Promise<void> {
    try {
      await services.sdk.init();
      localization.init(services.sdk.getLang());
      await services.save.init();
      services.audio.applySettings(services.save.get());
      this.logger.info('boot complete');
      this.scene.start('preload');
    } catch (error) {
      this.logger.error('boot failed', error);
      this.scene.start('startup-error');
    }
  }
}
