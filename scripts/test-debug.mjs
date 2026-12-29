import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CONFIG } from '../src/game/config.js';
import {
  inferResultMood,
  resultEmblemFor,
  dbgSetResource,
  dbgSetLevel,
  dbgSetPrestige,
  dbgSetDragonMastery,
  dbgSetAttr,
  dbgMaxAllAttrs,
  dbgResetAttrs,
  dbgToggleSkill,
  dbgUnlockAllSkills,
  dbgResetSkills,
  dbgSetSpecialLevel,
  dbgMaxAllSpecials,
  dbgClearSpecials,
  dbgUnlockAllSkins,
  dbgEquipSkin,
  dbgUnlockAllFinishers,
  dbgEquipFinisher,
  dbgUnlockAllWorldsGear,
  dbgClearUpToStage,
  dbgUnlockWorlds,
  dbgClearAllCooldownsAndCaps,
} from '../src/game/debugTools.js';

function makeMockG() {
  return {
    totalCoins: 100,
    shownCoins: 100,
    gems: 5,
    embers: 0,
    level: 1,
    prestigeCount: 0,
    dragonMastery: 0,
    attrs: { power: 0, speed: 0 },
    skills: ['basic'],
    specials: {},
    skin: 'classic',
    ownedSkins: ['classic'],
    finisher: 'sky',
    ownedFinishers: [],
    arts: [],
    relics: {},
    relicsEquipped: [],
    unlocked: 1,
    current: 0,
    defeated: new Set(),
    stageStars: {},
    hardCleared: new Set(),
    hardMastered: [],
    worldsDefeated: [[], []],
    worldStars: [[], []],
    worldsHardCleared: [[], []],
    worldsHardMastered: [],
    gameCompleted: false,
    dragonMilestone: false,
    prizeReadyAt: 9999999,
    plinkoReadyAt: 9999999,
    plinkoExitAdPending: true,
    blitzCharges: 0,
    blitzChargeAt: 9999999,
    blitzReadyAt: 9999999,
    dailyChallenge: { dateKey: '2026-12-16', attempted: true, won: true, retriesUsed: 3 },
    daily: { counters: { challengeRetry: 3, refillPlinko: 2, refillPrize: 1, stageGems: 20 } },
    chest: { lastClaim: '2026-12-16', cycleDay: 4 },
    event: { tokens: 0, shopClaims: {}, emblems: [] },
  };
}

test('Post-event mood & emblem classifiers map win/jackpot/loss/flee cleanly', () => {
  assert.equal(inferResultMood({ badge: '[[ico:coin]] VAULT PLINKO', head: '[[ico:coin]] PLINKO PAYOUT!' }), 'win');
  assert.equal(inferResultMood({ badge: '[[ico:coin]] VAULT PLINKO', head: '[[ico:slot]] VAULT JACKPOT!' }), 'jackpot');
  assert.equal(inferResultMood({ badge: '[[ico:timer]] GOLDEN DUMMY BLITZ', head: '[[ico:trophy]] NEW PERSONAL BEST!' }), 'jackpot');
  assert.equal(inferResultMood({ badge: '[[ico:slot]] PRIZE FIGHT · BUSTED', head: 'BUSTED ON FLOOR 3', loss: true }), 'loss');
  assert.equal(inferResultMood({ badge: '[[ico:party]] STREET BRAWL', head: '[[ico:wind]] IT FLED!' }), 'flee');

  assert.equal(resultEmblemFor({ badge: '[[ico:coin]] VAULT PLINKO', head: '[[ico:slot]] VAULT JACKPOT!' }), '[[ico:slot]]');
  assert.equal(resultEmblemFor({ badge: '[[ico:coin]] VAULT PLINKO', head: '[[ico:coin]] PLINKO PAYOUT!' }), '[[ico:coin]]');
  assert.equal(resultEmblemFor({ badge: '[[ico:slot]] PRIZE FIGHT · CASHED OUT!', head: 'CASHED OUT AT FLOOR 3!' }), '[[ico:bag]]');
  assert.equal(resultEmblemFor({ badge: '[[ico:timer]] GOLDEN DUMMY BLITZ', head: '[[ico:timer]] TIME UP!' }), '[[ico:bolt]]');
  assert.equal(resultEmblemFor({ badge: '[[ico:swords]] DAILY CHALLENGE', head: 'CHALLENGE LOST', loss: true }), '[[ico:skull]]');
  assert.equal(resultEmblemFor({ badge: '[[ico:party]] STREET BRAWL', head: '[[ico:wind]] IT FLED!' }), '[[ico:wind]]');
  assert.equal(resultEmblemFor({ emblem: '[[ico:dragon]]', badge: 'CUSTOM', head: 'WIN' }), '[[ico:dragon]]');
});

