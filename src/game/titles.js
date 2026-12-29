// Leaderboard identity: stable #tag from uid, earned titles, custom
// title builder parts (adjective + noun + emblem) unlocked by feats.
// Pure logic; gameEngine owns UI/save, leaderboard.js owns transport.

export function tagForUid(uid) {
  const s = String(uid || 'local');
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return String(100 + ((h >>> 0) % 900));
}

export function displayHandle(name, uid) {
  return `${name} #${tagForUid(uid)}`;
}

// feats: { maxStage (1-based highest defeated), prizeBestFloor,
// tournamentWins, dragonKills, prestige, achievements, level }
export const EARNED_TITLES = [
  { id: 'rookie',    title: 'Rookie Slapper',      rarity: 'common',    test: () => true },
  { id: 'monkey',    title: 'Monkey Slayer',       rarity: 'rare',      test: (f) => f.maxStage >= 10 },
  { id: 'sumo',      title: 'Sumo Toppler',        rarity: 'rare',      test: (f) => f.maxStage >= 15 },
  { id: 'prize5',    title: 'Prize King',          rarity: 'epic',      test: (f) => f.prizeBestFloor >= 5 },
  { id: 'tourney',   title: 'Jackpot Roller',      rarity: 'epic',      test: (f) => f.plinkoJackpots >= 1 || f.tournamentWins >= 1 },
  { id: 'dragon',    title: 'Dragon Slayer',       rarity: 'legendary', test: (f) => f.maxStage >= 60 || f.dragonKills >= 1 },
  { id: 'ascendant', title: 'Ascendant',           rarity: 'legendary', test: (f) => f.prestige >= 1 },
];

export function normalizeFeats(raw = {}) {
  const n = (v) => Math.max(0, Math.floor(Number(v) || 0));
  return {
    maxStage: n(raw.maxStage), prizeBestFloor: n(raw.prizeBestFloor),
    plinkoJackpots: n(raw.plinkoJackpots), tournamentWins: n(raw.tournamentWins), dragonKills: n(raw.dragonKills),
    prestige: n(raw.prestige), achievements: n(raw.achievements), level: n(raw.level),
  };
}

export function highestEarnedTitle(feats) {
  const f = normalizeFeats(feats);
  let best = EARNED_TITLES[0];
  for (const t of EARNED_TITLES) if (t.test(f)) best = t;
  return best;
}

