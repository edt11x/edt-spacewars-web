import { describe, expect, it } from 'vitest';
import { angleDiff, clamp, leadPoint, wrap, wrapDelta, wrapDist } from '../src/game/math';

describe('wrap', () => {
  it('folds negatives and overflow onto [0, max)', () => {
    expect(wrap(10, 8)).toBe(2);
    expect(wrap(-1, 8)).toBe(7);
    expect(wrap(0, 8)).toBe(0);
    expect(wrap(8, 8)).toBe(0);
  });
});

describe('wrapDelta', () => {
  it('returns the shortest signed path on a torus', () => {
    expect(wrapDelta(1, 7, 8)).toBe(-2);
    expect(wrapDelta(7, 1, 8)).toBe(2);
    expect(wrapDelta(3, 4, 8)).toBe(1);
  });
});

describe('wrapDist', () => {
  it('measures across the seam', () => {
    expect(wrapDist(1, 0, 9, 0, 10, 10)).toBeCloseTo(2);
    expect(wrapDist(0, 1, 0, 9, 10, 10)).toBeCloseTo(2);
  });
});

describe('angleDiff', () => {
  it('returns signed shortest angle', () => {
    expect(angleDiff(0, Math.PI / 2)).toBeCloseTo(Math.PI / 2);
    expect(angleDiff(0.1, -0.1)).toBeCloseTo(-0.2);
    expect(Math.abs(angleDiff(0, Math.PI * 2))).toBeCloseTo(0);
  });
});

describe('clamp', () => {
  it('clips to the closed interval', () => {
    expect(clamp(5, 0, 3)).toBe(3);
    expect(clamp(-1, 0, 3)).toBe(0);
    expect(clamp(1, 0, 3)).toBe(1);
  });
});

describe('leadPoint', () => {
  it('aims ahead of a crossing target', () => {
    const lead = leadPoint(0, 0, 100, 0, 0, 50, 100, 1000, 1000);
    expect(lead.t).toBeGreaterThan(0);
    expect(lead.y).toBeGreaterThan(0);
    expect(lead.x).toBeGreaterThan(90);
  });
});
