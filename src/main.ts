import Phaser from 'phaser';
import { BootScene } from './game/scenes/boot_scene';
import { CourierScene } from './game/scenes/courier_scene';
import { FailScene } from './game/scenes/fail_scene';
import { GameplayScene } from './game/scenes/gameplay_scene';
import { LevelSelectScene } from './game/scenes/level_select_scene';
import { MainMenuScene } from './game/scenes/main_menu_scene';
import { PauseScene } from './game/scenes/pause_scene';
import { PreLevelScene } from './game/scenes/pre_level_scene';
import { PreloadScene } from './game/scenes/preload_scene';
import { ResultScene } from './game/scenes/result_scene';
import { SettingsScene } from './game/scenes/settings_scene';
import { StartupErrorScene } from './game/scenes/startup_error_scene';
import { installContextMenuGuard } from './game/systems/context_menu_guard';
import { startupGuard } from './game/systems/startup_guard';
import './style.css';

startupGuard.install();
installContextMenuGuard();

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-root',
  backgroundColor: '#17324d',
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: 1280,
    height: 720,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  render: {
    antialias: true,
    pixelArt: false,
  },
  audio: {
    disableWebAudio: false,
  },
  scene: [
    BootScene,
    PreloadScene,
    MainMenuScene,
    LevelSelectScene,
    PreLevelScene,
    GameplayScene,
    PauseScene,
    ResultScene,
    FailScene,
    CourierScene,
    SettingsScene,
    StartupErrorScene,
  ],
};

void startupGuard.startSafely(() => {
  document.getElementById('game-root')?.replaceChildren();
  new Phaser.Game(config);
});
