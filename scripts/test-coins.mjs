import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { prizeCashOutPayout, prizeBustConsolation, generatePrizeContracts } from '../src/game/prizeFight.js';
import { createMinesRun, startMinesRun, slapMinesTile, cashOutMinesRun, minesMultiplier, crashExpectedValue, diceExpectedValue } from '../src/game/vaultGames.js';
import { dailyChallengeForDate, recordDailyChallengeWin, ensureDailyChallengeState } from '../src/game/challenges.js';
import { ensureWeeklyBoards, normalizeWeeklySubmissions, WEEKLY_QUALIFY } from '../src/game/events.js';
import { normalizeBoard } from '../src/game/leaderboard.js';
import { lossSlapCoinCap, pendingSlapCoins, calcDailyChestReward, calcCappedBasisCoins, CONFIG } from '../src/game/config.js';

const engine = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');

test('Endless + Attribute Trials removed from UI/engine/leaderboard', () => {
  for (const bad of ['ATTRIBUTE TRIALS', 'hubTrialsCard', 'trialsOverlay', 'openTrialsModal', 'data-lbtab="endless"', 'endlessWave', 'board:"endless"']) {
    assert.ok(!engine.includes(bad) && !app.includes(bad), bad);
  }
  assert.equal(normalizeBoard('endless'), 'prize');
  assert.equal(normalizeBoard('blitz'), 'blitz');
  assert.ok(!('endlessWave' in WEEKLY_QUALIFY));
  const wb = ensureWeeklyBoards({ weekKey: '2026-12-07', endlessWave: 99, prizeFloor: 0, blitzTier: 0, claimedWeeks: [], badges: [] }, '2026-12-14');
  assert.equal(wb.pendingReward, null, 'legacy endlessWave must not qualify');
  assert.deepEqual(normalizeWeeklySubmissions([{ board: 'endless', weekKey: '2026-12-07', score: 9 }]).map((x) => x.board), ['prize']);
});

