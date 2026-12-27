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
  completedUnclaimedWeeklyMissions,
  weeklyCompletionState,
  ensureWatchAdsMission,
  WEEKLY_COMPLETION_GEMS,
  monotonicNowMs,
  extendBoostUntil,
  trialSurvivesLoad,
  OFFLINE_SNOOZE_MS,
  offlineSnoozeUntil,
  isOfflineSnoozed,
  claimOfflineTeaserOnce,
  refreshPendingOffline,
  recordRewardedAdWatch,
  minerTapAction,
  liveWeeklyCoins,
  weeklyTierFor,
  roundCleanCoins,
} from '../src/game/retention.js';
import fs from 'node:fs';
import { sanitizeEmblem, emblemIcon, HANDLE_ADJS, HANDLE_NOUNS, DEFAULT_HANDLE, formatSlapHandle, isCuratedHandle, parseSlapHandle, randomSlapHandle, sanitizeName } from '../src/game/leaderboard.js';
import { CONFIG, campaignAtkMult, effectiveHitsToKill, targetHitsToKill, hardCampaignTarget, ENEMIES, enemyTier, isBossTierEnemy, berserkAtFor, fightTimeLimitFor, SIG_FX, calcEnemyHp, calcEnemyDamage, calcEnemyInterval, calcEnemyBounty, interstitialEligibility, canShowTimedInterstitial, getLevelUpCost } from '../src/game/config.js';
import {
  computeStageReadiness,
  computeNextGoal,
} from '../src/game/readiness.js';
import {
  STAR_MILESTONES,
  claimableStarMilestones,
  codexCompletionStats,
  prestigeBonusMults,
  eligibleAnomalies,
  ensureWeeklyBoards,
  GEM_COIN_BOOST_COST,
  queueWeeklySubmission,
  removeWeeklySubmission,
} from '../src/game/events.js';
import { assessSim, runSim } from './sim-f2p.mjs';
import { buildNotificationPayloads, applyQuietHours } from '../src/services/notifications.js';
import { compareSaveObjs, shouldPushSave } from '../src/game/saveCompare.js';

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
    refillPrize: 3,
    refillPlinko: 3,
    vaultDouble: 3,
    challengeRetry: 3,
    needCoinsAds: 3,
    needGemsAds: 3,
    chestDoubled: 1,
    questDoubled: 1,
    skinTrial: 1,
    finisherTrial: 1,
  };
  // Stage/Dragon gem caps are single-sourced in CONFIG.gems.
  assert.equal(DAILY_CAPS.stageGems, undefined);
  assert.equal(DAILY_CAPS.dragonGemKills, undefined);
  assert.equal(CONFIG.gems.stageGemDailyMax, 20);
  assert.equal(CONFIG.gems.finalDragonDailyMax, 3);
  assert.equal(CONFIG.daily.needGemsReward, 5);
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
  // Exactly one guaranteed rewarded-ads mission every week.
  for (const wk of ['2026-12-07', '2026-12-14', '2026-12-21', '2027-01-04', '2027-06-07']) {
    const board = buildWeeklyMissions(wk, { tier: 1 });
    assert.equal(board.length, 7);
    assert.equal(board.filter((q) => q.id === 'watchAds').length, 1, `ads mission guaranteed ${wk}`);
    assert.equal(new Set(board.map((q) => q.id)).size, 7, 'missions distinct');
  }
  assert.equal(mLow.find((q) => q.id === 'watchAds').target, 12);
  assert.equal(mHigh.find((q) => q.id === 'watchAds').target, 32);
  assert.deepEqual(mLow.map((q) => q.id), mHigh.map((q) => q.id));
  assert.ok(mHigh[0].target >= mLow[0].target);
  assert.ok(mHigh[0].gems > mLow[0].gems);
});

