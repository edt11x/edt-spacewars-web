import {
  BULLET_MUZZLE,
  BULLET_RADIUS,
  H,
  SHIP_RADIUS,
  SUN_KILL,
  SUN_X,
  SUN_Y,
  W,
} from './constants';
import { angleDiff, leadPoint, wrapDelta, wrapDist } from './math';
import type { Bullet, Controls, Ship, World } from './types';
import { EMPTY_CONTROLS } from './types';

export type AIView = {
  self: Ship;
  enemy: Ship;
  bullets: Bullet[];
};

function headingToward(fromX: number, fromY: number, toX: number, toY: number): number {
  return Math.atan2(wrapDelta(fromY, toY, H), wrapDelta(fromX, toX, W));
}

function rotateToward(angle: number, desired: number): Pick<Controls, 'rotateLeft' | 'rotateRight'> {
  const err = angleDiff(angle, desired);
  if (err < -0.07) return { rotateLeft: true, rotateRight: false };
  if (err > 0.07) return { rotateLeft: false, rotateRight: true };
  return { rotateLeft: false, rotateRight: false };
}

function incomingThreat(self: Ship, bullets: Bullet[]): { t: number; nx: number; ny: number } | null {
  let best: { t: number; nx: number; ny: number } | null = null;
  for (const b of bullets) {
    if (b.owner === self.id) continue;
    const dx = wrapDelta(b.x, self.x, W);
    const dy = wrapDelta(b.y, self.y, H);
    const sp2 = b.vx * b.vx + b.vy * b.vy;
    if (sp2 < 1) continue;
    const t = (dx * b.vx + dy * b.vy) / sp2;
    if (t < 0 || t > 0.7) continue;
    const cx = wrapDelta(b.x + b.vx * t, self.x, W);
    const cy = wrapDelta(b.y + b.vy * t, self.y, H);
    const miss = Math.hypot(cx, cy);
    if (miss < SHIP_RADIUS + BULLET_RADIUS + 10) {
      if (!best || t < best.t) {
        const sp = Math.sqrt(sp2);
        best = { t, nx: -b.vy / sp, ny: b.vx / sp };
      }
    }
  }
  return best;
}

export function computeAIControls(view: AIView, now = 0): Controls {
  const { self, enemy, bullets } = view;
  if (!self.alive || self.hidden) return { ...EMPTY_CONTROLS };

  const sunDist = Math.hypot(self.x - SUN_X, self.y - SUN_Y);
  if (sunDist < SUN_KILL + 78) {
    const away = headingToward(SUN_X, SUN_Y, self.x, self.y);
    const rot = rotateToward(self.angle, away);
    const err = Math.abs(angleDiff(self.angle, away));
    return {
      ...EMPTY_CONTROLS,
      ...rot,
      thrust: err < 0.9 && self.fuel > 4,
    };
  }

  const threat = incomingThreat(self, bullets);
  if (threat && threat.t < 0.55) {
    const dodge = Math.atan2(threat.ny, threat.nx);
    const alt = dodge + Math.PI;
    const use = Math.abs(angleDiff(self.angle, dodge)) < Math.abs(angleDiff(self.angle, alt)) ? dodge : alt;
    const rot = rotateToward(self.angle, use);
    const desperate = threat.t < 0.22 && self.hyperCharges > 0 && self.fuel < 18;
    return {
      ...EMPTY_CONTROLS,
      ...rot,
      thrust: Math.abs(angleDiff(self.angle, use)) < 0.8,
      hyperspace: desperate,
    };
  }

  if (!enemy.alive || enemy.hidden) {
    const tangent = headingToward(SUN_X, SUN_Y, self.x, self.y) + Math.PI / 2;
    return { ...EMPTY_CONTROLS, ...rotateToward(self.angle, tangent), thrust: self.fuel > 40 && now % 4 < 1.2 };
  }

  const closing = wrapDist(self.x, self.y, enemy.x, enemy.y, W, H);
  const lead = leadPoint(self.x, self.y, enemy.x, enemy.y, enemy.vx, enemy.vy, BULLET_MUZZLE, W, H);
  const aim = headingToward(self.x, self.y, lead.x, lead.y);
  const err = angleDiff(self.angle, aim);
  const rot = rotateToward(self.angle, aim);

  const speed = Math.hypot(self.vx, self.vy);
  const wantClose = closing > 150;
  const tooClose = closing < 70;
  const aligned = Math.abs(err) < 0.16;
  const roughly = Math.abs(err) < 0.55;

  const fire =
    aligned &&
    closing > 55 &&
    closing < 430 &&
    self.ammo >= 1 &&
    self.cooldown <= 0 &&
    now > 1.2;

  const thrust =
    !tooClose &&
    roughly &&
    self.fuel > 10 &&
    (wantClose || speed < 70) &&
    sunDist > 110;

  const hyper =
    (!self.leftDrive || !self.rightDrive) &&
    threat !== null &&
    self.hyperCharges > 0 &&
    closing < 180;

  return {
    rotateLeft: rot.rotateLeft,
    rotateRight: rot.rotateRight,
    thrust,
    fire,
    hyperspace: hyper,
  };
}

export function computeAIFromWorld(world: World, now: number): Controls {
  return computeAIControls(
    {
      self: world.ships[1],
      enemy: world.ships[0],
      bullets: world.bullets,
    },
    now,
  );
}
