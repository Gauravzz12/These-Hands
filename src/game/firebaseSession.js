// Firebase session for the WEEKLY LEADERBOARDS ONLY.
//
// Cloud save is Google Play Games Snapshots now (playGames.js); the old
// Firestore save sync (saves/{uid}) is removed. Leaderboards still live in
// Firestore, so this module keeps a Firebase Auth session alive for them:
// an existing signed-in user (from the old Google-link era) is preserved so
// their leaderboard identity/entries stay theirs; otherwise an anonymous
// session is created. No save data is read or written here, and there is
// deliberately no Google sign-in / sign-out surface.
import { FIREBASE_CONFIG } from './firebaseConfig.js';

let fb = null; // { appM, authM, fsM }
let auth = null;
let db = null;
let user = null;
let booted = false;
let deletionSuppress = false; // after account deletion, don't auto-create a new anon identity this session

export function firebaseGetSession() {
  if (!user || !db || !fb) return null;
  return { fb, auth, db, user };
}

export function firebaseGetUid() {
  return (user && user.uid) || '';
}

export async function firebaseBoot() {
  if (booted || !FIREBASE_CONFIG) return;
  booted = true;
  try {
    const [appM, authM, fsM] = await Promise.all([
      import('firebase/app'),
      import('firebase/auth'),
      import('firebase/firestore/lite'),
    ]);
    fb = { appM, authM, fsM };
    const app = appM.initializeApp(FIREBASE_CONFIG);
    auth = authM.getAuth(app);
    db = fsM.getFirestore(app);
    authM.onAuthStateChanged(auth, (u) => {
      user = u;
      if (!u && !deletionSuppress) {
        // Leaderboard identity only — anonymous is enough.
        authM.signInAnonymously(auth).catch(() => {});
      }
    });
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        if (auth && fb && !user && !deletionSuppress) fb.authM.signInAnonymously(auth).catch(() => {});
      });
    }
  } catch {
    // Leaderboards degrade to local display; the game must never break.
    fb = null; auth = null; db = null; user = null;
  }
}

// Account/data deletion: delete the Firebase Auth user behind the
// leaderboard identity. Call AFTER deleting leaderboard entries (rules
// require auth). A fresh anonymous session is created on next boot if
// the player keeps playing — that is a new identity, not the old data.
export async function firebaseDeleteAccount() {
  deletionSuppress = true;
  if (!user || !fb || !auth) return { ok: true, deleted: false, reason: 'no-session' };
  try {
    await fb.authM.deleteUser(user);
    user = null;
    return { ok: true, deleted: true };
  } catch (e) {
    // Recent-login required etc.: at minimum sign out so the identity
    // is not silently reused, and report honestly.
    try { await fb.authM.signOut(auth); } catch {}
    user = null;
    return { ok: false, deleted: false, error: (e && (e.code || e.message)) || 'delete-failed' };
  }
}
