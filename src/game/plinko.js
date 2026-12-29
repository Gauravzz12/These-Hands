// Vault Plinko (Coin Drop): genuine 2D Newtonian physics engine,
// geometrically similar Galton pyramid across 8-16 rows, centre drop
// (no aim, like Stake), and Stake-shaped multiplier tile strips
// scaled to ~92% EV:
// risk level x row count determines the exact tiles (rows+1 tiles).

export const PLINKO_W = 460;
export const PLINKO_H = 440;
export const PLINKO_BUCKET_Y = 384;
export const PLINKO_DROP_Y = 34;
export const PLINKO_BALL_RADIUS = 8;
export const PLINKO_PEG_RADIUS = 5;

export const PLINKO_MIN_BET = 5000; // minimum bet per ball (owner 2026-12-21); MAX stays all-in
export const PLINKO_MAX_BALLS = 100;
export const PLINKO_ROW_OPTIONS = [8, 9, 10, 11, 12, 13, 14, 15, 16];
export const PLINKO_RISKS = ['low', 'medium', 'high'];
export const PLINKO_MAX_RUN_GEMS = 6;
export const PLINKO_JACKPOT_GEMS = 2;
// Daily jackpot-gem cap (2026-12-17 audit): the outer tile pays +2 gems
// at ANY rows/risk, but an 8-row edge lands ~1/128 per ball vs ~1/32768
// at 16 rows, and plays inside a session are unlimited — so the per-run
// cap alone made min-bet 8-row plays a repeatable premium-currency
// faucet (~1.56 expected gems per 100-ball play). Gems are now also
// capped at 6 per calendar day total, counted on the persisted daily
// counters (G.daily.counters.plinkoGems, same day-key/reset convention
// as stage gems). Coin payouts are untouched.
export const PLINKO_MAX_DAILY_GEMS = 6;
// Shared Vault daily gem ceiling across ALL three games (Mines/Crash/Dice
// use counters.vaultGems, cap 12): Plinko gems count against it too,
// so the caps no longer stack to 18/day.
export const VAULT_MAX_DAILY_GEMS = 12;

// Gems still earnable today from Plinko jackpots. Missing/garbage
// counter (old save) counts as 0 used.
function gemCounter(counters, key) {
  const v = counters && typeof counters[key] === 'number' && Number.isFinite(counters[key])
    ? Math.max(0, Math.floor(counters[key])) : 0;
  return v;
}
export function plinkoDailyGemsLeft(counters) {
  return Math.max(0, Math.min(
    PLINKO_MAX_DAILY_GEMS - gemCounter(counters, 'plinkoGems'),
    VAULT_MAX_DAILY_GEMS - gemCounter(counters, 'vaultGems'),
  ));
}

// Consume up to `amount` gems from today's Plinko allowance, mutating
// the persisted daily counters. Returns gems actually granted (partial
// at the boundary, 0 once capped).
export function grantPlinkoDailyGems(counters, amount) {
  if (!counters || !(amount > 0)) return 0;
  const granted = Math.min(Math.floor(amount), plinkoDailyGemsLeft(counters));
  if (granted > 0) {
    counters.plinkoGems = gemCounter(counters, 'plinkoGems') + granted;
    counters.vaultGems = gemCounter(counters, 'vaultGems') + granted;
  }
  return granted;
}
// Owner cadence (2026-12-26): an interstitial after every 5th PLAY
// press / ball-drop batch in a Plinko session — NOT every 5th ball,
// and counted for Plinko only (Mines/Crash/Dice have their own counters).
// Balls per play do not matter. The counter lives on the
// session object, so it persists across plays inside one visit and resets
// when a new session is created (exit / close / tab switch). The ad is
// queued at press time but only shown once that play's balls have all
// landed and any celebration has finished, before the next play.
export const PLINKO_AD_EVERY_PLAYS = 5;

export function createPlinkoAdCadence() {
  return { plays: 0, pendingAds: 0, adShowing: false, adWaitUntil: 0 };
}

// Count one PLAY press and queue an ad on every 5th press (5th, 10th,
// 15th...). Presses are counted even when ads are not allowed (ads
// removed / ads disabled) so the cadence stays aligned, but no ad is
// queued for those players. Returns 1 when this press queued an ad.
export function notePlinkoPlayPress(cadence, adsAllowed = true) {
  if (!cadence) return 0;
  cadence.plays = Math.max(0, Math.floor(cadence.plays || 0)) + 1;
  if (!adsAllowed || cadence.plays % PLINKO_AD_EVERY_PLAYS !== 0) return 0;
  cadence.pendingAds = Math.max(0, Math.floor(cadence.pendingAds || 0)) + 1;
  return 1;
}

// Consume one queued ad at attempt time. A no-fill therefore spends that
// trigger instead of blocking gameplay: the next attempt is the next 5th
// PLAY press. Returns false when nothing is queued or an ad is up.
export function consumePlinkoPendingAd(cadence) {
  if (!cadence || cadence.adShowing) return false;
  const pending = Math.max(0, Math.floor(cadence.pendingAds || 0));
  if (pending <= 0) return false;
  cadence.pendingAds = pending - 1;
  cadence.adShowing = true;
  return true;
}

export function finishPlinkoPendingAd(cadence) {
  if (cadence) cadence.adShowing = false;
}

