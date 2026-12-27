// Pure retention, calendar reset, daily/weekly quest, and streak-freeze helpers.
// Zero DOM dependencies so gameEngine.js and Node unit tests (scripts/test-resets.mjs)
// execute identical rollover and cap logic.

export const DAILY_CAPS = {
  refillBlitz: 3,
  refillPrize: 3,
  refillPlinko: 3,
  vaultDouble: 3,
  challengeRetry: 3,
  needCoinsAds: 3,
  needGemsAds: 3,
  chestDoubled: 1,
  questDoubled: 1,
  skinTrial: 1,
  finisherTrial: 1,
  // Stage-gem and Dragon-gem daily caps live ONLY in CONFIG.gems
  // (stageGemDailyMax / finalDragonDailyMax, config.js) — callers pass
  // that cap into grantCappedStageGems/stageGemsLeft explicitly.
};

// Monotonic calendar guard: a stored date/week key may only move FORWARD.
// Toggling the device clock backward across midnight/Monday must not
// reset daily/weekly state and re-open claimed rewards. ISO date keys
// (YYYY-MM-DD) compare correctly as strings.
export function isForwardKey(currentKey, storedKey) {
  if (!storedKey) return true;
  return String(currentKey || '') > String(storedKey);
}

// Grant up to `amount` gems from the daily stage-gem pool, consuming the
// shared counter. Returns the amount actually granted (0 when capped).
export function grantCappedStageGems(counters, amount, cap) {
  if (!counters || !(amount > 0) || !(cap > 0)) return 0;
  const used = typeof counters.stageGems === 'number' ? counters.stageGems : 0;
  const granted = Math.max(0, Math.min(Math.floor(amount), cap - used));
  counters.stageGems = used + granted;
  return granted;
}

// --- Offline Welcome-Back teaser: snooze + idempotent claim ---
// LATER snoozes the modal for a few hours (persisted on pendingOffline)
// instead of re-showing it on every hub entry / reload.
export const OFFLINE_SNOOZE_MS = 4 * 60 * 60 * 1000;
export function offlineSnoozeUntil(nowMs) {
  return (typeof nowMs === 'number' ? nowMs : 0) + OFFLINE_SNOOZE_MS;
}
export function isOfflineSnoozed(pending, nowMs) {
  return !!(pending && typeof pending.snoozedUntil === 'number' && pending.snoozedUntil > nowMs);
}
// Claim the 50% teaser exactly once. Returns coins to grant (0 if the
// pending reward is missing/already claimed, e.g. a duplicate ad callback).
export function claimOfflineTeaserOnce(pending) {
  if (!pending || !(pending.coins > 0) || pending.teaserClaimed || pending.claimedAt) return 0;
  pending.teaserClaimed = true;
  pending.claimedAt = Date.now();
  return Math.max(1, Math.floor(pending.coins * 0.5));
}

// Refresh a saved pendingOffline against CURRENT progression. The old boot
// path restored a saved pending verbatim and never recomputed it, so a
// teaser created at low level stayed frozen (same coins/duration) through
// hours of play and huge progression until claimed, and any new away time
// while it existed was discarded. This recomputes the amount from the
// accrued away seconds (stored + newly elapsed, capped) at the current
// per-second basis, never shrinking below the stored amount. Snooze /
// teaser / claim state is preserved, so claim idempotency is untouched.
export function refreshPendingOffline(pending, opts = {}) {
  if (!pending || !(pending.coins > 0)) return pending;
  const capSeconds = opts.capSeconds > 0 ? opts.capSeconds : 28800;
  const storedAway = Math.max(0, pending.away || 0);
  const extraAway = Math.max(0, opts.extraAwaySecs || 0);
  const away = Math.min(capSeconds, storedAway + extraAway);
  const boostedSecs = Math.min(away, Math.max(0, pending.boostedSecs || 0));
  const baseRate = opts.baseRatePerSec || 0;
  if (!(baseRate > 0)) return { ...pending, away: Math.floor(away), boostedSecs };
  const baseCoins = Math.floor(baseRate * away);
  const recomputed = Math.floor(baseRate * (away + boostedSecs));
  const coins = Math.max(Math.floor(pending.coins), recomputed);
  const keptBase = Math.max(baseCoins, coins - Math.floor(baseRate * boostedSecs));
  return {
    ...pending,
    coins,
    away: Math.floor(away),
    boostedSecs,
    baseCoins: keptBase,
    capCoins: keptBase * 2,
  };
}