test('weekly coin rewards scale live from frontier bounty, floor preserved', () => {
  // Gaurav case: board generated ~LV5 froze at 5K coins; at stage 20
  // frontier (stage 19 beaten, bounty 52000) the same mission must
  // display/pay bounty x coinsMult, not the frozen 5K.
  const frozen = { id: 'defeats', target: 60, coins: 5000, gems: 8 };
  assert.equal(liveWeeklyCoins(frozen, { bounty: 52000, coinMult: 1 }), 180000);
  // Floor: early game / no bounty never pays less than stored.
  assert.equal(liveWeeklyCoins(frozen, { bounty: 450, coinMult: 1 }), 5000);
  assert.equal(liveWeeklyCoins(frozen, {}), 5000);
  assert.equal(liveWeeklyCoins({ id: 'nope', coins: 1234 }, { bounty: 52000 }), 1234);
  // coinMult partially tracked (sqrt), clean rounding.
  assert.equal(roundCleanCoins(182000), 180000);
  assert.ok(liveWeeklyCoins(frozen, { bounty: 52000, coinMult: 4 }) > 180000);
  // New boards store the bounty-scaled floor at generation.
  const board = buildWeeklyMissions('2026-12-14', { tier: 1, bounty: 52000, coinMult: 1 });
  for (const q of board) assert.ok(q.coins >= 120000, `${q.id} floor ${q.coins}`);
  // Auto-grant at rotation pays the scaled amount, claimed excluded.
  const carry = completedUnclaimedWeeklyMissions({
    quests: [
      { id: 'defeats', target: 60, coins: 5000, gems: 8 },
      { id: 'slaps', target: 450, coins: 4000, gems: 8 },
    ],
    counters: { defeats: 90, slaps: 900 },
    claimed: [1],
  }, { bounty: 52000, coinMult: 1 });
  assert.equal(carry.count, 1);
  assert.equal(carry.coins, 180000);
  // Tier bands: stage-20 player gets tier-1 targets on a NEW board.
  assert.equal(weeklyTierFor(5), 0);
  assert.equal(weeklyTierFor(19), 1);
  assert.equal(weeklyTierFor(30), 2);
  assert.equal(weeklyTierFor(45), 3);
  const t1 = buildWeeklyMissions('2026-12-14', { tier: weeklyTierFor(19), bounty: 52000 });
  assert.equal(t1.find((q) => q.id === 'watchAds').target, 18);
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

  // Gem freeze validates 60 gems cost
  const gemFail = applyStreakFreeze({ lastClaim: '2026-12-06', cycleDay: 4 }, 'gems', '2026-12-10', mon1, STREAK_FREEZE_GEM_COST - 1);
  assert.equal(gemFail.ok, false);
  const gemOk = applyStreakFreeze({ lastClaim: '2026-12-06', cycleDay: 4 }, 'gems', '2026-12-10', mon1, STREAK_FREEZE_GEM_COST);
  assert.equal(gemOk.ok, true);
  assert.equal(gemOk.gemsSpent, 60);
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

test('readiness and next-goal math return accurate honest feedback', () => {
  const ready = computeStageReadiness({ dps: 500, playerHp: 2000, damageReduction: 0.2, enemyHp: 4000, enemyAtk: 50, enemyInterval: 2 });
  assert.equal(ready.tier, 'easy');
  assert.equal(ready.label, 'EASY');
  assert.equal(ready.shortfallPct, 0);

  const tough = computeStageReadiness({ dps: 160, playerHp: 1200, damageReduction: 0.1, enemyHp: 4000, enemyAtk: 50, enemyInterval: 2 });
  assert.equal(tough.tier, 'hard');
  assert.equal(tough.label, 'HARD');

  const wall = computeStageReadiness({ dps: 40, playerHp: 400, damageReduction: 0, enemyHp: 4000, enemyAtk: 80, enemyInterval: 2 });
  assert.equal(wall.tier, 'miracle');
  assert.equal(wall.label, 'MIRACLE');
  assert.ok(wall.shortfallPct > 0);

  // Difficulty label bands on ratio = dps / neededDps (needed = 100 here).
  const band = (dps) => computeStageReadiness({ dps, playerHp: 100000, enemyHp: 2200, enemyAtk: 1, enemyInterval: 2 }).label;
  assert.equal(band(150), 'EASY');
  assert.equal(band(100), 'EASY');
  assert.equal(band(99), 'HARD');
  assert.equal(band(72), 'HARD');
  assert.equal(band(71), 'INSANE');
  assert.equal(band(45), 'INSANE');
  assert.equal(band(44), 'IMPOSSIBLE');
  assert.equal(band(31), 'IMPOSSIBLE');
  assert.equal(band(25), 'IMPOSSIBLE');
  assert.equal(band(24), 'MIRACLE');
  assert.equal(band(1), 'MIRACLE');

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

});

test('Option B gem sinks, 600-gem Iron Knuckle skin, star milestones, and codex math', () => {
  assert.equal(DAILY_CAPS.skinTrial, 1);
  const iron = CONFIG.skins.find((s) => s.id === 'iron');
  assert.ok(iron, 'iron mid skin present');
  assert.equal(iron.price.cur, 'gems');
  assert.equal(iron.price.amt, 600);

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


  const wb = ensureWeeklyBoards({ weekKey: '2026-12-07', prizeFloor: 4, blitzDmg: 50000, blitzTier: 5, playerName: 'Tester', claimedWeeks: [], badges: [] }, '2026-12-14');
  assert.equal(wb.prizeFloor, 0);
  assert.ok(wb.pendingReward && wb.pendingReward.gems === 10);
});


test('P1: monotonic calendar guard — clock toggled backward never resets', () => {
  assert.equal(isForwardKey('2026-12-14', '2026-12-07'), true);
  assert.equal(isForwardKey('2026-12-07', '2026-12-14'), false);
  assert.equal(isForwardKey('2026-12-14', '2026-12-14'), false);
  assert.equal(isForwardKey('2026-12-14', ''), true);
  // Weekly boards: backward toggle does not rotate or re-issue reward
  const wb = ensureWeeklyBoards(
    { weekKey: '2026-12-14', prizeFloor: 9, blitzTier: 4, claimedWeeks: ['2026-12-07'], badges: [] },
    '2026-12-07'
  );
  assert.equal(wb.weekKey, '2026-12-14');
  assert.equal(wb.prizeFloor, 9);
  assert.equal(wb.pendingReward, null);
  assert.equal(wb.rotated, false);
});

test('P1: stage-gem daily cap bounds elite/pair-boss + bonus farming', () => {
  const cap = CONFIG.gems.stageGemDailyMax;
  const counters = {};
  assert.equal(stageGemsLeft(counters, cap), 20);
  let total = 0;
  for (let i = 0; i < 100; i++) total += grantCappedStageGems(counters, 1, cap); // stage-5 elite farm
  assert.equal(total, 20);
  assert.equal(grantCappedStageGems(counters, 3, cap), 0);
  const c2 = { stageGems: 19 };
  assert.equal(grantCappedStageGems(c2, 3, cap), 1); // partial grant at cap edge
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
  assert.equal(emblemIcon('emblem_storm_26'), '[[ico:bolt]]');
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


test('P2: finisher trial is capped at 1/day like the skin trial', () => {
  assert.equal(DAILY_CAPS.finisherTrial, 1);
  assert.equal(DAILY_CAPS.skinTrial, 1);
  const counters = {};
  assert.equal(dailyCounterLeft(counters, 'finisherTrial'), 1);
  assert.equal(consumeDailyCounter(counters, 'finisherTrial'), true);
  assert.equal(consumeDailyCounter(counters, 'finisherTrial'), false);
  assert.equal(dailyCounterLeft(counters, 'finisherTrial'), 0);
});

test('P2: started or expired trials never survive a reload; unused arm does', () => {
  const now = 1_000_000;
  assert.equal(trialSurvivesLoad({ id: 'clap', started: false, expiresAt: now + 1000 }, now), true);
  assert.equal(trialSurvivesLoad({ id: 'clap', started: true, expiresAt: now + 1000 }, now), false);
  assert.equal(trialSurvivesLoad({ id: 'clap', started: false, expiresAt: now - 1 }, now), false);
  assert.equal(trialSurvivesLoad(null, now), false);
});

test('P2: weekly leaderboard rewards queue across rotations instead of overwriting', () => {
  let wb = ensureWeeklyBoards(
    { weekKey: '2026-12-07', prizeFloor: 9, blitzTier: 0, claimedWeeks: [], badges: [], pendingRewards: [], pendingReward: null },
    '2026-12-14'
  );
  assert.equal(wb.pendingRewards.length, 1);
  assert.equal(wb.pendingReward.weekKey, '2026-12-07');
  // Qualify again next week without claiming: both rewards survive.
  wb = ensureWeeklyBoards({ ...wb, prizeFloor: 7 }, '2026-12-21');
  assert.deepEqual(wb.pendingRewards.map((r) => r.weekKey), ['2026-12-07', '2026-12-14']);
  assert.equal(wb.pendingRewards.reduce((sum, r) => sum + r.gems, 0), 20);
  // A non-qualifying rotation keeps the queue intact.
  wb = ensureWeeklyBoards({ ...wb, blitzTier: 0, prizeFloor: 1 }, '2026-12-28');
  assert.equal(wb.pendingRewards.length, 2);
});

test('P2: Prize Fight floor 3+ qualifies for weekly rewards & queues on prize board', () => {
  const wb = ensureWeeklyBoards(
    { weekKey: '2026-12-07', prizeFloor: 3, blitzTier: 0, claimedWeeks: [], badges: [], pendingRewards: [], pendingReward: null },
    '2026-12-14'
  );
  assert.equal(wb.pendingRewards.length, 1);
  assert.equal(wb.pendingReward.gems, 10);
  queueWeeklySubmission(wb, { board: 'prize', weekKey: '2026-12-14', score: 4, tier: 0, name: 'A' });
  queueWeeklySubmission(wb, { board: 'prize', weekKey: '2026-12-14', score: 2, tier: 0, name: 'A' });
  assert.equal(wb.pendingSubmissions.find((x) => x.board === 'prize').score, 4);
  removeWeeklySubmission(wb, { board: 'prize', weekKey: '2026-12-14' });
  assert.equal(wb.pendingSubmissions.length, 0);
});

test('P2: completed unclaimed weekly missions are carried for auto-grant', () => {
  const carry = completedUnclaimedWeeklyMissions({
    quests: [
      { id: 'a', target: 10, coins: 5000, gems: 2 },
      { id: 'b', target: 5, coins: 3000, gems: 1 },
      { id: 'c', target: 99, coins: 9000, gems: 9 },
    ],
    counters: { a: 10, b: 8, c: 3 },
    claimed: [1],
  });
  assert.equal(carry.count, 1);
  assert.equal(carry.coins, 5000);
  assert.equal(carry.gems, 2);
});

test('P2: offline leaderboard submissions queue, dedupe to best, and clear on flush', () => {
  const wb = { pendingSubmissions: [] };
  queueWeeklySubmission(wb, { board: 'prize', weekKey: '2026-12-07', score: 8, tier: 0, name: 'A' });
  queueWeeklySubmission(wb, { board: 'prize', weekKey: '2026-12-07', score: 5, tier: 0, name: 'A' });
  queueWeeklySubmission(wb, { board: 'blitz', weekKey: '2026-12-07', score: 12345, tier: 4, name: 'A' });
  assert.equal(wb.pendingSubmissions.length, 2);
  assert.equal(wb.pendingSubmissions.find((x) => x.board === 'prize').score, 8);
  removeWeeklySubmission(wb, { board: 'prize', weekKey: '2026-12-07' });
  assert.equal(wb.pendingSubmissions.length, 1);
  assert.equal(wb.pendingSubmissions[0].board, 'blitz');
});

test('P2: sim assessment fails on any unbeaten/missing stage, distinctly', () => {
  const win = (stage) => ({ stage, name: 'X', win: true, farms: 0 });
  const allWin = { rows: Array.from({ length: 60 }, (_, i) => win(i + 1)), worldRows: Array.from({ length: 12 }, (_, i) => win('W' + i)) };
  assert.equal(assessSim(allWin).ok, true);
  assert.equal(assessSim(allWin).exitCode, 0);
  const worldWall = { rows: allWin.rows, worldRows: [...allWin.worldRows.slice(0, 3), { stage: 'W1-4', name: 'Mahishasura', win: false, farms: 120 }] };
  const v = assessSim(worldWall);
  assert.equal(v.ok, false);
  assert.equal(v.exitCode, 1);
  assert.equal(v.classification, 'WORLD WALL / SIM GAP');
  const campaignWall = assessSim({ rows: [{ stage: 2, name: 'Y', win: false, farms: 0 }], worldRows: [] });
  assert.equal(campaignWall.classification, 'CAMPAIGN WALL');
  assert.equal(campaignWall.exitCode, 1);
  // Zero farm budget cannot clear the campaign: the sim must report failure.
  const starved = runSim({ campaignFarmCap: 0, worldFarmCap: 0 });
  assert.equal(assessSim(starved).ok, false);
});

test('P3: monotonic clock guard — clock back cannot extend a boost', () => {
  const anchor = 10_000_000;
  // Device clock set back an hour, 60s of real session time elapsed.
  assert.equal(monotonicNowMs(anchor - 3600_000, anchor, 60_000, anchor), anchor + 60_000);
  // Forward-then-back: high-water mark wins.
  assert.equal(monotonicNowMs(anchor, anchor + 86400_000, 0, anchor), anchor + 86400_000);
  assert.equal(extendBoostUntil(anchor + 1000, anchor, 3600_000), anchor + 1000 + 3600_000);
  assert.equal(extendBoostUntil(0, anchor, 3600_000), anchor + 3600_000);
});

test('P3: stage 30/40 ATK no longer spikes vs neighbours', () => {
  const dmg = CONFIG.enemyProgression.damage.dmgTable;
  // Boss premium retained, but no ~3x / ~2x cliff that collapses next stage.
  assert.ok(dmg[29] / dmg[28] < 1.75, `stage30/29 = ${dmg[29] / dmg[28]}`);
  assert.ok(dmg[29] / dmg[30] < 1.25, `stage30/31 = ${dmg[29] / dmg[30]}`);
  assert.ok(dmg[39] / dmg[38] < 1.75, `stage40/39 = ${dmg[39] / dmg[38]}`);
  assert.ok(dmg[39] / dmg[40] < 1.25, `stage40/41 = ${dmg[39] / dmg[40]}`);
});

test('campaign ATK: hits-to-kill normalization, floored at old x1.30, campaign-only', () => {
  for (let i = 0; i <= 59; i++) {
    const e = ENEMIES[i];
    const mult = campaignAtkMult(i, e);
    // Never easier than the previous flat +30% uplift -- except stage 45,
    // capped at x1.287 by the 4.0 effective-hit floor (audit S23-B #12).
    // Curve B steepened base ATK, so from stage 51 the 4-hit cap binds
    // and the multiplier legitimately falls below the old x1.30 floor
    // (final ATK still monotonic and hits stay >= 4.0).
    assert.ok(mult >= (i >= 50 ? 0.85 : (i === 44 || i === 59) ? 1.28 : 1.30), `stage ${i + 1} mult ${mult}`);
    const hits = effectiveHitsToKill(i, e.atkDmg * mult);
    // At or below the tier target (late stages sit under it via the floor);
    // early stages stay gentle (<=11), frontier boss/elite/normal <=6/7/8
    // once past the stage-20 ramp, mini-bosses count as boss tier.
    assert.ok(hits <= targetHitsToKill(i + 1, e) + 0.6, `stage ${i + 1} ${e.name} hits ${hits}`);
    if (i + 1 >= 21) assert.ok(hits <= 7.1, `stage ${i + 1} ${e.name} hits ${hits}`);
    // Early hardened 2026-12-14: stages 1-2 gentle, 3-10 target 8/7.5/7
    // (effective hits may sit ~0.5 under target via the ATK envelope).
    if (i + 1 <= 2) assert.ok(hits >= 9.5, `stage ${i + 1} ${e.name} too deadly early: ${hits}`);
    else if (i + 1 <= 10) assert.ok(hits >= 6.4, `stage ${i + 1} ${e.name} too deadly early: ${hits}`);
  }
  // The LV30 complaint stage: Giant Spider (32) now ~8 effective hits, was ~10.7.
  const spider = ENEMIES[31];
  assert.ok(effectiveHitsToKill(31, spider.atkDmg * campaignAtkMult(31, spider)) <= 7.1);
  assert.ok(campaignAtkMult(31, spider) > 1.30);
  // World/mode indices and out-of-range get no uplift.
  assert.equal(campaignAtkMult(60), 1);
  assert.equal(campaignAtkMult(200), 1);
  assert.equal(campaignAtkMult(-1), 1);
});

test('P3: offline-cap push only for Miner owners without a full stash', () => {
  const base = { enabled: true, chestUnlocked: false, questsUnlocked: false, blitzChargeAt: 0, prizeReadyAt: 0, plinkoReadyAt: 0, defeatedCount: 0, offlineCapSec: 28800 };
  const now = new Date(2026, 11, 18, 12, 0, 0).getTime();
  const noMiner = buildNotificationPayloads({ ...base, offlineUnlocked: false }, now);
  assert.equal(noMiner.some((n) => /offline/i.test(n.title + n.body)), false);
  const miner = buildNotificationPayloads({ ...base, offlineUnlocked: true, offlineCapFull: false }, now);
  assert.equal(miner.some((n) => /offline/i.test(n.title + n.body)), true);
  assert.equal(miner.find((n) => n.id === 106)?.extra?.target, 'offline');
  const full = buildNotificationPayloads({ ...base, offlineUnlocked: true, offlineCapFull: true }, now);
  assert.equal(full.some((n) => /offline/i.test(n.title + n.body)), false);
});

test('notifications: quiet-hours clamping, category toggles, event & comeback payloads', () => {
  // Quiet hours: 22:00-08:00 clamps to 08:30 (never buzz at 00:05 AM).
  const midnight = new Date(2026, 11, 18, 0, 5, 0);
  const clampedEarly = applyQuietHours(midnight);
  assert.equal(clampedEarly.getFullYear(), 2026);
  assert.equal(clampedEarly.getMonth(), 11);
  assert.equal(clampedEarly.getDate(), 18);
  assert.equal(clampedEarly.getHours(), 8);
  assert.equal(clampedEarly.getMinutes(), 30);

  const lateNight = new Date(2026, 11, 18, 22, 15, 0);
  const clampedLate = applyQuietHours(lateNight);
  assert.equal(clampedLate.getDate(), 19);
  assert.equal(clampedLate.getHours(), 8);
  assert.equal(clampedLate.getMinutes(), 30);

  const daytime = new Date(2026, 11, 18, 14, 15, 0);
  assert.equal(applyQuietHours(daytime).getTime(), daytime.getTime());

  const now = new Date(2026, 11, 18, 10, 0, 0).getTime();
  const fullState = {
    enabled: true,
    chestUnlocked: true,
    chestClaimedToday: false,
    questsUnlocked: true,
    blitzChargeAt: now + 3 * 3600 * 1000,
    prizeReadyAt: now + 2 * 3600 * 1000,
    plinkoReadyAt: now + 4 * 3600 * 1000,
    offlineUnlocked: true,
    offlineCapFull: false,
    offlineCapSec: 28800,
    eventEndsAt: now + 14 * 3600 * 1000,
    dailyChallengeUnlocked: true,
    defeatedCount: 15,
  };

  const all = buildNotificationPayloads(fullState, now);
  const ids = all.map((n) => n.id);
  for (const id of [101, 102, 103, 104, 105, 106, 107, 108]) {
    assert.ok(ids.includes(id), `expected notification id ${id}`);
  }
  for (const n of all) {
    const h = n.schedule.at.getHours();
    assert.ok(h >= 8 && h < 22, `notification ${n.id} scheduled during quiet hours (${h}:00)`);
  }
  const questNotif = all.find((n) => n.id === 102);
  assert.equal(questNotif.schedule.at.getHours(), 9);
  assert.equal(questNotif.schedule.at.getMinutes(), 30);
  assert.equal(all.find((n) => n.id === 107)?.extra?.target, 'event');
  assert.equal(all.find((n) => n.id === 108)?.extra?.target, 'home');

  // Category toggles isolate rewards (101,102,106), modes (103,104,105), events (107,108).
  const noRewards = buildNotificationPayloads({ ...fullState, categories: { rewards: false, modes: true, events: true } }, now);
  assert.equal(noRewards.some((n) => [101, 102, 106].includes(n.id)), false);
  assert.equal(noRewards.some((n) => [103, 104, 105, 107, 108].includes(n.id)), true);

  const noModes = buildNotificationPayloads({ ...fullState, categories: { rewards: true, modes: false, events: true } }, now);
  assert.equal(noModes.some((n) => [103, 104, 105].includes(n.id)), false);
  assert.equal(noModes.some((n) => [101, 102, 106, 107, 108].includes(n.id)), true);

  const noEvents = buildNotificationPayloads({ ...fullState, categories: { rewards: true, modes: true, events: false } }, now);
  assert.equal(noEvents.some((n) => [107, 108].includes(n.id)), false);
  assert.equal(noEvents.some((n) => [101, 102, 103, 104, 105, 106].includes(n.id)), true);
});

test('Hard mode / Street Brawl excludes storm anomaly until Precision Instinct is unlocked', () => {
  const thunderPool = ['storm', 'storm', 'pinata', 'berserk'];
  const noPrec = eligibleAnomalies(thunderPool, { needsStun: false, hasPrecision: false });
  assert.deepEqual(noPrec, ['pinata', 'berserk']);
  assert.equal(noPrec.includes('storm'), false);

  const noPrecNeedsStun = eligibleAnomalies(thunderPool, { needsStun: true, hasPrecision: false });
  assert.deepEqual(noPrecNeedsStun, ['pinata']);

  // Fallback to pinata if every entry in a custom pool is filtered out.
  assert.deepEqual(eligibleAnomalies(['storm', 'berserk'], { needsStun: true, hasPrecision: false }), ['pinata']);

  // Owned Precision Instinct keeps storm in the anomaly pool.
  const withPrec = eligibleAnomalies(thunderPool, { needsStun: false, hasPrecision: true });
  assert.equal(withPrec.includes('storm'), true);
});

test('offline teaser: LATER snooze hides the modal until it expires', () => {
  const now = 1_700_000_000_000;
  const pending = { coins: 65, lockedTeaser: true, teaserClaimed: false, snoozedUntil: 0 };
  assert.equal(isOfflineSnoozed(pending, now), false);
  pending.snoozedUntil = offlineSnoozeUntil(now);
  assert.equal(pending.snoozedUntil, now + OFFLINE_SNOOZE_MS);
  assert.equal(isOfflineSnoozed(pending, now + 60_000), true, 'still snoozed on re-open');
  assert.equal(isOfflineSnoozed(pending, now + OFFLINE_SNOOZE_MS + 1), false, 'shows again after snooze');
  assert.equal(isOfflineSnoozed(null, now), false);
  assert.equal(isOfflineSnoozed({}, now), false);
});

test('offline teaser claim is idempotent (duplicate ad callbacks grant once)', () => {
  const pending = { coins: 65, lockedTeaser: true, teaserClaimed: false };
  assert.equal(claimOfflineTeaserOnce(pending), 32);
  assert.equal(pending.teaserClaimed, true);
  assert.equal(claimOfflineTeaserOnce(pending), 0, 'second claim grants nothing');
  assert.equal(claimOfflineTeaserOnce(null), 0);
  assert.equal(claimOfflineTeaserOnce({ coins: 0 }), 0);
  assert.equal(claimOfflineTeaserOnce({ coins: 100, claimedAt: 123 }), 0);
});

test('offline pending refresh: stale low-level amount re-prices at current progression', () => {
  // The reported bug: 65 coins / 1h15m frozen from low level, still shown
  // at LV30 after clearing Shogun (stage 30 boss bounty 650K).
  const stale = { coins: 65, away: 4500, boostedSecs: 0, baseCoins: 65, capCoins: 130, lockedTeaser: true, teaserClaimed: false, snoozedUntil: 123 };
  const rate = 0.00018 * 650000; // 117 coins/sec at coinMult 1
  const r = refreshPendingOffline(stale, { baseRatePerSec: rate, capSeconds: 28800 });
  assert.equal(r.coins, Math.floor(rate * 4500), 're-priced to current basis');
  assert.equal(r.away, 4500);
  assert.equal(r.snoozedUntil, 123, 'snooze preserved');
  assert.equal(r.lockedTeaser, true);
  // Idempotent: refreshing again at the same basis changes nothing.
  assert.equal(refreshPendingOffline(r, { baseRatePerSec: rate, capSeconds: 28800 }).coins, r.coins);
  // Never shrinks below the stored amount (e.g. basis dropped post-prestige).
  assert.equal(refreshPendingOffline(r, { baseRatePerSec: 0.001, capSeconds: 28800 }).coins, r.coins);
});

test('offline pending refresh: new away time accumulates, capped at 8h', () => {
  const pending = { coins: 65, away: 4500, boostedSecs: 0, lockedTeaser: true };
  const rate = 0.00018 * 650000;
  const r = refreshPendingOffline(pending, { baseRatePerSec: rate, extraAwaySecs: 3600, capSeconds: 28800 });
  assert.equal(r.away, 8100, 'stored + new away');
  assert.equal(r.coins, Math.floor(rate * 8100));
  const capped = refreshPendingOffline(pending, { baseRatePerSec: rate, extraAwaySecs: 999999, capSeconds: 28800 });
  assert.equal(capped.away, 28800, 'total away capped at 8h');
  assert.equal(capped.coins, Math.floor(rate * 28800));
  // 8h at this basis is ~5.18x the strongest bounty: meaningful, not trivial.
  assert.ok(capped.coins > 650000 * 5 && capped.coins < 650000 * 5.5);
  // Boosted seconds still double-count after refresh; claim stays once-only.
  const boosted = refreshPendingOffline({ coins: 10, away: 1000, boostedSecs: 1000, lockedTeaser: true }, { baseRatePerSec: 10, capSeconds: 28800 });
  assert.equal(boosted.coins, 20000);
  assert.equal(claimOfflineTeaserOnce({ ...boosted }), 10000);
  assert.equal(refreshPendingOffline(null, { baseRatePerSec: 1 }), null);
});

test('weekly completion bonus: claimable once all missions claimed, auto-grants at rotation', () => {
  const board = buildWeeklyMissions('2026-12-07', { tier: 0 });
  const counters = {};
  board.forEach((q) => { counters[q.id] = q.target; });
  const partial = weeklyCompletionState({ quests: board, claimed: [0, 1, 2] });
  assert.equal(partial.complete, false);
  assert.equal(partial.claimable, false);
  assert.equal(partial.gems, WEEKLY_COMPLETION_GEMS);
  const done = weeklyCompletionState({ quests: board, claimed: board.map((_, i) => i) });
  assert.equal(done.complete, true);
  assert.equal(done.claimable, true);
  assert.equal(weeklyCompletionState({ quests: board, claimed: board.map((_, i) => i), completionClaimed: true }).claimable, false);
  // Rotation: all completed but none claimed -> missions + completion bonus carry.
  const carry = completedUnclaimedWeeklyMissions({ quests: board, counters, claimed: [] });
  assert.equal(carry.count, 7);
  assert.equal(carry.completionGems, WEEKLY_COMPLETION_GEMS);
  assert.equal(carry.gems, board.reduce((a, q) => a + q.gems, 0) + WEEKLY_COMPLETION_GEMS);
  // Already-claimed bonus never re-grants; incomplete board gets no bonus.
  assert.equal(completedUnclaimedWeeklyMissions({ quests: board, counters, claimed: board.map((_, i) => i), completionClaimed: true }).completionGems, 0);
  assert.equal(completedUnclaimedWeeklyMissions({ quests: board, counters: {}, claimed: [] }).completionGems, 0);
});

test('weekly board migration swaps in watchAds at 7; legacy 8-board completes at 7', () => {
  const adsQ = { id: 'watchAds', target: 10, coins: 1000, gems: 12 };
  const legacy = {
    quests: ['defeats', 'bossKills', 'crits', 'slaps', 'frenzies', 'starClears', 'specials']
      .map((id) => ({ id, target: 10, coins: 100, gems: 8 })),
    counters: { defeats: 10, specials: 3 },
    claimed: [0],
  };
  ensureWatchAdsMission(legacy, adsQ);
  assert.equal(legacy.quests.length, 7);
  assert.equal(legacy.quests.filter((q) => q.id === 'watchAds').length, 1);
  // Claimed/completed progress on untouched missions survives; the
  // swapped slot (last incomplete+unclaimed) does not inherit a claim.
  assert.deepEqual(legacy.claimed, [0]);
  assert.equal(legacy.quests[0].id, 'defeats');
  assert.equal(legacy.counters.defeats, 10);
  // Idempotent: a board already containing watchAds is unchanged.
  const before = legacy.quests.map((q) => q.id);
  ensureWatchAdsMission(legacy, adsQ);
  assert.deepEqual(legacy.quests.map((q) => q.id), before);
  // Already-migrated 8-board: completion at 7 claimed, not 8.
  const board8 = [...legacy.quests, { id: 'extra', target: 1, coins: 1, gems: 1 }];
  const st = weeklyCompletionState({ quests: board8, claimed: [0, 1, 2, 3, 4, 5, 6] });
  assert.equal(st.total, 8);
  assert.equal(st.required, 7);
  assert.equal(st.complete, true);
  assert.equal(st.claimable, true);
  assert.equal(weeklyCompletionState({ quests: board8, claimed: [0, 1, 2, 3, 4, 5] }).complete, false);
  // Rotation auto-grant: 7 of 8 completed earns the completion bonus.
  const counters8 = {};
  board8.forEach((q, i) => { counters8[q.id] = i < 7 ? q.target : 0; });
  assert.equal(
    completedUnclaimedWeeklyMissions({ quests: board8, counters: counters8, claimed: [] }).completionGems,
    WEEKLY_COMPLETION_GEMS,
  );
});

test('hard coin mults split: campaign floor vs world payout, both 4.25', () => {
  assert.equal(CONFIG.hard.bountyFloorMult, 4.25);
  assert.equal(CONFIG.hard.worldCoinMult, 4.25);
  assert.equal(CONFIG.hard.coinMult, undefined);
  assert.equal(CONFIG.enemyProgression.bounty.normalKillBonusMult, undefined);
  assert.equal(CONFIG.enemyProgression.bounty.hardKillBonusMult, undefined);
  assert.equal(CONFIG.ads.enabled, true);
});

test('gem prices raised: early sinks cost days of income, ladder stays ordered', () => {
  assert.equal(CONFIG.offline.price, 450);
  assert.equal(GEM_COIN_BOOST_COST, 200);
  assert.equal(STREAK_FREEZE_GEM_COST, 60);
  assert.deepEqual(CONFIG.coinPacks.map((pk) => pk.gems), [300, 1400, 5000]);
  const skinPrices = CONFIG.skins.filter((sk) => sk.price).map((sk) => sk.price.amt);
  assert.deepEqual(skinPrices, [600, 1500, 4000, 8000, 13000, 32000]);
  for (let i = 1; i < skinPrices.length; i++) assert.ok(skinPrices[i] > skinPrices[i - 1]);
});

test('hard campaign target: tougher than next elite, equal to next boss', () => {
  const T = (i) => hardCampaignTarget(i, ENEMIES[i], ENEMIES[Math.min(i + 1, 59)]);
  // Stage 9 (idx8) -> next is boss stage 10: equivalent to that boss.
  assert.equal(T(8).kind, 'next-boss');
  assert.equal(T(8).hp, ENEMIES[9].hp);
  assert.equal(T(8).atk, ENEMIES[9].atkDmg);
  // Stage 4 (idx3) -> next is mini-boss stage 5: equivalent.
  assert.equal(T(3).kind, 'next-boss');
  assert.equal(T(3).hp, ENEMIES[4].hp);
  // Stage 8 (idx7) -> next is elite stage 9: tougher than that elite.
  assert.equal(T(7).kind, 'next-elite');
  assert.ok(T(7).hp > ENEMIES[8].hp && T(7).atk > ENEMIES[8].atkDmg);
  // Stage 1 (idx0) -> next is regular: elite-equivalent of stage 2, tougher.
  assert.equal(T(0).kind, 'next-regular-elite-equivalent');
  assert.ok(T(0).hp >= ENEMIES[1].hp * 1.6);
  // Stage 60: Dragon Lord scaled up.
  assert.equal(T(59).kind, 'final-boss');
  assert.equal(T(59).hp, Math.round(ENEMIES[59].hp * 1.25));
  // Every Hard stage is tougher than its normal self and pays at least the
  // old Hard floor (coinMult x own bounty).
  for (let i = 0; i < 50; i++) {
    const t = T(i);
    assert.ok(t.hp > ENEMIES[i].hp, `stage ${i + 1} hp`);
    assert.ok(t.atk > ENEMIES[i].atkDmg, `stage ${i + 1} atk`);
    assert.ok(t.bounty >= Math.round(CONFIG.hard.bountyFloorMult * ENEMIES[i].bounty), `stage ${i + 1} bounty`);
  }
});

test('S23-B: enemy tier helper classifies overlapping flags once', () => {
  assert.equal(enemyTier(ENEMIES[0]), 'normal');
  assert.equal(enemyTier(ENEMIES[8]), 'elite');
  assert.equal(enemyTier(ENEMIES[4]), 'miniboss'); // elite+miniBoss flags
  assert.equal(enemyTier(ENEMIES[9]), 'boss');
  assert.equal(enemyTier({ worldBoss: true, boss: true, elite: true }), 'worldboss');
  assert.equal(enemyTier({ miniBoss: true, boss: true, elite: true }), 'miniboss'); // world mini
  assert.ok(isBossTierEnemy(ENEMIES[4]) && isBossTierEnemy(ENEMIES[9]) && !isBossTierEnemy(ENEMIES[8]));
  // Timer + target hits follow the tier table.
  assert.equal(fightTimeLimitFor(ENEMIES[0], null), 30);
  assert.equal(fightTimeLimitFor(ENEMIES[8], null), 40);
  assert.equal(fightTimeLimitFor(ENEMIES[4], null), 50);
  assert.equal(targetHitsToKill(30, ENEMIES[29]), 5.5);
  assert.equal(targetHitsToKill(30, ENEMIES[24]), 5.5); // mini = boss hits
});

test('S23-B: berserk triggers 5s before the fight timer (25/35/45)', () => {
  assert.equal(berserkAtFor(ENEMIES[0], null), 25);
  assert.equal(berserkAtFor(ENEMIES[8], null), 35);
  assert.equal(berserkAtFor(ENEMIES[4], null), 45);
  assert.equal(berserkAtFor(ENEMIES[9], 'bossrush'), 45);
  assert.equal(berserkAtFor(ENEMIES[0], 'endless'), 25);
  assert.equal(berserkAtFor(ENEMIES[0], 'training'), 45); // timer-exempt keeps 45
});

test('S23-B: no campaign stage kills in under 4 effective hits; late stages stay hard', () => {
  for (let i = 0; i < 50; i++) {
    const hits = effectiveHitsToKill(i, ENEMIES[i].atkDmg * campaignAtkMult(i, ENEMIES[i]));
    assert.ok(hits >= 4 - 1e-9, `stage ${i + 1} hits ${hits}`);
    if (i >= 33) assert.ok(hits <= 7.1, `stage ${i + 1} eased too far: ${hits}`);
  }
  // Stage 45 was 3.96 hits at the x1.30 floor, capped to exactly 4.0;
  // dip-removal trim (2026-12-13) eased it to ~4.08 hits at the floor.
  const hits45 = effectiveHitsToKill(44, ENEMIES[44].atkDmg * campaignAtkMult(44, ENEMIES[44]));
  assert.ok(hits45 >= 4 && hits45 < 4.2, `stage45 hits ${hits45}`);
});

test('S23-B: hard payout premium uses max(hpF, atkF); final boss premium is real', () => {
  const T = (i) => hardCampaignTarget(i, ENEMIES[i], ENEMIES[Math.min(i + 1, 59)]);
  // Stages 1-49 payouts unchanged from the pre-fix table (spot checks).
  assert.equal(T(0).bounty, 460);
  assert.equal(T(7).bounty, 5950);
  assert.equal(T(58).bounty, 460373711); // Ancient Dragon bounty updated with Ch 10-12 curve
  // Stage 60: 4.25 x max(1.25, 1.15) x own bounty.
  assert.equal(T(59).bounty, Math.round(4.25 * 1.25 * ENEMIES[59].bounty));
  assert.equal(T(59).bounty, 748107281); // 4.25 x 1.25 x 140.82M Dragon bounty
  for (let i = 0; i < 60; i++) assert.ok(T(i).bounty >= Math.round(CONFIG.hard.bountyFloorMult * ENEMIES[i].bounty));
});

test('S23-B: hard interval single formula (reference x0.95 vs easing, faster wins)', () => {
  for (let i = 0; i < 60; i++) {
    const self = ENEMIES[i], ref = ENEMIES[Math.min(i + 1, 59)];
    const et = i > 20 ? Math.min(1, (i - 20) / 20) : 0;
    const ease = CONFIG.hard.intervalMult + (CONFIG.hard.intervalMultLate - CONFIG.hard.intervalMult) * et;
    const expected = Math.round(Math.min(Math.min(self.atkInterval, ref.atkInterval) * 0.95, self.atkInterval * ease) * 100) / 100;
    assert.equal(hardCampaignTarget(i, self, ref).interval, expected, `stage ${i + 1}`);
  }
});

test('S23-B: dead config gone; tables + idx>=60 extrapolation only', () => {
  assert.deepEqual(Object.keys(CONFIG.enemyProgression.hp), ['hpTable']);
  assert.deepEqual(Object.keys(CONFIG.enemyProgression.damage), ['dmgTable']);
  assert.deepEqual(Object.keys(CONFIG.enemyProgression.interval), ['table']);
  for (const k of ['hpMult', 'bossHpMult', 'atkMult', 'hpMultLate', 'bossHpMultLate', 'atkMultLate']) {
    assert.equal(CONFIG.hard[k], undefined, k);
  }
  assert.equal(CONFIG.bossSpecials['59'].mult, undefined); // Hellfire dead mult
  assert.equal(CONFIG.bossSpecials['59'].pctPerSec, 0.018);
  // Fallback past the table grows sensibly and monotonically.
  assert.ok(calcEnemyHp(60) > CONFIG.enemyProgression.hp.hpTable[59]);
  assert.ok(calcEnemyHp(65) > calcEnemyHp(60));
  assert.ok(calcEnemyDamage(60) > CONFIG.enemyProgression.damage.dmgTable[59]);
  assert.ok(calcEnemyBounty(0, 60).bounty > CONFIG.enemyProgression.bounty.bountyTable[59]);
  assert.ok(calcEnemyInterval(70) >= 1.2 && calcEnemyInterval(70) < calcEnemyInterval(60));
  // Signature constants exist for every group move.
  assert.deepEqual(Object.keys(SIG_FX).sort(), ['abyss', 'dragonfire', 'emp', 'glass', 'mite', 'mud', 'overdrive', 'recoil', 'sands', 'siphon', 'thorns', 'wither']);
});


test('rewarded ad watch counts once on daily AND weekly, even pre-quest-unlock boards', () => {
  // Boards as they exist before the Monkey (#10) quest unlock: counters
  // present, no quest claimed. The defeat 2x-damage ad taken on that
  // fight must land on both counters.
  const daily = { counters: { watchAds: 0 } };
  const weekly = { counters: defaultWeeklyCounters() };
  assert.deepEqual(recordRewardedAdWatch(daily, weekly), { daily: 1, weekly: 1 });
  assert.equal(daily.counters.watchAds, 1);
  assert.equal(weekly.counters.watchAds, 1);
  // A second completed ad (another placement) adds exactly one more.
  assert.deepEqual(recordRewardedAdWatch(daily, weekly), { daily: 2, weekly: 2 });
  // Missing/garbled counters are repaired, not crashed on.
  const bare = {};
  assert.deepEqual(recordRewardedAdWatch(bare, null), { daily: 1, weekly: 0 });
  assert.equal(bare.counters.watchAds, 1);
});

test('miner tap never starts an undisclosed ad: offer / capped / confirm / owned', () => {
  const price = CONFIG.offline.price; // 450
  assert.equal(minerTapAction({ owned: true, gems: 0, price, needGemsLeft: 3 }), 'owned');
  assert.equal(minerTapAction({ owned: false, gems: price, price, needGemsLeft: 0 }), 'confirm_buy');
  assert.equal(minerTapAction({ owned: false, gems: price + 50, price, needGemsLeft: 3 }), 'confirm_buy');
  // Short on gems with ad allowance left: disclosed choice first.
  assert.equal(minerTapAction({ owned: false, gems: 10, price, needGemsLeft: 2 }), 'offer_ad');
  // Short and daily need-gems cap exhausted: no ad may start.
  assert.equal(minerTapAction({ owned: false, gems: 10, price, needGemsLeft: 0 }), 'capped');
});


test('interstitial gate: 3 wins / 5 losses, global 2m ad cooldown, 5m Vault gap, mode guarantee', () => {
  const now = 10_000_000;
  const base = { adsRemoved: false, playTimeSec: 3600, adWins: 0, adLosses: 0, adLastShown: 0, adRewardedGraceUntil: 0 };

  // Global cooldown (2026-12-27): any ad in the last 2 minutes blocks
  // the campaign-exit interstitial, counters preserved for later.
  const cooled = interstitialEligibility({ ...base, adWins: 3, adLastShown: now - 30_000 }, now);
  assert.equal(cooled.ok, false);
  assert.equal(cooled.reason, 'global-cooldown');
  assert.equal(cooled.waitMs, 90_000);
  assert.equal(interstitialEligibility({ ...base, adLosses: 5, adLastShown: now - 119_999 }, now).reason, 'global-cooldown');
  // After 2 minutes the cadence fires (still exempt from the 5m gap).
  const threeWins = interstitialEligibility({ ...base, adWins: 3, adLastShown: now - 120_000 }, now);
  assert.equal(threeWins.ok, true);
  assert.equal(threeWins.reason, 'campaign-cadence');
  const fiveLosses = interstitialEligibility({ ...base, adLosses: 5, adLastShown: now - 121_000 }, now);
  assert.equal(fiveLosses.ok, true);
  assert.equal(fiveLosses.reason, 'campaign-cadence');

  // 2 wins + 4 losses -> still blocked ('fights').
  const blocked = interstitialEligibility({ ...base, adWins: 2, adLosses: 4 }, now);
  assert.equal(blocked.ok, false);
  assert.equal(blocked.reason, 'fights');

  // A rewarded ad in the last 2 minutes also cools down campaign exit.
  assert.equal(interstitialEligibility({ ...base, adWins: 3, adRewardedGraceUntil: now + 60_000 }, now).reason, 'global-cooldown');
  assert.equal(interstitialEligibility({ ...base, adLosses: 5, adRewardedGraceUntil: now + 60_000 }, now).reason, 'global-cooldown');
  assert.equal(interstitialEligibility({ ...base, timedCheck: true, adRewardedGraceUntil: now + 60_000 }, now).reason, 'global-cooldown');

  // Mode-end guarantee is also held by the global cooldown (pending
  // flag preserved, fires at next break), then guaranteed after it.
  assert.equal(interstitialEligibility({ ...base, modeEnd: true, adLastShown: now - 1000 }, now).reason, 'global-cooldown');
  const modeBase = { ...base, adWins: 0, adLosses: 0, playTimeSec: 5, adLastShown: now - 121_000, adRewardedGraceUntil: 0 };
  const modeRes = interstitialEligibility({ ...modeBase, modeEnd: true }, now);
  assert.equal(modeRes.ok, true);
  assert.equal(modeRes.reason, 'mode-guaranteed');
  assert.equal(interstitialEligibility({ ...modeBase, pendingModeInterstitial: true }, now).ok, true);

  // Only ads-removed / disabled stop the guarantee.
  assert.equal(interstitialEligibility({ ...modeBase, modeEnd: true, adsRemoved: true }, now).reason, 'ads-removed');
  assert.equal(interstitialEligibility({ ...modeBase, modeEnd: true }, now, { ...CONFIG.ads, enabled: false }).reason, 'disabled');

  // Strict 5-minute (300s) minimum gap via timedCheck & canShowTimedInterstitial.
  assert.equal(interstitialEligibility({ ...base, timedCheck: true, adLastShown: now - 299_000 }, now).reason, 'min-gap');
  assert.equal(interstitialEligibility({ ...base, timedCheck: true, adLastShown: now - 301_000 }, now).ok, true);

  assert.equal(canShowTimedInterstitial(0, now).ok, true);
  assert.equal(canShowTimedInterstitial(now - 60_000, now).ok, false);
  assert.equal(canShowTimedInterstitial(now - 60_000, now).reason, 'min-gap');
  assert.equal(canShowTimedInterstitial(now - 60_000, now).waitMs, 240_000);
  assert.equal(canShowTimedInterstitial(now - 299_999, now).ok, false);
  assert.equal(canShowTimedInterstitial(now - 300_000, now).ok, true);
  assert.equal(canShowTimedInterstitial(now - 300_000, now).minGapMs, 300_000);
  assert.equal(canShowTimedInterstitial(0, now, { enabled: false }).reason, 'disabled');

  assert.equal(CONFIG.ads.interstitialMinGapSec, 300);
  assert.equal(CONFIG.ads.globalAdCooldownSec, 120);
  assert.equal(CONFIG.ads.interstitialEveryWins, 3);
  assert.equal(CONFIG.ads.interstitialEveryLosses, 5);
  assert.equal(CONFIG.ads.interstitialMinPlayTimeSec, 0);

  // Engine wiring: losses & wins tracked, Daily is a mode end, pending persists.
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.ok(/if\s*\(\s*!G\.adsRemoved\s*&&\s*!G\.fightMode\s*\)/.test(eng), 'campaign win or loss increments ad counters');
  assert.ok(eng.includes('adLosses'), 'adLosses counter tracked in engine');
  assert.ok(eng.includes('const _runEnd=_fm&&!(_fm.type==="prize"&&win);'), 'daily/prize-bust mode ends trigger guaranteed ad');
  assert.ok(eng.includes('G.pendingModeInterstitial=true;'), 'mode end sets pending guarantee');
  assert.ok(eng.includes('globalAdCooldownWaitMs({adLastShown:G.adLastShown||0'), 'showInterstitial enforces global cooldown for direct callers');
  assert.ok(eng.includes('pendingModeInterstitial:!!G.pendingModeInterstitial,'), 'pending guarantee saved');
  // 3-win reliability wiring (2026-12-20): counters persist in save,
  // spacing only after a failed cadence attempt (not any ad attempt),
  // and every end-screen exit (NEXT/AGAIN/CHOOSE/HOME, incl. worlds)
  // routes through the natural-break trigger.
  assert.ok(eng.includes('adWins:G.adWins||0,adLosses:G.adLosses||0'), 'ad counters saved');
  assert.ok(eng.includes('_cadenceFailAt'), 'cadence no-fill retry spacing tracked separately');
  assert.ok(!eng.includes('Date.now()-(this.lastAttemptAt||0)<spacing'), 'unrelated ad attempt must not block cadence');
  assert.ok(eng.includes('Ads.maybeShowAtBreak(()=>doChoose())'), 'CHOOSE exit fires cadence');
  assert.ok(eng.includes('Ads.maybeShowAtBreak(goHome)'), 'HOME exit fires cadence');
  assert.ok(!eng.includes('!(G.enemy&&G.enemy.world!=null)){Ads.maybeShowAtBreak'), 'world fights fire cadence too');
});

test('level-up price: steepened farm-harder curve (2026-12-15)', () => {
  // Base 600, x1.69 early / x1.375 mid / x1.385 / x1.395 late.
  // Starting curve stays high (owner 2026-12-15): no early discount.
  assert.equal(getLevelUpCost(1), 600);
  assert.equal(getLevelUpCost(10), 67473);
  assert.equal(getLevelUpCost(19), 1778063);
  assert.equal(getLevelUpCost(20), 1629891);
  // Steeper bands after 20: growth ratio per level rises, not falls.
  const ratio = (lv) => getLevelUpCost(lv + 1) / getLevelUpCost(lv);
  // (skip belt-surcharge levels 24/29/34/39/44/49 in ratio checks)
  assert.ok(ratio(21) > 1.37 && ratio(21) < 1.38, `21 ratio ${ratio(21)}`);
  assert.ok(ratio(31) > ratio(21), '31-40 band steeper than 21-30');
  assert.ok(ratio(41) > ratio(31), '41-49 band steeper than 31-40');
  assert.ok(getLevelUpCost(25) > 2_100_000, `LV25 ${getLevelUpCost(25)}`);
  assert.ok(getLevelUpCost(30) > 9_000_000, `LV30 ${getLevelUpCost(30)}`);
  assert.ok(getLevelUpCost(40) > 180_000_000, `LV40 ${getLevelUpCost(40)}`);
  assert.ok(getLevelUpCost(49) > 4_000_000_000, `LV49 ${getLevelUpCost(49)}`);
  assert.equal(getLevelUpCost(50), Infinity);
});

test('difficulty 21-35: tighter hits targets, HP exposure up (2026-12-13)', () => {
  assert.equal(targetHitsToKill(25, ENEMIES[24]), 5.5); // Mummy Guard mini
  assert.equal(targetHitsToKill(21, ENEMIES[20]), 7); // normal
  assert.equal(targetHitsToKill(29, ENEMIES[28]), 6.5); // elite
  for (let i = 20; i < 35; i++) {
    const hits = effectiveHitsToKill(i, ENEMIES[i].atkDmg * campaignAtkMult(i, ENEMIES[i]));
    assert.ok(hits <= 7.1 && hits >= 4, `stage ${i + 1} hits ${hits}`);
  }
  // Stage 21 no longer dips under the stage-20 boss HP.
  assert.ok(ENEMIES[20].hp > 900_000, `stage21 hp ${ENEMIES[20].hp}`);
});

test('curated Slap-Title handles reject free-text/HTML and match firestore.rules', () => {
  assert.equal(HANDLE_ADJS.length, 32);
  assert.equal(HANDLE_NOUNS.length, 32);
  for (const a of HANDLE_ADJS) {
    for (const n of HANDLE_NOUNS) {
      const h = `${a} ${n}`;
      assert.ok(h.length >= 3 && h.length <= 18, `length ${h}`);
      assert.ok(!h.includes('  '), h);
    }
  }
  assert.equal(isCuratedHandle('Golden Slapper'), true);
  assert.equal(isCuratedHandle('Custom Profanity'), false);
  assert.equal(isCuratedHandle('<script>alert(1)</script>'), false);
  assert.equal(sanitizeName(''), DEFAULT_HANDLE);
  assert.equal(sanitizeName('Slapper'), DEFAULT_HANDLE);
  assert.equal(sanitizeName('Cosmic Dragon'), 'Cosmic Dragon');
  const mappedA = sanitizeName('<img src=x onerror=alert(1)>');
  const mappedB = sanitizeName('<img src=x onerror=alert(1)>');
  assert.equal(isCuratedHandle(mappedA), true);
  assert.equal(mappedA, mappedB, 'deterministic legacy mapping');
  const rand = randomSlapHandle('Golden Slapper');
  assert.equal(isCuratedHandle(rand.name), true);
  assert.notEqual(rand.name, 'Golden Slapper');
  const wrapped = formatSlapHandle(-1, 33);
  assert.equal(isCuratedHandle(wrapped), true);
  assert.equal(parseSlapHandle('Turbo Kraken').adjIdx, HANDLE_ADJS.indexOf('Turbo'));

  const rules = fs.readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
  for (const a of HANDLE_ADJS) assert.ok(rules.includes(`'${a}'`), `rules missing adj ${a}`);
  for (const n of HANDLE_NOUNS) assert.ok(rules.includes(`'${n}'`), `rules missing noun ${n}`);
});
