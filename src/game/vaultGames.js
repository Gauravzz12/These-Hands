// Pure zero-DOM state machines & fair math for Slap Mines and Slap Wheel
// inside the unified Vault Arcade.

export const VAULT_LIMITS = {
  maxSessionPlays: 10,
  maxSessionGems: 6,
  maxDailyGems: 12,
  maxSessionEmbers: 3,
  maxDailyEmbers: 6,
  minBet: 5000, // minimum bet (owner 2026-12-21); MAX stays all-in
  maxMinesMult: 400,
  cooldownMs: 3600000,
};

export function vaultSessionPlaysLeft(sess, testMode = false) {
  if (testMode) return Infinity;
  const used = Math.max(0, Math.floor((sess && sess.playsUsed) || 0));
  return Math.max(0, VAULT_LIMITS.maxSessionPlays - used);
}

// Effective minimum bet: 5K normally, but a balance below 5K drops the
// floor to the all-in amount (per ball for Plinko) so a broke player is
// never locked out of the Vault entirely. Balance 0 floors at 1 (PLAY
// then shows NEED, same as any unaffordable bet).
export function vaultEffectiveMinBet(balance = 0, balls = 1) {
  const bal = Math.max(0, Math.floor(Number(balance) || 0));
  if (bal >= VAULT_LIMITS.minBet) return VAULT_LIMITS.minBet;
  const per = Math.floor(bal / Math.max(1, Math.floor(Number(balls) || 1)));
  return Math.max(1, per);
}

export function vaultMinGemWager(frontierBounty = 0) {
  return Math.max(VAULT_LIMITS.minBet, Math.round((Number(frontierBounty) || 0) * 0.25));
}

export function vaultCappedGems({ requested = 0, wager = 0, frontierBounty = 0, sessionGems = 0, dailyGems = 0 } = {}) {
  const req = Math.max(0, Math.floor(Number(requested) || 0));
  if (req <= 0) return 0;
  if ((Number(wager) || 0) < vaultMinGemWager(frontierBounty)) return 0;
  const sessLeft = Math.max(0, VAULT_LIMITS.maxSessionGems - Math.max(0, Math.floor(Number(sessionGems) || 0)));
  const dayLeft = Math.max(0, VAULT_LIMITS.maxDailyGems - Math.max(0, Math.floor(Number(dailyGems) || 0)));
  return Math.max(0, Math.min(req, sessLeft, dayLeft));
}

// Embers are premium currency (World Arts cost 12-35): like gems, they
// need a real wager behind them. Jackpot ember bonus requires a jackpot
// hit ON a play meeting the wager gate (prevents min-bet Wheel farming).
export function vaultSessionEmbers(sess, unlockedWorlds = false, frontierBounty = 0, dailyEmbers = 0) {
  if (!unlockedWorlds || !sess || !(sess.runs > 0)) return 0;
  if ((Number(sess.totalCost) || 0) < vaultMinGemWager(frontierBounty)) return 0;
  const raw = (sess.qualifiedJackpotsHit || 0) > 0 ? VAULT_LIMITS.maxSessionEmbers : 1;
  const dayLeft = Math.max(0, VAULT_LIMITS.maxDailyEmbers - Math.max(0, Math.floor(Number(dailyEmbers) || 0)));
  return Math.min(raw, dayLeft);
}

// No per-play wager cap (owner 2026-12-21: remove gamble money limits).
// Kept as a function so callers stay simple; the only bound is the
// player's own coin balance, checked at play start.
export function vaultMaxWager(frontierBounty = 0) {
  return Infinity;
}

// Big-win celebration tiers, matching Plinko's big words.
// kind: 'mines' (cashout/clear) or 'wheel' (spin result).
export function vaultCelebrationFor(mult, kind = 'wheel', cleared = false) {
  const m = Number(mult) || 0;
  if (kind === 'mines') {
    if (cleared) return { word: 'VAULT CLEAR!', tier: 3 };
    if (m >= 20) return { word: 'MEGA WIN!', tier: 3 };
    if (m >= 8) return { word: 'BIG WIN!', tier: 2 };
    if (m >= 4) return { word: 'NICE WIN!', tier: 1 };
    return null;
  }
  if (m >= 9) return { word: 'JACKPOT!', tier: 3 };
  if (m >= 6) return { word: 'MEGA WIN!', tier: 2 };
  if (m >= 3) return { word: 'BIG WIN!', tier: 1 };
  return null;
}

