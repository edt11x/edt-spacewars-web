export const TAU = Math.PI * 2;

export function wrap(v: number, max: number): number {
  return ((v % max) + max) % max;
}

/** Shortest signed delta from a to b on a wrap axis of length `max`. */
export function wrapDelta(a: number, b: number, max: number): number {
  let d = b - a;
  const half = max / 2;
  if (d > half) d -= max;
  if (d < -half) d += max;
  return d;
}

export function wrapDist(ax: number, ay: number, bx: number, by: number, w: number, h: number): number {
  const dx = wrapDelta(ax, bx, w);
  const dy = wrapDelta(ay, by, h);
  return Math.hypot(dx, dy);
}

export function angleDiff(from: number, to: number): number {
  let d = to - from;
  while (d > Math.PI) d -= TAU;
  while (d < -Math.PI) d += TAU;
  return d;
}

export function normAngle(a: number): number {
  let x = a % TAU;
  if (x < 0) x += TAU;
  return x;
}

export function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function leadPoint(
  shooterX: number,
  shooterY: number,
  targetX: number,
  targetY: number,
  targetVx: number,
  targetVy: number,
  projectileSpeed: number,
  w: number,
  h: number,
): { x: number; y: number; t: number } {
  const dx = wrapDelta(shooterX, targetX, w);
  const dy = wrapDelta(shooterY, targetY, h);
  const dist = Math.hypot(dx, dy);
  const speed = Math.max(1, projectileSpeed);
  let t = dist / speed;
  t = clamp(t, 0, 2.4);
  const lx = wrap(targetX + targetVx * t, w);
  const ly = wrap(targetY + targetVy * t, h);
  const dx2 = wrapDelta(shooterX, lx, w);
  const dy2 = wrapDelta(shooterY, ly, h);
  t = clamp(Math.hypot(dx2, dy2) / speed, 0, 2.4);
  return {
    x: wrap(targetX + targetVx * t, w),
    y: wrap(targetY + targetVy * t, h),
    t,
  };
}
