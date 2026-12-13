import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CONFIG, GROUPS, migrateCampaignInsertSave, mergeKeptProgress, getStageVictoryBaseGems, CAMPAIGN_GROUP_STAR_REQS, campaignAtkMult } from '../src/game/config.js';
import { WORLDS, worldEnemyDef } from '../src/game/worlds.js';
import { ALL_ENEMIES } from '../src/game/enemies.js';
import { isV2Enemy, V2_CONFIGS } from '../src/game/enemySpritesV2.js';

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
  assert.ok(Math.abs(ALL_ENEMIES[59].hp - 9.137e9) < 0.01e9, 'Dragon Lord at package-B anchor ~9.13B');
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

test('curve steepening B: considerable steps, no minor increases late', () => {
  const finalAtk = (e) => Math.round(e.atkDmg * campaignAtkMult(e.idx, e));
  for (let i = 10; i < 60; i++) {
    const p = ALL_ENEMIES[i - 1], c = ALL_ENEMIES[i];
    assert.ok(c.hp >= p.hp * 1.10, `hp step stage ${i + 1} ${(c.hp / p.hp).toFixed(3)} < 1.10`);
    assert.ok(c.bounty >= p.bounty * 1.09, `bounty step stage ${i + 1} ${(c.bounty / p.bounty).toFixed(3)} < 1.09`);
    if (i >= 20) assert.ok(c.atkDmg >= p.atkDmg * 1.07, `base atk step stage ${i + 1} ${(c.atkDmg / p.atkDmg).toFixed(3)} < 1.07`);
    assert.ok(finalAtk(c) >= finalAtk(p), `final atk dip stage ${i + 1}`);
  }
  // Package B anchors (stage 45 = 1.067B, +12% normal / +30% finale)
  const near = (v, target) => Math.abs(v / target - 1) < 0.02;
  assert.ok(near(ALL_ENEMIES[45].hp, 1.20e9), 'Crab ~1.20B');
  assert.ok(near(ALL_ENEMIES[49].hp, 2.18e9), 'Whale ~2.18B');
  assert.ok(near(ALL_ENEMIES[54].hp, 4.47e9), 'Overlord ~4.47B');
  assert.ok(near(ALL_ENEMIES[55].hp, 5.00e9), 'Elder Dragon ~5.00B');
});

test('stage select renders all 12 chapters (no 10-chapter cap)', () => {
  const src = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.ok(!src.includes('Math.min(10,GROUPS.length)'), 'chapter cap removed');
  assert.ok(src.includes('for(let g=0;g<GROUPS.length;g++)html+=selectGroupHtml(g)'), 'all groups rendered');
  assert.equal(GROUPS.length, 12);
});

test('save migration preserves Deep Sea entry for player parked at stage 45 (unlocked=46)', () => {
  const parkedAt45 = { unlocked: 46, current: 45, defeated: Array.from({ length: 45 }, (_, i) => i) };
  assert.equal(migrateCampaignInsertSave(parkedAt45), true);
  assert.equal(parkedAt45.unlocked, 46, 'Deep Sea #46 unlocked, Mech/Dragon stay locked');
  assert.equal(parkedAt45.current, 45, 'targets Bubble Crab (#46), not Elder Dragon');
});

test('engine regression guards: 60-stage doNext, readiness, abyss/overdrive debuffs, music, achievements', () => {
  const src = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.ok(src.includes('if(!G.testMode&&G.enemy.idx>=59)'), 'doNext allows stages 50-59');
  assert.ok(src.includes('const maxPlayable=G.testMode?ENEMIES.length-1:59;'), 'doNext maxPlayable is 59');
  assert.ok(src.includes('hard&&e.idx<59?campaignAtkMult(e.idx+1'), 'stageReadinessFor uses <59');
  assert.ok(src.includes('overdriveT:0') && src.includes('abyssStacks:0,abyssT:0'), 'dedicated PFX slots for abyss & overdrive');
  assert.ok(src.includes('case "abyss":') && src.includes('case "overdrive":'), 'sigLiveState handles abyss & overdrive');
  assert.ok(src.includes('const stageMap = { 9: "stage_17", 10: "stage_14", 11: "stage_9" }'), 'Music.sync maps chapters 10-12 properly');
  assert.ok(src.includes('id:"centurySlayer",name:"Grand Champion",desc:"Defeat all 60 enemies.",target:60'), 'centurySlayer updated to 60');
  assert.ok(src.includes('id:"hard100",name:"Hard Mastery",desc:"Clear all 60 Hard Mode fights.",target:60'), 'hard100 updated to 60');
});

