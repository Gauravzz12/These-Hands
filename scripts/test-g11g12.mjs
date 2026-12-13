import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CONFIG, GROUPS, migrateCampaignInsertSave, mergeKeptProgress, getStageVictoryBaseGems, CAMPAIGN_GROUP_STAR_REQS, campaignAtkMult } from '../src/game/config.js';
import { WORLDS, worldEnemyDef } from '../src/game/worlds.js';
import { ALL_ENEMIES } from '../src/game/enemies.js';
import { isV2Enemy } from '../src/game/enemySpritesV2.js';

test('campaign is 60 stages, Deep Sea 46-50, Mech 51-55, Dragon 56-60', () => {
  assert.equal(ALL_ENEMIES.length, 60);
  assert.deepEqual(ALL_ENEMIES.slice(45, 60).map(e => e.name),
    ['Bubble Crab','Sailor Squid','Hammerhead Brawler','Angler Horror','Colossal Blue Whale',
     'Rusty Bot','Welder Drone','Crusher Mech','Sawblade Sentinel','Factory Overlord',
     'Elder Dragon','Dragon Champion','Crystal Dragon','Ancient Dragon','Dragon Lord']);
  assert.equal(GROUPS.length, 12);
  assert.equal(GROUPS[9].name, 'Deep Sea Abyss');
  assert.equal(GROUPS[10].name, 'Mech Factory');
  assert.equal(GROUPS[11].name, 'Dragon Lair');
  assert.equal(CAMPAIGN_GROUP_STAR_REQS.length, 12);
});

test('tiers: Whale elite mini-boss, Overlord boss, Dragon Lord boss', () => {
  const whale = ALL_ENEMIES[49], overlord = ALL_ENEMIES[54], dragon = ALL_ENEMIES[59];
  assert.ok(whale.miniBoss && whale.elite && !whale.boss);
  assert.ok(overlord.boss);
  assert.ok(dragon.boss);
  assert.ok(CONFIG.bossSpecials[54] && CONFIG.bossSpecials[59] && !CONFIG.bossSpecials[49]);
  assert.ok(CONFIG.healBosses[54] && CONFIG.healBosses[59]);
  assert.ok(CONFIG.firstClearChests[49] && CONFIG.firstClearChests[54] && CONFIG.firstClearChests[59]);
  assert.equal(getStageVictoryBaseGems(dragon), CONFIG.gems.finalDragon);
  assert.equal(getStageVictoryBaseGems(overlord), CONFIG.gems.pairBoss);
});

test('no chapter-entry dips: HP/base ATK/final ATK/bounty monotonic across all 60 stages', () => {
  const finalAtk = (e) => Math.round(e.atkDmg * campaignAtkMult(e.idx, e));
  for (let i = 1; i < 60; i++) {
    const p = ALL_ENEMIES[i - 1], c = ALL_ENEMIES[i];
    assert.ok(c.hp >= p.hp, `hp stage ${i + 1} ${c.hp} < ${p.hp}`);
    assert.ok(c.atkDmg >= p.atkDmg, `base atk stage ${i + 1} ${c.atkDmg} < ${p.atkDmg}`);
    assert.ok(finalAtk(c) >= finalAtk(p), `final atk stage ${i + 1} ${finalAtk(c)} < ${finalAtk(p)}`);
    assert.ok(c.bounty >= p.bounty, `bounty stage ${i + 1} ${c.bounty} < ${p.bounty}`);
  }
  assert.ok(ALL_ENEMIES[59].hp > 11.625e9, 'Dragon Lord tougher than pre-insert');
});

test('worlds monotonic within each realm and vs preceding finale (base stats)', () => {
  const dragon = ALL_ENEMIES[59];
  let prev = { hp: dragon.hp, atkDmg: dragon.atkDmg, bounty: dragon.bounty, name: dragon.name };
  for (let w = 0; w < WORLDS.length; w++) {
    for (let sIdx = 0; sIdx < WORLDS[w].enemies.length; sIdx++) {
      const d = worldEnemyDef(w, sIdx);
      assert.ok(d.hp >= prev.hp, `${d.name} hp ${d.hp} < ${prev.name} ${prev.hp}`);
      assert.ok(d.atkDmg >= prev.atkDmg, `${d.name} atk ${d.atkDmg} < ${prev.name} ${prev.atkDmg}`);
      assert.ok(d.bounty >= prev.bounty, `${d.name} bounty ${d.bounty} < ${prev.name} ${prev.bounty}`);
      prev = d;
    }
  }
});

test('sprites + backgrounds exist for new stages', () => {
  for (let i = 45; i < 60; i++) assert.ok(isV2Enemy(i), `v2 ${i}`);
  for (const f of ['g9','g10','g11','boss49','boss54','boss59'])
    assert.ok(fs.existsSync(new URL(`../public/stage-bg/${f}.webp`, import.meta.url)), f);
});

test('save migration shifts old Dragon progress +10 once only', () => {
  const old = { unlocked: 50, current: 49, defeated: [44, 45, 49], hardCleared: [49],
    stageStars: { 44: 3, 49: 2 }, chestGemsClaimed: [49], chestCoinsClaimed: [45],
    groupRewards: [8, 9], hardMastered: [9] };
  assert.equal(migrateCampaignInsertSave(old), true);
  assert.equal(old.unlocked, 60); assert.equal(old.current, 59);
  assert.deepEqual(old.defeated, [44, 55, 59]);
  assert.deepEqual(old.stageStars, { 44: 3, 59: 2 });
  assert.deepEqual(old.groupRewards, [8, 11]);
  assert.equal(migrateCampaignInsertSave(old), false);
  assert.deepEqual(old.defeated, [44, 55, 59], 'no double shift');
  const at45 = { unlocked: 45, current: 44, defeated: [43] };
  migrateCampaignInsertSave(at45);
  assert.equal(at45.unlocked, 45, 'Deep Sea stays locked until stage 45 cleared');
});

test('cloud merge of old + new save does not corrupt indices', () => {
  const winner = { campaignInsertV: 1, hardCleared: [59], groupRewards: [11] };
  const loser = { hardCleared: [49], groupRewards: [9] }; // pre-insert save
  mergeKeptProgress(winner, loser);
  assert.deepEqual(winner.hardCleared, [59]);
  assert.deepEqual(winner.groupRewards, [11]);
});
