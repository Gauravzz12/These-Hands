import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DAILY_CAPS,
  STREAK_FREEZE_GEM_COST,
  localDateKey,
  mondayKey,
  genDailyQuestSet,
  defaultWeeklyCounters,
  defaultWeekly,
  buildWeeklyMissions,
  dailyCounterLeft,
  consumeDailyCounter,
  evaluateChestState,
  applyStreakFreeze,
  isForwardKey,
  grantCappedStageGems,
  stageGemsLeft,
} from '../src/game/retention.js';
import { sanitizeEmblem, emblemIcon } from '../src/game/leaderboard.js';
import { CONFIG } from '../src/game/config.js';
import {
  computeStageReadiness,
  computeNextGoal,
  computeDefeatCoaching,
} from '../src/game/readiness.js';
import {
  STAR_MILESTONES,
  claimableStarMilestones,
  codexCompletionStats,
  prestigeBonusMults,
  eventThemeForWeek,
  ensureEventWeek,
  ensureWeeklyBoards,
} from '../src/game/events.js';
import { compareSaveObjs, shouldPushSave } from '../src/game/cloudSave.js';

test('localDateKey handles midnight, month-end, leap year, and year-end boundaries', () => {
  const beforeMid = new Date(2026, 2, 31, 23, 59, 59);
  const afterMid = new Date(2026, 3, 1, 0, 0, 1);
  assert.equal(localDateKey(beforeMid), '2026-03-31');
  assert.equal(localDateKey(afterMid), '2026-04-01');
  assert.equal(localDateKey(afterMid, -1), '2026-03-31');

  const leapDay = new Date(2024, 1, 29, 12, 0, 0);
  assert.equal(localDateKey(leapDay), '2024-02-29');
  assert.equal(localDateKey(leapDay, 1), '2024-03-01');

  const nye = new Date(2026, 11, 31, 23, 59, 0);
  assert.equal(localDateKey(nye), '2026-12-31');
  assert.equal(localDateKey(nye, 1), '2027-01-01');
});

test('mondayKey anchors ISO weeks Monday 00:00 across year boundary', () => {
  const mon = new Date(2026, 11, 28, 0, 0, 1); // Mon Dec 28 2026
  const sun = new Date(2027, 0, 3, 23, 59, 59); // Sun Jan 3 2027
  const nextMon = new Date(2027, 0, 4, 0, 0, 1); // Mon Jan 4 2027

  assert.equal(mondayKey(mon), '2026-12-28');
  assert.equal(mondayKey(sun), '2026-12-28');
  assert.equal(mondayKey(nextMon), '2027-01-04');
});

test('genDailyQuestSet always picks 3 gameplay quests and optional ~40% watchAds 4th slot', () => {
  const poolIds = CONFIG.daily.questPool.filter((id) => id !== 'watchAds');
  const buildQuestFn = (id, dateStr) => ({ id, dateStr, target: 10, coins: 100, gems: id === 'watchAds' ? 6 : 2 });

  let withAd = 0;
  const totalDays = 250;
  for (let i = 0; i < totalDays; i++) {
    const dStr = localDateKey(new Date(2026, 0, 1 + i));
    const list = genDailyQuestSet({
      dateStr: dStr,
      poolIds,
      buildQuestFn,
      adQuestBoardChance: CONFIG.daily.adQuestBoardChance,
    });
    const nonAds = list.filter((q) => q.id !== 'watchAds');
    const ads = list.filter((q) => q.id === 'watchAds');
    assert.equal(nonAds.length, 3, `Expected 3 gameplay quests on ${dStr}`);
    assert.ok(ads.length <= 1, `Expected at most 1 watchAds quest on ${dStr}`);
    assert.equal(new Set(nonAds.map((q) => q.id)).size, 3, 'Gameplay quests must be distinct');
    if (ads.length === 1) withAd++;
  }
  const ratio = withAd / totalDays;
  assert.ok(ratio >= 0.3 && ratio <= 0.5, `Expected ~0.40 ad quest frequency, got ${ratio}`);
});

test('all daily counters enforce exact Phase 2 daily caps', () => {
  const expected = {
    refillBlitz: 3,
    refillRush: 3,
    refillEndless: 3,
    needCoinsAds: 3,
    needGemsAds: 3,
    chestDoubled: 1,
    questDoubled: 1,
    dragonGemKills: 3,
    skinTrial: 1,
    stageGems: 20,
  };
  assert.deepEqual(DAILY_CAPS, expected);

  const counters = {};
  for (const [key, cap] of Object.entries(expected)) {
    assert.equal(dailyCounterLeft(counters, key, cap), cap);
    for (let i = 0; i < cap; i++) {
      assert.equal(consumeDailyCounter(counters, key, cap), true);
    }
    assert.equal(dailyCounterLeft(counters, key, cap), 0);
    assert.equal(consumeDailyCounter(counters, key, cap), false);
  }
});

