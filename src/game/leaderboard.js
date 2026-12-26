// Weekly Prize Fight & Golden Blitz Leaderboards powered by Firebase Auth + Firestore.
// Leaderboards ONLY: cloud save is Play Games Snapshots (playGames.js).
// Gracefully degrades to local weekly entry display when offline or unauthenticated.
import { firebaseGetSession } from './firebaseSession.js';
import { sanitizeTitle, sanitizeTitleEmblem } from './titles.js';

// Emblems are a closed set (seasonal event emblems). Anything else —
// including legacy truncated values or attacker-supplied strings — is
// dropped, never rendered. Firestore rules enforce the same enum.
export const EMBLEM_ICONS = {
  emblem_pinata_26: '[[ico:party]]',
  emblem_storm_26: '[[ico:bolt]]',
  emblem_infernal_26: '[[ico:flame]]',
};

export function sanitizeEmblem(raw) {
  const id = String(raw || '');
  return Object.prototype.hasOwnProperty.call(EMBLEM_ICONS, id) ? id : '';
}

export function emblemIcon(raw) {
  return EMBLEM_ICONS[sanitizeEmblem(raw)] || '';
}

export const HANDLE_ADJS = [
  'Golden', 'Mighty', 'Turbo', 'Cosmic', 'Sassy', 'Iron', 'Thunder', 'Shadow',
  'Blazing', 'Hyper', 'Royal', 'Atomic', 'Spicy', 'Sneaky', 'Mega', 'Swift',
  'Savage', 'Frosty', 'Velvet', 'Neon', 'Crimson', 'Bouncy', 'Furious', 'Lucky',
  'Mythic', 'Plucky', 'Stormy', 'Colossal', 'Glitter', 'Titan', 'Grand', 'Supreme',
];

export const HANDLE_NOUNS = [
  'Slapper', 'Palm', 'Smacker', 'Brawler', 'Dragon', 'Golem', 'Champion', 'Dojo',
  'Fist', 'Tornado', 'Sensei', 'Rival', 'Hammer', 'Comet', 'Titan', 'Wizard',
  'Ninja', 'Knight', 'Pharaoh', 'Kraken', 'Overlord', 'Spark', 'Striker', 'Legend',
  'Goblin', 'Bouncer', 'Crusher', 'Vortex', 'Phantom', 'Glove', 'Mantis', 'Whale',
];

export const DEFAULT_HANDLE = 'Golden Slapper';

export function formatSlapHandle(adjIdx, nounIdx) {
  const aLen = HANDLE_ADJS.length;
  const nLen = HANDLE_NOUNS.length;
  const a = ((Number(adjIdx) || 0) % aLen + aLen) % aLen;
  const n = ((Number(nounIdx) || 0) % nLen + nLen) % nLen;
  return `${HANDLE_ADJS[a]} ${HANDLE_NOUNS[n]}`;
}

export function isCuratedHandle(raw) {
  const parts = String(raw || '').trim().split(' ');
  if (parts.length !== 2) return false;
  return HANDLE_ADJS.includes(parts[0]) && HANDLE_NOUNS.includes(parts[1]);
}

export function parseSlapHandle(raw) {
  const s = String(raw || '').trim();
  if (!s || s === 'Slapper') {
    return { adjIdx: 0, nounIdx: 0, name: DEFAULT_HANDLE };
  }
  const parts = s.split(' ');
  if (parts.length === 2) {
    const a = HANDLE_ADJS.indexOf(parts[0]);
    const n = HANDLE_NOUNS.indexOf(parts[1]);
    if (a >= 0 && n >= 0) {
      return { adjIdx: a, nounIdx: n, name: `${HANDLE_ADJS[a]} ${HANDLE_NOUNS[n]}` };
    }
  }
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const u = h >>> 0;
  const adjIdx = u % HANDLE_ADJS.length;
  const nounIdx = Math.floor(u / HANDLE_ADJS.length) % HANDLE_NOUNS.length;
  return { adjIdx, nounIdx, name: formatSlapHandle(adjIdx, nounIdx) };
}

export function randomSlapHandle(currentName = '') {
  const cur = parseSlapHandle(currentName).name;
  for (let i = 0; i < 12; i++) {
    const adjIdx = Math.floor(Math.random() * HANDLE_ADJS.length);
    const nounIdx = Math.floor(Math.random() * HANDLE_NOUNS.length);
    const name = formatSlapHandle(adjIdx, nounIdx);
    if (name !== cur) return { adjIdx, nounIdx, name };
  }
  const parsed = parseSlapHandle(cur);
  const adjIdx = (parsed.adjIdx + 1) % HANDLE_ADJS.length;
  return { adjIdx, nounIdx: parsed.nounIdx, name: formatSlapHandle(adjIdx, parsed.nounIdx) };
}

