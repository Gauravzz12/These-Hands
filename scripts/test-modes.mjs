import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  ALLOWED_MOD_KEYS,
  CHALLENGE_CONDITIONS,
  PRIZE_MODIFIER_IDS,
  conditionById,
  conditionSlapGate,
  tipsForCondition,
  dailyChallengeForDate,
  computeScaledEnemyStats,
  conditionDpsFactor,
  defaultDailyChallengeState,
  ensureDailyChallengeState,
  recordDailyChallengeWin,
  normalizeOpponentPool,
} from '../src/game/challenges.js';
import {
  PRIZE_BOONS,
  prizeBoonById,
  prizeStreakMult,
  generatePrizeContracts,
  prizeCashOutPayout,
  prizeBustConsolation,
} from '../src/game/prizeFight.js';
import {
  PLINKO_W,
  PLINKO_H,
  PLINKO_BUCKET_Y,
  PLINKO_MIN_BET,
  PLINKO_ROW_OPTIONS,
  PLINKO_RISKS,
  PLINKO_MAX_RUN_GEMS,
  plinkoGeometry,
  plinkoWallHalfAtY,
  buildPlinkoPegs,
  plinkoBuckets,
  plinkoBucketIndexForX,
  normalizePlinkoConfig,
  plinkoTotalCost,
  dropPlinkoBall,
  createPlinkoRun,
  startPlinkoRun,
  stepPlinkoRun,
  plinkoSimulateEmpirical,
  plinkoCelebrationFor,
  plinkoSummary,
  formatPlinkoSummaryCoins,
  PLINKO_AD_EVERY_PLAYS,
  PLINKO_MAX_DAILY_GEMS,
  plinkoDailyGemsLeft,
  grantPlinkoDailyGems,
  createPlinkoAdCadence,
  notePlinkoPlayPress,
  consumePlinkoPendingAd,
  finishPlinkoPendingAd,
  PLINKO_CRANK_RELEASE_STEP,
  plinkoDispenserGeom,
} from '../src/game/plinko.js';
import {
  VAULT_LIMITS,
  vaultSessionPlaysLeft,
  vaultMinGemWager,
  vaultEffectiveMinBet,
  vaultCappedGems,
  vaultSessionEmbers,
  MINES_TILES,
  MINES_BOMB_OPTIONS,
  MINES_MIN_BET,
  MINES_HOUSE_EDGES,
  minesHouseEdge,
  MINES_MAX_MULT,
  MINES_CLEAR_GEMS,
  minesTileRect,
  minesTileAtPoint,
  normalizeMinesConfig,
  minesMultiplier,
  minesMultiplierLadder,
  createMinesRun,
  startMinesRun,
  slapMinesTile,
  cashOutMinesRun,
  stepMinesRun,
  CRASH_MIN_BET,
  CRASH_MAX_MULT,
  CRASH_JACKPOT_GEMS,
  normalizeCrashConfig,
  crashPointFromRoll,
  crashSurvivalProb,
  crashExpectedValue,
  createCrashRun,
  startCrashRun,
  stepCrashRun,
  cashOutCrashRun,
  DICE_MIN_BET,
  DICE_JACKPOT_GEMS,
  normalizeDiceConfig,
  diceMultiplier,
  diceThreshold,
  diceIsWin,
  diceExpectedValue,
  createDiceRun,
  startDiceRoll,
  stepDiceRun,
  createVaultAdCadence,
  noteMinesResult,
  noteCrashResult,
  noteDiceResult,
  vaultMaxWager,
  vaultCelebrationFor,
  spawnVaultConfetti,
  MINES_AD_EVERY_PLAYS,
  CRASH_AD_EVERY_PLAYS,
  DICE_AD_EVERY_PLAYS,
} from '../src/game/vaultGames.js';
import { normalizeBoard } from '../src/game/leaderboard.js';
import { isForwardKey } from '../src/game/retention.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('Challenge conditions: 77 unique Shadow Fight 2-style rules with valid keys and pools', () => {
  assert.ok(CHALLENGE_CONDITIONS.length >= 50, `expected >= 50 conditions, got ${CHALLENGE_CONDITIONS.length}`);
  assert.equal(CHALLENGE_CONDITIONS.length, 77);
  const allowed = new Set(ALLOWED_MOD_KEYS);
  const seenIds = new Set();
  const tierGems = { normal: 10, hard: 15, brutal: 20 };

  for (const c of CHALLENGE_CONDITIONS) {
    assert.ok(c.id && !seenIds.has(c.id), `duplicate/empty condition id: ${c.id}`);
    seenIds.add(c.id);
    assert.ok(c.name && c.desc && c.icon, `missing display metadata on ${c.id}`);
    assert.ok(['normal', 'hard', 'brutal'].includes(c.tier), `invalid tier on ${c.id}: ${c.tier}`);
    assert.equal(c.gems, tierGems[c.tier], `gems mismatch on ${c.id}`);
    const modKeys = Object.keys(c.mods || {});
    assert.ok(modKeys.length >= 1, `condition ${c.id} must define at least 1 modifier`);
    for (const k of modKeys) {
      assert.ok(allowed.has(k), `unknown mod key ${k} on ${c.id}`);
    }
    assert.equal(conditionById(c.id), c);
  }

  for (const id of PRIZE_MODIFIER_IDS) {
    assert.ok(conditionById(id), `PRIZE_MODIFIER_IDS unknown id: ${id}`);
  }
});

test('Daily Challenge selector: deterministic, valid enemies 1..59, no adjacent repeats', () => {
  const start = new Date(Date.UTC(2026, 11, 1));
  let prev = null;
  for (let d = 0; d < 30; d++) {
    const dt = new Date(start.getTime() + d * 86400000);
    const key =
      dt.getUTCFullYear() +
      '-' +
      String(dt.getUTCMonth() + 1).padStart(2, '0') +
      '-' +
      String(dt.getUTCDate()).padStart(2, '0');
    const fullPool = Array.from({ length: 59 }, (_, i) => i + 1);
    const a = dailyChallengeForDate(key, fullPool);
    const b = dailyChallengeForDate(key, fullPool);
    assert.deepEqual(a, b, `deterministic pick failed for ${key}`);
    assert.ok(a.challengerIdx >= 1 && a.challengerIdx <= 59, `challengerIdx out of range: ${a.challengerIdx}`);
    assert.ok(conditionById(a.condId), `unknown picked condId ${a.condId}`);
    if (prev) {
      assert.notEqual(a.condId, prev.condId, `adjacent day condition repeated on ${key}`);
      assert.notEqual(a.challengerIdx, prev.challengerIdx, `adjacent day enemy repeated on ${key}`);
    }
    prev = a;
  }
});

test('Daily Challenge state rollover: forward resets once/day attempt, backward clock stays locked', () => {
  const s0 = ensureDailyChallengeState(defaultDailyChallengeState(), '2026-12-14');
  assert.equal(s0.dateKey, '2026-12-14');
  assert.equal(s0.attempted, false);
  assert.equal(s0.won, false);
  assert.equal(s0.retriesUsed, 0);

  const played = { ...s0, attempted: true, won: true, retriesUsed: 2 };
  // Same day preserves attempt/win
  const sameDay = ensureDailyChallengeState(played, '2026-12-14');
  assert.equal(sameDay.attempted, true);
  assert.equal(sameDay.won, true);
  assert.equal(sameDay.retriesUsed, 2);

  // Backward clock preserves stored day lock
  const backClock = ensureDailyChallengeState(played, '2026-12-13');
  assert.equal(backClock.dateKey, '2026-12-14');
  assert.equal(backClock.won, true);

  // Next day resets attempt/win cleanly
  const nextDay = ensureDailyChallengeState(played, '2026-12-15');
  assert.equal(nextDay.dateKey, '2026-12-15');
  assert.equal(nextDay.attempted, false);
  assert.equal(nextDay.won, false);
  assert.equal(nextDay.retriesUsed, 0);
});

test('Level-scaled stats: scales monotonically with player DPS, HP, DR, and difficulty tier', () => {
  const dummyFoe = { atkInterval: 1.8 };
  const low = computeScaledEnemyStats({ enemyDef: dummyFoe, playerDps: 80, playerMaxHp: 200, playerDR: 0.05, difficulty: 'normal' });
  const mid = computeScaledEnemyStats({ enemyDef: dummyFoe, playerDps: 5000, playerMaxHp: 1200, playerDR: 0.20, difficulty: 'normal' });
  const high = computeScaledEnemyStats({ enemyDef: dummyFoe, playerDps: 250000, playerMaxHp: 6000, playerDR: 0.40, difficulty: 'normal' });

  assert.ok(mid.hp > low.hp && high.hp > mid.hp, 'enemy HP scales proportionally with player DPS');
  assert.ok(mid.atkDmg > low.atkDmg && high.atkDmg > mid.atkDmg, 'enemy ATK scales with player Max HP & DR');

  const norm = computeScaledEnemyStats({ enemyDef: dummyFoe, playerDps: 1000, playerMaxHp: 500, difficulty: 'normal' });
  const hard = computeScaledEnemyStats({ enemyDef: dummyFoe, playerDps: 1000, playerMaxHp: 500, difficulty: 'hard' });
  const brutal = computeScaledEnemyStats({ enemyDef: dummyFoe, playerDps: 1000, playerMaxHp: 500, difficulty: 'brutal' });

  assert.ok(hard.hp > norm.hp && brutal.hp > hard.hp, 'difficulty increases scaled HP');
  assert.ok(hard.atkDmg > norm.atkDmg && brutal.atkDmg > hard.atkDmg, 'difficulty increases scaled ATK');
  assert.ok(hard.atkInterval < norm.atkInterval && brutal.atkInterval < hard.atkInterval, 'difficulty accelerates attack speed');
});

test('Prize Fight: contracts, streak multiplier, cash-out vs bust consolation', () => {
  assert.equal(PRIZE_BOONS.length, 8);
  for (const b of PRIZE_BOONS) assert.equal(prizeBoonById(b.id), b);

  assert.equal(prizeStreakMult(0), 0);
  assert.equal(prizeStreakMult(1), 1.0);
  assert.ok(prizeStreakMult(3) > prizeStreakMult(2) && prizeStreakMult(5) > prizeStreakMult(4));

  const contracts = generatePrizeContracts({
    opponentPool: Array.from({ length: 59 }, (_, i) => i + 1),
    floor: 3,
    frontierBounty: 1000,
    unlockedWorlds: true,
    recentIdxs: [2, 10, 22],
    ownedOnceBoons: ['cornerShield', 'vampTape'],
    rng: mulberry32(42),
  });
  assert.equal(contracts.length, 3);
  assert.deepEqual(contracts.map((c) => c.tier), ['safe', 'risky', 'brutal']);
  const idxs = new Set(contracts.map((c) => c.enemyIdx));
  assert.equal(idxs.size, 3, 'all 3 contracts pick distinct opponents');
  for (const idx of idxs) {
    assert.ok(idx >= 1 && idx <= 59);
    assert.ok(![2, 10, 22].includes(idx), 'avoids recent enemies');
  }
  assert.ok(contracts.every(c=>c.condId===null), 'Prize is decisions only: no conditions on any contract');
  assert.deepEqual(contracts.map(c=>c.healFrac),[0.15,0.08,0]);
  assert.ok(!['cornerShield', 'vampTape'].includes(contracts[1].boonId));
  assert.ok(!['cornerShield', 'vampTape'].includes(contracts[2].boonId));
  assert.ok(contracts[2].coinAdd > contracts[1].coinAdd && contracts[1].coinAdd > contracts[0].coinAdd);
  assert.ok(contracts[2].gemAdd >= 1);
  assert.ok(contracts[2].emberAdd > 0, 'unlockedWorlds grants embers');

  const pot = { coins: 1000, gems: 4, embers: 2 };
  const cash = prizeCashOutPayout(pot, 4, 2);
  assert.equal(cash.mult, 1.6);
  assert.equal(cash.coins, 3200);
  assert.equal(cash.gems, 4);
  assert.equal(cash.embers, 2);

  const bust = prizeBustConsolation(pot, 2);
  assert.equal(bust.coins, 200, 'bust pays 10% consolation coins');
  assert.equal(bust.gems, 0, 'bust forfeits gems');
  assert.equal(bust.embers, 0, 'bust forfeits embers');
});

