// These Hands — Modular Retro-Arcade Combat & Arena VFX Engine
import { iconTokenText } from './uiIcons.js';
// Pooled, bounded, zero-per-frame-allocation canvas VFX with reduced-motion support.

const SPARK_CAP = 72;
const RING_CAP = 20;
const SMEAR_CAP = 10;
const STAMP_CAP = 4;
const AMBIENT_CAP = 24;

// Pre-allocated unit circle lookup for speed-lines (16 rays, zero trig per frame)
const SPEED_RAY_COUNT = 16;
const SPEED_COS = new Float32Array(SPEED_RAY_COUNT);
const SPEED_SIN = new Float32Array(SPEED_RAY_COUNT);
for (let i = 0; i < SPEED_RAY_COUNT; i++) {
  const a = (i / SPEED_RAY_COUNT) * Math.PI * 2 + 0.14;
  SPEED_COS[i] = Math.cos(a);
  SPEED_SIN[i] = Math.sin(a);
}

// World / Stage Group Ambient Themes (12 campaign groups + 2 worlds + fallbacks)
const GROUP_THEMES = [
  // 0: Cozy Corner (warm floating room dust)
  { kind: 'mote', col: '#fff3da', col2: '#fde68a', vx: 6, vy: -10, size: 2.6, alpha: 0.28 },
  // 1: Backyard Bunch (sunlit pollen & leaf flecks)
  { kind: 'petal', col: '#bef264', col2: '#fef08a', vx: 16, vy: 12, size: 3.4, alpha: 0.34 },
  // 2: Fight Club (chalk dust & arena spotlight motes)
  { kind: 'spotlight', col: '#f8fafc', col2: '#fbbf24', vx: 5, vy: -14, size: 3.0, alpha: 0.26 },
  // 3: Castle Guard (torch embers & stone dust)
  { kind: 'ember', col: '#fb923c', col2: '#fde047', vx: 8, vy: -26, size: 2.8, alpha: 0.34 },
  // 4: Graveyard Shift (eerie pale wisps)
  { kind: 'wisp', col: '#a7f3d0', col2: '#c4b5fd', vx: -7, vy: -14, size: 3.6, alpha: 0.30 },
  // 5: Shadow Dojo (drifting sakura petals & lantern motes)
  { kind: 'petal', col: '#fda4af', col2: '#fecdd3', vx: 22, vy: 18, size: 4.0, alpha: 0.38 },
  // 6: Dark Woods (firefly glints & forest spores)
  { kind: 'firefly', col: '#d9f99d', col2: '#4ade80', vx: 9, vy: -8, size: 2.8, alpha: 0.36 },
  // 7: Pharaoh's Tomb (drifting golden sand & tomb glint)
  { kind: 'sand', col: '#fcd34d', col2: '#d97706', vx: 28, vy: 5, size: 2.6, alpha: 0.32 },
  // 8: Mountain Stronghold (crisp wind snow / stone flecks)
  { kind: 'sand', col: '#e2e8f0', col2: '#94a3b8', vx: 32, vy: 14, size: 2.8, alpha: 0.32 },
  // 9: Mech Factory (furnace sparks & steam motes)
  { kind: 'ember', col: '#fbbf24', col2: '#f97316', vx: 10, vy: -34, size: 2.6, alpha: 0.38 },
  // 10: Deep Sea Abyss (bioluminescent rising bubbles)
  { kind: 'bubble', col: '#67e8f9', col2: '#38bdf8', vx: 4, vy: -22, size: 3.5, alpha: 0.32 },
  // 11: Dragon Lair (volcanic embers & ash)
  { kind: 'ember', col: '#ef4444', col2: '#fde047', vx: 12, vy: -42, size: 3.2, alpha: 0.44 },
];

const WORLD_THEMES = [
  // World 0: Asura Realm (demon-court gold & crimson embers)
  { kind: 'ember', col: '#f97316', col2: '#fbbf24', vx: 11, vy: -36, size: 3.3, alpha: 0.42 },
  // World 1: Shadow Verse (cosmic stars & void violet wisps)
  { kind: 'star', col: '#c084fc', col2: '#e9d5ff', vx: -6, vy: -12, size: 3.4, alpha: 0.40 },
];

const ANOMALY_ACCENTS = {
  pinata: { col: '#f472b6', col2: '#fde047' },
  storm: { col: '#38bdf8', col2: '#fef08a' },
  sudden: { col: '#ef4444', col2: '#fca5a5' },
  berserk: { col: '#fb923c', col2: '#ef4444' },
};

const HIT_STAMPS_CRIT = ['CRIT!', 'POW!', 'WHAM!', 'SNAP!'];
const HIT_STAMPS_HEAVY = ['BAM!', 'SMASH!', 'CRUNCH!'];
const HIT_STAMPS_ULT = ['ULTRA!', 'KRAKOOM!', 'DEVASTATE!'];
const HIT_STAMPS_PERF = ['PERFECT!', 'CLEAN!'];

let _rmInit = false;
let _rmCached = false;

function isReducedMotion() {
  if (!_rmInit) {
    _rmInit = true;
    try {
      if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        _rmCached = !!mq.matches;
        if (typeof mq.addEventListener === 'function') {
          mq.addEventListener('change', (ev) => { _rmCached = !!ev.matches; });
        }
      }
    } catch {
      _rmCached = false;
    }
  }
  return _rmCached;
}

function makeSparkPool() {
  const arr = new Array(SPARK_CAP);
  for (let i = 0; i < SPARK_CAP; i++) {
    arr[i] = {
      active: false, kind: 'pixel', x: 0, y: 0, vx: 0, vy: 0,
      grav: 0, drag: 0, size: 4, endSize: 1, rot: 0, vr: 0,
      life: 0, maxLife: 0.4, col: '#fff', col2: '#ffd23e', stretch: 1,
    };
  }
  return arr;
}

function makeRingPool() {
  const arr = new Array(RING_CAP);
  for (let i = 0; i < RING_CAP; i++) {
    arr[i] = {
      active: false, kind: 'shock', x: 0, y: 0,
      rx: 8, ry: 8, maxRx: 60, maxRy: 60, rot: 0,
      life: 0, maxLife: 0.3, col: '#fff', col2: '#ffd23e', lw: 3, fillAlpha: 0,
    };
  }
  return arr;
}