test('coin HUD syncs dynamically on every frame + all displays', () => {
  assert.match(engine, /if\(!G\.coinsFx\.length&&G\.shownCoins!==bankedCoins\(\)\)\{G\.shownCoins=bankedCoins\(\);updateCoinHud\(\)\}\n  if\(!Ads\.isAdPlaying/);
  for (const id of ['hubCoinCount', 'shopCoinsEl', 'skillCoinsEl', 'specCoins']) assert.ok(engine.includes(id), id);
});

test('Prize: pot only paid on cashout (streak x coinMult), bust = 10%, double-cashout guarded', () => {
  assert.deepEqual(prizeCashOutPayout({ coins: 1000, gems: 3, embers: 1 }, 3, 2), { mult: 1.35, coins: 2700, gems: 3, embers: 1 });
  assert.equal(prizeCashOutPayout({ coins: 1000 }, 0, 2).coins, 0);
  assert.equal(prizeBustConsolation({ coins: 1000 }, 2).coins, 200);
  const cs = generatePrizeContracts({ floor: 1, frontierBounty: 10000, rng: () => 0.5 });
  assert.deepEqual(cs.map((c) => c.coinAdd), [6000, 12000, 20000]);
  assert.match(engine, /run\._cashedOut/);
  assert.match(engine, /settlePrizeBust\(\)\{const pb=G\._pendingPrizeBust;if\(!pb\)return 0;G\._pendingPrizeBust=null/);
});

test('Daily: gems only, slap/KO coins zero in mode', () => {
  const dc = dailyChallengeForDate('2026-12-20', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.ok(dc.gems >= 10 && dc.gems <= 20);
  assert.ok(engine.includes(`G.fightMode.type==="blitz"||G.fightMode.type==="challenge"||G.fightMode.type==="prize"))return 0`));
  assert.match(engine, /inMode\?0:/);
  const st = ensureDailyChallengeState(null, '2026-12-20', [0, 1, 2]);
  assert.ok(recordDailyChallengeWin(st, '2026-12-20'));
});

test('Blitz: paid once at end, ad-double claimed once', () => {
  assert.match(engine, /function endBlitz\(\)\{const B=G\.blitz;if\(!B\)return;G\.blitz=null/);
  assert.match(engine, /if\(G\.blitzDoubleClaimed\)return;G\.blitzDoubleClaimed=true;G\.pendingBlitzDouble=0;G\.totalCoins\+=amt/);
});

test('Vault Mines: cashout pays bet x mult exactly, bust pays 0', () => {
  const run = createMinesRun({ bet: 10000, bombs: 3 });
  startMinesRun(run, () => 0.99);
  const safe = run.tiles.findIndex((t) => !run.bombSet.includes(t.idx));
  slapMinesTile(run, safe);
  const res = cashOutMinesRun(run);
  assert.equal(run.coinsWon, Math.floor(10000 * minesMultiplier(1, 3)));
  assert.ok(res);
  const run2 = createMinesRun({ bet: 10000, bombs: 3 });
  startMinesRun(run2, () => 0.99);
  slapMinesTile(run2, run2.bombSet[0]);
  assert.equal(run2.coinsWon || 0, 0);
  assert.match(engine, /if\(!run\|\|run\._recorded\)return;\n  run\._recorded=true/);
});

test('Vault Crash/Dice/Plinko: EV < 1, recorded/credited once via delta+guards', () => {
  for (const m of [1.5, 2, 5]) assert.ok(crashExpectedValue(m) < 1, String(m));
  for (const c of [10, 50, 90]) assert.ok(diceExpectedValue(c) < 1, String(c));
  assert.match(engine, /run\._coinsCredited=targetCoins/);
  assert.match(engine, /if\(!run\|\|run\._sessionRecorded\)return/);
  assert.match(engine, /run\._recorded=true/);
});

test('Campaign/Hard/Worlds: hard repeat pays 0, expected display = KO+slapCap', () => {
  assert.match(engine, /hardRepeatPayout\?0:/);
  assert.match(engine, /if\(hard&&hardAlreadyCleared\(def\.idx,def\.world,def\.wslot\)\)return\{ko:0,slapCap:0,total:0/);
  assert.ok(engine.includes(`(e.hard||G.hardMode))return 0`));
});

test('slap coins: banked to loss cap, excess pending win-to-keep, no counter drop', () => {
  // Stage-28-style numbers: bounty 2.0M, coinMult 2 => loss cap 1.6M kept,
  // slap gains above it are pending and forfeited on loss.
  const cap = lossSlapCoinCap({ bounty: 2000000, coinMult: 2, worldMult: 1 });
  assert.equal(cap, 1600000);
  assert.equal(pendingSlapCoins(3200000, cap), 1600000);
  assert.equal(pendingSlapCoins(1000000, cap), 0);
  assert.equal(pendingSlapCoins(0, cap), 0);
  // 8.0M shown in battle -> 6.4M after loss was exactly this clawback:
  // banked display now excludes the 1.6M pending excess all along.
  assert.equal(8000000 - pendingSlapCoins(3200000, cap), 6400000);
  assert.ok(engine.includes('function pendingFightCoins()') && engine.includes('function bankedCoins()'));
  assert.ok(engine.includes('PENDING · WIN TO KEEP'), 'pending chip labelled');
  assert.ok(app.includes('pendingCoinChip'));
  assert.ok(engine.includes('G.lossPendingForfeit=_ex'), 'forfeit recorded for defeat card');
  assert.ok(engine.includes('PENDING +"+fmtNum(G.lossPendingForfeit)+" FORFEITED'), 'defeat card explains forfeit');
  assert.ok(engine.includes('coins=bankedCoins()'), 'upgrades spend banked coins only');
});

test('daily chest capped vs bounty + Guard upgrade prices (2026-12-25 cheese fix)', () => {
  // Stage-40-like: basis 40.7M, bounty 6.8M -- old day7 paid ~305M.
  const basis = 40_700_000, bounty = 6_800_000;
  // Escalating per-day caps 1.5x..4x bounty (2026-12-27: flat 4x cap
  // showed 27.2M on every day once basis inflated past it).
  const week = [1, 2, 3, 4, 5, 6, 7].map((day) => calcDailyChestReward({ day, basis, bounty }).coins);
  assert.deepEqual(week, [10_200_000, 13_600_000, 17_000_000, 20_400_000, 23_800_000, 27_200_000, 68_000_000]);
  // Even with a far larger basis every day stays distinct and escalating.
  const inflated = [1, 2, 3, 4, 5, 6, 7].map((day) => calcDailyChestReward({ day, basis: basis * 10, bounty }).coins);
  assert.deepEqual(inflated, week);
  assert.deepEqual(calcDailyChestReward({ day: 7, basis, bounty }), { coins: 68_000_000, gems: 25 }); // 10x cap
  assert.equal(calcDailyChestReward({ day: 2, basis: 800, bounty: 450 }).gems, 5);
  assert.ok(calcDailyChestReward({ day: 1, basis: 800, bounty: 450 }).coins >= 150);
  const guard = CONFIG.specials.find((sp) => sp.id === 'barrier');
  assert.deepEqual(guard.upgCosts, [100_000_000, 1_000_000_000]);
  assert.match(engine, /calcDailyChestReward\(\{day:d,basis:upgradeRewardBasis\(\),coinMult:baseCoinMultNoBoost\(\),bounty:highestDefeatedBounty\(\)\}\)/);
});

test('daily quest + need-coins ad capped vs bounty (2026-12-25 cheese audit)', () => {
  const basis = 40_700_000, bounty = 6_800_000; // stage-40-like, as above
  // Quest 0.85x basis was 34.6M; capped at 2x bounty.
  assert.equal(calcCappedBasisCoins({ basis, mult: 0.85, bounty, capMult: 2 }), 13_600_000);
  // Need-coins ad 1.4x basis was 57M; capped at 3x bounty.
  assert.equal(calcCappedBasisCoins({ basis, mult: 1.4, bounty, capMult: 3 }), 20_400_000);
  // Early game: cap does not bind when basis is still near bounty income.
  assert.equal(calcCappedBasisCoins({ basis: 800, mult: 0.85, bounty: 450, capMult: 2 }), 680);
  assert.ok(calcCappedBasisCoins({ basis: 10, mult: 0.65, bounty: 0, capMult: 2 }) >= 150);
  assert.match(engine, /capMult:2\}\)/);
  assert.match(engine, /capMult:3\}\)/);
});
