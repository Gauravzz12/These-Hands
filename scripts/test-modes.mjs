import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  ALLOWED_MOD_KEYS,
  CHALLENGE_CONDITIONS,
  PRIZE_MODIFIER_IDS,
  conditionById,
  conditionSlapGate,
  dailyChallengeForDate,
  computeScaledEnemyStats,
  defaultDailyChallengeState,
  ensureDailyChallengeState,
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
  PLINKO_AD_EVERY_LANDED_BALLS,
  createPlinkoAdCadence,
  notePlinkoLandedBalls,
  consumePlinkoPendingAd,
  finishPlinkoPendingAd,
} from '../src/game/plinko.js';
import { normalizeBoard } from '../src/game/leaderboard.js';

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

test('Challenge conditions: 55 unique Shadow Fight 2-style rules with valid keys and pools', () => {
  assert.ok(CHALLENGE_CONDITIONS.length >= 50, `expected >= 50 conditions, got ${CHALLENGE_CONDITIONS.length}`);
  assert.equal(CHALLENGE_CONDITIONS.length, 55);
  const allowed = new Set(ALLOWED_MOD_KEYS);
  const seenIds = new Set();
  const tierGems = { normal: 20, hard: 25, brutal: 35 };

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
  assert.equal(contracts[0].condId, null, 'SAFE contract has no penalty modifier');
  assert.ok(conditionById(contracts[1].condId), 'RISKY contract has valid condition');
  assert.ok(conditionById(contracts[2].condId), 'BRUTAL contract has valid condition');
  assert.ok(!['cornerShield', 'vampTape'].includes(contracts[1].boonId));
  assert.ok(!['cornerShield', 'vampTape'].includes(contracts[2].boonId));
  assert.ok(contracts[2].coinAdd > contracts[1].coinAdd && contracts[1].coinAdd > contracts[0].coinAdd);
  assert.ok(contracts[2].gemAdd >= 2);
  assert.ok(contracts[2].emberAdd > 0, 'unlockedWorlds grants embers');

  const pot = { coins: 1000, gems: 4, embers: 2 };
  const cash = prizeCashOutPayout(pot, 4, 2);
  assert.equal(cash.mult, 2.1);
  assert.equal(cash.coins, 4200);
  assert.equal(cash.gems, 4);
  assert.equal(cash.embers, 2);

  const bust = prizeBustConsolation(pot, 2);
  assert.equal(bust.coins, 400, 'bust pays 20% consolation coins');
  assert.equal(bust.gems, 0, 'bust forfeits gems');
  assert.equal(bust.embers, 0, 'bust forfeits embers');
});

test('Vault Plinko: Stake tiles (risk x rows 8-16), centre drop, real physics & full run', () => {
  // Config: player decides bet (min 5K) and balls (1-100), risk, rows
  assert.equal(PLINKO_MIN_BET, 5000);
  assert.deepEqual(normalizePlinkoConfig({ bet: 100, balls: 999, risk: 'x', rows: 9 }),
    { bet: 5000, balls: 100, risk: 'medium', rows: 9 });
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
      // Stake prices these strips at ~99% RTP under a binomial centre drop.
      let theoEv = 0;
      for (let k = 0; k <= rows; k++) {
        let binom = 1;
        for (let i = 0; i < k; i++) binom = (binom * (rows - i)) / (i + 1);
        theoEv += (binom / 2 ** rows) * buckets[k].mult;
      }
      assert.ok(theoEv > 0.985 && theoEv < 0.995, `${rows}/${risk} Stake theoretical EV ${(theoEv * 100).toFixed(2)}% ~99%`);
    }
  }
  // Exact Stake outer/centre tiles spot-checks across the grid.
  assert.equal(plinkoBuckets('low', 8)[0].mult, 5.6);
  assert.equal(plinkoBuckets('medium', 8)[0].mult, 13);
  assert.equal(plinkoBuckets('high', 8)[0].mult, 29);
  assert.equal(plinkoBuckets('high', 12)[0].mult, 170);
  assert.equal(plinkoBuckets('medium', 16)[0].mult, 110);
  assert.equal(plinkoBuckets('high', 16)[0].mult, 1000);
  assert.equal(plinkoBuckets('high', 16)[8].mult, 0.2);
  assert.deepEqual(plinkoBuckets('high', 16).map((b) => b.mult),
    [1000, 130, 26, 9, 4, 2, 0.2, 0.2, 0.2, 0.2, 0.2, 2, 4, 9, 26, 130, 1000]);
  assert.equal(plinkoBucketIndexForX(20, 8), 0);
  assert.equal(plinkoBucketIndexForX(PLINKO_W - 20, 8), 8);
  assert.equal(PLINKO_H, 440);
  // Big-word celebration tiers: outermost tiles always celebrate.
  assert.deepEqual(plinkoCelebrationFor(1000, true), { word: 'JACKPOT!', tier: 3 });
  assert.deepEqual(plinkoCelebrationFor(29, true), { word: 'MEGA HIT!', tier: 3 });
  assert.deepEqual(plinkoCelebrationFor(5.6, true), { word: 'EDGE HIT!', tier: 2 });
  assert.deepEqual(plinkoCelebrationFor(26, false), { word: 'MEGA HIT!', tier: 2 });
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
  // tuned so the landing distribution matches the binomial Stake prices
  // its tiles for (200k-drop validation: TV <= 0.014, EV 97-102% all
  // combos). At test-scale drops the high-risk EV estimate is noisy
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
  assert.ok(eng.includes('const embers=sess.runs===0?'), 'ember bonus once per session, not per PLAY (min-bet farm)');
});

