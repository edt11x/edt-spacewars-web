export class Sfx {
  private ctx: AudioContext | null = null;
  muted = false;

  unlock(): void {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  private tone(freq: number, dur: number, type: OscillatorType, gain = 0.05, slide = 0): void {
    if (this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  fire(): void {
    this.tone(620, 0.09, 'square', 0.04, -280);
  }

  thrust(): void {
    this.tone(90, 0.07, 'sawtooth', 0.02, -20);
  }

  explode(): void {
    this.tone(140, 0.35, 'sawtooth', 0.07, -100);
    this.tone(70, 0.4, 'square', 0.04, -40);
  }

  hyper(): void {
    this.tone(880, 0.18, 'sine', 0.05, 400);
  }

  hit(): void {
    this.tone(240, 0.12, 'triangle', 0.05, -80);
  }
}
