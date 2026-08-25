import {
  DRAG,
  GRAVITY_MU,
  GRAVITY_SOFTEN,
  H,
  MAX_SPEED,
  SUN_X,
  SUN_Y,
  W,
} from './constants';
import { wrap } from './math';

export function gravityAccel(
  x: number,
  y: number,
  mu = GRAVITY_MU,
  cx = SUN_X,
  cy = SUN_Y,
  soften = GRAVITY_SOFTEN,
): { ax: number; ay: number } {
  const dx = cx - x;
  const dy = cy - y;
  const r2 = dx * dx + dy * dy + soften * soften;
  const r = Math.sqrt(r2);
  const a = mu / r2;
  return { ax: (a * dx) / r, ay: (a * dy) / r };
}

export function integrate(
  x: number,
  y: number,
  vx: number,
  vy: number,
  ax: number,
  ay: number,
  dt: number,
  drag = DRAG,
  maxSpeed = MAX_SPEED,
): { x: number; y: number; vx: number; vy: number } {
  let nvx = vx + ax * dt;
  let nvy = vy + ay * dt;
  const damp = Math.exp(-drag * dt);
  nvx *= damp;
  nvy *= damp;
  const sp = Math.hypot(nvx, nvy);
  if (sp > maxSpeed) {
    const s = maxSpeed / sp;
    nvx *= s;
    nvy *= s;
  }
  return {
    x: wrap(x + nvx * dt, W),
    y: wrap(y + nvy * dt, H),
    vx: nvx,
    vy: nvy,
  };
}

export function transformLocal(
  px: number,
  py: number,
  ox: number,
  oy: number,
  angle: number,
  w = W,
  h = H,
): { x: number; y: number } {
  const dx = wrapDeltaLocal(ox, px, w);
  const dy = wrapDeltaLocal(oy, py, h);
  const c = Math.cos(-angle);
  const s = Math.sin(-angle);
  return {
    x: dx * c - dy * s,
    y: dx * s + dy * c,
  };
}

function wrapDeltaLocal(a: number, b: number, max: number): number {
  let d = b - a;
  const half = max / 2;
  if (d > half) d -= max;
  if (d < -half) d += max;
  return d;
}

export type HitPart = 'nose' | 'left' | 'right' | 'body';

export function classifyHit(localX: number, localY: number): HitPart {
  if (localX > 5) return 'nose';
  if (localX < -4 && Math.abs(localY) < 2.5) return 'body';
  if (localY < 0) return 'left';
  return 'right';
}