test('Vault Plinko: Stake-shaped tiles scaled to ~92% EV (risk x rows 8-16), centre drop, real physics & full run', () => {
  // Config: player decides bet (min 5K) and balls (1-100), risk, rows
  assert.equal(PLINKO_MIN_BET, 5000, "minimum bet 5K (owner 2026-12-21)");
  assert.equal(MINES_MIN_BET, 5000); assert.equal(CRASH_MIN_BET, 5000); assert.equal(DICE_MIN_BET, 5000);
  assert.deepEqual(normalizePlinkoConfig({ bet: 100, balls: 999, risk: 'x', rows: 9 }),
    { bet: 5000, balls: 100, risk: 'medium', rows: 9, minBet: 5000 }, 'bet floors at 5K');
  // Balance below 5K: effective floor drops to all-in, never locked out
  assert.equal(vaultEffectiveMinBet(39500), 5000);
  assert.equal(vaultEffectiveMinBet(3000), 3000, 'all-in below min');
  assert.equal(vaultEffectiveMinBet(3000, 10), 300, 'plinko all-in is per ball');
  assert.equal(vaultEffectiveMinBet(0), 1);
  assert.equal(normalizePlinkoConfig({ bet: 100, balls: 10 }, vaultEffectiveMinBet(3000, 10)).bet, 300);
  assert.equal(normalizeMinesConfig({ bet: 100 }, vaultEffectiveMinBet(3000)).bet, 3000);
  assert.equal(normalizeCrashConfig({ bet: 100 }, vaultEffectiveMinBet(3000)).bet, 3000);
  assert.equal(normalizeDiceConfig({ bet: 100 }, vaultEffectiveMinBet(3000)).bet, 3000);
  assert.equal(normalizePlinkoConfig({ rows: 99 }).rows, 16, 'rows clamp to 16');
  assert.equal(normalizePlinkoConfig({ rows: 2 }).rows, 8, 'rows clamp to 8');
  assert.deepEqual(PLINKO_ROW_OPTIONS, [8, 9, 10, 11, 12, 13, 14, 15, 16]);
  assert.equal(plinkoTotalCost({ bet: 5000, balls: 10 }), 50000);
  assert.equal(plinkoTotalCost({ bet: 20000, balls: 100 }), 2000000);

  // 3-peg-top Galton pyramid & Stake tile strips across every row count 8-16
  for (const rows of PLINKO_ROW_OPTIONS) {
    const geom = plinkoGeometry(rows);
    const pegs = buildPlinkoPegs(rows);
    assert.equal(pegs.length, (rows * (rows + 5)) / 2, `${rows} rows has 3-peg-top pyramid count`);
    assert.ok(geom.ballR > 0 && geom.pegR > 0 && geom.bw > geom.ballR * 2, 'ball fits cleanly between pegs');
    for (const p of pegs) {
      assert.ok(p.x > 0 && p.x < PLINKO_W, `peg x out of bounds: ${p.x}`);
      assert.ok(p.y >= 48 && p.y < PLINKO_BUCKET_Y, `peg y out of bounds: ${p.y}`);
    }
    assert.ok(plinkoWallHalfAtY(geom.botY, rows) > plinkoWallHalfAtY(geom.topY, rows), 'side rails flare outward');

    for (const risk of PLINKO_RISKS) {
      const buckets = plinkoBuckets(risk, rows);
      assert.equal(buckets.length, rows + 1, 'tiles = rows + 1');
      for (let k = 0; k <= rows; k++) {
        assert.equal(buckets[k].mult, buckets[rows - k].mult, `${rows}/${risk} strip mirrored at ${k}`);
      }
      assert.equal(buckets[0].jackpot, true);
      assert.equal(buckets[rows].jackpot, true);
      // Stake strips rise monotonically from centre to edge.
      const half = Math.floor(rows / 2);
      for (let k = half; k > 0; k--) {
        assert.ok(buckets[k - 1].mult >= buckets[k].mult, `${rows}/${risk} mults increase outward at ${k}`);
      }
      // Stake strips scaled to ~92% EV under a binomial centre drop
      // (owner 2026-12-26, raised from ~85%: players never felt they
      // could win; edge tiles kept, extra return in mid/centre tiles).
      let theoEv = 0;
      for (let k = 0; k <= rows; k++) {
        let binom = 1;
        for (let i = 0; i < k; i++) binom = (binom * (rows - i)) / (i + 1);
        theoEv += (binom / 2 ** rows) * buckets[k].mult;
      }
      assert.ok(theoEv >= 0.915 && theoEv <= 0.925, `${rows}/${risk} scaled theoretical EV ${(theoEv * 100).toFixed(2)}% in 91.5-92.5%`);
    }
  }
  // Scaled outer/centre tiles spot-checks across the grid.
  assert.equal(plinkoBuckets('low', 8)[0].mult, 4.8);
  assert.equal(plinkoBuckets('medium', 8)[0].mult, 11);
  assert.equal(plinkoBuckets('high', 8)[0].mult, 24);
  assert.equal(plinkoBuckets('high', 12)[0].mult, 140);
  assert.equal(plinkoBuckets('medium', 16)[0].mult, 94);
  assert.equal(plinkoBuckets('high', 16)[0].mult, 850);
  assert.equal(plinkoBuckets('high', 16)[8].mult, 0.2);
  assert.deepEqual(plinkoBuckets('high', 16).map((b) => b.mult),
    [850, 124, 25, 8.1, 3.7, 1.8, 0.2, 0.2, 0.2, 0.2, 0.2, 1.8, 3.7, 8.1, 25, 124, 850]);
  assert.deepEqual(plinkoBuckets('low', 8).map((b) => b.mult),
    [4.8, 1.9, 1, 1, 0.4, 1, 1, 1.9, 4.8]);
  assert.deepEqual(plinkoBuckets('medium', 12).map((b) => b.mult),
    [28, 11, 3.9, 2, 1, 0.5, 0.3, 0.5, 1, 2, 3.9, 11, 28]);
  assert.equal(plinkoBucketIndexForX(20, 8), 0);
  assert.equal(plinkoBucketIndexForX(PLINKO_W - 20, 8), 8);
  assert.equal(PLINKO_H, 440);
  // Big-word celebration tiers: outermost tiles always celebrate.
  assert.deepEqual(plinkoCelebrationFor(850, true), { word: 'JACKPOT!', tier: 3 });
  assert.deepEqual(plinkoCelebrationFor(24, true), { word: 'MEGA HIT!', tier: 3 });
  assert.deepEqual(plinkoCelebrationFor(4.8, true), { word: 'EDGE HIT!', tier: 2 });
  assert.deepEqual(plinkoCelebrationFor(21, false), { word: 'MEGA HIT!', tier: 2 });
  assert.deepEqual(plinkoCelebrationFor(9, false), { word: 'BIG WIN!', tier: 1 });
  assert.equal(plinkoCelebrationFor(0.2, false), null);
  assert.equal(plinkoCelebrationFor(2, false), null);

  // Real Newtonian ball physics: gravity, velocity, no fake precomputed path or preset bucketIdx
  const aimRun = createPlinkoRun({ bet: 5000, balls: 5, risk: 'medium', rows: 12 });
  assert.equal(aimRun.aimFrac, undefined, 'no aim: Stake-style centre drop only');

  const b0 = dropPlinkoBall(aimRun, mulberry32(42));
  assert.equal(b0.path, undefined, 'no fake spline path');
  assert.equal(b0.bucketIdx, undefined, 'no pre-rigged bucket');
  assert.ok(typeof b0.vx === 'number' && typeof b0.vy === 'number' && b0.r > 0, 'real velocity & radius');
  const startVy = b0.vy;
  let totalPegHits = 0;
  let stepGuard = 0;
  while (aimRun.balls.length > 0 && stepGuard++ < 400) {
    const res = stepPlinkoRun(aimRun, 1 / 60, mulberry32(stepGuard + 99));
    if (stepGuard === 1) assert.ok(b0.vy > startVy, 'gravity accelerates vy downward');
    totalPegHits += res.pegHits;
  }
  assert.equal(aimRun.balls.length, 0, 'single physics ball lands cleanly');
  assert.ok(totalPegHits >= 6, `ball physically bounces off multiple pegs (hits=${totalPegHits})`);

  // No visible mid-fall stops: friction is impact-only, so a ball must
  // never sit near-motionless on a peg (regression: per-substep friction
  // stopped 60% of balls >0.25 s, ~30% >0.5 s).
  for (const rows of PLINKO_ROW_OPTIONS) {
    const rngStall = mulberry32(777 + rows);
    let worstSpell = 0;
    for (let d = 0; d < 40; d++) {
      const r = createPlinkoRun({ bet: 5000, balls: 1, risk: 'medium', rows });
      dropPlinkoBall(r, rngStall);
      let spell = 0;
      let guard = 0;
      while (r.balls.length > 0 && guard++ < 900) {
        const ball = r.balls[0];
        stepPlinkoRun(r, 1 / 60, rngStall);
        if (r.balls.length > 0 && ball.y > r.geom.topY && Math.hypot(ball.vx, ball.vy) < r.geom.vUnit * 0.08) {
          spell += 1 / 60;
          worstSpell = Math.max(worstSpell, spell);
        } else spell = 0;
      }
    }
    assert.ok(worstSpell < 0.25, `${rows} rows: worst near-motionless spell ${worstSpell.toFixed(2)}s < 0.25s`);
  }

  // Empirical Monte Carlo: physics distribution per row count (risk only
  // swaps tiles, distribution is shared). Per-row physics params are
  // tuned so the landing distribution matches the binomial the scaled
  // tiles are priced for (200k-drop validation: TV <= 0.014). At
  // test-scale drops the high-risk EV estimate is noisy
  // (rare outer tiles), so assert distribution shape (TV vs binomial)
  // tightly and EV as a wide sanity band.
  for (const rows of PLINKO_ROW_OPTIONS) {
    const drops = 3000;
    const stats = plinkoSimulateEmpirical('medium', rows, drops, mulberry32(rows * 101 + 17));
    assert.equal(stats.stalls, 0, `${rows} rows has zero stalled balls`);
    const centre = Math.floor(rows / 2);
    assert.ok(stats.counts[centre] > stats.counts[0], `${rows} rows bell-curve peaks near centre vs outer`);
    let binom = [1];
    for (let i = 0; i < rows; i++) {
      const next = new Array(binom.length + 1).fill(0);
      for (let j = 0; j < binom.length; j++) { next[j] += binom[j] / 2; next[j + 1] += binom[j] / 2; }
      binom = next;
    }
    const tv = 0.5 * stats.probs.reduce((a, p, i) => a + Math.abs(p - binom[i]), 0);
    assert.ok(tv < 0.09, `${rows} rows distribution TV vs binomial ${tv.toFixed(3)} < 0.09`);
    for (const risk of PLINKO_RISKS) {
      const tiles = plinkoBuckets(risk, rows);
      const ev = stats.probs.reduce((a, p, i) => a + p * tiles[i].mult, 0);
      assert.ok(ev >= 0.7 && ev <= 1.4, `${rows}/${risk} physics EV ${(ev * 100).toFixed(1)}% in sanity band`);
    }
  }

  // Full 100-ball concurrent run settles cleanly within bounds
  const rng = mulberry32(1234);
  const run = createPlinkoRun({ bet: 5000, balls: 100, risk: 'high', rows: 12, unlockedWorlds: true });
  assert.equal(run.totalCost, 500000);
  assert.equal(run.ballsLeft, 100);
  assert.equal(run.playing, false);
  startPlinkoRun(run);
  let frames = 0;
  let maxConcurrent = 0;
  while (!run.finished && frames < 6000) {
    stepPlinkoRun(run, 1 / 60, rng);
    maxConcurrent = Math.max(maxConcurrent, run.balls.length);
    for (const b of run.balls) {
      assert.ok(b.x >= 0 && b.x <= PLINKO_W, `ball escaped horizontal bounds: ${b.x}`);
      assert.ok(b.y >= 0 && b.y < PLINKO_BUCKET_Y + 25, `ball escaped vertical bounds: ${b.y}`);
    }
    frames++;
  }
  assert.equal(run.finished, true, '100-ball physics run finishes cleanly');
  assert.equal(run.totalBallsDropped, 100);
  assert.equal(run.history.length, 10, 'history capped at 10 chips');
  assert.ok(maxConcurrent > 5, `balls fall together, saw ${maxConcurrent} concurrent`);
  assert.ok(run.coinsWon >= 0 && run.gemsWon <= PLINKO_MAX_RUN_GEMS);
  assert.ok(run.embersWon >= 1 && run.embersWon <= 3);
  assert.ok(frames > 60 * 7, `100-ball run is unhurried, ${frames} frames`);
  assert.ok(frames < 60 * 16, `100-ball run finishes in reasonable time, ${frames} frames`);
});