export function sanitizeName(raw) {
  return parseSlapHandle(raw).name;
}

export function normalizeBoard(board) {
  if (board === 'blitz') return 'blitz';
  return 'prize';
}

export function boardKeyFor(weekKey, board) {
  const wk = String(weekKey || '0000-00-00').slice(0, 10);
  const b = normalizeBoard(board);
  return `${wk}_${b}`;
}

export async function submitWeeklyScore({ board, weekKey, score, tier = 0, name = DEFAULT_HANDLE, prestigeCount = 0, emblem = '', title = '', titleEmblem = '' }) {
  const s = Math.max(0, Math.floor(Number(score) || 0));
  if (s < 1 || !weekKey) return { ok: false, reason: 'invalid_score' };
  const sess = lbSession();
  if (!sess || !sess.user || !sess.db || !sess.fb) {
    return { ok: false, reason: 'offline' };
  }
  const b = normalizeBoard(board);
  const bk = boardKeyFor(weekKey, b);
  const safeScore = b === 'prize' ? Math.min(200, s) : Math.min(1000000000000000, s);
  const safeTier = b === 'prize' ? 0 : Math.max(0, Math.min(20, Math.floor(Number(tier) || 0)));
  try {
    const docRef = sess.fb.fsM.doc(sess.db, 'leaderboards', bk, 'entries', sess.user.uid);
    const prevSnap = await sess.fb.fsM.getDoc(docRef);
    const prevScore = prevSnap.exists() ? (Number(prevSnap.data().score) || 0) : 0;
    if (prevScore > safeScore) return { ok: true, skippedLower: true };
    await sess.fb.fsM.setDoc(docRef, {
      uid: sess.user.uid,
      board: b,
      weekKey: String(weekKey).slice(0, 10),
      name: sanitizeName(name),
      score: safeScore,
      tier: safeTier,
      prestige: Math.max(0, Math.min(50, Math.floor(Number(prestigeCount) || 0))),
      emblem: sanitizeEmblem(emblem),
      title: sanitizeTitle(title),
      titleEmblem: sanitizeTitleEmblem(titleEmblem),
      updatedAt: Date.now(),
    });
    invalidateWeeklyCache(b, weekKey);
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: (e && (e.code || e.message)) || 'write_failed' };
  }
}

// ---- Leaderboard cache: stale-while-revalidate ---------------------------
// Every open/tab-switch used to block on a fresh Firestore round-trip (up to
// the 2.5s timeout). Now: fresh cache (<60s) renders with zero network,
// stale cache renders instantly while one deduped fetch refreshes it, and
// both boards prefetch in parallel from the hub.
export const LB_CACHE_TTL_MS = 60_000;
const _lbMemCache = new Map();
const _lbInflight = new Map();
let _lbSessionOverride = null;
export function _setLbSessionForTest(sess) { _lbSessionOverride = sess; _lbMemCache.clear(); _lbInflight.clear(); }
function lbSession() { return _lbSessionOverride || firebaseGetSession(); }
function lbCacheKey(board, weekKey) { return `thLbCache.v1.${normalizeBoard(board)}.${String(weekKey || '').slice(0, 10)}`; }

export function getCachedWeeklyTop({ board, weekKey, localEntry = null, max = 25 } = {}) {
  const key = lbCacheKey(board, weekKey);
  let entry = _lbMemCache.get(key) || null;
  if (!entry) {
    try {
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
      if (raw) { entry = JSON.parse(raw); if (entry && Array.isArray(entry.rows)) _lbMemCache.set(key, entry); else entry = null; }
    } catch { entry = null; }
  }
  if (!entry || !Array.isArray(entry.rows)) return null;
  const sess = lbSession();
  const uid = sess && sess.user ? sess.user.uid : null;
  const rows = entry.rows.map((r) => ({ ...r, isSelf: !!uid && r.uid === uid }));
  return {
    online: true, cached: true, stale: Date.now() - (entry.at || 0) >= LB_CACHE_TTL_MS,
    board: normalizeBoard(board), weekKey, at: entry.at || 0,
    rows: mergeLocalEntry(rows, localEntry, uid).slice(0, max),
  };
}

export function invalidateWeeklyCache(board, weekKey) {
  const key = lbCacheKey(board, weekKey);
  _lbMemCache.delete(key);
  try { if (typeof localStorage !== 'undefined') localStorage.removeItem(key); } catch {}
}

function storeLbCache(board, weekKey, rows) {
  const entry = { at: Date.now(), rows: rows.map(({ isSelf, ...r }) => r) };
  _lbMemCache.set(lbCacheKey(board, weekKey), entry);
  try { if (typeof localStorage !== 'undefined') localStorage.setItem(lbCacheKey(board, weekKey), JSON.stringify(entry)); } catch {}
}

