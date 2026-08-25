export const VERSION = '0.1.0';

export const W = 960;
export const H = 720;

export const SUN_X = W / 2;
export const SUN_Y = H / 2;
export const SUN_RADIUS = 22;
export const SUN_KILL = 26;
export const GRAVITY_MU = 2.15e6;
export const GRAVITY_SOFTEN = 48;

export const ROTATE_SPEED = 3.15;
export const THRUST_ACCEL = 165;
export const MAX_SPEED = 320;
export const DRAG = 0.06;

export const FUEL_MAX = 100;
export const FUEL_BURN = 16;
export const FUEL_REGEN = 3.4;

export const AMMO_MAX = 8;
export const AMMO_REGEN = 0.28;
export const FIRE_COOLDOWN = 0.32;
export const BULLET_MUZZLE = 290;
export const BULLET_LIFE = 2.15;
export const BULLET_RADIUS = 2.4;
export const MUZZLE_SAFE = 0.22;

export const SHIP_RADIUS = 17;
export const HYPER_CHARGES = 3;
export const HYPER_HIDE = 0.55;
export const HYPER_FAIL = 0.08;
export const INVULN_SPAWN = 1.6;

export const MATCH_SECONDS = 90;
export const RESPAWN_DELAY = 2.4;

export const COLORS = {
  bg: '#020308',
  star: '#c8d4ff',
  sunCore: '#fff4c2',
  sunGlow: '#ffb347',
  p1: '#5ce1ff',
  p2: '#ffb14a',
  bulletP1: '#e8ffff',
  bulletP2: '#ffe8c0',
  debris: '#d0d8e8',
  hud: '#7cff9a',
} as const;

export const NEEDLE: [number, number][] = [
  [22, 0],
  [-15, -7],
  [-8, 0],
  [-15, 7],
];

export const WEDGE: [number, number][] = [
  [18, 0],
  [-13, -13],
  [-4, 0],
  [-13, 13],
];
