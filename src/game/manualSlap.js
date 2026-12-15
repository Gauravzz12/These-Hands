// Manual slap core (pure logic, zero DOM). Auto-slap is OFF by default for
// new players; each hand cools down for the current slap interval, so
// multi-tap does nothing until that hand is ready again.
export const PERFECT_WINDOW_SEC = 0.12;
export const AUTO_UNLOCK_STAGE_IDX = 9; // clear Monkey (#10)

export function autoSlapUnlocked(defeated) {
  if (!defeated) return false;
  if (typeof defeated.has === 'function') return defeated.has(AUTO_UNLOCK_STAGE_IDX);
  return Array.isArray(defeated) && defeated.includes(AUTO_UNLOCK_STAGE_IDX);
}

// Which hands may slap right now. forceLeftHand/forceOneHand are Daily
// Challenge / Prize / Tournament conditions; secondHand is the skill.
export function availableHands({ secondHand = false, forceOneHand = false, forceLeftHand = false } = {}) {
  if (forceLeftHand) return ['L'];
  if (forceOneHand || !secondHand) return ['R'];
  return ['L', 'R'];
}

// state: { readyAt: {L:number,R:number}, lastHand: 'L'|'R'|null, usedHands:Set|array }
export function tryManualSlap(state, hand, now, interval, opts = {}) {
  const hands = availableHands(opts);
  if (!hands.includes(hand)) return { ok: false, reason: 'hand-locked' };
  const readyAt = (state.readyAt && state.readyAt[hand]) || 0;
  if (now < readyAt) return { ok: false, reason: 'cooldown', wait: readyAt - now };
  const perfect = readyAt > 0 && now - readyAt <= PERFECT_WINDOW_SEC;
  const alternating = hands.length > 1 && state.lastHand != null && state.lastHand !== hand;
  const comboAdvance = hands.length === 1 || state.lastHand == null || alternating;
  state.readyAt = state.readyAt || { L: 0, R: 0 };
  state.readyAt[hand] = now + Math.max(0.2, Number(interval) || 0.8);
  state.lastHand = hand;
  return { ok: true, perfect, alternating, comboAdvance, extraCombo: perfect ? 1 : 0 };
}

// Auto mode combo cap is half the manual cap (idle convenience, manual faster).
export function effectiveComboCap(comboMax, autoSlap) {
  const cap = Math.max(1, Math.floor(Number(comboMax) || 1));
  return autoSlap ? Math.max(1, Math.floor(cap / 2)) : cap;
}

// Old saves (any progress, no saved preference) keep auto available/default
// so existing players are not forced into manual mid-progression.
export function resolveAutoSlapDefault(saved) {
  if (saved && typeof saved.autoSlap === 'boolean') return saved.autoSlap;
  const progressed = !!saved && ((saved.kills || 0) > 0 || (Array.isArray(saved.defeated) && saved.defeated.length > 0));
  return progressed;
}
