import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { prizeCashOutPayout, prizeBustConsolation, generatePrizeContracts } from '../src/game/prizeFight.js';
import { createMinesRun, startMinesRun, slapMinesTile, cashOutMinesRun, minesMultiplier, wheelSegments, wheelExpectedValue } from '../src/game/vaultGames.js';
import { dailyChallengeForDate, recordDailyChallengeWin, ensureDailyChallengeState } from '../src/game/challenges.js';
import { ensureWeeklyBoards, normalizeWeeklySubmissions, WEEKLY_QUALIFY } from '../src/game/events.js';
import { normalizeBoard } from '../src/game/leaderboard.js';
import { lossSlapCoinCap, pendingSlapCoins } from '../src/game/config.js';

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

test('Prize: pot only paid on cashout (streak x coinMult), bust = 20%, double-cashout guarded', () => {
  assert.deepEqual(prizeCashOutPayout({ coins: 1000, gems: 3, embers: 1 }, 3, 2), { mult: 1.65, coins: 3300, gems: 3, embers: 1 });
  assert.equal(prizeCashOutPayout({ coins: 1000 }, 0, 2).coins, 0);
  assert.equal(prizeBustConsolation({ coins: 1000 }, 2).coins, 400);
  const cs = generatePrizeContracts({ floor: 1, frontierBounty: 10000, rng: () => 0.5 });
  assert.deepEqual(cs.map((c) => c.coinAdd), [10000, 22000, 40000]);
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

test('Vault Wheel/Plinko: EV < 1, recorded/credited once via delta+guards', () => {
  for (const r of ['low', 'medium', 'high']) assert.ok(wheelExpectedValue(r) < 1, r);
  assert.ok(wheelSegments('high').length > 0);
  assert.match(engine, /run\._coinsCredited=targetCoins/);
  assert.match(engine, /if\(!run\|\|run\._sessionRecorded\)return/);
  assert.match(engine, /!wrun\._recorded/);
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