test('Vault Plinko summary: math visibly adds up, max 2 decimals, clean unit rollovers', () => {
  const sum = plinkoSummary({ runs: 3, balls: 47, totalCost: 215000000, coinsWon: 210390000, gemsWon: 0, embersWon: 3, jackpotsHit: 0, bestBallCoins: 38400000 });
  assert.equal(sum.net, -4610000);
  assert.equal(formatPlinkoSummaryCoins(210390000), '210.39M');
  assert.equal(formatPlinkoSummaryCoins(215000000), '215M');
  assert.equal(formatPlinkoSummaryCoins(4600000), '4.6M');
  assert.equal(formatPlinkoSummaryCoins(1250000000000), '1.25T');
  assert.equal(formatPlinkoSummaryCoins(2500000000000000), '2.5Qa');
  assert.equal(formatPlinkoSummaryCoins(999999), '1M');
  for (const v of [500, 12345, 999999, 4600000, 210390000, 1250000000000, 999999999999]) {
    assert.ok(!/\.\d{3,}/.test(formatPlinkoSummaryCoins(v)), `max 2 decimals for ${v}: ${formatPlinkoSummaryCoins(v)}`);
  }
  assert.equal(sum.sub, 'Bet 215M · Won back 210.39M · Lost 4.61M');
  assert.deepEqual(sum.stats[0], ['COINS WON BACK', '+210.39M']);
  assert.deepEqual(sum.stats[1], ['YOU BET', '-215M']);
  assert.deepEqual(sum.stats[2], ['NET — LOST', '-4.61M']);
  assert.deepEqual(sum.stats[3], ['BALLS DROPPED', '47']);
  assert.deepEqual(sum.stats[4], ['PLAYS', '3']);
  assert.ok(sum.stats.some(([k]) => k === 'EMBER BONUS'));
  const win = plinkoSummary({ runs: 1, balls: 10, totalCost: 50000, coinsWon: 81250, jackpotsHit: 1, lastOuterLabel: '40×', bestBallCoins: 30000 });
  assert.ok(win.sub.includes('Profit +31.25K'), win.sub);
  assert.ok(!win.stats.some(([k]) => k === 'PLAYS'), 'single play needs no PLAYS row');
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.ok(!eng.includes('Real-physics'), 'physics copy removed from summary');
  assert.ok(eng.includes('sess.balls+=(run.totalBallsDropped'), 'session tracks balls dropped, not just plays');
  assert.ok(eng.includes('vaultSessionEmbers(sess,worldsUnlocked(),vaultFrontierBounty(),_dcV.vaultEmbers||0)'), 'ember bonus once per session at end, wager-gated and daily-capped');
});

test('Vault Plinko ads: interstitial after every 5th PLAY press, Plinko counter only', () => {
  assert.equal(PLINKO_AD_EVERY_PLAYS, 5);
  const sess = createPlinkoAdCadence();
  for (let i = 1; i <= 4; i++) assert.equal(notePlinkoPlayPress(sess), 0, `play ${i} queues nothing`);
  assert.equal(sess.pendingAds, 0);
  assert.equal(notePlinkoPlayPress(sess), 1, '5th PLAY press queues one ad');
  assert.equal(sess.plays, 5);
  assert.equal(sess.pendingAds, 1);
  assert.equal(consumePlinkoPendingAd(sess), true);
  assert.equal(consumePlinkoPendingAd(sess), false, 'no second ad while one is showing');
  finishPlinkoPendingAd(sess);
  assert.equal(consumePlinkoPendingAd(sess), false, 'queue drained');
  for (let i = 6; i <= 9; i++) assert.equal(notePlinkoPlayPress(sess), 0);
  assert.equal(notePlinkoPlayPress(sess), 1, '10th PLAY press queues the next ad');
  const noAds = createPlinkoAdCadence();
  for (let i = 0; i < 10; i++) assert.equal(notePlinkoPlayPress(noAds, false), 0);
  assert.equal(noAds.plays, 10);
  assert.equal(noAds.pendingAds, 0);
  const fresh = createPlinkoAdCadence();
  assert.equal(fresh.plays, 0);
  assert.equal(notePlinkoPlayPress(fresh), 0, 'reset: 1st play in a new session queues nothing');
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.ok(eng.includes('notePlinkoPlayPress(sess,plinkoPlayAdsAllowed())'),
    'PLAY presses counted per session in tryStartPlinko');
  assert.ok(eng.includes('function maybeShowPlinkoPlayAd(run)'), 'play-cadence ad trigger exists');
  assert.ok(eng.includes('if(run&&run.playing)return false; // only between plays, never mid-drop'),
    'ad fires only after the play finishes landing');
  assert.ok(eng.includes('return Ads.enabled()&&!G.adsRemoved'), 'ads-removed / ads-disabled never queue play ads');
  assert.ok(eng.includes('run.celebration') && eng.includes('sess.adWaitUntil'), 'ad queues behind big-word celebration');
  assert.ok(eng.includes('maybeShowPlinkoPlayAd(_plinkoRun)'), 'ad attempted right after run completes');
  assert.ok(eng.includes('_plinkoSession.adShowing||_plinkoSession.pendingAds>0))return false; // every-5th-play ad first'),
    'next play blocked until the queued ad has shown');
  assert.ok(eng.includes('G.plinkoExitAdPending=true') && eng.includes('onPrimary:()=>exitPlinkoToHub()'),
    'exit ad remains alongside the every-5th-play ad');
  assert.ok(eng.includes('_plinkoSession.pendingAds=0'), 'queued play ads die with the session at exit');
  assert.ok(!eng.includes('notePlinkoLandedBalls') && !eng.includes('spawnPaused'),
    'per-ball cadence fully removed');
});

test('Vault Plinko jackpot gems: 6/day cap across runs, partial credit, next-day reset, old saves', () => {
  assert.equal(PLINKO_MAX_DAILY_GEMS, 6, 'daily cap reuses the per-run 6');
  assert.equal(PLINKO_MAX_RUN_GEMS, 6, 'per-run cap unchanged');

  // Force a ball into the outer (jackpot) tile and step once.
  const landJackpot = (run) => {
    run.balls.push({
      id: 9000 + run.jackpotsHit, x: 20, y: PLINKO_BUCKET_Y, vx: 0, vy: 0,
      r: run.geom.ballR, age: 0, stuckT: 0, contactNx: 0, contactNy: -1,
      anchorX: 20, anchorY: PLINKO_BUCKET_Y, anchorT: 0, lastPegRow: -1, trail: [],
    });
    const res = stepPlinkoRun(run, 1 / 60, mulberry32(7));
    assert.equal(res.landings.length, 1, 'forced ball lands');
    assert.equal(res.landings[0].jackpot, true, 'forced ball hits outer tile');
    return res.landings[0];
  };
  // Mirror the engine: snapshot today's remainder at PLAY, credit each
  // landing's delta through the persisted daily counters.
  const playRun = (counters, jackpots) => {
    const run = createPlinkoRun({
      bet: 5000, balls: 100, risk: 'low', rows: 8,
      gemDailyLeft: plinkoDailyGemsLeft(counters),
    });
    let credited = 0;
    for (let i = 0; i < jackpots; i++) {
      const before = run.gemsWon;
      landJackpot(run);
      credited += grantPlinkoDailyGems(counters, run.gemsWon - before);
    }
    return { run, credited };
  };

  // Cap across multiple runs same day: first run takes all 6, later
  // runs (unlimited plays in a session) earn no more gems, coins aside.
  const counters = {};
  const first = playRun(counters, 3);
  assert.equal(first.run.gemsWon, 6);
  assert.equal(first.credited, 6);
  assert.equal(counters.plinkoGems, 6, 'daily counter persisted at cap');
  for (let r = 0; r < 3; r++) {
    const again = playRun(counters, 3);
    assert.equal(again.run.gemsWon, 0, `run ${r + 2} same day earns 0 gems`);
    assert.equal(again.credited, 0);
    assert.equal(again.run.gemsDailyCapped, 6, 'withheld gems tracked for honest copy');
    assert.ok(again.run.coinsWon > 0, 'coin payouts unchanged when gem-capped');
  }
  assert.equal(counters.plinkoGems, 6, 'counter never exceeds the daily cap');

  // Partial credit at the boundary: 1 left today, jackpot pays +1 of +2.
  const partial = { plinkoGems: 5 };
  assert.equal(plinkoDailyGemsLeft(partial), 1);
  const pRun = createPlinkoRun({ bet: 5000, balls: 10, risk: 'low', rows: 8, gemDailyLeft: 1 });
  const pLand = landJackpot(pRun);
  assert.equal(pLand.gems, 1, 'partial credit: 1 of 2 gems');
  assert.equal(pRun.gemsDailyCapped, 1);
  assert.ok(pRun.popups.some((pop) => pop.text.includes('+1[[ico:gem]]')), 'popup shows gems actually credited');
  assert.equal(grantPlinkoDailyGems(partial, pLand.gems), 1);
  assert.equal(partial.plinkoGems, 6);
  const pLand2 = landJackpot(pRun);
  assert.equal(pLand2.gems, 0, 'allowance exhausted mid-run');
  assert.ok(!pRun.popups[pRun.popups.length - 1].text.includes('[[ico:gem]]'), 'capped popup promises no gems');
  assert.ok(pRun.celebration && !pRun.celebration.sub.includes('[[ico:gem]]'), 'capped celebration promises no gems');
  assert.ok(pLand2.coins > 0, 'capped jackpot still pays coins');

  // Next-day reset via the game's existing day-key convention
  // (ensureDaily: forward-only date key replaces the counters).
  let daily = { date: '2026-12-17', counters: { plinkoGems: 6 } };
  assert.equal(plinkoDailyGemsLeft(daily.counters), 0);
  assert.equal(isForwardKey('2026-12-16', daily.date), false, 'clock back never resets');
  if (isForwardKey('2026-12-18', daily.date)) daily = { date: '2026-12-18', counters: {} };
  assert.equal(plinkoDailyGemsLeft(daily.counters), 6, 'new day restores the allowance');
  assert.equal(playRun(daily.counters, 1).credited, 2, 'jackpots pay gems again next day');

  // Old-save / default shape: missing or garbage counter counts as 0 used.
  assert.equal(plinkoDailyGemsLeft({}), 6);
  assert.equal(plinkoDailyGemsLeft(undefined), 6);
  assert.equal(plinkoDailyGemsLeft({ plinkoGems: 'x' }), 6);
  const oldSave = {};
  assert.equal(grantPlinkoDailyGems(oldSave, 2), 2);
  assert.equal(oldSave.plinkoGems, 2, 'counter created on first grant');
  assert.equal(grantPlinkoDailyGems({ plinkoGems: 99 }, 2), 0, 'over-cap counter grants nothing');
  const bare = createPlinkoRun({ bet: 5000, balls: 10, rows: 8 });
  assert.equal(bare.gemDailyLeft, 6, 'bare run defaults to full allowance');
  assert.equal(bare.gemsDailyCapped, 0);
  assert.equal(createPlinkoRun({ gemDailyLeft: 99 }).gemDailyLeft, 6, 'allowance clamped to cap');
  assert.equal(createPlinkoRun({ gemDailyLeft: -3 }).gemDailyLeft, 0, 'allowance clamped at 0');

  // Summary copy: credited gems shown, cap explained only when it bit.
  const cappedSummary = plinkoSummary({
    coinsWon: 10000, totalCost: 5000, balls: 10, runs: 2,
    bestBallCoins: 5000, gemsWon: 1, gemsDailyCapped: 3, jackpotsHit: 2,
  });
  assert.ok(cappedSummary.stats.some(([k, v]) => k === 'JACKPOT GEMS' && v === '+1 [[ico:gem]]'));
  assert.ok(cappedSummary.stats.some(([k, v]) => k === 'JACKPOT GEMS TODAY' && v === '6/6 [[ico:gem]] MAX'),
    'summary explains the daily cap');
  const uncappedSummary = plinkoSummary({
    coinsWon: 10000, totalCost: 5000, balls: 10, bestBallCoins: 5000, gemsWon: 2, jackpotsHit: 1,
  });
  assert.ok(!uncappedSummary.stats.some(([k]) => k === 'JACKPOT GEMS TODAY'), 'no cap row when uncapped');

  // Engine wiring: counter in daily defaults (old saves merge to 0),
  // allowance snapshotted at PLAY, credit consumed from daily counters.
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.ok(eng.includes('stageGems:0,plinkoGems:0'), 'plinkoGems in defaultDaily counters');
  assert.ok(eng.includes('run.gemDailyLeft=Math.min(plinkoDailyGemsLeft(ensureDaily().counters)'),
    'allowance refreshed at PLAY press');
  assert.ok(eng.includes('grantPlinkoDailyGems(ensureDaily().counters,dGems)'),
    'gems credited through the daily cap');
  assert.ok(eng.includes('sess.gemsDailyCapped=(sess.gemsDailyCapped||0)+(run.gemsDailyCapped||0)'),
    'session carries capped amount into the summary');
});

