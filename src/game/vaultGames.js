// Pure zero-DOM state machines & fair math for Slap Mines, Slap Crash and Slap Dice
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
// hit ON a play meeting the wager gate (prevents min-bet jackpot farming).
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
// kind: 'mines' (cashout/clear), 'crash' (cash-out) or 'dice' (win).
export function vaultCelebrationFor(mult, kind = 'crash', cleared = false) {
  const m = Number(mult) || 0;
  if (kind === 'mines') {
    if (cleared) return { word: 'VAULT CLEAR!', tier: 3 };
    if (m >= 20) return { word: 'MEGA WIN!', tier: 3 };
    if (m >= 8) return { word: 'BIG WIN!', tier: 2 };
    if (m >= 4) return { word: 'NICE WIN!', tier: 1 };
    return null;
  }
  if (kind === 'dice') {
    if (m >= 10) return { word: 'JACKPOT!', tier: 3 };
    if (m >= 5) return { word: 'MEGA WIN!', tier: 2 };
    if (m >= 2.5) return { word: 'BIG WIN!', tier: 1 };
    return null;
  }
  if (m >= 25) return { word: 'JACKPOT!', tier: 3 };
  if (m >= 10) return { word: 'MEGA WIN!', tier: 2 };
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

export const CRASH_W = 460;
export const CRASH_H = 440;
export const CRASH_MIN_BET = VAULT_LIMITS.minBet;
export const DICE_W = 460;
export const DICE_H = 440;
export const DICE_MIN_BET = VAULT_LIMITS.minBet;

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
// SLAP CRASH — multiplier climbs, slap to cash out before it crashes.
// 92% EV at ANY cash-out target, unrigged: the crash point is drawn
// once at round start from P(crash >= m) = 0.92 / m (m >= 1), so
// cashing at m pays m with probability 0.92/m => EV exactly 0.92.
// ~8% of rounds crash instantly at 1.00x. Cap 100x auto-cashes.
// The outcome is never altered after the draw; edge is the 0.92.
// =====================================================================

export const CRASH_MAX_MULT = 100;
export const CRASH_GROWTH = 0.22; // mult = e^(0.22*t): 2x~3.2s, 10x~10.5s
export const CRASH_JACKPOT_MULT = 25;
export const CRASH_JACKPOT_GEMS = 2;
export const CRASH_AUTO_OPTIONS = [0, 1.5, 2, 3, 5];

export function crashPointFromRoll(u) {
  const x = Math.max(0, Math.min(0.999999, Number(u) || 0));
  return Math.min(CRASH_MAX_MULT, 0.92 / (1 - x));
}
export function crashSurvivalProb(mult) {
  const m = Number(mult) || 0;
  if (m <= 0.92) return 1;
  return Math.min(1, 0.92 / m);
}
export function crashExpectedValue(targetMult) {
  const m = Math.max(1, Math.min(CRASH_MAX_MULT, Number(targetMult) || 1));
  return m * crashSurvivalProb(m); // exactly 0.92 for 1 <= m <= 100
}
export function crashMultAtTime(tSec) {
  return Math.exp(CRASH_GROWTH * Math.max(0, Number(tSec) || 0));
}

export function normalizeCrashConfig(cfg = {}, minBet) {
  const floor = Math.max(1, Math.round(Number(minBet ?? cfg.minBet) || CRASH_MIN_BET));
  const bet = Math.max(floor, Math.round(Number(cfg.bet) || floor));
  const autoCash = CRASH_AUTO_OPTIONS.includes(Number(cfg.autoCash)) ? Number(cfg.autoCash) : 0;
  return { bet, autoCash, minBet: floor };
}

export function createCrashRun(cfg = {}) {
  return {
    config: normalizeCrashConfig(cfg),
    status: 'idle', // idle | running | cashed | bust
    crashPoint: 0, mult: 1, runT: 0, lastResult: null,
    // Ghost shadow: after a cash-out the multiplier keeps climbing
    // (dashed, translucent) up to the would-be crash point so the
    // player sees how high it would have gone. Display only.
    ghostMult: 0, ghostT: 0, ghostDur: 0, ghostDone: false,
    coinsWon: 0, gemsWon: 0, history: [],
    particles: [], popups: [], shakeT: 0, elapsed: 0, endT: 99,
    unlockedWorlds: !!cfg.unlockedWorlds, startedAt: Date.now(),
  };
}

export function startCrashRun(run, rng = Math.random) {
  if (!run || run.status === 'running') return { ok: false, reason: 'already_running' };
  run.config = normalizeCrashConfig(run.config);
  // Reveal a skipped ghost's crash point in history before relaunch.
  if (run.ghostDur > 0 && !run.ghostDone && run.history.length) {
    run.history[run.history.length - 1].label = Math.max(1, run.crashPoint).toFixed(2) + '×';
  }
  run.crashPoint = crashPointFromRoll(rng());
  run.status = 'running';
  run.mult = 1; run.runT = 0; run.endT = 99;
  run.ghostMult = 0; run.ghostT = 0; run.ghostDur = 0; run.ghostDone = false;
  run.coinsWon = 0; run.gemsWon = 0; run.lastResult = null;
  run.particles = []; run.popups = []; run.shakeT = 0;
  run.startedAt = Date.now();
  return { ok: true };
}

function settleCrash(run, outcome, mult, rng = Math.random) {
  const m = outcome === 'cashed' ? Math.max(1, Math.min(CRASH_MAX_MULT, mult)) : 0;
  run.status = outcome;
  run.endT = 0;
  run.mult = outcome === 'cashed' ? m : Math.max(1, run.crashPoint);
  run.coinsWon = outcome === 'cashed' ? Math.round(run.config.bet * m) : 0;
  const jackpot = outcome === 'cashed' && m >= CRASH_JACKPOT_MULT;
  run.gemsWon = jackpot ? CRASH_JACKPOT_GEMS : 0;
  const result = { outcome, mult: m, crashPoint: run.crashPoint, coinsWon: run.coinsWon, gemsWon: run.gemsWon, jackpot };
  run.lastResult = result;
  // Ghost shadow climb after cashing out early: compressed time so
  // even a 100x would-be crash finishes in ~3s, never a long wait.
  if (outcome === 'cashed' && run.crashPoint > m * 1.01) {
    run.ghostMult = m; run.ghostT = 0; run.ghostDone = false;
    const realSecs = Math.log(run.crashPoint / m) / CRASH_GROWTH;
    run.ghostDur = Math.max(0.9, Math.min(3.0, 0.7 + realSecs * 0.28));
  } else {
    run.ghostMult = 0; run.ghostT = 0; run.ghostDur = 0; run.ghostDone = true;
  }
  // History chip would spoil the ghost's target — reveal it only
  // once the ghost actually crashes.
  run.history.push({ label: run.ghostDur > 0 ? '👻 …' : Math.max(1, run.crashPoint).toFixed(2) + '×', mult: run.crashPoint, tier: outcome === 'cashed' ? 'good' : 'miss', jackpot });
  if (run.history.length > 8) run.history.shift();
  run.shakeT = outcome === 'bust' ? 0.34 : jackpot ? 0.3 : 0.12;
  const n = outcome === 'bust' ? 26 : jackpot ? 36 : 14;
  for (let i = 0; i < n; i++) {
    const ang = -Math.PI * (0.08 + 0.84 * rng());
    const spd = 90 + rng() * 170;
    run.particles.push({ x: CRASH_W / 2, y: 170, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
      color: outcome === 'bust' ? ['#ef4444', '#f97316', '#451a03'][i % 3] : ['#f59e0b', '#3ecf9b', '#ffd60a'][i % 3],
      r: 3, life: 0.7 + rng() * 0.35, maxLife: 1.05 });
  }
  run.popups.push({ x: CRASH_W / 2, y: 408, vy: -38,
    text: outcome === 'bust' ? '[[ico:burst]] CRASHED!' : m.toFixed(2) + '×',
    color: outcome === 'bust' ? '#b91c1c' : '#15803d', life: 1.15, maxLife: 1.15 });
  return result;
}

export function cashOutCrashRun(run, rng = Math.random) {
  if (!run || run.status !== 'running') return { ok: false, reason: 'not_running' };
  if (run.crashPoint < 1 || run.mult >= run.crashPoint) {
    return { ok: true, result: settleCrash(run, 'bust', 0, rng) };
  }
  return { ok: true, result: settleCrash(run, 'cashed', run.mult, rng) };
}

export function stepCrashRun(run, dtRaw, rng = Math.random) {
  const out = { justFinished: false, result: null, crossedMult: 0 };
  if (!run) return out;
  const dt = Math.max(0.001, Math.min(0.05, Number(dtRaw) || 0.016));
  run.elapsed += dt;
  if (run.shakeT > 0) run.shakeT = Math.max(0, run.shakeT - dt);
  if (run.endT < 99) run.endT += dt;
  if (run.celebration) { run.celebration.t += dt; if (run.celebration.t >= run.celebration.dur) run.celebration = null; }
  for (let i = run.particles.length - 1; i >= 0; i--) {
    const p = run.particles[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 330 * dt; p.life -= dt;
    if (p.life <= 0) run.particles.splice(i, 1);
  }
  for (let i = run.popups.length - 1; i >= 0; i--) {
    const pop = run.popups[i]; pop.y += pop.vy * dt; pop.life -= dt;
    if (pop.life <= 0) run.popups.splice(i, 1);
  }
  // Ghost shadow keeps climbing after a cash-out (display only;
  // the round is already settled and paid).
  if (run.status === 'cashed' && run.ghostDur > 0 && !run.ghostDone && run.lastResult) {
    run.ghostT += dt;
    const u = Math.min(1, run.ghostT / run.ghostDur);
    // Ease-out in log space: fast at first, crawling into the crash.
    const e = 1 - Math.pow(1 - u, 2.2);
    const from = Math.log(Math.max(1, run.lastResult.mult));
    const to = Math.log(Math.max(1, run.crashPoint));
    run.ghostMult = Math.exp(from + (to - from) * e);
    if (u >= 1) {
      run.ghostMult = Math.max(1, run.crashPoint);
      run.ghostDone = true;
      out.ghostCrashed = true;
      const last = run.history[run.history.length - 1];
      if (last) last.label = Math.max(1, run.crashPoint).toFixed(2) + '×';
      for (let i = 0; i < 16; i++) {
        const ang = -Math.PI * (0.08 + 0.84 * rng());
        const spd = 60 + rng() * 120;
        run.particles.push({ x: CRASH_W / 2, y: 170, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
          color: ['#94a3b8', '#d63a2a', '#f97316'][i % 3], r: 3, life: 0.6 + rng() * 0.3, maxLife: 0.9 });
      }
    }
  }
  if (run.status !== 'running') return out;
  const prev = run.mult;
  run.runT += dt;
  run.mult = crashMultAtTime(run.runT);
  if (Math.floor(run.mult) > Math.floor(prev)) out.crossedMult = Math.floor(run.mult);
  const auto = run.config.autoCash;
  // Auto-cash settles at the exact target if the crash point allows it,
  // even when a frame jumps past it. Crash wins ties below the target.
  if (auto > 0 && auto <= run.crashPoint && run.mult >= auto) {
    out.result = settleCrash(run, 'cashed', auto, rng); out.justFinished = true; return out;
  }
  const crashT = run.crashPoint <= 1 ? 0.18 : Math.log(run.crashPoint) / CRASH_GROWTH;
  if (run.runT >= crashT) {
    out.result = settleCrash(run, 'bust', 0, rng); out.justFinished = true; return out;
  }
  if (run.mult >= CRASH_MAX_MULT) {
    out.result = settleCrash(run, 'cashed', CRASH_MAX_MULT, rng); out.justFinished = true;
  }
  return out;
}

// =====================================================================
// SLAP DICE — percentile dice (Stake-style over/under), 92% EV.
// Pick win chance 5-90% and UNDER/OVER; payout = 0.92 / chance, so
// EV = chance * payout = exactly 0.92 at every setting. The roll
// (uniform 0.00-99.99) is drawn once at roll start, never altered.
// =====================================================================

export const DICE_CHANCE_MIN = 5;
export const DICE_CHANCE_MAX = 90;
export const DICE_JACKPOT_MULT = 10;
export const DICE_JACKPOT_GEMS = 2;

export function normalizeDiceConfig(cfg = {}, minBet) {
  const floor = Math.max(1, Math.round(Number(minBet ?? cfg.minBet) || DICE_MIN_BET));
  const bet = Math.max(floor, Math.round(Number(cfg.bet) || floor));
  let chance = Number(cfg.chance);
  if (!Number.isFinite(chance)) chance = 50;
  chance = Math.max(DICE_CHANCE_MIN, Math.min(DICE_CHANCE_MAX, Math.round(chance / 5) * 5));
  const direction = cfg.direction === 'over' ? 'over' : 'under';
  return { bet, chance, direction, minBet: floor };
}
export function diceMultiplier(chance) {
  const c = Math.max(DICE_CHANCE_MIN, Math.min(DICE_CHANCE_MAX, Number(chance) || 50));
  return 92 / c;
}
export function diceThreshold(cfg = {}) {
  const c = normalizeDiceConfig(cfg);
  return c.direction === 'under' ? c.chance : 100 - c.chance;
}
export function diceIsWin(roll, cfg = {}) {
  const c = normalizeDiceConfig(cfg);
  const t = c.direction === 'under' ? c.chance : 100 - c.chance;
  return c.direction === 'under' ? roll < t : roll > t;
}
export function diceExpectedValue(chance) {
  const c = Math.max(DICE_CHANCE_MIN, Math.min(DICE_CHANCE_MAX, Number(chance) || 50));
  return (c / 100) * diceMultiplier(c); // exactly 0.92
}

export function createDiceRun(cfg = {}) {
  return {
    config: normalizeDiceConfig(cfg),
    status: 'idle', // idle | rolling | won | lost
    roll: null, displayRoll: 50, displayStart: 50, rollT: 0, rollDur: 1.15, lastResult: null,
    coinsWon: 0, gemsWon: 0, history: [],
    particles: [], popups: [], shakeT: 0, elapsed: 0, endT: 99,
    unlockedWorlds: !!cfg.unlockedWorlds, startedAt: Date.now(),
  };
}

export function startDiceRoll(run, rng = Math.random) {
  if (!run || run.status === 'rolling') return { ok: false, reason: 'already_rolling' };
  run.config = normalizeDiceConfig(run.config);
  run.roll = rng() * 100;
  run.displayStart = run.lastResult ? run.displayRoll : 50;
  run.status = 'rolling'; run.rollT = 0; run.endT = 99;
  run.coinsWon = 0; run.gemsWon = 0; run.lastResult = null;
  run.particles = []; run.popups = []; run.shakeT = 0;
  run.startedAt = Date.now();
  return { ok: true };
}

export function stepDiceRun(run, dtRaw, rng = Math.random) {
  const out = { justFinished: false, result: null, tick: false };
  if (!run) return out;
  const dt = Math.max(0.001, Math.min(0.05, Number(dtRaw) || 0.016));
  run.elapsed += dt;
  if (run.shakeT > 0) run.shakeT = Math.max(0, run.shakeT - dt);
  if (run.endT < 99) run.endT += dt;
  if (run.celebration) { run.celebration.t += dt; if (run.celebration.t >= run.celebration.dur) run.celebration = null; }
  for (let i = run.particles.length - 1; i >= 0; i--) {
    const p = run.particles[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 330 * dt; p.life -= dt;
    if (p.life <= 0) run.particles.splice(i, 1);
  }
  for (let i = run.popups.length - 1; i >= 0; i--) {
    const pop = run.popups[i]; pop.y += pop.vy * dt; pop.life -= dt;
    if (pop.life <= 0) run.popups.splice(i, 1);
  }
  if (run.status !== 'rolling') return out;
  const prevTick = Math.floor(run.rollT / 0.09);
  run.rollT += dt;
  if (Math.floor(run.rollT / 0.09) > prevTick) out.tick = true;
  const u = Math.min(1, run.rollT / run.rollDur);
  // Smooth sweep toward the drawn roll; display only, outcome fixed.
  // Numbers count up through one full turn and decelerate cleanly
  // onto the result (easeOutQuart) — no random per-frame jumping.
  if (u >= 1) {
    run.displayRoll = run.roll;
  } else {
    const start = run.displayStart ?? 50;
    const travel = 100 + (((run.roll - start) % 100) + 100) % 100;
    const e = 1 - Math.pow(1 - u, 4);
    run.displayRoll = (start + travel * e) % 100;
  }
  if (u < 1) return out;
  const mult = diceMultiplier(run.config.chance);
  const won = diceIsWin(run.roll, run.config);
  run.status = won ? 'won' : 'lost';
  run.endT = 0;
  run.coinsWon = won ? Math.round(run.config.bet * mult) : 0;
  const jackpot = won && mult >= DICE_JACKPOT_MULT;
  run.gemsWon = jackpot ? DICE_JACKPOT_GEMS : 0;
  const result = { outcome: won ? 'won' : 'lost', roll: run.roll, mult: won ? mult : 0, coinsWon: run.coinsWon, gemsWon: run.gemsWon, jackpot };
  run.lastResult = result;
  run.history.push({ label: run.roll.toFixed(1), mult: won ? mult : 0, tier: won ? 'good' : 'miss', jackpot });
  if (run.history.length > 8) run.history.shift();
  run.shakeT = won ? (jackpot ? 0.24 : 0.08) : 0.12;
  const n = won ? (jackpot ? 36 : 16) : 12;
  for (let i = 0; i < n; i++) {
    const ang = -Math.PI * (0.08 + 0.84 * rng());
    const spd = 85 + rng() * 160;
    run.particles.push({ x: DICE_W / 2, y: 165, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
      color: won ? ['#f59e0b', '#3ecf9b', '#ffd60a'][i % 3] : ['#94a3b8', '#ef4444'][i % 2],
      r: 3, life: 0.65 + rng() * 0.35, maxLife: 1 });
  }
  run.popups.push({ x: DICE_W / 2, y: 408, vy: -38,
    text: won ? mult.toFixed(2) + '×' : '[[ico:skull]] MISS',
    color: won ? '#15803d' : '#b91c1c', life: 1.15, maxLife: 1.15 });
  out.justFinished = true; out.result = result;
  return out;
}

// =====================================================================
// VAULT AD CADENCE — per-game interstitials (owner 2026-12-26/27)
// Each game counts ONLY its own plays: an interstitial after every
// 5th Plinko PLAY press (plinko.js), every 5th completed Mines
// round, every 5th Crash round and every 5th Dice roll. Counters
// are separate fields on the shared Vault session object, so
// switching tabs never mixes or resets another game's count; they
// die with the session on exit (the exit ad fires then, never
// stacked). Ads-removed players never queue; a genuine no-fill
// spends the trigger (engine side).
// =====================================================================

export const MINES_AD_EVERY_PLAYS = 5;
export const CRASH_AD_EVERY_PLAYS = 5;
export const DICE_AD_EVERY_PLAYS = 5;

export function createVaultAdCadence() {
  return { minesPlays: 0, crashPlays: 0, dicePlays: 0 };
}

function noteVaultGamePlay(cadence, field, every, adsAllowed) {
  if (!cadence) return 0;
  cadence[field] = Math.max(0, Math.floor(cadence[field] || 0)) + 1;
  if (cadence[field] % every !== 0) return 0;
  if (!adsAllowed) return 0;
  cadence.pendingAds = Math.max(0, Math.floor(cadence.pendingAds || 0)) + 1;
  return 1;
}

// outcome: 'cashout' (cashed out or full clear) or 'loss' (bust) —
// either way it is one completed Mines play.
export function noteMinesResult(cadence, outcome, adsAllowed = true) {
  if (outcome !== 'cashout' && outcome !== 'loss') return 0;
  return noteVaultGamePlay(cadence, 'minesPlays', MINES_AD_EVERY_PLAYS, adsAllowed);
}
export function noteCrashResult(cadence, adsAllowed = true) {
  return noteVaultGamePlay(cadence, 'crashPlays', CRASH_AD_EVERY_PLAYS, adsAllowed);
}
export function noteDiceResult(cadence, adsAllowed = true) {
  return noteVaultGamePlay(cadence, 'dicePlays', DICE_AD_EVERY_PLAYS, adsAllowed);
}
