// Daily mini-games: 4 polished arcade games (Whack-a-Mole, Memory Sequence,
import { iconTokenText } from './uiIcons.js';
// Knife Between Fingers, Golden Bell). Pure helpers exported for Node unit tests.

export const MINI_GAMES = [
  { id: 'whack', name: 'WHACK-A-MOLE', icon: '[[ico:hammer]]', how: 'Whack moles! Gold mole +3. Avoid bombs!', secs: 30, tiers: [24, 38, 55], bg: 'bg-garden' },
  { id: 'memory', name: 'MEMORY SEQUENCE', icon: '[[ico:brain]]', how: 'Watch the sequence, then tap it back!', secs: 75, tiers: [5, 7, 9], bg: 'bg-carnival' },
  { id: 'knife', name: 'KNIFE BETWEEN FINGERS', icon: '[[ico:knife]]', how: 'Tap to stab between the fingers. Never hit one!', secs: 45, tiers: [16, 28, 42], bg: 'bg-woodtable' },
  { id: 'bell', name: 'GOLDEN BELL', icon: '[[ico:bell]]', how: 'Tap when the needle hits the gold zone!', secs: 30, tiers: [24, 38, 52], bg: 'bg-carnival' },
];

export const MINI_GEM_TIERS = [0, 3, 6, 10];

export function miniGameForDate(k) {
  const s = String(k || '');
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return MINI_GAMES[Math.abs(h) % MINI_GAMES.length];
}

export function miniTierForScore(g, s) {
  let t = 0;
  g.tiers.forEach((v, i) => {
    if (s >= v) t = i + 1;
  });
  return t;
}

export function miniGemsForScore(g, s) {
  return MINI_GEM_TIERS[miniTierForScore(g, s)];
}

export function miniDifficulty(l) {
  return Math.min(1.9, 1 + Math.max(0, (l || 1) - 10) * 0.025);
}

// Measured directly from public/minigames/bg-garden.webp (720x1280 covered to 420x560)
const WHACK_HOLES = [
  { x: 100, y: 216, rx: 28, ry: 19, sc: 0.90, botY: 234 },
  { x: 214, y: 216, rx: 29, ry: 19, sc: 0.90, botY: 234 },
  { x: 330, y: 217, rx: 29, ry: 19, sc: 0.90, botY: 234 },
  { x: 93, y: 339, rx: 31, ry: 20, sc: 1.00, botY: 359 },
  { x: 214, y: 339, rx: 32, ry: 21, sc: 1.00, botY: 359 },
  { x: 336, y: 339, rx: 31, ry: 20, sc: 1.00, botY: 359 },
  { x: 86, y: 475, rx: 33, ry: 22, sc: 1.10, botY: 497 },
  { x: 214, y: 475, rx: 33, ry: 22, sc: 1.10, botY: 497 },
  { x: 342, y: 475, rx: 34, ry: 22, sc: 1.10, botY: 497 },
];

// Measured directly from public/minigames/knife-hand.webp (385x560 drawn at ox=56, oy=112, 308x448)
export const KNIFE_HAND_RECT = { x: 56, y: 112, w: 308, h: 448, imgW: 385, imgH: 560 };
export const KNIFE_GAPS = [36, 104, 165, 229, 291, 384];
export const KNIFE_FINGERS = [
  { name: 'pinky',  x0: 58,  x1: 92,  yTop: 210, bx: 75,  by: 242, brot: -0.22 },
  { name: 'ring',   x0: 115, x1: 157, yTop: 141, bx: 132, by: 174, brot: -0.07 },
  { name: 'middle', x0: 174, x1: 218, yTop: 114, bx: 196, by: 146, brot: 0.02 },
  { name: 'index',  x0: 234, x1: 280, yTop: 141, bx: 263, by: 174, brot: 0.11 },
  { name: 'thumb',  x0: 302, x1: 362, yTop: 283, bx: 332, by: 314, brot: 0.44 },
];

// Smooth stab path contour tracing around fingers and webbing gaps
const KNIFE_PATH = [
  [28, 246],
  [52, 242],
  [104, 224],
  [165, 198],
  [229, 198],
  [264, 232],
  [291, 292],
  [360, 304],
  [392, 308],
];

export function knifeStabY(x) {
  if (x <= KNIFE_PATH[0][0]) return KNIFE_PATH[0][1];
  for (let i = 0; i < KNIFE_PATH.length - 1; i++) {
    const [x0, y0] = KNIFE_PATH[i];
    const [x1, y1] = KNIFE_PATH[i + 1];
    if (x <= x1) {
      const t = (x - x0) / Math.max(1e-6, x1 - x0);
      const ease = t * t * (3 - 2 * t);
      return y0 + (y1 - y0) * ease;
    }
  }
  return KNIFE_PATH[KNIFE_PATH.length - 1][1];
}

export function knifeFingerIndexAt(x) {
  if (x < 100) return 0;
  if (x < 164) return 1;
  if (x < 228) return 2;
  if (x < 292) return 3;
  return 4;
}

// Pure geometric fallback check (matches measured finger spans along knifeStabY)
export function knifeCheckHit(x) {
  const y = knifeStabY(x);
  for (let i = 0; i < KNIFE_FINGERS.length; i++) {
    const f = KNIFE_FINGERS[i];
    if (y >= f.yTop - 4 && x >= f.x0 - 3 && x <= f.x1 + 3) {
      return { hit: true, fingerIdx: i, y, perfect: false };
    }
  }
  const nearInnerGap = KNIFE_GAPS.slice(1, 5).some((gx) => Math.abs(x - gx) <= 10);
  return { hit: false, fingerIdx: -1, y, perfect: nearInnerGap };
}

const ASSET_NAMES = [
  'mole', 'mole-dizzy', 'mole-bomb', 'mole-gold', 'mallet',
  'coin', 'gem',
  'mem-duck', 'mem-monkey', 'mem-sumo', 'mem-ninja', 'mem-dragon', 'mem-pirate',
  'bell', 'knife', 'knife-hand',
  'bg-garden', 'bg-carnival', 'bg-woodtable',
];
const MEM = ['mem-duck', 'mem-monkey', 'mem-sumo', 'mem-ninja', 'mem-dragon', 'mem-pirate', 'mole', 'coin', 'bell'];

const ASSET_BASE = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL)
  ? import.meta.env.BASE_URL
  : '/';

const A = {};
let handMask = null;
let handShadowCanvas = null;
function ensureHandMask() {
  if (handMask || typeof document === 'undefined') return handMask;
  const im = A['knife-hand'];
  if (!im || !im.complete || !im.naturalWidth) return null;
  const mc = document.createElement('canvas');
  mc.width = KNIFE_HAND_RECT.imgW;
  mc.height = KNIFE_HAND_RECT.imgH;
  const mctx = mc.getContext('2d', { willReadFrequently: true });
  mctx.drawImage(im, 0, 0, mc.width, mc.height);
  const data = mctx.getImageData(0, 0, mc.width, mc.height).data;
  handMask = { data, w: mc.width, h: mc.height };
  // Pre-bake soft dark silhouette once for zero-cost 60fps shadow drawing
  const sc = document.createElement('canvas');
  sc.width = mc.width + 16;
  sc.height = mc.height + 16;
  const sctx = sc.getContext('2d');
  sctx.fillStyle = '#1d0d04';
  sctx.fillRect(0, 0, sc.width, sc.height);
  sctx.globalCompositeOperation = 'destination-in';
  sctx.drawImage(im, 8, 8, mc.width, mc.height);
  handShadowCanvas = sc;
  return handMask;
}

function sampleHandSolid(cx, cy) {
  const m = ensureHandMask();
  if (!m) return null;
  const ix = Math.round(((cx - KNIFE_HAND_RECT.x) / KNIFE_HAND_RECT.w) * m.w);
  const iy = Math.round(((cy - KNIFE_HAND_RECT.y) / KNIFE_HAND_RECT.h) * m.h);
  if (ix < 0 || ix >= m.w || iy < 0 || iy >= m.h) return false;
  return m.data[(iy * m.w + ix) * 4 + 3] > 110;
}