test('Wiring guards: Daily Challenge strict no-revive/no-boost & Hub/Leaderboard replacements', () => {
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
  const rules = fs.readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');

  // Daily Challenge forbids revives, close-boss revive, 2x ad dmg boost, and slap coins
  assert.ok(eng.includes('function reviveFight(){if(isChallengeFight())return;'), 'reviveFight blocks Daily Challenge');
  assert.ok(eng.includes('!isChallengeFight()?null:bossCloseReviveInfo(win)') || eng.includes('isChallengeFight()?null:bossCloseReviveInfo(win)'), 'boss close revive disabled in Daily Challenge');
  assert.ok(eng.includes('!win&&!isChallengeFight()&&e&&!_brInfo'), 'regular ad revive hidden in Daily Challenge');
  assert.ok(eng.includes('fm.type==="challenge"))return false'), 'adDmgBoostActive excludes challenge mode');
  assert.ok(eng.includes('fm.type==="challenge"') && eng.includes('slapCoinGain'), 'challenge pays Gems only, no slap coins');
  assert.ok(eng.includes('"challenge_retry"') && eng.includes('DAILY_CAPS.challengeRetry'), 'challenge retries gated by rewarded ad & daily cap');

  // End-card retry & 2x coins disabled in Daily Challenge
  assert.ok(eng.includes('FM3&&FM3.type==="challenge"') && eng.includes('CHALLENGE FAILED'), 'challenge end card handles retry/exhausted state cleanly');

  // Un-debuffed scaling guard in spawnEnemy and challenge preview
  assert.ok(eng.includes('_suppressMods=true;'), 'level scaling reads un-debuffed player DPS/HP');

  // Hub UI cards replaced Boss Rush / Endless / Tournament
  assert.ok(app.includes('id="hubChallengeCard"'), 'Hub renders featured Daily Challenge card');
  assert.ok(app.includes('id="hubPrizeCard"'), 'Hub renders Prize Fight card');
  assert.ok(app.includes('id="hubPlinkoCard"'), 'Hub renders Vault Plinko card');
  assert.ok(app.includes('id="plinkoOverlay"') && app.includes('id="plinkoCanvas"'), 'Plinko modal and canvas exist');
  // Vault final light spacious theme (dark cabinet/lobby removed); exit ad, rows stepper & max controls wired
  assert.ok(!app.includes('data-vtheme-btn') && !css.includes('[data-vtheme='), 'Vault dark layout picker removed, single light theme');
  assert.ok(css.includes('Vault Arcade FINAL light spacious') && eng.includes('"#fff8ea","#fff8ea","#fff8ea"'), 'Vault plain light cream board, no dark/green felt');
  const renderer = fs.readFileSync(new URL('../src/game/plinkoRenderer.js', import.meta.url), 'utf8');
  assert.ok(!renderer.includes('drawPlinkoSideDecor') && !css.includes('radial-gradient(circle 120px at 8% 12%'), 'Vault background plain: no bunting/confetti/stars/coin stacks/blobs/dot grid');
  assert.ok(eng.includes('G.plinkoExitAdPending=true'), 'Plinko finish arms exit ad, shows result ad-free');
  assert.ok(eng.includes('onPrimary:()=>exitPlinkoToHub()'), 'Plinko result exit fires the ad');
  assert.ok(eng.includes('function settlePlinkoAndExit()'), 'mid-drop exit settles balls, winnings kept');
  assert.ok(app.includes('id="pkHistory"') && app.includes('id="pkNetVal"') && app.includes('id="pkBetMax"'), 'Plinko NET HUD, history ribbon, MAX bet wired');
  assert.ok(app.includes('id="pkRowsMinus"') && app.includes('id="pkRowsPlus"') && app.includes('id="pkRowsVal"'), 'rows 8-16 stepper wired');
  assert.ok(!eng.includes('setPlinkoAim') && !app.includes('Drag board to aim'), 'no aim: centre drop only');
  assert.ok(eng.includes('outer 850× jackpot'), 'hub copy max multiplier 850x');
  assert.ok(eng.includes('function creditPlinkoRunDelta(') && eng.includes('function completePlinkoDrop('), 'Plinko credits coins/gems in real time & restores config post-drop');
  assert.ok(css.includes('#plinkoOverlay .pk-card.pk-playing .pk-config'), 'Plinko CSS hides config panel during drops');
  assert.equal(app.includes('id="hubTournamentCard"'), false, 'old Slap Tournament Hub card removed');
  assert.equal(app.includes('id="tournamentOverlay"'), false, 'old Tournament overlay removed');
  assert.equal(app.includes('id="hubEndlessCard"'), false, 'old Endless Hub card removed');
  assert.equal(app.includes('id="hubRushCard"'), false, 'old Boss Rush Hub card removed');

  // Weekly Leaderboard defaults to Prize Fight and Firestore rules permit 'prize'
  assert.equal(normalizeBoard(), 'prize');
  assert.equal(normalizeBoard('prize'), 'prize');
  assert.equal(normalizeBoard('blitz'), 'blitz');
  assert.ok(rules.includes("'prize'"), 'firestore.rules permits prize board');
});