function makeSmearPool() {
  const arr = new Array(SMEAR_CAP);
  for (let i = 0; i < SMEAR_CAP; i++) {
    arr[i] = {
      active: false, x: 0, y: 0, side: 1, r: 50, sweep: 1.4, rot: 0,
      life: 0, maxLife: 0.18, col: '#ffffff', col2: '#fde047', lw: 7,
    };
  }
  return arr;
}

function makeStampPool() {
  const arr = new Array(STAMP_CAP);
  for (let i = 0; i < STAMP_CAP; i++) {
    arr[i] = {
      active: false, text: '', x: 0, y: 0, vx: 0, vy: 0,
      rot: 0, scale: 1, life: 0, maxLife: 0.42,
      fill: '#fde047', stroke: '#221407', bg: '#dc2626',
    };
  }
  return arr;
}

function makeAmbientPool() {
  const arr = new Array(AMBIENT_CAP);
  for (let i = 0; i < AMBIENT_CAP; i++) {
    arr[i] = {
      x: 0, y: 0, vx: 0, vy: 0, size: 3, alpha: 0.3,
      phase: (i * 1.73) % (Math.PI * 2), rot: i * 0.5, vr: (i % 2 ? 1 : -1) * 1.4,
      seed: (i * 0.6180339887) % 1,
    };
  }
  return arr;
}

export function createCombatVfx() {
  return {
    sparks: makeSparkPool(),
    sparkCursor: 0,
    rings: makeRingPool(),
    ringCursor: 0,
    smears: makeSmearPool(),
    smearCursor: 0,
    stamps: makeStampPool(),
    stampCursor: 0,
    ambients: makeAmbientPool(),
    ambientKey: '',
    ambientW: 0,
    ambientH: 0,
    time: 0,
    critFlashT: 0,
    critFlashDur: 0.18,
    critFlashCol: '255,210,62',
    critFlashAlpha: 0.35,
    recoilX: 0,
    recoilY: 0,
    recoilT: 0,
    recoilDur: 0.12,
    recoilScratch: { x: 0, y: 0 },
    comboHeat: 0,
    stampCd: 0,
    hitStampIdx: 0,
    _edgeGlowKey: '',
    _edgeGlowCanvas: null,
  };
}

export function resetCombatVfx(vfx) {
  if (!vfx) return;
  for (let i = 0; i < SPARK_CAP; i++) vfx.sparks[i].active = false;
  for (let i = 0; i < RING_CAP; i++) vfx.rings[i].active = false;
  for (let i = 0; i < SMEAR_CAP; i++) vfx.smears[i].active = false;
  for (let i = 0; i < STAMP_CAP; i++) vfx.stamps[i].active = false;
  vfx.critFlashT = 0;
  vfx.recoilX = 0;
  vfx.recoilY = 0;
  vfx.recoilT = 0;
  vfx.comboHeat = 0;
  vfx.stampCd = 0;
  vfx.ambientKey = '';
}

function allocSpark(vfx) {
  const pool = vfx.sparks;
  for (let n = 0; n < SPARK_CAP; n++) {
    const idx = (vfx.sparkCursor + n) % SPARK_CAP;
    if (!pool[idx].active) {
      vfx.sparkCursor = (idx + 1) % SPARK_CAP;
      return pool[idx];
    }
  }
  const idx = vfx.sparkCursor;
  vfx.sparkCursor = (idx + 1) % SPARK_CAP;
  return pool[idx];
}

function allocRing(vfx) {
  const pool = vfx.rings;
  for (let n = 0; n < RING_CAP; n++) {
    const idx = (vfx.ringCursor + n) % RING_CAP;
    if (!pool[idx].active) {
      vfx.ringCursor = (idx + 1) % RING_CAP;
      return pool[idx];
    }
  }
  const idx = vfx.ringCursor;
  vfx.ringCursor = (idx + 1) % RING_CAP;
  return pool[idx];
}

function allocSmear(vfx) {
  const pool = vfx.smears;
  for (let n = 0; n < SMEAR_CAP; n++) {
    const idx = (vfx.smearCursor + n) % SMEAR_CAP;
    if (!pool[idx].active) {
      vfx.smearCursor = (idx + 1) % SMEAR_CAP;
      return pool[idx];
    }
  }
  const idx = vfx.smearCursor;
  vfx.smearCursor = (idx + 1) % SMEAR_CAP;
  return pool[idx];
}

function allocStamp(vfx) {
  const pool = vfx.stamps;
  for (let n = 0; n < STAMP_CAP; n++) {
    const idx = (vfx.stampCursor + n) % STAMP_CAP;
    if (!pool[idx].active) {
      vfx.stampCursor = (idx + 1) % STAMP_CAP;
      return pool[idx];
    }
  }
  const idx = vfx.stampCursor;
  vfx.stampCursor = (idx + 1) % STAMP_CAP;
  return pool[idx];
}

function spawnSpark(vfx, kind, x, y, vx, vy, grav, drag, size, endSize, life, col, col2, vr, stretch) {
  const s = allocSpark(vfx);
  s.active = true;
  s.kind = kind;
  s.x = x;
  s.y = y;
  s.vx = vx;
  s.vy = vy;
  s.grav = grav;
  s.drag = drag;
  s.size = size;
  s.endSize = endSize;
  s.rot = Math.random() * Math.PI * 2;
  s.vr = vr;
  s.life = 0;
  s.maxLife = life;
  s.col = col;
  s.col2 = col2;
  s.stretch = stretch || 1;
}

function spawnRing(vfx, kind, x, y, rx, ry, maxRx, maxRy, rot, life, col, col2, lw, fillAlpha) {
  const r = allocRing(vfx);
  r.active = true;
  r.kind = kind;
  r.x = x;
  r.y = y;
  r.rx = rx;
  r.ry = ry;
  r.maxRx = maxRx;
  r.maxRy = maxRy;
  r.rot = rot;
  r.life = 0;
  r.maxLife = life;
  r.col = col;
  r.col2 = col2;
  r.lw = lw;
  r.fillAlpha = fillAlpha || 0;
}

