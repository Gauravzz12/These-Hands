// Special Events framework — occasional, customized, finite events.
//
// HOW TO ADD A THEME LATER (one entry + art):
//   1. Add the event's hand skin to CONFIG.skins (eventOnly:true, price:null,
//      sprite:'/fx/skin-<id>.webp') and its emblem to EMBLEM_ICONS in
//      leaderboard.js (+ Firestore rules enum) if it has one.
//   2. Drop art in public/ (banner, costume overlays, boss sprite if any).
//   3. Append ONE definition object to SPECIAL_EVENTS below with real dates.
//      It activates by device date — no server, no other code changes.
//   4. Push the update BEFORE the start date. After `end`, tokens auto-convert
//      to coins, the banner disappears, skin/emblem stay forever.
//
// Definition schema:
// {
//   id, name, ico, tagline,
//   start: 'YYYY-MM-DD', end: 'YYYY-MM-DD'   // local dates, end inclusive
//   teaserDays: 3,                            // banner teaser before start
//   theme: { accent:'#hex', accent2:'#hex', banner:'/mode-cards/x.webp' },
//   costumes: {                               // overlay on enemy sprite
//     default: { emoji:'[[ico:hat]]' } | { src:'/fx/hat.webp' },
//     byIdx: { 9: {...} }, byName: {...}, byGroup: {...},
//     // overlay fields: anchor:{x:0,y:0.02} (x -0.5..0.5 of sprite width,
//     // y 0=top..1=feet), scale (fraction of sprite height), rotation (rad)
//   },
//   boss: { enemyIdx, name, ico, difficulty:'hard', hpMult, atkMult,
//           bountyFrontierMult, costume:{...} },        // optional
//   stages: [{ id, name, enemyIdx, difficulty, hpMult, bountyFrontierMult }],
//   missions: [{ id, ico, name, counter, target, tokens }],
//   shop: [{ id, ico, name, desc, cost, limit, kind, ...kindFields }],
//     kinds: skin{skinId} emblem{emblemId} gems{gems} coins{frontierMult}
//            boost{hours} finisherTrial{}
//   dailyTokenCap: 40,                        // optional earn cap per day
//   tokenCoinFrontierMult: 0.05,              // leftover token -> coins at end
// }
//
// Mission counters (generic hooks wired in gameEngine):
export const EVENT_COUNTERS = [
  'defeats',       // any enemy defeated (campaign/modes/worlds)
  'bossWins',      // event boss defeated
  'eventStageWins',
  'perfects',      // perfect slaps landed
  'dailyWins',     // Daily Challenge won
  'vaultPlays',    // Vault Arcade play consumed (Plinko/Mines/Crash/Dice)
  'prizeFloors',   // Prize Fight floor cleared
  'blitzTier3',    // Golden Blitz run reaching tier >= 3
  'anomalyWins',   // Street Brawl anomaly fight won
  'slaps',
  'crits',
];

// No live theme yet — events are added here when the game is ready for one.
export const SPECIAL_EVENTS = [];

