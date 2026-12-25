import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MINI_GAMES,
  KNIFE_GAPS,
  miniGameForDate,
  miniGemsForScore,
  miniDifficulty,
  knifeStabY,
  knifeCheckHit,
} from '../src/game/dailyMiniGames.js';
import { generatePrizeContracts, prizeStreakMult, prizeBustConsolation } from '../src/game/prizeFight.js';

test('4 mini games (coin catch removed), deterministic daily pick, full rotation', () => {
  assert.equal(MINI_GAMES.length, 4);
  assert.ok(!MINI_GAMES.some((g) => g.id === 'coin'), 'coin catch must be removed');
  assert.equal(miniGameForDate('2026-12-26').id, miniGameForDate('2026-12-26').id);
  const ids = new Set();
  for (let d = 1; d <= 28; d++) ids.add(miniGameForDate(`2026-12-${String(d).padStart(2, '0')}`).id);
  assert.equal(ids.size, 4);
});

test('gem tiers modest 0/3/6/10', () => {
  for (const g of MINI_GAMES) {
    assert.equal(miniGemsForScore(g, 0), 0);
    assert.equal(miniGemsForScore(g, g.tiers[0]), 3);
    assert.equal(miniGemsForScore(g, g.tiers[1]), 6);
    assert.equal(miniGemsForScore(g, g.tiers[2]), 10);
  }
});

test('difficulty scales capped', () => {
  assert.ok(miniDifficulty(30) > miniDifficulty(10));
  assert.ok(miniDifficulty(99) <= 1.9);
});

test('knife gaps are safe (inner gaps only are PERFECT) and fingers register hits', () => {
  for (let i = 0; i < KNIFE_GAPS.length; i++) {
    const gx = KNIFE_GAPS[i];
    const res = knifeCheckHit(gx);
    assert.equal(res.hit, false, `gap x=${gx} should be safe`);
    assert.equal(res.perfect, i >= 1 && i <= 4, `gap x=${gx} perfect flag mismatch`);
    assert.ok(knifeStabY(gx) > 180 && knifeStabY(gx) < 330);
  }
  for (const fx of [75, 136, 196, 256, 332]) {
    const res = knifeCheckHit(fx);
    assert.equal(res.hit, true, `finger x=${fx} should register hit`);
  }
});

test('prize harder + payout cut', () => {
  const c = generatePrizeContracts({ floor: 1, frontierBounty: 1000, opponentPool: [0, 1, 2, 3], rng: () => 0.1 });
  assert.ok(c[0].hpMult >= 1.15 && c[2].hpMult >= 1.5);
  assert.equal(c[0].coinAdd, 600);
  assert.equal(c[2].coinAdd, 2000);
  assert.ok(c[0].healFrac <= 0.15);
  assert.ok(prizeStreakMult(5) <= 1.9);
  assert.equal(prizeBustConsolation({ coins: 1000 }).coins, 100);
  const f5 = generatePrizeContracts({ floor: 5, frontierBounty: 1000, opponentPool: [0, 1, 2, 3], rng: () => 0.1 });
  assert.ok(f5[0].hpMult > c[0].hpMult * 2);
});