function spawnSmear(vfx, x, y, side, r, sweep, rot, life, col, col2, lw) {
  const m = allocSmear(vfx);
  m.active = true;
  m.x = x;
  m.y = y;
  m.side = side;
  m.r = r;
  m.sweep = sweep;
  m.rot = rot;
  m.life = 0;
  m.maxLife = life;
  m.col = col;
  m.col2 = col2;
  m.lw = lw;
}

function spawnStamp(vfx, text, x, y, vx, vy, rot, scale, life, fill, stroke, bg) {
  const st = allocStamp(vfx);
  st.active = true;
  st.text = text;
  st.x = x;
  st.y = y;
  st.vx = vx;
  st.vy = vy;
  st.rot = rot;
  st.scale = scale;
  st.life = 0;
  st.maxLife = life;
  st.fill = fill;
  st.stroke = stroke;
  st.bg = bg;
}

function themeForState(state) {
  if (state && state.world != null && WORLD_THEMES[state.world]) {
    return WORLD_THEMES[state.world];
  }
  const g = state && typeof state.group === 'number' ? state.group : 0;
  return GROUP_THEMES[Math.abs(g) % GROUP_THEMES.length];
}

function seedAmbients(vfx, W, H, theme) {
  const list = vfx.ambients;
  for (let i = 0; i < AMBIENT_CAP; i++) {
    const p = list[i];
    const r1 = ((i * 73 + 19) % 97) / 97;
    const r2 = ((i * 41 + 7) % 89) / 89;
    p.x = r1 * W;
    p.y = r2 * H;
    p.vx = theme.vx * (0.65 + (i % 5) * 0.16);
    p.vy = theme.vy * (0.65 + (i % 4) * 0.18);
    p.size = theme.size * (0.7 + (i % 3) * 0.25);
    p.alpha = theme.alpha * (0.65 + (i % 4) * 0.14);
  }
}

