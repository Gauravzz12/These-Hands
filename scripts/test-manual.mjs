import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tryManualSlap, availableHands, autoSlapUnlocked, effectiveComboCap, resolveAutoSlapDefault, PERFECT_WINDOW_SEC } from '../src/game/manualSlap.js';

test('cooldown gating: multi-tap does nothing until hand ready', () => {
  const st = { readyAt: { L: 0, R: 0 }, lastHand: null };
  assert.equal(tryManualSlap(st, 'R', 0, 1.0, {}).ok, true);
  assert.equal(tryManualSlap(st, 'R', 0.5, 1.0, {}).ok, false);
  assert.equal(tryManualSlap(st, 'R', 1.0, 1.0, {}).ok, true);
});
test('perfect window within 120ms of ready', () => {
  const st = { readyAt: { L: 0, R: 0 }, lastHand: null };
  tryManualSlap(st, 'R', 0, 1.0, {});
  assert.equal(tryManualSlap(st, 'R', 1.0 + PERFECT_WINDOW_SEC - 0.01, 1.0, {}).perfect, true);
  const st2 = { readyAt: { L: 0, R: 0 }, lastHand: null };
  tryManualSlap(st2, 'R', 0, 1.0, {});
  assert.equal(tryManualSlap(st2, 'R', 1.5, 1.0, {}).perfect, false);
});
test('alternating hands advance combo, same hand does not', () => {
  const st = { readyAt: { L: 0, R: 0 }, lastHand: null };
  const o = { secondHand: true };
  assert.equal(tryManualSlap(st, 'R', 0, 1, o).comboAdvance, true);
  assert.equal(tryManualSlap(st, 'R', 1, 1, o).comboAdvance, false);
  assert.equal(tryManualSlap(st, 'L', 1, 1, o).comboAdvance, true);
});
test('forceOneHand / forceLeftHand conditions lock hands', () => {
  assert.deepEqual(availableHands({ secondHand: true, forceOneHand: true }), ['R']);
  assert.deepEqual(availableHands({ secondHand: true, forceLeftHand: true }), ['L']);
  assert.deepEqual(availableHands({}), ['R']);
  assert.deepEqual(availableHands({ secondHand: true }), ['L', 'R']);
});
test('auto unlock at Monkey stage 10, combo cap halved in auto', () => {
  assert.equal(autoSlapUnlocked(new Set([9])), true);
  assert.equal(autoSlapUnlocked(new Set([8])), false);
  assert.equal(effectiveComboCap(40, true), 20);
  assert.equal(effectiveComboCap(40, false), 40);
});
test('save compat: fresh manual, old progress grandfathered auto', () => {
  assert.equal(resolveAutoSlapDefault(null), false);
  assert.equal(resolveAutoSlapDefault({ kills: 0, defeated: [] }), false);
  assert.equal(resolveAutoSlapDefault({ kills: 10, defeated: [0] }), true);
  assert.equal(resolveAutoSlapDefault({ autoSlap: false, kills: 99 }), false);
});
test('achievements wired', () => {
  const src = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  for (const id of ['pacifist', 'oneHandArmy', 'metronome']) assert.match(src, new RegExp('id:"' + id + '"'));
  assert.match(src, /TAP A HAND TO SLAP|manualHint/);
});
test('manual UI: invisible tap zones, indication + lunge on sprite, short miner copy', () => {
  const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.doesNotMatch(app, /hand-btn|hand-ico|hand-cd/);
  assert.match(app, /hand-zone left/);
  assert.match(css, /\.hand-zone\{[^}]*background:transparent/);
  assert.doesNotMatch(css, /\.hand-btn/);
  // sprite indication + lunge machinery
  assert.match(eng, /_manualAnim/);
  assert.match(eng, /_manualPending/);
  assert.match(eng, /lockedManual/);
  // ready/perfect indication is the pulsing ring + alpha (no per-frame ctx.filter — perf)
  assert.match(eng, /perfWin\?"#ffffff":"#ffd23e"/);
  assert.doesNotMatch(eng, /mFilter="brightness|mFilter="grayscale/);
  // tutorial/help copy is manual-first
  assert.doesNotMatch(app, /attack automatically/);
  assert.match(app, /Tap a hand to slap/);
  // miner descriptions one simple line
  assert.match(eng, /Earn coins while away, up to 8h\. Ad can double it\. Lifetime unlock\./);
  assert.doesNotMatch(eng, /strongest beaten foe's payout per second/);
  assert.doesNotMatch(eng, /What is the Offline Miner/);
});

test('auto guide + left-hand grant + crit base 0 + boss cap 30% (2026-12-15)', async () => {
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  const { CONFIG, cappedBossDamageMult, calcAttrCost } = await import('../src/game/config.js');
  assert.equal(CONFIG.playerBase.critChance, 0);
  assert.equal(cappedBossDamageMult(1.3 * 1.2 * 1.15), 1.3);
  assert.equal(cappedBossDamageMult(1.1), 1.1);
  assert.equal(calcAttrCost('power', 0), CONFIG.attrs.power.baseCost); // no early discount
  assert.match(app, /autoGuideOverlay/);
  assert.match(app, /ENABLE AUTO SLAP/);
  assert.match(eng, /pendingAutoGuide/);
  assert.match(eng, /if\(G\.pendingAutoGuide\)\{showAutoGuide\(\);return;\}/);
  // second hand granted at kill time, not on claim
  assert.match(eng, /e\.idx===4&&G\.skills\.indexOf\("secondHand"\)<0\)\{G\.skills\.push\("secondHand"\);G\.pendingSkillReward="secondHand";\}/);
  assert.doesNotMatch(eng, /AUTO @ #15|AUTO SLAP unlocks after beating Sumo/);
});

test('perfect damage 1.5x, crit wins, never stacks', async () => {
  const { perfectDamageMult, PERFECT_DMG_MULT } = await import('../src/game/manualSlap.js');
  assert.equal(PERFECT_DMG_MULT, 1.5);
  assert.equal(perfectDamageMult({ perfect: true }), 1.5);
  assert.equal(perfectDamageMult({ perfect: true, crit: true }), 1); // crit mult already in roll
  assert.equal(perfectDamageMult({ crit: true }), 1);
  assert.equal(perfectDamageMult({}), 1);
});

test('first-fight perfect demo: mandatory, once-only, no softlock', async () => {
  const { perfectDemoActive, DEMO_PERFECT_WINDOW_SEC, tryManualSlap: tms } = await import('../src/game/manualSlap.js');
  assert.equal(perfectDemoActive({ stageIdx: 0 }), true);
  assert.equal(perfectDemoActive({ stageIdx: 0, done: true }), false);
  assert.equal(perfectDemoActive({ stageIdx: 0, autoSlap: true }), false);
  assert.equal(perfectDemoActive({ stageIdx: 1 }), false);
  assert.equal(perfectDemoActive({ stageIdx: 0, inMode: true }), false);
  // settings practice replay: works after done, still manual stage-1 only
  assert.equal(perfectDemoActive({ stageIdx: 0, done: true, practice: true }), true);
  assert.equal(perfectDemoActive({ stageIdx: 0, practice: true, autoSlap: true }), false);
  assert.equal(perfectDemoActive({ stageIdx: 3, practice: true }), false);
  assert.ok(DEMO_PERFECT_WINDOW_SEC > PERFECT_WINDOW_SEC, 'demo window generous');
  // widened demo window lands perfect where normal window would not
  const st = { readyAt: { L: 0, R: 0 }, lastHand: null };
  tms(st, 'R', 0, 1.4, {});
  assert.equal(tms(st, 'R', 1.4 + 0.5, 1.4, { perfectWindow: DEMO_PERFECT_WINDOW_SEC }).perfect, true);
  const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.match(app, /perfectDemo/);
  assert.doesNotMatch(app, /perfectDemoSkip/); // not skippable
  assert.doesNotMatch(eng, /perfectDemoSkip/);
  // no softlock: dummy HP floors at 1, enemy attacks + fight timer pause during demo
  assert.match(eng, /if\(perfectDemoOn\(\)\)damage=Math\.min\(damage,Math\.max\(0,e\.hp-1\)\)/);
  assert.match(eng, /if\(!perfectDemoOn\(\)\)\{G\.enemyAtkT-=dt/);
  assert.match(eng, /!perfectDemoOn\(\)\)G\.fightTime\+=dt/);
  // completion only via perfect tap; persisted once-only
  assert.match(eng, /if\(demo&&r\.perfect\)\{G\.perfectDemoDone=true/);
  assert.match(eng, /perfectDemoDone:!!G\.perfectDemoDone/);
  // auto guide says perfect is manual-only; help/intro show x1.5
  assert.match(app, /Perfect slaps are manual-timing only — they don't happen in auto/);
  assert.match(app, /Perfect slap \(×1\.5 damage/);
  assert.match(eng, /PERFECT SLAP ×1\.5!/);
  // settings practice: entry, no coins, restore stage/auto, exit to settings
  assert.match(app, /id="perfectDemoBtn"/);
  assert.match(eng, /if\(G\._perfectPractice\)return 0; \/\/ settings practice: no rewards/);
  assert.match(eng, /function startPerfectPractice\(\)/);
  assert.match(eng, /function exitPerfectPractice\(\)\{if\(!G\._perfectPractice\)return;restorePerfectPractice\(\);switchTab\("settings"\);\}/);
  assert.match(eng, /current:G\._perfectPractice\?G\._perfectPractice\.prevCurrent:G\.current/);
});

test('Slap Barrage replaces Whistle: 5s time-stop tap special', () => {
  const cfg = fs.readFileSync(new URL('../src/game/config.js', import.meta.url), 'utf8');
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.match(cfg, /"name": "Slap Barrage"/);
  assert.match(cfg, /"kind": "barrage",\s+"dur": 5/);
  assert.doesNotMatch(cfg + eng + app, /Referee's Whistle/);
  assert.match(eng, /function barrageTap/);
  assert.match(eng, /applyHit\("barrage"\)/);
  assert.match(eng, /!G\.slapBarrage&&!perfectDemoOn\(\)\)G\.fightTime\+=dt/);
  assert.match(app, /id="slapBarrage"/);
});