export function stageGemsLeft(counters, cap) {
  if (!(cap > 0)) return 0;
  const used = (counters && typeof counters.stageGems === 'number') ? counters.stageGems : 0;
  return Math.max(0, cap - used);
}

export const STREAK_FREEZE_GEM_COST = 60;

export function localDateKey(baseDate = new Date(), offsetDays = 0) {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + (offsetDays || 0));
  return (
    d.getFullYear() +
    '-' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getDate()).padStart(2, '0')
  );
}

export function mondayKey(baseDate = new Date()) {
  const dow = baseDate.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
  const diffToMonday = dow === 0 ? -6 : 1 - dow;
  return localDateKey(baseDate, diffToMonday);
}

export function hashString32(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function seededPickList(seedStr, pool, count) {
  const list = pool.slice();
  let h = hashString32(seedStr) || 1;
  const out = [];
  const take = Math.min(count, list.length);
  while (out.length < take && list.length) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const idx = h % list.length;
    out.push(list.splice(idx, 1)[0]);
  }
  return out;
}

export function shouldIncludeBonusAdQuest(dateStr, adQuestBoardChance = 0.4) {
  const chance = typeof adQuestBoardChance === 'number' ? adQuestBoardChance : 0.4;
  if (chance <= 0) return false;
  if (chance >= 1) return true;
  const h = hashString32('adq-' + dateStr);
  return (h % 1000) / 1000 < chance;
}

export function genDailyQuestSet({ dateStr, poolIds, buildQuestFn, adQuestBoardChance = 0.4 }) {
  const gameplayIds = seededPickList('quests-' + dateStr, poolIds, 3);
  const quests = gameplayIds.map((id) => buildQuestFn(id, dateStr));
  if (shouldIncludeBonusAdQuest(dateStr, adQuestBoardChance)) {
    quests.push(buildQuestFn('watchAds', dateStr));
  }
  return quests;
}

export function defaultWeeklyCounters() {
  return {
    defeats: 0,
    bossKills: 0,
    crits: 0,
    slaps: 0,
    frenzies: 0,
    starClears: 0,
    specials: 0,
    hardClear: 0,
    worldKills: 0,
    battleCoins: 0,
    heavies: 0,
    watchAds: 0,
  };
}

// Bonus for claiming every weekly mission on the board.
export const WEEKLY_COMPLETION_GEMS = 30;

export function defaultWeekly() {
  return {
    weekKey: '',
    counters: defaultWeeklyCounters(),
    quests: [],
    claimed: [],
    completionClaimed: false,
    completionGems: WEEKLY_COMPLETION_GEMS,
  };
}

export const WEEKLY_MISSION_DEFS = [
  {
    id: 'defeats',
    label: (t) => `Defeat ${t} enemies this week`,
    targets: [90, 180, 300, 450],
    coinsMult: 3.5,
    gems: 8,
  },
  {
    id: 'bossKills',
    label: (t) => `Slay ${t} Bosses or Elites this week`,
    targets: [14, 28, 45, 70],
    coinsMult: 2.5,
    gems: 12,
  },
  {
    id: 'crits',
    label: (t) => `Land ${t} critical slaps this week`,
    targets: [250, 600, 1200, 2000],
    coinsMult: 3.0,
    gems: 8,
  },
  {
    id: 'slaps',
    label: (t) => `Land ${t} slaps this week`,
    targets: [800, 1800, 3200, 5000],
    coinsMult: 2.8,
    gems: 8,
  },
  {
    id: 'frenzies',
    label: (t) => `Trigger Frenzy ${t}× this week`,
    targets: [12, 24, 40, 60],
    coinsMult: 2.4,
    gems: 10,
  },
  {
    id: 'starClears',
    label: (t) => `Earn ≥2[[ico:star]] in ${t} battles this week`,
    targets: [18, 35, 55, 80],
    coinsMult: 2.6,
    gems: 12,
  },
  {
    id: 'specials',
    label: (t) => `Cast Special Skills ${t}× this week`,
    targets: [40, 90, 150, 220],
    coinsMult: 2.6,
    gems: 10,
  },
  {
    id: 'watchAds',
    label: (t) => `Watch ${t} rewarded ads this week`,
    targets: [12, 18, 24, 32],
    coinsMult: 2.6,
    gems: 12,
  },
];

