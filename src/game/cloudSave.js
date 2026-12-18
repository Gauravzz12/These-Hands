// Cloud save sync via Firebase (Auth + Firestore). The SDK ships as a
// code-split chunk that is fetched only when FIREBASE_CONFIG is set.
// Completely dormant otherwise: no network, no SDK, no behaviour change.
//
// Model: the game's save is one signed string in localStorage. That exact
// string is mirrored to Firestore at saves/{uid}. On boot, after anonymous
// sign-in, the cloud doc is compared with the local save by PROGRESS
// (stages cleared -> level -> coins -> timestamp). Cloud only replaces local
// when it is strictly further ahead, so a fresh device can never wipe a
// richer save; otherwise local is pushed up. Signing in with Google moves
// the same local progress to that account automatically (cloud doc for the
// new uid starts empty, local wins, gets pushed).
import { FIREBASE_CONFIG } from './firebaseConfig.js';

let hooks = null;
let fb = null; // { appM, authM, fsM }
let auth = null;
let db = null;
let user = null;
let booted = false;
let reconciled = false;
let reconciling = false;
let pushTimer = 0;
let pendingCloudApplyRaw = null;
let lastPushedRaw = null;
let lastSyncLabel = '';

function resetSessionState() {
  if (pushTimer) { clearTimeout(pushTimer); pushTimer = 0; }
  reconciled = false;
  reconciling = false;
  pendingCloudApplyRaw = null;
  lastPushedRaw = null;
  lastSyncLabel = '';
}

let status = {
  configured: !!FIREBASE_CONFIG,
  state: 'off',
  text: '',
  canGoogle: false,
  canSync: false,
  canSignOut: false
};

function setStatus(patch) {
  status = Object.assign({}, status, patch);
  if (hooks && hooks.onStatus) { try { hooks.onStatus(status); } catch {} }
}

function shortErr(e) {
  const s = (e && (e.code || e.message)) || 'error';
  return String(s).slice(0, 48);
}

export function cloudGetStatus() { return status; }

export function cloudGetSession() {
  if (!user || !db || !fb) return null;
  return { fb, auth, db, user };
}

function clearedCount(o) {
  if (!o) return -1;
  let n = 0;
  if (Array.isArray(o.defeated)) n += o.defeated.length;
  if (Array.isArray(o.worldsDefeated)) for (const w of o.worldsDefeated) if (Array.isArray(w)) n += w.length;
  if (Array.isArray(o.hardCleared)) n += o.hardCleared.length;
  return n;
}

function attrAndSkillScore(o) {
  if (!o) return 0;
  let score = 0;
  if (o.attrs && typeof o.attrs === 'object') {
    for (const k of Object.keys(o.attrs)) score += Math.max(0, o.attrs[k] | 0);
  }
  if (Array.isArray(o.skills)) score += o.skills.length * 5;
  if (o.specials && typeof o.specials === 'object') {
    for (const k of Object.keys(o.specials)) score += Math.max(0, o.specials[k] | 0) * 10;
  }
  return score;
}

function lifetimeCoinsScore(o) {
  if (!o) return 0;
  const earned = (o.stats && typeof o.stats.coinsEarned === 'number') ? o.stats.coinsEarned : 0;
  return Math.max(earned, typeof o.coins === 'number' ? o.coins : 0);
}

// 1 = a is further ahead, -1 = b is, 0 = equal. null loses to anything.
export function compareSaveObjs(a, b) {
  if (!a && !b) return 0;
  if (!a) return -1;
  if (!b) return 1;
  // Reset tombstone: a save wiped at wipedAt is authoritative over any save
  // that has not been touched since before the wipe (prevents a stale rich
  // cloud save from resurrecting a reset the player deliberately made).
  if ((a.wipedAt || 0) > (b.lastSeen || 0)) return 1;
  if ((b.wipedAt || 0) > (a.lastSeen || 0)) return -1;
  // Compare monotonic milestones + prestige + cumulative investment + lifetime coins before lastSeen
  // so prestiged saves (lower clearedCount, higher prestigeCount) ALWAYS beat pre-prestige snapshots,
  // and spending coins never causes an older unspent save to win.
  const ka = [
    a.prestigeCount || 0,
    a.dragonMastery || 0,
    clearedCount(a),
    a.level || 1,
    attrAndSkillScore(a),
    lifetimeCoinsScore(a),
    a.lastSeen || 0,
  ];
  const kb = [
    b.prestigeCount || 0,
    b.dragonMastery || 0,
    clearedCount(b),
    b.level || 1,
    attrAndSkillScore(b),
    lifetimeCoinsScore(b),
    b.lastSeen || 0,
  ];
  for (let i = 0; i < ka.length; i++) {
    if (ka[i] !== kb[i]) return ka[i] > kb[i] ? 1 : -1;
  }
  return 0;
}

