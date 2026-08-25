import { describe, expect, it } from 'vitest';
import { SUN_X, SUN_Y } from '../src/game/constants';
import { classifyHit, gravityAccel, integrate } from '../src/game/physics';

describe('gravityAccel', () => {
  it('pulls toward the sun', () => {
    const g = gravityAccel(SUN_X + 100, SUN_Y);
    expect(g.ax).toBeLessThan(0);
    expect(Math.abs(g.ay)).toBeLessThan(1e-6);
  });

  it('is finite at the origin of the well', () => {
    const g = gravityAccel(SUN_X, SUN_Y);
    expect(Number.isFinite(g.ax)).toBe(true);
    expect(Number.isFinite(g.ay)).toBe(true);
  });
});

describe('integrate', () => {
  it('wraps position on the playfield', () => {
    const n = integrate(955, 10, 80, 0, 0, 0, 0.2, 0, 400);
    expect(n.x).toBeGreaterThanOrEqual(0);
    expect(n.x).toBeLessThan(960);
  });
});

describe('classifyHit', () => {
  it('maps local coordinates onto ship parts', () => {
    expect(classifyHit(10, 0)).toBe('nose');
    expect(classifyHit(-6, -4)).toBe('left');
    expect(classifyHit(-6, 4)).toBe('right');
  });
});
