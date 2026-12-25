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

// Firebase App Check (monitor-first): on Android the native plugin attests
// with Play Integrity and the token is forwarded to the Firebase JS SDK via
// a CustomProvider, so Firestore/Auth requests carry X-Firebase-AppCheck.
// On web, reCAPTCHA v3 is used only when VITE_FIREBASE_RECAPTCHA_SITE_KEY is
// set at build time. Never blocks the game: if attestation is not yet
// registered in the Firebase Console, requests simply go without a token
// (fine while enforcement is OFF; see docs/HARDENING.md for the sequence).
async function initAppCheck(app) {
  try {
    const acM = await import('firebase/app-check');
    const isNative = !!(typeof window !== 'undefined' && window.Capacitor
      && typeof window.Capacitor.isNativePlatform === 'function'
      && window.Capacitor.isNativePlatform());
    if (isNative) {
      const { FirebaseAppCheck } = await import('@capacitor-firebase/app-check');
      await FirebaseAppCheck.initialize();
      await FirebaseAppCheck.setTokenAutoRefreshEnabled({ enabled: true }).catch(() => {});
      acM.initializeAppCheck(app, {
        provider: new acM.CustomProvider({
          getToken: async () => {
            const r = await FirebaseAppCheck.getToken({ forceRefresh: false });
            return {
              token: r.token,
              expireTimeMillis: r.expireTimeMillis || (Date.now() + 50 * 60 * 1000),
            };
          },
        }),
        isTokenAutoRefreshEnabled: true,
      });
    } else {
      const siteKey = (typeof import.meta !== 'undefined' && import.meta.env
        && import.meta.env.VITE_FIREBASE_RECAPTCHA_SITE_KEY) || '';
      if (siteKey) {
        acM.initializeAppCheck(app, {
          provider: new acM.ReCaptchaV3Provider(siteKey),
          isTokenAutoRefreshEnabled: true,
        });
      }
    }
  } catch {
    // App Check is hardening, not gameplay — degrade silently.
  }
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
    await initAppCheck(app);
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
