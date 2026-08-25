import { VERSION } from './constants';
import { computeAIFromWorld } from './ai';
import { Sfx } from './audio';
import { controlsFromSnapshot, Input } from './input';
import { H, makeStars, renderWorld, W } from './render';
import { createWorld, mulberry32, pauseToggle, startMatch, stepWorld } from './sim';
import type { Controls, World } from './types';
import { EMPTY_CONTROLS } from './types';

export type HudHooks = {
  onHud: (info: {
    p1: number;
    p2: number;
    fuel: number;
    ammo: number;
    hyper: number;
    time: number;
    version: string;
  }) => void;
  onState: (state: World['state'], message: string) => void;
};

export class Game {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  world: World;
  input: Input;
  sfx: Sfx;
  hooks: HudHooks;
  stars = makeStars(110);
  private rng = mulberry32((Date.now() ^ 0x9e3779b9) >>> 0);
  private lastTs = 0;
  private raf = 0;
  private t = 0;
  private aiHold: Controls = { ...EMPTY_CONTROLS };
  private aiClock = 0;
  private thrustBuzz = 0;
  running = false;

  constructor(canvas: HTMLCanvasElement, input: Input, hooks: HudHooks) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D is required');
    this.ctx = ctx;
    this.input = input;
    this.hooks = hooks;
    this.sfx = new Sfx();
    this.world = createWorld();
    canvas.width = W;
    canvas.height = H;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.input.bind();
    this.lastTs = performance.now();
    this.emitHud();
    this.hooks.onState(this.world.state, this.world.roundMessage);
    this.raf = requestAnimationFrame((ts) => this.loop(ts));
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.input.unbind();
  }

  begin(): void {
    this.sfx.unlock();
    startMatch(this.world, this.rng);
    this.aiHold = { ...EMPTY_CONTROLS };
    this.aiClock = 0;
    this.t = 0;
    this.emitHud();
    this.hooks.onState(this.world.state, '');
  }

  private loop(ts: number): void {
    const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
    this.lastTs = ts;
    this.t += dt;

    const snap = this.input.consume();
    let startedThisFrame = false;
    if (this.world.state === 'menu' || this.world.state === 'matchover') {
      if (snap.start) {
        this.begin();
        startedThisFrame = true;
      }
    } else if (snap.pause) {
      pauseToggle(this.world);
      this.hooks.onState(this.world.state, this.world.state === 'paused' ? 'Press P or tap RESUME' : '');
    }

    const inPlay = this.world.state === 'playing' && !startedThisFrame;
    if (inPlay) {
      this.aiClock += dt;
      if (this.aiClock >= 0.12) {
        this.aiClock = 0;
        this.aiHold = computeAIFromWorld(this.world, this.t);
      }
      const p1 = controlsFromSnapshot(snap);
      const beforeBullets = this.world.bullets.length;
      const p1Alive = this.world.ships[0].alive;
      const p2Alive = this.world.ships[1].alive;
      const p1Hidden = this.world.ships[0].hidden;
      stepWorld(this.world, p1, this.aiHold, dt, this.rng);

      if (this.world.bullets.length > beforeBullets) this.sfx.fire();
      if (this.world.ships[0].thrusting) {
        this.thrustBuzz -= dt;
        if (this.thrustBuzz <= 0) {
          this.sfx.thrust();
          this.thrustBuzz = 0.08;
        }
      }
      if (p1Alive && !this.world.ships[0].alive) this.sfx.explode();
      else if (p2Alive && !this.world.ships[1].alive) this.sfx.explode();
      if (!p1Hidden && this.world.ships[0].hidden) this.sfx.hyper();

      if (this.world.state === 'matchover') {
        this.hooks.onState('matchover', this.world.roundMessage);
      }
      this.emitHud();
    } else {
      stepWorld(this.world, EMPTY_CONTROLS, EMPTY_CONTROLS, dt, this.rng);
    }

    renderWorld(this.ctx, this.world, this.stars, this.t);
    this.raf = requestAnimationFrame((n) => this.loop(n));
  }

  private emitHud(): void {
    const p1 = this.world.ships[0];
    this.hooks.onHud({
      p1: this.world.scores.p1,
      p2: this.world.scores.p2,
      fuel: p1.fuel,
      ammo: p1.ammo,
      hyper: p1.hyperCharges,
      time: this.world.timeLeft,
      version: VERSION,
    });
  }
}
