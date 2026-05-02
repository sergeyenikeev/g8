import { BALANCE } from '../data/balance';
import type { HookPoint, HookState, PlayerState } from '../types/game';
import { physicsSystem } from './physics_system';

export class HookSystem {
  findNearestPoint(player: PlayerState, points: HookPoint[]): HookPoint | null {
    let best: HookPoint | null = null;
    let bestDistance = Number.POSITIVE_INFINITY;

    for (const point of points) {
      if (point.x < player.position.x - 70) {
        continue;
      }

      const distance = Math.hypot(point.x - player.position.x, point.y - player.position.y);
      const allowed = point.radius + BALANCE.hookAssistRadius;
      if (distance <= allowed && distance < bestDistance) {
        best = point;
        bestDistance = distance;
      }
    }

    return best;
  }

  attach(player: PlayerState, hook: HookState, points: HookPoint[]): boolean {
    if (hook.active) {
      return true;
    }

    const point = this.findNearestPoint(player, points);
    if (!point) {
      return false;
    }

    hook.active = true;
    hook.point = point;
    hook.ropeLength = Math.max(120, Math.hypot(point.x - player.position.x, point.y - player.position.y));

    if (point.type === 'boost') {
      player.velocity.x += BALANCE.boostHookImpulse;
      player.velocity.y -= BALANCE.boostHookImpulse * 0.35;
    }

    return true;
  }

  release(player: PlayerState, hook: HookState): void {
    if (!hook.active || !hook.point) {
      return;
    }

    player.velocity.x += 95;
    player.velocity.y -= 30;
    physicsSystem.limitSpeed(player);
    hook.active = false;
    hook.point = null;
    hook.ropeLength = 0;
  }

  update(player: PlayerState, hook: HookState, dt = 0): void {
    if (hook.active && hook.point) {
      physicsSystem.solvePendulum(player, hook.point, hook.ropeLength);
      physicsSystem.applySwingPump(player, hook.point, dt);
    }
  }
}

export const hookSystem = new HookSystem();