test('Vault Plinko ads: interstitial after every 3rd landed ball in a session', () => {
  assert.equal(PLINKO_AD_EVERY_LANDED_BALLS, 3);
  // Counter persists across plays inside one session object: 2 + 1 landings
  // across two PLAY presses queue exactly one ad at the 3rd ball.
  const sess = createPlinkoAdCadence();
  assert.equal(notePlinkoLandedBalls(sess, 2), 0);
  assert.equal(sess.pendingAds, 0);
  assert.equal(notePlinkoLandedBalls(sess, 1), 1, '3rd landed ball queues an ad');
  assert.equal(sess.landedBalls, 3);
  assert.equal(sess.pendingAds, 1);
  // A batch landing can cross several multiples at once (3 -> 10 = 6th, 9th).
  assert.equal(notePlinkoLandedBalls(sess, 7), 2);
  assert.equal(sess.pendingAds, 3);
  // Consume is attempt-time: a no-fill spends the trigger, next attempt is
  // the next 3rd ball; only one ad at a time.
  assert.equal(consumePlinkoPendingAd(sess), true);
  assert.equal(sess.pendingAds, 2);
  assert.equal(consumePlinkoPendingAd(sess), false, 'no second ad while one is showing');
  finishPlinkoPendingAd(sess); // shown or no-fill: either way trigger spent
  assert.equal(consumePlinkoPendingAd(sess), true);
  finishPlinkoPendingAd(sess);
  assert.equal(consumePlinkoPendingAd(sess), true);
  finishPlinkoPendingAd(sess);
  assert.equal(consumePlinkoPendingAd(sess), false, 'queue drained');
  assert.equal(notePlinkoLandedBalls(sess, 2), 1, 'landed 10 -> 12 crosses the 12th ball trigger');
  assert.equal(sess.pendingAds, 1);
  // Ads-removed / ads-disabled: landings still counted, nothing queued.
  const noAds = createPlinkoAdCadence();
  assert.equal(notePlinkoLandedBalls(noAds, 9, false), 0);
  assert.equal(noAds.landedBalls, 9);
  assert.equal(noAds.pendingAds, 0);
  assert.equal(notePlinkoLandedBalls(noAds, 3, false), 0);
  assert.equal(noAds.pendingAds, 0);
  // New session resets the counter.
  const fresh = createPlinkoAdCadence();
  assert.equal(fresh.landedBalls, 0);
  assert.equal(notePlinkoLandedBalls(fresh, 2), 0, 'reset: 2 balls in a new session queue nothing');

  // Spawning pauses while the ad is up and resumes after, with no
  // catch-up burst (spawnT frozen during the pause).
  const run = createPlinkoRun({ bet: 5000, balls: 20, risk: 'medium', rows: 12 });
  startPlinkoRun(run);
  const rng = mulberry32(7);
  for (let i = 0; i < 30; i++) stepPlinkoRun(run, 1 / 60, rng);
  assert.ok(run.totalBallsDropped > 0, 'balls spawn before the ad');
  run.spawnPaused = true;
  const droppedAtPause = run.totalBallsDropped;
  const leftAtPause = run.ballsLeft;
  for (let i = 0; i < 120; i++) stepPlinkoRun(run, 1 / 60, rng);
  assert.equal(run.totalBallsDropped, droppedAtPause, 'no spawns during the ad');
  assert.equal(run.ballsLeft, leftAtPause);
  run.spawnPaused = false;
  for (let i = 0; i < 30; i++) stepPlinkoRun(run, 1 / 60, rng);
  assert.ok(run.totalBallsDropped > droppedAtPause, 'spawning resumes after the ad');
  assert.ok(run.totalBallsDropped - droppedAtPause <= 6, 'resume is a trickle, not a burst');

  // Engine wiring: session counter, celebration queue, ads-removed gate,
  // spawn pause, exit ad kept alongside.
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.ok(eng.includes('notePlinkoLandedBalls(_plinkoSession,res.landings.length,plinkoBallAdsAllowed())'),
    'landings counted per session in the Plinko loop');
  assert.ok(eng.includes('function maybeShowPlinkoBallAd(run)'), 'ball-cadence ad trigger exists');
  assert.ok(eng.includes('return Ads.enabled()&&!G.adsRemoved'), 'ads-removed / ads-disabled never queue ball ads');
  assert.ok(eng.includes('run.celebration') && eng.includes('sess.adWaitUntil'), 'ad queues behind big-word celebration');
  assert.ok(eng.includes('run.spawnPaused=true') && eng.includes('_plinkoRun.spawnPaused=false'),
    'spawning pauses during the ad and resumes after');
  assert.ok(eng.includes('G.plinkoExitAdPending=true') && eng.includes('onPrimary:()=>exitPlinkoToHub()'),
    'exit ad remains alongside the every-3rd-ball ad');
  assert.ok(eng.includes('_plinkoSession.pendingAds=0'), 'queued ball ads die with the session at exit');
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
  // Light warm sunlit board, no dark theme; exit ad + every-3rd-ball ad, rows stepper & max controls wired
  assert.ok(!eng.includes('#171126') && eng.includes('#fff6e9') && eng.includes('#ff6b5b') && eng.includes('#ead9c2'), 'Plinko board is Gemini cream/coral, not dark');
  assert.ok(eng.includes('G.plinkoExitAdPending=true'), 'Plinko finish arms exit ad, shows result ad-free');
  assert.ok(eng.includes('onPrimary:()=>exitPlinkoToHub()'), 'Plinko result exit fires the ad');
  assert.ok(eng.includes('function settlePlinkoAndExit()'), 'mid-drop exit settles balls, winnings kept');
  assert.ok(app.includes('id="pkHistory"') && app.includes('id="pkNetVal"') && app.includes('id="pkBetMax"'), 'Plinko NET HUD, history ribbon, MAX bet wired');
  assert.ok(app.includes('id="pkRowsMinus"') && app.includes('id="pkRowsPlus"') && app.includes('id="pkRowsVal"'), 'rows 8-16 stepper wired');
  assert.ok(!eng.includes('setPlinkoAim') && !app.includes('Drag board to aim'), 'no aim: centre drop only');
  assert.ok(eng.includes('outer 1000× jackpot'), 'hub copy max multiplier 1000x');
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

test('Mode scaling: tougher than frontier (16/18/20s DPS, kills in 6/5.5/5 swings)', () => {
  const foe = { atkInterval: 1.8 };
  const n = computeScaledEnemyStats({ enemyDef: foe, playerDps: 1000, playerMaxHp: 600, playerDR: 0, difficulty: 'normal' });
  const h = computeScaledEnemyStats({ enemyDef: foe, playerDps: 1000, playerMaxHp: 600, playerDR: 0, difficulty: 'hard' });
  const b = computeScaledEnemyStats({ enemyDef: foe, playerDps: 1000, playerMaxHp: 600, playerDR: 0, difficulty: 'brutal' });
  assert.equal(n.hp, 16000); assert.equal(h.hp, 18000); assert.equal(b.hp, 20000);
  assert.equal(n.atkDmg, 100); assert.equal(h.atkDmg, 109); assert.equal(b.atkDmg, 120);
  assert.ok(n.atkInterval < 1.8 && b.atkInterval < h.atkInterval, 'mode foes swing faster');
  // Contract multipliers escalate on top of base scaling.
  const cs = generatePrizeContracts({ floor: 1, frontierBounty: 100, opponentPool: [1, 2, 3], rng: mulberry32(3) });
  assert.deepEqual(cs.map((c) => c.hpMult), [1, 1.18, 1.38]);
  assert.deepEqual(cs.map((c) => c.atkMult), [1, 1.14, 1.26]);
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

test('Daily Challenge unlocks after Monkey #10, not Teddy #5; Plinko stays Sumo #15', () => {
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.ok(eng.includes('function challengeUnlocked(){return G.testMode||G.defeated.has(9)}'), 'daily gate is Monkey idx 9');
  assert.ok(app.includes('id="hubChallengeSub">DEFEAT THE MONKEY (#10) TO UNLOCK'), 'daily hub copy');
  assert.ok(!eng.includes('DAILY CHALLENGE unlocks after beating Grumpy Teddy'), 'no stale daily copy');
  assert.ok(/function plinkoUnlocked\(\)\{return G\.testMode\|\|G\.defeated\.has\(14\)\}/.test(eng), 'plinko unlocks after Sumo idx 14');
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