// Dummy event for end-to-end verification. Only reachable via ?event=test on
// a non-production host (see gameEngine specialEventForceTest) — never active
// for players. Dates are synthesized around "now" when forced.
export const TEST_EVENT = {
  id: 'event_test',
  name: 'TEST FESTIVAL',
  ico: '[[ico:flask]]',
  tagline: 'Framework test event — not for players',
  start: '2000-01-01',
  end: '2000-01-07',
  teaserDays: 3,
  theme: { accent: '#7c3aed', accent2: '#06b6d4', banner: null },
  costumes: {
    default: { emoji: '[[ico:hat]]', anchor: { x: 0, y: 0.0 }, scale: 0.42 },
    byIdx: { 9: { emoji: '[[ico:banana]]', anchor: { x: 0.1, y: 0.02 }, scale: 0.4 } },
  },
  boss: {
    enemyIdx: 14, name: 'TEST BOSS', ico: '[[ico:flask]]', difficulty: 'hard',
    hpMult: 1.2, atkMult: 1.0, bountyFrontierMult: 2,
    costume: { emoji: '[[ico:crown]]', anchor: { x: 0, y: -0.02 }, scale: 0.5 },
  },
  stages: [
    { id: 'test_stage_1', name: 'TEST STAGE 1', enemyIdx: 4, difficulty: 'normal', bountyFrontierMult: 1 },
    { id: 'test_stage_2', name: 'TEST STAGE 2', enemyIdx: 9, difficulty: 'hard', bountyFrontierMult: 1.5 },
  ],
  missions: [
    { id: 'test_defeats', ico: '[[ico:glove]]', name: 'Defeat 5 enemies', counter: 'defeats', target: 5, tokens: 10 },
    { id: 'test_perfects', ico: '[[ico:target]]', name: 'Land 3 perfect slaps', counter: 'perfects', target: 3, tokens: 10 },
    { id: 'test_boss', ico: '[[ico:flask]]', name: 'Beat the Test Boss', counter: 'bossWins', target: 1, tokens: 15 },
    { id: 'test_vault', ico: '[[ico:slot]]', name: 'Play Vault Arcade 2×', counter: 'vaultPlays', target: 2, tokens: 8 },
    { id: 'test_daily', ico: '[[ico:sunrise]]', name: 'Win a Daily Challenge', counter: 'dailyWins', target: 1, tokens: 12 },
  ],
  shop: [
    { id: 'test_skin', ico: '[[ico:glove]]', name: 'Test Glove Skin', desc: 'Permanent event hand skin.', cost: 20, limit: 1, kind: 'skin', skinId: 'event_test' },
    { id: 'test_emblem', ico: '[[ico:flask]]', name: 'Test Emblem', desc: 'Permanent profile badge.', cost: 10, limit: 1, kind: 'emblem', emblemId: 'emblem_event_test' },
    { id: 'test_coins', ico: '[[ico:coin]]', name: 'Coin Crate', desc: 'Instant 4× Frontier coins.', cost: 6, limit: 3, kind: 'coins', frontierMult: 4 },
    { id: 'test_gems', ico: '[[ico:gem]]', name: 'Gem Stash', desc: 'Instant +15 gems.', cost: 8, limit: 2, kind: 'gems', gems: 15 },
    { id: 'test_boost', ico: '[[ico:bolt]]', name: '1h 2× Coin Overdrive', desc: '+1 hour of 2× coins.', cost: 5, limit: 2, kind: 'boost', hours: 1 },
  ],
  dailyTokenCap: 60,
  tokenCoinFrontierMult: 0.05,
};

const DAY_MS = 86400000;

function parseEventDate(v, endOfDay) {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  const s = String(v || '');
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (m) {
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return d.getTime() + (endOfDay ? DAY_MS : 0); // end date inclusive
  }
  const t = Date.parse(s);
  return Number.isFinite(t) ? t : NaN;
}

export function eventWindow(def) {
  return { startMs: parseEventDate(def && def.start, false), endMs: parseEventDate(def && def.end, true) };
}

// phase: 'upcoming' | 'teaser' | 'active' | 'ended' | 'invalid'
export function eventPhase(def, nowMs) {
  const { startMs, endMs } = eventWindow(def);
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) return 'invalid';
  const now = Number(nowMs) || 0;
  if (now >= endMs) return 'ended';
  if (now >= startMs) return 'active';
  const teaserMs = Math.max(0, Number(def.teaserDays) || 0) * DAY_MS;
  return startMs - now <= teaserMs ? 'teaser' : 'upcoming';
}

export function validateEventDefinition(def) {
  const errors = [];
  if (!def || typeof def !== 'object') return ['definition missing'];
  if (!def.id || typeof def.id !== 'string') errors.push('id required');
  if (!def.name) errors.push('name required');
  const { startMs, endMs } = eventWindow(def);
  if (!Number.isFinite(startMs)) errors.push('start invalid');
  if (!Number.isFinite(endMs)) errors.push('end invalid');
  if (Number.isFinite(startMs) && Number.isFinite(endMs) && endMs <= startMs) errors.push('end must be after start');
  const seen = new Set();
  for (const m of def.missions || []) {
    if (!m.id || seen.has('m:' + m.id)) errors.push('mission id missing/duplicate: ' + (m.id || '?'));
    seen.add('m:' + m.id);
    if (!EVENT_COUNTERS.includes(m.counter)) errors.push('mission ' + m.id + ' unknown counter ' + m.counter);
    if (!(m.target > 0)) errors.push('mission ' + m.id + ' target must be > 0');
    if (!(m.tokens > 0)) errors.push('mission ' + m.id + ' tokens must be > 0');
  }
  for (const it of def.shop || []) {
    if (!it.id || seen.has('s:' + it.id)) errors.push('shop id missing/duplicate: ' + (it.id || '?'));
    seen.add('s:' + it.id);
    if (!(it.cost > 0)) errors.push('shop ' + it.id + ' cost must be > 0');
    if (!['skin', 'emblem', 'gems', 'coins', 'boost', 'finisherTrial'].includes(it.kind)) errors.push('shop ' + it.id + ' unknown kind ' + it.kind);
    if (it.kind === 'skin' && !it.skinId) errors.push('shop ' + it.id + ' skinId required');
    if (it.kind === 'emblem' && !it.emblemId) errors.push('shop ' + it.id + ' emblemId required');
  }
  if (def.boss && !(Number.isInteger(def.boss.enemyIdx) && def.boss.enemyIdx >= 0)) errors.push('boss.enemyIdx required');
  for (const st of def.stages || []) {
    if (!st.id) errors.push('stage id required');
    if (!(Number.isInteger(st.enemyIdx) && st.enemyIdx >= 0)) errors.push('stage ' + (st.id || '?') + ' enemyIdx required');
  }
  return errors;
}