export function stepCombatVfx(vfx, rawDt, state) {
  if (!vfx) return;
  const dt = Math.min(0.05, Math.max(0, rawDt || 0));
  if (dt <= 0) return;

  const rm = isReducedMotion();
  vfx.time += dt;
  if (vfx.critFlashT > 0) vfx.critFlashT = Math.max(0, vfx.critFlashT - dt);
  if (vfx.recoilT > 0) vfx.recoilT = Math.max(0, vfx.recoilT - dt);
  if (vfx.stampCd > 0) vfx.stampCd = Math.max(0, vfx.stampCd - dt);

  // Smooth combo heat metric (0..1)
  const combo = (state && state.combo) || 0;
  const frenzy = (state && state.frenzyT) || 0;
  const barrage = (state && state.barrage) || 0;
  const targetHeat = frenzy > 0 || barrage > 0
    ? 1
    : combo >= 25
      ? 0.92
      : combo >= 12
        ? 0.58 + Math.min(0.32, (combo - 12) * 0.025)
        : combo >= 5
          ? 0.25 + (combo - 5) * 0.045
          : 0;
  const lerpRate = targetHeat > vfx.comboHeat ? 6.5 : 3.2;
  vfx.comboHeat += (targetHeat - vfx.comboHeat) * Math.min(1, dt * lerpRate);

  // Update spark pool
  for (let i = 0; i < SPARK_CAP; i++) {
    const p = vfx.sparks[i];
    if (!p.active) continue;
    p.life += dt;
    if (p.life >= p.maxLife) {
      p.active = false;
      continue;
    }
    p.vy += p.grav * dt;
    if (p.drag > 0) {
      const f = Math.max(0, 1 - p.drag * dt);
      p.vx *= f;
      p.vy *= f;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vr * dt;
  }

  // Update ring pool
  for (let i = 0; i < RING_CAP; i++) {
    const r = vfx.rings[i];
    if (!r.active) continue;
    r.life += dt;
    if (r.life >= r.maxLife) {
      r.active = false;
    }
  }

  // Update smear pool
  for (let i = 0; i < SMEAR_CAP; i++) {
    const m = vfx.smears[i];
    if (!m.active) continue;
    m.life += dt;
    if (m.life >= m.maxLife) {
      m.active = false;
    }
  }

  // Update comic stamp pool
  for (let i = 0; i < STAMP_CAP; i++) {
    const st = vfx.stamps[i];
    if (!st.active) continue;
    st.life += dt;
    if (st.life >= st.maxLife) {
      st.active = false;
      continue;
    }
    st.x += st.vx * dt;
    st.y += st.vy * dt;
    st.vx *= Math.max(0, 1 - 4.5 * dt);
    st.vy *= Math.max(0, 1 - 4.5 * dt);
  }

  // Update world-themed ambient arena particles
  if (!rm && state && state.W > 0 && state.H > 0) {
    const W = state.W;
    const H = state.H;
    const key = (state.world != null ? 'w' + state.world : 'g' + (state.group || 0)) + '|' + (state.anomalyId || '') + '|' + (state.eventActive ? 1 : 0);
    if (vfx.ambientKey !== key || Math.abs(vfx.ambientW - W) > 20 || Math.abs(vfx.ambientH - H) > 20) {
      vfx.ambientKey = key;
      vfx.ambientW = W;
      vfx.ambientH = H;
      seedAmbients(vfx, W, H, themeForState(state));
    }
    const list = vfx.ambients;
    for (let i = 0; i < AMBIENT_CAP; i++) {
      const p = list[i];
      p.x += (p.vx + Math.sin(vfx.time * 1.4 + p.phase) * 8) * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      if (p.x < -14) p.x = W + 12;
      else if (p.x > W + 14) p.x = -12;
      if (p.y < -14) p.y = H + 12;
      else if (p.y > H + 14) p.y = -12;
    }
  }
}

export function getCombatRecoil(vfx) {
  if (!vfx || vfx.recoilT <= 0 || isReducedMotion()) {
    if (vfx) {
      vfx.recoilScratch.x = 0;
      vfx.recoilScratch.y = 0;
      return vfx.recoilScratch;
    }
    return { x: 0, y: 0 };
  }
  const k = vfx.recoilT / Math.max(0.01, vfx.recoilDur);
  const s = k * k;
  vfx.recoilScratch.x = vfx.recoilX * s;
  vfx.recoilScratch.y = vfx.recoilY * s;
  return vfx.recoilScratch;
}

export function emitCombatHit(vfx, opts) {
  if (!vfx || !opts) return;
  const rm = isReducedMotion();
  const x = opts.x || 0;
  const y = opts.y || 0;
  const side = opts.side === 'L' ? -1 : 1; // +1 right hand slapping toward left, -1 left hand
  const tag = opts.tag || 'normal';
  const isCrit = !!opts.isCrit || tag === 'crit';
  const isHeavy = tag === 'heavy';
  const isUlt = tag === 'ultimate';
  const isBarrage = tag === 'barrage';
  const isPerfect = !!opts.isPerfect;
  const frenzy = !!opts.frenzy;

  // Directional recoil impulse (away from slapping hand)
  if (!rm) {
    const recMag = isUlt ? 11 : isHeavy ? 8 : isCrit ? 6.5 : isBarrage ? 2.5 : 4;
    vfx.recoilX = -side * recMag;
    vfx.recoilY = isUlt ? -5 : isHeavy ? -3 : -1.5;
    vfx.recoilDur = isUlt ? 0.16 : 0.11;
    vfx.recoilT = vfx.recoilDur;
  }

  // Crit / Heavy / Ultimate rim flash
  if (!rm && (isUlt || isHeavy || isCrit || isPerfect)) {
    vfx.critFlashCol = isUlt ? '239,68,68' : isHeavy ? '249,115,22' : isPerfect ? '125,211,252' : '255,210,62';
    vfx.critFlashAlpha = isUlt ? 0.34 : isHeavy ? 0.24 : 0.18;
    vfx.critFlashDur = isUlt ? 0.24 : 0.15;
    vfx.critFlashT = vfx.critFlashDur;
  }

  // 1. Directional palm shockwave
  const palmCol = isUlt ? '#ff4d4d' : isHeavy ? '#fb923c' : isCrit ? '#fde047' : frenzy ? '#ff9f1c' : '#fff3da';
  const palmCol2 = isUlt ? '#fef08a' : isCrit ? '#ffffff' : '#f59e0b';
  const rx0 = isUlt ? 18 : isCrit || isHeavy ? 14 : 10;
  const rx1 = rm ? (isUlt ? 48 : 34) : (isUlt ? 88 : isHeavy ? 70 : isCrit ? 60 : isBarrage ? 34 : 44);
  spawnRing(
    vfx,
    'palm',
    x,
    y,
    rx0,
    rx0 * 0.55,
    rx1,
    rx1 * 0.55,
    side * -0.32,
    isUlt ? 0.30 : 0.22,
    palmCol,
    palmCol2,
    isUlt ? 4.5 : isCrit || isHeavy ? 3.5 : 2.5,
    isUlt || isCrit ? 0.22 : 0.12
  );
  if (!rm && (isUlt || isHeavy || isCrit)) {
    spawnRing(vfx, 'shock', x, y, 8, 8, rx1 * 0.72, rx1 * 0.72, 0, 0.26, '#ffffff', palmCol, 2.2, 0);
  }

  // 2. Hand-slap motion smear arc
  if (!rm) {
    const smCol = isUlt ? '#fef08a' : frenzy ? '#fb923c' : isCrit ? '#fde047' : '#ffffff';
    const smCol2 = isUlt ? '#ef4444' : isCrit ? '#f59e0b' : '#bae6fd';
    const smR = isUlt ? 74 : isHeavy ? 64 : isCrit ? 58 : 48;
    spawnSmear(
      vfx,
      x + side * 12,
      y + 8,
      side,
      smR,
      isUlt ? 1.75 : 1.35,
      side > 0 ? Math.PI * 0.78 : Math.PI * 0.22,
      isBarrage ? 0.12 : 0.17,
      smCol,
      smCol2,
      isUlt ? 9 : isCrit || isHeavy ? 7 : 5.5
    );
  }

  // 3. Chunky pixel sparks, star bursts & sweat drops
  const sparkCount = rm ? 3 : isUlt ? 16 : isHeavy ? 12 : isCrit ? 10 : frenzy ? 8 : isBarrage ? 4 : 6;
  const sprayBase = side > 0 ? Math.PI : 0; // spray away from slapping hand
  for (let i = 0; i < sparkCount; i++) {
    const spread = (Math.random() - 0.5) * (isUlt ? 2.8 : 2.1);
    const a = sprayBase + spread;
    const spd = (rm ? 70 : 120) + Math.random() * (isUlt ? 260 : isCrit ? 210 : 150);
    const isStar = (isCrit || isHeavy || isUlt) && i % 3 === 0;
    const sz = (isUlt ? 7.5 : isCrit ? 6 : 4.5) + Math.random() * 3.5;
    spawnSpark(
      vfx,
      isStar ? 'star' : 'pixel',
      x + (Math.random() - 0.5) * 10,
      y + (Math.random() - 0.5) * 10,
      Math.cos(a) * spd,
      Math.sin(a) * spd - 35,
      360,
      2.4,
      sz,
      1,
      0.22 + Math.random() * 0.16,
      i % 2 === 0 ? palmCol : '#ffffff',
      palmCol2,
      (Math.random() - 0.5) * 12,
      1
    );
  }

  // Cartoon sweat drops flying off the opposite side of the head!
  if (!rm && !isBarrage && (isCrit || isHeavy || isUlt || Math.random() < 0.55)) {
    const dropN = isUlt ? 4 : isCrit || isHeavy ? 3 : 2;
    for (let i = 0; i < dropN; i++) {
      const da = (side > 0 ? Math.PI : 0) + (Math.random() - 0.5) * 0.9 - side * 0.35;
      const spd = 110 + Math.random() * 115;
      spawnSpark(
        vfx,
        'sweat',
        x - side * 8,
        y - 8,
        Math.cos(da) * spd,
        Math.sin(da) * spd - 90,
        640,
        0.8,
        5.5 + Math.random() * 2,
        3,
        0.34 + Math.random() * 0.12,
        '#bae6fd',
        '#38bdf8',
        0,
        1
      );
    }
  }

  // 4. Comic impact stamps (throttled & placed slightly off-cheek to avoid dmgNums overlap)
  if (!rm && (isUlt || isHeavy || isCrit || isPerfect) && vfx.stampCd <= 0) {
    vfx.stampCd = isUlt ? 0.12 : 0.32;
    vfx.hitStampIdx = (vfx.hitStampIdx + 1) % 12;
    let txt;
    let bg = '#dc2626';
    let fill = '#fef08a';
    if (isUlt) {
      txt = HIT_STAMPS_ULT[vfx.hitStampIdx % HIT_STAMPS_ULT.length];
      bg = '#991b1b';
      fill = '#fde047';
    } else if (isPerfect) {
      txt = HIT_STAMPS_PERF[vfx.hitStampIdx % HIT_STAMPS_PERF.length];
      bg = '#0284c7';
      fill = '#e0f2fe';
    } else if (isHeavy) {
      txt = HIT_STAMPS_HEAVY[vfx.hitStampIdx % HIT_STAMPS_HEAVY.length];
      bg = '#c2410c';
      fill = '#ffedd5';
    } else {
      txt = HIT_STAMPS_CRIT[vfx.hitStampIdx % HIT_STAMPS_CRIT.length];
      bg = '#b45309';
      fill = '#fef08a';
    }
    const sx = x + side * ((opts.w || 100) * 0.34);
    const sy = y - 22;
    spawnStamp(
      vfx,
      txt,
      sx,
      sy,
      side * 28,
      -42,
      side * -0.14,
      isUlt ? 1.15 : 0.94,
      0.38,
      fill,
      '#221407',
      bg
    );
  }
}

export function emitCombatMiss(vfx, opts) {
  if (!vfx || !opts) return;
  const rm = isReducedMotion();
  const x = opts.x || 0;
  const y = opts.y || 0;
  const side = opts.side === 'L' ? -1 : 1;
  if (!rm) {
    spawnSmear(vfx, x + side * 8, y, side, 42, 1.1, side > 0 ? Math.PI * 0.8 : Math.PI * 0.2, 0.14, 'rgba(226,232,240,0.65)', 'rgba(148,163,184,0.35)', 3.5);
  }
  for (let i = 0; i < (rm ? 2 : 4); i++) {
    spawnSpark(
      vfx,
      'dust',
      x + (Math.random() - 0.5) * 14,
      y + (Math.random() - 0.5) * 10,
      -side * (35 + Math.random() * 45),
      -20 - Math.random() * 25,
      0,
      2.5,
      5 + Math.random() * 3,
      9,
      0.26,
      'rgba(226,232,240,0.6)',
      'rgba(148,163,184,0.4)',
      0,
      1
    );
  }
}

export function emitCombatBlock(vfx, opts) {
  if (!vfx || !opts) return;
  const rm = isReducedMotion();
  const x = opts.x || 0;
  const y = opts.y || 0;
  const isCounter = !!opts.counter;
  const col = isCounter ? '#fde047' : '#38bdf8';
  const col2 = isCounter ? '#f97316' : '#e0f2fe';
  spawnRing(vfx, 'block', x, y, 16, 16, rm ? 42 : 76, rm ? 42 : 76, 0, 0.28, col, col2, 3.5, 0.18);
  const n = rm ? 3 : 8;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.2;
    const sp = 95 + Math.random() * 90;
    spawnSpark(vfx, 'shard', x, y, Math.cos(a) * sp, Math.sin(a) * sp, 200, 3, 5.5, 1.5, 0.28, col, col2, 6, 1);
  }
  if (!rm && isCounter && vfx.stampCd <= 0) {
    vfx.stampCd = 0.25;
    spawnStamp(vfx, 'PARRY!', x, y - 24, 0, -35, -0.08, 1.0, 0.42, '#fef08a', '#221407', '#0369a1');
  }
}

