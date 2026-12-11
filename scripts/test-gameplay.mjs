import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  CONFIG,
  ENEMIES,
  FIGHT_TIME_LIMITS,
  fightTimeLimitFor,
  mergeKeptProgress,
  backfillHardCleared,
  FINISHER_PRICE_FIRST,
  FINISHER_PRICE_NEXT,
  finisherPriceForOwnedCount,
  finisherBuyState,
  skinTrialPracticePolicy,
} from '../src/game/config.js';

test('fight time limits: normal 30 / elite 40 / boss+mini 50', () => {
  assert.deepEqual(FIGHT_TIME_LIMITS, { normal: 30, elite: 40, boss: 50 });
  assert.equal(fightTimeLimitFor({}, null), 30);
  assert.equal(fightTimeLimitFor({ elite: true }, null), 40);
  assert.equal(fightTimeLimitFor({ boss: true, elite: true }, null), 50);
  assert.equal(fightTimeLimitFor({ miniBoss: true, elite: true }, null), 50);
  assert.equal(fightTimeLimitFor({ worldBoss: true }, null), 50);
  // every campaign stage gets a limit
  for (const e of ENEMIES) assert.ok(fightTimeLimitFor(e, null) > 0, e.name);
  assert.equal(fightTimeLimitFor(ENEMIES[49], null), 50); // Dragon Lord
  assert.equal(fightTimeLimitFor(ENEMIES[0], null), 30); // Training Dummy stage
});

test('fight time limits: blitz/training exempt, bossrush/endless use tier limits', () => {
  assert.equal(fightTimeLimitFor({ boss: true }, 'blitz'), 0);
  assert.equal(fightTimeLimitFor({}, 'training'), 0);
  assert.equal(fightTimeLimitFor({ boss: true }, 'bossrush'), 50);
  assert.equal(fightTimeLimitFor({ elite: true }, 'endless'), 40);
  assert.equal(fightTimeLimitFor({}, 'endless'), 30);
  assert.equal(fightTimeLimitFor(null, null), 0);
});

test('hard-clear merge: loser hard clears survive a cloud winner', () => {
  const winner = { hardCleared: [0, 1, 2], hardMastered: [], coins: 999 };
  const loser = { hardCleared: [3, 4, 19], hardMastered: [0] };
  assert.equal(mergeKeptProgress(winner, loser), true);
  assert.deepEqual([...winner.hardCleared].sort((a, b) => a - b), [0, 1, 2, 3, 4, 19]);
  assert.deepEqual(winner.hardMastered, [0]);
  // idempotent: merging again changes nothing
  assert.equal(mergeKeptProgress(winner, loser), false);
});

test('hard-clear backfill: mastered group implies all 5 stages hard-cleared', () => {
  const save = { hardCleared: [19], hardMastered: [3] };
  assert.equal(backfillHardCleared(save), true);
  assert.deepEqual([...save.hardCleared].sort((a, b) => a - b), [15, 16, 17, 18, 19]);
  assert.equal(backfillHardCleared(save), false);
  // garbage input is tolerated
  assert.equal(backfillHardCleared(null), false);
  assert.equal(mergeKeptProgress(null, {}), false);
  assert.equal(mergeKeptProgress({}, null), false);
});

test('kept-progress merge does not resurrect prestige-reset campaign progress', () => {
  const winner = { defeated: [0, 1], hardCleared: [] };
  const loser = { defeated: [0, 1, 2, 3, 4], hardCleared: [7] };
  mergeKeptProgress(winner, loser);
  assert.deepEqual(winner.defeated, [0, 1]); // untouched on purpose
  assert.deepEqual(winner.hardCleared, [7]);
});

test('kept-progress merge unions nested world arrays and finishers', () => {
  const winner = { worldsHardCleared: [[0], []], ownedFinishers: ['sky'] };
  const loser = { worldsHardCleared: [[1], [0]], ownedFinishers: ['clap'] };
  mergeKeptProgress(winner, loser);
  assert.deepEqual(winner.worldsHardCleared, [[0, 1], [0]]);
  assert.deepEqual(winner.ownedFinishers, ['sky', 'clap']);
});

test('sustain caps: tough grit / regen nerfed to non-immortality levels', () => {
  assert.equal(CONFIG.abilityFx.toughGritLifesteal, 0.05);
  assert.equal(CONFIG.abilityFx.toughGritLeechCap, 0.01); // max 1% Max HP per slap
  assert.equal(CONFIG.skillFx.regen, 0.0015);
  // worst-case stacked sustain per second at a fast 0.4s slap cycle:
  // grit 1%/slap + leech 0.45%/3 slaps + vampire 1%/8 slaps + regen 0.15%/s
  const perSec = 0.01 / 0.4 + 0.0045 / (3 * 0.4) + 0.01 / (8 * 0.4) + 0.0015;
  assert.ok(perSec < 0.035, `stacked sustain ${(perSec * 100).toFixed(2)}%/s must stay under 3.5%/s`);
});