test('Monkey (#10) normal attack uses claw only; banana throw is special only; sprite-animations.html valid', () => {
  const monkey = V2_CONFIGS.find((c) => c.idx === 9);
  assert.ok(monkey, 'Monkey sprite config exists');
  assert.equal(monkey.poses.attack?.src, '/enemy-sprites-v2/poses/10-mischievous-monkey-attack2.webp');
  for (const k of ['attack1', 'attack2', 'atkWindup', 'atkFollow']) {
    assert.equal(monkey.poses[k], undefined, `Monkey should not define ${k}`);
  }
  assert.equal(monkey.poses.spPose?.src, '/enemy-sprites-v2/poses/10-mischievous-monkey-attack.webp');
  assert.equal(monkey.poses.bananaSling?.src, '/enemy-sprites-v2/poses/10-mischievous-monkey-attack.webp');

  const html = fs.readFileSync(new URL('../tools/sprite-animations.html', import.meta.url), 'utf8');
  const m = /const SPRITES = (\[.*?\]);/s.exec(html);
  assert.ok(m, 'SPRITES payload embedded in tools/sprite-animations.html');
  const parsed = JSON.parse(m[1]);
  assert.equal(parsed.length, 73, 'all 73 V2 sprites present');
  const mHtml = parsed.find((s) => s.idx === 9);
  assert.equal(mHtml.poses.attack.src, '/enemy-sprites-v2/poses/10-mischievous-monkey-attack2.webp');
  assert.equal(mHtml.poses.spPose.src, '/enemy-sprites-v2/poses/10-mischievous-monkey-attack.webp');
});

test('Deep Sea & Mech Factory (#46-#55) sprites exist on disk with 2-frame Whale & Overlord specials', () => {
  const whale = V2_CONFIGS.find((c) => c.idx === 49);
  assert.ok(whale, 'Colossal Blue Whale sprite config exists');
  assert.equal(whale.poses.spPose?.src, '/enemy-sprites-v2/poses/50-colossal-blue-whale-spPose.webp');
  assert.equal(whale.poses.spFollow?.src, '/enemy-sprites-v2/poses/50-colossal-blue-whale-spFollow.webp');
  assert.equal(whale.poses.atkFollow, undefined, 'Whale should not define stale atkFollow');

  const overlord = V2_CONFIGS.find((c) => c.idx === 54);
  assert.ok(overlord, 'Factory Overlord sprite config exists');
  assert.equal(overlord.poses.spPose?.src, '/enemy-sprites-v2/poses/55-factory-overlord-spPose.webp');
  assert.equal(overlord.poses.spFollow?.src, '/enemy-sprites-v2/poses/55-factory-overlord-spFollow.webp');

  const publicRoot = new URL('../public/', import.meta.url);
  for (let idx = 45; idx <= 54; idx++) {
    const cfg = V2_CONFIGS.find((c) => c.idx === idx);
    assert.ok(cfg, `Sprite config idx ${idx} exists`);
    assert.ok(cfg.thumb && fs.existsSync(new URL(cfg.thumb.replace(/^\//, ''), publicRoot)), `Thumb exists for ${cfg.id}`);
    for (const [poseName, pose] of Object.entries(cfg.poses)) {
      const fileUrl = new URL(pose.src.replace(/^\//, ''), publicRoot);
      assert.ok(fs.existsSync(fileUrl), `Pose file exists for ${cfg.id}.${poseName}: ${pose.src}`);
    }
  }

  const engineSrc = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.ok(engineSrc.includes('isBossTierEnemy(e)&&e.bsState==="anim"'), 'boss-tier special animation runs for bosses and mini-bosses');
  assert.ok(engineSrc.includes('let sigFx=null;') && engineSrc.includes('sigFx={kind:sig.id'), 'signature special VFX state tracked');
  assert.ok(engineSrc.includes('poseKey=(spr.poses.spFollow&&e.lungeT<=maxL*0.62)?"spFollow":"spPose"'), 'non-boss 2-frame spPose->spFollow special choreography wired');
});