// Pick the event to surface now: active beats teaser; earliest wins ties.
export function resolveSpecialEvent(defs, nowMs) {
  let teaser = null;
  for (const def of defs || []) {
    const phase = eventPhase(def, nowMs);
    if (phase === 'active') return { def, phase };
    if (phase === 'teaser' && !teaser) teaser = { def, phase };
  }
  return teaser;
}

export function defaultSpecialEventState() {
  return {
    emblems: [],        // permanent, survives events + legacy migration
    grantedSkins: [],   // permanent record of event skins earned
    active: null,       // per-event progress (see freshActiveState)
    archive: {},        // eventId -> { endedAt, tokensConverted, coinsGranted }
    legacyMigrated: false,
  };
}

function freshActiveState(eventId, nowMs) {
  return {
    eventId,
    tokens: 0,
    earnedTotal: 0,
    counters: {},
    missionsClaimed: {},
    shopClaims: {},
    dailyEarned: { dateKey: '', amount: 0 },
    startedAt: nowMs || 0,
  };
}

function cleanStrList(v) {
  return Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === 'string' && x))] : [];
}

function normalizeActive(a) {
  if (!a || typeof a !== 'object' || !a.eventId) return null;
  const out = freshActiveState(String(a.eventId), Number(a.startedAt) || 0);
  out.tokens = Math.max(0, Math.floor(Number(a.tokens) || 0));
  out.earnedTotal = Math.max(0, Math.floor(Number(a.earnedTotal) || 0));
  if (a.counters && typeof a.counters === 'object') {
    for (const k of EVENT_COUNTERS) out.counters[k] = Math.max(0, Math.floor(Number(a.counters[k]) || 0));
  }
  if (a.missionsClaimed && typeof a.missionsClaimed === 'object') out.missionsClaimed = { ...a.missionsClaimed };
  if (a.shopClaims && typeof a.shopClaims === 'object') {
    for (const [k, v] of Object.entries(a.shopClaims)) out.shopClaims[k] = Math.max(0, Math.floor(Number(v) || 0));
  }
  if (a.dailyEarned && typeof a.dailyEarned === 'object') {
    out.dailyEarned = { dateKey: String(a.dailyEarned.dateKey || ''), amount: Math.max(0, Math.floor(Number(a.dailyEarned.amount) || 0)) };
  }
  return out;
}

// Migrate any prior save shape:
//  - legacy weekly rotation { weekKey, tokens, shopClaims, emblems }:
//    emblems kept forever; leftover weekly tokens convert to coins once
//    (returned in conversions so the engine can grant + toast).
//  - current shape: normalized in place.
export function migrateSpecialEventState(saved) {
  const state = defaultSpecialEventState();
  const conversions = [];
  if (!saved || typeof saved !== 'object') return { state, conversions };
  state.emblems = cleanStrList(saved.emblems);
  state.grantedSkins = cleanStrList(saved.grantedSkins);
  if (saved.archive && typeof saved.archive === 'object') state.archive = { ...saved.archive };
  state.active = normalizeActive(saved.active);
  const isLegacy = !saved.legacyMigrated && ('weekKey' in saved || (!saved.active && ('tokens' in saved || 'shopClaims' in saved)));
  if (isLegacy) {
    const legacyTokens = Math.max(0, Math.floor(Number(saved.tokens) || 0));
    if (legacyTokens > 0) conversions.push({ eventId: 'legacy_weekly', tokens: legacyTokens });
  }
  state.legacyMigrated = true;
  return { state, conversions };
}

