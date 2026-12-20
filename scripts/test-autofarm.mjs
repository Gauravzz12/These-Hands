import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTO_MODES,
  normalizeAutoMode,
  nextAutoMode,
  autoModeMeta,
  resolveEndAutoAction,
  GRUDGE_MAX_STACKS,
  grudgeKeyFor,
  sanitizeGrudge,
  recordGrudgeLoss,
  recordGrudgeWin,
  grudgeBonusFor,
  previousFarmTargetFor,
} from '../src/game/autoFarm.js';

test('autoMode normalization preserves valid modes and migrates legacy autoAdvance', () => {
  assert.deepEqual(AUTO_MODES, ['off', 'advance', 'farm']);
  assert.equal(normalizeAutoMode('off', true), 'off');
  assert.equal(normalizeAutoMode('advance', false), 'advance');
  assert.equal(normalizeAutoMode('farm', false), 'farm');
  assert.equal(normalizeAutoMode(undefined, true), 'advance');
  assert.equal(normalizeAutoMode(undefined, false), 'off');
  assert.equal(normalizeAutoMode('bogus', true), 'advance');
  assert.equal(normalizeAutoMode('bogus', false), 'off');
});

test('nextAutoMode cycles off -> advance -> farm -> off', () => {
  assert.equal(nextAutoMode('off'), 'advance');
  assert.equal(nextAutoMode('advance'), 'farm');
  assert.equal(nextAutoMode('farm'), 'off');
  assert.equal(nextAutoMode('unknown'), 'advance');
  assert.equal(autoModeMeta('off').label, 'OFF');
  assert.equal(autoModeMeta('advance').label, 'ADVANCE');
  assert.equal(autoModeMeta('farm').label, 'FARM');
});

test('resolveEndAutoAction handles advance and farm rules strictly', () => {
  // Advance mode
  assert.deepEqual(
    resolveEndAutoAction({ autoMode: 'advance', win: true, canAdvance: true, canRetry: true }),
    { action: 'next', delayMs: 1400 }
  );
  assert.deepEqual(
    resolveEndAutoAction({ autoMode: 'advance', win: false, canAdvance: true, canRetry: true }),
    { action: 'none', delayMs: 0 }
  );
  assert.deepEqual(
    resolveEndAutoAction({ autoMode: 'advance', win: true, canAdvance: false, canRetry: true }),
    { action: 'none', delayMs: 0 }
  );

  // Farm mode
  assert.deepEqual(
    resolveEndAutoAction({ autoMode: 'farm', win: true, isHard: false, canAdvance: true, canRetry: true }),
    { action: 'again', delayMs: 950 }
  );
  assert.deepEqual(
    resolveEndAutoAction({ autoMode: 'farm', win: true, isHard: true, canAdvance: true, canRetry: true }),
    { action: 'none', delayMs: 0 }
  );
  assert.deepEqual(
    resolveEndAutoAction({ autoMode: 'farm', win: false, isHard: false, canAdvance: true, canRetry: true }),
    { action: 'none', delayMs: 0 }
  );

  // Blocked states
  for (const extra of [{ isModeFight: true }, { isPractice: true }, { isFinale: true }, { hasPendingModal: true }]) {
    assert.deepEqual(
      resolveEndAutoAction({ autoMode: 'farm', win: true, canAdvance: true, canRetry: true, ...extra }),
      { action: 'none', delayMs: 0 }
    );
    assert.deepEqual(
      resolveEndAutoAction({ autoMode: 'advance', win: true, canAdvance: true, canRetry: true, ...extra }),
      { action: 'none', delayMs: 0 }
    );
  }
});

test('grudge keys exclude hard, mode, and practice fights', () => {
  assert.equal(grudgeKeyFor({ idx: 9 }), 'c:9');
  assert.equal(grudgeKeyFor({ world: 1, wslot: 3 }), 'w:1:3');
  assert.equal(grudgeKeyFor(null), null);
  assert.equal(grudgeKeyFor({ idx: 9 }, { isModeFight: true }), null);
  assert.equal(grudgeKeyFor({ idx: 9 }, { isHard: true }), null);
  assert.equal(grudgeKeyFor({ idx: 9 }, { isPractice: true }), null);
});

