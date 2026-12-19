// Attribute Trials: Shadow-Fight-style gated challenges (pure logic, zero DOM).
// Entry is gated by ONE attribute's level (like equipment gates); the fight
// itself is level-bracket capped so over-levelling can't trivialise it.
// Daily featured attribute rotates; featured first-clear pays double gems.

export const TRIAL_ATTRS = [
  { id: 'power', name: 'Power', icon: '💪', cap: 80 },
  { id: 'speed', name: 'Speed', icon: '⚡', cap: 28 },
  { id: 'critChance', name: 'Crit Chance', icon: '🎯', cap: 35 },
  { id: 'combo', name: 'Combo', icon: '🔥', cap: 65 },
  { id: 'defense', name: 'Defense', icon: '🛡️', cap: 30 },
  { id: 'stun', name: 'Stun', icon: '💫', cap: 25 },
];

// tier: 1..5. reqFrac = fraction of the attribute cap required to enter.
// bracket = effective player level cap inside the fight.
export const TRIAL_TIERS = [
  { tier: 1, reqFrac: 0.15, bracket: 10, gems: 15, difficulty: 'normal' },
  { tier: 2, reqFrac: 0.35, bracket: 20, gems: 25, difficulty: 'hard' },
  { tier: 3, reqFrac: 0.55, bracket: 30, gems: 40, difficulty: 'hard' },
  { tier: 4, reqFrac: 0.75, bracket: 40, gems: 60, difficulty: 'brutal' },
  { tier: 5, reqFrac: 0.90, bracket: 50, gems: 90, difficulty: 'brutal' },
];

export function trialAttr(id) {
  return TRIAL_ATTRS.find((a) => a.id === id) || null;
}

export function trialReqLevel(attrId, tier) {
  const a = trialAttr(attrId);
  const t = TRIAL_TIERS[Math.max(0, Math.min(TRIAL_TIERS.length - 1, (tier | 0) - 1))];
  if (!a || !t) return 0;
  return Math.max(1, Math.ceil(a.cap * t.reqFrac));
}

export function defaultTrialState() {
  return { cleared: {}, featuredClaimedDate: '' };
}

export function ensureTrialState(raw) {
  const st = defaultTrialState();
  if (raw && typeof raw === 'object') {
    if (raw.cleared && typeof raw.cleared === 'object') {
      for (const a of TRIAL_ATTRS) {
        const v = raw.cleared[a.id] | 0;
        if (v > 0) st.cleared[a.id] = Math.min(TRIAL_TIERS.length, v);
      }
    }
    if (typeof raw.featuredClaimedDate === 'string') st.featuredClaimedDate = raw.featuredClaimedDate;
  }
  return st;
}

// Next uncleared tier for an attribute (1..5), or 0 when all cleared.
export function trialNextTier(state, attrId) {
  const done = (state && state.cleared && state.cleared[attrId]) | 0;
  return done >= TRIAL_TIERS.length ? 0 : done + 1;
}

// Featured attribute rotates daily by date key (YYYY-MM-DD), deterministic.
export function featuredTrialAttr(dateKey) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateKey || ''));
  const days = m ? Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000) : 0;
  return TRIAL_ATTRS[((days % TRIAL_ATTRS.length) + TRIAL_ATTRS.length) % TRIAL_ATTRS.length].id;
}

// Full view-model for one trial card.
export function trialCard(state, attrId, attrLevel, dateKey) {
  const a = trialAttr(attrId);
  const tier = trialNextTier(state, attrId);
  const featured = featuredTrialAttr(dateKey) === attrId;
  if (!a) return null;
  if (!tier) {
    return { attr: a, tier: 0, done: true, featured, req: 0, have: attrLevel | 0, unlocked: false, gems: 0, bracket: 50, difficulty: 'brutal' };
  }
  const t = TRIAL_TIERS[tier - 1];
  const req = trialReqLevel(attrId, tier);
  const have = Math.max(0, attrLevel | 0);
  const featuredBonus = featured && (!state || state.featuredClaimedDate !== dateKey);
  return {
    attr: a,
    tier,
    done: false,
    featured,
    featuredBonus,
    req,
    have,
    unlocked: have >= req,
    gems: t.gems * (featuredBonus ? 2 : 1),
    baseGems: t.gems,
    bracket: t.bracket,
    difficulty: t.difficulty,
  };
}

// Record a win. Returns gems actually granted (0 on repeat/no-op).
export function recordTrialWin(state, attrId, tier, dateKey) {
  const st = ensureTrialState(state);
  const card = trialCard(st, attrId, 9999, dateKey);
  if (!card || card.done || card.tier !== tier) return { state: st, gems: 0 };
  st.cleared[attrId] = tier;
  if (card.featuredBonus) st.featuredClaimedDate = String(dateKey || '');
  return { state: st, gems: card.gems };
}

// Deterministic foe pick from the defeated pool for attr+tier+date.
export function trialFoeIdx(attrId, tier, dateKey, pool) {
  const p = Array.isArray(pool) && pool.length ? pool : [1];
  const s = attrId + ':' + tier + ':' + String(dateKey || '');
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0;
  return p[h % p.length];
}