export function emitCombatKo(vfx, opts) {
  if (!vfx || !opts) return;
  const rm = isReducedMotion();
  const cx = opts.cx || 0;
  const cy = opts.cy || 0;
  const w = opts.w || 120;
  const isBoss = !!opts.isBoss;
  const isFinal = !!opts.isFinal;

  // Dramatic multi-ring KO shockwave
  const maxR = rm ? w * 0.65 : w * (isFinal ? 1.55 : isBoss ? 1.3 : 1.05);
  spawnRing(vfx, 'shock', cx, cy, 18, 18, maxR, maxR * 0.85, 0, 0.42, isBoss ? '#ffcf3f' : '#ffffff', '#ef4444', 5, 0.25);
  if (!rm) {
    spawnRing(vfx, 'shock', cx, cy, 10, 10, maxR * 0.72, maxR * 0.72, 0, 0.32, '#ef4444', '#fde047', 3.5, 0);
  }

  // Pixel KO burst
  const burstN = rm ? 6 : isFinal ? 26 : isBoss ? 20 : 14;
  for (let i = 0; i < burstN; i++) {
    const a = (i / burstN) * Math.PI * 2 + Math.random() * 0.25;
    const sp = (rm ? 80 : 130) + Math.random() * (isBoss ? 240 : 170);
    spawnSpark(
      vfx,
      i % 3 === 0 ? 'star' : 'pixel',
      cx + (Math.random() - 0.5) * 18,
      cy + (Math.random() - 0.5) * 18,
      Math.cos(a) * sp,
      Math.sin(a) * sp - 60,
      460,
      1.6,
      (isBoss ? 7 : 5.5) + Math.random() * 4,
      1,
      0.42 + Math.random() * 0.22,
      i % 2 === 0 ? '#ffd23e' : '#ff6b4a',
      '#ffffff',
      (Math.random() - 0.5) * 10,
      1
    );
  }

  // Coin-fountain arcs (decorative gold arcade coins)
  const coinN = rm ? 0 : isFinal ? 14 : isBoss ? 10 : 6;
  for (let i = 0; i < coinN; i++) {
    const dir = (i / Math.max(1, coinN - 1)) * 2 - 1;
    const vx = dir * (70 + Math.random() * 90);
    const vy = -180 - Math.random() * 140;
    spawnSpark(vfx, 'coin', cx, cy, vx, vy, 680, 0.4, 5.5, 5.5, 0.62 + Math.random() * 0.2, '#fbbf24', '#fef08a', 8, 1);
  }

  // Comic KO stamp
  if (!rm) {
    vfx.stampCd = 0.2;
    spawnStamp(
      vfx,
      isFinal ? 'MEGA K.O.!' : isBoss ? 'BOSS K.O.!' : 'K.O.!',
      cx,
      cy - (opts.h || 120) * 0.25,
      0,
      -34,
      -0.06,
      isBoss ? 1.25 : 1.1,
      0.56,
      '#fef08a',
      '#221407',
      '#dc2626'
    );
    vfx.critFlashCol = isBoss ? '255,210,62' : '255,255,255';
    vfx.critFlashAlpha = isBoss ? 0.36 : 0.22;
    vfx.critFlashDur = 0.24;
    vfx.critFlashT = 0.24;
  }
}

