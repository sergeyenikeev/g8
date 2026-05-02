import Phaser from 'phaser';
import { getLevelById } from '../data/levels';
import type { GameplayResult, LevelDefinition, SimulationState } from '../types/game';
import { services } from '../systems/game_services';
import { hookSystem } from '../systems/hook_system';
import { InputSystem } from '../systems/input_system';
import { localization } from '../systems/localization_service';
import { physicsSystem } from '../systems/physics_system';
import { progressionSystem } from '../systems/progression_system';
import { responsiveLayout } from '../systems/responsive_layout_service';
import { scoringSystem } from '../systems/scoring_system';
import { Button } from '../ui/button';

type GameplayData = {
  levelId?: number;
};

type RenderRefs = {
  background: Phaser.GameObjects.Image;
  player: Phaser.GameObjects.Image;
  package: Phaser.GameObjects.Image;
  rope: Phaser.GameObjects.Graphics;
  targetGlow: Phaser.GameObjects.Graphics;
  hookMarkers: Phaser.GameObjects.Image[];
  coins: Map<string, Phaser.GameObjects.Image>;
  obstacles: Map<string, Phaser.GameObjects.Image>;
  timerText: Phaser.GameObjects.Text;
  coinsText: Phaser.GameObjects.Text;
  integrityText: Phaser.GameObjects.Text;
};

export class GameplayScene extends Phaser.Scene {
  private level!: LevelDefinition;
  private inputSystem = new InputSystem();
  private simulation!: SimulationState;
  private refs!: RenderRefs;
  private hudObjects: Phaser.GameObjects.GameObject[] = [];
  private worldObjects: Phaser.GameObjects.GameObject[] = [];
  private hudCamera: Phaser.Cameras.Scene2D.Camera | null = null;
  private finishing = false;
  private maxTime = 75;
  private visibilityHandler = () => this.handleVisibilityChange();
  private resizeHandler = () => this.handleResize();

  constructor() {
    super('gameplay');
  }

  init(data: GameplayData): void {
    this.level = getLevelById(data.levelId ?? 1);
    this.maxTime = this.level.timeForTwoStars + 34;
    this.finishing = false;
  }