test('weekly missions reset cleanly on Monday and scale tiers deterministically', () => {
  const w0 = defaultWeekly();
  assert.equal(w0.weekKey, '');
  assert.equal(Object.keys(defaultWeeklyCounters()).length > 5, true);

  const mLow = buildWeeklyMissions('2026-12-07', { tier: 0, upgradeBasis: 200, coinMult: 1 });
  const mHigh = buildWeeklyMissions('2026-12-07', { tier: 3, upgradeBasis: 200, coinMult: 4 });
  assert.equal(mLow.length, 7);
  assert.equal(mHigh.length, 7);
  assert.deepEqual(mLow.map((q) => q.id), mHigh.map((q) => q.id));
  assert.ok(mHigh[0].target >= mLow[0].target);
  assert.ok(mHigh[0].gems > mLow[0].gems);
});

test('7-day streak freeze handles normal, atRisk, free/ad/gems/decline, and weekly reset', () => {
  const mon1 = '2026-12-07';
  const mon2 = '2026-12-14';

  // Consecutive yesterday -> ready for Day 5, not atRisk
  const consecutive = evaluateChestState({ lastClaim: '2026-12-08', cycleDay: 4 }, '2026-12-09', '2026-12-08', mon1);
  assert.equal(consecutive.claimed, false);
  assert.equal(consecutive.atRisk, false);
  assert.equal(consecutive.day, 5);

  // Skipped yesterday on Day 4 -> atRisk
  const atRisk = evaluateChestState({ lastClaim: '2026-12-06', cycleDay: 4, freezeWeek: '', freeFreezeUsed: false }, '2026-12-09', '2026-12-08', mon1);
  assert.equal(atRisk.atRisk, true);
  assert.equal(atRisk.savedDay, 4);
  assert.equal(atRisk.nextSavedDay, 5);
  assert.equal(atRisk.freeFreezeAvailable, true);

  // Free weekly freeze succeeds once
  const f1 = applyStreakFreeze({ lastClaim: '2026-12-06', cycleDay: 4, freezeWeek: '', freeFreezeUsed: false }, 'free', '2026-12-08', mon1, 0);
  assert.equal(f1.ok, true);
  assert.equal(f1.gemsSpent, 0);
  assert.equal(f1.chest.lastClaim, '2026-12-08');
  assert.equal(f1.chest.freeFreezeUsed, true);
  assert.equal(f1.chest.freezeWeek, mon1);

  // Second miss same Monday week cannot reuse free freeze
  const f2Fail = applyStreakFreeze({ ...f1.chest, lastClaim: '2026-12-06' }, 'free', '2026-12-10', mon1, 0);
  assert.equal(f2Fail.ok, false);

  // Ad freeze still saves
  const adSave = applyStreakFreeze({ ...f1.chest, lastClaim: '2026-12-06' }, 'ad', '2026-12-10', mon1, 0);
  assert.equal(adSave.ok, true);
  assert.equal(adSave.chest.lastClaim, '2026-12-10');

  // Gem freeze validates 30 gems cost
  const gemFail = applyStreakFreeze({ lastClaim: '2026-12-06', cycleDay: 4 }, 'gems', '2026-12-10', mon1, STREAK_FREEZE_GEM_COST - 1);
  assert.equal(gemFail.ok, false);
  const gemOk = applyStreakFreeze({ lastClaim: '2026-12-06', cycleDay: 4 }, 'gems', '2026-12-10', mon1, STREAK_FREEZE_GEM_COST);
  assert.equal(gemOk.ok, true);
  assert.equal(gemOk.gemsSpent, 30);
  assert.equal(gemOk.chest.lastClaim, '2026-12-10');

  // Next Monday week refreshes free weekly freeze
  const nextWeekState = evaluateChestState({ ...f1.chest, lastClaim: '2026-12-12', cycleDay: 5 }, '2026-12-15', '2026-12-14', mon2);
  assert.equal(nextWeekState.freeFreezeAvailable, true);

  // Decline resets to Day 1
  const dec = applyStreakFreeze({ lastClaim: '2026-12-06', cycleDay: 5 }, 'decline', '2026-12-10', mon1, 100);
  assert.equal(dec.ok, true);
  assert.equal(dec.chest.cycleDay, 0);
  assert.equal(dec.chest.lastClaim, '');

  // Completed Day 7 cycle resets gently without atRisk banner
  const post7 = evaluateChestState({ lastClaim: '2026-12-05', cycleDay: 7 }, '2026-12-09', '2026-12-08', mon1);
  assert.equal(post7.atRisk, false);
  assert.equal(post7.day, 1);
});