// Stake Plinko multiplier strips scaled to ~92% EV (owner call
// 2026-12-26: raised from ~85% -- players never felt they could win;
// 92% keeps a house edge while short sessions win far more often).
// Full left -> right tile row for every (rows x risk), tiles =
// rows + 1, mirrored, hot edges / cool centre. Edge tiles are kept
// at their previous values (850x headline intact); the extra return
// went into the frequent mid/centre tiles. Per-combo rounding
// corrections land every combo at 91.7-92.2% EV under the binomial
// centre drop our physics is tuned to match.
const PLINKO_TABLES = {
  8: {
    low: [4.8, 1.9, 1, 1, 0.4, 1, 1, 1.9, 4.8],
    medium: [11, 2.8, 1.3, 0.6, 0.4, 0.6, 1.3, 2.8, 11],
    high: [24, 3.8, 1.4, 0.3, 0.2, 0.3, 1.4, 3.8, 24],
  },
  9: {
    low: [4.8, 1.9, 1.5, 1, 0.6, 0.6, 1, 1.5, 1.9, 4.8],
    medium: [15, 3.7, 1.7, 0.9, 0.4, 0.4, 0.9, 1.7, 3.7, 15],
    high: [36, 6.7, 2, 0.5, 0.2, 0.2, 0.5, 2, 6.7, 36],
  },
  10: {
    low: [7.7, 2.9, 1.2, 1, 1, 0.4, 1, 1, 1.2, 2.9, 7.7],
    medium: [19, 5.1, 2, 1.3, 0.5, 0.4, 0.5, 1.3, 2, 5.1, 19],
    high: [63, 9, 2.7, 0.9, 0.3, 0.2, 0.3, 0.9, 2.7, 9, 63],
  },
  11: {
    low: [7.2, 2.8, 1.8, 1.2, 1, 0.6, 0.6, 1, 1.2, 1.8, 2.8, 7.2],
    medium: [21, 5.9, 2.9, 1.7, 0.7, 0.4, 0.4, 0.7, 1.7, 2.9, 5.9, 21],
    high: [105, 15, 4.8, 1.3, 0.3, 0.2, 0.2, 0.3, 1.3, 4.8, 15, 105],
  },
  12: {
    low: [8.6, 2.7, 1.3, 1.3, 1, 1, 0.4, 1, 1, 1.3, 1.3, 2.7, 8.6],
    medium: [28, 11, 3.9, 2, 1, 0.5, 0.3, 0.5, 1, 2, 3.9, 11, 28],
    high: [140, 22, 7.4, 1.8, 0.7, 0.2, 0.2, 0.2, 0.7, 1.8, 7.4, 22, 140],
  },
  13: {
    low: [6.9, 3.5, 2.9, 1.8, 1.1, 0.9, 0.6, 0.6, 0.9, 1.1, 1.8, 2.9, 3.5, 6.9],
    medium: [37, 13, 5.9, 2.9, 1.2, 0.7, 0.3, 0.3, 0.7, 1.2, 2.9, 5.9, 13, 37],
    high: [220, 36, 10, 3.7, 0.9, 0.2, 0.2, 0.2, 0.2, 0.9, 3.7, 10, 36, 220],
  },
  14: {
    low: [6.1, 4, 1.6, 1.2, 1.2, 1, 1, 0.4, 1, 1, 1.2, 1.2, 1.6, 4, 6.1],
    medium: [50, 15, 6.7, 3.9, 1.7, 1, 0.4, 0.2, 0.4, 1, 1.7, 3.9, 6.7, 15, 50],
    high: [350, 51, 17, 4.6, 1.7, 0.3, 0.2, 0.2, 0.2, 0.3, 1.7, 4.6, 17, 51, 350],
  },
  15: {
    low: [13, 7.4, 2.9, 1.9, 1.4, 1, 1, 0.6, 0.6, 1, 1, 1.4, 1.9, 2.9, 7.4, 13],
    medium: [75, 17, 11, 4.6, 2.9, 1.2, 0.4, 0.3, 0.3, 0.4, 1.2, 2.9, 4.6, 11, 17, 75],
    high: [520, 76, 26, 7.4, 2.8, 0.4, 0.2, 0.2, 0.2, 0.2, 0.4, 2.8, 7.4, 26, 76, 520],
  },
  16: {
    low: [14, 8.4, 1.7, 1.4, 1.2, 1.1, 1, 1, 0.4, 1, 1, 1.1, 1.2, 1.4, 1.7, 8.4, 14],
    medium: [94, 37, 9.2, 4.7, 2.8, 1.4, 1, 0.4, 0.3, 0.4, 1, 1.4, 2.8, 4.7, 9.2, 37, 94],
    high: [850, 124, 25, 8.1, 3.7, 1.8, 0.2, 0.2, 0.2, 0.2, 0.2, 1.8, 3.7, 8.1, 25, 124, 850],
  },
};

// Per-row physics parameters tuned (Monte Carlo, 200k drops/row) so the
// centre-drop landing distribution matches the binomial the tiles are
// priced for: TV distance vs binomial <= 0.015, variance ~= rows/4. Honest Newtonian physics
// only -- drag/friction/restitution/gravity/spawn jitter, no outcome
// scripting, no mid-fall forces. Keep 6 decimals: the distribution
// is chaotically sensitive, 3-decimal rounding measurably shifts tails.
const PLINKO_PHYSICS = {
  8: { dragK: 2.995666, tangentialKeep: 0.385615, restitution: 0.665606, gravScale: 0.854675, spawnJitter: 0.177938, spawnVx: 0.016251, rollDrag: 0.734345 },
  9: { dragK: 2.774303, tangentialKeep: 0.352998, restitution: 0.665579, gravScale: 1.119117, spawnJitter: 0.143327, spawnVx: 0.070949, rollDrag: 1.698611 },
  10: { dragK: 3.791496, tangentialKeep: 0.423840, restitution: 0.642343, gravScale: 1.130520, spawnJitter: 0.117465, spawnVx: 0.041443, rollDrag: 1.108912 },
  11: { dragK: 2.725328, tangentialKeep: 0.390964, restitution: 0.541530, gravScale: 1.010235, spawnJitter: 0.148223, spawnVx: 0.035416, rollDrag: 1.637328 },
  12: { dragK: 4.411992, tangentialKeep: 0.371277, restitution: 0.683373, gravScale: 0.915627, spawnJitter: 0.025798, spawnVx: 0.060826, rollDrag: 0.499410 },
  13: { dragK: 3.017845, tangentialKeep: 0.298670, restitution: 0.594811, gravScale: 0.960093, spawnJitter: 0.140752, spawnVx: 0.064486, rollDrag: 1.807347 },
  14: { dragK: 4.336064, tangentialKeep: 0.279733, restitution: 0.680342, gravScale: 0.948312, spawnJitter: 0.038575, spawnVx: 0.038598, rollDrag: 2.137881 },
  15: { dragK: 3.044845, tangentialKeep: 0.381715, restitution: 0.657599, gravScale: 0.966987, spawnJitter: 0.076387, spawnVx: 0.080990, rollDrag: 0.679247 },
  16: { dragK: 3.834995, tangentialKeep: 0.401604, restitution: 0.557605, gravScale: 0.948675, spawnJitter: 0.167324, spawnVx: 0.035569, rollDrag: 2.008558 },
};

