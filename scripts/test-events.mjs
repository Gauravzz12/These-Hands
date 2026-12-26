import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SPECIAL_EVENTS, TEST_EVENT, validateEventDefinition, eventPhase, resolveSpecialEvent,
  defaultSpecialEventState, migrateSpecialEventState, ensureSpecialEventState,
  recordEventCounter, missionProgress, claimEventMission, buyEventShopItem,
  shopItemState, costumeForEnemy, eventCountdownLabel, testEventDefinition,
} from '../src/game/specialEvents.js';

const DAY = 86400000;
const def = {
  id: 'frost_test', name: 'FROST TEST', ico: '[[ico:snow]]', tagline: 'test',
  start: '2026-12-24', end: '2027-01-02', teaserDays: 3,
  theme: { accent: '#38bdf8', banner: null },
  costumes: {
    default: { emoji: '[[ico:gift]]', anchor: { x: 0, y: 0 }, scale: 0.45 },
    byIdx: { 9: { emoji: '[[ico:banana]]' } },
    byGroup: { 2: { src: '/fx/hat.webp', scale: 0.5 } },
  },
  boss: { enemyIdx: 14, name: 'YETI', difficulty: 'hard', bountyFrontierMult: 2 },
  stages: [{ id: 's1', name: 'SNOW 1', enemyIdx: 4 }],
  missions: [
    { id: 'm_def', ico: '[[ico:glove]]', name: 'Defeat 5', counter: 'defeats', target: 5, tokens: 10 },
    { id: 'm_boss', ico: '[[ico:ogre]]', name: 'Beat boss', counter: 'bossWins', target: 1, tokens: 15 },
  ],
  shop: [
    { id: 'skin', ico: '[[ico:glove]]', name: 'Santa Glove', desc: '', cost: 20, limit: 1, kind: 'skin', skinId: 'santa' },
    { id: 'emblem', ico: '[[ico:snow]]', name: 'Frost Emblem', desc: '', cost: 10, limit: 1, kind: 'emblem', emblemId: 'emblem_frost' },
    { id: 'coins', ico: '[[ico:coin]]', name: 'Crate', desc: '', cost: 6, limit: 2, kind: 'coins', frontierMult: 4 },
  ],
  dailyTokenCap: 24,
  tokenCoinFrontierMult: 0.05,
};
const at = (y, mo, d, h = 12) => new Date(y, mo - 1, d, h).getTime();
const coinValue = (d, tokens) => tokens * 100;

test('no live theme shipped; test event definition is valid', () => {
  assert.deepEqual(SPECIAL_EVENTS, []);
  assert.deepEqual(validateEventDefinition(TEST_EVENT), []);
  assert.deepEqual(validateEventDefinition(def), []);
  assert.ok(validateEventDefinition({ id: 'x' }).length > 0);
  assert.ok(validateEventDefinition({ ...def, missions: [{ id: 'a', counter: 'nope', target: 1, tokens: 1 }] })
    .some((e) => e.includes('unknown counter')));
});

test('activation windows: upcoming -> teaser (3d) -> active -> ended, end inclusive', () => {
  assert.equal(eventPhase(def, at(2026, 12, 20)), 'upcoming');
  assert.equal(eventPhase(def, at(2026, 12, 21, 13)), 'teaser');
  assert.equal(eventPhase(def, at(2026, 12, 24, 0)), 'active');
  assert.equal(eventPhase(def, at(2027, 1, 2, 23)), 'active');
  assert.equal(eventPhase(def, at(2027, 1, 3, 0)), 'ended');
  assert.equal(resolveSpecialEvent([def], at(2026, 12, 20)), null);
  assert.equal(resolveSpecialEvent([def], at(2026, 12, 22)).phase, 'teaser');
  assert.equal(resolveSpecialEvent([def], at(2026, 12, 25)).phase, 'active');
  assert.match(eventCountdownLabel(def, at(2026, 12, 25)), /^ENDS IN /);
  assert.match(eventCountdownLabel(def, at(2026, 12, 22)), /^STARTS IN /);
});

test('legacy weekly save migrates: emblems kept, tokens convert once', () => {
  const legacy = { weekKey: '2026-12-14', tokens: 12, shopClaims: { ev_gems: 1 }, emblems: ['emblem_pinata_26'] };
  const { state, conversions } = migrateSpecialEventState(legacy);
  assert.deepEqual(state.emblems, ['emblem_pinata_26']);
  assert.equal(state.active, null);
  assert.deepEqual(conversions, [{ eventId: 'legacy_weekly', tokens: 12 }]);
  const again = migrateSpecialEventState(state);
  assert.deepEqual(again.conversions, [], 'no double conversion');
  assert.deepEqual(again.state.emblems, ['emblem_pinata_26']);
});

