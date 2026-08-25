import { describe, expect, it } from 'vitest';
import { computeAIControls } from '../src/game/ai';
import { createWorld, mulberry32, startMatch } from '../src/game/sim';

describe('computeAIControls', () => {
  it('rotates toward a living enemy instead of idling', () => {
    const w = createWorld(9);
    startMatch(w, mulberry32(9));
    w.ships[1].x = 200;
    w.ships[1].y = 360;
    w.ships[1].angle = 0;
    w.ships[0].x = 200;
    w.ships[0].y = 200;
    w.ships[0].vx = 0;
    w.ships[0].vy = 0;
    const c = computeAIControls(
      { self: w.ships[1], enemy: w.ships[0], bullets: [] },
      2,
    );
    expect(c.rotateLeft || c.rotateRight || c.thrust || c.fire).toBe(true);
  });

  it('thrusts away when the sun is too close', () => {
    const w = createWorld(11);
    startMatch(w, mulberry32(11));
    w.ships[1].x = 480;
    w.ships[1].y = 400;
    w.ships[1].angle = Math.PI / 2;
    const c = computeAIControls(
      { self: w.ships[1], enemy: w.ships[0], bullets: [] },
      2,
    );
    expect(c.thrust || c.rotateLeft || c.rotateRight).toBe(true);
  });
});
