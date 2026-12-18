// Pooled retro-arcade canvas VFX module for Vault Arcade (Plinko, Mines, Wheel).
// Zero-DOM-safe, fixed-capacity pools (no unbounded arrays), reduced-motion aware.

import { PLINKO_W, PLINKO_H, PLINKO_BUCKET_Y, plinkoGeometry, plinkoWallHalfAtY } from './plinko.js';
import { MINES_W, MINES_H, MINES_TILES, minesTileRect, WHEEL_W, WHEEL_H } from './vaultGames.js';

const MAX_PARTICLES = 160;
const MAX_RINGS = 48;
const MAX_BEAMS = 18;
const MAX_POPS = 20;

const CONFETTI_PALETTE = ['#ffb224', '#ff6b5b', '#3ecf9b', '#38bdf8', '#fde047', '#f472b6', '#ffffff'];
const GEM_PALETTE = ['#3ecf9b', '#6ee7b7', '#fde047', '#ffffff', '#38bdf8'];
const SMOKE_PALETTE = ['#475569', '#64748b', '#334155', '#1e293b'];
const DEBRIS_PALETTE = ['#ef4444', '#f97316', '#fde047', '#7c2d12', '#1f2937'];

function isReducedMotion() {
  try {
    return typeof window !== 'undefined'
      && typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function clampDt(dtRaw) {
  const n = Number(dtRaw);
  if (!Number.isFinite(n)) return 0.016;
  return Math.max(0.001, Math.min(0.05, n));
}

function pushCapped(pool, cap, item) {
  if (pool.length >= cap) {
    // Overwrite oldest item to stay strictly bounded with O(1) shift-free rotation.
    pool.shift();
  }
  pool.push(item);
}

function drawStar(ctx, x, y, r, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const ox = Math.cos(a) * r;
    const oy = Math.sin(a) * r;
    const ix = Math.cos(a + Math.PI / 4) * (r * 0.34);
    const iy = Math.sin(a + Math.PI / 4) * (r * 0.34);
    if (i === 0) ctx.moveTo(ox, oy);
    else ctx.lineTo(ox, oy);
    ctx.lineTo(ix, iy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function createVaultVfx() {
  return {
    particles: [],
    rings: [],
    beams: [],
    pops: [],
    elapsed: 0,
    reducedMotion: isReducedMotion(),
  };
}

export function resetVaultVfx(vfx, game = null) {
  if (!vfx) return;
  if (!game) {
    vfx.particles.length = 0;
    vfx.rings.length = 0;
    vfx.beams.length = 0;
    vfx.pops.length = 0;
    return;
  }
  for (const key of ['particles', 'rings', 'beams', 'pops']) {
    const arr = vfx[key];
    if (!Array.isArray(arr)) continue;
    for (let i = arr.length - 1; i >= 0; i--) {
      if (arr[i].game === game) arr.splice(i, 1);
    }
  }
}

export function emitPlinkoPeg(vfx, x, y, intensity = 1, color = '#ffb224') {
  if (!vfx || !Number.isFinite(x) || !Number.isFinite(y)) return;
  const pow = Math.max(0.4, Math.min(1.6, Number(intensity) || 1));
  const rm = vfx.reducedMotion;

  pushCapped(vfx.rings, MAX_RINGS, {
    game: 'plinko',
    x,
    y,
    r: 5,
    maxR: 15 + pow * 9,
    color,
    lineWidth: 1.8 + pow * 0.8,
    life: rm ? 0.16 : 0.28,
    maxLife: rm ? 0.16 : 0.28,
  });

  if (rm) return;
  const count = vfx.particles.length > MAX_PARTICLES * 0.78 ? 2 : Math.round(3 + pow * 2);
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI * 0.9 + Math.random() * Math.PI * 1.8;
    const spd = 48 + Math.random() * (65 * pow);
    pushCapped(vfx.particles, MAX_PARTICLES, {
      game: 'plinko',
      shape: 'spark',
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 14,
      grav: 180,
      drag: 4.5,
      r: 1.8 + Math.random() * 1.4,
      color: i % 2 === 0 ? color : '#fff7d6',
      life: 0.20 + Math.random() * 0.14,
      maxLife: 0.34,
    });
  }
}

export function emitPlinkoTrail(vfx, x, y, vx = 0, vy = 0, color = '#ff6b5b') {
  if (!vfx || vfx.reducedMotion || !Number.isFinite(x) || !Number.isFinite(y)) return;
  if (vfx.particles.length >= MAX_PARTICLES * 0.75) return;
  pushCapped(vfx.particles, MAX_PARTICLES, {
    game: 'plinko',
    shape: 'spark',
    x: x + (Math.random() - 0.5) * 3,
    y: y + (Math.random() - 0.5) * 3,
    vx: -vx * 0.08 + (Math.random() - 0.5) * 16,
    vy: -vy * 0.08 - 10,
    grav: 40,
    drag: 5,
    r: 1.6 + Math.random() * 1.2,
    color,
    life: 0.18 + Math.random() * 0.1,
    maxLife: 0.28,
  });
}

export function emitPlinkoBucket(vfx, x, y = PLINKO_BUCKET_Y, mult = 1, isJackpot = false, color = '#ffb224') {
  if (!vfx || !Number.isFinite(x) || !Number.isFinite(y)) return;
  const m = Number(mult) || 0;
  const rm = vfx.reducedMotion;
  const big = isJackpot || m >= 5;

  pushCapped(vfx.rings, MAX_RINGS, {
    game: 'plinko',
    x,
    y,
    r: 8,
    maxR: big ? 58 : 26,
    color: isJackpot ? '#ffd60a' : color,
    lineWidth: big ? 3.2 : 2,
    life: rm ? 0.22 : big ? 0.52 : 0.30,
    maxLife: rm ? 0.22 : big ? 0.52 : 0.30,
  });

  if (rm) return;

  if (isJackpot || m >= 20) {
    for (let b = 0; b < 3; b++) {
      pushCapped(vfx.beams, MAX_BEAMS, {
        game: 'plinko',
        x,
        y: y + 6,
        angle: -Math.PI / 2 + (b - 1) * 0.24,
        len: 155 + b * 14,
        spread: 0.13,
        color: b === 1 ? '#fff7d6' : '#ffb224',
        life: 0.72,
        maxLife: 0.72,
      });
    }
  }

  const count = isJackpot ? 28 : m >= 5 ? 16 : m >= 1.5 ? 6 : 2;
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI * (0.14 + 0.72 * Math.random());
    const spd = (big ? 130 : 75) + Math.random() * (big ? 170 : 65);
    const isCoin = isJackpot ? i % 2 === 0 : m >= 4 && i % 3 === 0;
    pushCapped(vfx.particles, MAX_PARTICLES, {
      game: 'plinko',
      shape: isCoin ? 'coin' : big ? 'rect' : 'spark',
      x,
      y: y - 4,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      grav: isCoin ? 560 : 380,
      drag: isCoin ? 0.4 : 1.8,
      r: isCoin ? 3.6 : 2.3,
      w: 4 + Math.random() * 3,
      h: 6 + Math.random() * 4,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 14,
      color: isCoin ? '#ffd60a' : CONFETTI_PALETTE[i % CONFETTI_PALETTE.length],
      life: (big ? 0.75 : 0.36) + Math.random() * 0.35,
      maxLife: big ? 1.1 : 0.71,
    });
  }
}

export function emitMineTile(vfx, x, y, mult = 1, safeOpened = 1) {
  if (!vfx || !Number.isFinite(x) || !Number.isFinite(y)) return;
  const rm = vfx.reducedMotion;
  const tier = Math.min(3, Math.floor((Number(safeOpened) || 1) / 3) + 1);

  pushCapped(vfx.rings, MAX_RINGS, {
    game: 'mines',
    x,
    y,
    r: 10,
    maxR: 46 + tier * 6,
    color: '#3ecf9b',
    lineWidth: 2.6,
    life: rm ? 0.2 : 0.38,
    maxLife: rm ? 0.2 : 0.38,
  });

  pushCapped(vfx.pops, MAX_POPS, {
    game: 'mines',
    x,
    y: y - 16,
    vy: rm ? -14 : -44,
    text: `${Number(mult) || 1}×`,
    color: '#065f46',
    stroke: '#d1fae5',
    size: 14 + tier,
    life: 0.78,
    maxLife: 0.78,
  });

  if (rm) return;
  const count = 10 + tier * 3;
  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
    const spd = 70 + Math.random() * 110;
    pushCapped(vfx.particles, MAX_PARTICLES, {
      game: 'mines',
      shape: i % 2 === 0 ? 'star' : 'spark',
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 24,
      grav: 220,
      drag: 2.5,
      r: 3 + Math.random() * 2.5,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 8,
      color: GEM_PALETTE[i % GEM_PALETTE.length],
      life: 0.42 + Math.random() * 0.28,
      maxLife: 0.70,
    });
  }
}

export function emitMineBoom(vfx, x, y) {
  if (!vfx || !Number.isFinite(x) || !Number.isFinite(y)) return;
  const rm = vfx.reducedMotion;

  pushCapped(vfx.rings, MAX_RINGS, {
    game: 'mines',
    x,
    y,
    r: 8,
    maxR: 92,
    color: '#ef4444',
    lineWidth: 4.5,
    life: rm ? 0.24 : 0.44,
    maxLife: rm ? 0.24 : 0.44,
  });
  pushCapped(vfx.rings, MAX_RINGS, {
    game: 'mines',
    x,
    y,
    r: 4,
    maxR: 58,
    color: '#fde047',
    lineWidth: 2.8,
    life: rm ? 0.18 : 0.30,
    maxLife: rm ? 0.18 : 0.30,
  });

  if (rm) return;
  // Smoke puffs
  for (let i = 0; i < 10; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 25 + Math.random() * 65;
    pushCapped(vfx.particles, MAX_PARTICLES, {
      game: 'mines',
      shape: 'smoke',
      x: x + (Math.random() - 0.5) * 14,
      y: y + (Math.random() - 0.5) * 14,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 26,
      grav: -35,
      drag: 2.8,
      r: 8 + Math.random() * 10,
      color: SMOKE_PALETTE[i % SMOKE_PALETTE.length],
      life: 0.55 + Math.random() * 0.35,
      maxLife: 0.90,
    });
  }
  // Shrapnel debris
  for (let i = 0; i < 18; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 95 + Math.random() * 175;
    pushCapped(vfx.particles, MAX_PARTICLES, {
      game: 'mines',
      shape: 'rect',
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 45,
      grav: 440,
      drag: 1.4,
      w: 4 + Math.random() * 4,
      h: 4 + Math.random() * 4,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 18,
      color: DEBRIS_PALETTE[i % DEBRIS_PALETTE.length],
      life: 0.48 + Math.random() * 0.32,
      maxLife: 0.80,
    });
  }
}

export function emitMineCashout(vfx, x = MINES_W / 2, y = MINES_H / 2, mult = 1, cleared = false) {
  if (!vfx || !Number.isFinite(x) || !Number.isFinite(y)) return;
  const rm = vfx.reducedMotion;

  pushCapped(vfx.rings, MAX_RINGS, {
    game: 'mines',
    x,
    y,
    r: 18,
    maxR: cleared ? 190 : 130,
    color: cleared ? '#38bdf8' : '#ffd60a',
    lineWidth: 3.5,
    life: rm ? 0.25 : 0.58,
    maxLife: rm ? 0.25 : 0.58,
  });

  if (rm) return;
  const beams = cleared ? 5 : 3;
  for (let b = 0; b < beams; b++) {
    pushCapped(vfx.beams, MAX_BEAMS, {
      game: 'mines',
      x,
      y: y + 40,
      angle: -Math.PI / 2 + (b - (beams - 1) / 2) * 0.25,
      len: 210,
      spread: 0.14,
      color: b % 2 === 0 ? '#ffd60a' : '#6ee7b7',
      life: 0.78,
      maxLife: 0.78,
    });
  }

  const count = cleared ? 36 : Math.min(28, 12 + Math.round((Number(mult) || 1) * 1.5));
  for (let i = 0; i < count; i++) {
    const sx = 64 + Math.random() * (MINES_W - 128);
    const sy = 50 + Math.random() * 80;
    pushCapped(vfx.particles, MAX_PARTICLES, {
      game: 'mines',
      shape: i % 3 === 0 ? 'star' : 'coin',
      x: sx,
      y: sy,
      vx: (Math.random() - 0.5) * 90,
      vy: -30 - Math.random() * 90,
      grav: 480,
      drag: 0.35,
      r: 3.5 + Math.random() * 1.5,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 10,
      color: i % 4 === 0 ? '#3ecf9b' : '#ffd60a',
      life: 0.75 + Math.random() * 0.45,
      maxLife: 1.2,
    });
  }
}

export function emitWheelTick(vfx, x = 210, y = 58, speedFrac = 1) {
  if (!vfx || !Number.isFinite(x) || !Number.isFinite(y)) return;
  const spdF = Math.max(0.2, Math.min(1.5, Number(speedFrac) || 1));
  const rm = vfx.reducedMotion;

  pushCapped(vfx.rings, MAX_RINGS, {
    game: 'wheel',
    x,
    y,
    r: 3,
    maxR: 12 + spdF * 8,
    color: '#fde047',
    lineWidth: 1.8,
    life: rm ? 0.1 : 0.18,
    maxLife: rm ? 0.1 : 0.18,
  });

  if (rm || vfx.particles.length > MAX_PARTICLES * 0.8) return;
  const count = spdF > 0.6 ? 4 : 2;
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
    const spd = 50 + Math.random() * (95 * spdF);
    pushCapped(vfx.particles, MAX_PARTICLES, {
      game: 'wheel',
      shape: 'spark',
      x,
      y,
      vx: Math.cos(ang) * spd - 15,
      vy: Math.sin(ang) * spd - 18,
      grav: 240,
      drag: 3.5,
      r: 1.8 + Math.random() * 1.4,
      color: i % 2 === 0 ? '#fde047' : '#ff6b5b',
      life: 0.18 + Math.random() * 0.14,
      maxLife: 0.32,
    });
  }
}