export function mergeLocalEntry(rows, localEntry, uid) {
  const out = rows.slice();
  if (localEntry && (localEntry.score || 0) > 0) {
    const existingIdx = out.findIndex((r) => r.isSelf || (uid && r.uid === uid) || r.uid === '__local__');
    const selfRow = {
      uid: uid || localEntry.uid || '__local__',
      name: sanitizeName(localEntry.name),
      score: Math.floor(localEntry.score),
      tier: Math.max(0, Math.min(20, localEntry.tier | 0)),
      prestige: Math.max(0, Math.min(1000, localEntry.prestige | 0)),
      emblem: sanitizeEmblem(localEntry.emblem),
      title: sanitizeTitle(localEntry.title),
      titleEmblem: sanitizeTitleEmblem(localEntry.titleEmblem),
      isSelf: true,
    };
    if (existingIdx >= 0) {
      if (selfRow.score >= out[existingIdx].score) out[existingIdx] = selfRow;
      else out[existingIdx] = { ...out[existingIdx], isSelf: true };
    } else out.push(selfRow);
    out.sort((a, c) => c.score - a.score);
  }
  return out;
}

export async function fetchWeeklyTop({ board, weekKey, max = 25, localEntry = null, force = false }) {
  const b = normalizeBoard(board);
  const cached = getCachedWeeklyTop({ board: b, weekKey, localEntry, max });
  if (cached && !cached.stale && !force) return cached;
  const key = lbCacheKey(b, weekKey);
  if (_lbInflight.has(key)) {
    const shared = await _lbInflight.get(key);
    return { ...shared, rows: mergeLocalEntry(shared.rows.filter((r) => !r.isSelf || (localEntry && r.uid !== '__local__')), localEntry, lbSession()?.user?.uid || null).slice(0, max) };
  }
  const run = (async () => {
    const bk = boardKeyFor(weekKey, b);
    const sess = lbSession();
    const uid = sess && sess.user ? sess.user.uid : null;
    let online = false;
    let rows = [];
    if (sess && sess.user && sess.db && sess.fb && typeof sess.fb.fsM.query === 'function') {
      try {
        const colRef = sess.fb.fsM.collection(sess.db, 'leaderboards', bk, 'entries');
        const q = sess.fb.fsM.query(
          colRef,
          sess.fb.fsM.orderBy('score', 'desc'),
          sess.fb.fsM.limit(Math.max(5, Math.min(50, max)))
        );
        const snap = await Promise.race([
          sess.fb.fsM.getDocs(q),
          new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 2500)),
        ]);
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          if (d && typeof d.score === 'number') {
            rows.push({
              uid: docSnap.id,
              name: sanitizeName(d.name),
              score: Math.max(0, Math.floor(d.score)),
              tier: Math.max(0, Math.min(20, d.tier | 0)),
              prestige: Math.max(0, Math.min(1000, d.prestige | 0)),
              emblem: sanitizeEmblem(d.emblem),
              title: sanitizeTitle(d.title),
              titleEmblem: sanitizeTitleEmblem(d.titleEmblem),
              isSelf: !!uid && docSnap.id === uid,
            });
          }
        });
        online = true;
        storeLbCache(b, weekKey, rows);
      } catch {
        online = false;
      }
    }
    if (!online && cached) return { ...cached, online: false };
    return { online, board: b, weekKey, rows: mergeLocalEntry(rows, localEntry, uid).slice(0, max) };
  })();
  _lbInflight.set(key, run);
  try { return await run; } finally { _lbInflight.delete(key); }
}

// Warm both boards in parallel (hub idle / leaderboard open) so tab switches
// and first open render from cache instead of waiting on Firestore.
export function prefetchWeeklyBoards(weekKey) {
  return Promise.allSettled([
    fetchWeeklyTop({ board: 'prize', weekKey }),
    fetchWeeklyTop({ board: 'blitz', weekKey }),
  ]);
}

// Account/data deletion: remove this player's leaderboard entries for the
// given week keys (both boards). Firestore rules allow delete only for
// the owning uid. Missing docs delete cleanly.
export async function deleteMyLeaderboardEntries(weekKeys = []) {
  const sess = lbSession();
  if (!sess || !sess.user || !sess.db || !sess.fb) return { ok: false, deleted: 0, reason: 'offline' };
  let deleted = 0;
  const errors = [];
  for (const wk of weekKeys) {
    for (const board of ['prize', 'blitz']) {
      try {
        const ref = sess.fb.fsM.doc(sess.db, 'leaderboards', boardKeyFor(wk, board), 'entries', sess.user.uid);
        await sess.fb.fsM.deleteDoc(ref);
        deleted += 1;
        invalidateWeeklyCache(board, wk);
      } catch (e) {
        errors.push((e && (e.code || e.message)) || 'delete-failed');
      }
    }
  }
  return { ok: errors.length === 0, deleted, errors };
}
