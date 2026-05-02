import { describe, expect, it } from 'vitest';
import { BALANCE } from '../../src/game/data/balance';
import { LEVELS } from '../../src/game/data/levels';
import { hookSystem } from '../../src/game/systems/hook_system';
import { physicsSystem } from '../../src/game/systems/physics_system';
import type { HookState, LevelDefinition, PlayerState } from '../../src/game/types/game';

function canReachFinishWithSimpleRoute(level: LevelDefinition): boolean {
  const player: PlayerState = {
    position: { ...level.start },
    velocity: { x: 170, y: -40 },
    radius: 28,
    integrity: 100,
    grounded: false,
  };
  const hook: HookState = {
    active: false,
    point: null,
    ropeLength: 0,
  };

  for (let frame = 0; frame < 60 * 12; frame += 1) {
    const dt = 1 / 60;

    if (!hook.active) {
      hookSystem.attach(player, hook, level.hookPoints);
    } else if (hook.point && player.position.x > hook.point.x + 20 && player.velocity.x > 80) {
      hookSystem.release(player, hook);
    }

    physicsSystem.applyGravity(player, dt, level.gravityScale ?? 1);
    physicsSystem.integrate(player, dt);
    hookSystem.update(player, hook, dt);

    if (physicsSystem.isInsideRect(player, level.finish)) {
      return true;
    }

    if (physicsSystem.isBelowFallZone(player, level.fallY)) {
      return false;
    }
  }

  return false;
}

function canReachFinishWithBouncyObstacles(level: LevelDefinition, releaseOffset: number): boolean {
  const obstacles = level.obstacles.map((obstacle) => ({ ...obstacle }));
  const player: PlayerState = {
    position: { ...level.start },
    velocity: { x: 170, y: -40 },
    radius: 28,
    integrity: 100,
    grounded: false,
  };
  const hook: HookState = {
    active: false,
    point: null,
    ropeLength: 0,
  };

  for (let frame = 0; frame < 60 * 18; frame += 1) {
    const dt = 1 / 60;

    if (!hook.active) {
      hookSystem.attach(player, hook, level.hookPoints);
    } else if (hook.point && player.position.x > hook.point.x + releaseOffset && player.velocity.x > 80) {
      hookSystem.release(player, hook);
    }

    physicsSystem.applyGravity(player, dt, level.gravityScale ?? 1);
    physicsSystem.integrate(player, dt);
    hookSystem.update(player, hook, dt);
    for (const obstacle of obstacles) {
      if (!obstacle.vx) {
        continue;
      }

      obstacle.x += obstacle.vx * dt;
      if (obstacle.x < 380 || obstacle.x > level.worldWidth - 420) {
        obstacle.vx *= -1;
      }
    }
    physicsSystem.collide(player, obstacles);

    if (physicsSystem.isInsideRect(player, level.finish)) {
      return true;
    }

    if (physicsSystem.isBelowFallZone(player, level.fallY) || player.integrity <= 0) {
      return false;
    }
  }

  return false;
}

describe('Level balance', () => {
  it('makes the first level a forgiving tutorial route', () => {
    const first = LEVELS[0];
    const nearestHookDistance = Math.min(
      ...first.hookPoints.map((point) => Math.hypot(point.x - first.start.x, point.y - first.start.y)),
    );
    const firstHook = first.hookPoints[0];

    expect(first.obstacles).toHaveLength(0);
    expect(first.gravityScale).toBeLessThanOrEqual(0.5);
    expect(first.coinCollectRadius).toBeGreaterThanOrEqual(80);
    expect(first.fallY).toBeGreaterThan(720);
    expect(first.finish.width).toBeGreaterThanOrEqual(220);
    expect(nearestHookDistance).toBeLessThan(firstHook.radius + BALANCE.hookAssistRadius);
    expect(first.coins.length).toBeGreaterThanOrEqual(5);
    expect(first.coins.every((coin) => coin.y >= 410 && coin.y <= 470)).toBe(true);
    expect(first.coins.every((coin) => coin.x < first.finish.x - 45)).toBe(true);
  });

  it('keeps difficulty increasing after the first safe steps', () => {
    const first = LEVELS[0];
    const second = LEVELS[1];
    const sixth = LEVELS[5];
    const seventh = LEVELS[6];

    expect(second.gravityScale).toBeGreaterThan(first.gravityScale ?? 0);
    expect(second.obstacles).toHaveLength(0);
    expect(sixth.obstacles).toHaveLength(0);
    expect(seventh.obstacles.length).toBeGreaterThan(0);
    expect(seventh.gravityScale ?? 1).toBeGreaterThan(sixth.gravityScale ?? 0);
  });

  it('keeps levels three to six approachable before hazards start', () => {
    const earlyRouteLevels = LEVELS.slice(2, 6);

    for (const level of earlyRouteLevels) {
      const nearestHookDistance = Math.min(
        ...level.hookPoints.map((point) => Math.hypot(point.x - level.start.x, point.y - level.start.y)),
      );
      const firstHook = level.hookPoints[0];

      expect(level.obstacles).toHaveLength(0);
      expect(level.gravityScale).toBeLessThanOrEqual(level.id === 6 ? 0.92 : 0.88);
      expect(level.coinCollectRadius).toBeGreaterThanOrEqual(62);
      expect(level.fallY).toBeGreaterThanOrEqual(728);
      expect(level.finish.width).toBeGreaterThanOrEqual(205);
      expect(nearestHookDistance).toBeLessThan(firstHook.radius + BALANCE.hookAssistRadius);
      expect(level.coins.length).toBeGreaterThanOrEqual(4);
      expect(level.coins.every((coin) => coin.y >= 410 && coin.y <= 445)).toBe(true);
      expect(level.coins.every((coin) => coin.x < level.finish.x - 45)).toBe(true);

      for (let index = 1; index < level.hookPoints.length; index += 1) {
        expect(level.hookPoints[index].x - level.hookPoints[index - 1].x).toBeLessThanOrEqual(275);
      }
    }
  });

  it('lets levels three to six finish with a simple hook rhythm', () => {
    for (const level of LEVELS.slice(2, 6)) {
      expect(canReachFinishWithSimpleRoute(level)).toBe(true);
    }
  });

  it('keeps level seven passable while retaining obstacles', () => {
    const level = LEVELS[6];

    expect(level.obstacles.length).toBeGreaterThan(0);
    for (const releaseOffset of [0, 20, 40, 60, 80]) {
      expect(canReachFinishWithBouncyObstacles(level, releaseOffset), `release offset ${releaseOffset}`).toBe(true);
    }
  });
});