export function emitCombatSpecial(vfx, opts) {
  if (!vfx || !opts) return;
  const rm = isReducedMotion();
  const id = opts.id || '';
  const cx = opts.cx || 0;
  const cy = opts.cy || 0;
  const w = opts.w || 120;

  let col = '#fbbf24';
  let col2 = '#fff3da';
  if (id === 'barrier') { col = '#38bdf8'; col2 = '#bae6fd'; }
  else if (id === 'whistle') { col = '#67e8f9'; col2 = '#e0f2fe'; }
  else if (id === 'curse') { col = '#c084fc'; col2 = '#f3e8ff'; }
  else if (id === 'laser') { col = '#22d3ee'; col2 = '#ecfeff'; }
  else if (id === 'uppercut' || id === 'meteor') { col = '#fb923c'; col2 = '#fef08a'; }
  else if (id === 'restoreHealth') { col = '#22c55e'; col2 = '#bbf7d0'; }

  // Energy gather ring + outward burst ring
  spawnRing(vfx, 'gather', cx, cy, w * 0.72, w * 0.72, 12, 12, 0, 0.24, col, col2, 3, 0);
  if (!rm) {
    spawnRing(vfx, 'shock', cx, cy, 14, 14, w * 0.95, w * 0.65, 0, 0.34, col2, col, 4, 0.14);
    if (id === 'doubleSlap') {
      spawnSmear(vfx, cx - w * 0.18, cy, -1, 52, 1.4, Math.PI * 0.25, 0.18, '#fef08a', '#f97316', 7);
      spawnSmear(vfx, cx + w * 0.18, cy, 1, 52, 1.4, Math.PI * 0.75, 0.18, '#fef08a', '#f97316', 7);
    }
  }

  const n = rm ? 4 : 12;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const sp = 110 + Math.random() * 130;
    spawnSpark(vfx, 'star', cx, cy, Math.cos(a) * sp, Math.sin(a) * sp - 20, 120, 2.2, 5.5, 1.5, 0.38, col, col2, 6, 1);
  }
}

export function emitCombatFinisher(vfx, opts) {
  if (!vfx || !opts) return;
  const rm = isReducedMotion();
  const cx = opts.cx || 0;
  const cy = opts.cy || 0;
  const w = opts.w || 120;
  spawnRing(vfx, 'shock', cx, cy, 16, 16, rm ? w * 0.7 : w * 1.4, rm ? w * 0.5 : w * 0.9, 0, 0.38, '#fef08a', '#f97316', 5, 0.22);
  if (!rm) {
    const n = 16;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const sp = 140 + Math.random() * 200;
      spawnSpark(vfx, i % 2 === 0 ? 'star' : 'pixel', cx, cy, Math.cos(a) * sp, Math.sin(a) * sp, 220, 2.0, 6.5, 1.5, 0.44, '#fde047', '#ffffff', 8, 1);
    }
    vfx.critFlashCol = '255,210,62';
    vfx.critFlashAlpha = 0.30;
    vfx.critFlashDur = 0.22;
    vfx.critFlashT = 0.22;
  }
}

export function emitCombatFrenzy(vfx, opts) {
  if (!vfx) return;
  const rm = isReducedMotion();
  const W = (opts && opts.W) || 360;
  const H = (opts && opts.H) || 480;
  spawnRing(vfx, 'shock', W * 0.5, H * 0.52, 24, 24, Math.min(W, H) * 0.65, Math.min(W, H) * 0.65, 0, 0.40, '#ff9f1c', '#fef08a', 5, 0.16);
  if (!rm) {
    vfx.critFlashCol = '255,122,31';
    vfx.critFlashAlpha = 0.32;
    vfx.critFlashDur = 0.28;
    vfx.critFlashT = 0.28;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const sp = 160 + Math.random() * 140;
      spawnSpark(vfx, 'ember', W * 0.5, H * 0.58, Math.cos(a) * sp, Math.sin(a) * sp - 70, -140, 1.6, 5.5, 1.5, 0.48, '#ff9f1c', '#fef08a', 5, 1);
    }
  }
}

function drawFourPointStar(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r * 0.32, y - r * 0.32);
  ctx.lineTo(x + r, y);
  ctx.lineTo(x + r * 0.32, y + r * 0.32);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r * 0.32, y + r * 0.32);
  ctx.lineTo(x - r, y);
  ctx.lineTo(x - r * 0.32, y - r * 0.32);
  ctx.closePath();
  ctx.fill();
}