const VAULT_CONFETTI = ['#e5484d', '#f76b15', '#ffb224', '#a6d854', '#3ecf9b', '#ff6b5b', '#ffd60a'];
export function spawnVaultConfetti(run, x, y, tier = 1, rng = Math.random) {
  if (!run || !Array.isArray(run.particles)) return;
  const count = 26 + tier * 22;
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI * (0.08 + 0.84 * rng());
    const spd = 110 + rng() * (130 + tier * 70);
    run.particles.push({
      x, y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      color: VAULT_CONFETTI[(rng() * VAULT_CONFETTI.length) | 0],
      r: 3, shape: i % 3 === 0 ? 'coin' : 'rect',
      w: 3 + rng() * 4, h: 5 + rng() * 5,
      rot: rng() * Math.PI, vr: (rng() - 0.5) * 14,
      life: 0.9 + rng() * 0.45, maxLife: 1.35,
    });
  }
  run.shakeT = Math.max(run.shakeT || 0, 0.14 + tier * 0.09);
}

export const MINES_GRID = 4;
export const MINES_TILES = MINES_GRID * MINES_GRID;
export const MINES_BOMB_OPTIONS = [3, 5, 7, 10];
export const MINES_MIN_BET = VAULT_LIMITS.minBet;
// RTP by bomb count: low-bomb boards win often at small multipliers,
// which felt like steady earning at a flat 88% — trim those hardest.
// High-bomb boards keep a slightly kinder edge; the 400x clear cap is
// untouched so the big payoff stays attractive.
export const MINES_HOUSE_EDGES = { 3: 0.82, 5: 0.83, 7: 0.84, 10: 0.85 };
export function minesHouseEdge(bombs) {
  return MINES_HOUSE_EDGES[Number(bombs)] ?? 0.83;
}
export const MINES_MAX_MULT = VAULT_LIMITS.maxMinesMult;
export const MINES_CLEAR_GEMS = 2;
export const MINES_W = 460;
export const MINES_H = 440;

export const WHEEL_W = 460;
export const WHEEL_H = 440;
export const WHEEL_MIN_BET = VAULT_LIMITS.minBet;
export const WHEEL_RISKS = ['low', 'medium', 'high'];
export const WHEEL_JACKPOT_GEMS = 2;

export function minesBoardGeom() {
  const padY = 46;
  const size = 348;
  const padX = (MINES_W - size) / 2;
  const gap = 10;
  const cell = (size - gap * (MINES_GRID - 1)) / MINES_GRID;
  return { padX, padY, size, gap, cell };
}

export function minesTileRect(idx) {
  const i = Math.max(0, Math.min(MINES_TILES - 1, Math.floor(Number(idx) || 0)));
  const r = Math.floor(i / MINES_GRID);
  const c = i % MINES_GRID;
  const g = minesBoardGeom();
  return {
    x: g.padX + c * (g.cell + g.gap),
    y: g.padY + r * (g.cell + g.gap),
    w: g.cell,
    h: g.cell,
    cx: g.padX + c * (g.cell + g.gap) + g.cell / 2,
    cy: g.padY + r * (g.cell + g.gap) + g.cell / 2,
    row: r,
    col: c,
  };
}