async function loadSdk() {
  if (fb) return fb;
  const [appM, authM, fsM] = await Promise.all([
    import('firebase/app'),
    import('firebase/auth'),
    import('firebase/firestore/lite')
  ]);
  fb = { appM, authM, fsM };
  return fb;
}

function readyStatus() {
  if (!user) return;
  setStatus({
    state: 'ready',
    text: lastSyncLabel || (user.isAnonymous
      ? 'Cloud save on (guest). Link Google to keep progress across devices.'
      : 'Cloud save on · ' + (user.email || 'signed in')),
    canSync: true,
    canGoogle: !!user.isAnonymous,
    canSignOut: !user.isAnonymous
  });
}

// Pure guard for pushNow + unit tests: local may overwrite cloud only when
// cloud is NOT strictly ahead under the same ranking reconcile() uses.
// A stale second device (e.g. left open pre-prestige, or holding unspent
// gems) therefore can never clobber a further-ahead cloud save.
export function shouldPushSave(localObj, cloudObj) {
  if (!cloudObj) return true;
  if (!localObj) return false;
  return compareSaveObjs(cloudObj, localObj) <= 0;
}

async function pushNow() {
  if (!user || !db || !fb) return false;
  const raw = hooks.getRaw();
  if (!raw) return false;
  if (raw === lastPushedRaw) { readyStatus(); return true; }
  try {
    setStatus({ state: 'syncing', text: 'Syncing cloud save…' });
    // Compare before writing: fetch the current cloud doc and refuse to
    // overwrite a save that ranks ahead of this device's local state.
    const ref = fb.fsM.doc(db, 'saves', user.uid);
    const snap = await fb.fsM.getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      const cloudObj = hooks.parseRaw ? hooks.parseRaw(data.save) : null;
      const localObj = hooks.parseRaw ? hooks.parseRaw(raw) : (hooks.getLocalObj ? hooks.getLocalObj() : null);
      if (cloudObj && !shouldPushSave(localObj, cloudObj)) {
        const merged = (hooks.mergeIapRaw && localObj) ? hooks.mergeIapRaw(data.save, localObj) : data.save;
        pendingCloudApplyRaw = merged || data.save;
        setStatus({
          state: 'ready',
          text: 'Cloud save is further ahead — this device will load it instead of overwriting.',
          canSync: true,
          canGoogle: !!user.isAnonymous,
          canSignOut: !user.isAnonymous
        });
        return false;
      }
      if (cloudObj && data.save === raw) { lastPushedRaw = raw; readyStatus(); return true; }
    }
    await fb.fsM.setDoc(ref, { save: raw, updatedAt: Date.now(), v: 1 });
    lastPushedRaw = raw;
    lastSyncLabel = (user.isAnonymous ? 'Cloud save on (guest)' : 'Cloud save on · ' + (user.email || 'signed in')) +
      ' · synced ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setStatus({
      state: 'synced',
      text: lastSyncLabel,
      canSync: true,
      canGoogle: !!user.isAnonymous,
      canSignOut: !user.isAnonymous
    });
    return true;
  } catch (e) {
    setStatus({ state: 'error', text: 'Cloud sync failed (' + shortErr(e) + ') — will retry.', canSync: true, canGoogle: !!(user && user.isAnonymous), canSignOut: !!(user && !user.isAnonymous) });
    return false;
  }
}

// Immediate push (clears any pending debounce) — used after save wipes and
// offline-earnings claims, where the 4s debounce window could let another
// device / a relaunch resurrect or double-claim the pre-change state.
export async function cloudFlushPush() {
  if (pushTimer) { clearTimeout(pushTimer); pushTimer = 0; }
  return pushNow();
}

// Debounced push, called by the engine after every local save write.
export function cloudNotifySaved() {
  if (!FIREBASE_CONFIG) return;
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => { pushNow(); }, 4000);
}