export function plinkoPhysics(rows = 12) {
  return PLINKO_PHYSICS[plinkoRows(rows)];
}

export function plinkoRows(rows) {
  const r = Math.round(Number(rows));
  return Number.isFinite(r) ? Math.max(8, Math.min(16, r)) : 12;
}

export function plinkoRisk(risk) {
  return PLINKO_RISKS.includes(risk) ? risk : 'medium';
}

export function formatMultLabel(mult) {
  const n = Number(mult);
  return `${Number.isInteger(n) ? n : Number(n.toFixed(1))}×`;
}

export function formatMultShort(mult) {
  const n = Number(mult);
  if (n >= 100) return `${Math.round(n)}×`;
  if (n >= 10) return `${Math.round(n)}×`;
  if (n >= 1) return Number.isInteger(n) ? `${n}×` : `${Number(n.toFixed(1))}`;
  return `.${Math.round(n * 10)}`;
}

// Flat solid tile colours (no gradients): discrete bands by distance
// from centre — red edges, orange, yellow, light green, green centre.
const TILE_BANDS = [
  [0.85, [229, 72, 77]], // outermost red
  [0.65, [247, 107, 21]], // tangerine
  [0.45, [255, 178, 36]], // marigold
  [0.25, [166, 216, 84]], // lime
  [0.0, [62, 207, 155]], // centre mint
];
function tileColorAt(t) {
  const x = Math.max(0, Math.min(1, t));
  for (const [min, rgb] of TILE_BANDS) if (x >= min) return rgb;
  return TILE_BANDS[TILE_BANDS.length - 1][1];
}
function rgbCss([r, g, b]) {
  return `rgb(${r},${g},${b})`;
}
function tierStyleForBucket(mult, isJackpot, distFrac = 0) {
  const base = tileColorAt(distFrac);
  const lum = (0.299 * base[0] + 0.587 * base[1] + 0.114 * base[2]) / 255;
  const tier = isJackpot ? 'jackpot' : mult >= 4 ? 'high' : mult >= 1.2 ? 'good' : mult >= 1 ? 'even' : 'low';
  return {
    bg: rgbCss(base),
    color: lum > 0.55 ? '#3d2e1e' : '#ffffff',
    tier,
  };
}

export function plinkoBuckets(risk = 'medium', rows = 12) {
  const r = plinkoRows(rows);
  const strip = PLINKO_TABLES[r][plinkoRisk(risk)];
  const centre = r / 2;
  return strip.map((mult, k) => {
    const d = Math.abs(k - centre);
    const jackpot = k === 0 || k === r;
    const style = tierStyleForBucket(mult, jackpot, centre ? d / centre : 0);
    return {
      id: `b${k}`,
      label: formatMultLabel(mult),
      shortLabel: formatMultShort(mult),
      mult,
      jackpot,
      gems: jackpot ? PLINKO_JACKPOT_GEMS : 0,
      tier: style.tier,
      color: style.color,
      bg: style.bg,
      flashT: 0,
      bounceY: 0,
      anticipation: 0,
      lastHitAt: -1,
    };
  });
}
export const PLINKO_BUCKETS = plinkoBuckets('medium', 12);

// Big-word celebration tiers for tile hits. Outermost tiles always
// celebrate; near-edge big multipliers too. Non-blocking overlay only.
export function plinkoCelebrationFor(mult, jackpot) {
  const m = Number(mult) || 0;
  if (jackpot && m >= 100) return { word: 'JACKPOT!', tier: 3 };
  if (jackpot && m >= 20) return { word: 'MEGA HIT!', tier: 3 };
  if (jackpot) return { word: 'EDGE HIT!', tier: 2 };
  if (m >= 20) return { word: 'MEGA HIT!', tier: 2 };
  if (m >= 5) return { word: 'BIG WIN!', tier: 1 };
  return null;
}
const CONFETTI_COLORS = ['#e5484d', '#f76b15', '#ffb224', '#a6d854', '#3ecf9b', '#ff6b5b', '#ffd60a'];

export function normalizePlinkoConfig(cfg = {}, minBet) {
  // minBet override: engine passes the effective minimum so a balance
  // below 5K can still go all-in instead of being locked out.
  const floor = Math.max(1, Math.round(Number(minBet ?? cfg.minBet) || PLINKO_MIN_BET));
  const bet = Math.max(floor, Math.round(Number(cfg.bet) || floor));
  const balls = Math.max(1, Math.min(PLINKO_MAX_BALLS, Math.round(Number(cfg.balls) || 10)));
  return { bet, balls, risk: plinkoRisk(cfg.risk), rows: plinkoRows(cfg.rows), minBet: floor };
}

export function plinkoTotalCost(cfg) {
  const c = normalizePlinkoConfig(cfg);
  return c.bet * c.balls;
}

// Geometrically similar board & physics dimensions scaled smoothly for 8-16 rows.
export function plinkoGeometry(rows = 12) {
  const r = plinkoRows(rows);
  const pad = r >= 16 ? 4 : 6;
  const usableW = PLINKO_W - pad * 2;
  const bw = usableW / (r + 1);
  const pegR = Math.max(2.8, Math.round(bw * 0.135 * 10) / 10);
  const ballR = Math.max(4.6, Math.round(bw * 0.215 * 10) / 10);
  const botY = 358;
  const dy = Math.min((botY - 56) / (r - 1), bw * 0.85);
  const topY = botY - dy * (r - 1);
  const dropY = Math.max(28, topY - dy * 1.0);
  // Gravity scale interpolated across the 8/12/16 tuned anchors.
  const gScale = r <= 12 ? 62 + (r - 8) * 9 : 98 + (r - 12) * 10.5;
  const gravity = dy * gScale * plinkoPhysics(r).gravScale;
  const vUnit = Math.sqrt(gravity * dy);
  return { rows: r, pad, usableW, bw, pegR, ballR, topY, botY, dy, dropY, gravity, vUnit };
}