export function minesTileAtPoint(x, y) {
  const px = Number(x);
  const py = Number(y);
  if (!Number.isFinite(px) || !Number.isFinite(py)) return -1;
  for (let i = 0; i < MINES_TILES; i++) {
    const r = minesTileRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return -1;
}

export function normalizeMinesConfig(cfg = {}, minBet) {
  const floor = Math.max(1, Math.round(Number(minBet ?? cfg.minBet) || MINES_MIN_BET));
  const bet = Math.max(floor, Math.round(Number(cfg.bet) || floor));
  const rawBombs = Number(cfg.bombs);
  const bombs = MINES_BOMB_OPTIONS.includes(rawBombs) ? rawBombs : 5;
  return { bet, bombs, minBet: floor };
}

export function minesMultiplier(safeOpened, bombs) {
  const s = Math.max(0, Math.floor(Number(safeOpened) || 0));
  const b = MINES_BOMB_OPTIONS.includes(Number(bombs)) ? Number(bombs) : 5;
  if (s <= 0) return 1;
  const safeTotal = MINES_TILES - b;
  const clamped = Math.min(safeTotal, s);
  let p = 1;
  for (let i = 0; i < clamped; i++) {
    p *= (safeTotal - i) / (MINES_TILES - i);
  }
  if (p <= 0) return MINES_MAX_MULT;
  // Round down so display rounding never pushes EV above the edge;
  // 1.01 floor (not 1.05) so the first 3-bomb tile stays in band.
  return Math.min(MINES_MAX_MULT, Math.max(1.01, Math.floor((minesHouseEdge(b) / p) * 100) / 100));
}

export function minesMultiplierLadder(bombs, currentSafe = 0, count = 4) {
  const b = MINES_BOMB_OPTIONS.includes(Number(bombs)) ? Number(bombs) : 5;
  const maxSafe = MINES_TILES - b;
  const start = Math.max(1, Math.floor(Number(currentSafe) || 0) + 1);
  const out = [];
  for (let s = start; s <= maxSafe && out.length < count; s++) {
    out.push({ step: s, mult: minesMultiplier(s, b) });
  }
  return out;
}

function freshMinesTiles() {
  const tiles = [];
  for (let idx = 0; idx < MINES_TILES; idx++) {
    tiles.push({ idx, state: 'covered', flipT: 0, glowT: 0, revealT: 0, hitAt: -1 });
  }
  return tiles;
}

export function createMinesRun(cfg = {}) {
  const config = normalizeMinesConfig(cfg);
  return {
    config,
    status: 'idle',
    tiles: freshMinesTiles(),
    bombSet: [],
    safeOpened: 0,
    mult: 1,
    currentPayout: 0,
    coinsWon: 0,
    gemsWon: 0,
    embersWon: 0,
    jackpot: false,
    slapAnim: null,
    particles: [],
    popups: [],
    shakeT: 0,
    bustT: 99,
    cashoutT: 0,
    lastEvent: null,
    elapsed: 0,
    unlockedWorlds: !!cfg.unlockedWorlds,
    startedAt: Date.now(),
  };
}

export function startMinesRun(run, rng = Math.random) {
  if (!run) return false;
  const indices = Array.from({ length: MINES_TILES }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = indices[i];
    indices[i] = indices[j];
    indices[j] = tmp;
  }
  run.config = normalizeMinesConfig(run.config);
  run.bombSet = indices.slice(0, run.config.bombs);
  run.tiles = freshMinesTiles();
  run.status = 'playing';
  run.safeOpened = 0;
  run.mult = 1;
  run.currentPayout = 0;
  run.coinsWon = 0;
  run.gemsWon = 0;
  run.embersWon = 0;
  run.jackpot = false;
  run.slapAnim = null;
  run.particles = [];
  run.popups = [];
  run.shakeT = 0;
  run.bustT = 99;
  run.cashoutT = 0;
  run.lastEvent = null;
  run.startedAt = Date.now();
  return true;
}

function spawnMinesSparks(run, cx, cy, count, palette, speedBase, rng) {
  for (let i = 0; i < count; i++) {
    const ang = rng() * Math.PI * 2;
    const spd = speedBase * (0.45 + rng() * 0.9);
    run.particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 45,
      color: palette[i % palette.length],
      r: 2.4 + rng() * 2.4,
      life: 0.45 + rng() * 0.35,
      maxLife: 0.8,
    });
  }
}

function revealRemainingBombs(run) {
  // Staggered 3D flips (flipT > 1 waits covered, then flips 1 -> 0)
  // so the remaining traps ripple open instead of popping at once.
  let order = 0;
  for (const bIdx of run.bombSet) {
    if (run.tiles[bIdx] && run.tiles[bIdx].state === 'covered') {
      run.tiles[bIdx].state = 'bombMissed';
      run.tiles[bIdx].flipT = 1 + order * 0.22;
      run.tiles[bIdx].glowT = 0.55;
      order += 1;
    }
  }
}

