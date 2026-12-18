// Weekly Prize Fight & Golden Blitz Leaderboards powered by Firebase Auth + Firestore.
// Gracefully degrades to local weekly entry display when offline or unauthenticated.
import { cloudGetSession } from './cloudSave.js';
import { sanitizeTitle, sanitizeTitleEmblem } from './titles.js';

// Emblems are a closed set (seasonal event emblems). Anything else —
// including legacy truncated values or attacker-supplied strings — is
// dropped, never rendered. Firestore rules enforce the same enum.
export const EMBLEM_ICONS = {
  emblem_pinata_26: '🪅',
  emblem_storm_26: '⚡',
  emblem_infernal_26: '🔥',
  emblem_event_test: '🧪',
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
  if (board === 'endless') return 'endless';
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
  const sess = cloudGetSession();
  if (!sess || !sess.user || !sess.db || !sess.fb) {
    return { ok: false, reason: 'offline' };
  }
  const b = normalizeBoard(board);
  const bk = boardKeyFor(weekKey, b);
  try {
    const docRef = sess.fb.fsM.doc(sess.db, 'leaderboards', bk, 'entries', sess.user.uid);
    const prevSnap = await sess.fb.fsM.getDoc(docRef);
    const prevScore = prevSnap.exists() ? (Number(prevSnap.data().score) || 0) : 0;
    if (prevScore > s) return { ok: true, skippedLower: true };
    await sess.fb.fsM.setDoc(docRef, {
      uid: sess.user.uid,
      board: b,
      weekKey: String(weekKey).slice(0, 10),
      name: sanitizeName(name),
      score: s,
      tier: Math.max(0, Math.min(20, Math.floor(Number(tier) || 0))),
      prestige: Math.max(0, Math.min(1000, Math.floor(Number(prestigeCount) || 0))),
      emblem: sanitizeEmblem(emblem),
      title: sanitizeTitle(title),
      titleEmblem: sanitizeTitleEmblem(titleEmblem),
      updatedAt: Date.now(),
    });
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: (e && (e.code || e.message)) || 'write_failed' };
  }
}

export async function fetchWeeklyTop({ board, weekKey, max = 20, localEntry = null }) {
  const b = normalizeBoard(board);
  const bk = boardKeyFor(weekKey, b);
  const sess = cloudGetSession();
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
    } catch {
      online = false;
    }
  }

  if (localEntry && (localEntry.score || 0) > 0) {
    const existingIdx = rows.findIndex((r) => r.isSelf || (uid && r.uid === uid) || r.uid === '__local__');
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
      if (selfRow.score >= rows[existingIdx].score) rows[existingIdx] = selfRow;
    } else {
      rows.push(selfRow);
    }
    rows.sort((a, c) => c.score - a.score);
  }

  return { online, board: b, weekKey, rows: rows.slice(0, max) };
}