// Dispenser box (owner correction 2026-12-18): the crank is connected
// to a hopper box at the top of the board and balls drop FROM the box.
// The box sits centred over the pyramid, its funnel chute mouth is
// exactly over the centre spawn x, and a drive shaft runs from the
// box's side gear down to the crank axle at the top-right. Purely
// visual geometry: spawn position/physics are unchanged, so the
// binomial tuning and EV are untouched.
export const PLINKO_CRANK_RELEASE_STEP = Math.PI / 4; // eighth-turn per ball

export function plinkoDispenserGeom(rows = 12) {
  const g = plinkoGeometry(rows);
  const cx = PLINKO_W / 2;
  const boxW = 152;
  const boxX = cx - boxW / 2;
  const boxY = 8;
  const boxH = 30;
  const mouthW = Math.max(30, g.ballR * 3.4);
  return {
    cx,
    boxX, boxY, boxW, boxH,
    boxRight: boxX + boxW,
    gearX: boxX + boxW, gearY: boxY + boxH / 2, gearR: 11,
    chuteTopY: boxY + boxH,
    chuteTopW: 88,
    mouthX: cx, // == spawn centre, no aim
    mouthW,
    mouthY: g.dropY + g.ballR + 5,
    dropY: g.dropY,
    crankX: PLINKO_W - 68, crankY: 72, crankGearR: 14,
  };
}

// Sloped containment rails hugging the inside of the outermost peg diagonals so
// balls stay strictly inside the Galton pyramid and cannot bypass outer pegs.
export function plinkoWallHalfAtY(y, rows = 12) {
  const g = plinkoGeometry(rows);
  const t = Math.max(0, Math.min(1, (y - g.topY) / (g.botY - g.topY)));
  const outerPegHalf = (1 + t * ((g.rows - 1) / 2)) * g.bw;
  return outerPegHalf - g.pegR * 0.25;
}

// 3-peg-top Galton pyramid (row k has k + 3 pegs -> total r * (r + 5) / 2 pegs).
export function buildPlinkoPegs(rows = 12) {
  const g = plinkoGeometry(rows);
  const pegs = [];
  for (let row = 0; row < g.rows; row++) {
    const count = row + 3;
    for (let j = 0; j < count; j++) {
      pegs.push({
        x: PLINKO_W / 2 + (j - (count - 1) / 2) * g.bw,
        y: g.topY + row * g.dy,
        row,
        hitT: 0,
        hitIntensity: 0,
        lastHitAt: -1,
      });
    }
  }
  return pegs;
}

export function plinkoBucketWidth(rows = 12) {
  return plinkoGeometry(rows).bw;
}

export function plinkoBucketIndexForX(x, rows = 12) {
  const g = plinkoGeometry(rows);
  const idx = Math.floor(((Number(x) - g.pad) / g.usableW) * (g.rows + 1));
  return Math.max(0, Math.min(g.rows, idx));
}

export function createPlinkoRun(cfg = {}) {
  const config = normalizePlinkoConfig(cfg);
  return {
    config,
    geom: plinkoGeometry(config.rows),
    pegs: buildPlinkoPegs(config.rows),
    buckets: plinkoBuckets(config.risk, config.rows),
    balls: [],
    particles: [],
    popups: [],
    history: [], // recent { label, mult, tier, jackpot } drops, newest last
    nextBallId: 1,
    ballsLeft: config.balls,
    totalBalls: config.balls,
    totalBallsDropped: 0,
    totalCost: config.bet * config.balls,
    coinsWon: 0,
    gemsWon: 0,
    // Today's remaining jackpot-gem allowance when this run starts
    // (engine refreshes it at PLAY press from the daily counters).
    // Defaults to the full daily cap so bare runs/sim keep the old
    // per-run behaviour; the engine always passes the real remainder.
    gemDailyLeft: Number.isFinite(Number(cfg.gemDailyLeft))
      ? Math.max(0, Math.min(PLINKO_MAX_DAILY_GEMS, Math.floor(Number(cfg.gemDailyLeft))))
      : PLINKO_MAX_DAILY_GEMS,
    // Jackpot gems withheld by the per-run cap vs DAILY cap this run,
    // so the summary can honestly say why a jackpot paid fewer/no gems.
    gemsDailyCapped: 0,
    gemsRunCapped: 0,
    // Jackpot gems need a real wager (engine sets gemWagerOk when the
    // play's total wager >= 25% frontier bounty, same gate as
    // Mines/Crash/Dice gems). Default true for bare runs/sim.
    gemWagerOk: cfg.gemWagerOk !== false,
    gemsWagerGated: 0,
    embersWon: 0,
    jackpotsHit: 0,
    bestBallCoins: 0,
    playing: false,
    spawnT: 0,
    spawnInterval: Math.max(0.085, Math.min(0.20, 6.2 / config.balls)),
    elapsed: 0,
    shakeT: 0,
    handFlickT: 0,
    // Crank hand + dispenser box: the hand turns a crank connected by
    // a shaft to the hopper box, and a ball releases from the box
    // chute every eighth-turn of cumulative crank rotation
    // (crankTurns), so drops are mechanically synced to the crank.
    crankAngle: 0,
    crankSpeed: 0,
    crankTurns: 0,
    crankNextRelease: PLINKO_CRANK_RELEASE_STEP,
    celebration: null,
    finished: false,
    unlockedWorlds: !!cfg.unlockedWorlds,
    startedAt: Date.now(),
  };
}

export function startPlinkoRun(run) {
  if (!run || run.playing || run.finished) return false;
  run.playing = true;
  run.startedAt = Date.now();
  const targetSpeed = PLINKO_CRANK_RELEASE_STEP / Math.max(0.05, run.spawnInterval || 0.15);
  run.crankSpeed = targetSpeed * 0.68;
  run.crankNextRelease = (run.crankTurns || 0) + PLINKO_CRANK_RELEASE_STEP * 0.22;
  return true;
}