export function emitWheelWin(vfx, x = 210, y = 78, mult = 0, isJackpot = false, color = '#ffb224') {
  if (!vfx || !Number.isFinite(x) || !Number.isFinite(y)) return;
  const m = Number(mult) || 0;
  const rm = vfx.reducedMotion;

  pushCapped(vfx.rings, MAX_RINGS, {
    game: 'wheel',
    x,
    y,
    r: 8,
    maxR: m > 0 ? (isJackpot ? 96 : 62) : 34,
    color: m > 0 ? (isJackpot ? '#ffd60a' : color) : '#94a3b8',
    lineWidth: m > 0 ? 3.2 : 2,
    life: rm ? 0.22 : m > 0 ? 0.52 : 0.28,
    maxLife: rm ? 0.22 : m > 0 ? 0.52 : 0.28,
  });

  if (rm || m <= 0) return;

  const beams = isJackpot ? 4 : m >= 3 ? 2 : 1;
  for (let b = 0; b < beams; b++) {
    pushCapped(vfx.beams, MAX_BEAMS, {
      game: 'wheel',
      x: 210,
      y: 224,
      angle: -Math.PI / 2 + (b - (beams - 1) / 2) * 0.18,
      len: 178,
      spread: 0.16,
      color: isJackpot ? '#ffd60a' : '#fef08a',
      life: 0.85,
      maxLife: 0.85,
    });
  }

  const count = isJackpot ? 34 : m >= 3 ? 22 : 12;
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI * (0.08 + 0.84 * Math.random());
    const spd = 95 + Math.random() * (isJackpot ? 175 : 120);
    const coin = isJackpot && i % 3 === 0;
    pushCapped(vfx.particles, MAX_PARTICLES, {
      game: 'wheel',
      shape: coin ? 'coin' : 'rect',
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      grav: coin ? 520 : 380,
      drag: coin ? 0.35 : 1.5,
      r: 3.4,
      w: 4 + Math.random() * 3,
      h: 6 + Math.random() * 4,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 14,
      color: coin ? '#ffd60a' : CONFETTI_PALETTE[i % CONFETTI_PALETTE.length],
      life: 0.72 + Math.random() * 0.45,
      maxLife: 1.17,
    });
  }
}