test('pause menu lists enemy status effects with descriptions', () => {
  const src = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.match(src, /e\.trait\)\{const _td=traitForIdx/);
  assert.match(src, /"STUNNED","Cannot act/);
  assert.match(src, /INCOMING","Boss special telegraphing/);
  assert.match(src, /enemystun:"Stunned:/);
  assert.match(src, /No active effects/);
});

test('Mode opponents: defeated-only pool for Daily & Prize Fight, tiny pool repeats', () => {
  assert.deepEqual(normalizeOpponentPool([3, 3, 0, 60, 200, 215, 216, 'x']), [3, 200, 215]);
  assert.deepEqual(normalizeOpponentPool([]), [1], 'degenerate fallback only');

  const pool = [1, 2, 3, 4, 6, 200];
  for (let d = 1; d <= 28; d++) {
    const key = '2026-12-' + String(d).padStart(2, '0');
    const pick = dailyChallengeForDate(key, pool);
    assert.ok(pool.includes(pick.challengerIdx), `daily foe ${pick.challengerIdx} not defeated`);
    assert.deepEqual(pick, dailyChallengeForDate(key, pool), 'daily pool pick deterministic');
  }
  // Saved same-day challenger outside the pool (old build) is replaced.
  const stale = { ...ensureDailyChallengeState(null, '2026-12-14', pool), challengerIdx: 59, attempted: true };
  const fixed = ensureDailyChallengeState(stale, '2026-12-14', pool);
  assert.ok(pool.includes(fixed.challengerIdx), 'stale undefeated daily foe replaced');
  assert.equal(fixed.attempted, true, 'attempt flag preserved');

  for (let seed = 1; seed <= 20; seed++) {
    const cs = generatePrizeContracts({ floor: 2, frontierBounty: 500, opponentPool: pool, rng: mulberry32(seed) });
    for (const c of cs) assert.ok(pool.includes(c.enemyIdx), `prize foe ${c.enemyIdx} not defeated`);
  }
  // Tiny pool (just unlocked): repeats defeated foes, never reaches ahead.
  const tiny = generatePrizeContracts({ floor: 1, frontierBounty: 100, opponentPool: [4, 6], rng: mulberry32(7) });
  assert.equal(tiny.length, 3);
  for (const c of tiny) assert.ok([4, 6].includes(c.enemyIdx));
  assert.ok([4, 6].includes(dailyChallengeForDate('2026-12-14', [4, 6]).challengerIdx));
});

test('Mode scaling: calibrated tiers (25/27/29s DPS, kills in 4.8/4.5/4.2 swings)', () => {
  const foe = { atkInterval: 1.8 };
  const n = computeScaledEnemyStats({ enemyDef: foe, playerDps: 1000, playerMaxHp: 600, playerDR: 0, difficulty: 'normal' });
  const h = computeScaledEnemyStats({ enemyDef: foe, playerDps: 1000, playerMaxHp: 600, playerDR: 0, difficulty: 'hard' });
  const b = computeScaledEnemyStats({ enemyDef: foe, playerDps: 1000, playerMaxHp: 600, playerDR: 0, difficulty: 'brutal' });
  assert.equal(n.hp, 25000); assert.equal(h.hp, 27000); assert.equal(b.hp, 29000);
  assert.equal(n.atkDmg, 125); assert.equal(h.atkDmg, 133); assert.equal(b.atkDmg, 143);
  assert.ok(n.atkInterval < 1.8 && b.atkInterval < h.atkInterval, 'mode foes swing faster');
  // Condition counted in foe HP (clamped 0.6-1.2): penalty day, softer foe.
  const pen = computeScaledEnemyStats({ enemyDef: foe, playerDps: 1000, playerMaxHp: 600, difficulty: 'normal', condFactor: 0.5 });
  const buff = computeScaledEnemyStats({ enemyDef: foe, playerDps: 1000, playerMaxHp: 600, difficulty: 'normal', condFactor: 2 });
  assert.equal(pen.hp, 15000); assert.equal(buff.hp, 30000);
  assert.equal(conditionDpsFactor({}), 1);
  assert.ok(conditionDpsFactor({ playerDmgMult: 0.65 }) < 0.7, 'damage penalty counted');
  assert.ok(conditionDpsFactor({ playerDmgMult: 1.6 }) > 1.5, 'damage buff counted');
  assert.ok(conditionDpsFactor({ disableSpecials: true }) < 1, 'disabled specials counted');
  // Contract multipliers on top of base tiers (Safe ~75% floor 1 target).
  const cs = generatePrizeContracts({ floor: 1, frontierBounty: 100, opponentPool: [1, 2, 3], rng: mulberry32(3) });
  assert.deepEqual(cs.map((c) => c.hpMult), [1.15, 1.32, 1.55]); // 2026-12-26 harder
  assert.deepEqual(cs.map((c) => c.atkMult), [1.10, 1.26, 1.42]);
});

test('Wiring guards: defeated pool, asset preload gate, Daily card wrap', () => {
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
  assert.ok(eng.includes('function defeatedOpponentPool()'), 'defeated pool helper exists');
  assert.ok(eng.includes('opponentPool:defeatedOpponentPool()'), 'generators receive defeated pool');
  assert.ok(eng.includes('ensureDailyChallengeState(G.dailyChallenge,dk,defeatedOpponentPool())'), 'daily uses defeated pool');
  assert.ok(eng.includes('function preloadModeAssets(') && eng.includes('whenV2SpriteReady'), 'mode assets preloaded');
  assert.ok(eng.includes('withModeLoading([c0.enemyIdx]'), 'prize start waits for assets');
  assert.ok(app.includes('id="modeLoadingOverlay"'), 'loading overlay rendered');
  assert.ok(css.includes('.hub-card.challenge-featured { flex-wrap: wrap; }') || css.includes('.hub-modes-grid .hub-card, .hub-card.challenge-featured { flex-wrap: wrap; }'), 'daily card wraps banner to its own row');
});

test('Prize Fight unlocks after Monkey #10, not Mime #7', () => {
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.ok(eng.includes('function prizeUnlocked(){return G.testMode||G.defeated.has(9)}'), 'gate is Monkey idx 9');
  assert.ok(eng.includes('DEFEAT THE MONKEY (#10) TO UNLOCK'), 'hub locked copy');
  assert.ok(app.includes('id="hubPrizeSub">DEFEAT THE MONKEY (#10) TO UNLOCK'), 'initial hub copy');
  assert.ok(!eng.includes('Mime (#7)') && !app.includes('MIME (#7)'), 'no stale Mime unlock copy');
});

test('Daily Challenge and Vault Arcade unlock after Monkey #10, not Teddy #5', () => {
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.ok(eng.includes('function challengeUnlocked(){return G.testMode||G.defeated.has(9)}'), 'daily gate is Monkey idx 9');
  assert.ok(app.includes('id="hubChallengeSub">DEFEAT THE MONKEY (#10) TO UNLOCK'), 'daily hub copy');
  assert.ok(!eng.includes('DAILY CHALLENGE unlocks after beating Grumpy Teddy'), 'no stale daily copy');
  assert.ok(/function plinkoUnlocked\(\)\{return G\.testMode\|\|G\.defeated\.has\(9\)\}/.test(eng), 'plinko unlocks after Monkey idx 9');
});

test('perfect slap bypasses mode crit gates (no crit damage)', () => {
  const shadow = conditionById('phantom_dodge').mods; // every 3rd
  const illusion = conditionById('mirror_guard').mods; // every 2nd
  const plating = conditionById('iron_skin').mods;
  // Shadow Step: 3rd slap (index 2) dodged plain, lands perfect/crit/stunned
  assert.equal(conditionSlapGate(shadow, { slapIndex: 2 }).dodged, true);
  assert.equal(conditionSlapGate(shadow, { slapIndex: 2, perfect: true }).dodged, false);
  assert.equal(conditionSlapGate(shadow, { slapIndex: 2, crit: true }).dodged, false);
  assert.equal(conditionSlapGate(shadow, { slapIndex: 2, stunned: true }).dodged, false);
  assert.equal(conditionSlapGate(shadow, { slapIndex: 1 }).dodged, false);
  // Illusionist: 2nd slap (index 1) blocked plain, lands perfect; cadence unchanged
  assert.equal(conditionSlapGate(illusion, { slapIndex: 1 }).dodged, true);
  assert.equal(conditionSlapGate(illusion, { slapIndex: 1, perfect: true }).dodged, false);
  assert.equal(conditionSlapGate(illusion, { slapIndex: 3 }).dodged, true);
  // Iron Plating: plain -50%, perfect full, crit full
  assert.equal(conditionSlapGate(plating, {}).dmgMult, 0.5);
  assert.equal(conditionSlapGate(plating, { perfect: true }).dmgMult, 1);
  assert.equal(conditionSlapGate(plating, { crit: true }).dmgMult, 1);
  // CRIT MASTER: perfect floors at 1.0x — rescued from the -75% penalty
  // (dmgMult 1) but no x1.5 bonus (perfectMult override 1); plain slap
  // still 0.25x, crit untouched (no override, crit mult in the roll).
  const critMaster = conditionById('crit_only').mods;
  assert.equal(conditionSlapGate(critMaster, {}).dmgMult, 0.25);
  assert.equal(conditionSlapGate(critMaster, { perfect: true }).dmgMult, 1);
  assert.equal(conditionSlapGate(critMaster, { perfect: true }).perfectMult, 1);
  assert.equal(conditionSlapGate(critMaster, { crit: true }).dmgMult, 1);
  assert.equal(conditionSlapGate(critMaster, { crit: true, perfect: true }).perfectMult, null);
  assert.ok(conditionById('crit_only').desc.includes('Perfect slaps hit normal'), conditionById('crit_only').desc);
  // Other gates keep the x1.5 perfect bonus (no override)
  assert.equal(conditionSlapGate(plating, { perfect: true }).perfectMult, null);
  // No condition / empty mods: never gated
  assert.deepEqual(conditionSlapGate(null, { slapIndex: 2 }), { dodged: false, dmgMult: 1, perfectMult: null });
  // Intel promises perfect/crit on all three gates
  for (const id of ['phantom_dodge', 'mirror_guard', 'iron_skin']) {
    assert.ok(conditionById(id).desc.toLowerCase().includes('perfect/crit'), conditionById(id).desc);
  }
  // Engine wiring: gate receives perfect, crit roll untouched
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.ok(eng.includes('conditionSlapGate(activeChallengeMods(),{crit:!!r.crit,perfect:_perfect'), 'engine passes perfect to condition gate');
  assert.ok(eng.includes('_condGate.perfectMult'), 'engine honours perfectMult floor override');
  assert.ok(eng.includes('perfectDmgMult===1'), 'banner drops x1.5 claim when perfect floors at 1.0x');
});

test('new daily gate mechanics: alternate/combo/budget/perfect/phase/nth/opening', () => {
  const alt = conditionById('alternate_hands').mods;
  assert.equal(conditionSlapGate(alt, { hand: 'L', prevHand: 'R' }).dmgMult, 1);
  assert.equal(conditionSlapGate(alt, { hand: 'L', prevHand: 'L' }).dmgMult, 0.30);
  assert.equal(conditionSlapGate(alt, { hand: 'L', prevHand: null }).dmgMult, 1);
  const cg = conditionById('combo_gate').mods;
  assert.equal(conditionSlapGate(cg, { combo: 7 }).dmgMult, 0.40);
  assert.equal(conditionSlapGate(cg, { combo: 8 }).dmgMult, 1.05);
  const bud = conditionById('slap_budget').mods;
  assert.equal(conditionSlapGate(bud, { slapIndex: 25 }).dmgMult, 1);
  assert.equal(conditionSlapGate(bud, { slapIndex: 26 }).dmgMult, 0.25);
  const perf = conditionById('perfect_discipline').mods;
  assert.equal(conditionSlapGate(perf, {}).dmgMult, 0.35);
  assert.equal(conditionSlapGate(perf, { crit: true }).dmgMult, 0.35, 'crit does not rescue non-perfect');
  assert.equal(conditionSlapGate(perf, { perfect: true }).dmgMult, 1);
  assert.equal(conditionSlapGate(perf, { perfect: true }).perfectMult, 2.2);
  const exec_ = conditionById('executioner').mods;
  assert.equal(conditionSlapGate(exec_, { enemyHpFrac: 0.31 }).dmgMult, 0.70);
  assert.equal(conditionSlapGate(exec_, { enemyHpFrac: 0.30 }).dmgMult, 2.2);
  const nth = conditionById('five_palm_seal').mods;
  assert.equal(conditionSlapGate(nth, { slapIndex: 3 }).dmgMult, 0.60);
  assert.equal(conditionSlapGate(nth, { slapIndex: 4 }).dmgMult, 2.6);
  const open = conditionById('opening_burst').mods;
  assert.equal(conditionSlapGate(open, { slapIndex: 5 }).dmgMult, 1.8);
  assert.equal(conditionSlapGate(open, { slapIndex: 6 }).dmgMult, 0.75);
  // Engine wiring for the new context + >1 multipliers
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.ok(eng.includes('prevHand:G._lastCondHand'), 'engine passes prev hand');
  assert.ok(eng.includes('_condGate.dmgMult!==1'), 'engine applies bonus multipliers too');
  assert.ok(!eng.includes('chReadyLine'), 'mini-game intro has no fight readiness');
});

test('every daily condition has rotating fight tips', () => {
  for (const c of CHALLENGE_CONDITIONS) {
    const tips = tipsForCondition(c);
    assert.ok(tips.length >= 2, `${c.id} needs >=2 tips, got ${tips.length}`);
    for (const t of tips) assert.ok(typeof t === 'string' && t.length > 15, `${c.id} tip too thin`);
  }
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.ok(!app.includes('READINESS') && !app.includes('FIGHT TIP'), 'mini-game intro has no fight UI');
  assert.ok(app.includes('YOUR BEST') && eng.includes('miniBest'), 'mini-game intro shows best score');
});

test('Slap Mines: combinatorial math, cashout/bust/full-clear & hand slap anim', () => {
  assert.deepEqual(normalizeMinesConfig({ bet: 100, bombs: 99 }), { bet: 5000, bombs: 5, minBet: 5000 });
  // Hit testing across all 16 grid cells
  for (let idx = 0; idx < MINES_TILES; idx++) {
    const r = minesTileRect(idx);
    assert.equal(minesTileAtPoint(r.cx, r.cy), idx, `tile ${idx} center resolves cleanly`);
  }
  assert.equal(minesTileAtPoint(5, 5), -1, 'outside board returns -1');

  // Combinatorial multiplier monotonicity & per-bomb-count RTP EV at every depth (max 400x)
  assert.deepEqual(MINES_HOUSE_EDGES, { 3: 0.82, 5: 0.83, 7: 0.84, 10: 0.85 });
  assert.equal(MINES_MAX_MULT, 400);
  for (const bombs of MINES_BOMB_OPTIONS) {
    const maxSafe = MINES_TILES - bombs;
    let prev = 1;
    let surviveP = 1;
    for (let s = 1; s <= maxSafe; s++) {
      surviveP *= (maxSafe - (s - 1)) / (MINES_TILES - (s - 1));
      const m = minesMultiplier(s, bombs);
      if (prev < MINES_MAX_MULT) assert.ok(m > prev, `${bombs} traps depth ${s} mult ${m} > ${prev}`);
      else assert.equal(m, MINES_MAX_MULT);
      assert.ok(m <= MINES_MAX_MULT);
      assert.ok(!/\.\d{3,}/.test(String(m)), `max 2 decimal places: ${m}`);
      if (m < MINES_MAX_MULT) {
        const ev = surviveP * m;
        assert.ok(ev <= minesHouseEdge(bombs) + 0.001 && ev > minesHouseEdge(bombs) - 0.02, `${bombs} traps depth ${s} EV=${ev.toFixed(3)}`);
      }
      prev = m;
    }
    const ladder = minesMultiplierLadder(bombs, 0, 4);
    assert.ok(ladder.length >= 2);
    for (let li = 1; li < ladder.length; li++) assert.ok(ladder[li].mult >= ladder[li - 1].mult);
  }

  // Safe slap -> rapid double-tap blocked -> cash out flow
  const rCash = createMinesRun({ bet: 10000, bombs: 5, unlockedWorlds: true });
  startMinesRun(rCash, mulberry32(10));
  const safeIndices = [];
  for (let i = 0; i < MINES_TILES; i++) {
    if (!rCash.bombSet.includes(i)) safeIndices.push(i);
  }
  assert.equal(safeIndices.length, 11);
  const hit1 = slapMinesTile(rCash, safeIndices[0], mulberry32(1));
  assert.equal(hit1.ok, true);
  assert.equal(hit1.outcome, 'safe');
  assert.ok(rCash.slapAnim && rCash.slapAnim.tileIdx === safeIndices[0], 'hand slap animation triggers on tile slap');
  const blocked = slapMinesTile(rCash, safeIndices[1], mulberry32(2));
  assert.deepEqual(blocked, { ok: false, reason: 'animating' }, 'rapid double-tap during slap swing is rejected');
  for (let f = 0; f < 25; f++) stepMinesRun(rCash, 1 / 60);
  assert.equal(rCash.slapAnim, null, 'hand slap animation finishes cleanly');

  slapMinesTile(rCash, safeIndices[1], mulberry32(2));
  const cash = cashOutMinesRun(rCash);
  assert.equal(cash.ok, true);
  assert.equal(rCash.status, 'cashed');
  assert.equal(rCash.embersWon, 0, 'per-round Mines cashout grants zero embers');
  assert.equal(cash.coinsWon, Math.round(10000 * minesMultiplier(2, 5)));
  assert.ok(rCash.tiles[rCash.bombSet[0]].state === 'bombMissed', 'bombs revealed on cashout');

  // Bomb slap -> bust flow
  const rBust = createMinesRun({ bet: 10000, bombs: 5 });
  startMinesRun(rBust, mulberry32(20));
  const boom = slapMinesTile(rBust, rBust.bombSet[0], mulberry32(3));
  assert.equal(boom.ok, true);
  assert.equal(boom.outcome, 'bust');
  assert.equal(rBust.status, 'bust');
  assert.equal(rBust.coinsWon, 0);

  // Full board clear -> automatic jackpot + gems (zero per-round embers)
  const rClear = createMinesRun({ bet: 10000, bombs: 10, unlockedWorlds: true });
  startMinesRun(rClear, mulberry32(30));
  const clearSafes = Array.from({ length: MINES_TILES }, (_, i) => i).filter((i) => !rClear.bombSet.includes(i));
  assert.equal(clearSafes.length, 6);
  let lastRes = null;
  for (const idx of clearSafes) {
    for (let f = 0; f < 10; f++) stepMinesRun(rClear, 1 / 60);
    lastRes = slapMinesTile(rClear, idx, mulberry32(idx + 5));
  }
  assert.equal(lastRes.outcome, 'cleared');
  assert.equal(rClear.status, 'cleared');
  assert.equal(rClear.jackpot, true);
  assert.equal(rClear.gemsWon, MINES_CLEAR_GEMS);
  assert.equal(rClear.embersWon, 0, 'embers come once at session exit, not per Mines clear');
});

test('Slap Crash: 92% EV at any cash-out, unrigged draw, auto-cash & Monte Carlo', () => {
  assert.deepEqual(normalizeCrashConfig({ bet: 500, autoCash: 9 }), { bet: 5000, autoCash: 0, minBet: 5000 });
  for (const m of [1, 1.5, 2, 3, 5, 10, 25, 100]) {
    assert.ok(Math.abs(crashExpectedValue(m) - 0.92) < 1e-12, `crash EV at ${m}x exact 0.92`);
    assert.ok(Math.abs(crashSurvivalProb(m) - 0.92 / m) < 1e-12);
  }
  assert.ok(crashPointFromRoll(0) < 1, 'lowest roll = instant crash');
  assert.equal(crashPointFromRoll(0.999999), CRASH_MAX_MULT, 'cap 100x');
  // Auto-cash settles at exact target when crash point allows
  const run = createCrashRun({ bet: 10000, autoCash: 2 });
  startCrashRun(run, () => 0.8); // crash = 0.92/0.2 = 4.6x
  assert.ok(Math.abs(run.crashPoint - 4.6) < 1e-9);
  let out = null;
  for (let f = 0; f < 600 && !out; f++) { const st = stepCrashRun(run, 1 / 60, mulberry32(f)); if (st.justFinished) out = st.result; }
  assert.equal(out.outcome, 'cashed'); assert.equal(out.mult, 2); assert.equal(out.coinsWon, 20000);
  // Manual cash-out before crash; bust if crash point < 1
  const r2 = createCrashRun({ bet: 10000 });
  startCrashRun(r2, () => 0.9); // 9.2x
  for (let f = 0; f < 60; f++) stepCrashRun(r2, 1 / 60, mulberry32(f));
  const co = cashOutCrashRun(r2, mulberry32(3));
  assert.equal(co.result.outcome, 'cashed'); assert.ok(co.result.mult > 1.2 && co.result.mult < 1.3);
  const r3 = createCrashRun({ bet: 10000 });
  startCrashRun(r3, () => 0.01); // instant crash
  let out3 = null;
  for (let f = 0; f < 60 && !out3; f++) { const st = stepCrashRun(r3, 1 / 60, mulberry32(f)); if (st.justFinished) out3 = st.result; }
  assert.equal(out3.outcome, 'bust'); assert.equal(out3.coinsWon, 0);
  // Monte Carlo: cash at 2x over 40k rounds -> ~92% EV, ~46% win rate
  const rng = mulberry32(4242);
  let ret = 0, wins = 0; const N = 40000;
  for (let i = 0; i < N; i++) { const cp = crashPointFromRoll(rng()); if (cp >= 2) { ret += 2; wins++; } }
  assert.ok(ret / N > 0.88 && ret / N < 0.96, `crash MC EV ${(ret / N).toFixed(3)}`);
  assert.ok(wins / N > 0.44 && wins / N < 0.48, `crash MC win rate ${(wins / N).toFixed(3)}`);
  // Ghost shadow: after cashing out early it climbs to the would-be
  // crash point (display only, payout unchanged), in <=3s even at 100x
  assert.ok(r2.ghostDur > 0 && r2.ghostDur <= 3, 'ghost duration bounded');
  let ghostCrashed = false, prevGhost = r2.ghostMult;
  for (let f = 0; f < 400 && !r2.ghostDone; f++) {
    const st = stepCrashRun(r2, 1 / 60, mulberry32(f));
    assert.ok(r2.ghostMult >= prevGhost - 1e-9, 'ghost only climbs');
    prevGhost = r2.ghostMult;
    if (st.ghostCrashed) ghostCrashed = true;
  }
  assert.equal(ghostCrashed, true, 'ghost crash event fires');
  assert.ok(Math.abs(r2.ghostMult - r2.crashPoint) < 1e-9, 'ghost ends at crash point');
  assert.equal(r2.coinsWon, Math.round(10000 * co.result.mult), 'ghost does not change payout');
  const rBig = createCrashRun({ bet: 10000 });
  startCrashRun(rBig, () => 0.999999); // 100x cap
  for (let f = 0; f < 30; f++) stepCrashRun(rBig, 1 / 60, mulberry32(f));
  cashOutCrashRun(rBig, mulberry32(1));
  assert.ok(rBig.ghostDur <= 3, '100x ghost still finishes in 3s');
  // No ghost on bust
  assert.equal(r3.ghostDur, 0, 'bust has no ghost');
});

test('Slap Dice: 92% EV over/under at every chance, unrigged roll & Monte Carlo', () => {
  assert.deepEqual(normalizeDiceConfig({ bet: 500, chance: 52, direction: 'x' }),
    { bet: 5000, chance: 50, direction: 'under', minBet: 5000 });
  assert.equal(normalizeDiceConfig({ chance: 1 }).chance, 5);
  assert.equal(normalizeDiceConfig({ chance: 99 }).chance, 90);
  for (let chance = 5; chance <= 90; chance += 5) {
    assert.ok(Math.abs(diceExpectedValue(chance) - 0.92) < 1e-12, `dice EV chance ${chance} exact 0.92`);
  }
  assert.equal(diceMultiplier(50), 1.84);
  assert.equal(diceMultiplier(5), 18.4);
  assert.equal(diceThreshold({ chance: 30, direction: 'under' }), 30);
  assert.equal(diceThreshold({ chance: 30, direction: 'over' }), 70);
  assert.equal(diceIsWin(29.99, { chance: 30, direction: 'under' }), true);
  assert.equal(diceIsWin(30, { chance: 30, direction: 'under' }), false);
  assert.equal(diceIsWin(70.01, { chance: 30, direction: 'over' }), true);
  // Full roll settles on the drawn value
  const run = createDiceRun({ bet: 10000, chance: 50, direction: 'under' });
  startDiceRoll(run, () => 0.25);
  let out = null;
  for (let f = 0; f < 200 && !out; f++) { const st = stepDiceRun(run, 1 / 60, mulberry32(f)); if (st.justFinished) out = st.result; }
  assert.equal(out.roll, 25); assert.equal(out.outcome, 'won'); assert.equal(out.coinsWon, 18400);
  // Jackpot gems at 10x+ payout
  const rj = createDiceRun({ bet: 10000, chance: 5, direction: 'under' });
  startDiceRoll(rj, () => 0.01);
  let outj = null;
  for (let f = 0; f < 200 && !outj; f++) { const st = stepDiceRun(rj, 1 / 60, mulberry32(f)); if (st.justFinished) outj = st.result; }
  assert.equal(outj.jackpot, true); assert.equal(outj.gemsWon, DICE_JACKPOT_GEMS);
  // Monte Carlo at 50% chance
  const rng = mulberry32(777); let ret = 0, wins = 0; const N = 40000;
  for (let i = 0; i < N; i++) { if (diceIsWin(rng() * 100, { chance: 50, direction: 'under' })) { ret += diceMultiplier(50); wins++; } }
  assert.ok(ret / N > 0.89 && ret / N < 0.95, `dice MC EV ${(ret / N).toFixed(3)}`);
  assert.ok(wins / N > 0.485 && wins / N < 0.515);
  // Smooth display sweep: no random per-frame jumps, decelerates,
  // lands exactly on the drawn roll
  const rs = createDiceRun({ bet: 10000, chance: 50, direction: 'under' });
  startDiceRoll(rs, () => 0.7373);
  let prevDisp = rs.displayStart, maxJump = 0, earlyStep = 0, lateStep = 0, frames = 0;
  while (rs.status === 'rolling' && frames < 300) {
    stepDiceRun(rs, 1 / 60, mulberry32(frames));
    frames++;
    let jump = Math.abs(rs.displayRoll - prevDisp);
    if (jump > 50) jump = 100 - jump; // wrap-around at 100
    maxJump = Math.max(maxJump, jump);
    if (frames === 5) earlyStep = jump;
    if (rs.status === 'rolling') lateStep = jump;
    prevDisp = rs.displayRoll;
  }
  assert.ok(maxJump < 12, `dice display max frame jump ${maxJump.toFixed(2)} (was random 0-100)`);
  assert.ok(lateStep < earlyStep, 'dice sweep decelerates into the result');
  assert.equal(rs.displayRoll, rs.roll, 'dice display lands exactly on roll');
});

test('Wiring guards: Daily Challenge strict no-revive/no-boost & Hub/Leaderboard replacements', () => {
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
  const rules = fs.readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');

  // Daily Challenge forbids revives, close-boss revive, 2x ad dmg boost, and slap coins
  assert.ok(eng.includes('function reviveFight(){if(isChallengeFight())return;'), 'reviveFight blocks Daily Challenge');
  assert.ok(eng.includes('!isChallengeFight()?null:bossCloseReviveInfo(win)') || eng.includes('isChallengeFight()?null:bossCloseReviveInfo(win)'), 'boss close revive disabled in Daily Challenge');
  assert.ok(eng.includes('!win&&!isChallengeFight()&&e&&!_brInfo'), 'regular ad revive hidden in Daily Challenge');
  assert.ok(eng.includes('fm.type==="challenge"))return false'), 'adDmgBoostActive excludes challenge mode');
  assert.ok(eng.includes('fm.type==="challenge"') && eng.includes('slapCoinGain'), 'challenge pays Gems only, no slap coins');
  assert.ok(eng.includes('"challenge_retry"') && eng.includes('DAILY_CAPS.challengeRetry'), 'challenge retries gated by rewarded ad & daily cap');

  // End-card retry & 2x coins disabled in Daily Challenge
  assert.ok(eng.includes('FM3&&FM3.type==="challenge"') && eng.includes('CHALLENGE FAILED'), 'challenge end card handles retry/exhausted state cleanly');

  // Un-debuffed scaling guard in spawnEnemy and challenge preview
  assert.ok(eng.includes('_suppressMods=true;'), 'level scaling reads un-debuffed player DPS/HP');

  // Hub UI cards replaced Boss Rush / Endless / Tournament
  assert.ok(app.includes('id="hubChallengeCard"'), 'Hub renders featured Daily Challenge card');
  assert.ok(app.includes('id="hubPrizeCard"'), 'Hub renders Prize Fight card');
  assert.ok(app.includes('id="hubPlinkoCard"'), 'Hub renders Vault Plinko card');
  assert.ok(app.includes('id="plinkoOverlay"') && app.includes('id="plinkoCanvas"'), 'Plinko modal and canvas exist');
  // Vault final light spacious theme (dark cabinet/lobby removed); exit ad, rows stepper & max controls wired
  assert.ok(!app.includes('data-vtheme-btn') && !css.includes('[data-vtheme='), 'Vault dark layout picker removed, single light theme');
  assert.ok(css.includes('Vault Arcade FINAL light spacious') && eng.includes('"#fff8ea","#fff8ea","#fff8ea"'), 'Vault plain light cream board, no dark/green felt');
  const renderer = fs.readFileSync(new URL('../src/game/plinkoRenderer.js', import.meta.url), 'utf8');
  assert.ok(!renderer.includes('drawPlinkoSideDecor') && !css.includes('radial-gradient(circle 120px at 8% 12%'), 'Vault background plain: no bunting/confetti/stars/coin stacks/blobs/dot grid');
  assert.ok(eng.includes('G.plinkoExitAdPending=true'), 'Plinko finish arms exit ad, shows result ad-free');
  assert.ok(eng.includes('onPrimary:()=>exitPlinkoToHub()'), 'Plinko result exit fires the ad');
  assert.ok(eng.includes('function settlePlinkoAndExit()'), 'mid-drop exit settles balls, winnings kept');
  assert.ok(app.includes('id="pkHistory"') && app.includes('id="pkNetVal"') && app.includes('id="pkBetMax"'), 'Plinko NET HUD, history ribbon, MAX bet wired');
  assert.ok(app.includes('id="pkRowsMinus"') && app.includes('id="pkRowsPlus"') && app.includes('id="pkRowsVal"'), 'rows 8-16 stepper wired');
  assert.ok(!eng.includes('setPlinkoAim') && !app.includes('Drag board to aim'), 'no aim: centre drop only');
  assert.ok(eng.includes('outer 850× jackpot'), 'hub copy max multiplier 850x');
  assert.ok(eng.includes('function creditPlinkoRunDelta(') && eng.includes('function completePlinkoDrop('), 'Plinko credits coins/gems in real time & restores config post-drop');
  assert.ok(css.includes('#plinkoOverlay .pk-card.pk-playing .pk-config'), 'Plinko CSS hides config panel during drops');
  assert.equal(app.includes('id="hubTournamentCard"'), false, 'old Slap Tournament Hub card removed');
  assert.equal(app.includes('id="tournamentOverlay"'), false, 'old Tournament overlay removed');
  assert.equal(app.includes('id="hubEndlessCard"'), false, 'old Endless Hub card removed');
  assert.equal(app.includes('id="hubRushCard"'), false, 'old Boss Rush Hub card removed');

  // Weekly Leaderboard defaults to Prize Fight and Firestore rules permit 'prize'
  assert.equal(normalizeBoard(), 'prize');
  assert.equal(normalizeBoard('prize'), 'prize');
  assert.equal(normalizeBoard('blitz'), 'blitz');
  assert.ok(rules.includes("'prize'"), 'firestore.rules permits prize board');
});

test('pause menu lists enemy status effects with descriptions', () => {
  const src = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.match(src, /e\.trait\)\{const _td=traitForIdx/);
  assert.match(src, /"STUNNED","Cannot act/);
  assert.match(src, /INCOMING","Boss special telegraphing/);
  assert.match(src, /enemystun:"Stunned:/);
  assert.match(src, /No active effects/);
});

test('Wiring guards: Vault Arcade 4-game switcher, hand sprites & unified controls', () => {
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');

  assert.ok(app.includes('id="vaGameTabs"'), 'Vault Arcade tab switcher present in App.jsx');
  assert.ok(app.includes('id="minesCanvas"') && app.includes('id="crashCanvas"') && app.includes('id="diceCanvas"'), 'Mines/Crash/Dice canvases present');
  assert.ok(app.includes('id="mnCashBtn"') && app.includes('id="crCashBtn"') && app.includes('id="dcRollBtn"'), 'Cash Out & Roll buttons present');
  assert.ok(!app.includes('wheelCanvas') && !eng.includes('drawWheelBoard'), 'Wheel removed');
  assert.ok(eng.includes('function drawVaultHand(') && eng.includes('function drawMinesBoard(') && eng.includes('function drawCrashBoard(') && eng.includes('function drawDiceBoard('), 'shared hand drawer and game renderers exist');
  assert.ok(eng.includes('function switchVaultGame(') && eng.includes('function settlePlinkoAndExit('), 'Vault game switcher and unified exit settlement exist');
  assert.ok(css.includes('.va-tabs') && css.includes('#minesCanvas') && css.includes('#crashCanvas') && css.includes('#diceCanvas'), 'Vault Arcade CSS rules present');
});

test('Vault Arcade anti-exploit & shared limits across Plinko, Mines, Crash & Dice', () => {
  assert.deepEqual(VAULT_LIMITS, {
    maxSessionPlays: 10,
    maxSessionGems: 6,
    maxDailyGems: 12,
    maxSessionEmbers: 3,
    maxDailyEmbers: 6,
    minBet: 5000,
    maxMinesMult: 400,
    cooldownMs: 3600000,
  });

  // Session play counter + testMode bypass
  assert.equal(vaultSessionPlaysLeft({ playsUsed: 0 }), 10);
  assert.equal(vaultSessionPlaysLeft({ playsUsed: 7 }), 3);
  assert.equal(vaultSessionPlaysLeft({ playsUsed: 15 }), 0);
  assert.equal(vaultSessionPlaysLeft({ playsUsed: 15 }, true), Infinity);

  // Dust wager protection & session/daily gem caps
  assert.equal(vaultMinGemWager(0), 5000);
  assert.equal(vaultMinGemWager(100000), 25000);
  assert.equal(vaultCappedGems({ requested: 2, wager: 5000, frontierBounty: 100000, sessionGems: 0, dailyGems: 0 }), 0, '5K dust bet yields 0 gems in late game');
  assert.equal(vaultCappedGems({ requested: 2, wager: 25000, frontierBounty: 100000, sessionGems: 5, dailyGems: 0 }), 1, 'session cap clamps to 6');
  assert.equal(vaultCappedGems({ requested: 2, wager: 25000, frontierBounty: 100000, sessionGems: 0, dailyGems: 11 }), 1, 'daily cap clamps to 12');
  assert.equal(vaultCappedGems({ requested: 2, wager: 25000, frontierBounty: 100000, sessionGems: 0, dailyGems: 12 }), 0, 'daily cap exhausted');

  // Single-shot Ember grants
  assert.equal(vaultSessionEmbers({ runs: 1, qualifiedJackpotsHit: 0 }, false), 0, 'locked worlds earn 0 embers');
  assert.equal(vaultSessionEmbers({ runs: 0, qualifiedJackpotsHit: 1 }, true), 0, '0-play visit earns 0 embers');
  assert.equal(vaultSessionEmbers({ runs: 3, qualifiedJackpotsHit: 0, totalCost: 5000 }, true), 1);
  assert.equal(vaultSessionEmbers({ runs: 3, jackpotsHit: 2, qualifiedJackpotsHit: 0, totalCost: 250000 }, true, 1000000), 1, 'min-bet jackpot cannot unlock +3 ember bonus');
  assert.equal(vaultSessionEmbers({ runs: 3, qualifiedJackpotsHit: 2, totalCost: 5000 }, true), 3);
  assert.equal(vaultSessionEmbers({ runs: 3, qualifiedJackpotsHit: 2, totalCost: 50000 }, true, 1000000), 0, 'min-bet session at endgame frontier earns 0 embers');
  assert.equal(vaultSessionEmbers({ runs: 3, qualifiedJackpotsHit: 2, totalCost: 250000 }, true, 1000000), 3, 'wager-gated session earns embers');
  assert.equal(vaultSessionEmbers({ runs: 3, qualifiedJackpotsHit: 2, totalCost: 250000 }, true, 1000000, 6), 0, 'daily ember cap respected');

  // Engine & UI wiring guards
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.ok(app.includes('id="vaPlaysPill"') && app.includes('id="mnLadder"'), 'plays remaining pill & Mines ladder present');
  assert.ok(eng.includes('function consumeVaultPlay(') && eng.includes('function grantVaultCappedGems('), 'anti-exploit play/gem gates wired');
  assert.ok(eng.includes('vaultSessionEmbers(') && eng.includes('run._recorded=true'), 'once-per-session embers & single-record guard wired');
  assert.ok(eng.includes('minesCfg:G.minesCfg') && eng.includes('crashCfg:G.crashCfg') && eng.includes('diceCfg:G.diceCfg'), 'Mines/Crash/Dice configs persisted in Save.store()');
  assert.ok(eng.includes('if(!G.testMode&&!(G.plinkoReadyAt>trustedNowMs()))'), '1h cooldown armed immediately on first play');
});

test('Vault ads: each game counted separately, ad every 5th own play; shared session', () => {
  assert.equal(MINES_AD_EVERY_PLAYS, 5);
  assert.equal(CRASH_AD_EVERY_PLAYS, 5);
  assert.equal(DICE_AD_EVERY_PLAYS, 5);
  assert.equal(PLINKO_AD_EVERY_PLAYS, 5);
  // One shared session object, four independent counters: mixing
  // games never advances another game's cadence.
  const sess = { pendingAds: 0, ...createPlinkoAdCadence(), ...createVaultAdCadence() };
  for (let i = 0; i < 4; i++) assert.equal(noteMinesResult(sess, i % 2 ? 'loss' : 'cashout'), 0);
  for (let i = 0; i < 4; i++) assert.equal(noteCrashResult(sess), 0);
  for (let i = 0; i < 4; i++) assert.equal(noteDiceResult(sess), 0);
  for (let i = 0; i < 4; i++) assert.equal(notePlinkoPlayPress(sess), 0);
  assert.equal(sess.pendingAds, 0, '4+4+4+4 mixed plays queue nothing: counters are per-game');
  assert.equal(noteMinesResult(sess, 'loss'), 1, '5th Mines play queues ad');
  assert.equal(noteCrashResult(sess), 1, '5th Crash play queues ad');
  assert.equal(noteDiceResult(sess), 1, '5th Dice play queues ad');
  assert.equal(notePlinkoPlayPress(sess), 1, '5th Plinko play queues ad');
  assert.equal(sess.pendingAds, 4);
  assert.equal(sess.minesPlays, 5); assert.equal(sess.crashPlays, 5);
  assert.equal(sess.dicePlays, 5); assert.equal(sess.plays, 5);
  for (let i = 0; i < 4; i++) noteCrashResult(sess);
  assert.equal(noteCrashResult(sess), 1, '10th Crash play queues next ad');
  assert.equal(noteMinesResult(sess, 'bogus'), 0, 'unknown outcome ignored');
  // Ads-removed: counters still cycle, nothing queues.
  const noAds = { pendingAds: 0, ...createVaultAdCadence() };
  for (let i = 0; i < 5; i++) { noteMinesResult(noAds, 'cashout', false); noteCrashResult(noAds, false); noteDiceResult(noAds, false); }
  assert.equal(noAds.pendingAds, 0);
  // Engine wiring: Crash/Dice share the 10-play session (not unlimited).
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.ok(eng.includes('noteMinesResult(sess,run.status==="bust"?"loss":"cashout",plinkoPlayAdsAllowed())'), 'Mines counted at settle');
  assert.ok(eng.includes('noteCrashResult(sess,plinkoPlayAdsAllowed())'), 'Crash counted at settle');
  assert.ok(eng.includes('noteDiceResult(sess,plinkoPlayAdsAllowed())'), 'Dice counted at settle');
  assert.ok(eng.includes('isVaultRoundActive())return false; // Mines/Crash/Dice ads also wait'), 'ads never interrupt active round');
  assert.ok(eng.includes('queued Crash ad first') && eng.includes('queued Dice ad first'), 'next play blocked until queued ad shows');
  assert.ok(!eng.includes('∞ SPINS') && !eng.includes('game==="wheel"'), 'no unlimited bypass left');
  const crashHud = eng.slice(eng.indexOf('function updateCrashHud'), eng.indexOf('function updateDiceHud'));
  assert.ok(crashHud.includes('SESSION DONE'), 'Crash shows session-done gate');
  const maybeFn = eng.slice(eng.indexOf('function maybeShowPlinkoPlayAd'), eng.indexOf('function vaultFrontierBounty'));
  assert.ok(!maybeFn.includes('canShowTimedInterstitial'), 'Vault cadence ad not blocked by timed gap');
});

test('Vault Plinko dispenser box: crank releases balls from the chute', () => {
  const run = createPlinkoRun({ bet: 5000, balls: 10, risk: 'medium', rows: 12 });
  assert.equal(run.crankAngle, 0);
  stepPlinkoRun(run, 0.5);
  assert.equal(run.crankAngle, 0, 'preview crank does not turn (idle sway is draw-side)');
  assert.equal(run.totalBallsDropped, 0, 'no balls leave the box before PLAY');
  startPlinkoRun(run);
  assert.ok(run.crankSpeed > 0, 'startPlinkoRun pre-tensions crankSpeed for snappy release');
  // Release sync: a ball leaves the chute when cumulative crank rotation
  // crosses each eighth-turn step (pre-tensioned at +0.22*step for first ball).
  let guard = 0;
  let droppedFromSteps = 0;
  while (run.ballsLeft > 0 && guard++ < 2000) {
    const before = run.totalBallsDropped;
    const res = stepPlinkoRun(run, 1 / 60);
    assert.equal(typeof res.droppedCount, 'number', 'stepPlinkoRun reports droppedCount');
    assert.equal(res.droppedCount, run.totalBallsDropped - before, 'droppedCount matches balls released this step');
    droppedFromSteps += res.droppedCount;
    if (run.totalBallsDropped > before) {
      assert.ok(run.crankTurns >= (run.totalBallsDropped - 0.78) * PLINKO_CRANK_RELEASE_STEP - 1e-9,
        'ball ' + run.totalBallsDropped + ' released only after its pre-tensioned eighth-turn');
      assert.ok(run.crankTurns < (run.totalBallsDropped + 0.22) * PLINKO_CRANK_RELEASE_STEP + 0.2,
        'release not delayed past the next boundary');
    }
  }
  assert.equal(run.totalBallsDropped, 10);
  assert.equal(droppedFromSteps, 10);
  assert.ok(run.crankSpeed > 0, 'crank spinning while balls drop');
  assert.ok(run.crankTurns >= (10 - 0.78) * PLINKO_CRANK_RELEASE_STEP - 1e-9, '10 balls match pre-tensioned crank turns');
  guard = 0;
  while (!run.finished && guard++ < 4000) stepPlinkoRun(run, 1 / 60);
  assert.ok(run.finished, 'run finishes');
  // Dispenser geometry: chute mouth exactly over the centre spawn,
  // mouth below spawn point and above the top peg row, crank clear
  // of the box, for every row count.
  for (const rows of [8, 12, 16]) {
    const d = plinkoDispenserGeom(rows);
    const g = plinkoGeometry(rows);
    assert.equal(d.mouthX, PLINKO_W / 2, 'chute mouth aligned to spawn x, rows ' + rows);
    assert.ok(d.mouthY > g.dropY, 'ball spawns inside chute, exits mouth below');
    assert.ok(d.mouthY < g.topY, 'chute mouth clears top peg row, rows ' + rows);
    assert.ok(d.boxX > 0 && d.boxRight < d.crankX, 'box and crank separated, shaft connects them');
    assert.ok(d.boxY >= 0 && d.chuteTopY > d.boxY, 'box above chute');
  }
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.ok(eng.includes('drawPlinkoBoardClean'), 'modular clean Plinko renderer wired on board');
  assert.ok(eng.includes('CRANK_HAND_URI'), 'crank sprite embedded');
  assert.ok(!eng.includes('drawPlinkoCrank'), 'floating crank replaced by connected dispenser');
  const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  for (const id of [
    'menuGoogleRow', 'menuGoogleBtn', 'menuGoogleLabel', 'menuAccountStatus',
    'googleWelcomeOverlay', 'gwSignInBtn', 'gwGuestBtn', 'gwCloseBtn',
    'hubAccountPill', 'notifCatRow', 'setNotifRewards', 'setNotifModes',
    'setNotifEvents', 'setNotifTestBtn', 'notifPreviewText', 'setHapticsBtn',
    'notifPromptBanner', 'notifPromptYes', 'notifPromptNo', 'cloudAccountBadge',
  ]) {
    assert.ok(app.includes(`id="${id}"`), `App.jsx missing required id="${id}"`);
  }
});

test('Vault loophole audit: unified gem cap, wager gates, bet cap, celebrations', () => {
  // Plinko gems count against shared Vault daily ceiling (no 18/day stack)
  const counters = { plinkoGems: 0, vaultGems: 10 };
  assert.equal(plinkoDailyGemsLeft(counters), 2, 'shared 12/day ceiling binds Plinko');
  assert.equal(grantPlinkoDailyGems(counters, 6), 2);
  assert.equal(counters.vaultGems, 12);
  assert.equal(plinkoDailyGemsLeft(counters), 0);
  const c2 = {};
  assert.equal(grantPlinkoDailyGems(c2, 6), 6);
  assert.equal(c2.plinkoGems, 6);
  assert.equal(c2.vaultGems, 6, 'Plinko gems increment shared counter');

  // No gamble money limits (owner 2026-12-21)
  assert.equal(vaultMaxWager(0), Infinity);
  assert.equal(vaultMaxWager(1000000), Infinity);

  // Mines EV <= 88.2% at every cashout point incl. min-bet rounding
  for (const bombs of MINES_BOMB_OPTIONS) {
    const safe = MINES_TILES - bombs;
    for (let opened = 1; opened <= safe; opened++) {
      let p = 1;
      for (let i = 0; i < opened; i++) p *= (safe - i) / (MINES_TILES - i);
      const ev = p * Math.round(5000 * minesMultiplier(opened, bombs)) / 5000;
      assert.ok(ev <= 0.882, `mines EV bombs=${bombs} opened=${opened} ev=${ev}`);
    }
  }
  // Crash/Dice EV exactly 92%
  for (const m of [1.5, 2, 5, 25]) assert.ok(Math.abs(crashExpectedValue(m) - 0.92) < 1e-12);
  for (let chance = 5; chance <= 90; chance += 5) assert.ok(Math.abs(diceExpectedValue(chance) - 0.92) < 1e-12);

  // Celebration tiers
  assert.equal(vaultCelebrationFor(400, 'mines', true).word, 'VAULT CLEAR!');
  assert.equal(vaultCelebrationFor(25, 'mines').tier, 3);
  assert.equal(vaultCelebrationFor(8, 'mines').word, 'BIG WIN!');
  assert.equal(vaultCelebrationFor(4, 'mines').tier, 1);
  assert.equal(vaultCelebrationFor(2, 'mines'), null);
  assert.equal(vaultCelebrationFor(30, 'crash').word, 'JACKPOT!');
  assert.equal(vaultCelebrationFor(12, 'crash').tier, 2);
  assert.equal(vaultCelebrationFor(3.5, 'crash').tier, 1);
  assert.equal(vaultCelebrationFor(2, 'crash'), null);
  assert.equal(vaultCelebrationFor(18.4, 'dice').word, 'JACKPOT!');
  assert.equal(vaultCelebrationFor(6, 'dice').tier, 2);
  const run = { particles: [], shakeT: 0 };
  spawnVaultConfetti(run, 230, 200, 3, () => 0.5);
  assert.equal(run.particles.length, 92);
  assert.ok(run.particles.some((pt) => pt.shape === 'rect'));

  // Engine wiring: wager gates, bet cap, celebrations, no preview gate
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.ok(eng.includes('run.gemWagerOk=total>=vaultMinGemWager'), 'Plinko gem wager gate wired');
  assert.ok(!eng.includes('Max bet'), 'no bet cap UI');
  assert.ok(eng.includes('attachVaultCelebration(run,"mines"'), 'Mines celebration wired');
  assert.ok(eng.includes('attachVaultCelebration(run,"crash"') && eng.includes('attachVaultCelebration(run,"dice"'), 'Crash/Dice celebrations wired');
  assert.ok(eng.includes('drawVaultCelebration(c,run,MINES_W,MINES_H)'), 'Mines big word drawn');
  assert.ok(eng.includes('drawVaultCelebration(c,run,CRASH_W,CRASH_H)') && eng.includes('drawVaultCelebration(c,run,DICE_W,DICE_H)'), 'Crash/Dice big words drawn');
  // Emoji back (2026-12-27), icon sizing cap kept, no medallion hub
  const ui = fs.readFileSync(new URL('../src/game/uiIcons.js', import.meta.url), 'utf8');
  assert.ok(ui.includes("gem: '💎'") && ui.includes("coin: '🪙'"), 'emoji currency back');
  assert.ok(!eng.includes('wheel-hub.webp') && !eng.includes('drawWheelBoard'), 'wheel fully removed');
  const css = fs.readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
  assert.ok(css.includes('img.ui-ico-img{width:1.25em!important'), 'icon sizing fix kept');
});


test('Daily Challenge win record: streak, best, once per day, survives rollover', () => {
  let st = defaultDailyChallengeState();
  st = recordDailyChallengeWin(st, '2026-12-16');
  assert.equal(st.totalWins, 1); assert.equal(st.streak, 1); assert.equal(st.bestStreak, 1);
  st = recordDailyChallengeWin(st, '2026-12-16');
  assert.equal(st.totalWins, 1, 'same day win counted once');
  st = recordDailyChallengeWin(st, '2026-12-17');
  assert.equal(st.streak, 2); assert.equal(st.bestStreak, 2);
  st = recordDailyChallengeWin(st, '2026-12-20');
  assert.equal(st.streak, 1, 'gap resets streak'); assert.equal(st.bestStreak, 2); assert.equal(st.totalWins, 3);
  const rolled = ensureDailyChallengeState(Object.assign({}, st, { dateKey: '2026-12-20', won: true }), '2026-12-21', [1, 2, 3]);
  assert.equal(rolled.won, false);
  assert.equal(rolled.totalWins, 3, 'record survives day rollover');
  assert.equal(rolled.bestStreak, 2);
});

test('reset wipes Plinko runs; impossible pre-Sumo runs migrated out (achievement bug)', () => {
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  const reset = eng.slice(eng.indexOf('function doReset()'), eng.indexOf('const healHandArt'));
  // Every achievement stat source must be zeroed by reset, else 1 fight
  // re-unlocks tiers from retained counters (Plinko runs was the bug).
  for (const frag of ['G.plinko={runs:0', 'G.prizeRuns=0', 'G.dailyChallenge=defaultDailyChallengeState()',
    'G.ownedFinishers=[]', 'G.autoSlap=false', 'G.groupRewards=[]', 'G.achievements=[]', 'G.stats=defaultStats()']) {
    assert.ok(reset.includes(frag), 'doReset missing ' + frag);
  }
  // Load migration: runs>0 before Monkey (#10) defeated and no prestige is
  // impossible legitimately -> clear runs + unclaimed Plinko achievements.
  assert.ok(eng.includes('G.plinko.runs>0&&!G.defeated.has(9)&&!(saved.prestigeCount>0)'));
  assert.ok(eng.includes('id.indexOf("L_bossRush_")!==0||G.claimedAchievements.indexOf(id)>=0'));
  // Plinko ladder reads the runs counter at 1/5/15.
  assert.ok(eng.includes('["bossRush","Bosses & Elites",()=>((G.plinko&&G.plinko.runs)||0)'));
});

test('Audit regressions: back button overlays, Prize bust/revive, Daily stability, Vault summary & stale copy', () => {
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  const bridge = fs.readFileSync(new URL('../src/services/nativeBridge.js', import.meta.url), 'utf8');
  const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  const titles = fs.readFileSync(new URL('../src/game/titles.js', import.meta.url), 'utf8');

  // 1. Hardware back button handles all mode overlays before exitApp/switchTab
  for (const id of ['ascendOverlay', 'eventOverlay', 'plinkoOverlay', 'prizeOverlay', 'challengeOverlay']) {
    assert.ok(bridge.includes(`getElementById('${id}')`), `nativeBridge handles ${id}`);
  }
  assert.ok(bridge.includes('pkBack && pkBack.disabled'), 'nativeBridge ignores back during Vault ad');

  // 2. switchTab settles Vault rounds silently and keeps active Prize Fight runs intact
  assert.ok(eng.includes('function settleVaultSilent()'), 'silent Vault settlement helper exists');
  assert.ok(eng.includes('if(_plinkoRun||_minesRun||_crashRun||_diceRun||_plinkoSession)settleVaultSilent()'), 'switchTab settles Vault');
  assert.ok(eng.includes('if(_plinkoSession&&_plinkoSession.adShowing)return;settlePlinkoAndExit()'), 'Vault backdrop respects adShowing');

  // 3. Prize Fight bust consolation waits until exit/reload (no Revive double-dip) & run persists
  assert.ok(eng.includes('function settlePrizeBust()'), 'deferred Prize bust settlement exists');
  assert.ok(eng.includes('activePrizeRun:') && eng.includes('pendingPrizeBust:'), 'Save.store persists Prize run and pending bust');
  assert.ok(eng.includes('if(G._pendingPrizeBust)settlePrizeBust()'), 'exit paths settle pending Prize bust');
  assert.ok(eng.includes('G._pendingPrizeBust=null;if(G.fightMode._preBustRun)'), 'reviveFight restores Prize run without double-dip');

  // 4. Daily Challenge World foe preview, stability mid-day, badge visibility, refill wiring & midnight guard
  assert.ok(eng.includes('const mg=miniGameForDate(dc.dateKey);'), 'Daily modal resolves mini-game');
  assert.ok(eng.includes('const tm=miniGameForDate(todayKey(1));'), 'Daily tomorrow preview resolves mini-game');
  assert.ok(eng.includes('triggerDailyRetryAd()'), 'hubChallengeRefill wired to retry ad');
  assert.ok(eng.includes('_nb(chCard,null,challengeUnlocked()&&!modeWasPlayed("challenge"))'), 'hubChallengeBadge stays visible after first play');
  assert.ok(eng.includes('function modeNeedsRefill(mode)'), 'refillModeWithAd guards already-ready modes');
  assert.ok(eng.includes('FM.dateKey&&FM.dateKey!==todayKey()'), 'Daily defeat retry guards midnight rollover');
  assert.ok(eng.includes('G.comboStack=0;G.frenzyT=0;G.skinDmgBuffT=0;G.timeStopT=0;_suppressMods=true;'), 'spawnEnemy clears combo/frenzy before mode scaling');

  // 5. Same-day Daily Challenge preserves already-rolled defeated foe when pool expands
  const smallPool = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const expandedPool = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const rolled = ensureDailyChallengeState(null, '2026-12-19', smallPool);
  const kept = ensureDailyChallengeState(rolled, '2026-12-19', expandedPool);
  assert.equal(kept.challengerIdx, rolled.challengerIdx, 'mid-day pool growth keeps today challenger');

  // 6. Mixed Vault Arcade summary avoids misleading Plinko-only labels
  const mixedSum = plinkoSummary({
    runs: 4, balls: 20, otherRuns: 2, gameTypes: ['plinko', 'mines'],
    totalCost: 100000, coinsWon: 120000, jackpotsHit: 1, lastOuterLabel: 'VAULT CLEAR', bestBallCoins: 60000,
  });
  assert.ok(!mixedSum.sub.includes('Outer VAULT CLEAR'), mixedSum.sub);
  assert.ok(mixedSum.sub.includes('Jackpot hit 1×'), mixedSum.sub);
  assert.ok(mixedSum.stats.some(([k]) => k === 'BEST HIT'));

  // 7. Per-run Plinko gem cap surfaces an honest summary row
  const runCapSum = plinkoSummary({
    runs: 1, balls: 100, gameTypes: ['plinko'],
    totalCost: 500000, coinsWon: 500000, gemsWon: 6, gemsRunCapped: 2, gemsDailyCapped: 0,
  });
  assert.ok(runCapSum.stats.some(([k, v]) => k === 'JACKPOT GEMS RUN' && v.includes('6/6')));

  // 8. Stale copy removed
  assert.ok(!eng.includes('Endless Survival Mode!'));
  assert.ok(!eng.includes('& Boss Rush Mode!'));
  assert.ok(!app.includes('never in Endless, Boss Rush or Blitz'));
  assert.ok(!titles.includes('Plinko 30× Jackpot'));
  assert.ok(eng.includes('Special Modes (re-unlock at #10)'));
  assert.ok(eng.includes('if(G.tab!=="battle")return;G.__meAdBypass=true;'));
});


test('Hard repeat pays 0, displayed payout matches base, peg audio soft', () => {
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.ok(eng.includes('const hardRepeatPayout=isHardPayout&&hardAlreadyCleared(e.idx,e.world,e.wslot)'));
  assert.ok(eng.includes('let payout=hardRepeatPayout?0:'));
  assert.ok(eng.includes('HARD [[ico:check]] \u00b7 0'), 'hard button shows 0 coins after clear');
  assert.ok(eng.includes('expectedFightCoins(e).total'), 'stage row shows expected payout not raw bounty');
  assert.ok(!eng.includes("fmtNum(e.bounty)+'</span>'+specTag"), 'raw bounty no longer displayed');
  assert.ok(eng.includes('function expectedFightCoins'), 'display helper exists');
  assert.ok(eng.includes('slapCap=hard?0:'), 'hard display is KO only');
  // Peg: soft attack envelope, lowpass, longer decay, lower base pitch.
  const peg = eng.slice(eng.indexOf('plinkoPeg(rowFrac'), eng.indexOf('plinkoLand(mult)'));
  assert.ok(peg.includes('exponentialRampToValueAtTime(v,t0+0.006)'), 'soft 6ms attack, no click');
  assert.ok(peg.includes('lowpass') && peg.includes('0.22'), 'filtered, longer decay');
  assert.ok(peg.includes('392*'), 'lower base pitch');
});
