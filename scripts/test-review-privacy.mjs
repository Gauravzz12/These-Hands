// In-app review policy + deletion helper guards.
import assert from 'node:assert';
import { reviewState, shouldAskReview, noteBossWinForReview, REVIEW_COOLDOWN_MS } from '../src/game/reviewPrompt.js';
import { deleteMyLeaderboardEntries, _setLbSessionForTest } from '../src/game/leaderboard.js';

let passed = 0;
const t = (name, fn) => Promise.resolve().then(fn).then(() => { passed++; console.log('ok -', name); });

const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

await t('review: needs 3 boss wins before first ask', async () => {
  const s = mem(); let launched = 0;
  for (let i = 0; i < 2; i++) {
    const r = await noteBossWinForReview({ storage: s, native: true, launch: async () => launched++ });
    assert.equal(r.asked, false);
  }
  const r = await noteBossWinForReview({ storage: s, native: true, launch: async () => launched++ });
  assert.equal(r.asked, true); assert.equal(launched, 1);
});

await t('review: 90-day cooldown + max asks', async () => {
  const now = Date.now();
  assert.equal(shouldAskReview({ bossWins: 9, asks: 1, lastAskAt: now - 1000 }, now), false);
  assert.equal(shouldAskReview({ bossWins: 9, asks: 1, lastAskAt: now - REVIEW_COOLDOWN_MS - 1 }, now), true);
  assert.equal(shouldAskReview({ bossWins: 99, asks: 3, lastAskAt: 0 }, now), false);
  assert.equal(shouldAskReview({ bossWins: 2, asks: 0, lastAskAt: 0 }, now), false);
});

await t('review: web never asks, wins still recorded', async () => {
  const s = mem();
  for (let i = 0; i < 5; i++) await noteBossWinForReview({ storage: s, native: false });
  assert.equal(reviewState(s).bossWins, 5);
  assert.equal(reviewState(s).asks, 0);
});

await t('deletion: leaderboard entries deleted both boards per week', async () => {
  const deleted = [];
  _setLbSessionForTest({
    user: { uid: 'u1' }, db: {},
    fb: { fsM: { doc: (db, ...path) => path.join('/'), deleteDoc: async (ref) => deleted.push(ref) } },
  });
  const r = await deleteMyLeaderboardEntries(['2026-12-21', '2026-12-14']);
  assert.equal(r.ok, true); assert.equal(r.deleted, 4);
  assert.ok(deleted.includes('leaderboards/2026-12-21_prize/entries/u1'));
  assert.ok(deleted.includes('leaderboards/2026-12-14_blitz/entries/u1'));
  _setLbSessionForTest(null);
});

await t('deletion: offline session fails closed honestly', async () => {
  _setLbSessionForTest(null);
  const r = await deleteMyLeaderboardEntries(['2026-12-21']);
  assert.equal(r.ok, false); assert.equal(r.reason, 'offline'); assert.equal(r.deleted, 0);
});

console.log(`\n${passed}/5 passed`);