export function cloudFlushPendingApply() {
  if (!pendingCloudApplyRaw || !hooks || !hooks.applyCloudRaw) return false;
  const canApply = typeof hooks.allowApply === 'function' ? hooks.allowApply() : !!hooks.allowApply;
  if (!canApply) return false;
  const raw = pendingCloudApplyRaw;
  pendingCloudApplyRaw = null;
  setStatus({ state: 'syncing', text: 'Applying cloud save…' });
  hooks.applyCloudRaw(raw);
  return true;
}

async function reconcile() {
  if (reconciled || reconciling || !user || !db || !fb) return;
  reconciling = true;
  try {
    const snap = await fb.fsM.getDoc(fb.fsM.doc(db, 'saves', user.uid));
    reconciled = true;
    if (snap.exists()) {
      const data = snap.data();
      const cloudObj = hooks.parseRaw(data.save);
      const localObj = hooks.getLocalObj();
      const canApply = typeof hooks.allowApply === 'function' ? hooks.allowApply() : !!hooks.allowApply;
      if (cloudObj && compareSaveObjs(cloudObj, localObj) > 0) {
        const mergedCloudRaw = (hooks.mergeIapRaw && localObj) ? hooks.mergeIapRaw(data.save, localObj) : data.save;
        const rawToApply = mergedCloudRaw || data.save;
        if (canApply) {
          setStatus({ state: 'syncing', text: 'Found a further-ahead cloud save — loading it…' });
          hooks.applyCloudRaw(rawToApply);
          return; // page reloads with the cloud save as local
        }
        pendingCloudApplyRaw = rawToApply;
        setStatus({ state: 'ready', text: 'Cloud save ready — will sync when leaving battle.', canSync: true, canGoogle: !!user.isAnonymous, canSignOut: !user.isAnonymous });
        return;
      }
      if (cloudObj && hooks.mergeIapRaw && canApply) {
        const localRaw = hooks.getRaw();
        const mergedLocalRaw = localRaw ? hooks.mergeIapRaw(localRaw, cloudObj) : null;
        if (mergedLocalRaw && mergedLocalRaw !== localRaw) {
          setStatus({ state: 'syncing', text: 'Restoring cloud purchases into save…' });
          hooks.applyCloudRaw(mergedLocalRaw);
          return;
        }
      }
      if (cloudObj && compareSaveObjs(cloudObj, localObj) === 0 && (!hooks.mergeIapRaw || hooks.mergeIapRaw(data.save, localObj) === data.save)) {
        lastPushedRaw = data.save;
      }
    }
    await pushNow();
  } catch (e) {
    reconciled = false;
    setStatus({ state: 'error', text: 'Cloud check failed (' + shortErr(e) + ') — playing offline.', canSync: true });
  } finally {
    reconciling = false;
  }
}

export async function cloudBoot(h) {
  hooks = h;
  if (!FIREBASE_CONFIG) {
    setStatus({ configured: false, state: 'off', text: 'Cloud save is not set up yet — progress lives on this device only.' });
    return;
  }
  if (booted) return;
  booted = true;
  setStatus({ configured: true, state: 'booting', text: 'Connecting to cloud save…' });
  try {
    await loadSdk();
    const app = fb.appM.initializeApp(FIREBASE_CONFIG);
    auth = fb.authM.getAuth(app);
    db = fb.fsM.getFirestore(app);
    fb.authM.onAuthStateChanged(auth, async (u) => {
      user = u;
      if (!u) {
        try { await fb.authM.signInAnonymously(auth); }
        catch (e) { setStatus({ state: 'error', text: 'Cloud sign-in failed (' + shortErr(e) + ') — playing offline.' }); }
        return;
      }
      readyStatus();
      reconcile();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') pushNow();
    });
    window.addEventListener('online', () => {
      if (!FIREBASE_CONFIG || !fb || !auth) return;
      if (!user) {
        fb.authM.signInAnonymously(auth).catch(() => {});
      } else if (!reconciled) {
        reconcile();
      }
    });
  } catch (e) {
    setStatus({ state: 'error', text: 'Cloud save unavailable (' + shortErr(e) + ') — game continues offline.' });
  }
}