  create(): void {
    document.body.dataset.krukScene = 'gameplay';
    const save = services.save.get();
    this.simulation = {
      player: {
        position: { ...this.level.start },
        velocity: { x: 170, y: -40 },
        radius: 28,
        integrity: 100,
        grounded: false,
      },
      hook: {
        active: false,
        point: null,
        ropeLength: 0,
      },
      elapsedSeconds: 0,
      collectedCoinIds: new Set<string>(),
      finished: false,
      failedReason: null,
    };

    this.inputSystem = new InputSystem();
    this.inputSystem.bind(this);
    this.drawWorld(save.skins.selectedCourier, save.skins.selectedPackage);
    this.setupCameras();
    this.createHud();
    services.ads.setGameplayActive(true);
    services.sdk.gameplayStart();
    services.audio.playMusic(this);
    this.input.keyboard?.on('keydown-ESC', () => this.pauseGame(false));
    document.addEventListener('visibilitychange', this.visibilityHandler);
    window.addEventListener('blur', this.visibilityHandler);
    this.scale.on(Phaser.Scale.Events.RESIZE, this.resizeHandler);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      document.removeEventListener('visibilitychange', this.visibilityHandler);
      window.removeEventListener('blur', this.visibilityHandler);
      this.scale.off(Phaser.Scale.Events.RESIZE, this.resizeHandler);
      this.hudObjects = [];
      this.worldObjects = [];
      this.hudCamera = null;
      this.inputSystem.reset();
    });
    this.installTestApi();
  }

  update(_time: number, deltaMs: number): void {
    if (this.finishing) {
      return;
    }

    const dt = Math.min(deltaMs / 1000, 1 / 30);
    this.simulation.elapsedSeconds += dt;
    const input = this.inputSystem.read();

    if (input.holding) {
      const attached = hookSystem.attach(this.simulation.player, this.simulation.hook, this.level.hookPoints);
      if (attached && this.simulation.hook.point && this.simulation.elapsedSeconds < dt * 2) {
        services.audio.playSfx(this, 'sfx_hook');
      }
    }

    if (input.justReleased || (!input.holding && this.simulation.hook.active)) {
      hookSystem.release(this.simulation.player, this.simulation.hook);
      services.audio.playSfx(this, 'sfx_release');
    }

    physicsSystem.applyGravity(this.simulation.player, dt, this.level.gravityScale ?? 1);
    physicsSystem.integrate(this.simulation.player, dt);
    hookSystem.update(this.simulation.player, this.simulation.hook, dt);
    this.updateMovingObstacles(dt);
    const hit = physicsSystem.collide(this.simulation.player, this.level.obstacles);
    if (hit.hitObstacle) {
      services.audio.playSfx(this, hit.damage >= 14 ? 'sfx_damage' : 'sfx_hit');
    }

    this.collectCoins();
    this.checkEndConditions();
    this.syncRender();
  }

  resumeAfterPause(): void {
    if (this.finishing) {
      return;
    }

    document.body.dataset.krukScene = 'gameplay';
    services.audio.resumeFromFocus();
    services.ads.setGameplayActive(true);
    services.sdk.gameplayStart();
    services.audio.playMusic(this);
  }

  private drawWorld(courierAsset: string, packageAsset: string): void {
    this.worldObjects = [];
    const background = this.addWorld(
      this.add
        .image(this.level.worldWidth / 2, this.level.worldHeight / 2, 'city_bg')
        .setDisplaySize(this.level.worldWidth, Math.max(this.level.worldHeight, 900)),
    );
    for (let x = 0; x < this.level.worldWidth + 160; x += 180) {
      const h = 120 + ((x / 180) % 5) * 38;
      this.addWorld(this.add.image(x + 80, this.level.fallY - h / 2 + 24, 'building').setDisplaySize(165, h));
    }

    this.addWorld(this.add.rectangle(this.level.start.x - 25, this.level.start.y + 44, 220, 38, 0x2a6a8d).setStrokeStyle(2, 0xb5ecff));
    this.addWorld(
      this.add
        .image(this.level.finish.x + this.level.finish.width / 2, this.level.finish.y + this.level.finish.height / 2, 'finish')
        .setDisplaySize(this.level.finish.width, this.level.finish.height),
    );

    const hookMarkers = this.level.hookPoints.map((point) =>
      this.addWorld(
        this.add
          .image(point.x, point.y, point.type === 'boost' ? 'hook_point_boost' : 'hook_point')
          .setDisplaySize(point.type === 'boost' ? 58 : 50, point.type === 'boost' ? 58 : 50),
      ),
    );
    const targetGlow = this.addWorld(this.add.graphics());
    const coins = new Map<string, Phaser.GameObjects.Image>();
    this.level.coins.forEach((coin) => {
      coins.set(coin.id, this.addWorld(this.add.image(coin.x, coin.y, 'coin').setDisplaySize(34, 34)));
    });

    const obstacles = new Map<string, Phaser.GameObjects.Image>();
    this.level.obstacles.forEach((obstacle) => {
      const image = this.add.image(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2, obstacle.type);
      image.setDisplaySize(obstacle.width, obstacle.height);
      this.addWorld(image);
      obstacles.set(obstacle.id, image);
    });

    const rope = this.addWorld(this.add.graphics());
    const player = this.addWorld(this.add.image(this.level.start.x, this.level.start.y, courierAsset).setDisplaySize(62, 72));
    const parcel = this.addWorld(this.add.image(this.level.start.x - 18, this.level.start.y + 22, packageAsset).setDisplaySize(34, 30));

    this.refs = {
      background,
      player,
      package: parcel,
      rope,
      targetGlow,
      hookMarkers,
      coins,
      obstacles,
      timerText: this.add.text(0, 0, ''),
      coinsText: this.add.text(0, 0, ''),
      integrityText: this.add.text(0, 0, ''),
    };
  }

  private addWorld<T extends Phaser.GameObjects.GameObject>(object: T): T {
    this.worldObjects.push(object);
    this.hudCamera?.ignore(object);
    return object;
  }

  private addHud<T extends Phaser.GameObjects.GameObject>(object: T): T {
    this.hudObjects.push(object);
    this.cameras.main.ignore(object);
    return object;
  }

  private setupCameras(): void {
    if (!this.hudCamera) {
      this.hudCamera = this.cameras.add(0, 0, this.scale.width, this.scale.height);
    }
    this.hudCamera.setScroll(0, 0);
    this.hudCamera.setZoom(1);
    this.worldObjects.forEach((object) => this.hudCamera?.ignore(object));
    this.updateWorldCameraScale();
    this.cameras.main.startFollow(this.refs.player, false, 0.08, 0.08, -190, 80);
  }

  private updateWorldCameraScale(): void {
    const zoom = responsiveLayout.getWorldZoom(this.scale.width, this.scale.height);
    this.cameras.main.setViewport(0, 0, this.scale.width, this.scale.height);
    this.cameras.main.setBounds(0, 0, this.level.worldWidth, this.level.worldHeight);
    this.cameras.main.setZoom(zoom);
    this.cameras.main.setDeadzone(Math.round(260 / zoom), Math.round(170 / zoom));
    this.refs.background.setDisplaySize(this.level.worldWidth, Math.max(this.level.worldHeight, this.scale.height / zoom + 120));
    this.hudCamera?.setViewport(0, 0, this.scale.width, this.scale.height);
    this.hudCamera?.setSize(this.scale.width, this.scale.height);
    this.hudCamera?.setZoom(1);
  }

  private createHud(): void {
    this.hudObjects.forEach((object) => object.destroy());
    this.hudObjects = [];
    const safe = responsiveLayout.getSafeArea(this.scale.width, this.scale.height);
    const hudStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'Arial, sans-serif',
      fontSize: `${safe.fontSecondary}px`,
      color: '#ffffff',
      fontStyle: '700',
      backgroundColor: '#17324dcc',
      padding: { x: 12, y: 8 },
    };
    this.refs.timerText = this.addHud(this.add.text(safe.x, safe.y, '', hudStyle).setScrollFactor(0));
    this.refs.coinsText = this.addHud(this.add.text(safe.x + 230, safe.y, '', hudStyle).setScrollFactor(0));
    this.refs.integrityText = this.addHud(this.add.text(safe.x + 462, safe.y, '', hudStyle).setScrollFactor(0));

    const pauseButton = this.addHud(new Button(this, this.scale.width - safe.x - 96, safe.y + 24, {
      width: 176,
      height: 52,
      label: localization.t('hud.pause'),
      variant: 'ghost',
      onClick: () => this.pauseGame(false),
    }).setScrollFactor(0));
    const restartButton = this.addHud(new Button(this, this.scale.width - safe.x - 284, safe.y + 24, {
      width: 176,
      height: 52,
      label: localization.t('hud.restart'),
      variant: 'secondary',
      onClick: () => this.restartLevel(),
    }).setScrollFactor(0));
    this.hudCamera?.ignore(this.worldObjects);
    this.cameras.main.ignore([pauseButton, restartButton, this.refs.timerText, this.refs.coinsText, this.refs.integrityText]);
    this.syncRender();
  }

  private updateMovingObstacles(dt: number): void {
    for (const obstacle of this.level.obstacles) {
      if (!obstacle.vx) {
        continue;
      }

      obstacle.x += obstacle.vx * dt;
      if (obstacle.x < 380 || obstacle.x > this.level.worldWidth - 420) {
        obstacle.vx *= -1;
      }
      const image = this.refs.obstacles.get(obstacle.id);
      image?.setPosition(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2);
    }
  }

  private collectCoins(): void {
    for (const coin of this.level.coins) {
      if (this.simulation.collectedCoinIds.has(coin.id)) {
        continue;
      }

      const distance = Math.hypot(coin.x - this.simulation.player.position.x, coin.y - this.simulation.player.position.y);
      if (distance <= (this.level.coinCollectRadius ?? 42)) {
        this.simulation.collectedCoinIds.add(coin.id);
        this.refs.coins.get(coin.id)?.destroy();
        services.audio.playSfx(this, 'sfx_coin', 0.65);
      }
    }
  }

  private checkEndConditions(): void {
    const player = this.simulation.player;
    if (physicsSystem.isInsideRect(player, this.level.finish)) {
      void this.finishSuccess();
      return;
    }

    if (physicsSystem.isBelowFallZone(player, this.level.fallY)) {
      void this.finishFail('fall');
      return;
    }

    if (player.integrity <= 0) {
      void this.finishFail('broken');
      return;
    }

    if (this.simulation.elapsedSeconds > this.maxTime) {
      void this.finishFail('time');
    }
  }

  private syncRender(): void {
    const player = this.simulation.player;
    this.refs.player.setPosition(player.position.x, player.position.y);
    this.refs.player.setRotation(Math.max(-0.45, Math.min(0.45, player.velocity.x / 900)));
    this.refs.package.setPosition(player.position.x - 18, player.position.y + 24);
    this.refs.package.setRotation(this.refs.player.rotation * 0.6);

    this.refs.rope.clear();
    if (this.simulation.hook.active && this.simulation.hook.point) {
      this.refs.rope.lineStyle(5, 0xf8fbff, 0.92);
      this.refs.rope.beginPath();
      this.refs.rope.moveTo(player.position.x, player.position.y - 20);
      this.refs.rope.lineTo(this.simulation.hook.point.x, this.simulation.hook.point.y);
      this.refs.rope.strokePath();
    }
    this.syncHookTargetHighlight();

    this.refs.timerText.setText(localization.t('hud.time', { time: this.simulation.elapsedSeconds.toFixed(1) }));
    this.refs.coinsText.setText(localization.t('hud.coins', { coins: this.simulation.collectedCoinIds.size }));
    this.refs.integrityText.setText(localization.t('hud.integrity', { value: Math.ceil(player.integrity) }));
  }

  private syncHookTargetHighlight(): void {
    const player = this.simulation.player;
    const target = this.simulation.hook.active
      ? this.simulation.hook.point
      : hookSystem.findNearestPoint(player, this.level.hookPoints);
    const pulse = 1 + Math.sin(this.time.now * 0.012) * 0.08;

    this.refs.targetGlow.clear();
    this.level.hookPoints.forEach((point, index) => {
      const marker = this.refs.hookMarkers[index];
      const baseSize = point.type === 'boost' ? 58 : 50;
      const isTarget = target?.id === point.id;
      marker.clearTint();
      marker.setAlpha(isTarget ? 1 : 0.78);
      marker.setDisplaySize(baseSize * (isTarget ? 1.24 * pulse : 1), baseSize * (isTarget ? 1.24 * pulse : 1));
      if (isTarget) {
        marker.setTint(point.type === 'boost' ? 0xffe36a : 0xfff27a);
      }
    });

    if (!target) {
      return;
    }

    const radius = (target.type === 'boost' ? 40 : 36) + Math.sin(this.time.now * 0.012) * 4;
    if (!this.simulation.hook.active) {
      this.refs.targetGlow.lineStyle(2, 0xffdf6e, 0.34);
      this.refs.targetGlow.beginPath();
      this.refs.targetGlow.moveTo(player.position.x, player.position.y - 20);
      this.refs.targetGlow.lineTo(target.x, target.y);
      this.refs.targetGlow.strokePath();
    }
    this.refs.targetGlow.lineStyle(7, 0xffc940, 0.82);
    this.refs.targetGlow.strokeCircle(target.x, target.y, radius);
    this.refs.targetGlow.lineStyle(2, 0xffffff, 0.9);
    this.refs.targetGlow.strokeCircle(target.x, target.y, radius + 8);
  }

  private async finishSuccess(): Promise<void> {
    if (this.finishing) {
      return;
    }

    this.finishing = true;
    services.sdk.gameplayStop();
    services.ads.setGameplayActive(false);
    const save = services.save.get();
    const result = scoringSystem.createSuccessResult(
      this.level,
      save,
      this.simulation.elapsedSeconds,
      this.simulation.player.integrity,
      Array.from(this.simulation.collectedCoinIds),
    );
    await services.save.set(progressionSystem.applyResult(save, result));
    services.ads.markLogicalPause();
    services.audio.playSfx(this, 'sfx_win');
    this.scene.start('result', { result });
  }

  private async finishFail(reason: GameplayResult['reason']): Promise<void> {
    if (this.finishing) {
      return;
    }

    this.finishing = true;
    services.sdk.gameplayStop();
    services.ads.setGameplayActive(false);
    const result = scoringSystem.createFailResult(
      this.level.id,
      reason,
      this.simulation.elapsedSeconds,
      this.simulation.player.integrity,
      Array.from(this.simulation.collectedCoinIds),
    );
    services.ads.markLogicalPause();
    services.audio.playSfx(this, 'sfx_fail');
    this.scene.start('fail', { result });
  }

  private pauseGame(fromBlur: boolean): void {
    if (this.finishing || !this.scene.isActive()) {
      return;
    }

    services.sdk.gameplayStop();
    services.ads.setGameplayActive(false);
    services.audio.stopMusic();
    this.scene.pause();
    this.scene.launch('pause', { levelId: this.level.id, fromBlur });
  }

  private restartLevel(): void {
    services.sdk.gameplayStop();
    services.ads.setGameplayActive(false);
    this.scene.restart({ levelId: this.level.id });
  }

  private handleVisibilityChange(): void {
    if (document.hidden || !document.hasFocus()) {
      services.audio.pauseForFocus(this);
      this.pauseGame(true);
    }
  }

  private handleResize(): void {
    if (!this.finishing && this.refs) {
      this.updateWorldCameraScale();
      this.createHud();
    }
  }

  private installTestApi(): void {
    const params = new URLSearchParams(window.location.search);
    if (!(import.meta.env.DEV || import.meta.env.MODE === 'test' || params.get('testApi') === '1')) {
      return;
    }

    window.__KRUK_TEST_API__ = {
      ...window.__KRUK_TEST_API__,
      completeLevel: () => {
        this.simulation.player.position.x = this.level.finish.x + this.level.finish.width / 2;
        this.simulation.player.position.y = this.level.finish.y + this.level.finish.height / 2;
        void this.finishSuccess();
      },
      failLevel: () => {
        void this.finishFail('fall');
      },
      getGameplayDebug: () => ({
        hookActive: this.simulation.hook.active,
        hookTargetId: (this.simulation.hook.active
          ? this.simulation.hook.point
          : hookSystem.findNearestPoint(this.simulation.player, this.level.hookPoints)
        )?.id,
        playerX: this.simulation.player.position.x,
        playerY: this.simulation.player.position.y,
        cameraZoom: this.cameras.main.zoom,
        width: this.scale.width,
        height: this.scale.height,
        elapsedSeconds: this.simulation.elapsedSeconds,
        collectedCoins: this.simulation.collectedCoinIds.size,
      }),
    };
  }
}
