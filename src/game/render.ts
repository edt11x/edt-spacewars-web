import {
  COLORS,
  H,
  NEEDLE,
  SUN_RADIUS,
  SUN_X,
  SUN_Y,
  W,
  WEDGE,
} from './constants';
import type { Ship, World } from './types';

type Star = { x: number; y: number; s: number; a: number; tw: number };

export function makeStars(n: number): Star[] {
  const stars: Star[] = [];
  for (let i = 0; i < n; i++) {
    stars.push({
      x: Math.random() * W,
      y: Math.random() * H,
      s: Math.random() * 1.6 + 0.25,
      a: 0.25 + Math.random() * 0.65,
      tw: Math.random() * Math.PI * 2,
    });
  }
  return stars;
}

function glowStroke(ctx: CanvasRenderingContext2D, color: string, width: number, blur = 10): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
}

function drawPoly(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  pts: [number, number][],
  color: string,
  damagedLeft: boolean,
  damagedRight: boolean,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  glowStroke(ctx, color, 2.15, 14);
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.stroke();

  if (damagedLeft) {
    ctx.strokeStyle = 'rgba(255,80,80,0.85)';
    ctx.beginPath();
    ctx.moveTo(-6, -6);
    ctx.lineTo(-12, -2);
    ctx.stroke();
  }
  if (damagedRight) {
    ctx.strokeStyle = 'rgba(255,80,80,0.85)';
    ctx.beginPath();
    ctx.moveTo(-6, 6);
    ctx.lineTo(-12, 2);
    ctx.stroke();
  }
  ctx.restore();
}

function forWrap(x: number, y: number, fn: (x: number, y: number) => void): void {
  const nearX = x < 40 || x > W - 40;
  const nearY = y < 40 || y > H - 40;
  fn(x, y);
  if (nearX) fn(x < 40 ? x + W : x - W, y);
  if (nearY) fn(x, y < 40 ? y + H : y - H);
  if (nearX && nearY) fn(x < 40 ? x + W : x - W, y < 40 ? y + H : y - H);
}

function drawShip(ctx: CanvasRenderingContext2D, ship: Ship, flash: boolean): void {
  if (!ship.alive || ship.hidden) return;
  if (ship.invuln > 0 && ship.invuln < 0.85 && Math.floor(ship.invuln * 8) % 2 === 0 && !flash) {
    ctx.save();
    ctx.globalAlpha = 0.35;
    const color = ship.id === 'p1' ? COLORS.p1 : COLORS.p2;
    const pts = ship.shape === 'needle' ? NEEDLE : WEDGE;
    forWrap(ship.x, ship.y, (x, y) => {
      drawPoly(ctx, x, y, ship.angle, pts, color, !ship.leftDrive, !ship.rightDrive);
    });
    ctx.restore();
    return;
  }
  const color = ship.id === 'p1' ? COLORS.p1 : COLORS.p2;
  const pts = ship.shape === 'needle' ? NEEDLE : WEDGE;
  forWrap(ship.x, ship.y, (x, y) => {
    drawPoly(ctx, x, y, ship.angle, pts, color, !ship.leftDrive, !ship.rightDrive);
    if (ship.thrusting) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ship.angle);
      glowStroke(ctx, '#ffe9a8', 1.4, 14);
      ctx.beginPath();
      ctx.moveTo(-12, -3);
      ctx.lineTo(-20 - Math.random() * 6, 0);
      ctx.lineTo(-12, 3);
      ctx.stroke();
      ctx.restore();
    }
  });
}

function drawSun(ctx: CanvasRenderingContext2D, t: number): void {
  const g = ctx.createRadialGradient(SUN_X, SUN_Y, 2, SUN_X, SUN_Y, 70);
  g.addColorStop(0, 'rgba(255,250,220,0.95)');
  g.addColorStop(0.25, 'rgba(255,179,71,0.7)');
  g.addColorStop(1, 'rgba(255,120,20,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(SUN_X, SUN_Y, 72, 0, Math.PI * 2);
  ctx.fill();

  glowStroke(ctx, COLORS.sunCore, 1.4, 16);
  ctx.beginPath();
  ctx.arc(SUN_X, SUN_Y, SUN_RADIUS, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  ctx.translate(SUN_X, SUN_Y);
  ctx.rotate(t * 0.15);
  glowStroke(ctx, COLORS.sunGlow, 1, 8);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const pulse = 28 + Math.sin(t * 3 + i) * 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 12, Math.sin(a) * 12);
    ctx.lineTo(Math.cos(a) * pulse, Math.sin(a) * pulse);
    ctx.stroke();
  }
  ctx.restore();
}

export function renderWorld(
  ctx: CanvasRenderingContext2D,
  world: World,
  stars: Star[],
  t: number,
): void {
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, W, H);

  ctx.shadowBlur = 0;
  for (const s of stars) {
    const a = s.a * (0.65 + 0.35 * Math.sin(t * 2 + s.tw));
    ctx.fillStyle = `rgba(200,212,255,${a})`;
    ctx.fillRect(s.x, s.y, s.s, s.s);
  }

  drawSun(ctx, t);

  for (const d of world.debris) {
    const alpha = Math.max(0, d.life / d.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(d.x, d.y);
    ctx.rotate(d.rot);
    glowStroke(ctx, d.color, 1.2, 6);
    ctx.beginPath();
    ctx.moveTo(-d.len / 2, 0);
    ctx.lineTo(d.len / 2, 0);
    ctx.stroke();
    ctx.restore();
  }

  for (const s of world.sparks) {
    ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
    ctx.fillStyle = s.color;
    ctx.fillRect(s.x, s.y, 2, 2);
  }
  ctx.globalAlpha = 1;

  for (const b of world.bullets) {
    const color = b.owner === 'p1' ? COLORS.bulletP1 : COLORS.bulletP2;
    const sp = Math.hypot(b.vx, b.vy) || 1;
    glowStroke(ctx, color, 2, 10);
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x - (b.vx / sp) * 7, b.y - (b.vy / sp) * 7);
    ctx.stroke();
  }

  for (const ship of world.ships) drawShip(ctx, ship, false);

  ctx.restore();
}

export { W, H };
