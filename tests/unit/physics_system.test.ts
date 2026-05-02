import { describe, expect, it } from 'vitest';
import { physicsSystem } from '../../src/game/systems/physics_system';
import type { ObstacleDefinition, PlayerState } from '../../src/game/types/game';

function player(): PlayerState {
  return {
    position: { x: 100, y: 100 },
    velocity: { x: 1200, y: 0 },
    radius: 24,
    integrity: 100,
    grounded: false,
  };
}

describe('PhysicsSystem', () => {
  it('applies gravity', () => {
    const state = player();
    state.velocity.y = 0;
    physicsSystem.applyGravity(state, 0.1);
    expect(state.velocity.y).toBeGreaterThan(100);
  });

  it('solves pendulum by constraining rope length', () => {
    const state = player();
    state.position = { x: 300, y: 100 };
    physicsSystem.solvePendulum(state, { x: 100, y: 100 }, 100);
    expect(Math.hypot(state.position.x - 100, state.position.y - 100)).toBeCloseTo(100, 1);
  });

  it('collides with obstacles and damages package', () => {
    const state = player();
    const obstacle: ObstacleDefinition = {
      id: 'o1',
      type: 'sign',
      x: 80,
      y: 80,
      width: 80,
      height: 80,
      damage: 20,
    };
    const result = physicsSystem.collide(state, [obstacle]);
    expect(result.hitObstacle?.id).toBe('o1');
    expect(state.integrity).toBeLessThan(100);
  });

  it('bounces the player up and forward from obstacles with a clear impulse', () => {
    const state = player();
    state.position = { x: 74, y: 120 };
    state.velocity = { x: 520, y: 90 };
    const obstacle: ObstacleDefinition = {
      id: 'o1',
      type: 'pipe',
      x: 90,
      y: 90,
      width: 80,
      height: 80,
      damage: 10,
    };

    physicsSystem.collide(state, [obstacle]);

    expect(state.velocity.x).toBeGreaterThan(300);
    expect(state.velocity.y).toBeLessThan(-200);
  });

  it('prevents repeated obstacle damage during the bounce cooldown', () => {
    const state = player();
    state.position = { x: 74, y: 120 };
    state.velocity = { x: 520, y: 90 };
    const obstacle: ObstacleDefinition = {
      id: 'o1',
      type: 'pipe',
      x: 90,
      y: 90,
      width: 80,
      height: 80,
      damage: 10,
    };

    const first = physicsSystem.collide(state, [obstacle]);
    const integrityAfterFirstHit = state.integrity;
    state.position = { x: 74, y: 120 };
    const second = physicsSystem.collide(state, [obstacle]);

    expect(first.damage).toBeGreaterThan(0);
    expect(second.damage).toBe(0);
    expect(state.integrity).toBe(integrityAfterFirstHit);
  });

  it('pushes the player out of an obstacle after collision', () => {
    const state = player();
    state.position = { x: 120, y: 120 };
    state.velocity = { x: 120, y: 40 };
    const obstacle: ObstacleDefinition = {
      id: 'o1',
      type: 'antenna',
      x: 95,
      y: 95,
      width: 70,
      height: 70,
      damage: 10,
    };

    physicsSystem.collide(state, [obstacle]);

    expect(physicsSystem.collide(state, [obstacle]).hitObstacle).toBeNull();
  });

  it('limits speed', () => {
    const state = player();
    state.velocity = { x: 10_000, y: 0 };
    physicsSystem.limitSpeed(state);
    expect(state.velocity.x).toBeLessThan(1500);
  });
});