// Builder parts. unlock: feat predicate + hint shown when locked.
export const TITLE_ADJS = [
  { id: 'banana',   text: 'Banana',   rarity: 'common',    hint: 'Beat Monkey (#10)',   test: (f) => f.maxStage >= 10 },
  { id: 'honking',  text: 'Honking',  rarity: 'common',    hint: 'Beat Goose (#8)',     test: (f) => f.maxStage >= 8 },
  { id: 'golden',   text: 'Golden',   rarity: 'common',    hint: 'Always',              test: () => true },
  { id: 'prize',    text: 'Prize',    rarity: 'rare',      hint: 'Prize Floor 3',       test: (f) => f.prizeBestFloor >= 3 },
  { id: 'champion', text: 'Champion', rarity: 'epic',      hint: 'Vault Jackpot',       test: (f) => f.plinkoJackpots >= 1 || f.tournamentWins >= 1 },
  { id: 'dragon',   text: 'Dragon',   rarity: 'legendary', hint: 'Beat Dragon Lord',    test: (f) => f.maxStage >= 60 || f.dragonKills >= 1 },
  { id: 'ascended', text: 'Ascended', rarity: 'legendary', hint: 'Prestige once',       test: (f) => f.prestige >= 1 },
];
export const TITLE_NOUNS = [
  { id: 'slapper',  text: 'Slapper',  rarity: 'common',    hint: 'Always',              test: () => true },
  { id: 'peeler',   text: 'Peeler',   rarity: 'rare',      hint: 'Beat Monkey (#10)',   test: (f) => f.maxStage >= 10 },
  { id: 'honker',   text: 'Honker',   rarity: 'rare',      hint: 'Beat Goose (#8)',     test: (f) => f.maxStage >= 8 },
  { id: 'king',     text: 'King',     rarity: 'epic',      hint: 'Prize Floor 5',       test: (f) => f.prizeBestFloor >= 5 },
  { id: 'legend',   text: 'Legend',   rarity: 'epic',      hint: '25 achievements',     test: (f) => f.achievements >= 25 },
  { id: 'slayer',   text: 'Slayer',   rarity: 'legendary', hint: 'Beat Dragon Lord',    test: (f) => f.maxStage >= 60 || f.dragonKills >= 1 },
];
export const TITLE_EMBLEMS = [
  { id: 'hand',   icon: '[[ico:hand]]', rarity: 'common',    hint: 'Always',           test: () => true },
  { id: 'banana', icon: '[[ico:banana]]', rarity: 'rare',      hint: 'Beat Monkey',      test: (f) => f.maxStage >= 10 },
  { id: 'goose',  icon: '[[ico:goose]]', rarity: 'rare',      hint: 'Beat Goose',       test: (f) => f.maxStage >= 8 },
  { id: 'crown',  icon: '[[ico:crown]]', rarity: 'epic',      hint: 'Prize Floor 5',    test: (f) => f.prizeBestFloor >= 5 },
  { id: 'trophy', icon: '[[ico:trophy]]', rarity: 'epic',      hint: 'Vault Jackpot',    test: (f) => f.plinkoJackpots >= 1 || f.tournamentWins >= 1 },
  { id: 'dragon', icon: '[[ico:dragon]]', rarity: 'legendary', hint: 'Beat Dragon Lord', test: (f) => f.maxStage >= 60 || f.dragonKills >= 1 },
];

const byId = (list, id) => list.find((x) => x.id === id) || null;

export function unlockedParts(feats) {
  const f = normalizeFeats(feats);
  const pick = (list) => list.map((p) => ({ ...p, unlocked: !!p.test(f) }));
  return { adjs: pick(TITLE_ADJS), nouns: pick(TITLE_NOUNS), emblems: pick(TITLE_EMBLEMS) };
}

// Resolve a saved choice against feats; locked/unknown parts fall back to
// the highest earned title (package A default), emblem falls back to hand.
export function resolveTitleChoice(choice, feats) {
  const f = normalizeFeats(feats);
  const adj = choice && byId(TITLE_ADJS, choice.adj);
  const noun = choice && byId(TITLE_NOUNS, choice.noun);
  const emb = choice && byId(TITLE_EMBLEMS, choice.emblem);
  if (adj && noun && adj.test(f) && noun.test(f)) {
    const rarity = [adj.rarity, noun.rarity].includes('legendary') ? 'legendary'
      : [adj.rarity, noun.rarity].includes('epic') ? 'epic'
      : [adj.rarity, noun.rarity].includes('rare') ? 'rare' : 'common';
    return {
      title: `${adj.text} ${noun.text}`, rarity,
      emblem: emb && emb.test(f) ? emb.icon : '[[ico:hand]]',
      emblemId: emb && emb.test(f) ? emb.id : 'hand', custom: true,
    };
  }
  const earned = highestEarnedTitle(f);
  return {
    title: earned.title, rarity: earned.rarity,
    emblem: emb && emb.test(f) ? emb.icon : '[[ico:hand]]',
    emblemId: emb && emb.test(f) ? emb.id : 'hand', custom: false,
  };
}

// Sanitize a title/emblem coming back from Firestore (other players).
const TITLE_RE = /^[A-Za-z ]{3,28}$/;
export function sanitizeTitle(raw) {
  const s = String(raw || '').trim();
  return TITLE_RE.test(s) ? s : '';
}
export function sanitizeTitleEmblem(raw) {
  const e = byId(TITLE_EMBLEMS, String(raw || ''));
  return e ? e.id : '';
}
export function titleEmblemIcon(id) {
  const e = byId(TITLE_EMBLEMS, String(id || ''));
  return e ? e.icon : '';
}
