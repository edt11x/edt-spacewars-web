import { Game } from './game/game';
import { Input } from './game/input';
import { FUEL_MAX } from './game/constants';
import './style.css';

const canvas = document.querySelector<HTMLCanvasElement>('#game');
if (!canvas) throw new Error('#game canvas missing');

const scoreYou = document.querySelector('#score-you')!;
const scoreCpu = document.querySelector('#score-cpu')!;
const fuelFill = document.querySelector<HTMLElement>('#fuel-fill')!;
const ammoEl = document.querySelector('#ammo')!;
const hyperEl = document.querySelector('#hyper')!;
const timeEl = document.querySelector('#time')!;
const overlay = document.querySelector('#overlay')!;
const overlayTitle = document.querySelector('#overlay-title')!;
const overlayMessage = document.querySelector('#overlay-message')!;
const promptEl = document.querySelector('#prompt')!;
const startBtn = document.querySelector<HTMLButtonElement>('#btn-start')!;
const muteBtn = document.querySelector<HTMLButtonElement>('#btn-mute')!;

const input = new Input();
input.padEl = document.querySelector('#pad-move');
input.knobEl = document.querySelector('#pad-knob');
input.fireEl = document.querySelector('#btn-fire');
input.hyperEl = document.querySelector('#btn-hyper');

function formatTime(t: number): string {
  const s = Math.max(0, Math.ceil(t));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}

const game = new Game(canvas, input, {
  onHud(info) {
    scoreYou.textContent = String(info.p1);
    scoreCpu.textContent = String(info.p2);
    fuelFill.style.width = `${Math.max(0, (info.fuel / FUEL_MAX) * 100)}%`;
    ammoEl.textContent = '•'.repeat(Math.floor(info.ammo)) + '·'.repeat(Math.max(0, 8 - Math.floor(info.ammo)));
    hyperEl.textContent = String(info.hyper);
    timeEl.textContent = formatTime(info.time);
  },
  onState(state, message) {
    if (state === 'playing') {
      overlay.classList.add('hidden');
      return;
    }
    overlay.classList.remove('hidden');
    if (state === 'menu') {
      overlayTitle.textContent = 'SPACE WARS';
      overlayMessage.textContent = 'Needle (you) vs Wedge (computer). Gravity from the star, wraparound space, glancing hits blow off drives.';
      promptEl.innerHTML = 'Press <kbd>Enter</kbd> / <kbd>Space</kbd> or tap <strong>START</strong>';
      startBtn.textContent = 'START';
    } else if (state === 'paused') {
      overlayTitle.textContent = 'PAUSED';
      overlayMessage.textContent = message || 'Press P or tap RESUME';
      promptEl.textContent = '';
      startBtn.textContent = 'RESUME';
    } else if (state === 'matchover') {
      overlayTitle.textContent = message || 'MATCH OVER';
      overlayMessage.textContent = 'Another 90 seconds of vector combat.';
      promptEl.innerHTML = 'Press <kbd>Enter</kbd> / <kbd>Space</kbd> or tap <strong>START</strong>';
      startBtn.textContent = 'PLAY AGAIN';
    }
  },
});

startBtn.addEventListener('click', () => {
  if (game.world.state === 'paused') {
    game.world.state = 'playing';
    overlay.classList.add('hidden');
    return;
  }
  game.begin();
});

muteBtn.addEventListener('click', () => {
  const muted = game.sfx.toggleMute();
  muteBtn.textContent = muted ? 'SOUND OFF' : 'SOUND ON';
  muteBtn.setAttribute('aria-pressed', String(!muted));
});

overlay.addEventListener('pointerdown', (e) => {
  const t = e.target as HTMLElement;
  if (t.closest('button')) return;
  if (game.world.state === 'menu' || game.world.state === 'matchover') game.begin();
});

game.start();
