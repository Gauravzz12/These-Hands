// Traits + early tuning prototype tests (2026-12-14).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CONFIG, ENEMIES, targetHitsToKill } from '../src/game/config.js';
import {
  TRAITS, traitForIdx, initTraitState, traitSlapGate, traitDamageMult,
  traitReflect, traitCounterDamage, traitStealCoins, traitHoardDrop,
  traitCheckEnrage, traitAtkMult, traitIntervalMult, traitFlurryExtra,
  traitOnEnemyAttack, traitTick, traitSlapIntervalMult, traitComboGain,
} from '../src/game/traits.js';

const mk = (idx) => { const e = { idx, world: null, hp: 100, maxHp: 100, atkCount: 0 }; initTraitState(e); return e; };

test('traits cover stages 3-15 only, one per enemy', () => {
  assert.deepEqual(Object.keys(TRAITS).map(Number), [2,3,4,5,6,7,8,9,10,11,12,13,14]);
  assert.equal(traitForIdx(0), null);
  assert.equal(traitForIdx(1), null);
  assert.equal(traitForIdx(15), null);
  for (const t of Object.values(TRAITS)) { assert.ok(t.icon && t.name && t.intel.length < 90); }
});

test('dodge: every 3rd slap blocked, crits/stun land (Chicken + Monkey)', () => {
  for (const idx of [2, 9]) {
    const e = mk(idx);
    assert.equal(traitSlapGate(e, {}).blocked, false);
    assert.equal(traitSlapGate(e, {}).blocked, false);
    assert.equal(traitSlapGate(e, {}).blocked, true);
    const e2 = mk(idx);
    traitSlapGate(e2, {}); traitSlapGate(e2, {});
    assert.equal(traitSlapGate(e2, { crit: true }).blocked, false);
    const e3 = mk(idx);
    traitSlapGate(e3, {}); traitSlapGate(e3, {});
    assert.equal(traitSlapGate(e3, { stunned: true }).blocked, false);
  }
});

test('shielded: blocks until he attacks, 2.5s window, then shield back', () => {
  const e = mk(3);
  assert.equal(traitSlapGate(e, {}).blocked, true);
  traitOnEnemyAttack(e);
  assert.equal(traitSlapGate(e, {}).blocked, false);
  traitTick(e, 2.6);
  assert.equal(traitSlapGate(e, {}).blocked, true);
  assert.equal(traitSlapGate(e, { stunned: true }).blocked, false);
});

test('thorns: reflects 8%, capped at 4% player max HP', () => {
  const e = mk(4);
  assert.equal(traitReflect(e, 100, 1000), 8);
  assert.equal(traitReflect(e, 100000, 1000), 40);
  assert.equal(traitReflect(mk(3), 100, 1000), 0);
});

test('counter: wind-up slap counters once per cycle at 0.6x ATK', () => {
  const e = mk(5);
  assert.equal(traitCounterDamage(e, 1.2, 100), 0); // not wind-up
  assert.equal(traitCounterDamage(e, 0.3, 100), 60);
  assert.equal(traitCounterDamage(e, 0.2, 100), 0); // same cycle
  e.atkCount = 1;
  assert.equal(traitCounterDamage(e, 0.3, 100), 60);
});

test('mirror: every 2nd slap blocked, crit/stun bypass', () => {
  const e = mk(6);
  assert.equal(traitSlapGate(e, {}).blocked, false);
  assert.equal(traitSlapGate(e, {}).blocked, true);
  const e2 = mk(6);
  traitSlapGate(e2, {});
  assert.equal(traitSlapGate(e2, { crit: true }).blocked, false);
});

test('enrage: latches under 30% HP, +40% ATK and speed', () => {
  const e = mk(7);
  e.hp = 31; assert.equal(traitCheckEnrage(e), false);
  e.hp = 30; assert.equal(traitCheckEnrage(e), true);
  assert.equal(traitCheckEnrage(e), false); // banner once
  assert.equal(traitAtkMult(e), 1.4);
  assert.ok(Math.abs(traitIntervalMult(e) - 1 / 1.4) < 1e-9);
});

test('hoarder: steals half slap coins, drops 2x stolen', () => {
  const e = mk(8);
  assert.deepEqual(traitStealCoins(e, 101), { kept: 51, stolen: 50 });
  traitStealCoins(e, 40);
  assert.equal(e.traitStolen, 70);
  assert.equal(traitHoardDrop(e), 140);
});

test('armored: non-crit -35%, crit full', () => {
  const e = mk(10);
  assert.equal(traitDamageMult(e, {}), 0.65);
  assert.equal(traitDamageMult(e, { crit: true }), 1);
});

test('grappler: grab on attack, 3s slow, 8s cooldown', () => {
  const e = mk(11);
  assert.equal(traitOnEnemyAttack(e), 'grab');
  assert.equal(traitSlapIntervalMult(e), 1.8);
  traitTick(e, 3.1);
  assert.equal(traitSlapIntervalMult(e), 1);
  assert.equal(traitOnEnemyAttack(e), null); // cooldown running
  traitTick(e, 5);
  assert.equal(traitOnEnemyAttack(e), 'grab');
});

test('flurry: extra 0.6x strike on attacks 2,5,8', () => {
  const e = mk(12);
  e.atkCount = 1; assert.equal(traitFlurryExtra(e, 100), 0);
  e.atkCount = 2; assert.equal(traitFlurryExtra(e, 100), 60);
  e.atkCount = 3; assert.equal(traitFlurryExtra(e, 100), 0);
  e.atkCount = 5; assert.equal(traitFlurryExtra(e, 100), 60);
});

test('counter-stance: blocks in stance, crits break, 2s open after attack', () => {
  const e = mk(13);
  assert.equal(traitSlapGate(e, {}).blocked, true);
  assert.equal(traitSlapGate(e, { crit: true }).blocked, false);
  traitOnEnemyAttack(e);
  assert.equal(traitSlapGate(e, {}).blocked, false);
  traitTick(e, 2.1);
  assert.equal(traitSlapGate(e, {}).blocked, true);
});

test('immovable: combo gain every 2nd landed slap', () => {
  const e = mk(14);
  assert.equal(traitComboGain(e, 1), 0);
  assert.equal(traitComboGain(e, 2), 1);
  assert.equal(traitComboGain(mk(3), 1), 1);
});

test('early tuning: hits-to-kill 3-10 hardened, 1-2 gentle, late unchanged', () => {
  const normal = ENEMIES[2], elite = ENEMIES[8], boss = ENEMIES[9], mini = ENEMIES[4];
  assert.equal(targetHitsToKill(1, ENEMIES[0]), 11);
  assert.equal(targetHitsToKill(2, ENEMIES[1]), 11);
  assert.equal(targetHitsToKill(3, normal), 8);
  assert.equal(targetHitsToKill(10, boss), 7);
  assert.equal(targetHitsToKill(9, elite), 7.5);
  assert.equal(targetHitsToKill(5, mini), 7); // mini = boss tier
  assert.equal(targetHitsToKill(20, ENEMIES[19]), 5.5);
  assert.equal(targetHitsToKill(30, ENEMIES[29]), 5.5);
  assert.equal(CONFIG.fx.slapEarlyFrontierCapFrac, 1.2);
});

test('engine wiring present (gate, chip, intel, hoard drop)', () => {
  const s = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  for (const needle of ['traitSlapGate(e,', 'initTraitState(G.enemy)', 'chip("trait"', 'TRAIT · ', 'traitHoardDrop(e)', 'traitOnEnemyAttack(e)', 'traitCounterDamage(e,']) {
    assert.ok(s.includes(needle), needle);
  }
});