export function slapMinesTile(run, idx, rng = Math.random) {
  if (!run || run.status !== 'playing') return { ok: false, reason: 'not_playing' };
  if (run.slapAnim && run.slapAnim.t < 0.12) return { ok: false, reason: 'animating' };
  const i = Math.floor(Number(idx));
  if (!Number.isFinite(i) || i < 0 || i >= MINES_TILES) return { ok: false, reason: 'bad_idx' };
  const tile = run.tiles[i];
  if (!tile || tile.state !== 'covered') return { ok: false, reason: 'already_open' };

  const rect = minesTileRect(i);
  run.slapAnim = {
    tileIdx: i,
    t: 0,
    dur: 0.34,
    side: (i % MINES_GRID) >= 2 ? 'R' : 'L',
    hit: false,
  };

  if (run.bombSet.includes(i)) {
    tile.state = 'bomb';
    tile.flipT = 1;
    tile.glowT = 1;
    tile.revealT = 1;
    tile.hitAt = run.elapsed;
    revealRemainingBombs(run);
    run.status = 'bust';
    run.bustT = 0;
    run.coinsWon = 0;
    run.currentPayout = 0;
    run.shakeT = 0.38;
    run.lastEvent = { type: 'boom', tileIdx: i, x: rect.cx, y: rect.cy, t: run.elapsed };
    spawnMinesSparks(run, rect.cx, rect.cy, 22, ['#ef4444', '#f97316', '#fde047', '#451a03'], 155, rng);
    run.popups.push({
      x: rect.cx,
      y: rect.cy - 10,
      vy: -44,
      text: '[[ico:burst]] TRAP!',
      color: '#b91c1c',
      life: 1.05,
      maxLife: 1.05,
    });
    return { ok: true, outcome: 'bust', tileIdx: i, x: rect.cx, y: rect.cy, coinsWon: 0 };
  }

  tile.state = 'safe';
  tile.flipT = 1;
  tile.glowT = 1;
  tile.revealT = 1;
  tile.hitAt = run.elapsed;
  run.safeOpened += 1;
  run.mult = minesMultiplier(run.safeOpened, run.config.bombs);
  run.currentPayout = Math.round(run.config.bet * run.mult);
  run.shakeT = 0.10;
  spawnMinesSparks(run, rect.cx, rect.cy, 12, ['#f59e0b', '#fde047', '#10b981'], 115, rng);
  run.popups.push({
    x: rect.cx,
    y: rect.cy - 10,
    vy: -40,
    text: `+${run.mult}×`,
    color: '#15803d',
    life: 0.9,
    maxLife: 0.9,
  });

  if (run.safeOpened >= MINES_TILES - run.config.bombs) {
    run.status = 'cleared';
    run.coinsWon = run.currentPayout;
    run.jackpot = true;
    run.gemsWon = MINES_CLEAR_GEMS;
    run.embersWon = 0;
    run.shakeT = 0.30;
    run.cashoutT = 1;
    run.lastEvent = { type: 'cleared', tileIdx: i, x: rect.cx, y: rect.cy, mult: run.mult, safeOpened: run.safeOpened, t: run.elapsed };
    revealRemainingBombs(run);
    spawnMinesSparks(run, rect.cx, rect.cy, 26, ['#f59e0b', '#fde047', '#38bdf8', '#10b981'], 165, rng);
    return {
      ok: true,
      outcome: 'cleared',
      tileIdx: i,
      x: rect.cx,
      y: rect.cy,
      mult: run.mult,
      coinsWon: run.coinsWon,
      gemsWon: run.gemsWon,
    };
  }

  run.lastEvent = { type: 'safe', tileIdx: i, x: rect.cx, y: rect.cy, mult: run.mult, safeOpened: run.safeOpened, t: run.elapsed };
  return {
    ok: true,
    outcome: 'safe',
    tileIdx: i,
    x: rect.cx,
    y: rect.cy,
    mult: run.mult,
    currentPayout: run.currentPayout,
  };
}

export function cashOutMinesRun(run) {
  if (!run || run.status !== 'playing' || run.safeOpened <= 0) {
    return { ok: false, reason: 'cannot_cashout' };
  }
  run.status = 'cashed';
  run.coinsWon = run.currentPayout;
  run.embersWon = 0;
  run.cashoutT = 1;
  run.lastEvent = { type: 'cashout', x: MINES_W / 2, y: MINES_H / 2, mult: run.mult, coinsWon: run.coinsWon, t: run.elapsed };
  revealRemainingBombs(run);
  return { ok: true, coinsWon: run.coinsWon, mult: run.mult, x: MINES_W / 2, y: MINES_H / 2 };
}

