// Pure Auto-Farm, Grudge ("Read the Foe"), and previous-stage farming rules.
// Zero DOM dependencies so gameEngine.js and Node tests share identical math.

export const AUTO_MODES = ['off', 'advance', 'farm'];

export function normalizeAutoMode(autoMode, legacyAutoAdvance) {
  if (AUTO_MODES.includes(autoMode)) return autoMode;
  if (legacyAutoAdvance === true) return 'advance';
  return 'off';
}

export function nextAutoMode(current) {
  const mode = AUTO_MODES.includes(current) ? current : 'off';
  const idx = AUTO_MODES.indexOf(mode);
  return AUTO_MODES[(idx + 1) % AUTO_MODES.length];
}

export function autoModeMeta(mode) {
  if (mode === 'advance') {
    return {
      label: 'ADVANCE',
      shortLabel: 'ADVANCE',
      toast: '⚡ Auto-Advance ON — advances to next stage on win.',
    };
  }
  if (mode === 'farm') {
    return {
      label: 'FARM',
      shortLabel: 'FARM',
      toast: '🔁 Auto-Farm ON — loops current stage on win for coins!',
    };
  }
  return {
    label: 'OFF',
    shortLabel: 'OFF',
    toast: 'Auto Battle OFF — manual control after fights.',
  };
}

export function resolveEndAutoAction({
  autoMode,
  win,
  isModeFight,
  isHard,
  isPractice,
  isFinale,
  hasPendingModal,
  canAdvance,
  canRetry,
} = {}) {
  if (!win || isModeFight || isPractice || isFinale || hasPendingModal) {
    return { action: 'none', delayMs: 0 };
  }
  if (autoMode === 'advance' && canAdvance) {
    return { action: 'next', delayMs: 1400 };
  }
  if (autoMode === 'farm' && !isHard && canRetry) {
    return { action: 'again', delayMs: 950 };
  }
  return { action: 'none', delayMs: 0 };
}

export const GRUDGE_MAX_STACKS = 3;
export const GRUDGE_DMG_PER_STACK = 0.06;
export const GRUDGE_COIN_PER_STACK = 0.10;

export function grudgeKeyFor(enemy, { isModeFight = false, isHard = false, isPractice = false } = {}) {
  if (!enemy || isModeFight || isHard || isPractice) return null;
  if (enemy.world != null && enemy.wslot != null) {
    return 'w:' + enemy.world + ':' + enemy.wslot;
  }
  if (typeof enemy.idx === 'number' && enemy.idx >= 0) {
    return 'c:' + enemy.idx;
  }
  return null;
}

export function sanitizeGrudge(raw) {
  if (
    raw &&
    typeof raw === 'object' &&
    typeof raw.key === 'string' &&
    raw.key.length > 0 &&
    typeof raw.stacks === 'number' &&
    raw.stacks >= 1
  ) {
    return {
      key: raw.key,
      stacks: Math.min(GRUDGE_MAX_STACKS, Math.floor(raw.stacks)),
    };
  }
  return null;
}

export function recordGrudgeLoss(grudge, key) {
  const cur = sanitizeGrudge(grudge);
  if (!key) return cur;
  if (cur && cur.key === key) {
    return { key, stacks: Math.min(GRUDGE_MAX_STACKS, cur.stacks + 1) };
  }
  return { key, stacks: 1 };
}

export function recordGrudgeWin(grudge, key) {
  const cur = sanitizeGrudge(grudge);
  if (cur && key && cur.key === key) return null;
  return cur;
}

export function grudgeBonusFor(grudge, key) {
  const cur = sanitizeGrudge(grudge);
  const stacks = cur && key && cur.key === key ? cur.stacks : 0;
  return {
    stacks,
    dmgMult: 1 + stacks * GRUDGE_DMG_PER_STACK,
    coinMult: 1 + stacks * GRUDGE_COIN_PER_STACK,
    dmgPct: Math.round(stacks * GRUDGE_DMG_PER_STACK * 100),
    coinPct: Math.round(stacks * GRUDGE_COIN_PER_STACK * 100),
  };
}

export function previousFarmTargetFor({
  enemy,
  isModeFight = false,
  isHard = false,
  defeatedSet = null,
  worldsDefeated = null,
} = {}) {
  if (!enemy || isModeFight || isHard) return null;
  if (enemy.world == null) {
    if (
      typeof enemy.idx === 'number' &&
      enemy.idx > 0 &&
      defeatedSet &&
      typeof defeatedSet.has === 'function' &&
      defeatedSet.has(enemy.idx - 1)
    ) {
      return { kind: 'campaign', idx: enemy.idx - 1 };
    }
    return null;
  }
  const wd = Array.isArray(worldsDefeated?.[enemy.world]) ? worldsDefeated[enemy.world] : [];
  if (enemy.wslot > 0 && wd.indexOf(enemy.wslot - 1) >= 0) {
    return { kind: 'world', world: enemy.world, slot: enemy.wslot - 1 };
  }
  return null;
}