test('Debug tools: resource, level, prestige, mastery, attributes, skills & specials mutations', () => {
  const G = makeMockG();

  dbgSetResource(G, 'coins', 5_000_000);
  dbgSetResource(G, 'gems', -25);
  dbgSetResource(G, 'embers', 42);
  dbgSetResource(G, 'eventTokens', 99);
  assert.equal(G.totalCoins, 5_000_000);
  assert.equal(G.shownCoins, 5_000_000);
  assert.equal(G.gems, 0);
  assert.equal(G.embers, 42);
  assert.equal(G.event.active.tokens, 99);

  dbgSetLevel(G, 120, 50);
  assert.equal(G.level, 50);
  dbgSetLevel(G, 0, 50);
  assert.equal(G.level, 1);

  dbgSetPrestige(G, 99);
  assert.equal(G.prestigeCount, 50);
  dbgSetDragonMastery(G, 5);
  assert.equal(G.dragonMastery, 2);

  dbgSetAttr(G, CONFIG, 'power', 40, 25);
  assert.equal(G.attrs.power, 25);
  dbgMaxAllAttrs(G, CONFIG, () => 20);
  for (const k of CONFIG.attrOrder) assert.equal(G.attrs[k], 20);
  dbgResetAttrs(G, CONFIG);
  for (const k of CONFIG.attrOrder) assert.equal(G.attrs[k], 0);

  // Skills never remove 'basic', toggle valid skills, unlock all & reset
  assert.equal(dbgToggleSkill(G, CONFIG, 'basic'), true);
  assert.equal(G.skills.includes('basic'), true);
  assert.equal(dbgToggleSkill(G, CONFIG, 'secondHand'), true);
  assert.equal(G.skills.includes('secondHand'), true);
  assert.equal(dbgToggleSkill(G, CONFIG, 'secondHand'), false);
  assert.equal(G.skills.includes('secondHand'), false);
  dbgUnlockAllSkills(G, CONFIG);
  assert.equal(G.skills.length, CONFIG.skills.length);
  dbgResetSkills(G);
  assert.deepEqual(G.skills, ['basic']);

  // Specials level clamp & clear
  dbgSetSpecialLevel(G, CONFIG, 'doubleSlap', 99);
  assert.equal(G.specials.doubleSlap, 5);
  dbgSetSpecialLevel(G, CONFIG, 'doubleSlap', 0);
  assert.equal(G.specials.doubleSlap, undefined);
  dbgMaxAllSpecials(G, CONFIG);
  assert.equal(Object.keys(G.specials).length, CONFIG.specials.length);
  dbgClearSpecials(G);
  assert.deepEqual(G.specials, {});
});

