import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CONFIG, BELT_RANKS, canLevelUp } from '../src/game/config.js';
import { DAILY_CAPS, grantCappedStageGems } from '../src/game/retention.js';

const engine = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');

test('Restore Health replaces Coin Shower: tiers, seal, migration', () => {
  const sp = CONFIG.specials.find(x=>x.id==='restoreHealth');
  assert.ok(sp); assert.deepEqual(sp.healPcts,[10,15,25,40]); assert.equal(sp.cdMax,45); assert.equal(sp.maxLevel,4);
  assert.ok(!CONFIG.specials.some(x=>x.id==='goldHand'));
  assert.match(engine,/SEALED IN DAILY/);
  assert.match(engine,/Coin Shower became Restore Health/);
  assert.ok(!/goldHandT/.test(engine));
});

test('S23 Titan Stature combo uses the real ability id', () => {
  assert.match(engine, /hasAbility\("titanStature"\)&&e&&\(e\.elite\|\|e\.boss\)/);
  assert.ok(!/hasAbility\("giantStature"\)/.test(engine));
});

test('S23 belt gate blocks, opens, and grandfathers', () => {
  const rich = 1e15;
  assert.equal(canLevelUp({ level: 4, coins: rich, highestStageCleared: 4 }).ok, false);
  assert.equal(canLevelUp({ level: 4, coins: rich, highestStageCleared: 4 }).reason, 'BOSS_GATE');
  assert.equal(canLevelUp({ level: 4, coins: rich, highestStageCleared: 5 }).ok, true);
  assert.equal(canLevelUp({ level: 4, coins: rich, highestStageCleared: 0, beltGrandfatherLv: 5 }).ok, true);
  assert.equal(BELT_RANKS[45].reqStage, 45);
});

test('S23 gem caps have a single source (CONFIG.gems)', () => {
  assert.equal(CONFIG.gems.stageGemDailyMax, 20);
  assert.ok(!('stageGems' in DAILY_CAPS) && !('dragonGemKills' in DAILY_CAPS));
  const counters = {};
  assert.equal(grantCappedStageGems(counters, 25, CONFIG.gems.stageGemDailyMax), 20);
  assert.equal(grantCappedStageGems(counters, 5, CONFIG.gems.stageGemDailyMax), 0);
});
