import type { Controls } from './types';
import { EMPTY_CONTROLS } from './types';

export type InputSnapshot = Controls & {
  start: boolean;
  pause: boolean;
};

type Pointer = { id: number; x: number; y: number };

export class Input {
  private keys = new Set<string>();
  private pad: { rotateLeft: boolean; rotateRight: boolean; thrust: boolean } = {
    rotateLeft: false,
    rotateRight: false,
    thrust: false,
  };
  private fireHeld = false;
  private hyperEdge = false;
  private startEdge = false;
  private pauseEdge = false;
  private movePointer: Pointer | null = null;
  private firePointers = new Set<number>();
  private hyperPointers = new Set<number>();

  padEl: HTMLElement | null = null;
  knobEl: HTMLElement | null = null;
  fireEl: HTMLElement | null = null;
  hyperEl: HTMLElement | null = null;

  bind(root: Document | HTMLElement = document): void {
    window.addEventListener('keydown', this.onKeyDown, { passive: false });
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);

    const pad = this.padEl;
    const fire = this.fireEl;
    const hyper = this.hyperEl;
    if (pad) {
      pad.addEventListener('pointerdown', this.onPadDown);
      pad.addEventListener('pointermove', this.onPadMove);
      pad.addEventListener('pointerup', this.onPadUp);
      pad.addEventListener('pointercancel', this.onPadUp);
    }
    if (fire) {
      fire.addEventListener('pointerdown', this.onFireDown);
      fire.addEventListener('pointerup', this.onFireUp);
      fire.addEventListener('pointercancel', this.onFireUp);
    }
    if (hyper) {
      hyper.addEventListener('pointerdown', this.onHyperDown);
      hyper.addEventListener('pointerup', this.onHyperUp);
      hyper.addEventListener('pointercancel', this.onHyperUp);
    }
    void root;
  }

  unbind(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
  }

  consume(): InputSnapshot {
    const snap: InputSnapshot = {
      ...this.held(),
      start: this.startEdge,
      pause: this.pauseEdge,
    };
    snap.hyperspace = this.hyperEdge;
    this.startEdge = false;
    this.pauseEdge = false;
    this.hyperEdge = false;
    return snap;
  }

  held(): Controls {
    const k = this.keys;
    return {
      rotateLeft:
        this.pad.rotateLeft || k.has('ArrowLeft') || k.has('a') || k.has('A') || k.has('j') || k.has('J'),
      rotateRight:
        this.pad.rotateRight || k.has('ArrowRight') || k.has('d') || k.has('D') || k.has('l') || k.has('L'),
      thrust:
        this.pad.thrust ||
        k.has('ArrowUp') ||
        k.has('w') ||
        k.has('W') ||
        k.has('i') ||
        k.has('I'),
      fire: this.fireHeld || k.has(' ') || k.has('Spacebar') || k.has('k') || k.has('K'),
      hyperspace:
        k.has('ArrowDown') || k.has('s') || k.has('S') || k.has('h') || k.has('H') || k.has('Shift'),
    };
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    const key = e.key;
    if (
      [
        'ArrowLeft',
        'ArrowRight',
        'ArrowUp',
        'ArrowDown',
        ' ',
        'Spacebar',
        'Enter',
        'p',
        'P',
        'h',
        'H',
      ].includes(key)
    ) {
      e.preventDefault();
    }
    if (e.repeat) {
      this.keys.add(key);
      return;
    }
    this.keys.add(key);
    if (key === 'Enter' || key === ' ') this.startEdge = true;
    if (key === 'p' || key === 'P' || key === 'Escape') this.pauseEdge = true;
    if (key === 'ArrowDown' || key === 'h' || key === 'H' || key === 's' || key === 'S') {
      this.hyperEdge = true;
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.key);
  };

  private onBlur = (): void => {
    this.keys.clear();
    this.pad.rotateLeft = false;
    this.pad.rotateRight = false;
    this.pad.thrust = false;
    this.fireHeld = false;
    this.movePointer = null;
    this.firePointers.clear();
    this.hyperPointers.clear();
    this.resetKnob();
  };

  private onPadDown = (e: PointerEvent): void => {
    if (this.movePointer && this.movePointer.id !== e.pointerId) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    this.movePointer = { id: e.pointerId, x: e.clientX, y: e.clientY };
    this.updatePad(e);
    e.preventDefault();
  };

  private onPadMove = (e: PointerEvent): void => {
    if (!this.movePointer || this.movePointer.id !== e.pointerId) return;
    this.updatePad(e);
  };

  private onPadUp = (e: PointerEvent): void => {
    if (!this.movePointer || this.movePointer.id !== e.pointerId) return;
    this.movePointer = null;
    this.pad.rotateLeft = false;
    this.pad.rotateRight = false;
    this.pad.thrust = false;
    this.resetKnob();
  };

  private onFireDown = (e: PointerEvent): void => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    this.firePointers.add(e.pointerId);
    this.fireHeld = true;
    this.startEdge = true;
    e.preventDefault();
  };

  private onFireUp = (e: PointerEvent): void => {
    this.firePointers.delete(e.pointerId);
    if (this.firePointers.size === 0) this.fireHeld = false;
  };

  private onHyperDown = (e: PointerEvent): void => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    this.hyperPointers.add(e.pointerId);
    this.hyperEdge = true;
    e.preventDefault();
  };

  private onHyperUp = (e: PointerEvent): void => {
    this.hyperPointers.delete(e.pointerId);
  };

  private updatePad(e: PointerEvent): void {
    const el = this.padEl;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const nx = (e.clientX - cx) / (r.width * 0.5);
    const ny = (e.clientY - cy) / (r.height * 0.5);
    const mag = Math.min(1, Math.hypot(nx, ny));
    const ang = Math.atan2(ny, nx);
    const kx = Math.cos(ang) * mag;
    const ky = Math.sin(ang) * mag;

    this.pad.rotateLeft = nx < -0.22;
    this.pad.rotateRight = nx > 0.22;
    this.pad.thrust = ny < -0.18;

    if (this.knobEl) {
      this.knobEl.style.transform = `translate(${kx * 36}px, ${ky * 36}px)`;
    }
  }

  private resetKnob(): void {
    if (this.knobEl) this.knobEl.style.transform = 'translate(0px, 0px)';
  }
}

export function controlsFromSnapshot(s: InputSnapshot): Controls {
  return {
    rotateLeft: s.rotateLeft,
    rotateRight: s.rotateRight,
    thrust: s.thrust,
    fire: s.fire,
    hyperspace: s.hyperspace,
  };
}

export { EMPTY_CONTROLS };