export function stepMinesRun(run, dtRaw) {
  if (!run) return;
  const dt = Math.max(0.001, Math.min(0.05, Number(dtRaw) || 0.016));
  run.elapsed += dt;
  if (run.shakeT > 0) run.shakeT = Math.max(0, run.shakeT - dt);
  if (run.cashoutT > 0) run.cashoutT = Math.max(0, run.cashoutT - dt * 1.4);
  if (run.bustT < 99) run.bustT += dt;
  if (run.celebration) {
    run.celebration.t += dt;
    if (run.celebration.t >= run.celebration.dur) run.celebration = null;
  }
  if (run.slapAnim) {
    run.slapAnim.t += dt;
    if (run.slapAnim.t >= 0.14) run.slapAnim.hit = true;
    if (run.slapAnim.t >= run.slapAnim.dur) run.slapAnim = null;
  }
  for (const t of run.tiles) {
    if (t.flipT > 0) t.flipT = Math.max(0, t.flipT - dt * 3.4);
    if (t.glowT > 0) t.glowT = Math.max(0, t.glowT - dt * 2.2);
    if (t.revealT > 0 && t.flipT <= 1) t.revealT = Math.max(0, t.revealT - dt * 1.8);
  }
  for (let i = run.particles.length - 1; i >= 0; i--) {
    const p = run.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += (p.shape === 'rect' ? 430 : 320) * dt;
    if (p.vr) p.rot = (p.rot || 0) + p.vr * dt;
    p.life -= dt;
    if (p.life <= 0) run.particles.splice(i, 1);
  }
  for (let i = run.popups.length - 1; i >= 0; i--) {
    const pop = run.popups[i];
    pop.y += pop.vy * dt;
    pop.life -= dt;
    if (pop.life <= 0) run.popups.splice(i, 1);
  }
}

// =====================================================================
// SLAP WHEEL — Gilded Prize Wheel (92% EV at every risk, owner
// 2026-12-26: match Plinko, bigger top prize, better distribution).
// Weighted slices: the jackpot is a narrow slice (15x/30x/50x at
// 1.0%/0.8%/0.8%) so the rest of the wheel can pay often — profit
// rate 28%/20%/10%, any-return rate 45%/29%/17% (was 15-19% profit,
// everything else a skull). Outcome is picked by weighted RNG at
// spin start and never altered; edge lives only in this table.
// =====================================================================

// [multiplier, slice weight] — weights sum to 1, sum(mult*weight)=0.92
const WHEEL_PATTERNS = {
  low: [[15,0.010],[0,0.090],[0.5,0.050],[2,0.050],[0,0.090],[1,0.035],[3,0.030],[0,0.090],[0.5,0.050],[1.5,0.040],[0,0.090],[5,0.030],[1,0.035],[0,0.090],[2,0.050],[3,0.030],[1.5,0.040],[0,0.100]],
  medium: [[30,0.008],[0,0.088],[0.5,0.030],[2,0.040],[0,0.088],[4,0.025],[0,0.088],[1,0.030],[8,0.025],[0,0.088],[0.5,0.030],[2,0.040],[0,0.088],[1.5,0.040],[0,0.088],[4,0.025],[0,0.089],[0,0.090]],
  high: [[50,0.008],[0,0.090],[0.5,0.020],[2,0.015],[0,0.090],[4,0.020],[0,0.090],[1,0.015],[10,0.025],[0,0.090],[0.5,0.020],[2,0.015],[0,0.090],[4,0.020],[0,0.090],[1,0.015],[0,0.090],[0,0.098],[0,0.099]],
};

function wheelRisk(risk) {
  return WHEEL_RISKS.includes(risk) ? risk : 'medium';
}

export function normalizeWheelConfig(cfg = {}, minBet) {
  const floor = Math.max(1, Math.round(Number(minBet ?? cfg.minBet) || WHEEL_MIN_BET));
  const bet = Math.max(floor, Math.round(Number(cfg.bet) || floor));
  return { bet, risk: wheelRisk(cfg.risk), minBet: floor };
}

