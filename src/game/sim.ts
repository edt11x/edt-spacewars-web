import {
  AMMO_MAX,
  AMMO_REGEN,
  BULLET_LIFE,
  BULLET_MUZZLE,
  BULLET_RADIUS,
  COLORS,
  FIRE_COOLDOWN,
  FUEL_BURN,
  FUEL_MAX,
  FUEL_REGEN,
  H,
  HYPER_CHARGES,
  HYPER_FAIL,
  HYPER_HIDE,
  INVULN_SPAWN,
  MATCH_SECONDS,
  MUZZLE_SAFE,
  RESPAWN_DELAY,
  ROTATE_SPEED,
  SHIP_RADIUS,
  SUN_KILL,
  SUN_X,
  SUN_Y,
  THRUST_ACCEL,
  W,
} from './constants';
import { clamp, wrap, wrapDist } from './math';
import { classifyHit, gravityAccel, integrate, transformLocal } from './physics';
import type { Bullet, Controls, Ship, ShipId, World } from './types';
import { EMPTY_CONTROLS } from './types';

export type Rng = () => number;

export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeShip(id: ShipId, x: number, y: number, angle: number, vy = 0): Ship {
  return {
    id,
    x,
    y,
    vx: 0,
    vy,
    angle,
    fuel: FUEL_MAX,
    ammo: AMMO_MAX,
    cooldown: 0,
    alive: true,
    hidden: false,
    hiddenT: 0,
    leftDrive: true,
    rightDrive: true,
    hyperCharges: HYPER_CHARGES,
    hyperCool: 0,
    invuln: INVULN_SPAWN,
    respawnT: 0,
    thrusting: false,
    shape: id === 'p1' ? 'needle' : 'wedge',
  };
}

export function createWorld(seed = 1): World {
  return {
    ships: [
      makeShip('p1', W * 0.2, H * 0.5, 0, -78),
      makeShip('p2', W * 0.8, H * 0.5, Math.PI, 78),
    ],
    bullets: [],
    debris: [],
    sparks: [],
    scores: { p1: 0, p2: 0 },
    timeLeft: MATCH_SECONDS,
    state: 'menu',
    roundMessage: '',
    roundT: 0,
    seed,
  };
}

export function startMatch(world: World, rng: Rng): void {
  world.scores.p1 = 0;
  world.scores.p2 = 0;
  world.timeLeft = MATCH_SECONDS;
  world.state = 'playing';
  world.roundMessage = '';
  world.roundT = 0;
  world.bullets = [];
  world.debris = [];
  world.sparks = [];
  respawnBoth(world, rng);
}

function respawnBoth(world: World, rng: Rng): void {
  const jitter = () => (rng() - 0.5) * 36;
  Object.assign(world.ships[0], makeShip('p1', W * 0.2, H * 0.5 + jitter(), 0, -78));
  Object.assign(world.ships[1], makeShip('p2', W * 0.8, H * 0.5 + jitter(), Math.PI, 78));
}

export function otherId(id: ShipId): ShipId {
  return id === 'p1' ? 'p2' : 'p1';
}

export function shipById(world: World, id: ShipId): Ship {
  return world.ships[id === 'p1' ? 0 : 1];
}

function rotateRate(ship: Ship, dir: 'left' | 'right'): number {
  if (dir === 'left' && !ship.leftDrive) return ROTATE_SPEED * 0.15;
  if (dir === 'right' && !ship.rightDrive) return ROTATE_SPEED * 0.15;
  return ROTATE_SPEED;
}

function thrustMul(ship: Ship): number {
  const drives = Number(ship.leftDrive) + Number(ship.rightDrive);
  if (drives === 2) return 1;
  if (drives === 1) return 0.45;
  return 0.12;
}

function spawnSparks(world: World, x: number, y: number, color: string, n: number, rng: Rng, speed = 90): void {
  for (let i = 0; i < n; i++) {
    const a = rng() * Math.PI * 2;
    const s = speed * (0.3 + rng());
    world.sparks.push({
      x,
      y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      life: 0.25 + rng() * 0.45,
      maxLife: 0.7,
      color,
    });
  }
}

function spawnDebris(world: World, ship: Ship, rng: Rng, count: number): void {
  const color = ship.id === 'p1' ? COLORS.p1 : COLORS.p2;
  for (let i = 0; i < count; i++) {
    const a = rng() * Math.PI * 2;
    const s = 40 + rng() * 140;
    world.debris.push({
      x: ship.x,
      y: ship.y,
      vx: ship.vx * 0.4 + Math.cos(a) * s,
      vy: ship.vy * 0.4 + Math.sin(a) * s,
      rot: rng() * Math.PI * 2,
      rotv: (rng() - 0.5) * 8,
      life: 0.8 + rng() * 1.4,
      maxLife: 2.2,
      len: 4 + rng() * 10,
      color,
    });
  }
}

