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
import { PRIZE_BOONS } from '../src/game/prizeFight.js';
import { TOURNAMENT_PERKS } from '../src/game/tournament.js';

test('fight time limits: normal 30 / elite 40 / boss+mini 50', () => {
  assert.deepEqual(FIGHT_TIME_LIMITS, { normal: 30, elite: 40, boss: 50 });
  assert.equal(fightTimeLimitFor({}, null), 30);
  assert.equal(fightTimeLimitFor({ elite: true }, null), 40);
  assert.equal(fightTimeLimitFor({ boss: true, elite: true }, null), 50);
  assert.equal(fightTimeLimitFor({ miniBoss: true, elite: true }, null), 50);
  assert.equal(fightTimeLimitFor({ worldBoss: true }, null), 50);
  // every campaign stage gets a limit
  for (const e of ENEMIES) assert.ok(fightTimeLimitFor(e, null) > 0, e.name);
  assert.equal(fightTimeLimitFor(ENEMIES[59], null), 50); // Dragon Lord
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

test('sustain caps: cooldown-gated sustain + shields cannot out-heal late-game enemies even at 0.10s cycle floor', () => {
  const af = CONFIG.abilityFx;
  const sf = CONFIG.skillFx;
  const fx = CONFIG.fx;
  assert.equal(af.toughGritLifesteal, 0.05);
  assert.equal(af.toughGritLeechCap, 0.008);
  assert.equal(af.toughGritCd, 2.0);
  assert.equal(af.vampHealPct, 0.006);
  assert.equal(af.vampCd, 2.5);
  assert.equal(af.ironResolveShieldPct, 0.06);
  assert.equal(af.ironResolveCd, 15);
  assert.equal(sf.shieldAmt, 0.06);
  assert.equal(sf.shieldMax, 0.08);
  assert.equal(sf.shieldCd, 12);
  assert.equal(sf.regen, 0.0012);
  assert.equal(fx.leechCap, 0.003);
  assert.equal(fx.leechCd, 1.5);
  assert.equal(fx.stunImmunitySec, 4.0);
  // Worst-case stacked sustain + shields per second at the 0.10s cycle floor WITH Iron Will (+20% healing):
  const healMult = 1 + af.ironWillHealPct;
  const healsPerSec =
    (af.toughGritLeechCap / af.toughGritCd) * healMult +
    (fx.leechCap / fx.leechCd) * healMult +
    (af.vampHealPct / af.vampCd) * healMult +
    sf.regen * healMult;
  const shieldsPerSec = sf.shieldAmt / sf.shieldCd + af.ironResolveShieldPct / af.ironResolveCd;
  const totalPerSec = healsPerSec + shieldsPerSec;
  assert.ok(healsPerSec < 0.012, `stacked healing ${(healsPerSec * 100).toFixed(2)}%/s must stay under 1.2%/s`);
  assert.ok(totalPerSec < 0.022, `stacked healing+shields ${(totalPerSec * 100).toFixed(2)}%/s must stay under 2.2%/s`);

  // Verify counterBlock() does not silently add a 1.0s swing delay.
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  const cbStart = eng.indexOf('function counterBlock(){');
  const cbEnd = eng.indexOf('\n', cbStart);
  const cbBody = eng.slice(cbStart, cbEnd);
  assert.ok(!cbBody.includes('enemyAtkT+=1.0'), 'counterBlock must not add undocumented 1s stagger');

  // Verify theoreticalDPS uses per*= and roll/precisionSlap do not reference undefined per/dmg.
  const tdStart = eng.indexOf('theoreticalDPS(){');
  const tdEnd = eng.indexOf('}};', tdStart);
  const tdBody = eng.slice(tdStart, tdEnd);
  assert.ok(!tdBody.includes('dmg*='), 'theoreticalDPS must multiply per, not dmg');
  const rollStart = eng.indexOf('const DamageCalculator={roll(kind){');
  const rollBody = eng.slice(rollStart, tdStart);
  assert.ok(!rollBody.includes('per*='), 'DamageCalculator.roll must multiply dmg, not per');
  const psStart = eng.indexOf('function precisionSlap(){');
  const psEnd = eng.indexOf('function drawWeakSpot()', psStart);
  const psBody = eng.slice(psStart, psEnd);
  assert.ok(!psBody.includes('per*='), 'precisionSlap must not reference undefined per');
});

test('every generated buff icon referenced by the engine exists on disk', () => {
  const refs = new Set([
    ...PRIZE_BOONS.map((b) => b.img),
    ...TOURNAMENT_PERKS.map((p) => p.img),
  ].filter(Boolean));
  assert.ok(refs.size >= 10, `expected >= 10 buff icons referenced, got ${refs.size}`);
  for (const item of [...PRIZE_BOONS, ...TOURNAMENT_PERKS]) {
    assert.match(item.img || '', /^\/icons\/buff-[A-Za-z]+\.webp$/, `invalid buff img for ${item.id}`);
  }
  for (const rel of refs) {
    const p = new URL(`../public${rel}`, import.meta.url);
    assert.ok(fs.existsSync(p), `missing public${rel}`);
    const buf = fs.readFileSync(p);
    assert.ok(buf.length > 500 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP',
      `invalid WebP header for public${rel}`);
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

test('hand speed cap (0.80s/hand) + power curve + overflow scaling', () => {
  assert.equal(CONFIG.fx.speedFloor, 0.80);
  assert.equal(CONFIG.attrs.speed.maxLevel, 28);
  assert.ok(CONFIG.fx.powerGrowth > 1.08, `expected powerGrowth > 1.08, got ${CONFIG.fx.powerGrowth}`);
  assert.equal(CONFIG.fx.speedOverflowDmgCoeff, 0.50);
  assert.equal(CONFIG.abilityFx.grandmasterHp, 1.25);

  const maxSpeedInterval = Math.max(
    CONFIG.fx.speedFloor,
    CONFIG.playerBase.attackInterval * Math.pow(CONFIG.fx.speedPerLevel, CONFIG.attrs.speed.maxLevel),
  );
  assert.equal(Number(maxSpeedInterval.toFixed(2)), 0.80, 'max Speed attr reaches 0.80s/hit');

  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  const cycStart = eng.indexOf('function cycleInterval(){');
  const cycEnd = eng.indexOf('function decayFactor()', cycStart);
  const cycBody = eng.slice(cycStart, cycEnd);
  assert.ok(cycBody.includes('minCycle=hasSkill("secondHand")?perHandFloor/2:perHandFloor'),
    'cycleInterval uses perHandFloor / 2 with Second Hand');
  const brownIdx = cycBody.indexOf('effLevel()>=30');
  const clampIdx = cycBody.indexOf('Math.max(minCycle,iv)');
  assert.ok(brownIdx > 0 && clampIdx > brownIdx, 'cycleInterval clamps to minCycle AFTER Brown Belt speed boost');

  const maxHpStart = eng.indexOf('function playerMaxHp(){');
  const maxHpEnd = eng.indexOf('function isBossTier(', maxHpStart);
  const maxHpBody = eng.slice(maxHpStart, maxHpEnd);
  assert.ok(maxHpBody.includes('grandmasterHp'), 'playerMaxHp applies Grandmaster LV 50 HP multiplier');
});

test('no impossible attribute-level achievements + purple belt no double-dip', () => {
  const maxAttrSum = Object.values(CONFIG.attrs).reduce((sum, a) => sum + (a.maxLevel || 0), 0);
  assert.equal(maxAttrSum, 517);

  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  const upgLine = eng.split(/\r?\n/).find((l) => l.includes('["upgrades","Level & Upgrades"'));
  assert.ok(upgLine, 'upgrades achievement ladder must exist');
  const targets = [...upgLine.matchAll(/\[(\d+),"[^"]+"/g)].map((m) => Number(m[1]));
  assert.equal(targets.length, 5);
  for (const t of targets) {
    assert.ok(t <= maxAttrSum, `upgrades achievement target ${t} must be <= maxAttrSum ${maxAttrSum}`);
  }

  const ahStart = eng.indexOf('function applyHit(kind){');
  const ahEnd = eng.indexOf('function groupComplete(', ahStart);
  const ahBody = eng.slice(ahStart, ahEnd);
  assert.ok(!ahBody.includes('e.worldBoss)){\n    damage = Math.round(damage * 1.25)'),
    'applyHit must not double-apply Purple Belt 1.25x (already in DamageCalculator.roll)');
});

test('achievement rows use tier medals + 12 regenerated open-palm skill webps exist', () => {
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.ok(eng.includes('<div class="ach-medal t\'+tIdx+'), 'renderAwards uses tier medal badge');

  const regenerated = [
    'heavySlap', 'strongerHands', 'dizzyPunisher', 'unstoppable',
    'frenzy', 'titanSlayer', 'rapidBarrage', 'ironStance2',
    'ultimateSlap', 'comboMastery', 'thunderclap', 'bossHunter',
  ];
  for (const id of regenerated) {
    const p = new URL(`../public/icons/${id}.webp`, import.meta.url);
    assert.ok(fs.existsSync(p), `missing regenerated skill icon public/icons/${id}.webp`);
    const buf = fs.readFileSync(p);
    assert.ok(buf.length > 500 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP',
      `invalid WebP header/size for ${id}.webp`);
  }
});

test('asset optimization: dead files removed, skins externalized, and all sprite/FX paths exist', () => {
  // 1. Legacy artData.js deleted
  assert.equal(fs.existsSync(new URL('../src/game/artData.js', import.meta.url)), false,
    'dead src/game/artData.js must stay removed');

  // 2. All 6 premium skins use /fx/skin-*.webp external files, not inline base64
  const premSkins = CONFIG.skins.filter((s) => s.id !== 'classic');
  assert.equal(premSkins.length, 6);
  for (const sk of premSkins) {
    assert.equal(sk.sprite, `/fx/skin-${sk.id}.webp`, `skin ${sk.id} must use external WebP path`);
    const p = new URL(`../public${sk.sprite}`, import.meta.url);
    assert.ok(fs.existsSync(p), `missing public${sk.sprite}`);
    const buf = fs.readFileSync(p);
    assert.ok(buf.length > 1000 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP',
      `invalid WebP header for public${sk.sprite}`);
  }

  // 3. Deleted unused/duplicate images stay gone
  const deletedFiles = [
    '../public/icons/ach-firstKo.webp',
    '../public/icons/ach-centurySlayer.webp',
    '../public/icons/parry.webp',
    '../public/fx/meteor-fall.webp',
    '../public/fx/meteor-burst.webp',
    '../public/enemy-sprites-v2/poses/10-monkey-anim-atk-follow.webp',
    '../public/enemy-sprites-v2/poses/10-monkey-anim-atk-windup.webp',
    '../public/enemy-sprites-v2/poses/10-monkey-extras-banana-throw.webp',
    '../public/enemy-sprites-v2/poses/w2-06-dark-slapper-sppose.webp',
  ];
  for (const rel of deletedFiles) {
    assert.equal(fs.existsSync(new URL(rel, import.meta.url)), false, `unused file ${rel} must not exist`);
  }

  // 4. Every /enemy-sprites-v2/... path in enemySpritesV2.js exists on disk
  const sprSrc = fs.readFileSync(new URL('../src/game/enemySpritesV2.js', import.meta.url), 'utf8');
  const sprPaths = new Set([...sprSrc.matchAll(/\/enemy-sprites-v2\/[^"']+\.webp/g)].map((m) => m[0]));
  assert.ok(sprPaths.size >= 270, `expected >= 270 V2 sprite paths, got ${sprPaths.size}`);
  for (const rel of sprPaths) {
    assert.ok(fs.existsSync(new URL(`../public${rel}`, import.meta.url)), `missing sprite public${rel}`);
  }

  // 5. Every /fx/... path referenced in gameEngine.js FX_DEFS & SPEC_ICONS exists on disk
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  const fxPaths = new Set([...eng.matchAll(/\/fx\/[^"']+\.webp/g)].map((m) => m[0]));
  assert.ok(fxPaths.size >= 14, `expected >= 14 FX paths, got ${fxPaths.size}`);
  for (const rel of fxPaths) {
    assert.ok(fs.existsSync(new URL(`../public${rel}`, import.meta.url)), `missing FX public${rel}`);
  }
});