export async function cloudSyncNow() {
  if (!FIREBASE_CONFIG) return;
  if (!booted || !fb || !auth) {
    if (hooks) await cloudBoot(hooks);
    else return;
  }
  if (!user && auth && fb) {
    try {
      setStatus({ state: 'booting', text: 'Signing in to cloud save…' });
      const res = await fb.authM.signInAnonymously(auth);
      user = (res && res.user) || auth.currentUser || user;
    } catch (e) {
      setStatus({ state: 'error', text: 'Cloud sign-in failed (' + shortErr(e) + ') — check connection.', canSync: true });
      return;
    }
  }
  if (!user) { setStatus({ state: 'error', text: 'Cloud is still connecting — try again in a moment.', canSync: true }); return; }
  reconciled = false;
  await reconcile();
  if (user) await pushNow();
}

export async function cloudGoogle() {
  if (!FIREBASE_CONFIG) return;
  if (!booted || !fb || !auth) {
    if (hooks) await cloudBoot(hooks);
    else return;
  }
  if (!auth || !fb) return;
  const isNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  if (isNative) {
    // Google blocks OAuth inside embedded WebViews, so the account picker is
    // the native plugin's (configured skipNativeAuth: it only fetches the
    // Google credential); the Firebase JS SDK stays the single session and
    // Firestore client, exactly as on web.
    try {
      const { FirebaseAuthentication } = await import('@capacitor-firebase/authentication');
      const result = await FirebaseAuthentication.signInWithGoogle();
      const idToken = result && result.credential && result.credential.idToken;
      if (!idToken) throw new Error('Google sign-in returned no credential.');
      const cred = fb.authM.GoogleAuthProvider.credential(idToken);
      if (user && user.isAnonymous) {
        try { user = (await fb.authM.linkWithCredential(user, cred)).user; }
        catch (le) {
          if (!le || le.code !== 'auth/credential-already-in-use') throw le;
          // Google account already has its own cloud identity: switch to it.
          // Local progress is preserved — reconcile loads cloud only when it
          // is strictly further ahead, otherwise local is pushed up.
          user = (await fb.authM.signInWithCredential(auth, cred)).user;
        }
      } else {
        user = (await fb.authM.signInWithCredential(auth, cred)).user;
      }
      resetSessionState();
      readyStatus();
      await reconcile();
    } catch (e) {
      if (e && /cancel/i.test(String(e.code || '') + ' ' + String(e.message || ''))) { readyStatus(); return; }
      setStatus({ state: 'error', text: 'Google sign-in failed (' + shortErr(e) + ').', canGoogle: !!(user && user.isAnonymous), canSync: !!user });
    }
    return;
  }
  try {
    const provider = new fb.authM.GoogleAuthProvider();
    let cred;
    if (user && user.isAnonymous) cred = await fb.authM.linkWithPopup(user, provider);
    else cred = await fb.authM.signInWithPopup(auth, provider);
    user = cred.user;
    resetSessionState();
    readyStatus();
    await reconcile();
  } catch (e) {
    if (e && e.code === 'auth/credential-already-in-use' && user && user.isAnonymous) {
      // The Google account already has its own cloud identity: switch to it.
      // Local progress is preserved — reconcile only loads cloud when it is
      // strictly further ahead, otherwise local is pushed to that account.
      try {
        const provider = new fb.authM.GoogleAuthProvider();
        const cred = await fb.authM.signInWithPopup(auth, provider);
        user = cred.user;
        resetSessionState();
        readyStatus();
        await reconcile();
        return;
      } catch { /* fall through to error below */ }
    }
    setStatus({ state: 'error', text: 'Google sign-in failed (' + shortErr(e) + ').', canGoogle: !!(user && user.isAnonymous), canSync: !!user });
  }
}

export async function cloudSignOut() {
  if (!auth || !fb) return;
  resetSessionState();
  try {
    // Also clear the native plugin's Google session so the next LINK GOOGLE
    // shows the account picker again instead of silently reusing the account.
    if (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) {
      const { FirebaseAuthentication } = await import('@capacitor-firebase/authentication');
      await FirebaseAuthentication.signOut();
    }
  } catch {}
  try { await fb.authM.signOut(auth); } catch {}
  // onAuthStateChanged fires with null and a fresh guest session starts,
  // so cloud backup keeps working; the Google account's save stays stored.
}