test('grudge stacks cap at 3, persist while farming earlier stage, reset on target win or new loss', () => {
  assert.equal(GRUDGE_MAX_STACKS, 3);
  assert.equal(sanitizeGrudge(null), null);
  assert.equal(sanitizeGrudge({ key: 'c:5', stacks: 0 }), null);
  assert.deepEqual(sanitizeGrudge({ key: 'c:5', stacks: 9.8 }), { key: 'c:5', stacks: 3 });

  let g = null;
  g = recordGrudgeLoss(g, 'c:14');
  assert.deepEqual(g, { key: 'c:14', stacks: 1 });
  assert.equal(grudgeBonusFor(g, 'c:14').dmgPct, 6);
  assert.equal(grudgeBonusFor(g, 'c:14').coinPct, 10);

  g = recordGrudgeLoss(g, 'c:14');
  assert.deepEqual(g, { key: 'c:14', stacks: 2 });
  assert.equal(grudgeBonusFor(g, 'c:14').dmgPct, 12);
  assert.equal(grudgeBonusFor(g, 'c:14').coinPct, 20);

  g = recordGrudgeLoss(g, 'c:14');
  g = recordGrudgeLoss(g, 'c:14');
  assert.deepEqual(g, { key: 'c:14', stacks: 3 });
  assert.equal(grudgeBonusFor(g, 'c:14').dmgPct, 18);
  assert.equal(grudgeBonusFor(g, 'c:14').coinPct, 30);

  // Bonus does not leak onto another enemy
  assert.deepEqual(grudgeBonusFor(g, 'c:13'), {
    stacks: 0,
    dmgMult: 1,
    coinMult: 1,
    dmgPct: 0,
    coinPct: 0,
  });

  // Winning an earlier cleared stage preserves grudge on unbeaten wall
  g = recordGrudgeWin(g, 'c:13');
  assert.deepEqual(g, { key: 'c:14', stacks: 3 });

  // Winning against the grudge target clears it
  g = recordGrudgeWin(g, 'c:14');
  assert.equal(g, null);

  // Losing to a different enemy resets stacks to 1 for that new enemy
  g = recordGrudgeLoss({ key: 'c:14', stacks: 3 }, 'c:19');
  assert.deepEqual(g, { key: 'c:19', stacks: 1 });
});

test('previousFarmTargetFor resolves cleared previous campaign and world stages only', () => {
  const defeated = new Set([0, 1, 2, 4]);
  const worldsDefeated = [[0, 2], []];

  assert.equal(previousFarmTargetFor({ enemy: { idx: 0 }, defeatedSet: defeated }), null);
  assert.deepEqual(previousFarmTargetFor({ enemy: { idx: 3 }, defeatedSet: defeated }), { kind: 'campaign', idx: 2 });
  assert.equal(previousFarmTargetFor({ enemy: { idx: 4 }, defeatedSet: defeated }), null);
  assert.equal(previousFarmTargetFor({ enemy: { idx: 3 }, isHard: true, defeatedSet: defeated }), null);
  assert.equal(previousFarmTargetFor({ enemy: { idx: 3 }, isModeFight: true, defeatedSet: defeated }), null);

  assert.equal(previousFarmTargetFor({ enemy: { world: 0, wslot: 0 }, worldsDefeated }), null);
  assert.deepEqual(previousFarmTargetFor({ enemy: { world: 0, wslot: 1 }, worldsDefeated }), { kind: 'world', world: 0, slot: 0 });
  assert.equal(previousFarmTargetFor({ enemy: { world: 0, wslot: 2 }, worldsDefeated }), null);
  assert.equal(previousFarmTargetFor({ enemy: { world: 0, wslot: 1 }, isHard: true, worldsDefeated }), null);
});
