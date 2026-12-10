// Weekly Endless & Golden Blitz Leaderboards powered by Firebase Auth + Firestore.
// Gracefully degrades to local weekly entry display when offline or unauthenticated.
import { cloudGetSession } from './cloudSave.js';

// Emblems are a closed set (seasonal event emblems). Anything else —
// including legacy truncated values or attacker-supplied strings — is
// dropped, never rendered. Firestore rules enforce the same enum.
export const EMBLEM_ICONS = {
  emblem_pinata_26: '🪅',
  emblem_storm_26: '⚡',
  emblem_infernal_26: '🔥',
};

export function sanitizeEmblem(raw) {
  const id = String(raw || '');
  return Object.prototype.hasOwnProperty.call(EMBLEM_ICONS, id) ? id : '';
}

export function emblemIcon(raw) {
  return EMBLEM_ICONS[sanitizeEmblem(raw)] || '';
}

function sanitizeName(raw) {
  const cleaned = String(raw || 'Slapper').replace(/[^a-zA-Z0-9 _\-!]/g, '').trim().slice(0, 18);
  return cleaned || 'Slapper';
}

export function boardKeyFor(weekKey, board) {
  const wk = String(weekKey || '0000-00-00').slice(0, 10);
  const b = board === 'blitz' ? 'blitz' : 'endless';
  return `${wk}_${b}`;
}

export async function submitWeeklyScore({ board, weekKey, score, tier = 0, name = 'Slapper', prestigeCount = 0, emblem = '' }) {
  const s = Math.max(0, Math.floor(Number(score) || 0));
  if (s < 1 || !weekKey) return { ok: false, reason: 'invalid_score' };
  const sess = cloudGetSession();
  if (!sess || !sess.user || !sess.db || !sess.fb) {
    return { ok: false, reason: 'offline' };
  }
  const b = board === 'blitz' ? 'blitz' : 'endless';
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
      updatedAt: Date.now(),
    });
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: (e && (e.code || e.message)) || 'write_failed' };
  }
}

export async function fetchWeeklyTop({ board, weekKey, max = 20, localEntry = null }) {
  const b = board === 'blitz' ? 'blitz' : 'endless';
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
      uid: uid || '__local__',
      name: sanitizeName(localEntry.name),
      score: Math.floor(localEntry.score),
      tier: Math.max(0, Math.min(20, localEntry.tier | 0)),
      prestige: Math.max(0, Math.min(1000, localEntry.prestige | 0)),
      emblem: sanitizeEmblem(localEntry.emblem),
      isSelf: true,
    };
    if (existingIdx >= 0) {
      if (selfRow.score > rows[existingIdx].score) rows[existingIdx] = selfRow;
    } else {
      rows.push(selfRow);
    }
    rows.sort((a, c) => c.score - a.score);
  }

  return { online, board: b, weekKey, rows: rows.slice(0, max) };
}