function knifeCheckHitPixel(x) {
  const y = knifeStabY(x);
  const m = ensureHandMask();
  if (!m) return knifeCheckHit(x);
  // Check a narrow blade-tip footprint (±3px X, ±2px Y)
  let hit = false;
  for (let dx = -3; dx <= 3 && !hit; dx += 2) {
    for (let dy = -2; dy <= 2 && !hit; dy += 2) {
      if (sampleHandSolid(x + dx, y + dy)) hit = true;
    }
  }
  if (hit) {
    return { hit: true, fingerIdx: knifeFingerIndexAt(x), y, perfect: false };
  }
  // Only the 4 inner gaps between fingers qualify for PERFECT +2 (outer margins give +1).
  const nearInnerGap = KNIFE_GAPS.slice(1, 5).some((gx) => Math.abs(x - gx) <= 10);
  return { hit: false, fingerIdx: -1, y, perfect: nearInnerGap };
}

if (typeof Image !== 'undefined') {
  ASSET_NAMES.forEach((n) => {
    const i = new Image();
    i.src = `${ASSET_BASE}minigames/${n}.webp`;
    if (n === 'knife-hand') i.addEventListener('load', () => { handMask = null; ensureHandMask(); });
    A[n] = i;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawBandaid(ctx, x, y, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  // soft drop shadow
  ctx.fillStyle = 'rgba(40,18,5,0.32)';
  drawRoundedRect(ctx, -18, -7, 36, 17, 6);
  ctx.fill();
  // outline
  ctx.fillStyle = '#3a1c08';
  drawRoundedRect(ctx, -19, -9, 38, 18, 7);
  ctx.fill();
  // bandage tape
  ctx.fillStyle = '#f5d2a4';
  drawRoundedRect(ctx, -17, -7, 34, 14, 5);
  ctx.fill();
  // darker edge shade
  ctx.fillStyle = '#e5b884';
  ctx.fillRect(-15, 2, 30, 4);
  // center gauze pad
  ctx.fillStyle = '#fff5e4';
  drawRoundedRect(ctx, -7, -6, 14, 12, 2);
  ctx.fill();
  ctx.strokeStyle = '#d9b58e';
  ctx.lineWidth = 1;
  ctx.stroke();
  // tiny vent holes
  ctx.fillStyle = '#c49363';
  for (const hx of [-13, -10, 10, 13]) {
    ctx.fillRect(hx - 1, -3, 2, 2);
    ctx.fillRect(hx - 1, 1, 2, 2);
  }
  ctx.restore();
}

function drawWoodNick(ctx, x, y, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#261103';
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c98e52';
  ctx.globalAlpha = alpha * 0.65;
  ctx.beginPath();
  ctx.ellipse(0, -1.6, 5.5, 1.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStarburst(ctx, x, y, rIn, rOut, spikes, fill, stroke, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i * Math.PI) / spikes;
    const r = i % 2 === 0 ? rOut : rIn;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2.5; ctx.stroke(); }
  ctx.restore();
}

export function startMiniGame({ game, level = 1, onFinish }) {
  const diff = miniDifficulty(level);
  const W = 420;
  const H = 560;
  let ov = document.getElementById('miniGameOverlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'miniGameOverlay';
    document.body.appendChild(ov);
  }
  if (ov._cancel) ov._cancel();
  ov.className = 'mini-overlay open';
  ov.innerHTML = `<div class="mini-card"><div class="mini-head"><b>${game.icon} ${game.name}</b><span id="miniTime"></span></div>
  <div class="mini-power"><span id="miniScore">[[ico:star]] 0</span><span id="miniCombo"></span><span id="miniLives">[[ico:heart]][[ico:heart]][[ico:heart]]</span></div>
  <div class="mini-bar"><i id="miniBar"></i><em style="left:${(game.tiers[0] / game.tiers[2]) * 100}%">[[ico:medal-bronze]]</em><em style="left:${(game.tiers[1] / game.tiers[2]) * 100}%">[[ico:medal-silver]]</em><em style="right:2px">[[ico:medal-gold]]${game.tiers[2]}</em></div>
  <div class="mini-how">${game.how}</div><canvas id="miniCanvas" width="${W}" height="${H}"></canvas>
  <button class="ctl-btn" id="miniQuit" type="button">QUIT</button></div>`;

  const cv = ov.querySelector('#miniCanvas');
  const ctx = cv.getContext('2d');
  const dpr = Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
  cv.width = W * dpr;
  cv.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const elScore = ov.querySelector('#miniScore');
  const elCombo = ov.querySelector('#miniCombo');
  const elLives = ov.querySelector('#miniLives');
  const elTime = ov.querySelector('#miniTime');
  const elBar = ov.querySelector('#miniBar');
  let lastScoreTxt = '', lastComboTxt = '', lastLivesTxt = '', lastTimeTxt = '', lastBarW = '';

  let score = 0, lives = 3, combo = 0;
  let t0 = performance.now();
  let hiddenAt = 0;
  const dur = game.secs * 1000;
  let done = false, ending = false, raf = 0, last = 0, shake = 0, freezeUntil = 0;
  let flashAlpha = 0, flashColor = '#fff';
  const timers = new Set();
  const rnd = (a, b) => a + Math.random() * (b - a);

  function onVis() {
    if (done) return;
    if (document.hidden) {
      if (!hiddenAt) hiddenAt = performance.now();
    } else if (hiddenAt) {
      const gap = Math.max(0, performance.now() - hiddenAt);
      hiddenAt = 0;
      t0 += gap;
      last = performance.now();
      if (seqShow) seqShow += gap;
      if (spawnAt) spawnAt += gap;
      for (const it of items) {
        if (it.born) it.born += gap;
        if (it.hitAt) it.hitAt += gap;
      }
      if (clearBanner) clearBanner.t += gap;
      for (const pa of padAnims) { if (pa) pa.t += gap; }
    }
  }
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVis);

  function later(fn, ms) {
    const id = setTimeout(() => {
      timers.delete(id);
      if (!done) fn();
    }, ms);
    timers.add(id);
    return id;
  }
  function clearTimers() {
    for (const id of timers) clearTimeout(id);
    timers.clear();
    if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVis);
  }

  // Shared VFX pools
  let parts = [], floats = [], rings = [], stars = [];

  // Whack state
  let items = [], spawnAt = 0, mallet = null;

  // Memory state
  const MEM_X = (i) => 74 + (i % 3) * 136;
  const MEM_Y = (i) => 176 + Math.floor(i / 3) * 132;
  const MEM_S = 114;
  let seq = [], seqShow = 0, seqIdx = 0, round = 0, pads = [];
  let roundLocked = false, padAnims = Array(9).fill(null), clearBanner = null, prevActivePad = -1;

  // Knife state
  let knifeX = 48, knifeDir = 1;
  let stab = 0, stabX = 48, stabY = 244, stabHit = false, stabPerfect = false, stabImpacted = false;
  let flinch = 0, flinchDir = 1, handRecoil = 0, comboSweatAt = 0;
  let nicks = [], bandaids = [], stabGlow = 0;

  // Bell state
  let needle = 0, goldC = rnd(0.2, 0.8), goldFrom = goldC, goldAnim = 1;
  let bellAngle = 0, bellVel = 0, bellGlow = 0, hitMarks = [], needleTrail = [];

  ov._cancel = () => {
    done = true;
    ending = true;
    clearTimers();
    cancelAnimationFrame(raf);
  };

  function burst(x, y, c, n = 16, speed = 1, gravity = 0.18, shape = 'dot') {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, Math.PI * 2);
      const sp = rnd(1.2, 4.4) * speed;
      parts.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - (shape === 'confetti' ? 2.2 : 1.0),
        life: 1,
        decay: rnd(0.022, 0.042),
        c,
        s: shape === 'chip' ? rnd(3, 6) : rnd(3, 7),
        g: gravity,
        shape,
        rot: rnd(0, 6.28),
        vr: rnd(-0.22, 0.22),
      });
    }
  }
  function ring(x, y, c, r0 = 10, r1 = 68, lw = 4, decay = 0.045) {
    rings.push({ x, y, c, r: r0, r0, r1, lw, life: 1, decay });
  }
  function floater(x, y, t, c = '#fff', scale = 1) {
    floats.push({ x: Math.max(98, Math.min(W - 98, x)), y, t, c, life: 1, scale, vy: -1.35 });
  }
  function screenFlash(color, alpha = 0.32) {
    flashColor = color;
    flashAlpha = Math.max(flashAlpha, alpha);
  }
  function add(n, x, y, label, burstColor = '#ffd23f') {
    combo++;
    const bonus = combo % 8 === 0 ? 1 : 0;
    score += n + bonus;
    const text = (label || ('+' + n)) + (bonus ? ' COMBO +1' : '');
    floater(x, y, text, bonus ? '#ffe066' : '#fff', bonus || n >= 2 ? 1.18 : 1);
    burst(x, y, burstColor, n >= 2 ? 18 : 12, n >= 2 ? 1.15 : 0.95);
    if (n >= 2) ring(x, y, '#ffd23f', 12, 62, 5, 0.05);
  }
  function hurt(x, y, label) {
    combo = 0;
    lives = Math.max(0, lives - 1);
    shake = 14;
    screenFlash('#ff3b30', 0.38);
    floater(x, y, label, '#ff6b6b', 1.2);
    burst(x, y, '#ff5d5d', 22, 1.2);
    ring(x, y, '#ff5d5d', 14, 82, 5, 0.04);
    if (lives <= 0) {
      ending = true;
      later(finish, 520);
    }
  }

  function newRound() {
    round++;
    pads = [...MEM];
    for (let i = pads.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = pads[i]; pads[i] = pads[j]; pads[j] = tmp;
    }
    seq = Array.from({ length: round + 2 }, () => Math.floor(Math.random() * 9));
    seqShow = performance.now();
    seqIdx = 0;
    roundLocked = false;
    prevActivePad = -1;
    padAnims = Array(9).fill(null);
  }
  if (game.id === 'memory') newRound();

  function finish() {
    if (done) return;
    done = true;
    ending = true;
    clearTimers();
    cancelAnimationFrame(raf);
    const tier = miniTierForScore(game, score);
    const gems = MINI_GEM_TIERS[tier];
    ov.querySelector('.mini-card').innerHTML = `<div class="mini-result"><div class="mini-big">${['[[ico:scared]]', '[[ico:medal-bronze]]', '[[ico:medal-silver]]', '[[ico:medal-gold]]'][tier]}</div><h2>${game.name}</h2><p>Score <b>${score}</b> · ${['No tier', 'BRONZE', 'SILVER', 'GOLD'][tier]}</p><p class="mini-gems">${gems ? `+${gems} [[ico:gem]]` : 'No gems — ad retry or tomorrow'}</p><button class="ctl-btn primary" id="miniDone" type="button">CLAIM</button></div>`;
    ov.querySelector('#miniDone').onclick = () => {
      ov.classList.remove('open');
      if (onFinish) onFinish({ score, tier, gems });
    };
  }
  ov.querySelector('#miniQuit').onclick = () => {
    if (done) return;
    score = Math.min(score, game.tiers[0] - 1);
    finish();
  };

  function ptr(e) {
    const r = cv.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * W) / r.width, y: ((e.clientY - r.top) * H) / r.height };
  }

  function bellPhase() {
    const t = ((needle % 2) + 2) % 2;
    return t < 1 ? t : 2 - t;
  }

  cv.addEventListener('pointerdown', (e) => {
    if (done || ending) return;
    const p = ptr(e);
    const now = performance.now();

    if (game.id === 'whack') {
      mallet = { x: p.x, y: p.y, t: 0, hitType: 'miss' };
      // Hit-test front-to-back so overlapping front moles win
      const hitList = [...items].sort((a, b) => b.y - a.y);
      let hit = null;
      for (const it of hitList) {
        const rise = it.rise || 0;
        const hw = 48 * it.hole.sc;
        const top = it.y - 102 * it.hole.sc * rise;
        if (!it.hitAt && rise > 0.35 && Math.abs(p.x - it.x) < hw && p.y > top && p.y < it.y + 18) {
          hit = it;
          break;
        }
      }
      if (hit) {
        hit.hitAt = now;
        const hx = hit.x, hy = hit.y - 54 * hit.hole.sc;
        if (hit.bomb) {
          mallet.hitType = 'bomb';
          score = Math.max(0, score - 4);
          freezeUntil = now + 70;
          hurt(hx, hy - 16, '[[ico:bomb]] -4');
          burst(hx, hy, '#ff9800', 26, 1.4, 0.14);
          burst(hx, hy, '#333', 14, 1.1, -0.04);
          screenFlash('#ff7b00', 0.45);
        } else if (hit.gold) {
          mallet.hitType = 'gold';
          freezeUntil = now + 45;
          shake = Math.max(shake, 7);
          add(3, hx, hy - 22, '[[ico:crown]] +3', '#ffe066');
          screenFlash('#ffe066', 0.22);
          stars.push({ x: hx, y: hy, r: 10, maxR: 58, life: 1, c: '#ffe066', rot: rnd(0, 6) });
          burst(hx, hit.y - 4, '#8b5a2b', 10, 0.85, 0.25, 'chip');
        } else {
          mallet.hitType = 'hit';
          shake = Math.max(shake, 4);
          add(1, hx, hy - 22, '+1');
          stars.push({ x: hx, y: hy, r: 8, maxR: 42, life: 1, c: '#fff3a1', rot: rnd(0, 6) });
          burst(hx, hit.y - 4, '#8b5a2b', 8, 0.75, 0.25, 'chip');
        }
      } else {
        combo = 0;
        burst(p.x, p.y, '#9cd86b', 6, 0.45, 0.16);
      }
    } else if (game.id === 'knife' && stab <= 0) {
      stab = 0.0001;
      stabX = knifeX;
      const res = knifeCheckHitPixel(knifeX);
      stabY = res.y;
      stabHit = res.hit;
      stabPerfect = res.perfect;
      stabImpacted = false;
      stabFingerIdx = res.fingerIdx;
    } else if (game.id === 'bell') {
      if (goldAnim < 0.45) return; // ignore spam during slide transition
      const ge = 1 - Math.pow(1 - goldAnim, 3);
      const gcNow = goldFrom + (goldC - goldFrom) * ge;
      const ph = bellPhase();
      const d = Math.abs(ph - gcNow);
      const ang = Math.PI * (1.12 + 0.76 * ph);
      const mx = W / 2 + Math.cos(ang) * 154;
      const my = 320 + Math.sin(ang) * 154;
      let kind = 'miss';
      if (d < 0.032) {
        kind = 'gold';
        bellVel = 11.5 * (Math.random() < 0.5 ? -1 : 1);
        bellGlow = 1;
        freezeUntil = now + 38;
        shake = Math.max(shake, 6);
        add(2, W / 2, 232, '[[ico:bell]] GOLD +2', '#ffe066');
        ring(W / 2, 336, '#ffd23f', 36, 175, 6, 0.032);
        ring(W / 2, 336, '#fff3b0', 22, 130, 4, 0.042);
        burst(W / 2, 286, '#ffd23f', 20, 1.25, 0.14, 'confetti');
        screenFlash('#ffe066', 0.22);
      } else if (d < 0.09) {
        kind = 'silver';
        bellVel = 7.2 * (Math.random() < 0.5 ? -1 : 1);
        bellGlow = 0.65;
        add(1, W / 2, 236, 'SILVER +1', '#e0ecff');
        ring(W / 2, 336, '#dbeafe', 32, 135, 4, 0.042);
      } else {
        combo = 0;
        score = Math.max(0, score - 1);
        bellVel = 2.6 * (Math.random() < 0.5 ? -1 : 1);
        floater(W / 2, 236, 'MISS -1', '#ff6b6b', 1.05);
        burst(mx, my, '#ff6b6b', 10, 0.7);
        shake = Math.max(shake, 6);
      }
      hitMarks.push({ ph, kind, life: 1 });
      if (hitMarks.length > 5) hitMarks.shift();
      goldFrom = goldC;
      let ng = rnd(0.14, 0.86);
      if (Math.abs(ng - goldC) < 0.26) ng = goldC < 0.5 ? rnd(0.62, 0.86) : rnd(0.14, 0.38);
      goldC = ng;
      goldAnim = 0;
    } else if (game.id === 'memory') {
      const showMs = 520;
      const showing = now - seqShow < seq.length * showMs + 320;
      if (showing || roundLocked) return;
      // Strict hit-test inside actual tile bounds (no margin/header mis-taps)
      let pad = -1;
      for (let i = 0; i < 9; i++) {
        const px = MEM_X(i), py = MEM_Y(i);
        if (Math.abs(p.x - px) <= MEM_S / 2 && Math.abs(p.y - py) <= MEM_S / 2) {
          pad = i;
          break;
        }
      }
      if (pad < 0) return;
      const px = MEM_X(pad), py = MEM_Y(pad);
      if (pad === seq[seqIdx]) {
        padAnims[pad] = { kind: 'ok', t: now };
        seqIdx++;
        ring(px, py, '#7CFC00', 22, 76, 5, 0.055);
        burst(px, py, '#7CFC00', 10, 0.8);
        if (seqIdx >= seq.length) {
          roundLocked = true;
          score = round;
          clearBanner = { text: `ROUND ${round} CLEAR!`, t: now };
          burst(W / 2, H * 0.42, '#ffd23f', 26, 1.35, 0.14, 'confetti');
          burst(W / 2, H * 0.42, '#ff6b9d', 16, 1.15, 0.14, 'confetti');
          burst(W / 2, H * 0.42, '#7ef9ff', 14, 1.15, 0.14, 'confetti');
          later(() => { clearBanner = null; newRound(); }, 820);
        }
      } else {
        roundLocked = true;
        padAnims[pad] = { kind: 'bad', t: now };
        hurt(px, py - 10, '[[ico:x]] WRONG');
        if (lives > 0) later(newRound, 700);
      }
    }
  });

  let stabFingerIdx = -1;

  function drawImg(n, x, y, w, h, rot = 0, sx = 1, sy = 1) {
    const im = A[n];
    if (!im || !im.complete || !im.naturalWidth) return false;
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
    ctx.drawImage(im, -w / 2, -h / 2, w, h);
    ctx.restore();
    return true;
  }

  function drawBgCover(im) {
    if (im && im.complete && im.naturalWidth) {
      const s = Math.max(W / im.naturalWidth, H / im.naturalHeight);
      ctx.drawImage(im, (W - im.naturalWidth * s) / 2, (H - im.naturalHeight * s) / 2, im.naturalWidth * s, im.naturalHeight * s);
    } else {
      ctx.fillStyle = '#3a2410';
      ctx.fillRect(0, 0, W, H);
    }
  }

  function bg(now) {
    const im = game.bg && A[game.bg];
    drawBgCover(im);
    // Atmospheric overlay tailored per scene
    if (game.id === 'knife') {
      const pulse = 0.08 + Math.sin(now / 650) * 0.025 + Math.sin(now / 210) * 0.01;
      const lg = ctx.createRadialGradient(W / 2, 270, 60, W / 2, 290, 360);
      lg.addColorStop(0, `rgba(255,215,130,${pulse})`);
      lg.addColorStop(0.65, 'rgba(0,0,0,0)');
      lg.addColorStop(1, 'rgba(18,7,2,0.48)');
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, W, H);
      // Warm drifting dust motes
      for (let i = 0; i < 12; i++) {
        const x = (i * 83 + now * 0.012 * (1 + (i % 3) * 0.4)) % W;
        const y = (i * 59 + Math.sin(now / 1200 + i) * 20 + H) % H;
        ctx.fillStyle = `rgba(255,230,170,${0.25 + 0.2 * Math.sin(now / 500 + i)})`;
        ctx.beginPath();
        ctx.arc(x, y, 1.5 + (i % 2), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (game.id === 'whack') {
      // Soft sunlight shimmer + drifting garden pollen
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, 'rgba(255,250,200,0.08)');
      g.addColorStop(0.45, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(20,40,10,0.16)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 12; i++) {
        const x = (i * 91 + now * 0.016 * (1 + (i % 3) * 0.3)) % W;
        const y = (i * 53 + Math.sin(now / 800 + i * 1.7) * 18 + H) % H;
        ctx.fillStyle = `rgba(255,250,180,${0.32 + 0.25 * Math.sin(now / 420 + i)})`;
        ctx.beginPath();
        ctx.arc(x, y, 1.8 + (i % 2) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Carnival lights vignette + gentle bokeh sparkles
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, 'rgba(25,10,40,0.20)');
      g.addColorStop(0.5, 'rgba(0,0,0,0.06)');
      g.addColorStop(1, 'rgba(30,10,5,0.34)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 14; i++) {
        const x = (i * 97 + now * 0.018 * (1 + (i % 3) * 0.4)) % W;
        const y = (i * 61 + Math.sin(now / 700 + i) * 14 + H) % H;
        const a = 0.28 + 0.35 * Math.abs(Math.sin(now / 520 + i * 1.3));
        ctx.fillStyle = i % 3 === 0 ? `rgba(255,220,120,${a})` : `rgba(255,190,220,${a * 0.8})`;
        ctx.beginPath();
        ctx.arc(x, y, 2 + (i % 2), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function frame(now) {
    if (done) return;
    const rawDt = Math.min(50, now - (last || now));
    last = now;
    const dt = now < freezeUntil ? rawDt * 0.12 : rawDt;

    const left = Math.max(0, dur - (now - t0));
    const scoreTxt = '[[ico:star]] ' + score;
    const comboTxt = combo >= 3 ? `[[ico:flame]] x${combo} COMBO` : '';
    const livesTxt = '[[ico:heart]]'.repeat(Math.max(0, lives)) + '[[ico:heart-black]]'.repeat(3 - Math.max(0, lives));
    const timeTxt = '[[ico:timer]] ' + Math.ceil(left / 1000) + 's';
    const barW = Math.min(100, (score / game.tiers[2]) * 100) + '%';
    if (scoreTxt !== lastScoreTxt) { elScore.textContent = scoreTxt; lastScoreTxt = scoreTxt; }
    if (comboTxt !== lastComboTxt) { elCombo.textContent = comboTxt; lastComboTxt = comboTxt; }
    if (livesTxt !== lastLivesTxt) { elLives.textContent = livesTxt; lastLivesTxt = livesTxt; }
    if (timeTxt !== lastTimeTxt) { elTime.textContent = timeTxt; lastTimeTxt = timeTxt; }
    if (barW !== lastBarW) { elBar.style.width = barW; lastBarW = barW; }

    if (left <= 0) {
      ending = true;
      finish();
      return;
    }

    ctx.save();
    if (shake > 0) {
      ctx.translate(rnd(-shake, shake), rnd(-shake, shake));
      shake *= 0.84;
      if (shake < 0.4) shake = 0;
    }

    bg(now);
    const ramp = 1 + (1 - left / dur) * 0.65;

    // ─── WHACK-A-MOLE ──────────────────────────────────────────────
    if (game.id === 'whack') {
      if (!ending && now > spawnAt) {
        spawnAt = now + rnd(330, 600) / diff / ramp;
        const hIdx = Math.floor(rnd(0, WHACK_HOLES.length));
        const h = WHACK_HOLES[hIdx];
        if (!items.some((i) => i.hIdx === hIdx)) {
          const r = Math.random();
          const bomb = r < 0.2;
          const gold = !bomb && r < 0.32;
          items.push({
            hIdx, hole: h, x: h.x, y: h.y,
            bomb, gold, born: now,
            life: rnd(960, 1280) / diff / ramp,
            rise: 0,
            hitAt: 0,
          });
        }
      }
      items = items.filter((i) => now - i.born < i.life + 320 && !(i.hitAt && now - i.hitAt > 340));
      items.sort((a, b) => a.y - b.y);
      const gardenIm = A['bg-garden'];

      for (const it of items) {
        const h = it.hole;
        const age = now - it.born;
        let r;
        if (it.hitAt) r = Math.max(0.45, 1 - Math.max(0, (now - it.hitAt - 160) / 180));
        else if (age < 190) {
          const t = age / 190;
          r = 1 + 2.3 * Math.pow(t - 1, 3) + 1.3 * Math.pow(t - 1, 2); // spring overshoot
        } else if (age > it.life - 230) {
          const t = Math.max(0, (it.life - age) / 230);
          r = t * t;
        } else r = 1;
        it.rise = Math.max(0, Math.min(1.14, r));

        // Squash & stretch during pop-in and hit
        const popStretch = !it.hitAt && age < 190 ? 1 + (1 - age / 190) * 0.16 : 1;
        const hitProg = it.hitAt ? Math.min(1, (now - it.hitAt) / 280) : 0;
        const sx = it.hitAt ? 1 + Math.sin(hitProg * Math.PI) * 0.28 : 1 / Math.sqrt(popStretch);
        const sy = it.hitAt ? 1 - Math.sin(hitProg * Math.PI) * 0.36 : popStretch;
        const wob = it.hitAt
          ? Math.sin(now / 26) * 0.16 * (1 - hitProg * 0.5)
          : Math.sin(now / 150 + it.hIdx * 1.4) * 0.05;

        // Aura glow behind gold/bomb moles
        if (it.rise > 0.35 && !it.hitAt) {
          if (it.gold) {
            ctx.save();
            ctx.translate(it.x, it.y - 44 * h.sc * it.rise);
            ctx.rotate(now / 520);
            drawStarburst(ctx, 0, 0, 26 * h.sc, 48 * h.sc, 8, 'rgba(255,220,80,0.34)', null);
            ctx.restore();
          } else if (it.bomb) {
            const p = 0.25 + 0.18 * Math.sin(now / 85);
            ctx.fillStyle = `rgba(255,70,40,${p})`;
            ctx.beginPath();
            ctx.ellipse(it.x, it.y - 38 * h.sc * it.rise, 42 * h.sc, 42 * h.sc, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Clip mole cleanly inside the painted dirt hole opening
        const sprite = it.hitAt && !it.bomb ? 'mole-dizzy' : it.bomb ? 'mole-bomb' : it.gold ? 'mole-gold' : 'mole';
        const mw = (it.bomb ? 80 : 94) * h.sc;
        const mh = mw * (it.bomb ? 1.15 : 0.96);
        const my = h.botY + 34 * h.sc - 78 * h.sc * it.rise;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(h.x - h.rx * 1.8, 0);
        ctx.lineTo(h.x + h.rx * 1.8, 0);
        ctx.lineTo(h.x + h.rx * 1.8, h.y + h.ry * 0.45);
        ctx.ellipse(h.x, h.y + h.ry * 0.05, h.rx * 1.25, h.ry * 0.95, 0, 0, Math.PI, false);
        ctx.closePath();
        ctx.clip();
        drawImg(sprite, it.x, my, mw, mh, wob, sx, sy);
        ctx.restore();

        // Composite the real painted front dirt rim of bg-garden.webp over mole base
        if (gardenIm && gardenIm.complete && gardenIm.naturalWidth) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(h.x - h.rx * 1.65, h.botY + 34);
          ctx.lineTo(h.x - h.rx * 1.65, h.y + h.ry * 0.15);
          ctx.ellipse(h.x, h.y + h.ry * 0.05, h.rx * 1.18, h.ry * 0.90, 0, Math.PI, 0, true);
          ctx.lineTo(h.x + h.rx * 1.65, h.y + h.ry * 0.15);
          ctx.lineTo(h.x + h.rx * 1.65, h.botY + 34);
          ctx.closePath();
          ctx.clip();
          drawBgCover(gardenIm);
          ctx.restore();
        }

        // Fuse sparks on bomb moles / glitter on gold moles
        if (it.bomb && it.rise > 0.65 && !it.hitAt && Math.random() < 0.55) {
          parts.push({ x: it.x + 19 * h.sc, y: my - mh * 0.42, vx: rnd(-1.2, 1.2), vy: rnd(-2.4, -0.6), life: 0.5, decay: 0.045, c: Math.random() < 0.5 ? '#ffb347' : '#ffe066', s: rnd(2.2, 4.2), g: 0.08, shape: 'dot' });
        }
        if (it.gold && it.rise > 0.6 && !it.hitAt && Math.random() < 0.35) {
          parts.push({ x: it.x + rnd(-26, 26) * h.sc, y: my - rnd(10, 42) * h.sc, vx: rnd(-0.3, 0.3), vy: rnd(-1.2, -0.4), life: 0.65, decay: 0.03, c: '#ffe066', s: rnd(2.5, 4), g: 0, shape: 'dot' });
        }
      }

      // Animated wooden carnival mallet swing!
      if (mallet) {
        mallet.t += rawDt / 270;
        const t = mallet.t;
        if (t >= 1) {
          mallet = null;
        } else {
          // Fast windup (0-.18), slam down (.18-.38), squash hold (.38-.52), rebound (.52-1)
          let ang, lift, sc;
          if (t < 0.18) {
            const u = t / 0.18;
            ang = 0.55 + u * 0.35;
            lift = 24 + u * 18;
            sc = 1.08;
          } else if (t < 0.38) {
            const u = (t - 0.18) / 0.2;
            const e = u * u;
            ang = 0.9 - e * 1.48;
            lift = 42 * (1 - e);
            sc = 1.08 - e * 0.08;
          } else if (t < 0.52) {
            ang = -0.58;
            lift = 0;
            sc = 0.94;
          } else {
            const u = (t - 0.52) / 0.48;
            ang = -0.58 + u * 1.05;
            lift = u * 30;
            sc = 0.94 + u * 0.1;
          }
          const alpha = t > 0.7 ? Math.max(0, 1 - (t - 0.7) / 0.3) : 1;
          // Shadow
          ctx.save();
          ctx.globalAlpha = alpha * 0.32;
          ctx.fillStyle = '#1d1206';
          ctx.beginPath();
          ctx.ellipse(mallet.x + 8, mallet.y + 8, 28, 12, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          // Mallet sprite pivoted near handle bottom
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(mallet.x + 48, mallet.y + 42 - lift);
          ctx.rotate(ang);
          ctx.scale(sc, sc);
          drawImg('mallet', -36, -36, 98, 98, 0);
          ctx.restore();
        }
      }
    }

    // ─── MEMORY SEQUENCE ───────────────────────────────────────────
    else if (game.id === 'memory') {
      const showMs = 520;
      const elapsed = now - seqShow;
      const showing = elapsed < seq.length * showMs + 320;
      const rawStep = Math.floor(elapsed / showMs);
      const stepPhase = (elapsed % showMs) / showMs;
      const active = showing && rawStep >= 0 && rawStep < seq.length && stepPhase < 0.8 ? seq[rawStep] : -1;
      if (showing && active >= 0 && active !== prevActivePad) {
        prevActivePad = active;
        ring(MEM_X(active), MEM_Y(active), '#ffd23f', 30, 82, 5, 0.048);
        burst(MEM_X(active), MEM_Y(active) - 18, '#ffe066', 7, 0.65, 0.04);
      }

      for (let i = 0; i < 9; i++) {
        const cx = MEM_X(i), cy = MEM_Y(i);
        const on = i === active;
        const pa = padAnims[i];
        let pop = 1, offY = 0, shakeX = 0, borderC = '#5b3a12', fillC = 'rgba(255,248,234,0.92)', glowC = null;

        if (clearBanner) {
          const wave = Math.sin(((now - clearBanner.t) / 140) - i * 0.55);
          offY = -Math.max(0, wave) * 12;
          pop = 1 + Math.max(0, wave) * 0.08;
          borderC = '#ffd23f';
        } else if (on) {
          const bounce = Math.sin(Math.min(1, stepPhase / 0.8) * Math.PI);
          pop = 1 + bounce * 0.13;
          offY = -bounce * 9;
          fillC = 'rgba(255,222,90,0.97)';
          borderC = '#ff8c00';
          glowC = 'rgba(255,210,63,0.55)';
        } else if (pa) {
          const u = (now - pa.t) / 360;
          if (u < 1) {
            if (pa.kind === 'ok') {
              pop = 0.92 + Math.sin(u * Math.PI) * 0.16;
              fillC = 'rgba(220,255,195,0.96)';
              borderC = '#2ea043';
              glowC = 'rgba(124,252,0,0.4)';
            } else {
              shakeX = Math.sin(u * Math.PI * 6) * 8 * (1 - u);
              fillC = 'rgba(255,205,200,0.96)';
              borderC = '#d63c30';
              glowC = 'rgba(255,70,70,0.4)';
            }
          } else {
            padAnims[i] = null;
          }
        }

        const sz = MEM_S * pop;
        ctx.save();
        ctx.translate(cx + shakeX, cy + offY);
        // Subtle idle dim during watch phase so active tile pops clearly
        if (showing && !on) ctx.globalAlpha = 0.78;
        // Drop shadow
        ctx.fillStyle = 'rgba(35,16,4,0.34)';
        drawRoundedRect(ctx, -sz / 2, -sz / 2 + 7, sz, sz, 20);
        ctx.fill();
        if (glowC) {
          ctx.fillStyle = glowC;
          drawRoundedRect(ctx, -sz / 2 - 6, -sz / 2 - 6, sz + 12, sz + 12, 24);
          ctx.fill();
        }
        // Card body + beveled highlight
        ctx.fillStyle = fillC;
        ctx.strokeStyle = borderC;
        ctx.lineWidth = on || pa ? 6 : 4;
        drawRoundedRect(ctx, -sz / 2, -sz / 2, sz, sz, 20);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        drawRoundedRect(ctx, -sz / 2 + 8, -sz / 2 + 7, sz - 16, 14, 7);
        ctx.fill();

        const sprSize = sz * (on ? 0.80 : 0.74);
        const tilt = on ? Math.sin(now / 65) * 0.08 : Math.sin(now / 950 + i) * 0.025;
        drawImg(pads[i], 0, 2, sprSize, sprSize, tilt);
        ctx.restore();
      }

      // Header pill + progress pips
      ctx.save();
      ctx.fillStyle = 'rgba(65,36,12,0.82)';
      drawRoundedRect(ctx, 72, 24, W - 144, 52, 26);
      ctx.fill();
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#fff8ea';
      ctx.font = '900 22px Nunito,sans-serif';
      ctx.textAlign = 'center';
      const label = clearBanner ? `[[ico:party]] ROUND ${round}!` : showing ? '[[ico:eye]] WATCH THE ORDER' : `[[ico:tap]] TAP ${seqIdx + 1} / ${seq.length}`;
      ctx.fillText(iconTokenText(label), W / 2, 57);
      ctx.restore();

      // Sequence progress pips
      const pipGap = Math.min(20, (W - 96) / Math.max(1, seq.length));
      const pipStart = W / 2 - ((seq.length - 1) * pipGap) / 2;
      for (let k = 0; k < seq.length; k++) {
        const px = pipStart + k * pipGap;
        const filled = showing ? k <= rawStep : k < seqIdx;
        ctx.fillStyle = filled ? '#ffd23f' : 'rgba(255,248,234,0.45)';
        ctx.strokeStyle = '#3a1c00';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, 94, filled ? 6.5 : 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      if (clearBanner) {
        const u = Math.min(1, (now - clearBanner.t) / 300);
        const sc = 1 + Math.sin(u * Math.PI) * 0.25;
        ctx.save();
        ctx.translate(W / 2, H / 2);
        ctx.scale(sc, sc);
        ctx.font = '900 38px Bungee,Nunito,sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#3a1c00';
        ctx.lineWidth = 9;
        ctx.strokeText(iconTokenText(clearBanner.text), 0, 0);
        ctx.fillStyle = '#ffe066';
        ctx.fillText(iconTokenText(clearBanner.text), 0, 0);
        ctx.restore();
      }
    }

    // ─── KNIFE BETWEEN FINGERS ─────────────────────────────────────
    else if (game.id === 'knife') {
      // Permanent carved wood nicks (drawn behind hand shadow/knife)
      for (let i = 0; i < nicks.length; i++) {
        const nk = nicks[i];
        const ageAlpha = Math.max(0.35, 1 - (nicks.length - 1 - i) * 0.032);
        drawWoodNick(ctx, nk.x, nk.y, ageAlpha);
      }

      // Advance hand flinch & nervous tremble on high combo
      if (flinch > 0) flinch = Math.max(0, flinch - dt / 430);
      if (handRecoil > 0) handRecoil = Math.max(0, handRecoil - dt / 280);
      if (stabGlow > 0) stabGlow = Math.max(0, stabGlow - dt / 360);

      const tense = combo >= 3 && !stabHit;
      const trembleX = tense ? Math.sin(now / 26) * Math.min(2.6, 0.7 + combo * 0.16) : 0;
      const trembleY = tense ? Math.cos(now / 31) * 0.8 : 0;
      if (tense && now > comboSweatAt) {
        comboSweatAt = now + 420;
        const sx = KNIFE_HAND_RECT.x + rnd(55, 250);
        parts.push({ x: sx, y: 240, vx: rnd(-1.4, 1.4), vy: rnd(-2.8, -1.3), life: 0.7, decay: 0.03, c: '#8ee6ff', s: rnd(2.8, 4.4), g: 0.18, shape: 'dot' });
      }

      const breathe = 1 + Math.sin(now / 950) * 0.005;
      const recoilY = Math.sin(handRecoil * Math.PI) * 14;
      const fx = Math.sin(flinch * Math.PI) * 11 * flinchDir + trembleX;
      const fy = recoilY + trembleY;
      const fr = Math.sin(flinch * Math.PI) * 0.036 * flinchDir;
      const hsx = breathe * (1 + Math.sin(handRecoil * Math.PI) * 0.025);
      const hsy = breathe * (1 - Math.sin(handRecoil * Math.PI) * 0.045);

      const hcx = KNIFE_HAND_RECT.x + KNIFE_HAND_RECT.w / 2;
      const hcy = KNIFE_HAND_RECT.y + KNIFE_HAND_RECT.h / 2;

      // Grounded shadow beneath the splayed hand (cached silhouette, zero per-frame blur cost)
      if (handShadowCanvas) {
        ctx.save();
        ctx.translate(hcx + fx + 8, hcy + fy + 10);
        ctx.rotate(fr);
        ctx.scale(hsx, hsy);
        ctx.globalAlpha = 0.28;
        ctx.drawImage(handShadowCanvas, -KNIFE_HAND_RECT.w / 2 - 6, -KNIFE_HAND_RECT.h / 2 - 6, KNIFE_HAND_RECT.w + 12, KNIFE_HAND_RECT.h + 12);
        ctx.restore();
      }

      // Main straight-on splayed hand sprite + band-aids locked to hand transform
      ctx.save();
      ctx.translate(hcx + fx, hcy + fy);
      ctx.rotate(fr);
      ctx.scale(hsx, hsy);
      drawImg('knife-hand', 0, 0, KNIFE_HAND_RECT.w, KNIFE_HAND_RECT.h, 0);
      for (const b of bandaids) {
        drawBandaid(ctx, b.bx - hcx, b.by - hcy, b.brot);
      }
      ctx.restore();

      // Faint decorative chalk guideline showing the sweep arc
      ctx.save();
      ctx.strokeStyle = 'rgba(255,236,185,0.18)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 7]);
      ctx.beginPath();
      for (let x = 28; x <= 392; x += 6) {
        const y = knifeStabY(x);
        if (x === 28) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // Update horizontal sweep when idle
      if (stab <= 0 && !ending) {
        const spd = 0.142 * diff * ramp * (1 + score * 0.012);
        knifeX += knifeDir * dt * spd;
        if (knifeX >= 390) { knifeX = 390; knifeDir = -1; }
        if (knifeX <= 30) { knifeX = 30; knifeDir = 1; }
      }

      // Compute 4-phase stab animation
      const curX = stab > 0 ? stabX : knifeX;
      const curTargetY = stab > 0 ? stabY : knifeStabY(knifeX);
      let plunge = 0, knifeTilt = Math.sin(now / 130) * 0.045 + knifeDir * 0.06, knifeSc = 1.15;
      let embedClip = 0, trailAlpha = 0, sheenProg = -1;

      if (stab > 0) {
        stab += rawDt / 360;
        const t = Math.min(1, stab);
        if (t < 0.13) {
          // 1. Anticipation lift & tilt back
          const u = t / 0.13;
          plunge = -0.14 * Math.sin(u * Math.PI * 0.5);
          knifeTilt = -knifeDir * 0.14 * u;
          knifeSc = 1.15 + u * 0.12;
        } else if (t < 0.31) {
          // 2. Blazing downward plunge with motion streak
          const u = (t - 0.13) / 0.18;
          const e = u * u;
          plunge = -0.14 + 1.14 * e;
          knifeTilt = -knifeDir * 0.14 * (1 - e);
          knifeSc = 1.27 - e * 0.31;
          trailAlpha = Math.sin(u * Math.PI) * 0.72;
        } else if (t < 0.65) {
          // 3. Embedded impact hold + decaying metallic twang
          const u = (t - 0.31) / 0.34;
          plunge = 1;
          knifeSc = 0.96;
          embedClip = stabHit ? 0 : 12;
          knifeTilt = Math.sin(u * Math.PI * 7) * 0.13 * (1 - u);
          if (!stabImpacted) {
            stabImpacted = true;
            if (stabHit) {
              flinch = 1;
              handRecoil = 1;
              flinchDir = stabX < W / 2 ? 1 : -1;
              freezeUntil = now + 55;
              hurt(stabX, stabY - 26, '[[ico:x]] FINGER!');
              stars.push({ x: stabX, y: stabY, r: 10, maxR: 54, life: 1, c: '#ff6b6b', rot: rnd(0, 6) });
              const f = KNIFE_FINGERS[stabFingerIdx];
              if (f && !bandaids.some((b) => b.name === f.name)) {
                bandaids.push({ ...f });
              }
            } else {
              shake = Math.max(shake, stabPerfect ? 5.5 : 3.5);
              stabGlow = 1;
              nicks.push({ x: stabX, y: stabY });
              if (nicks.length > 22) nicks.shift();
              ring(stabX, stabY, stabPerfect ? '#ffe066' : '#f3d29b', 8, stabPerfect ? 50 : 34, 4, 0.055);
              burst(stabX, stabY, '#c98e52', stabPerfect ? 14 : 9, 0.95, 0.24, 'chip');
              burst(stabX, stabY, '#f7e1b5', 6, 0.6, -0.02, 'dot');
              if (stabPerfect) {
                stars.push({ x: stabX, y: stabY - 4, r: 7, maxR: 38, life: 1, c: '#ffe066', rot: rnd(0, 6) });
                add(2, stabX, stabY - 58, '[[ico:target]] PERFECT +2', '#ffe066');
              } else {
                add(1, stabX, stabY - 54, '+1', '#ffe9a8');
              }
            }
          }
        } else {
          // 4. Snappy pull-out rebound + steel glint sweep
          const u = (t - 0.65) / 0.35;
          const e = 1 - Math.pow(1 - u, 2.2);
          plunge = 1 - e;
          knifeSc = 0.96 + e * 0.19;
          knifeTilt = knifeDir * 0.06 * e;
          sheenProg = u;
        }
        if (t >= 1) {
          stab = 0;
          stabHit = false;
          stabPerfect = false;
          stabImpacted = false;
        }
      }

      // Dynamic drop shadow directly on the wood where the blade lands
      const hoverDist = Math.max(0, 1 - plunge);
      const shR = 7 + hoverDist * 16;
      const shAlpha = 0.18 + (1 - hoverDist) * 0.32;
      ctx.save();
      ctx.fillStyle = `rgba(20,8,2,${shAlpha})`;
      ctx.beginPath();
      ctx.ellipse(curX + hoverDist * 11, curTargetY + hoverDist * 10, shR, shR * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Subtle landing reticle directly beneath tip so player reads gap alignment cleanly
      ctx.save();
      const retAlpha = stab > 0 ? 0.12 : 0.48 + 0.2 * Math.sin(now / 150);
      ctx.strokeStyle = stabGlow > 0.2 && !stabHit ? `rgba(255,220,90,${0.75 * stabGlow})` : `rgba(255,245,215,${retAlpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(curX, curTargetY, 6 + hoverDist * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `rgba(255,245,215,${retAlpha})`;
      ctx.beginPath();
      ctx.arc(curX, curTargetY, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Vertical metallic motion-blur streak during plunge
      const tipY = curTargetY - hoverDist * 50 + embedClip;
      const kw = 38 * knifeSc;
      const kh = 112 * knifeSc;
      if (trailAlpha > 0.02) {
        const tg = ctx.createLinearGradient(curX, tipY - 115, curX, tipY);
        tg.addColorStop(0, 'rgba(255,255,255,0)');
        tg.addColorStop(0.6, `rgba(235,245,255,${trailAlpha * 0.65})`);
        tg.addColorStop(1, `rgba(255,240,180,${trailAlpha})`);
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.moveTo(curX - 15, tipY - 110);
        ctx.lineTo(curX + 15, tipY - 110);
        ctx.lineTo(curX + 5, tipY);
        ctx.lineTo(curX - 5, tipY);
        ctx.closePath();
        ctx.fill();
      }

      // Draw knife sprite with blade tip pivoted right at (curX, tipY), clipped at wood surface when embedded!
      ctx.save();
      if (embedClip > 0) {
        ctx.beginPath();
        ctx.rect(0, 0, W, curTargetY + 2);
        ctx.clip();
      }
      ctx.translate(curX, tipY);
      ctx.rotate(knifeTilt);
      drawImg('knife', 0, -kh / 2, kw, kh, 0);
      // Sweeping metallic glint on pull-out
      if (sheenProg >= 0 && sheenProg < 0.75) {
        const gy = -kh * (0.12 + sheenProg * 0.55);
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = `rgba(255,255,230,${(1 - sheenProg / 0.75) * 0.65})`;
        ctx.beginPath();
        ctx.ellipse(0, gy, kw * 0.24, 9, -0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Grounded bottom prompt pill
      ctx.save();
      ctx.fillStyle = 'rgba(38,16,5,0.78)';
      drawRoundedRect(ctx, 44, H - 48, W - 88, 34, 17);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,215,130,0.65)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#fff5dc';
      ctx.font = '900 17px Nunito,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TAP TO STAB IN THE GAPS!', W / 2, H - 25);
      ctx.restore();
    }

    // ─── GOLDEN BELL ───────────────────────────────────────────────
    else if (game.id === 'bell') {
      needle += (dt / 1900) * diff * ramp;
      const ph = bellPhase();
      needleTrail.push({ ph, age: 0 });
      needleTrail = needleTrail.filter((n) => (n.age += rawDt) < 160);

      if (goldAnim < 1) goldAnim = Math.min(1, goldAnim + rawDt / 360);
      const ge = 1 - Math.pow(1 - goldAnim, 3);
      const gc = goldFrom + (goldC - goldFrom) * ge;

      const cx = W / 2, cy = 320, R = 154;
      const arc = (a) => Math.PI * (1.12 + 0.76 * a);

      // Brass arc backing bezel
      ctx.lineCap = 'round';
      ctx.lineWidth = 50;
      ctx.strokeStyle = '#4d2b07';
      ctx.beginPath(); ctx.arc(cx, cy, R, arc(0), arc(1)); ctx.stroke();
      ctx.lineWidth = 40;
      ctx.strokeStyle = 'rgba(255,248,234,0.92)';
      ctx.beginPath(); ctx.arc(cx, cy, R, arc(0), arc(1)); ctx.stroke();

      // Silver zone
      ctx.strokeStyle = '#b9c8dc';
      ctx.beginPath(); ctx.arc(cx, cy, R, arc(Math.max(0, gc - 0.09)), arc(Math.min(1, gc + 0.09))); ctx.stroke();

      // Gold zone with animated shimmer highlight
      ctx.lineCap = 'butt';
      ctx.strokeStyle = '#8a5a00';
      ctx.lineWidth = 46;
      ctx.beginPath(); ctx.arc(cx, cy, R, arc(Math.max(0, gc - 0.04)), arc(Math.min(1, gc + 0.04))); ctx.stroke();
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 38;
      ctx.beginPath(); ctx.arc(cx, cy, R, arc(Math.max(0, gc - 0.032)), arc(Math.min(1, gc + 0.032))); ctx.stroke();
      const shOffset = Math.sin(now / 260) * 0.018;
      ctx.strokeStyle = '#fff5b0';
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(cx, cy, R - 10, arc(Math.max(0, gc - 0.012 + shOffset)), arc(Math.min(1, gc + 0.012 + shOffset))); ctx.stroke();

      // Center sweet-spot notch
      ctx.strokeStyle = '#ff6d00';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(cx, cy, R, arc(Math.max(0, gc - 0.006)), arc(Math.min(1, gc + 0.006))); ctx.stroke();

      // Brief hit markers on arc so player reads accuracy
      hitMarks = hitMarks.filter((m) => (m.life -= rawDt / 950) > 0);
      for (const m of hitMarks) {
        const ma = arc(m.ph);
        const mx = cx + Math.cos(ma) * (R + 28);
        const my = cy + Math.sin(ma) * (R + 28);
        ctx.save();
        ctx.globalAlpha = m.life;
        ctx.fillStyle = m.kind === 'gold' ? '#ffe066' : m.kind === 'silver' ? '#dbeafe' : '#ff5d5d';
        ctx.strokeStyle = '#3a1c00';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(mx, my, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      // Motion ghost trail for needle
      for (const tr of needleTrail) {
        const a = Math.max(0, 1 - tr.age / 160) * 0.25;
        const ta = arc(tr.ph);
        ctx.strokeStyle = `rgba(255,110,80,${a})`;
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ta) * (R - 22), cy + Math.sin(ta) * (R - 22));
        ctx.lineTo(cx + Math.cos(ta) * (R + 22), cy + Math.sin(ta) * (R + 22));
        ctx.stroke();
      }

      // Pointer needle riding cleanly around the meter arc (never clipping bell!)
      const ang = arc(ph);
      const ix = cx + Math.cos(ang) * (R - 28), iy = cy + Math.sin(ang) * (R - 28);
      const ox = cx + Math.cos(ang) * (R + 28), oy = cy + Math.sin(ang) * (R + 28);
      ctx.strokeStyle = '#3a1c00';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ix, iy); ctx.lineTo(ox, oy); ctx.stroke();
      ctx.strokeStyle = '#ff3b30';
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(ix, iy); ctx.lineTo(ox, oy); ctx.stroke();
      ctx.fillStyle = '#ffe066';
      ctx.strokeStyle = '#3a1c00';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Damped harmonic pendulum bell suspended from top ribbon pivot!
      const spring = -42;
      const damp = -4.2;
      const sdt = Math.min(0.032, rawDt / 1000);
      bellVel += (spring * bellAngle + damp * bellVel) * sdt;
      bellAngle += bellVel * sdt;
      if (bellGlow > 0) bellGlow = Math.max(0, bellGlow - rawDt / 480);

      // Decorative wooden hanger beam + brass pivot hook
      ctx.fillStyle = '#6e3d14';
      ctx.strokeStyle = '#2d1604';
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, cx - 54, 248, 108, 14, 7);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd23f';
      ctx.strokeStyle = '#5b3a12';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(cx, 260, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      if (bellGlow > 0.02) {
        const bgGrad = ctx.createRadialGradient(cx, 355, 10, cx, 355, 128);
        bgGrad.addColorStop(0, `rgba(255,228,110,${bellGlow * 0.7})`);
        bgGrad.addColorStop(1, 'rgba(255,228,110,0)');
        ctx.fillStyle = bgGrad;
        ctx.beginPath(); ctx.arc(cx, 355, 128, 0, Math.PI * 2); ctx.fill();
      }
      ctx.save();
      ctx.translate(cx, 260);
      ctx.rotate(bellAngle * 0.14);
      const bsc = 1 + bellGlow * 0.09;
      drawImg('bell', 0, 84, 186 * bsc, 186 * bsc, 0);
      ctx.restore();

      ctx.save();
      ctx.fillStyle = 'rgba(65,36,12,0.82)';
      drawRoundedRect(ctx, 56, H - 56, W - 112, 38, 19);
      ctx.fill();
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#fff5dc';
      ctx.font = '900 20px Nunito,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TAP IN THE GOLD ZONE!', W / 2, H - 30);
      ctx.restore();
    }

    // ─── Shared VFX: rings, starbursts, particles, floaters, flash ───
    rings = rings.filter((rg) => rg.life > 0);
    for (const rg of rings) {
      rg.life -= rg.decay;
      const u = 1 - Math.max(0, rg.life);
      const r = rg.r0 + (rg.r1 - rg.r0) * (1 - Math.pow(1 - u, 3));
      ctx.save();
      ctx.globalAlpha = Math.max(0, rg.life);
      ctx.strokeStyle = rg.c;
      ctx.lineWidth = Math.max(1, rg.lw * rg.life);
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    stars = stars.filter((st) => st.life > 0);
    for (const st of stars) {
      st.life -= 0.055;
      const u = 1 - Math.max(0, st.life);
      const r = st.r + (st.maxR - st.r) * (1 - Math.pow(1 - u, 2));
      ctx.save();
      ctx.globalAlpha = Math.max(0, st.life);
      drawStarburst(ctx, st.x, st.y, r * 0.45, r, 7, st.c, '#3a1c00', st.rot + u * 0.6);
      ctx.restore();
    }

    parts = parts.filter((p) => p.life > 0);
    for (const p of parts) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.g ?? 0.18;
      p.life -= p.decay ?? 0.03;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.c;
      if (p.shape === 'confetti') {
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot || 0) + (1 - p.life) * 10);
        ctx.fillRect(-p.s * 0.7, -p.s * 0.4, p.s * 1.4, p.s * 0.8);
      } else if (p.shape === 'chip') {
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot || 0) + (1 - p.life) * 8);
        ctx.fillRect(-p.s * 0.6, -p.s * 0.3, p.s * 1.2, p.s * 0.6);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    floats = floats.filter((f) => f.life > 0);
    ctx.textAlign = 'center';
    ctx.font = '900 26px Nunito,sans-serif';
    for (const f of floats) {
      f.y += f.vy ?? -1.2;
      f.vy = (f.vy ?? -1.2) * 0.96;
      f.life -= 0.022;
      const pop = f.life > 0.82 ? 1 + (1 - (f.life - 0.82) / 0.18) * 0.22 : 1;
      const totalScale = (f.scale || 1) * pop;
      const halfW = (ctx.measureText(f.t).width * totalScale) / 2 + 8;
      const drawX = Math.max(halfW, Math.min(W - halfW, f.x));
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life * 1.4));
      ctx.translate(drawX, f.y);
      ctx.scale(totalScale, totalScale);
      ctx.strokeStyle = '#3a1c00';
      ctx.lineWidth = 6;
      ctx.strokeText(iconTokenText(f.t), 0, 0);
      ctx.fillStyle = f.c;
      ctx.fillText(iconTokenText(f.t), 0, 0);
      ctx.restore();
    }

    if (flashAlpha > 0.01) {
      ctx.fillStyle = flashColor;
      ctx.globalAlpha = flashAlpha;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
      flashAlpha *= 0.82;
    }

    ctx.restore();
    raf = requestAnimationFrame(frame);
  }

  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.DEV) {
    window.__miniState = () => ({
      score,
      lives,
      combo,
      items: items.map((i) => ({ x: i.x, y: i.y, bomb: !!i.bomb, gold: !!i.gold, dead: !!i.hitAt, rise: i.rise || 0 })),
      seq: [...seq],
      seqIdx,
      round,
      showing: game.id === 'memory' && performance.now() - seqShow < seq.length * 520 + 320,
      roundLocked,
      knifeX,
      stabY: knifeStabY(knifeX),
      bandaids: bandaids.length,
      nicks: nicks.length,
      needle: bellPhase(),
      goldC,
      done,
    });
  }

  raf = requestAnimationFrame(frame);
  return { finish };
}