function wheelSliceStyle(mult, idx) {
  if (mult >= 15) return { tier: 'jackpot', jackpot: true, bg: '#ffd60a', color: '#451a03' };
  if (mult >= 5) return { tier: 'high', jackpot: false, bg: '#e85d4a', color: '#fffaf0' };
  if (mult >= 2.5) return { tier: 'good', jackpot: false, bg: '#f59e0b', color: '#451a03' };
  if (mult > 1) return { tier: 'good', jackpot: false, bg: '#3ecf9b', color: '#064e3b' };
  if (mult === 1) return { tier: 'even', jackpot: false, bg: '#a7e8c5', color: '#064e3b' };
  if (mult > 0) return { tier: 'partial', jackpot: false, bg: '#fde68a', color: '#713f12' };
  const alt = idx % 2 === 0;
  return { tier: 'miss', jackpot: false, bg: alt ? '#ede2cb' : '#dfd0b3', color: '#6b543a' };
}

export function wheelSegments(risk = 'medium') {
  const rk = wheelRisk(risk);
  let acc = 0;
  return WHEEL_PATTERNS[rk].map(([mult, weight], idx) => {
    const st = wheelSliceStyle(mult, idx);
    const start = acc;
    acc += weight;
    return {
      idx, mult, weight, start, end: acc,
      label: mult > 0 ? `${mult}×` : '[[ico:skull]]',
      tier: st.tier, jackpot: st.jackpot,
      gems: st.jackpot ? WHEEL_JACKPOT_GEMS : 0,
      bg: st.bg, color: st.color,
    };
  });
}

export function wheelExpectedValue(risk = 'medium') {
  return wheelSegments(risk).reduce((sum, s) => sum + s.mult * s.weight, 0);
}

export function wheelProfitRate(risk = 'medium') {
  return wheelSegments(risk).filter((s) => s.mult > 1).reduce((sum, s) => sum + s.weight, 0);
}

export function wheelReturnRate(risk = 'medium') {
  return wheelSegments(risk).filter((s) => s.mult > 0).reduce((sum, s) => sum + s.weight, 0);
}

// Slice under the top (12 o'clock) pointer for a wheel rotation.
// Weighted: slice i spans [start, end) of the circle.
export function wheelSegmentAtAngle(angle, segments) {
  const segs = Array.isArray(segments) && segments.length ? segments : wheelSegments('medium');
  const twoPi = Math.PI * 2;
  const rel = (((-Math.PI / 2 - (Number(angle) || 0)) % twoPi) + twoPi) % twoPi;
  const frac = rel / twoPi;
  for (const s of segs) if (frac >= s.start && frac < s.end) return s;
  return segs[segs.length - 1];
}

export function createWheelRun(cfg = {}) {
  const config = normalizeWheelConfig(cfg);
  return {
    config,
    segments: wheelSegments(config.risk),
    angle: 0, startAngle: 0, targetAngle: 0, targetIdx: 0,
    spinT: 0, spinDur: 0, spinSpeed: 0, spinU: 0,
    spinning: false, slapAnim: null, pointerFlick: 0, tickImpulse: 0,
    lastTickAt: -1, winT: 99, lastSegIdx: 0, lastResult: null,
    history: [], particles: [], popups: [], shakeT: 0, elapsed: 0,
    unlockedWorlds: !!cfg.unlockedWorlds, startedAt: Date.now(),
  };
}

export function startWheelSpin(run, rng = Math.random) {
  if (!run || run.spinning) return { ok: false, reason: 'already_spinning' };
  const segs = run.segments || wheelSegments(run.config.risk);
  // Weighted pick: roll a point on the circle, land in its slice.
  const roll = rng();
  let target = segs[segs.length - 1];
  for (const s of segs) if (roll >= s.start && roll < s.end) { target = s; break; }
  const targetIdx = target.idx;
  // Land inside the slice, clear of its edges (narrow jackpot incl.).
  const landFrac = target.start + target.weight * (0.22 + rng() * 0.56);
  const twoPi = Math.PI * 2;
  const sliceOffset = landFrac * twoPi;
  const desiredMod = ((-Math.PI / 2 - sliceOffset) % twoPi + twoPi) % twoPi;
  const curMod = ((run.angle % twoPi) + twoPi) % twoPi;
  const deltaMod = (desiredMod - curMod + twoPi) % twoPi;
  const extraSpins = (6 + Math.floor(rng() * 3)) * twoPi;

  run.startAngle = run.angle;
  run.targetIdx = targetIdx;
  run.targetAngle = run.angle + extraSpins + deltaMod;
  run.spinT = 0;
  run.spinDur = 4.3 + rng() * 0.7;
  run.spinSpeed = 0;
  run.spinU = 0;
  run.tickImpulse = 0;
  run.spinning = true;
  run.winT = 99;
  run.slapAnim = { t: 0, dur: 0.42, impacted: false };
  run.lastResult = null;
  run.startedAt = Date.now();
  return { ok: true, targetIdx };
}

