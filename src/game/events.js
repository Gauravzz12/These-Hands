// Pure Phase B & Phase 4 mechanics: Star Milestones, Codex %, Dragon Ascension (Prestige-Lite),
// Street Brawl anomaly filtering, and Weekly Leaderboard state helpers.
// Special (occasional) events live in specialEvents.js.
// Zero DOM dependencies so gameEngine.js and Node unit tests run identical logic.

export const STAR_MILESTONES = [
  { stars: 30, gems: 15, label: '30★ Explorer' },
  { stars: 60, gems: 25, label: '60★ Brawler' },
  { stars: 90, gems: 40, label: '90★ Champion' },
  { stars: 120, gems: 60, label: '120★ Grandmaster' },
];

export const GEM_COIN_BOOST_COST = 200;

// Weekly leaderboard reward is QUALIFY-only (no rank-based payout):
// hit either target during a week and next week queues a flat gem
// reward + badge. Hub/modal copy must say exactly this.
export const WEEKLY_QUALIFY = { prizeFloor: 3, endlessWave: 5, blitzTier: 3, gems: 10 };
export const GEM_COIN_BOOST_DURATION_MS = 24 * 60 * 60 * 1000;

export const PRESTIGE_DMG_PER_RANK = 0.35;
export const PRESTIGE_COIN_PER_RANK = 0.25;
export const PRESTIGE_GEM_BONUS = 10;
export const PRESTIGE_ENEMY_HP_PER_RANK = 0.45;
export const PRESTIGE_ENEMY_ATK_PER_RANK = 0.30;
export const PRESTIGE_BOUNTY_PER_RANK = 0.50;

export function claimableStarMilestones(totalStars, claimedList = []) {
  const claimed = new Set(Array.isArray(claimedList) ? claimedList : []);
  return STAR_MILESTONES.filter((m) => totalStars >= m.stars && !claimed.has(m.stars));
}

export function codexCompletionStats(defeatedCount, totalCampaign = 60, worldsDefeated = [[], []]) {
  const safeDefeated = Math.max(0, Math.min(totalCampaign, defeatedCount | 0));
  const pct = Math.round((safeDefeated / Math.max(1, totalCampaign)) * 100);
  const w0 = Array.isArray(worldsDefeated && worldsDefeated[0]) ? worldsDefeated[0].length : 0;
  const w1 = Array.isArray(worldsDefeated && worldsDefeated[1]) ? worldsDefeated[1].length : 0;
  const worldsDone = Math.min(12, Math.max(0, w0 + w1));
  const totalPct = Math.round(((safeDefeated + worldsDone) / (totalCampaign + 12)) * 100);
  return {
    defeatedCount: safeDefeated,
    totalCampaign,
    pct,
    worldsDone,
    worldsTotal: 12,
    totalPct,
  };
}

export function prestigeBonusMults(prestigeCount = 0) {
  const p = Math.max(0, prestigeCount | 0);
  return {
    rank: p,
    dmgMult: 1 + p * PRESTIGE_DMG_PER_RANK,
    coinMult: 1 + p * PRESTIGE_COIN_PER_RANK,
    enemyHpMult: 1 + p * PRESTIGE_ENEMY_HP_PER_RANK,
    enemyAtkMult: 1 + p * PRESTIGE_ENEMY_ATK_PER_RANK,
    enemyBountyMult: 1 + p * PRESTIGE_BOUNTY_PER_RANK,
    gemBonus: PRESTIGE_GEM_BONUS,
  };
}

// Street Brawl anomalies are normal game flavour now — the old constant
// weekly event rotation was removed in favour of occasional special events
// (see specialEvents.js). This filter keeps anomaly picks fair: no berserk
// when a star scenario needs stuns, no storm without Precision Instinct.
export function eligibleAnomalies(pool, { needsStun = false, hasPrecision = true } = {}) {
  const src = Array.isArray(pool) && pool.length ? pool : ['pinata', 'sudden', 'storm', 'berserk'];
  const filtered = src.filter((id) => (!needsStun || id !== 'berserk') && (hasPrecision || id !== 'storm'));
  return filtered.length ? filtered : ['pinata'];
}

export function defaultWeeklyBoards() {
  return {
    weekKey: '',
    prizeFloor: 0,
    endlessWave: 0,
    blitzDmg: 0,
    blitzTier: 0,
    playerName: 'Golden Slapper',
    selectedEmblem: '',
    badges: [],
    claimedWeeks: [],
    pendingReward: null,
    pendingRewards: [],
    pendingSubmissions: [],
  };
}

function normalizePendingRewards(b) {
  const out = [];
  const seen = new Set();
  const add = (r) => {
    if (!r || typeof r !== 'object' || !r.weekKey || seen.has(r.weekKey)) return;
    seen.add(r.weekKey);
    out.push({
      weekKey: String(r.weekKey).slice(0, 10),
      gems: Math.max(0, Math.floor(Number(r.gems) || 0)),
      badgeId: String(r.badgeId || ('wb_' + r.weekKey)),
      prizeFloor: Math.max(0, Math.floor(Number(r.prizeFloor) || 0)),
      endlessWave: Math.max(0, Math.floor(Number(r.endlessWave) || 0)),
      blitzTier: Math.max(0, Math.floor(Number(r.blitzTier) || 0)),
    });
  };
  if (Array.isArray(b.pendingRewards)) b.pendingRewards.forEach(add);
  add(b.pendingReward);
  return out;
}