export function dropPlinkoBall(run, rng = Math.random) {
  if (!run || run.finished || run.ballsLeft <= 0) return null;
  const g = run.geom || plinkoGeometry(run.config.rows);
  run.ballsLeft -= 1;
  run.totalBallsDropped += 1;
  run.handFlickT = 1;
  // Centre drop only (Stake-style): no aim offset, just spawn jitter.
  const phys = plinkoPhysics(run.config.rows);
  const x = PLINKO_W / 2 + (rng() - 0.5) * g.bw * phys.spawnJitter;
  const ball = {
    id: run.nextBallId++,
    x,
    y: g.dropY,
    vx: (rng() - 0.5) * g.vUnit * phys.spawnVx,
    vy: g.vUnit * 0.16,
    r: g.ballR,
    age: 0,
    stuckT: 0,
    contactNx: 0,
    contactNy: -1,
    anchorX: x,
    anchorY: g.dropY,
    anchorT: 0,
    lastPegRow: -1,
    speed: 0,
    squashT: 0,
    squashNx: 0,
    squashNy: 1,
    chuteT: 1,
    trail: [],
  };
  run.balls.push(ball);
  return ball;
}

export function stepPlinkoRun(run, dtRaw, rng = Math.random) {
  const out = { pegHits: 0, hitRows: [], pegHitEvents: [], landings: [], droppedCount: 0, justFinished: false };
  if (!run || run.finished) return out;
  const dt = Math.max(0.001, Math.min(0.05, Number(dtRaw) || 0.016));
  const g = run.geom || plinkoGeometry(run.config.rows);
  run.elapsed += dt;
  if (run.shakeT > 0) run.shakeT = Math.max(0, run.shakeT - dt);
  if (run.handFlickT > 0) run.handFlickT = Math.max(0, run.handFlickT - dt * 7);
  // Crank rotation drives the dispenser: steady speed is an
  // eighth-turn per spawn interval, easing in on PLAY (the crank
  // winds up, then the first ball drops out of the box) and spinning
  // down once the last ball is out. Idle sway is draw-side.
  if (run.playing && run.ballsLeft > 0) {
    const targetSpeed = PLINKO_CRANK_RELEASE_STEP / Math.max(0.05, run.spawnInterval || 0.15);
    run.crankSpeed = Math.min(targetSpeed, (run.crankSpeed || 0) + dt * targetSpeed * 3.2);
  } else if (run.crankSpeed > 0) {
    run.crankSpeed *= Math.exp(-dt * 1.6);
    if (run.crankSpeed < 0.02) run.crankSpeed = 0;
  }
  const crankDelta = (run.crankSpeed || 0) * dt;
  run.crankTurns = (run.crankTurns || 0) + crankDelta;
  run.crankAngle = run.crankTurns % (Math.PI * 2);
  // Ball release: one ball out of the chute each time cumulative
  // crank rotation crosses the next eighth-turn boundary, so a ball
  // always leaves the box at the same crank angle.
  if (run.playing && run.ballsLeft > 0) {
    if (!Number.isFinite(run.crankNextRelease)) {
      run.crankNextRelease = (Math.floor(run.crankTurns / PLINKO_CRANK_RELEASE_STEP) + 1) * PLINKO_CRANK_RELEASE_STEP;
    }
    while (run.ballsLeft > 0 && run.crankTurns >= run.crankNextRelease) {
      if (dropPlinkoBall(run, rng)) out.droppedCount += 1;
      run.crankNextRelease += PLINKO_CRANK_RELEASE_STEP;
    }
  }
  if (run.celebration) {
    run.celebration.t += dt;
    if (run.celebration.t >= run.celebration.dur) run.celebration = null;
  }
  for (const peg of run.pegs) if (peg.hitT > 0) peg.hitT = Math.max(0, peg.hitT - dt * 5);
  for (const bk of run.buckets) {
    if (bk.flashT > 0) bk.flashT = Math.max(0, bk.flashT - dt * 3);
    if (bk.bounceY > 0) bk.bounceY = Math.max(0, bk.bounceY - dt * 36);
    if (bk.anticipation > 0) bk.anticipation = Math.max(0, bk.anticipation - dt * 4.5);
  }
  for (let i = run.particles.length - 1; i >= 0; i--) {
    const p = run.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += (p.grav || 320) * dt;
    if (p.drag) { p.vx *= Math.exp(-p.drag * dt); p.vy *= Math.exp(-p.drag * 0.4 * dt); }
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

  // Fixed 240 Hz physics substeps regardless of display frame rate, so a
  // 30 Hz phone, 60 Hz and 120 Hz screens all simulate the same trajectory
  // (previously damping was applied per-substep and dt varied with fps).
  const substeps = Math.max(1, Math.round(dt * 240));
  const subDt = dt / substeps;
  // Per-row tuned physics (see PLINKO_PHYSICS): binomial-matched spread.
  const phys = plinkoPhysics(g.rows);
  const restitution = phys.restitution; // normal bounce
  const tangentialKeep = phys.tangentialKeep; // impact friction
  const dragK = phys.dragK; // horizontal air drag /s (time-based)
  const maxVx = g.vUnit * 0.62;
  const pegs = run.pegs;

  for (let i = run.balls.length - 1; i >= 0; i--) {
    const b = run.balls[i];
    const br = b.r || g.ballR;
    const minDist = g.pegR + br;
    const minDist2 = minDist * minDist;
    b.age += dt;
    if (b.squashT > 0) b.squashT = Math.max(0, b.squashT - dt * 6.5);
    if (b.chuteT > 0) b.chuteT = Math.max(0, b.chuteT - dt * 5.5);

    for (let s = 0; s < substeps; s++) {
      b.vy += g.gravity * subDt;
      b.vx *= Math.exp(-dragK * subDt);
      b.x += b.vx * subDt;
      b.y += b.vy * subDt;

      for (let pi = 0; pi < pegs.length; pi++) {
        const peg = pegs[pi];
        const dy = b.y - peg.y;
        if (Math.abs(dy) > minDist) continue;
        const dx = b.x - peg.x;
        const d2 = dx * dx + dy * dy;
        if (d2 >= minDist2) continue;

        let d = Math.sqrt(d2);
        let nx;
        let ny;
        if (d < 0.001) {
          // Degenerate centre overlap: push straight up, deterministic.
          nx = 0;
          ny = -1;
          d = 0.001;
        } else {
          nx = dx / d;
          ny = dy / d;
        }
        const overlap = minDist - d;
        b.x += nx * overlap;
        b.y += ny * overlap;
        b.contactNx = nx;
        b.contactNy = ny;

        const vn = b.vx * nx + b.vy * ny;
        if (vn < 0) {
          // Proper impulse: reflect the normal component with restitution,
          // keep a friction-reduced tangential component. No random scatter
          // and no momentum wipe, so the bounce direction is always the one
          // the contact geometry implies. Gentle contacts don't bounce at
          // all (resting/sliding contact, no jitter).
          const tx = -ny;
          const ty = nx;
          const vt = b.vx * tx + b.vy * ty;
          // Friction is an IMPACT effect, applied once when the ball
          // strikes. Applying tangentialKeep on every 240 Hz substep of
          // a sliding/rolling contact multiplied tangential speed by
          // 0.33 240x/s, annihilating it: balls visibly stopped on peg
          // tops for 0.5-0.9 s (60% of drops >0.25 s near-motionless).
          // Gentle contacts keep tangential speed (light time-based
          // rolling drag only) so gravity's tangential component rolls
          // the ball off the peg naturally.
          const impact = -vn >= g.vUnit * 0.10;
          const rest = impact ? restitution : 0;
          const vnAfter = -vn * rest;
          const vtAfter = impact ? vt * tangentialKeep : vt * Math.exp(-phys.rollDrag * subDt);
          b.vx = vnAfter * nx + vtAfter * tx;
          b.vy = vnAfter * ny + vtAfter * ty;
          // Dead-centre balance break: only when the contact is almost
          // exactly on top of the peg, a tiny deterministic sideways bias
          // (direction from the contact normal, ball id if perfectly
          // centred) starts the slide; gravity's tangential component
          // does the rest. ~6x smaller than the old random nudge.
          if (Math.abs(nx) < 0.10 && ny < -0.9 && Math.abs(b.vx) < g.vUnit * 0.06) {
            const sign = Math.abs(nx) > 0.02 ? Math.sign(nx) : (b.id % 2 === 0 ? -1 : 1);
            b.vx += sign * g.vUnit * 0.045;
          }
          if (b.vx > maxVx) b.vx = maxVx;
          if (b.vx < -maxVx) b.vx = -maxVx;

          if (peg.hitT < 0.7 && -vn > g.vUnit * 0.10) {
            const intensity = Math.max(0.4, Math.min(1.5, (-vn) / Math.max(1, g.vUnit * 0.45)));
            peg.hitT = 1;
            peg.hitIntensity = intensity;
            peg.lastHitAt = run.elapsed;
            b.squashT = Math.min(1, intensity * 0.85);
            b.squashNx = nx;
            b.squashNy = ny;
            out.pegHits += 1;
            out.hitRows.push(peg.row);
            out.pegHitEvents.push({ x: peg.x, y: peg.y, row: peg.row, intensity, nx, ny });
          }
        }
      }

      // Sloped pyramid side containment rails: collide with the actual
      // sloped line (normal points inward/up), reflect with restitution,
      // never add energy. A vertical clamp let balls ride the rail
      // diagonally down into the outer buckets.
      const wh = plinkoWallHalfAtY(b.y, g.rows);
      const railSlope = ((g.rows - 1) / 2) * g.bw / Math.max(1, g.botY - g.topY);
      const railInv = 1 / Math.sqrt(1 + railSlope * railSlope);
      // right rail: f > 0 means penetrating
      let f = (b.x - PLINKO_W / 2 - wh + br) * railInv;
      if (f > 0) {
        const nx = -railInv;
        const ny = railSlope * railInv;
        b.x += nx * f;
        b.y += ny * f;
        const vn = b.vx * nx + b.vy * ny;
        if (vn < 0) {
          b.vx -= (1 + 0.45) * vn * nx;
          b.vy -= (1 + 0.45) * vn * ny;
          b.contactNx = nx;
          b.contactNy = ny;
        }
      }
      f = (PLINKO_W / 2 - wh + br - b.x) * railInv;
      if (f > 0) {
        const nx = railInv;
        const ny = railSlope * railInv;
        b.x += nx * f;
        b.y += ny * f;
        const vn = b.vx * nx + b.vy * ny;
        if (vn < 0) {
          b.vx -= (1 + 0.45) * vn * nx;
          b.vy -= (1 + 0.45) * vn * ny;
          b.contactNx = nx;
          b.contactNy = ny;
        }
      }
    }

    // Anti-stall, gradual and displacement-based: only a ball that has
    // genuinely stopped moving (balanced on a peg / wedged on a rail --
    // less than one ball radius of travel in 0.35 s) is accelerated
    // smoothly along the downhill tangent of its last contact normal,
    // ramping up the longer it lingers. Bounce apexes and slow rolls
    // travel far enough to never trigger it. No random kick, no
    // teleport, no velocity reset.
    const anchorDist = Math.hypot(b.x - b.anchorX, b.y - b.anchorY);
    if (anchorDist > br) {
      b.anchorX = b.x;
      b.anchorY = b.y;
      b.anchorT = b.age;
      b.stuckT = 0;
    } else if (b.age - b.anchorT > 0.35 && b.y < PLINKO_BUCKET_Y - br) {
      b.stuckT = b.age - b.anchorT - 0.35;
      let tx = -b.contactNy;
      let ty = b.contactNx;
      if (ty < 0) { tx = -tx; ty = -ty; } // downhill tangent
      if (Math.abs(tx) < 0.3) tx = (b.id % 2 === 0 ? -1 : 1) * 0.3;
      const ramp = Math.min(1, b.stuckT / 0.25);
      const accel = g.gravity * 0.8 * ramp;
      b.vx += tx * accel * dt;
      b.vy += Math.max(0, ty) * accel * dt;
    }

    b.speed = Math.hypot(b.vx, b.vy);
    b.trail.push({ x: b.x, y: b.y, vx: b.vx, vy: b.vy, t: b.age });
    if (b.trail.length > 5) b.trail.shift();

    // Anticipation pulse for high-multiplier / jackpot buckets when a ball enters the lower half
    if (b.y > g.topY + (g.botY - g.topY) * 0.48) {
      const predIdx = plinkoBucketIndexForX(b.x + b.vx * 0.12, g.rows);
      const predBk = run.buckets[predIdx];
      if (predBk && (predBk.jackpot || predBk.mult >= 4)) {
        predBk.anticipation = Math.min(1, (predBk.anticipation || 0) + dt * 8);
      }
    }

    if (b.y >= PLINKO_BUCKET_Y - br * 0.25) {
      const bucketIdx = plinkoBucketIndexForX(b.x, g.rows);
      const bucket = run.buckets[bucketIdx];
      const coins = Math.round(run.config.bet * bucket.mult);
      let gems = 0;
      if (bucket.jackpot) {
        run.jackpotsHit += 1;
        run.shakeT = 0.28;
        // Per-run cap AND remaining daily allowance; partial credit at
        // the daily boundary (e.g. +1 of +2 when 1 is left today).
        // `gems` is what is actually credited, so popup/celebration/
        // HUD/summary copy built from it stays honest when capped.
        const runLeft = Math.max(0, PLINKO_MAX_RUN_GEMS - run.gemsWon);
        const promised = Math.min(bucket.gems || 0, runLeft);
        const dailyLeft = Math.max(0, (run.gemDailyLeft ?? PLINKO_MAX_DAILY_GEMS) - run.gemsWon);
        gems = run.gemWagerOk === false ? 0 : Math.min(promised, dailyLeft);
        if (run.gemWagerOk === false) run.gemsWagerGated = (run.gemsWagerGated || 0) + (bucket.gems || 0);
        else {
          if ((bucket.gems || 0) > runLeft) run.gemsRunCapped = (run.gemsRunCapped || 0) + ((bucket.gems || 0) - runLeft);
          run.gemsDailyCapped = (run.gemsDailyCapped || 0) + (promised - gems);
        }
        run.gemsWon += gems;
      }
      run.coinsWon += coins;
      if (coins > run.bestBallCoins) run.bestBallCoins = coins;
      run.history.push({ label: bucket.label, mult: bucket.mult, tier: bucket.tier, jackpot: bucket.jackpot });
      if (run.history.length > 10) run.history.shift();

      bucket.flashT = 1;
      bucket.bounceY = Math.min(10, 5 + Math.log2(Math.max(1, bucket.mult)) * 1.1 + (bucket.jackpot ? 2 : 0));
      bucket.lastHitAt = run.elapsed;
      bucket.anticipation = 0;
      const celeb = plinkoCelebrationFor(bucket.mult, bucket.jackpot);
      const pCount = celeb ? 26 + celeb.tier * 22 : bucket.mult >= 4 ? 10 : bucket.mult >= 1 ? 4 : 2;
      for (let p = 0; p < pCount; p++) {
        const ang = -Math.PI * (0.08 + 0.84 * rng());
        const spd = 90 + rng() * (celeb ? 120 + celeb.tier * 70 : 95);
        const confetti = celeb && p % 3 !== 0;
        run.particles.push({
          x: b.x,
          y: PLINKO_BUCKET_Y - 2,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: confetti ? CONFETTI_COLORS[(rng() * CONFETTI_COLORS.length) | 0]
            : bucket.jackpot ? '#f5b83d' : bucket.bg,
          r: bucket.jackpot ? 3.5 : 2.5,
          shape: confetti ? 'rect' : 'coin',
          w: 3 + rng() * 4,
          h: 5 + rng() * 5,
          rot: rng() * Math.PI,
          vr: (rng() - 0.5) * 14,
          grav: confetti ? 430 : 640,
          drag: confetti ? 1.6 : 0.25,
          life: (celeb ? 0.9 : 0.55) + rng() * 0.45,
          maxLife: celeb ? 1.35 : 0.8,
        });
      }
      if (celeb) {
        run.celebration = {
          word: celeb.word,
          sub: `${bucket.label} · +${formatPlinkoSummaryCoins(coins)} [[ico:coin]]${gems ? ` +${gems}[[ico:gem]]` : ''}`,
          tier: celeb.tier,
          mult: bucket.mult,
          x: b.x,
          t: 0,
          dur: 1.5 + celeb.tier * 0.35,
        };
        run.shakeT = Math.max(run.shakeT, 0.14 + celeb.tier * 0.09);
      }
      if (bucket.jackpot || bucket.mult >= 2 || run.totalBalls <= 20) {
        run.popups.push({
          x: Math.max(38, Math.min(PLINKO_W - 38, b.x)),
          y: PLINKO_BUCKET_Y - 12,
          vy: celeb ? -58 : -42,
          text: bucket.jackpot ? `[[ico:slot]] ${bucket.label}${gems ? ` +${gems}[[ico:gem]]` : ''}` : bucket.label,
          color: bucket.jackpot ? '#b45309' : bucket.color,
          size: celeb ? 15 + celeb.tier * 3 : 12,
          life: celeb ? 1.15 : 0.9,
          maxLife: celeb ? 1.15 : 0.9,
        });
      }
      const landX = g.pad + (bucketIdx + 0.5) * g.bw;
      out.landings.push({
        bucketIdx,
        jackpot: bucket.jackpot,
        coins,
        gems,
        mult: bucket.mult,
        x: landX,
        y: PLINKO_BUCKET_Y,
        color: bucket.bg,
      });
      run.balls.splice(i, 1);
    }
  }

  if (run.playing && run.ballsLeft <= 0 && run.balls.length === 0 && run.totalBallsDropped > 0) {
    run.finished = true;
    run.embersWon = run.unlockedWorlds ? (run.jackpotsHit > 0 ? 3 : 1) : 0;
    out.justFinished = true;
  }
  return out;
}

// Empirical Monte Carlo simulator for verification & balancing across any (risk, rows).
export function plinkoSimulateEmpirical(risk = 'medium', rows = 12, drops = 2000, rng = Math.random) {
  const r = plinkoRows(rows);
  const rk = plinkoRisk(risk);
  const counts = new Array(r + 1).fill(0);
  const buckets = plinkoBuckets(rk, r);
  const run = createPlinkoRun({ bet: PLINKO_MIN_BET, balls: drops, risk: rk, rows: r });
  let totalCoins = 0;
  let totalFrames = 0;
  let stalls = 0;
  for (let d = 0; d < drops; d++) {
    run.ballsLeft = 1;
    run.finished = false;
    run.playing = false;
    run.balls = [];
    run.particles = [];
    run.popups = [];
    dropPlinkoBall(run, rng);
    let frames = 0;
    while (run.balls.length > 0 && frames < 600) {
      const res = stepPlinkoRun(run, 1 / 60, rng);
      for (const ld of res.landings) {
        counts[ld.bucketIdx] += 1;
        totalCoins += ld.coins;
      }
      frames += 1;
    }
    if (run.balls.length > 0) stalls += 1;
    totalFrames += frames;
  }
  const ev = totalCoins / (drops * PLINKO_MIN_BET);
  return {
    rows: r,
    risk: rk,
    drops,
    counts,
    probs: counts.map((c) => c / drops),
    buckets: buckets.map((b) => b.mult),
    ev,
    avgSeconds: totalFrames / drops / 60,
    stalls,
  };
}

// Compact coin formatting across full unit ladder (K..Qi) limited to <= 2 decimal
// places with clean trailing-zero trimming and >=1000 unit rollover (e.g. 999999 -> 1M).
const PLINKO_UNITS = [
  [1e18, 'Qi'],
  [1e15, 'Qa'],
  [1e12, 'T'],
  [1e9, 'B'],
  [1e6, 'M'],
  [1e3, 'K'],
];

export function formatPlinkoSummaryCoins(v) {
  const raw = Number(v);
  if (!Number.isFinite(raw)) return '0';
  const n = Math.round(raw);
  const a = Math.abs(n);
  if (a < 1000) return `${n}`;
  const sign = n < 0 ? '-' : '';
  for (let i = PLINKO_UNITS.length - 1; i >= 0; i--) {
    const [unit, suffix] = PLINKO_UNITS[i];
    if (a < unit * 1000 || i === 0) {
      const val = Math.round((a / unit) * 100) / 100;
      if (val >= 1000 && i > 0) {
        const [nextUnit, nextSuffix] = PLINKO_UNITS[i - 1];
        const nextVal = Math.round((a / nextUnit) * 100) / 100;
        return `${sign}${Number(nextVal.toFixed(2))}${nextSuffix}`;
      }
      return `${sign}${Number(val.toFixed(2))}${suffix}`;
    }
  }
  return `${n}`;
}

// Plain-language session summary: what you bet, what came back, profit/loss.
export function plinkoSummary(sess = {}) {
  const coins = Math.max(0, Math.floor(sess.coinsWon || 0));
  const cost = Math.max(0, Math.floor(sess.totalCost || 0));
  const net = coins - cost;
  const f = formatPlinkoSummaryCoins;
  const outcome = net > 0 ? `Profit +${f(net)}` : net < 0 ? `Lost ${f(-net)}` : 'Broke even';
  const ballsCount = sess.balls || 0;
  const gameCount = Array.isArray(sess.gameTypes) ? sess.gameTypes.length : 0;
  const mixedGames = gameCount > 1 || (ballsCount > 0 && (sess.otherRuns || 0) > 0);
  const jackpot = (sess.jackpotsHit || 0) > 0
    ? (mixedGames
      ? `Jackpot hit ${sess.jackpotsHit}×. `
      : `Outer ${sess.lastOuterLabel || ''} hit ${sess.jackpotsHit}×. `)
    : '';
  const sub = `${jackpot}Bet ${f(cost)} · Won back ${f(coins)} · ${outcome}`;
  const stats = [
    ['COINS WON BACK', `+${f(coins)}`],
    ['YOU BET', `-${f(cost)}`],
    [net < 0 ? 'NET — LOST' : 'NET — PROFIT', `${net >= 0 ? '+' : '-'}${f(Math.abs(net))}`],
    [ballsCount > 0 ? 'BALLS DROPPED' : 'ROUNDS PLAYED', String(ballsCount > 0 ? ballsCount : (sess.runs || 0))],
  ];
  if (ballsCount > 0 && (sess.runs || 0) > 1) stats.push(['PLAYS', String(sess.runs)]);
  stats.push([ballsCount > 0 && !mixedGames ? 'BEST BALL' : 'BEST HIT', `${f(sess.bestBallCoins || 0)} [[ico:coin]]`]);
  if (sess.gemsWon) stats.push(['JACKPOT GEMS', `+${sess.gemsWon} [[ico:gem]]`]);
  // A jackpot paid fewer/no gems because today's cap ran out: say so
  // plainly instead of leaving the missing gems unexplained.
  if (sess.gemsDailyCapped) {
    const vaultMaxed = Number.isFinite(sess.vaultDailyGemsUsed) && sess.vaultDailyGemsUsed >= VAULT_MAX_DAILY_GEMS;
    const sessionMaxed = Number.isFinite(sess.plinkoDailyGemsUsed)
      && sess.plinkoDailyGemsUsed < PLINKO_MAX_DAILY_GEMS
      && (sess.gemsWon || 0) >= PLINKO_MAX_RUN_GEMS;
    const capLbl = vaultMaxed
      ? `${VAULT_MAX_DAILY_GEMS}/${VAULT_MAX_DAILY_GEMS} [[ico:gem]] MAX`
      : sessionMaxed
        ? `${sess.gemsWon}/${PLINKO_MAX_RUN_GEMS} SESSION [[ico:gem]] MAX`
        : `${PLINKO_MAX_DAILY_GEMS}/${PLINKO_MAX_DAILY_GEMS} [[ico:gem]] MAX`;
    stats.push(['JACKPOT GEMS TODAY', capLbl]);
  } else if (sess.gemsRunCapped) {
    stats.push(['JACKPOT GEMS RUN', `${Math.min(PLINKO_MAX_RUN_GEMS, sess.gemsWon || 0)}/${PLINKO_MAX_RUN_GEMS} [[ico:gem]] MAX`]);
  }
  if (sess.gemsWagerGated) stats.push(['JACKPOT GEMS', 'BET TOO SMALL [[ico:gem]]']);
  if (sess.embersWon) stats.push(['EMBER BONUS', `+${sess.embersWon} [[ico:flame]]`]);
  return { coins, cost, net, sub, stats };
}