// Weekly target tier from campaign progression at board generation.
// Bands recalibrated 2026-12-13: a first-week sprint can clear 15+
// stages in a day, so the old <10/<20/<35 bands (with the old targets)
// finished in a few days. New boards only — an existing board's
// targets never move mid-week.
export function weeklyTierFor(defeatedCount = 0) {
  const n = Math.max(0, defeatedCount | 0);
  return n < 15 ? 0 : n < 25 ? 1 : n < 40 ? 2 : 3;
}

// Round to two significant figures so scaled rewards read clean
// (182000 -> 180000, 1575 -> 1600) instead of raw products.
export function roundCleanCoins(n) {
  const v = Math.max(0, Number(n) || 0);
  if (v < 100) return Math.round(v);
  const step = Math.pow(10, Math.floor(Math.log10(v)) - 1);
  return Math.round(v / step) * step;
}

// Live weekly coin reward. A board generated at LV5 used to keep its
// ~5K coin rewards at LV20/stage 20, when one frontier KO pays 52K+
// bounty and one upgrade costs ~127K. The stored `coins` is now only
// a FLOOR; the paid/displayed amount scales at claim/display time
// from the strongest beaten enemy's bounty x the mission's coinsMult
// (2.4-3.5, i.e. roughly one meaningful upgrade per mission at
// frontier), partially tracking coinMult like the old formula did.
export function liveWeeklyCoins(mission, { bounty = 0, coinMult = 1 } = {}) {
  const floor = Math.max(0, Math.floor(Number(mission && mission.coins) || 0));
  const def = WEEKLY_MISSION_DEFS.find((d) => mission && d.id === mission.id);
  if (!def || !(bounty > 0)) return floor;
  const scaled = roundCleanCoins(bounty * def.coinsMult * Math.sqrt(Math.max(1, coinMult || 1)));
  return Math.max(floor, scaled);
}

export function buildWeeklyMissions(weekStr, { tier = 0, upgradeBasis = 300, coinMult = 1, bounty = 0 } = {}) {
  const safeTier = Math.max(0, Math.min(3, tier | 0));
  const rootCoin = Math.max(500, Math.round(upgradeBasis * Math.sqrt(Math.max(1, coinMult))));
  // Board is always 7 missions: 6 seeded gameplay missions + 1 guaranteed
  // rewarded-ads mission (inserted at a seeded position).
  const gameplayDefs = WEEKLY_MISSION_DEFS.filter((d) => d.id !== 'watchAds');
  const adsDef = WEEKLY_MISSION_DEFS.find((d) => d.id === 'watchAds');
  const ordered = seededPickList('weekly-' + weekStr, gameplayDefs, 6);
  const adsPos = hashString32('weekly-ads-' + weekStr) % (ordered.length + 1);
  ordered.splice(adsPos, 0, adsDef);
  return ordered.map((def) => {
    // Stored coins = floor at generation (bounty-scaled when the
    // caller knows the frontier, legacy upgrade-basis otherwise);
    // liveWeeklyCoins re-scales it upward as the player progresses.
    const floorCoins = bounty > 0
      ? Math.max(600, roundCleanCoins(bounty * def.coinsMult * Math.sqrt(Math.max(1, coinMult || 1))))
      : Math.max(600, Math.round(rootCoin * def.coinsMult));
    return {
      id: def.id,
      target: def.targets[safeTier],
      coins: floorCoins,
      gems: def.gems + safeTier * 2,
    };
  });
}

