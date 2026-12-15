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

test('dodge: every 3rd slap blocked, crits/stun land (Chicken only)', () => {
  for (const idx of [2]) {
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

test('mirror: every 5th slap blocked, crit/stun/perfect bypass', () => {
  const e = mk(6);
  for (let i = 0; i < 4; i++) assert.equal(traitSlapGate(e, {}).blocked, false);
  assert.equal(traitSlapGate(e, {}).blocked, true);
  const e2 = mk(6);
  for (let i = 0; i < 4; i++) traitSlapGate(e2, {});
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

test('counter-stance: blocks, 2s open after attack, crit breaks for good', () => {
  const e = mk(13);
  assert.equal(traitSlapGate(e, {}).blocked, true);
  traitOnEnemyAttack(e);
  assert.equal(traitSlapGate(e, {}).blocked, false);
  traitTick(e, 2.1);
  assert.equal(traitSlapGate(e, {}).blocked, true);
  assert.equal(traitSlapGate(e, { crit: true }).stanceBroken, true);
  assert.equal(traitSlapGate(e, {}).blocked, false);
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

test('uniqueness: no two traits share a mechanic id', () => {
  const ids = Object.values(TRAITS).map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(traitForIdx(9).id, 'bananaPeel');
  assert.equal(traitForIdx(7).id, 'honk');
});

test('banana peel: arms on timer, slips next slap, guard/crit clears', () => {
  const e = mk(9);
  assert.deepEqual(traitTick(e, 4.9), []);
  assert.deepEqual(traitTick(e, 0.2), ['peel']);
  assert.equal(e.traitPeelArmed, true);
  const slip = traitSlapGate(e, {});
  assert.equal(slip.blocked, true); assert.equal(slip.peelSlip, true);
  assert.equal(e.traitPeelArmed, false);
  traitTick(e, 7); assert.equal(e.traitPeelArmed, true);
  assert.equal(traitSlapGate(e, { guard: true }).peelCleared, true);
  traitTick(e, 7);
  assert.equal(traitSlapGate(e, { crit: true }).blocked, false);
});

test('honk: fires every 6s, enrage phase 2 under 30%', () => {
  const e = mk(7);
  assert.deepEqual(traitTick(e, 3.9), []);
  assert.deepEqual(traitTick(e, 0.2), ['honk']);
  assert.deepEqual(traitTick(e, 6), ['honk']);
  e.hp = 29; assert.equal(traitCheckEnrage(e), true);
  assert.equal(traitAtkMult(e), 1.4);
});

test('mirror heals, counter-stance breaks on crit', () => {
  const m = mk(6);
  for (let i = 0; i < 4; i++) traitSlapGate(m, {});
  assert.equal(traitSlapGate(m, {}).mirrorHealFrac, 0.5);
  const b = mk(13);
  assert.equal(traitSlapGate(b, {}).blocked, true);
  assert.equal(traitSlapGate(b, { crit: true }).stanceBroken, true);
  assert.equal(traitSlapGate(b, {}).blocked, false);
});

test('perfect counts for trait gates only (no crit needed)', () => {
  // Chicken dodge: perfect lands on the 3rd slap
  const ch = mk(2); traitSlapGate(ch, {}); traitSlapGate(ch, {});
  assert.equal(traitSlapGate(ch, { perfect: true }).blocked, false);
  // Mime mirror: perfect bypasses, no mirror heal
  const mi = mk(6); for (let i = 0; i < 4; i++) traitSlapGate(mi, {});
  const mg = traitSlapGate(mi, { perfect: true });
  assert.equal(mg.blocked, false); assert.equal(mg.mirrorHealFrac, undefined);
  // Bodybuilder armored: perfect hits full, plain slap still -35%
  const bb = mk(10);
  assert.equal(traitDamageMult(bb, { perfect: true }), 1);
  assert.equal(traitDamageMult(bb, {}), 0.65);
  // Boxer counter-stance: perfect breaks it for good
  const bx = mk(13);
  assert.equal(traitSlapGate(bx, {}).blocked, true);
  assert.equal(traitSlapGate(bx, { perfect: true }).stanceBroken, true);
  assert.equal(traitSlapGate(bx, {}).blocked, false);
  // Monkey peel: perfect still clears (pre-existing)
  const mk9 = mk(9); traitTick(mk9, 5.1); assert.equal(mk9.traitPeelArmed, true);
  assert.equal(traitSlapGate(mk9, { perfect: true }).peelCleared, true);
  // Intel promises perfect/crit on all four gates
  for (const idx of [2, 6, 10, 13]) assert.ok(TRAITS[idx].intel.toLowerCase().includes('perfect/crit'), TRAITS[idx].intel);
});

test('perfect is not a crit in engine wiring', () => {
  const s = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.ok(s.includes('traitDamageMult(e,{crit:!!r.crit,perfect:_perfect})'));
  assert.ok(s.includes('const _perfect=isPrimary&&!!G._perfectSlap;if(isPrimary)G._perfectSlap=false;'));
  assert.ok(!s.includes('PERFECT SLAP!","crit"'));
  // crit stats/echo still keyed on the real crit roll only
  assert.ok(s.includes('if(r.crit)G.stats.crits+=1'));
});
