import { describe, expect, it } from 'vitest';
import { MATCH_SECONDS, SUN_KILL, SUN_X, SUN_Y } from '../src/game/constants';
import { createWorld, mulberry32, startMatch, stepWorld } from '../src/game/sim';
import { EMPTY_CONTROLS } from '../src/game/types';

describe('createWorld', () => {
  it('starts in menu with a full clock and two ships', () => {
    const w = createWorld(7);
    expect(w.state).toBe('menu');
    expect(w.timeLeft).toBe(MATCH_SECONDS);
    expect(w.ships).toHaveLength(2);
    expect(w.ships[0].shape).toBe('needle');
    expect(w.ships[1].shape).toBe('wedge');
  });
});

describe('startMatch', () => {
  it('resets scores and puts the world in play', () => {
    const w = createWorld(3);
    w.scores.p1 = 4;
    startMatch(w, mulberry32(3));
    expect(w.state).toBe('playing');
    expect(w.scores.p1).toBe(0);
    expect(w.ships[0].alive).toBe(true);
  });
});

describe('stepWorld', () => {
  it('fires a bullet when the player holds fire', () => {
    const w = createWorld(1);
    const rng = mulberry32(1);
    startMatch(w, rng);
    const fire = { ...EMPTY_CONTROLS, fire: true };
    stepWorld(w, fire, EMPTY_CONTROLS, 1 / 60, rng);
    expect(w.bullets.length).toBe(1);
    expect(w.bullets[0].owner).toBe('p1');
    expect(w.ships[0].ammo).toBeLessThan(8);
  });

  it('does not dump every hyperspace charge in one frame', () => {
    const w = createWorld(2);
    const rng = mulberry32(2);
    startMatch(w, rng);
    const hyper = { ...EMPTY_CONTROLS, hyperspace: true };
    stepWorld(w, hyper, EMPTY_CONTROLS, 1 / 60, rng);
    stepWorld(w, hyper, EMPTY_CONTROLS, 1 / 60, rng);
    expect(w.ships[0].hyperCharges).toBe(2);
  });

  it('destroys a ship that sits in the sun', () => {
    const w = createWorld(4);
    const rng = mulberry32(4);
    startMatch(w, rng);
    w.ships[0].x = SUN_X;
    w.ships[0].y = SUN_Y + SUN_KILL * 0.2;
    w.ships[0].vx = 0;
    w.ships[0].vy = 0;
    w.ships[0].invuln = 0;
    stepWorld(w, EMPTY_CONTROLS, EMPTY_CONTROLS, 1 / 30, rng);
    expect(w.ships[0].alive).toBe(false);
    expect(w.scores.p2).toBe(1);
  });

  it('ends the match when time runs out', () => {
    const w = createWorld(5);
    const rng = mulberry32(5);
    startMatch(w, rng);
    w.timeLeft = 0.01;
    w.scores.p1 = 2;
    w.scores.p2 = 1;
    stepWorld(w, EMPTY_CONTROLS, EMPTY_CONTROLS, 1 / 30, rng);
    expect(w.state).toBe('matchover');
    expect(w.roundMessage).toBe('YOU WIN');
  });
});