test('missions: counters only while active, claim pays tokens, daily cap holds', () => {
  const now = at(2026, 12, 25);
  const { state, resolved } = ensureSpecialEventState(null, [def], now, coinValue);
  assert.equal(resolved.phase, 'active');
  assert.equal(state.active.eventId, def.id);
  assert.deepEqual(recordEventCounter(state, def, 'defeats', 4, now), []);
  const done = recordEventCounter(state, def, 'defeats', 1, now);
  assert.equal(done.length, 1);
  assert.equal(missionProgress(state, def)[0].claimable, true);
  const r = claimEventMission(state, def, 'm_def', now);
  assert.deepEqual([r.ok, r.tokens, r.balance], [true, 10, 10]);
  assert.equal(claimEventMission(state, def, 'm_def', now).reason, 'claimed');
  // boss mission 15 would exceed daily cap 24 (10 already earned)
  recordEventCounter(state, def, 'bossWins', 1, now);
  assert.equal(claimEventMission(state, def, 'm_boss', now).reason, 'daily-cap');
  const tomorrow = now + DAY;
  assert.equal(claimEventMission(state, def, 'm_boss', tomorrow).ok, true);
  assert.equal(state.active.tokens, 25);
  // counters frozen after end
  assert.deepEqual(recordEventCounter(state, def, 'defeats', 5, at(2027, 1, 5)), []);
});

test('shop: skin + emblem permanent, limits and balance enforced', () => {
  const now = at(2026, 12, 25);
  const { state } = ensureSpecialEventState(null, [def], now, coinValue);
  state.active.tokens = 40;
  const buy = buyEventShopItem(state, def, 'skin', now, { ownedSkins: ['classic'] });
  assert.equal(buy.ok, true);
  assert.equal(buy.item.skinId, 'santa');
  assert.deepEqual(state.grantedSkins, ['santa']);
  assert.equal(buyEventShopItem(state, def, 'skin', now, { ownedSkins: ['classic', 'santa'] }).reason, 'owned');
  assert.equal(buyEventShopItem(state, def, 'emblem', now).ok, true);
  assert.deepEqual(state.emblems, ['emblem_frost']);
  assert.equal(state.active.tokens, 10);
  assert.equal(buyEventShopItem(state, def, 'coins', now).ok, true);
  assert.equal(buyEventShopItem(state, def, 'coins', now).reason, 'insufficient');
  const rows = shopItemState(state, def, { ownedSkins: ['santa'] });
  assert.equal(rows.find((r) => r.id === 'skin').owned, true);
});

test('expiry: leftover tokens convert to coins, skin/emblem survive, banner off', () => {
  const now = at(2026, 12, 25);
  const { state } = ensureSpecialEventState(null, [def], now, coinValue);
  state.active.tokens = 7;
  state.grantedSkins = ['santa'];
  state.emblems = ['emblem_frost'];
  const after = ensureSpecialEventState(state, [def], at(2027, 1, 3), coinValue);
  assert.equal(after.resolved, null);
  assert.equal(after.state.active, null);
  assert.deepEqual(after.conversions, [{ eventId: def.id, tokens: 7, coins: 700 }]);
  assert.deepEqual(after.state.grantedSkins, ['santa']);
  assert.deepEqual(after.state.emblems, ['emblem_frost']);
  assert.equal(after.state.archive[def.id].tokensConverted, 7);
  // re-ensure does not convert twice
  const again = ensureSpecialEventState(after.state, [def], at(2027, 1, 4), coinValue);
  assert.deepEqual(again.conversions, []);
});

test('costume resolution: byIdx > byGroup > default, fallback null', () => {
  assert.equal(costumeForEnemy(def, { idx: 9, name: 'Monkey', group: 1 }).emoji, '[[ico:banana]]');
  assert.equal(costumeForEnemy(def, { idx: 11, name: 'X', group: 2 }).src, '/fx/hat.webp');
  assert.equal(costumeForEnemy(def, { idx: 0, name: 'Dummy', group: 0 }).emoji, '[[ico:gift]]');
  assert.equal(costumeForEnemy({ costumes: {} }, { idx: 0 }), null);
  assert.equal(costumeForEnemy(null, { idx: 0 }), null);
  const c = costumeForEnemy(def, { idx: 0, group: 0 });
  assert.deepEqual([c.anchor.x, c.anchor.y, c.scale], [0, 0, 0.45]);
});

test('test event window synthesizes around now and validates', () => {
  const now = at(2026, 12, 18);
  const t = testEventDefinition(now);
  assert.equal(eventPhase(t, now), 'active');
  assert.deepEqual(validateEventDefinition(t), []);
  assert.ok(t.shop.some((i) => i.kind === 'skin'));
  assert.ok(t.boss && t.stages.length >= 1 && t.missions.length >= 4);
});

test('default state shape is save-safe', () => {
  const s = defaultSpecialEventState();
  assert.deepEqual(JSON.parse(JSON.stringify(s)), s);
});
