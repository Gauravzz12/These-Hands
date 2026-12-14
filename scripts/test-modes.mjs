import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  ALLOWED_MOD_KEYS,
  CHALLENGE_CONDITIONS,
  PRIZE_MODIFIER_IDS,
  TOURNAMENT_STYLE_IDS,
  conditionById,
  dailyChallengeForDate,
  computeScaledEnemyStats,
  defaultDailyChallengeState,
  ensureDailyChallengeState,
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
  TOURNAMENT_ROUNDS,
  TOURNAMENT_PERKS,
  tournamentPerkById,
  generateTournamentBracket,
} from '../src/game/tournament.js';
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
  for (const id of TOURNAMENT_STYLE_IDS) {
    assert.ok(conditionById(id), `TOURNAMENT_STYLE_IDS unknown id: ${id}`);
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
    const a = dailyChallengeForDate(key);
    const b = dailyChallengeForDate(key);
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

test('Slap Tournament: 7 distinct fighters, 3 rounds QF->SF->FINAL, perks & purses', () => {
  assert.equal(TOURNAMENT_ROUNDS.length, 3);
  assert.deepEqual(TOURNAMENT_ROUNDS.map((r) => r.short), ['QF', 'SF', 'FINAL']);
  assert.equal(TOURNAMENT_ROUNDS[2].isBoss, true);
  assert.equal(TOURNAMENT_PERKS.length, 8);
  for (const p of TOURNAMENT_PERKS) assert.equal(tournamentPerkById(p.id), p);

  const tr = generateTournamentBracket({ frontierBounty: 2000, unlockedWorlds: true, rng: mulberry32(99) });
  assert.equal(tr.fighters.length, 7);
  assert.equal(new Set(tr.fighters).size, 7, '7 unique competitors in bracket');
  for (const f of tr.fighters) assert.ok(f >= 1 && f <= 59);
  assert.equal(tr.qfPairs.length, 4);
  assert.equal(tr.qfPairs[0][0], 'YOU');
  assert.equal(tr.roundOpponents.length, 3);
  assert.equal(tr.roundStyles.length, 3);
  assert.equal(new Set(tr.roundStyles).size, 3, '3 distinct style conditions across rounds');
  for (const s of tr.roundStyles) assert.ok(conditionById(s));
  assert.equal(tr.champCoins, 9000);
  assert.equal(tr.champGems, 12);
  assert.equal(tr.champEmbers, 8);
});

test('Wiring guards: Daily Challenge strict no-revive/no-boost & Hub/Leaderboard replacements', () => {
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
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

  // Hub UI cards replaced Boss Rush / Endless
  assert.ok(app.includes('id="hubChallengeCard"'), 'Hub renders featured Daily Challenge card');
  assert.ok(app.includes('id="hubPrizeCard"'), 'Hub renders Prize Fight card');
  assert.ok(app.includes('id="hubTournamentCard"'), 'Hub renders Slap Tournament card');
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
