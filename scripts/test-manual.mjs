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
  assert.match(eng, /saturate\(/);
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