export function stepWheelRun(run, dtRaw, rng = Math.random) {
  const out = { pegTicks: 0, tickEvents: [], slapImpact: false, justFinished: false, result: null, popup: null };
  if (!run) return out;
  const dt = Math.max(0.001, Math.min(0.05, Number(dtRaw) || 0.016));
  run.elapsed += dt;
  if (run.shakeT > 0) run.shakeT = Math.max(0, run.shakeT - dt);
  if (run.celebration) {
    run.celebration.t += dt;
    if (run.celebration.t >= run.celebration.dur) run.celebration = null;
  }
  if (run.pointerFlick > 0) run.pointerFlick = Math.max(0, run.pointerFlick - dt * 9);
  if (run.tickImpulse > 0) run.tickImpulse = Math.max(0, run.tickImpulse - dt * 7);
  if (run.winT < 99) run.winT += dt;

  if (run.slapAnim) {
    run.slapAnim.t += dt;
    if (!run.slapAnim.impacted && run.slapAnim.t >= 0.14) {
      run.slapAnim.impacted = true;
      run.shakeT = 0.18;
      out.slapImpact = true;
      for (let i = 0; i < 14; i++) {
        const ang = -Math.PI * 0.35 + rng() * Math.PI * 0.7;
        const spd = 80 + rng() * 110;
        run.particles.push({
          x: 378, y: 234,
          vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 30,
          color: i % 2 ? '#fde047' : '#f59e0b',
          r: 2.8, life: 0.5, maxLife: 0.5,
        });
      }
    }
    if (run.slapAnim.t >= run.slapAnim.dur) run.slapAnim = null;
  }

  for (let i = run.particles.length - 1; i >= 0; i--) {
    const p = run.particles[i];
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vy += (p.shape === 'rect' ? 430 : 290) * dt;
    if (p.vr) p.rot = (p.rot || 0) + p.vr * dt;
    p.life -= dt;
    if (p.life <= 0) run.particles.splice(i, 1);
  }
  for (let i = run.popups.length - 1; i >= 0; i--) {
    const pop = run.popups[i];
    pop.y += pop.vy * dt;
    pop.life -= dt;
    if (pop.life <= 0) run.popups.splice(i, 1);
  }

  if (run.spinning) {
    run.spinT += dt;
    const impactDelay = 0.14;
    if (run.spinT > impactDelay) {
      const spinElapsed = run.spinT - impactDelay;
      const u = Math.min(1, spinElapsed / Math.max(0.5, run.spinDur - impactDelay));
      // Quintic ease-out: fast launch, long crawling finish so the
      // last slices tick past the pointer one by one (tension).
      const eased = 1 - Math.pow(1 - u, 5);
      const prevAngle = run.angle;
      run.angle = run.startAngle + (run.targetAngle - run.startAngle) * eased;
      run.spinU = u;
      run.spinSpeed = Math.max(0, (run.angle - prevAngle) / dt);

      const curSeg = wheelSegmentAtAngle(run.angle, run.segments);
      if (curSeg && curSeg.idx !== run.lastSegIdx) {
        if (run.lastSegIdx >= 0) {
          out.pegTicks += 1;
          run.pointerFlick = 1;
          run.tickImpulse = 1;
          run.lastTickAt = run.elapsed;
          out.tickEvents.push({
            x: 196, y: 40,
            speedFrac: Math.max(0.2, Math.min(1.5, run.spinSpeed / 18)),
          });
        }
        run.lastSegIdx = curSeg.idx;
      }

      if (u >= 1) {
        run.angle = run.targetAngle;
        run.spinning = false;
        run.spinSpeed = 0;
        run.spinU = 1;
        const seg = wheelSegmentAtAngle(run.angle, run.segments);
        const coinsWon = Math.round(run.config.bet * seg.mult);
        const gemsWon = seg.jackpot ? WHEEL_JACKPOT_GEMS : 0;
        // Honest near-miss: landed in a slice touching the jackpot.
        const n = run.segments.length;
        const nearMiss = !seg.jackpot
          && (run.segments[(seg.idx + 1) % n].jackpot || run.segments[(seg.idx - 1 + n) % n].jackpot);
        const result = { seg, coinsWon, gemsWon, embersWon: 0, jackpot: seg.jackpot, nearMiss };
        run.lastResult = result;
        run.winT = 0;
        run.history.push({ label: seg.label, mult: seg.mult, tier: seg.tier, jackpot: seg.jackpot });
        if (run.history.length > 8) run.history.shift();
        if (seg.mult >= 2 || seg.jackpot) {
          run.shakeT = seg.jackpot ? 0.34 : 0.15;
          const pCount = seg.jackpot ? 36 : 14;
          for (let i = 0; i < pCount; i++) {
            const ang = -Math.PI * (0.1 + 0.8 * rng());
            const spd = 95 + rng() * 160;
            run.particles.push({
              x: 196, y: 48,
              vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
              color: seg.jackpot ? '#f59e0b' : seg.bg,
              r: seg.jackpot ? 3.6 : 2.6,
              life: 0.7 + rng() * 0.3, maxLife: 1.0,
            });
          }
        }
        const winPop = {
          x: 196, y: 44, vy: -36,
          text: seg.jackpot ? `[[ico:slot]] ${seg.label}` : nearMiss ? '[[ico:scared]] SO CLOSE!' : seg.mult > 0 ? `${seg.label}` : '[[ico:skull]] MISS',
          color: seg.jackpot ? '#b45309' : nearMiss ? '#dc2626' : seg.mult > 1 ? '#15803d' : seg.mult > 0 ? '#047857' : '#b91c1c',
          life: 1.15, maxLife: 1.15,
        };
        run.popups.push(winPop);
        result.popup = winPop;
        out.popup = winPop;
        out.justFinished = true;
        out.result = result;
      }
    }
  }
  return out;
}

