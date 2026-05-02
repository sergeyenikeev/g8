import { BALANCE } from '../data/balance';
import type { ObstacleDefinition, PlayerState, Rect, Vector2 } from '../types/game';

export type PhysicsStepResult = {
  hitObstacle: ObstacleDefinition | null;
  damage: number;
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function length(vector: Vector2): number {
  return Math.hypot(vector.x, vector.y);
}

function getCircleRectContact(player: PlayerState, rect: Rect): { nx: number; ny: number; overlap: number } | null {
  const closestX = clamp(player.position.x, rect.x, rect.x + rect.width);
  const closestY = clamp(player.position.y, rect.y, rect.y + rect.height);
  const dx = player.position.x - closestX;
  const dy = player.position.y - closestY;
  const distance = Math.hypot(dx, dy);

  if (distance > player.radius) {
    return null;
  }

  if (distance > 0.001) {
    return {
      nx: dx / distance,
      ny: dy / distance,
      overlap: player.radius - distance,
    };
  }

  const left = Math.abs(player.position.x - rect.x);
  const right = Math.abs(rect.x + rect.width - player.position.x);
  const top = Math.abs(player.position.y - rect.y);
  const bottom = Math.abs(rect.y + rect.height - player.position.y);
  const min = Math.min(left, right, top, bottom);
  if (min === left) {
    return { nx: -1, ny: 0, overlap: player.radius + left };
  }
  if (min === right) {
    return { nx: 1, ny: 0, overlap: player.radius + right };
  }
  if (min === top) {
    return { nx: 0, ny: -1, overlap: player.radius + top };
  }

  return { nx: 0, ny: 1, overlap: player.radius + bottom };
}

function overlapsCircleRect(player: PlayerState, rect: Rect): boolean {
  return getCircleRectContact(player, rect) !== null;
}

export class PhysicsSystem {
  applyGravity(player: PlayerState, dt: number, gravityScale = 1): void {
    if (player.collisionCooldown && player.collisionCooldown > 0) {
      player.collisionCooldown = Math.max(0, player.collisionCooldown - dt);
    }
    player.velocity.y += BALANCE.gravity * gravityScale * dt;
    player.velocity.x += BALANCE.forwardAssist * dt;
    this.limitSpeed(player);
  }

  integrate(player: PlayerState, dt: number): void {
    player.position.x += player.velocity.x * dt;
    player.position.y += player.velocity.y * dt;
  }

  solvePendulum(player: PlayerState, anchor: Vector2, ropeLength: number): void {
    const dx = player.position.x - anchor.x;
    const dy = player.position.y - anchor.y;
    const distance = Math.max(1, Math.hypot(dx, dy));

    if (distance <= ropeLength) {
      return;
    }

    const nx = dx / distance;
    const ny = dy / distance;
    player.position.x = anchor.x + nx * ropeLength;
    player.position.y = anchor.y + ny * ropeLength;

    const radialVelocity = player.velocity.x * nx + player.velocity.y * ny;
    if (radialVelocity > 0) {
      player.velocity.x -= radialVelocity * nx;
      player.velocity.y -= radialVelocity * ny;
    }
  }

  applySwingPump(player: PlayerState, anchor: Vector2, dt: number): void {
    const dx = player.position.x - anchor.x;
    const dy = player.position.y - anchor.y;
    const distance = Math.max(1, Math.hypot(dx, dy));
    const nx = dx / distance;
    const ny = dy / distance;
    const angleFactor = clamp(Math.abs(nx), 0, 1);

    if (angleFactor < 0.12 || dt <= 0) {
      return;
    }

    const tangent = { x: -ny, y: nx };
    const tangentSpeed = player.velocity.x * tangent.x + player.velocity.y * tangent.y;
    if (Math.abs(tangentSpeed) < 20) {
      return;
    }

    const descendingFactor = clamp((player.velocity.y - 40) / 420, 0, 1);
    const swingFactor = clamp(0.18 + descendingFactor * 0.82, 0, 1);
    const direction = Math.sign(tangentSpeed);
    const boost = BALANCE.swingPumpAcceleration * dt * angleFactor * swingFactor;
    player.velocity.x += tangent.x * direction * boost;
    player.velocity.y += tangent.y * direction * boost;
    this.limitSpeed(player);
  }

  collide(player: PlayerState, obstacles: ObstacleDefinition[]): PhysicsStepResult {
    for (const obstacle of obstacles) {
      const contact = getCircleRectContact(player, obstacle);
      if (!contact) {
        continue;
      }

      const canDamage = !player.collisionCooldown || player.collisionCooldown <= 0;
      const speed = length(player.velocity);
      const rawDamage = speed > BALANCE.lightHitSpeed ? obstacle.damage : Math.max(4, Math.floor(obstacle.damage * 0.45));
      const damage = canDamage ? Math.max(3, Math.floor(rawDamage * BALANCE.obstacleDamageScale)) : 0;
      if (damage > 0) {
        player.integrity = clamp(player.integrity - damage, 0, 100);
        player.collisionCooldown = BALANCE.collisionDamageCooldownSeconds;
      }
      player.position.x += contact.nx * (contact.overlap + 10);
      player.position.y += contact.ny * (contact.overlap + 10);
      const normalVelocity = player.velocity.x * contact.nx + player.velocity.y * contact.ny;
      if (normalVelocity < 0) {
        player.velocity.x -= (1 + BALANCE.collisionBounce) * normalVelocity * contact.nx;
        player.velocity.y -= (1 + BALANCE.collisionBounce) * normalVelocity * contact.ny;
      } else {
        player.velocity.x *= 0.72;
        player.velocity.y *= 0.72;
      }

      const outgoingNormalVelocity = player.velocity.x * contact.nx + player.velocity.y * contact.ny;
      if (outgoingNormalVelocity < BALANCE.obstacleBounceMinSpeed) {
        const extraBounce = BALANCE.obstacleBounceMinSpeed - outgoingNormalVelocity;
        player.velocity.x += contact.nx * extraBounce;
        player.velocity.y += contact.ny * extraBounce;
      }
      if (Math.abs(contact.nx) > Math.abs(contact.ny)) {
        player.velocity.x = clamp(player.velocity.x, BALANCE.obstacleForwardBounce, BALANCE.obstacleBounceMaxForwardSpeed);
        player.velocity.y = Math.min(player.velocity.y, -BALANCE.obstacleBounceLift);
        player.position.y = Math.min(player.position.y, obstacle.y - player.radius - 6);
      } else {
        player.velocity.x = clamp(
          player.velocity.x,
          BALANCE.obstacleForwardBounce * 0.75,
          BALANCE.obstacleBounceMaxForwardSpeed,
        );
        player.velocity.y -= BALANCE.obstacleBounceLift * (1 - Math.max(0, contact.ny));
      }
      this.limitSpeed(player);
      return { hitObstacle: obstacle, damage };
    }

    return { hitObstacle: null, damage: 0 };
  }

  limitSpeed(player: PlayerState): void {
    const speed = length(player.velocity);
    if (speed <= BALANCE.maxSpeed) {
      return;
    }

    const scale = BALANCE.maxSpeed / speed;
    player.velocity.x *= scale;
    player.velocity.y *= scale;
  }

  isBelowFallZone(player: PlayerState, fallY: number): boolean {
    return player.position.y - player.radius > fallY;
  }

  isInsideRect(player: PlayerState, rect: Rect): boolean {
    return overlapsCircleRect(player, rect);
  }
}

export const physicsSystem = new PhysicsSystem();