// One completed rewarded ad = +1 watchAds on BOTH the daily and weekly
// counters. Deliberately NOT gated on quests being unlocked: quests
// unlock by beating the Monkey (#10), and the defeat-screen 2x-damage
// ad a player takes while stuck on that very fight must still count
// once the boards unlock later that day/week. The engine calls this
// exactly once per completed ad from the central playRewardedAd
// callback; failed/abandoned ads never reach it.
export function recordRewardedAdWatch(daily, weekly) {
  const bump = (board) => {
    if (!board) return 0;
    if (!board.counters || typeof board.counters !== 'object') board.counters = {};
    const next = (typeof board.counters.watchAds === 'number' ? board.counters.watchAds : 0) + 1;
    board.counters.watchAds = next;
    return next;
  };
  return { daily: bump(daily), weekly: bump(weekly) };
}

// What tapping the locked Offline Miner should do. Tapping it must
// NEVER start an ad directly: 'offer_ad' means show a disclosed
// choice first (watch an ad for a few gems toward the price, or
// cancel), 'capped' means the daily need-gems ad allowance is used
// up so no ad may start at all, 'confirm_buy' means show a purchase
// confirmation, 'owned' means nothing to sell.
export function minerTapAction({ owned = false, gems = 0, price = 0, needGemsLeft = 0 } = {}) {
  if (owned) return 'owned';
  if (gems >= price) return 'confirm_buy';
  return needGemsLeft > 0 ? 'offer_ad' : 'capped';
}

export function dailyCounterLeft(counters, key, cap = DAILY_CAPS[key] || 1) {
  const used = (counters && typeof counters[key] === 'number') ? counters[key] : 0;
  return Math.max(0, cap - used);
}

export function consumeDailyCounter(counters, key, cap = DAILY_CAPS[key] || 1) {
  if (!counters) return false;
  const used = typeof counters[key] === 'number' ? counters[key] : 0;
  if (used >= cap) return false;
  counters[key] = used + 1;
  return true;
}

export function evaluateChestState(chest, todayStr, yesterdayStr, currentMondayStr) {
  const c = chest || {};
  const cycleDay = Math.max(0, Math.min(7, c.cycleDay | 0));
  const freeUsedThisWeek = !!(c.freeFreezeUsed && c.freezeWeek === currentMondayStr);
  const freeFreezeAvailable = !freeUsedThisWeek;

  if (c.lastClaim === todayStr) {
    return {
      claimed: true,
      day: cycleDay || 1,
      atRisk: false,
      savedDay: cycleDay || 1,
      nextSavedDay: ((cycleDay || 1) % 7) + 1,
      freeFreezeAvailable,
    };
  }
  if (c.lastClaim === yesterdayStr) {
    const nextDay = (cycleDay % 7) + 1;
    return {
      claimed: false,
      day: nextDay,
      atRisk: false,
      savedDay: cycleDay,
      nextSavedDay: nextDay,
      freeFreezeAvailable,
    };
  }
  if (c.lastClaim && cycleDay > 0 && cycleDay < 7) {
    return {
      claimed: false,
      day: 1,
      atRisk: true,
      savedDay: cycleDay,
      nextSavedDay: (cycleDay % 7) + 1,
      freeFreezeAvailable,
    };
  }
  if (c.lastClaim && cycleDay === 7) {
    // Completed 7-day cycle starts fresh Day 1 cleanly on next login without guilt
    return {
      claimed: false,
      day: 1,
      atRisk: false,
      savedDay: 0,
      nextSavedDay: 1,
      freeFreezeAvailable,
    };
  }
  return {
    claimed: false,
    day: 1,
    atRisk: false,
    savedDay: 0,
    nextSavedDay: 1,
    freeFreezeAvailable,
  };
}