test('config Phase 2 catalog updates match specification', () => {
  assert.equal(CONFIG.coinPacks.length, 3);
  assert.equal(CONFIG.daily.adQuestBoardChance, 0.4);
  assert.equal(CONFIG.daily.adQuestRerollChance, 0.25);
  assert.ok(CONFIG.products.some((p) => p.id === 'feature_vip_noads' && p.kind === 'feature' && p.ref === 'vip_noads'));
  assert.equal(CONFIG.ads.placements, undefined);
});

test('readiness, next-goal, and defeat coaching math return accurate honest feedback', () => {
  const ready = computeStageReadiness({ dps: 500, playerHp: 2000, damageReduction: 0.2, enemyHp: 4000, enemyAtk: 50, enemyInterval: 2 });
  assert.equal(ready.tier, 'green');
  assert.equal(ready.shortfallPct, 0);

  const tough = computeStageReadiness({ dps: 160, playerHp: 1200, damageReduction: 0.1, enemyHp: 4000, enemyAtk: 50, enemyInterval: 2 });
  assert.equal(tough.tier, 'yellow');

  const wall = computeStageReadiness({ dps: 40, playerHp: 400, damageReduction: 0, enemyHp: 4000, enemyAtk: 80, enemyInterval: 2 });
  assert.equal(wall.tier, 'red');
  assert.ok(wall.shortfallPct > 0);

  const goal = computeNextGoal({
    currentCoins: 100,
    frontierBounty: 100,
    nextTargetName: 'Power LV 5',
    nextCost: 450,
    dpsDeltaPct: 8.2,
    readiness: ready,
  });
  assert.equal(goal.readyNow, false);
  assert.ok(goal.fightsNeeded >= 3);
  assert.equal(goal.impactLabel, '+8.2% DPS');

  const coachClose = computeDefeatCoaching({
    dps: 120,
    playerHp: 500,
    enemyHp: 300,
    enemyMaxHp: 4000,
    enemyAtk: 70,
    enemyInterval: 2,
    farmStageIdx: 8,
    farmStageName: 'Trash Panda',
    farmBounty: 90,
    cheapestUpgradeCost: 400,
    currentCoins: 100,
    hasStarterBundle: false,
  });
  assert.equal(coachClose.levers.length, 3);
  assert.match(coachClose.levers[0].label, /#9 Trash Panda/);
  assert.match(coachClose.levers[1].label, /Close-Revive/);
});

test('Option B gem sinks, 300-gem Iron Knuckle skin, star milestones, and codex math', () => {
  assert.equal(DAILY_CAPS.skinTrial, 1);
  const iron = CONFIG.skins.find((s) => s.id === 'iron');
  assert.ok(iron, 'iron mid skin present');
  assert.equal(iron.price.cur, 'gems');
  assert.equal(iron.price.amt, 300);

  assert.deepEqual(STAR_MILESTONES.map((m) => m.stars), [30, 60, 90, 120]);
  const due65 = claimableStarMilestones(65, [30]);
  assert.deepEqual(due65.map((m) => m.stars), [60]);

  const codex = codexCompletionStats(25, 50, [[0, 1], []]);
  assert.equal(codex.pct, 50);
  assert.equal(codex.worldsDone, 2);
});

test('Phase 4 prestige cloudSave comparison, rotating event week, and weekly board rollover', () => {
  const prePrestige = {
    prestigeCount: 0,
    dragonMastery: 2,
    defeated: Array.from({ length: 50 }, (_, i) => i),
    level: 50,
    attrs: { power: 50 },
    coins: 9999999,
    lastSeen: 2000,
  };
  const postPrestige = {
    prestigeCount: 1,
    dragonMastery: 1,
    defeated: [],
    level: 1,
    attrs: { power: 0 },
    coins: 0,
    lastSeen: 1000,
  };
  assert.equal(compareSaveObjs(postPrestige, prePrestige), 1, 'higher prestigeCount must beat higher clearedCount');

  const pMult = prestigeBonusMults(2);
  assert.equal(pMult.dmgMult, 1.7);
  assert.equal(pMult.coinMult, 1.5);

  const t1 = eventThemeForWeek('2026-12-07');
  const t2 = eventThemeForWeek('2026-12-14');
  assert.notEqual(t1.id, t2.id);

  const evW1 = ensureEventWeek({ weekKey: '2026-12-07', tokens: 12, shopClaims: { ev_gems: 1 }, emblems: [t1.emblemId] }, '2026-12-14');
  assert.equal(evW1.weekKey, '2026-12-14');
  assert.equal(evW1.tokens, 0);
  assert.deepEqual(evW1.emblems, [t1.emblemId]);

  const wb = ensureWeeklyBoards({ weekKey: '2026-12-07', endlessWave: 12, blitzDmg: 50000, blitzTier: 5, playerName: 'Tester', claimedWeeks: [], badges: [] }, '2026-12-14');
  assert.equal(wb.endlessWave, 0);
  assert.ok(wb.pendingReward && wb.pendingReward.gems === 10);
});


test('P1: monotonic calendar guard — clock toggled backward never resets', () => {
  assert.equal(isForwardKey('2026-12-14', '2026-12-07'), true);
  assert.equal(isForwardKey('2026-12-07', '2026-12-14'), false);
  assert.equal(isForwardKey('2026-12-14', '2026-12-14'), false);
  assert.equal(isForwardKey('2026-12-14', ''), true);
  // Event week: backward toggle keeps tokens/shop claims (no refarm)
  const ev = ensureEventWeek(
    { weekKey: '2026-12-14', tokens: 3, shopClaims: { ev_gems: 2 }, emblems: [] },
    '2026-12-07'
  );
  assert.equal(ev.weekKey, '2026-12-14');
  assert.equal(ev.tokens, 3);
  assert.equal(ev.shopClaims.ev_gems, 2);
  assert.equal(ev.rotated, false);
  // Weekly boards: backward toggle does not rotate or re-issue reward
  const wb = ensureWeeklyBoards(
    { weekKey: '2026-12-14', endlessWave: 9, blitzTier: 4, claimedWeeks: ['2026-12-07'], badges: [] },
    '2026-12-07'
  );
  assert.equal(wb.weekKey, '2026-12-14');
  assert.equal(wb.endlessWave, 9);
  assert.equal(wb.pendingReward, null);
  assert.equal(wb.rotated, false);
});

test('P1: stage-gem daily cap bounds elite/pair-boss + bonus farming', () => {
  const counters = {};
  assert.equal(stageGemsLeft(counters), 20);
  let total = 0;
  for (let i = 0; i < 100; i++) total += grantCappedStageGems(counters, 1); // stage-5 elite farm
  assert.equal(total, 20);
  assert.equal(grantCappedStageGems(counters, 3), 0);
  const c2 = { stageGems: 19 };
  assert.equal(grantCappedStageGems(c2, 3), 1); // partial grant at cap edge
  assert.equal(CONFIG.gems.stageGemDailyMax, DAILY_CAPS.stageGems);
});

test('P1: coin packs — bigger pack is strictly better frontier value per gem', () => {
  const perGem = CONFIG.coinPacks.map((pk) => pk.frontierMult / pk.gems);
  for (let i = 1; i < perGem.length; i++) assert.ok(perGem[i] > perGem[i - 1], `pack ${i} must beat pack ${i - 1}`);
});

test('P1: leaderboard emblem whitelist drops payloads and legacy values', () => {
  assert.equal(sanitizeEmblem('emblem_pinata_26'), 'emblem_pinata_26');
  assert.equal(sanitizeEmblem('<img src=x onerror=alert(1)>'), '');
  assert.equal(sanitizeEmblem('emblem_p'), '');
  assert.equal(sanitizeEmblem(''), '');
  assert.equal(emblemIcon('emblem_storm_26'), '⚡');
  assert.equal(emblemIcon('<script>alert(1)</script>'), '');
});

test('P1: cloud push refuses to overwrite a further-ahead cloud save', () => {
  const stalePrePrestige = { prestigeCount: 0, defeated: Array.from({ length: 50 }, (_, i) => i), level: 50, coins: 999999, lastSeen: 999999 };
  const cloudPostPrestige = { prestigeCount: 1, defeated: [], level: 1, coins: 0, lastSeen: 1000 };
  assert.equal(shouldPushSave(stalePrePrestige, cloudPostPrestige), false);
  assert.equal(shouldPushSave(cloudPostPrestige, stalePrePrestige), true);
  assert.equal(shouldPushSave(stalePrePrestige, null), true);
  assert.equal(shouldPushSave(null, cloudPostPrestige), false);
  // Spent-gems save (newer lastSeen, same progress) beats stale unspent copy
  const spent = { prestigeCount: 0, defeated: [0, 1, 2], level: 5, gems: 10, lastSeen: 5000 };
  const staleUnspent = { prestigeCount: 0, defeated: [0, 1, 2], level: 5, gems: 500, lastSeen: 4000 };
  assert.equal(shouldPushSave(staleUnspent, spent), false);
});