export function stepVaultVfx(vfx, dtRaw = 0.016) {
  if (!vfx) return;
  const dt = clampDt(dtRaw);
  vfx.elapsed += dt;
  vfx.reducedMotion = isReducedMotion();

  const parts = vfx.particles;
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += (p.grav ?? 300) * dt;
    if (p.drag) {
      const d = Math.exp(-p.drag * dt);
      p.vx *= d;
      p.vy *= d;
    }
    if (p.vr) p.rot = (p.rot || 0) + p.vr * dt;
    if (p.shape === 'smoke') p.r += 16 * dt;
    p.life -= dt;
    if (p.life <= 0) parts.splice(i, 1);
  }

  const rings = vfx.rings;
  for (let i = rings.length - 1; i >= 0; i--) {
    const rg = rings[i];
    rg.life -= dt;
    if (rg.life <= 0) rings.splice(i, 1);
  }

  const beams = vfx.beams;
  for (let i = beams.length - 1; i >= 0; i--) {
    const bm = beams[i];
    bm.life -= dt;
    if (bm.life <= 0) beams.splice(i, 1);
  }

  const pops = vfx.pops;
  for (let i = pops.length - 1; i >= 0; i--) {
    const pop = pops[i];
    pop.y += pop.vy * dt;
    pop.life -= dt;
    if (pop.life <= 0) pops.splice(i, 1);
  }
}