export function applyStreakFreeze(chest, mode, yesterdayStr, currentMondayStr, currentGems = 0) {
  const nextChest = Object.assign({ lastClaim: '', cycleDay: 0, freezeWeek: '', freeFreezeUsed: false }, chest || {});
  const freeUsedThisWeek = !!(nextChest.freeFreezeUsed && nextChest.freezeWeek === currentMondayStr);

  if (mode === 'decline') {
    nextChest.cycleDay = 0;
    nextChest.lastClaim = '';
    return { ok: true, gemsSpent: 0, chest: nextChest };
  }
  if (mode === 'free') {
    if (freeUsedThisWeek || nextChest.cycleDay <= 0) return { ok: false, reason: 'unavailable', gemsSpent: 0, chest: nextChest };
    nextChest.freeFreezeUsed = true;
    nextChest.freezeWeek = currentMondayStr;
    nextChest.lastClaim = yesterdayStr;
    return { ok: true, gemsSpent: 0, chest: nextChest };
  }
  if (mode === 'ad') {
    if (nextChest.cycleDay <= 0) return { ok: false, reason: 'no_streak', gemsSpent: 0, chest: nextChest };
    nextChest.lastClaim = yesterdayStr;
    return { ok: true, gemsSpent: 0, chest: nextChest };
  }
  if (mode === 'gems') {
    if (nextChest.cycleDay <= 0) return { ok: false, reason: 'no_streak', gemsSpent: 0, chest: nextChest };
    if (currentGems < STREAK_FREEZE_GEM_COST) return { ok: false, reason: 'insufficient_gems', gemsSpent: 0, chest: nextChest };
    nextChest.lastClaim = yesterdayStr;
    return { ok: true, gemsSpent: STREAK_FREEZE_GEM_COST, chest: nextChest };
  }
  return { ok: false, reason: 'invalid_mode', gemsSpent: 0, chest: nextChest };
}


export const WEEKLY_BOARD_SIZE = 7;

// Legacy-board migration: boards saved before the guaranteed watchAds
// mission existed have 7 gameplay missions. Swap ONE gameplay mission
// for watchAds (keeping the board at 7) instead of appending an 8th.
// Prefers the last mission that is neither claimed nor completed, then
// the last unclaimed, then the last; the swapped slot's claimed flag is
// cleared so watchAds never inherits a free claim. Other missions and
// their progress/claims are untouched. Boards already containing
// watchAds (including already-migrated 8-boards) are left as-is;
// weeklyCompletionState lets those complete at 7 claimed.
export function ensureWatchAdsMission(weekly, adsQuest) {
  const w = weekly || {};
  const quests = Array.isArray(w.quests) ? w.quests : [];
  if (!adsQuest || quests.some((q) => q && q.id === 'watchAds')) return w;
  if (quests.length < WEEKLY_BOARD_SIZE) {
    w.quests = quests.concat([adsQuest]);
    return w;
  }
  const claimed = Array.isArray(w.claimed) ? w.claimed : [];
  const counters = w.counters || {};
  const isClaimed = (i) => claimed.indexOf(i) >= 0;
  const isDone = (i) => (counters[quests[i].id] || 0) >= (quests[i].target || Infinity);
  let swap = -1;
  for (let i = quests.length - 1; i >= 0 && swap < 0; i--) {
    if (!isClaimed(i) && !isDone(i)) swap = i;
  }
  for (let i = quests.length - 1; i >= 0 && swap < 0; i--) {
    if (!isClaimed(i)) swap = i;
  }
  if (swap < 0) swap = quests.length - 1;
  const next = quests.slice();
  next[swap] = adsQuest;
  w.quests = next;
  w.claimed = claimed.filter((i) => i !== swap);
  return w;
}

