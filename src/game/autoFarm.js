// Pure Auto-Farm and previous-stage farming rules.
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
      toast: '[[ico:bolt]] Auto-Advance ON — advances to next stage on win.',
    };
  }
  if (mode === 'farm') {
    return {
      label: 'FARM',
      shortLabel: 'FARM',
      toast: '[[ico:repeat]] Auto-Farm ON — loops current stage on win for coins!',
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