test('every generated buff icon referenced by the engine exists on disk', () => {
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  const ids = new Set([...eng.matchAll(/\{id:"([A-Za-z]+)",icon:/g)].map((m) => m[1]));
  assert.ok(ids.size >= 11);
  for (const id of ids) {
    const p = new URL(`../public/icons/buff-${id}.webp`, import.meta.url);
    assert.ok(fs.existsSync(p), `missing public/icons/buff-${id}.webp`);
  }
});

test('finisher prompt: variant B Fighting-Game KO installed', () => {
  const css = fs.readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
  assert.ok(css.includes('@keyframes finBIn'), 'slam entrance');
  assert.ok(css.includes('@keyframes finVignette'), 'red vignette pulse');
  assert.ok(css.includes('clip-path: polygon(4.5% 0, 100% 0, 95.5% 100%, 0 100%)'), 'slanted banner');
  assert.ok(!css.includes('data-finvar'), 'no temporary variant keying shipped');
  // toast lift still clears the taller prompt
  assert.ok(css.includes('#achToast.fin-shift { bottom: 288px; }'));
});

test('finisher affordability: first 300, later 900, exact forged balances', () => {
  assert.equal(FINISHER_PRICE_FIRST, 300);
  assert.equal(FINISHER_PRICE_NEXT, 900);
  assert.equal(finisherPriceForOwnedCount(0), 300);
  assert.equal(finisherPriceForOwnedCount(1), 900);
  assert.equal(finisherPriceForOwnedCount(3), 900);

  for (const [gems, afford, shortBy] of [
    [0, false, 300],
    [299, false, 1],
    [300, true, 0],
    [900, true, 0],
    [5000, true, 0],
  ]) {
    assert.deepEqual(
      finisherBuyState(gems, 0),
      { price: 300, afford, canBuy: afford, shortBy },
      `first finisher at ${gems} gems`,
    );
  }

  assert.equal(finisherBuyState(299, 1).afford, false);
  assert.equal(finisherBuyState(300, 1).afford, false);
  assert.equal(finisherBuyState(899, 1).shortBy, 1);
  assert.equal(finisherBuyState(900, 1).afford, true);
  assert.equal(finisherBuyState(5000, 1).afford, true);
  assert.equal(finisherBuyState(5000, 1, true).canBuy, false, 'owned finisher is not buyable again');
});

test('skin trial practice policy: campaign/world win cannot progress or pay clear rewards', () => {
  const trial = { id: 'iron', active: true, started: true };
  assert.deepEqual(skinTrialPracticePolicy(trial, null), {
    active: true,
    practice: true,
    keepSlapCoins: true,
    payKoBounty: false,
    bankStars: false,
    advanceProgress: false,
    grantClearRewards: false,
  });

  // Modes that do not clear a stage keep their existing one-fight consumption.
  for (const mode of ['bossrush', 'endless', 'blitz']) {
    const policy = skinTrialPracticePolicy(trial, mode);
    assert.equal(policy.active, true, mode);
    assert.equal(policy.practice, false, mode);
  }

  assert.equal(skinTrialPracticePolicy(null, null).practice, false);
  assert.equal(skinTrialPracticePolicy({ id: 'iron', active: false }, null).practice, false);
});

test('skin trial practice wiring: KO branches before progression and end card hides next victim', () => {
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  const killAt = eng.indexOf('function killEnemy()');
  const practiceAt = eng.indexOf('settleSkinTrialPractice(e,_skinPractice)', killAt);
  const payoutAt = eng.indexOf('let payout=', killAt);
  assert.ok(killAt >= 0 && practiceAt > killAt && practiceAt < payoutAt,
    'practice settlement must run before KO payout/progression settlement');
  assert.ok(eng.includes('TRIAL KO!'), 'practice end-card headline');
  assert.ok(eng.includes('Stage not cleared; no stars, unlock or clear rewards.'),
    'practice end-card no-progress copy');
  assert.ok(eng.includes('Ads.onFightEnd(win&&!practiceEnd)'),
    'practice win does not count toward interstitial win cadence');
  assert.ok(eng.includes('!currentSkinTrialPractice())'),
    'finisher prompt/trial is preserved during skin-trial practice');
});