// =====================================================================
// VAULT AD CADENCE — per-game interstitials (owner 2026-12-26)
// Each game counts ONLY its own plays: an interstitial after every
// 5th Plinko PLAY press (plinko.js), every 5th completed Mines round
// and every 5th Wheel spin. Counters are separate fields on the
// shared Vault session object, so switching tabs never mixes or
// resets another game's count; they die with the session on exit
// (the exit ad fires then, never stacked). Ads-removed players never
// queue; a genuine no-fill spends the trigger (engine side).
// =====================================================================

export const MINES_AD_EVERY_PLAYS = 5;
export const WHEEL_AD_EVERY_SPINS = 5;

export function createVaultAdCadence() {
  return { minesPlays: 0, wheelSpins: 0 };
}

// outcome: 'cashout' (cashed out or full clear) or 'loss' (bust) —
// either way it is one completed Mines play. Queues one ad on every
// 5th Mines play. Returns 1 if an ad was queued.
export function noteMinesResult(cadence, outcome, adsAllowed = true) {
  if (!cadence) return 0;
  if (outcome !== 'cashout' && outcome !== 'loss') return 0;
  cadence.minesPlays = Math.max(0, Math.floor(cadence.minesPlays || 0)) + 1;
  if (cadence.minesPlays % MINES_AD_EVERY_PLAYS !== 0) return 0;
  if (!adsAllowed) return 0;
  cadence.pendingAds = Math.max(0, Math.floor(cadence.pendingAds || 0)) + 1;
  return 1;
}

// Queues one ad after every 5th completed spin. Returns 1 if queued.
export function noteWheelSpin(cadence, adsAllowed = true) {
  if (!cadence) return 0;
  cadence.wheelSpins = Math.max(0, Math.floor(cadence.wheelSpins || 0)) + 1;
  if (cadence.wheelSpins % WHEEL_AD_EVERY_SPINS !== 0) return 0;
  if (!adsAllowed) return 0;
  cadence.pendingAds = Math.max(0, Math.floor(cadence.pendingAds || 0)) + 1;
  return 1;
}