export function explodeShip(world: World, ship: Ship, rng: Rng, award: boolean): void {
  if (!ship.alive) return;
  ship.alive = false;
  ship.hidden = false;
  ship.thrusting = false;
  ship.respawnT = RESPAWN_DELAY;
  spawnDebris(world, ship, rng, 14);
  spawnSparks(world, ship.x, ship.y, ship.id === 'p1' ? COLORS.p1 : COLORS.p2, 22, rng, 180);
  if (award) {
    const oid = otherId(ship.id);
    world.scores[oid] += 1;
  }
}

function fire(world: World, ship: Ship): void {
  if (ship.cooldown > 0 || ship.ammo < 1 || !ship.alive || ship.hidden) return;
  const c = Math.cos(ship.angle);
  const s = Math.sin(ship.angle);
  ship.ammo -= 1;
  ship.cooldown = FIRE_COOLDOWN;
  world.bullets.push({
    x: wrap(ship.x + c * 18, W),
    y: wrap(ship.y + s * 18, H),
    vx: ship.vx + c * BULLET_MUZZLE,
    vy: ship.vy + s * BULLET_MUZZLE,
    life: BULLET_LIFE,
    owner: ship.id,
    muzzle: MUZZLE_SAFE,
  });
}

function hyperspace(world: World, ship: Ship, rng: Rng): void {
  if (!ship.alive || ship.hidden || ship.hyperCharges <= 0) return;
  ship.hyperCharges -= 1;
  ship.hidden = true;
  ship.hiddenT = HYPER_HIDE;
  spawnSparks(world, ship.x, ship.y, '#ffffff', 10, rng, 70);
}

function finishHyper(world: World, ship: Ship, rng: Rng): void {
  ship.hidden = false;
  ship.x = 40 + rng() * (W - 80);
  ship.y = 40 + rng() * (H - 80);
  ship.vx *= 0.25;
  ship.vy *= 0.25;
  const dSun = Math.hypot(ship.x - SUN_X, ship.y - SUN_Y);
  if (dSun < SUN_KILL + 40) {
    ship.x = wrap(ship.x + 120, W);
  }
  if (rng() < HYPER_FAIL) {
    explodeShip(world, ship, rng, true);
    return;
  }
  ship.invuln = 0.7;
  spawnSparks(world, ship.x, ship.y, '#ffffff', 12, rng, 80);
}

function applyControls(world: World, ship: Ship, c: Controls, dt: number, rng: Rng): void {
  ship.thrusting = false;
  if (!ship.alive || ship.hidden) return;

  if (c.rotateLeft) ship.angle -= rotateRate(ship, 'left') * dt;
  if (c.rotateRight) ship.angle += rotateRate(ship, 'right') * dt;

  if (c.thrust && ship.fuel > 0) {
    const mul = thrustMul(ship);
    const acc = THRUST_ACCEL * mul;
    ship.vx += Math.cos(ship.angle) * acc * dt;
    ship.vy += Math.sin(ship.angle) * acc * dt;
    ship.fuel = Math.max(0, ship.fuel - FUEL_BURN * dt);
    ship.thrusting = mul > 0.2;
  } else {
    ship.fuel = clamp(ship.fuel + FUEL_REGEN * dt, 0, FUEL_MAX);
  }

  ship.ammo = clamp(ship.ammo + AMMO_REGEN * dt, 0, AMMO_MAX);
  if (ship.hyperCool > 0) ship.hyperCool -= dt;

  if (c.fire) fire(world, ship);
  if (c.hyperspace && ship.hyperCool <= 0) {
    const before = ship.hyperCharges;
    hyperspace(world, ship, rng);
    if (ship.hyperCharges < before) ship.hyperCool = 1.4;
  }
}

function damageShip(world: World, ship: Ship, part: ReturnType<typeof classifyHit>, rng: Rng): void {
  if (ship.invuln > 0 || !ship.alive || ship.hidden) return;
  spawnSparks(world, ship.x, ship.y, COLORS.debris, 8, rng, 110);

  if (part === 'nose' || part === 'body') {
    explodeShip(world, ship, rng, true);
    return;
  }
  if (part === 'left') {
    if (!ship.leftDrive) {
      explodeShip(world, ship, rng, true);
      return;
    }
    ship.leftDrive = false;
    spawnDebris(world, ship, rng, 5);
    return;
  }
  if (!ship.rightDrive) {
    explodeShip(world, ship, rng, true);
    return;
  }
  ship.rightDrive = false;
  spawnDebris(world, ship, rng, 5);
}

function collideBullets(world: World, rng: Rng): void {
  const keep: Bullet[] = [];
  for (const b of world.bullets) {
    let hit = false;
    if (Math.hypot(b.x - SUN_X, b.y - SUN_Y) < SUN_KILL * 0.85) {
      hit = true;
    }
    if (!hit) {
      for (const ship of world.ships) {
        if (!ship.alive || ship.hidden) continue;
        if (b.owner === ship.id && b.muzzle > 0) continue;
        const d = wrapDist(b.x, b.y, ship.x, ship.y, W, H);
        if (d < SHIP_RADIUS + BULLET_RADIUS) {
          const loc = transformLocal(b.x, b.y, ship.x, ship.y, ship.angle);
          damageShip(world, ship, classifyHit(loc.x, loc.y), rng);
          hit = true;
          break;
        }
      }
    }
    if (!hit) keep.push(b);
  }
  world.bullets = keep;
}