export function normalizeWeeklySubmissions(list) {
  const byKey = new Map();
  for (const raw of Array.isArray(list) ? list : []) {
    if (!raw || typeof raw !== 'object') continue;
    const board = raw.board === 'blitz' ? 'blitz' : raw.board === 'endless' ? 'endless' : 'prize';
    const weekKey = String(raw.weekKey || '').slice(0, 10);
    const score = Math.max(0, Math.floor(Number(raw.score) || 0));
    if (!weekKey || score < 1) continue;
    const key = weekKey + '_' + board;
    const prev = byKey.get(key);
    if (!prev || score >= prev.score) {
      byKey.set(key, {
        board,
        weekKey,
        score,
        tier: Math.max(0, Math.min(20, Math.floor(Number(raw.tier) || 0))),
        name: String(raw.name || 'Golden Slapper').slice(0, 18),
        prestigeCount: Math.max(0, Math.min(1000, Math.floor(Number(raw.prestigeCount) || 0))),
        emblem: String(raw.emblem || ''),
        title: String(raw.title || '').slice(0, 28),
        titleEmblem: String(raw.titleEmblem || ''),
      });
    }
  }
  return Array.from(byKey.values());
}

export function queueWeeklySubmission(boardsState, entry) {
  const b = boardsState || defaultWeeklyBoards();
  b.pendingSubmissions = normalizeWeeklySubmissions([...(b.pendingSubmissions || []), entry]);
  return b.pendingSubmissions;
}

export function removeWeeklySubmission(boardsState, entry) {
  const b = boardsState || defaultWeeklyBoards();
  const board = entry && entry.board === 'blitz' ? 'blitz' : (entry && entry.board === 'endless' ? 'endless' : 'prize');
  const weekKey = String((entry && entry.weekKey) || '').slice(0, 10);
  b.pendingSubmissions = normalizeWeeklySubmissions(b.pendingSubmissions)
    .filter((x) => !(x.board === board && x.weekKey === weekKey));
  return b.pendingSubmissions;
}

export function ensureWeeklyBoards(boardsState, currentWeekStr) {
  const b = Object.assign(defaultWeeklyBoards(), boardsState || {});
  b.badges = Array.isArray(b.badges) ? b.badges.slice() : [];
  b.claimedWeeks = Array.isArray(b.claimedWeeks) ? b.claimedWeeks.slice() : [];
  b.pendingRewards = normalizePendingRewards(b)
    .filter((r) => b.claimedWeeks.indexOf(r.weekKey) < 0);
  b.pendingReward = b.pendingRewards[0] || null;
  b.pendingSubmissions = normalizeWeeklySubmissions(b.pendingSubmissions);
  // Monotonic: an earlier weekKey (clock toggled back) never rotates, so
  // the +10 gem qualify reward cannot be re-earned for the same week.
  if (b.weekKey && String(currentWeekStr || '') > String(b.weekKey)) {
    const qualified = (b.prizeFloor || 0) >= WEEKLY_QUALIFY.prizeFloor || (b.endlessWave || 0) >= WEEKLY_QUALIFY.endlessWave || (b.blitzTier || 0) >= WEEKLY_QUALIFY.blitzTier;
    const alreadyClaimed = b.claimedWeeks.indexOf(b.weekKey) >= 0;
    const alreadyQueued = b.pendingRewards.some((r) => r.weekKey === b.weekKey);
    // Carry every unclaimed reward forward as a queue. Rotating again
    // appends the newly qualified week instead of overwriting the old one.
    if (qualified && !alreadyClaimed && !alreadyQueued) {
      b.pendingRewards.push({
        weekKey: b.weekKey,
        gems: WEEKLY_QUALIFY.gems,
        badgeId: 'wb_' + b.weekKey,
        prizeFloor: b.prizeFloor || 0,
        endlessWave: b.endlessWave || 0,
        blitzTier: b.blitzTier || 0,
      });
    }
    return {
      weekKey: currentWeekStr,
      prizeFloor: 0,
      endlessWave: 0,
      blitzDmg: 0,
      blitzTier: 0,
      playerName: b.playerName || 'Golden Slapper',
      selectedEmblem: typeof b.selectedEmblem === 'string' ? b.selectedEmblem : '',
      titleChoice: (b.titleChoice && typeof b.titleChoice === 'object') ? b.titleChoice : null,
      badges: b.badges,
      claimedWeeks: b.claimedWeeks,
      pendingReward: b.pendingRewards[0] || null,
      pendingRewards: b.pendingRewards,
      pendingSubmissions: b.pendingSubmissions,
      rotated: true,
    };
  }
  if (!b.weekKey) b.weekKey = currentWeekStr;
  return Object.assign(b, { rotated: false });
}
