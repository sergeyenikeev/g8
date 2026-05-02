import { describe, expect, it } from 'vitest';
import { hookSystem } from '../../src/game/systems/hook_system';
import type { HookPoint, HookState, PlayerState } from '../../src/game/types/game';
import { physicsSystem } from '../../src/game/systems/physics_system';
import { LEVELS } from '../../src/game/data/levels';

function player(): PlayerState {
  return {
    position: { x: 100, y: 260 },
    velocity: { x: 120, y: 0 },
    radius: 28,
    integrity: 100,
    grounded: false,
  };
}

describe('HookSystem', () => {
  it('attaches to a valid nearby point', () => {
    const state = player();
    const hook: HookState = { active: false, point: null, ropeLength: 0 };
    const points: HookPoint[] = [{ id: 'h1', x: 250, y: 160, radius: 70, type: 'normal' }];

    expect(hookSystem.attach(state, hook, points)).toBe(true);
    expect(hook.active).toBe(true);
    expect(hook.point?.id).toBe('h1');
  });

  it('does not attach outside assist radius', () => {
    const state = player();
    const hook: HookState = { active: false, point: null, ropeLength: 0 };
    const points: HookPoint[] = [{ id: 'h1', x: 900, y: 80, radius: 40, type: 'normal' }];

    expect(hookSystem.attach(state, hook, points)).toBe(false);
    expect(hook.active).toBe(false);
  });

  it('release preserves and adds forward impulse', () => {
    const state = player();
    const hook: HookState = { active: true, point: { id: 'h1', x: 230, y: 140, radius: 70, type: 'normal' }, ropeLength: 160 };

    hookSystem.release(state, hook);

    expect(hook.active).toBe(false);
    expect(state.velocity.x).toBeGreaterThan(120);
  });

  it('adds gentle speed while descending on an angled rope', () => {
    const state = player();
    state.position = { x: 210, y: 260 };
    state.velocity = { x: 80, y: 360 };
    const hook: HookState = { active: true, point: { id: 'h1', x: 120, y: 120, radius: 70, type: 'normal' }, ropeLength: 170 };
    const before = Math.hypot(state.velocity.x, state.velocity.y);

    hookSystem.update(state, hook, 0.25);

    expect(Math.hypot(state.velocity.x, state.velocity.y)).toBeGreaterThan(before);
  });

  it('keeps gaining speed while swinging on the same hook', () => {
    const state = player();
    state.position = { x: 230, y: 300 };
    state.velocity = { x: -120, y: 260 };
    const hook: HookState = { active: true, point: { id: 'h1', x: 120, y: 130, radius: 70, type: 'normal' }, ropeLength: 205 };
    const before = Math.hypot(state.velocity.x, state.velocity.y);

    for (let step = 0; step < 18; step += 1) {
      hookSystem.update(state, hook, 1 / 30);
    }

    expect(hook.active).toBe(true);
    expect(hook.point?.id).toBe('h1');
    expect(Math.hypot(state.velocity.x, state.velocity.y)).toBeGreaterThan(before + 18);
  });

  it('detects falling below level zone through physics', () => {
    const state = player();
    state.position.y = 740;
    expect(physicsSystem.isBelowFallZone(state, 675)).toBe(true);
  });

  it('can attach from every level start, including the first tutorial level', () => {
    for (const level of LEVELS) {
      const state: PlayerState = {
        position: { ...level.start },
        velocity: { x: 0, y: 0 },
        radius: 28,
        integrity: 100,
        grounded: false,
      };
      const hook: HookState = { active: false, point: null, ropeLength: 0 };
      expect(hookSystem.attach(state, hook, level.hookPoints), `level ${level.id}`).toBe(true);
    }
  });
});