function collideShipsAndSun(world: World, rng: Rng): void {
  for (const ship of world.ships) {
    if (!ship.alive || ship.hidden) continue;
    const dSun = Math.hypot(ship.x - SUN_X, ship.y - SUN_Y);
    if (dSun < SUN_KILL) {
      explodeShip(world, ship, rng, true);
    }
  }
  const a = world.ships[0];
  const b = world.ships[1];
  if (a.alive && b.alive && !a.hidden && !b.hidden && a.invuln <= 0 && b.invuln <= 0) {
    const d = wrapDist(a.x, a.y, b.x, b.y, W, H);
    if (d < SHIP_RADIUS * 1.6) {
      explodeShip(world, a, rng, false);
      explodeShip(world, b, rng, false);
    }
  }
}

function stepBody(x: number, y: number, vx: number, vy: number, dt: number, gravityScale = 1) {
  const g = gravityAccel(x, y);
  return integrate(x, y, vx, vy, g.ax * gravityScale, g.ay * gravityScale, dt);
}

export function stepWorld(
  world: World,
  p1: Controls,
  p2: Controls,
  dt: number,
  rng: Rng,
): { events: string[] } {
  const events: string[] = [];
  const clamped = Math.min(dt, 1 / 20);

  if (world.state !== 'playing') {
    fadeFx(world, clamped);
    return { events };
  }

  world.timeLeft -= clamped;
  if (world.timeLeft <= 0) {
    world.timeLeft = 0;
    world.state = 'matchover';
    if (world.scores.p1 === world.scores.p2) {
      world.roundMessage = 'DRAW — sudden death next coin';
    } else if (world.scores.p1 > world.scores.p2) {
      world.roundMessage = 'YOU WIN';
    } else {
      world.roundMessage = 'CPU WINS';
    }
    events.push('matchover');
    return { events };
  }

  for (const ship of world.ships) {
    const c = ship.id === 'p1' ? p1 : p2;
    if (ship.cooldown > 0) ship.cooldown -= clamped;
    if (ship.invuln > 0) ship.invuln -= clamped;

    if (!ship.alive) {
      ship.respawnT -= clamped;
      if (ship.respawnT <= 0) {
        const side = ship.id === 'p1' ? 0.2 : 0.8;
        const angle = ship.id === 'p1' ? 0 : Math.PI;
        const orbit = ship.id === 'p1' ? -78 : 78;
        Object.assign(ship, makeShip(ship.id, W * side, H * (0.38 + rng() * 0.24), angle, orbit));
        events.push(`respawn:${ship.id}`);
      }
      continue;
    }

    if (ship.hidden) {
      ship.hiddenT -= clamped;
      if (ship.hiddenT <= 0) finishHyper(world, ship, rng);
      continue;
    }

    applyControls(world, ship, c, clamped, rng);
    const next = stepBody(ship.x, ship.y, ship.vx, ship.vy, clamped);
    ship.x = next.x;
    ship.y = next.y;
    ship.vx = next.vx;
    ship.vy = next.vy;

    if (ship.thrusting) {
      const back = ship.angle + Math.PI;
      spawnSparks(
        world,
        wrap(ship.x + Math.cos(back) * 12, W),
        wrap(ship.y + Math.sin(back) * 12, H),
        ship.id === 'p1' ? COLORS.p1 : COLORS.p2,
        1,
        rng,
        50,
      );
    }
  }

  const nextBullets: Bullet[] = [];
  for (const b of world.bullets) {
    b.life -= clamped;
    b.muzzle -= clamped;
    if (b.life <= 0) continue;
    const n = stepBody(b.x, b.y, b.vx, b.vy, clamped, 0.35);
    b.x = n.x;
    b.y = n.y;
    b.vx = n.vx;
    b.vy = n.vy;
    nextBullets.push(b);
  }
  world.bullets = nextBullets;

  collideBullets(world, rng);
  collideShipsAndSun(world, rng);
  fadeFx(world, clamped);
  return { events };
}

function fadeFx(world: World, dt: number): void {
  const g = 0.45;
  world.debris = world.debris.filter((d) => {
    d.life -= dt;
    const n = integrate(d.x, d.y, d.vx, d.vy, 0, 0, dt, g, 400);
    d.x = n.x;
    d.y = n.y;
    d.vx = n.vx;
    d.vy = n.vy;
    d.rot += d.rotv * dt;
    return d.life > 0;
  });
  world.sparks = world.sparks.filter((s) => {
    s.life -= dt;
    s.x = wrap(s.x + s.vx * dt, W);
    s.y = wrap(s.y + s.vy * dt, H);
    s.vx *= Math.exp(-1.8 * dt);
    s.vy *= Math.exp(-1.8 * dt);
    return s.life > 0;
  });
}

export function pauseToggle(world: World): void {
  if (world.state === 'playing') world.state = 'paused';
  else if (world.state === 'paused') world.state = 'playing';
}

export { EMPTY_CONTROLS };
