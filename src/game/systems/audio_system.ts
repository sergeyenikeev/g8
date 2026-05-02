import Phaser from 'phaser';
import type { SaveData } from '../types/game';
import { createLogger } from './logger';

const musicKey = 'music_loop';
const logger = createLogger('audio');

export class AudioSystem {
  private music: Phaser.Sound.BaseSound | null = null;
  private musicEnabled = true;
  private sfxEnabled = true;
  private pausedByFocus = false;
  private pausedByAd = false;

  applySettings(save: SaveData): void {
    this.musicEnabled = save.settings.music;
    this.sfxEnabled = save.settings.sfx;
  }

  isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  isSfxEnabled(): boolean {
    return this.sfxEnabled;
  }

  isPausedByFocus(): boolean {
    return this.pausedByFocus;
  }

  isPausedByAd(): boolean {
    return this.pausedByAd;
  }

  setMusicEnabled(value: boolean): void {
    this.musicEnabled = value;
    if (!value) {
      this.stopMusic();
    }
  }

  setSfxEnabled(value: boolean): void {
    this.sfxEnabled = value;
  }

  playMusic(scene: Phaser.Scene): void {
    if (!this.musicEnabled || this.pausedByAd || this.pausedByFocus) {
      return;
    }

    if (!this.music) {
      this.music = scene.sound.add(musicKey, { loop: true, volume: 0.28 });
    }

    if (!this.music.isPlaying) {
      this.music.play();
    }
  }

  stopMusic(): void {
    this.music?.stop();
  }

  playSfx(scene: Phaser.Scene, key: string, volume = 0.55): void {
    if (!this.sfxEnabled || this.pausedByAd || this.pausedByFocus) {
      return;
    }

    try {
      scene.sound.play(key, { volume });
    } catch (error) {
      logger.warn('sfx failed', { key, error });
    }
  }

  stopAll(scene?: Phaser.Scene): void {
    this.stopMusic();
    scene?.sound.stopAll();
  }

  pauseForFocus(scene?: Phaser.Scene): void {
    this.pausedByFocus = true;
    this.stopAll(scene);
  }

  resumeFromFocus(): void {
    this.pausedByFocus = false;
  }

  pauseForAd(scene?: Phaser.Scene): void {
    this.pausedByAd = true;
    this.stopAll(scene);
  }

  resumeAfterAd(): void {
    this.pausedByAd = false;
  }
}

export const audioSystem = new AudioSystem();