export function drawCombatVfxBack(ctx, vfx, state) {
  if (!ctx || !vfx || !state) return;
  const W = state.W || 0;
  const H = state.H || 0;
  if (W <= 0 || H <= 0) return;

  const rm = isReducedMotion();
  const theme = themeForState(state);
  const anomAccent = state.anomalyId && ANOMALY_ACCENTS[state.anomalyId];

  // 1. World-themed ambient arena motes (subtle & low alpha)
  if (!rm && vfx.ambients.length) {
    ctx.save();
    for (let i = 0; i < AMBIENT_CAP; i++) {
      const p = vfx.ambients[i];
      const pulse = 0.65 + 0.35 * Math.sin(vfx.time * 2.2 + p.phase);
      const a = p.alpha * pulse;
      if (a <= 0.02) continue;
      ctx.globalAlpha = a;
      const col = (anomAccent && i % 4 === 0) ? anomAccent.col : (i % 2 === 0 ? theme.col : theme.col2);
      if (theme.kind === 'bubble') {
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else if (theme.kind === 'petal') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = col;
        ctx.fillRect(-p.size, -p.size * 0.45, p.size * 2, p.size * 0.9);
        ctx.restore();
      } else if (theme.kind === 'star') {
        ctx.fillStyle = col;
        drawFourPointStar(ctx, p.x, p.y, p.size * (0.75 + 0.35 * pulse));
      } else if (theme.kind === 'spotlight') {
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), Math.ceil(p.size), Math.ceil(p.size));
      } else {
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(p.x - p.size * 0.5), Math.round(p.y - p.size * 0.5), Math.ceil(p.size), Math.ceil(p.size));
      }
    }
    ctx.restore();
  }

  // 2. Boss special telegraph ground danger ring
  if (state.bossTelegraph && state.enemyGeo) {
    const g = state.enemyGeo;
    const tU = Math.max(0, Math.min(1, state.telegraphFrac || 0));
    const pulse = rm ? 0.5 : (0.45 + 0.45 * Math.abs(Math.sin(vfx.time * 14)));
    ctx.save();
    ctx.strokeStyle = 'rgba(239,68,68,' + (0.45 + 0.4 * pulse).toFixed(2) + ')';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(g.cx, g.feetY + 5, g.w * (0.54 - 0.10 * tU), 12, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(220,38,38,' + (0.14 + 0.14 * pulse).toFixed(2) + ')';
    ctx.fill();
    ctx.restore();
  }

  // 3. Player barrier defensive aura shimmer behind hands
  if (state.barrierActive && state.phase === 'fighting') {
    const pulse = rm ? 0.25 : (0.20 + 0.12 * Math.sin(vfx.time * 5.5));
    ctx.save();
    ctx.strokeStyle = 'rgba(56,189,248,' + (pulse + 0.25).toFixed(2) + ')';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.94, Math.min(W * 0.46, H * 0.24), Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawCombatVfxFront(ctx, vfx, state) {
  if (!ctx || !vfx) return;
  const rm = isReducedMotion();

  // 1. Directional palm shockwaves & special/block rings
  for (let i = 0; i < RING_CAP; i++) {
    const r = vfx.rings[i];
    if (!r.active) continue;
    const u = r.life / r.maxLife;
    const ease = 1 - Math.pow(1 - u, 3);
    const alpha = Math.max(0, 1 - u);
    const rx = r.rx + (r.maxRx - r.rx) * ease;
    const ry = r.ry + (r.maxRy - r.ry) * ease;
    ctx.save();
    ctx.translate(r.x, r.y);
    if (r.rot) ctx.rotate(r.rot);
    if (r.fillAlpha > 0) {
      ctx.globalAlpha = alpha * r.fillAlpha;
      ctx.fillStyle = r.col2;
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = r.col;
    ctx.lineWidth = Math.max(1, r.lw * (1 - u * 0.55));
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 2. Hand-slap motion smear arcs
  if (!rm) {
    for (let i = 0; i < SMEAR_CAP; i++) {
      const m = vfx.smears[i];
      if (!m.active) continue;
      const u = m.life / m.maxLife;
      const alpha = Math.max(0, 1 - u);
      const a0 = m.rot - m.sweep * 0.5 * m.side;
      const a1 = m.rot + m.sweep * 0.5 * m.side;
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.lineCap = 'round';
      ctx.globalAlpha = alpha * 0.55;
      ctx.strokeStyle = m.col2;
      ctx.lineWidth = m.lw * (1.25 - u * 0.5);
      ctx.beginPath();
      ctx.arc(0, 0, m.r, Math.min(a0, a1), Math.max(a0, a1));
      ctx.stroke();

      ctx.globalAlpha = alpha * 0.88;
      ctx.strokeStyle = m.col;
      ctx.lineWidth = Math.max(1.5, m.lw * 0.48 * (1 - u * 0.4));
      ctx.beginPath();
      ctx.arc(0, 0, m.r * 0.94, Math.min(a0, a1), Math.max(a0, a1));
      ctx.stroke();
      ctx.restore();
    }
  }

  // 3. Chunky pixel sparks, stars, sweat drops & coins
  for (let i = 0; i < SPARK_CAP; i++) {
    const p = vfx.sparks[i];
    if (!p.active) continue;
    const u = p.life / p.maxLife;
    const alpha = u > 0.65 ? Math.max(0, 1 - (u - 0.65) / 0.35) : 1;
    const sz = p.size + (p.endSize - p.size) * u;
    if (sz <= 0.4 || alpha <= 0.01) continue;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    if (p.kind === 'sweat') {
      const ang = Math.atan2(p.vy, p.vx);
      ctx.rotate(ang);
      ctx.fillStyle = p.col;
      ctx.strokeStyle = p.col2;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(sz, 0);
      ctx.quadraticCurveTo(0, sz * 0.72, -sz * 0.8, 0);
      ctx.quadraticCurveTo(0, -sz * 0.72, sz, 0);
      ctx.fill();
      ctx.stroke();
    } else if (p.kind === 'star') {
      ctx.rotate(p.rot);
      ctx.fillStyle = p.col;
      drawFourPointStar(ctx, 0, 0, sz);
      ctx.fillStyle = p.col2;
      drawFourPointStar(ctx, 0, 0, sz * 0.46);
    } else if (p.kind === 'shard') {
      ctx.rotate(p.rot);
      ctx.fillStyle = p.col;
      ctx.beginPath();
      ctx.moveTo(0, -sz);
      ctx.lineTo(sz * 0.55, sz * 0.7);
      ctx.lineTo(-sz * 0.55, sz * 0.7);
      ctx.closePath();
      ctx.fill();
    } else if (p.kind === 'coin') {
      const rx = Math.max(1.8, sz * Math.abs(Math.cos(p.life * 14 + p.rot)));
      ctx.fillStyle = p.col;
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, sz, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (p.kind === 'dust') {
      ctx.fillStyle = p.col;
      ctx.beginPath();
      ctx.arc(0, 0, sz, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.rotate(p.rot);
      ctx.fillStyle = p.col;
      ctx.fillRect(-sz * 0.5, -sz * 0.5, sz, sz);
    }
    ctx.restore();
  }

  // 4. Stun dizzy glint sparks (extra arcade readability around enemy head)
  if (!rm && state && state.enemyStunned && state.enemyGeo && state.phase === 'fighting') {
    const g = state.enemyGeo;
    const hy = g.feetY - g.h - 10;
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const a = vfx.time * 4.5 + i * (Math.PI * 0.5);
      const sx = g.cx + Math.cos(a) * g.w * 0.34;
      const sy = hy + Math.sin(a) * 8;
      ctx.globalAlpha = 0.5 + 0.4 * Math.sin(vfx.time * 9 + i);
      ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#ffffff';
      drawFourPointStar(ctx, sx, sy, 4.5);
    }
    ctx.restore();
  }

  // 5. Comic impact stamps
  if (!rm) {
    for (let i = 0; i < STAMP_CAP; i++) {
      const st = vfx.stamps[i];
      if (!st.active) continue;
      const u = st.life / st.maxLife;
      const pop = u < 0.18 ? 0.55 + (u / 0.18) * 0.55 : 1.1 - 0.14 * u;
      const alpha = u > 0.65 ? Math.max(0, 1 - (u - 0.65) / 0.35) : 1;
      const sc = st.scale * pop;
      const drawX = state && state.W ? Math.max(46, Math.min(state.W - 46, st.x)) : st.x;
      const drawY = state && state.H ? Math.max(54, Math.min(state.H - 40, st.y)) : st.y;
      ctx.save();
      ctx.translate(drawX, drawY);
      ctx.rotate(st.rot);
      ctx.scale(sc, sc);
      ctx.globalAlpha = alpha;
      ctx.font = '900 12px Bungee, Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const tw = st.text.length * 8.5 + 14;
      const th = 20;
      ctx.fillStyle = st.stroke;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(-tw * 0.5 + 2, -th * 0.5 + 2, tw, th, 5);
      else ctx.rect(-tw * 0.5 + 2, -th * 0.5 + 2, tw, th);
      ctx.fill();
      ctx.fillStyle = st.bg;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(-tw * 0.5, -th * 0.5, tw, th, 5);
      else ctx.rect(-tw * 0.5, -th * 0.5, tw, th);
      ctx.fill();
      ctx.strokeStyle = st.stroke;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = st.fill;
      ctx.fillText(iconTokenText(st.text), 0, 0.5);
      ctx.restore();
    }
  }
}

export function drawCombatVfxOverlay(ctx, vfx, state) {
  if (!ctx || !vfx || !state) return;
  const W = state.W || 0;
  const H = state.H || 0;
  if (W <= 0 || H <= 0) return;

  const rm = isReducedMotion();
  if (rm) return;

  const heat = vfx.comboHeat || 0;
  const frenzy = (state.frenzyT || 0) > 0;
  const barrage = (state.barrage || 0) > 0;

  // 1. Escalating combo heat / Frenzy edge glow (cached gradient canvas per W/H)
  if (heat > 0.12 && state.phase === 'fighting') {
    const gk = W + 'x' + H;
    if (vfx._edgeGlowKey !== gk || !vfx._edgeGlowCanvas) {
      const c = document.createElement('canvas');
      c.width = Math.max(2, Math.round(W));
      c.height = Math.max(2, Math.round(H));
      const gCtx = c.getContext('2d');
      const gr = gCtx.createRadialGradient(W * 0.5, H * 0.48, Math.min(W, H) * 0.34, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
      gr.addColorStop(0, 'rgba(255,140,30,0)');
      gr.addColorStop(0.72, 'rgba(255,115,29,0.22)');
      gr.addColorStop(1, 'rgba(239,68,68,0.55)');
      gCtx.fillStyle = gr;
      gCtx.fillRect(0, 0, W, H);
      vfx._edgeGlowCanvas = c;
      vfx._edgeGlowKey = gk;
    }
    const pulse = 0.8 + 0.2 * Math.sin(vfx.time * (frenzy ? 11 : 6));
    ctx.save();
    ctx.globalAlpha = Math.min(0.42, heat * 0.32 * pulse);
    ctx.drawImage(vfx._edgeGlowCanvas, 0, 0, W, H);
    ctx.restore();
  }

  // 2. Arcade radial speed-lines during high combo / Frenzy / Barrage
  if ((frenzy || barrage || heat >= 0.72) && state.phase === 'fighting') {
    const cx = W * 0.5;
    const cy = H * 0.46;
    const maxR = Math.hypot(W, H) * 0.58;
    const innerBase = Math.max(W, H) * 0.38;
    const intensity = frenzy || barrage ? 1 : Math.min(1, (heat - 0.65) / 0.35);
    ctx.save();
    ctx.strokeStyle = frenzy ? '#fef08a' : '#fff7ed';
    ctx.lineCap = 'round';
    for (let i = 0; i < SPEED_RAY_COUNT; i++) {
      const wave = 0.5 + 0.5 * Math.sin(vfx.time * 18 + i * 2.1);
      const r0 = innerBase + wave * 28;
      const r1 = maxR;
      if (r1 <= r0) continue;
      ctx.globalAlpha = (0.10 + 0.18 * wave) * intensity;
      ctx.lineWidth = 1.5 + wave * 1.8;
      ctx.beginPath();
      ctx.moveTo(cx + SPEED_COS[i] * r0, cy + SPEED_SIN[i] * r0);
      ctx.lineTo(cx + SPEED_COS[i] * r1, cy + SPEED_SIN[i] * r1);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. Crit / Heavy / Ultimate / KO rim flash
  if (vfx.critFlashT > 0) {
    const k = vfx.critFlashT / Math.max(0.01, vfx.critFlashDur);
    const a = vfx.critFlashAlpha * k;
    const b = Math.max(6, Math.round(Math.min(W, H) * 0.022));
    ctx.save();
    ctx.strokeStyle = 'rgba(' + vfx.critFlashCol + ',' + a.toFixed(3) + ')';
    ctx.lineWidth = b;
    ctx.strokeRect(b * 0.5, b * 0.5, W - b, H - b);
    ctx.restore();
  }
}
