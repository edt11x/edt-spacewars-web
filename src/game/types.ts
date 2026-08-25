export type ShipId = 'p1' | 'p2';

export type Controls = {
  rotateLeft: boolean;
  rotateRight: boolean;
  thrust: boolean;
  fire: boolean;
  hyperspace: boolean;
};

export const EMPTY_CONTROLS: Controls = {
  rotateLeft: false,
  rotateRight: false,
  thrust: false,
  fire: false,
  hyperspace: false,
};

export type Ship = {
  id: ShipId;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  fuel: number;
  ammo: number;
  cooldown: number;
  alive: boolean;
  hidden: boolean;
  hiddenT: number;
  leftDrive: boolean;
  rightDrive: boolean;
  hyperCharges: number;
  hyperCool: number;
  invuln: number;
  respawnT: number;
  thrusting: boolean;
  shape: 'needle' | 'wedge';
};

export type Bullet = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  owner: ShipId;
  muzzle: number;
};

export type Debris = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  rotv: number;
  life: number;
  maxLife: number;
  len: number;
  color: string;
};

export type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
};

export type GameState = 'menu' | 'playing' | 'paused' | 'roundend' | 'matchover';

export type World = {
  ships: [Ship, Ship];
  bullets: Bullet[];
  debris: Debris[];
  sparks: Spark[];
  scores: { p1: number; p2: number };
  timeLeft: number;
  state: GameState;
  roundMessage: string;
  roundT: number;
  seed: number;
};
