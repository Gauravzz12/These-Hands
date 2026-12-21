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
      if (!u) {
        // Leaderboard identity only — anonymous is enough.
        authM.signInAnonymously(auth).catch(() => {});
      }
    });
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        if (auth && fb && !user) fb.authM.signInAnonymously(auth).catch(() => {});
      });
    }
  } catch {
    // Leaderboards degrade to local display; the game must never break.
    fb = null; auth = null; db = null; user = null;
  }
}
