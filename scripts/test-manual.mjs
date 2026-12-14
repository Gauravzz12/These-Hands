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
test('auto unlock at stage 15, combo cap halved in auto', () => {
  assert.equal(autoSlapUnlocked(new Set([14])), true);
  assert.equal(autoSlapUnlocked(new Set([13])), false);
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
