// Google Play In-App Review prompt policy.
//
// Natural point only: a boss / mini-boss / world-boss victory, after the
// victory card has had a moment on screen. Never incentivised, never
// gated on expected rating, never during a fight or over another flow.
// Google additionally enforces its own quota and may show nothing —
// that's expected and we never retry aggressively.
//
// Local gates (device-local, not in the save so reset doesn't re-spam):
//  - at least MIN_BOSS_WINS boss-tier wins recorded before first ask
//  - at most one ask per COOLDOWN_MS (90 days)
//  - at most MAX_ASKS asks ever on this device
export const REVIEW_KEY = 'thReviewPrompt.v1';
export const REVIEW_COOLDOWN_MS = 90 * 24 * 3600 * 1000;
export const REVIEW_MAX_ASKS = 3;
export const REVIEW_MIN_BOSS_WINS = 3;

export function reviewState(storage) {
  try {
    const raw = storage && storage.getItem ? storage.getItem(REVIEW_KEY) : null;
    const s = raw ? JSON.parse(raw) : null;
    if (s && typeof s === 'object') {
      return {
        bossWins: Math.max(0, Math.floor(Number(s.bossWins) || 0)),
        asks: Math.max(0, Math.floor(Number(s.asks) || 0)),
        lastAskAt: Math.max(0, Number(s.lastAskAt) || 0),
      };
    }
  } catch {}
  return { bossWins: 0, asks: 0, lastAskAt: 0 };
}

export function shouldAskReview(state, now = Date.now()) {
  if (!state) return false;
  if (state.bossWins < REVIEW_MIN_BOSS_WINS) return false;
  if (state.asks >= REVIEW_MAX_ASKS) return false;
  if (state.lastAskAt && now - state.lastAskAt < REVIEW_COOLDOWN_MS) return false;
  return true;
}

function saveState(storage, state) {
  try { if (storage && storage.setItem) storage.setItem(REVIEW_KEY, JSON.stringify(state)); } catch {}
}

let reviewPlugin = null;
async function getReviewPlugin() {
  if (reviewPlugin) return true;
  const { registerPlugin } = await import('@capacitor/core');
  reviewPlugin = registerPlugin('InAppReview');
  // Never return/await the Capacitor proxy (thenable trap) — boolean only.
  return true;
}

function isNative() {
  return !!(typeof window !== 'undefined' && window.Capacitor
    && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
}

// Call on a boss-tier victory. Records the win; asks only when the
// policy above allows. Fire-and-forget: every failure is silent.
export async function noteBossWinForReview({ storage, now = Date.now(), native = isNative(), launch } = {}) {
  const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
  const state = reviewState(store);
  state.bossWins += 1;
  const ask = native && shouldAskReview(state, now);
  if (ask) {
    state.asks += 1;
    state.lastAskAt = now;
  }
  saveState(store, state);
  if (!ask) return { asked: false, state };
  try {
    if (launch) {
      await launch();
    } else {
      await getReviewPlugin();
      await reviewPlugin.requestReview();
    }
  } catch {}
  return { asked: true, state };
}