// Weekly completion bonus state. Complete = WEEKLY_BOARD_SIZE missions
// claimed (or every mission on a smaller board); a legacy 8-mission
// board therefore completes at 7 claimed, same as a fresh board.
// Claimable once per week until completionClaimed.
export function weeklyCompletionState(weekly) {
  const w = weekly || {};
  const quests = Array.isArray(w.quests) ? w.quests : [];
  const claimed = Array.isArray(w.claimed) ? w.claimed : [];
  const claimedCount = quests.filter((_, i) => claimed.indexOf(i) >= 0).length;
  const required = Math.min(WEEKLY_BOARD_SIZE, quests.length);
  const complete = quests.length > 0 && claimedCount >= required;
  const gems = Math.max(0, Math.floor(Number(w.completionGems) || WEEKLY_COMPLETION_GEMS));
  return {
    total: quests.length,
    required,
    claimedCount,
    complete,
    claimed: !!w.completionClaimed,
    claimable: complete && !w.completionClaimed,
    gems,
  };
}

// Completed-but-unclaimed weekly missions at rotation. The engine
// auto-grants these before replacing the board, so a Monday rollover
// can never silently delete earned coins/gems.
export function completedUnclaimedWeeklyMissions(weekly, liveOpts = {}) {
  const w = weekly || {};
  const counters = w.counters || {};
  const claimed = Array.isArray(w.claimed) ? w.claimed : [];
  const rewards = [];
  let coins = 0;
  let gems = 0;
  (Array.isArray(w.quests) ? w.quests : []).forEach((q, i) => {
    if (!q || claimed.indexOf(i) >= 0) return;
    if ((counters[q.id] || 0) < (q.target || Infinity)) return;
    const reward = {
      index: i,
      id: q.id,
      coins: liveWeeklyCoins(q, liveOpts),
      gems: Math.max(0, Math.floor(Number(q.gems) || 0)),
    };
    rewards.push(reward);
    coins += reward.coins;
    gems += reward.gems;
  });
  // Completion bonus auto-grants too when enough missions were completed
  // (claimed or auto-claimed above) and the bonus was never claimed.
  // Legacy 8-boards need only WEEKLY_BOARD_SIZE completed, like fresh 7s.
  const quests = Array.isArray(w.quests) ? w.quests : [];
  const completedCount = quests.filter(
    (q) => q && (counters[q.id] || 0) >= (q.target || Infinity)
  ).length;
  const allCompleted = quests.length > 0
    && completedCount >= Math.min(WEEKLY_BOARD_SIZE, quests.length);
  const completionGems = allCompleted && !w.completionClaimed
    ? Math.max(0, Math.floor(Number(w.completionGems) || WEEKLY_COMPLETION_GEMS))
    : 0;
  gems += completionGems;
  return { rewards, coins, gems, count: rewards.length, completionGems };
}

// Forward-only wall clock for timed boosts. `highWaterMs` is persisted;
// the engine adds real elapsed session time on top of its boot anchor, so
// setting the device clock back cannot freeze or extend a boost, and
// setting it forward then back cannot manufacture extra boost days.
export function monotonicNowMs(nowMs, highWaterMs = 0, sessionElapsedMs = 0, anchorMs = 0) {
  const now = Number(nowMs) || 0;
  const high = Number(highWaterMs) || 0;
  const anchored = (Number(anchorMs) || 0) + Math.max(0, Number(sessionElapsedMs) || 0);
  return Math.max(now, high, anchored);
}

export function extendBoostUntil(currentUntil, trustedNow, durationMs) {
  const base = Math.max(Number(trustedNow) || 0, Number(currentUntil) || 0);
  return base + Math.max(0, Number(durationMs) || 0);
}

// A trial that was entered (started) or whose 24h arm window elapsed is
// spent on load; an unused, unexpired arm survives a restart exactly once.
export function trialSurvivesLoad(trial, trustedNow) {
  if (!trial || typeof trial !== 'object' || !trial.id) return false;
  if (trial.started) return false;
  if (trial.expiresAt && Number(trustedNow) >= Number(trial.expiresAt)) return false;
  return true;
}