// Ensure state matches the currently-resolved event. Finalizes (token ->
// coin conversion) any stored event that has ended or been superseded.
// coinValueFor(def|null, tokens) -> coins, supplied by engine (frontier-scaled).
export function ensureSpecialEventState(saved, defs, nowMs, coinValueFor) {
  const { state, conversions } = migrateSpecialEventState(saved);
  const resolved = resolveSpecialEvent(defs, nowMs);
  const finalize = (active) => {
    if (!active) return;
    const def = (defs || []).find((d) => d.id === active.eventId) || null;
    const coins = active.tokens > 0 && coinValueFor ? Math.max(0, Math.floor(coinValueFor(def, active.tokens) || 0)) : 0;
    if (active.tokens > 0) conversions.push({ eventId: active.eventId, tokens: active.tokens, coins });
    state.archive[active.eventId] = { endedAt: nowMs || 0, tokensConverted: active.tokens, coinsGranted: coins };
  };
  if (state.active) {
    const curDef = (defs || []).find((d) => d.id === state.active.eventId);
    const stillActive = curDef && eventPhase(curDef, nowMs) === 'active';
    const superseded = resolved && resolved.phase === 'active' && resolved.def.id !== state.active.eventId;
    if (!stillActive || superseded) {
      finalize(state.active);
      state.active = null;
    }
  }
  if (resolved && resolved.phase === 'active' && !state.active && !state.archive[resolved.def.id]) {
    state.active = freshActiveState(resolved.def.id, nowMs);
  }
  return { state, resolved, conversions };
}