test('Debug tools: skins, finishers, world gear, stages, worlds & cooldown/cap resets', () => {
  const G = makeMockG();
  const finOrder = ['sky', 'pancake', 'pinball', 'clap'];

  dbgUnlockAllSkins(G, CONFIG);
  assert.equal(G.ownedSkins.length, CONFIG.skins.length);
  const premId = CONFIG.skins[CONFIG.skins.length - 1].id;
  G.ownedSkins = ['classic'];
  dbgEquipSkin(G, CONFIG, premId);
  assert.equal(G.skin, premId);
  assert.ok(G.ownedSkins.includes(premId));

  dbgUnlockAllFinishers(G, finOrder);
  assert.deepEqual(G.ownedFinishers, finOrder);
  G.ownedFinishers = [];
  dbgEquipFinisher(G, finOrder, 'clap');
  assert.equal(G.finisher, 'clap');
  assert.ok(G.ownedFinishers.includes('clap'));

  dbgUnlockAllWorldsGear(G, CONFIG);
  assert.equal(G.arts.length, CONFIG.worldArts.length);
  assert.equal(G.relicsEquipped.length, 3);
  for (const r of CONFIG.relics) assert.equal(G.relics[r.id], 3);

  dbgClearUpToStage(G, 60, { stars: 3, hard: true });
  assert.equal(G.unlocked, 60);
  assert.equal(G.defeated.size, 60);
  assert.equal(G.hardCleared.size, 60);
  assert.equal(G.hardMastered.length, 12);
  assert.equal(G.gameCompleted, true);
  assert.equal(G.dragonMilestone, true);

  dbgUnlockWorlds(G, { clearAll: true, hard: true });
  assert.deepEqual(G.worldsDefeated[0], [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(G.worldsDefeated[1], [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(G.worldsHardMastered, [0, 1]);

  dbgClearAllCooldownsAndCaps(G);
  assert.equal(G.prizeReadyAt, 0);
  assert.equal(G.plinkoReadyAt, 0);
  assert.equal(G.plinkoExitAdPending, false);
  assert.equal(G.blitzCharges, 2);
  assert.equal(G.dailyChallenge.attempted, false);
  assert.equal(G.dailyChallenge.won, false);
  assert.equal(G.daily.counters.challengeRetry, 0);
  assert.equal(G.chest.lastClaim, '');
});

test('Wiring guards: upgraded post-event UI + 5-tab debug console + campaign endOverlay untouched', () => {
  const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');

  // Upgraded modeResultOverlay structure
  assert.ok(app.includes('id="mrEmblem"') && app.includes('className="mr-top-glow"') && app.includes('className="mr-actions"'));
  assert.ok(css.includes('#modeResultOverlay[data-mood="jackpot"]') && css.includes('#modeResultOverlay[data-mood="loss"]'));
  // Scoped mode-end styling only (normal campaign endOverlay stays distinct)
  assert.ok(css.includes('#endOverlay.mode-end .end-card'));
  assert.ok(eng.includes('endOverlayEl.classList.add("mode-end","mode-"+FM3.type)'));
  assert.ok(eng.includes('ov.setAttribute("data-mood",mood)'));

  // 5-tab Debug Console & Settings access
  for (const tab of ['profile', 'build', 'stages', 'modes', 'combat']) {
    assert.ok(app.includes(`data-dbgtab="${tab}"`), `debug tab ${tab} missing`);
  }
  assert.ok(app.includes('id="debugOverlay"') && app.includes('id="debugFab"') && app.includes('id="dbgOpenBtn"'));
  assert.ok(eng.includes('function openDebugModal(') && eng.includes('function renderDebugConsole('));
  assert.ok(eng.includes('exportSave') && eng.includes('importSave') && eng.includes('G._debugForceAnomaly'));
});

test('Wiring guards: finale victory banners ("What\'s Next") & battle circle-rail overflow fix', () => {
  const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');

  // Grand finale modal & endOverlay progression banner
  assert.ok(app.includes('id="finaleVictoryOverlay"') && app.includes('id="endFinaleBanner"'));
  assert.ok(eng.includes('function finaleVictorySpec(') && eng.includes('function showFinaleVictory('));
  assert.ok(eng.includes('ASURA WORLD IS NOW OPEN!'), 'campaign finale guides to Asura World');
  assert.ok(eng.includes('DARK WORLD IS NOW OPEN!'), 'Asura finale guides to Dark World');
  assert.ok(eng.includes('NEWER CAMPAIGNS & WORLDS COMING SOON!'), 'Dark World finale notes coming campaigns/worlds');

  // Battle circle rail wraps cleanly into 2 columns & compacts when 5+ circles active
  assert.ok(eng.includes('cr.classList.toggle("dense",nowDense)'));
  assert.ok(css.includes('#railSpecs {\n  display: contents;\n}') || css.includes('#railSpecs{display:contents}') || /#railSpecs\s*\{\s*display:\s*contents;/.test(css));
  assert.ok(/#circleRail\s*\{[\s\S]*flex-wrap:\s*wrap-reverse;/.test(css));
  assert.ok(css.includes('#circleRail.dense .rail-circle'));
});