function drawPlinkoRunOverlays(ctx, vfx, run) {
  if (!run) return;
  const g = run.geom || plinkoGeometry(run.config?.rows);

  // 1. High-multiplier bucket anticipation glow
  if (Array.isArray(run.buckets) && Array.isArray(run.balls)) {
    const bw = g.bw;
    const pulse = vfx.reducedMotion ? 0.7 : 0.55 + 0.45 * Math.sin(vfx.elapsed * 11);
    for (let i = 0; i < run.buckets.length; i++) {
      const bk = run.buckets[i];
      const ant = bk.anticipation || 0;
      if (ant > 0.05 && (bk.jackpot || bk.mult >= 4)) {
        const bx = g.pad + i * bw;
        ctx.save();
        ctx.globalAlpha = Math.min(0.65, ant * (0.45 + 0.35 * pulse));
        const grad = ctx.createLinearGradient(0, PLINKO_BUCKET_Y - 44, 0, PLINKO_BUCKET_Y + 4);
        grad.addColorStop(0, 'rgba(255, 214, 10, 0)');
        grad.addColorStop(0.75, bk.jackpot ? 'rgba(255, 178, 36, 0.52)' : 'rgba(255, 107, 91, 0.38)');
        grad.addColorStop(1, 'rgba(255, 214, 10, 0.78)');
        ctx.fillStyle = grad;
        ctx.fillRect(bx + 1, PLINKO_BUCKET_Y - 44, Math.max(8, bw - 2), 48);
        ctx.fillStyle = '#fff7d6';
        ctx.fillRect(bx + 2, PLINKO_BUCKET_Y - 1, Math.max(6, bw - 4), 2.5);
        ctx.restore();
      }
    }

    // 2. Velocity ribbon trails for active balls
    if (!vfx.reducedMotion && run.balls.length > 0) {
      const skip = run.balls.length > 48 ? 2 : 1;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let bi = 0; bi < run.balls.length; bi += skip) {
        const b = run.balls[bi];
        if (!b.trail || b.trail.length < 2) continue;
        const outerBound = plinkoWallHalfAtY(b.y, g.rows) * 0.68;
        const hot = Math.abs(b.x - PLINKO_W / 2) > outerBound;
        const br = b.r || g.ballR;
        for (let ti = 1; ti < b.trail.length; ti++) {
          const p0 = b.trail[ti - 1];
          const p1 = b.trail[ti];
          const frac = ti / b.trail.length;
          ctx.strokeStyle = hot
            ? `rgba(255, 214, 10, ${(frac * 0.45).toFixed(2)})`
            : `rgba(255, 107, 91, ${(frac * 0.30).toFixed(2)})`;
          ctx.lineWidth = Math.max(1.2, br * (0.28 + 0.72 * frac));
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }
}

function drawMinesRunOverlays(ctx, vfx, run, opts) {
  if (!run) return;
  const hoverIdx = opts && Number.isInteger(opts.hoverIdx) ? opts.hoverIdx : -1;
  if (run.status === 'playing' && hoverIdx >= 0 && hoverIdx < MINES_TILES) {
    const tile = run.tiles && run.tiles[hoverIdx];
    if (tile && tile.state === 'covered') {
      const r = minesTileRect(hoverIdx);
      const pulse = vfx.reducedMotion ? 0.65 : 0.55 + 0.45 * Math.sin(vfx.elapsed * 9);
      const arm = 12;
      const pad = 2 + pulse * 2;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 214, 10, ${(0.65 + 0.35 * pulse).toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      const x0 = r.x - pad;
      const y0 = r.y - pad;
      const x1 = r.x + r.w + pad;
      const y1 = r.y + r.h - 4 + pad;
      ctx.beginPath();
      // Top-left bracket
      ctx.moveTo(x0, y0 + arm); ctx.lineTo(x0, y0); ctx.lineTo(x0 + arm, y0);
      // Top-right bracket
      ctx.moveTo(x1 - arm, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y0 + arm);
      // Bottom-left bracket
      ctx.moveTo(x0, y1 - arm); ctx.lineTo(x0, y1); ctx.lineTo(x0 + arm, y1);
      // Bottom-right bracket
      ctx.moveTo(x1 - arm, y1); ctx.lineTo(x1, y1); ctx.lineTo(x1, y1 - arm);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawWheelRunOverlays(ctx, vfx, run, opts) {
  if (!run) return;
  const cx = (opts && opts.cx) || 210;
  const cy = (opts && opts.cy) || 224;
  const R = (opts && opts.R) || 166;

  // 1. Spin speed-glow arc around outer bezel while spinning
  if (run.spinning && !vfx.reducedMotion) {
    const speedNorm = Number.isFinite(run.spinSpeed)
      ? Math.min(1, run.spinSpeed / 18)
      : Math.max(0.1, 1 - (run.spinT || 0) / Math.max(0.5, run.spinDur || 3.5));
    if (speedNorm > 0.05) {
      ctx.save();
      const baseAng = (run.angle || 0) - 0.6;
      const arcSpan = 0.45 + speedNorm * 1.15;
      for (let k = 0; k < 2; k++) {
        const off = k * Math.PI;
        ctx.strokeStyle = `rgba(255, 214, 10, ${(speedNorm * (0.48 - k * 0.14)).toFixed(2)})`;
        ctx.lineWidth = 3.5 - k;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(cx, cy, R + 15 + k * 4, baseAng + off, baseAng + off + arcSpan);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 2. Wedge landing spotlight over top 12-o'clock winning slice
  if (!run.spinning && run.lastResult && run.lastResult.seg && run.lastResult.seg.mult > 0) {
    const winAge = run.winT == null ? 9 : run.winT;
    if (winAge < 3.0) {
      const fade = winAge < 2.2 ? 1 : Math.max(0, (3.0 - winAge) / 0.8);
      const pulse = vfx.reducedMotion ? 0.85 : 0.72 + 0.28 * Math.sin(vfx.elapsed * 8);
      const n = Math.max(12, (run.segments && run.segments.length) || 16);
      const halfSlice = Math.PI / n;
      ctx.save();
      ctx.globalAlpha = fade * pulse * 0.34;
      const grad = ctx.createRadialGradient(cx, cy, 24, cx, cy, R + 18);
      grad.addColorStop(0, 'rgba(255, 247, 214, 0.15)');
      grad.addColorStop(0.7, 'rgba(255, 214, 10, 0.72)');
      grad.addColorStop(1, 'rgba(255, 178, 36, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, R + 18, -Math.PI / 2 - halfSlice * 1.15, -Math.PI / 2 + halfSlice * 1.15);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
}

export function drawVaultVfx(ctx, vfx, game, run = null, opts = null) {
  if (!ctx || !vfx || !game) return;

  if (game === 'plinko') drawPlinkoRunOverlays(ctx, vfx, run);
  else if (game === 'mines') drawMinesRunOverlays(ctx, vfx, run, opts);
  else if (game === 'wheel') drawWheelRunOverlays(ctx, vfx, run, opts);

  // Light beams
  for (const bm of vfx.beams) {
    if (bm.game !== game) continue;
    const t = Math.max(0, Math.min(1, bm.life / (bm.maxLife || 0.7)));
    ctx.save();
    ctx.globalAlpha = t * 0.32;
    ctx.translate(bm.x, bm.y);
    ctx.rotate(bm.angle);
    const grad = ctx.createLinearGradient(0, 0, bm.len, 0);
    grad.addColorStop(0, bm.color);
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    const tipHalf = Math.tan(bm.spread || 0.14) * bm.len;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(bm.len, -tipHalf);
    ctx.lineTo(bm.len, tipHalf);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Expanding shockwave rings
  for (const rg of vfx.rings) {
    if (rg.game !== game) continue;
    const prog = 1 - Math.max(0, Math.min(1, rg.life / (rg.maxLife || 0.3)));
    const rad = rg.r + (rg.maxR - rg.r) * (1 - Math.pow(1 - prog, 2));
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - prog);
    ctx.strokeStyle = rg.color || '#ffb224';
    ctx.lineWidth = Math.max(0.8, (rg.lineWidth || 2) * (1 - prog * 0.65));
    ctx.beginPath();
    ctx.arc(rg.x, rg.y, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Pooled particles (sparks, stars, coins, smoke puffs, confetti rects)
  for (const p of vfx.particles) {
    if (p.game !== game) continue;
    const alpha = Math.max(0, Math.min(1, p.life / (p.maxLife || 0.6)));
    ctx.save();
    ctx.globalAlpha = p.shape === 'smoke' ? alpha * 0.48 : alpha;
    ctx.fillStyle = p.color || '#ffd60a';
    if (p.shape === 'rect') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot || 0);
      ctx.fillRect(-(p.w || 4) / 2, -(p.h || 6) / 2, p.w || 4, p.h || 6);
    } else if (p.shape === 'star') {
      drawStar(ctx, p.x, p.y, p.r || 4, p.rot || 0);
    } else if (p.shape === 'coin') {
      const r = p.r || 3.4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(146, 90, 10, 0.7)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 250, 210, 0.85)';
      ctx.beginPath();
      ctx.arc(p.x - r * 0.25, p.y - r * 0.25, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r || 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Floating VFX multiplier pops
  for (const pop of vfx.pops) {
    if (pop.game !== game) continue;
    const alpha = Math.max(0, Math.min(1, pop.life / (pop.maxLife || 0.75)));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `900 ${pop.size || 15}px Bungee, Nunito, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = pop.stroke || '#fffaf0';
    ctx.lineWidth = 4;
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color || '#065f46';
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.restore();
  }
}

export { PLINKO_W, PLINKO_H, MINES_W, MINES_H, WHEEL_W, WHEEL_H };