function localDateKeyOf(nowMs) {
  const d = new Date(nowMs || Date.now());
  const p = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

// Record a generic counter. Only counts while the event is active.
// Returns missions that became complete (unclaimed) from this increment.
export function recordEventCounter(state, def, counter, amount, nowMs) {
  if (!state || !state.active || !def || state.active.eventId !== def.id) return [];
  if (eventPhase(def, nowMs) !== 'active') return [];
  if (!EVENT_COUNTERS.includes(counter)) return [];
  const amt = Math.max(0, Math.floor(Number(amount) || 0));
  if (!amt) return [];
  const before = state.active.counters[counter] || 0;
  state.active.counters[counter] = before + amt;
  return (def.missions || []).filter((m) =>
    m.counter === counter && !state.active.missionsClaimed[m.id] &&
    before < m.target && state.active.counters[counter] >= m.target);
}

export function missionProgress(state, def) {
  const a = state && state.active;
  return (def && def.missions || []).map((m) => {
    const progress = a && a.eventId === def.id ? Math.min(m.target, a.counters[m.counter] || 0) : 0;
    const claimed = !!(a && a.missionsClaimed[m.id]);
    return { ...m, progress, claimed, complete: progress >= m.target, claimable: progress >= m.target && !claimed };
  });
}

// Claim a completed mission's tokens. Respects dailyTokenCap: if today's
// cap would be exceeded the claim is refused (mission stays claimable).
export function claimEventMission(state, def, missionId, nowMs) {
  if (!state || !state.active || !def || state.active.eventId !== def.id) return { ok: false, reason: 'no-event' };
  if (eventPhase(def, nowMs) !== 'active') return { ok: false, reason: 'not-active' };
  const m = (def.missions || []).find((x) => x.id === missionId);
  if (!m) return { ok: false, reason: 'unknown-mission' };
  if (state.active.missionsClaimed[m.id]) return { ok: false, reason: 'claimed' };
  if ((state.active.counters[m.counter] || 0) < m.target) return { ok: false, reason: 'incomplete' };
  const cap = Number(def.dailyTokenCap) || 0;
  const today = localDateKeyOf(nowMs);
  if (!state.active.dailyEarned.dateKey || today > state.active.dailyEarned.dateKey) {
    state.active.dailyEarned = { dateKey: today, amount: 0 };
  }
  if (cap > 0 && state.active.dailyEarned.amount + m.tokens > cap) return { ok: false, reason: 'daily-cap' };
  state.active.missionsClaimed[m.id] = true;
  state.active.tokens += m.tokens;
  state.active.earnedTotal += m.tokens;
  state.active.dailyEarned.amount += m.tokens;
  return { ok: true, tokens: m.tokens, balance: state.active.tokens };
}

// Buy a shop item with tokens. Pure: returns a reward descriptor for the
// engine to apply (coins/gems/boost/skin/emblem/finisherTrial). Skin and
// emblem ownership is recorded here so it survives the event ending.
export function buyEventShopItem(state, def, itemId, nowMs, opts = {}) {
  if (!state || !state.active || !def || state.active.eventId !== def.id) return { ok: false, reason: 'no-event' };
  if (eventPhase(def, nowMs) !== 'active') return { ok: false, reason: 'not-active' };
  const it = (def.shop || []).find((x) => x.id === itemId);
  if (!it) return { ok: false, reason: 'unknown-item' };
  const bought = state.active.shopClaims[it.id] || 0;
  const ownedSkins = opts.ownedSkins || [];
  if (it.kind === 'skin' && (state.grantedSkins.includes(it.skinId) || ownedSkins.includes(it.skinId))) {
    return { ok: false, reason: 'owned' };
  }
  if (it.kind === 'emblem' && state.emblems.includes(it.emblemId)) return { ok: false, reason: 'owned' };
  if (it.kind === 'finisherTrial' && opts.canArmFinisherTrial === false) return { ok: false, reason: 'unavailable' };
  const lim = it.limit != null ? Math.max(0, Math.floor(Number(it.limit) || 0)) : 1;
  if (bought >= lim) return { ok: false, reason: 'sold-out' };
  if (state.active.tokens < it.cost) return { ok: false, reason: 'insufficient' };
  state.active.tokens -= it.cost;
  state.active.shopClaims[it.id] = bought + 1;
  if (it.kind === 'skin' && !state.grantedSkins.includes(it.skinId)) state.grantedSkins.push(it.skinId);
  if (it.kind === 'emblem' && !state.emblems.includes(it.emblemId)) state.emblems.push(it.emblemId);
  return { ok: true, item: it, balance: state.active.tokens };
}

export function shopItemState(state, def, opts = {}) {
  const a = state && state.active;
  const grantedSkins = (state && Array.isArray(state.grantedSkins)) ? state.grantedSkins : [];
  const emblems = (state && Array.isArray(state.emblems)) ? state.emblems : [];
  const ownedSkins = opts.ownedSkins || [];
  return (def && def.shop || []).map((it) => {
    const bought = a && a.eventId === def.id ? (a.shopClaims[it.id] || 0) : 0;
    const owned = (it.kind === 'skin' && (grantedSkins.includes(it.skinId) || ownedSkins.includes(it.skinId))) ||
      (it.kind === 'emblem' && emblems.includes(it.emblemId));
    const lim = it.limit != null ? Math.max(0, Math.floor(Number(it.limit) || 0)) : 1;
    const unavailable = it.kind === 'finisherTrial' && opts.canArmFinisherTrial === false;
    const capped = owned || unavailable || bought >= lim;
    const tokens = a && a.eventId === def.id ? a.tokens : 0;
    return { ...it, bought, owned, capped, affordable: !capped && tokens >= it.cost };
  });
}

// Costume overlay for an enemy: byIdx > byName > byGroup > default > null.
export function costumeForEnemy(def, enemy) {
  const c = def && def.costumes;
  if (!c || !enemy) return null;
  const pick = (c.byIdx && c.byIdx[enemy.idx]) ||
    (c.byName && c.byName[enemy.name]) ||
    (c.byGroup && c.byGroup[enemy.group]) ||
    c.default || null;
  if (!pick || (!pick.emoji && !pick.src)) return null;
  return {
    emoji: pick.emoji || null,
    src: pick.src || null,
    anchor: { x: Number(pick.anchor && pick.anchor.x) || 0, y: pick.anchor && typeof pick.anchor.y === 'number' ? pick.anchor.y : 0.02 },
    scale: Number(pick.scale) > 0 ? Number(pick.scale) : 0.42,
    rotation: Number(pick.rotation) || 0,
  };
}

export function eventCountdownLabel(def, nowMs) {
  const phase = eventPhase(def, nowMs);
  const { startMs, endMs } = eventWindow(def);
  const fmt = (ms) => {
    const sec = Math.max(0, Math.floor(ms / 1000));
    const d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600), m = Math.floor((sec % 3600) / 60);
    if (d > 0) return d + 'd ' + h + 'h';
    if (h > 0) return h + 'h ' + m + 'm';
    return Math.max(1, m) + 'm';
  };
  if (phase === 'active') return 'ENDS IN ' + fmt(endMs - nowMs);
  if (phase === 'teaser') return 'STARTS IN ' + fmt(startMs - nowMs);
  return '';
}

// Test event with a window synthesized around now (forced test mode only).
export function testEventDefinition(nowMs) {
  const p = (n) => String(n).padStart(2, '0');
  const key = (ms) => { const d = new Date(ms); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
  return { ...TEST_EVENT, start: key(nowMs - DAY_MS), end: key(nowMs + 6 * DAY_MS) };
}
