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
let lastAccountKey = null;

function isNativePlatform() {
  return !!(typeof window !== 'undefined' && window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
}

function userFields(u) {
  if (!u) {
    return {
      uid: null,
      isAnonymous: true,
      displayName: null,
      email: null,
      photoURL: null,
    };
  }
  return {
    uid: u.uid || null,
    isAnonymous: !!u.isAnonymous,
    displayName: u.displayName || null,
    email: u.email || null,
    photoURL: u.photoURL || null,
  };
}

function notifyAccountChange(u) {
  const key = u
    ? `${u.uid || ''}:${!!u.isAnonymous}:${u.email || ''}:${u.displayName || ''}`
    : 'null';
  if (key === lastAccountKey) return;
  lastAccountKey = key;
  if (hooks && typeof hooks.onAccountChange === 'function') {
    try {
      hooks.onAccountChange(u ? userFields(u) : null);
    } catch {}
  }
}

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
  canSignOut: false,
  displayName: null,
  email: null,
  photoURL: null,
  uid: null,
  isAnonymous: true,
  lastSyncAt: 0,
  isNative: isNativePlatform(),
};

function setStatus(patch) {
  status = Object.assign({}, status, { isNative: isNativePlatform() }, patch);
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
// Progress-only ranking: identical to compareSaveObjs but lastSeen is NOT a
// tiebreaker. A cloud save that is merely more recent (same progress) must
// never trigger an apply+reload — that was the random-reload loop.
export function compareSaveProgress(a, b) {
  if (!a && !b) return 0;
  if (!a) return -1;
  if (!b) return 1;
  if ((a.wipedAt || 0) > (b.lastSeen || 0)) return 1;
  if ((b.wipedAt || 0) > (a.lastSeen || 0)) return -1;
  const ka = [a.prestigeCount || 0, a.dragonMastery || 0, clearedCount(a), a.level || 1, attrAndSkillScore(a), lifetimeCoinsScore(a)];
  const kb = [b.prestigeCount || 0, b.dragonMastery || 0, clearedCount(b), b.level || 1, attrAndSkillScore(b), lifetimeCoinsScore(b)];
  for (let i = 0; i < ka.length; i++) {
    if (ka[i] !== kb[i]) return ka[i] > kb[i] ? 1 : -1;
  }
  return 0;
}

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
      : 'Cloud save on · ' + (user.email || user.displayName || 'signed in')),
    canSync: true,
    canGoogle: !!user.isAnonymous,
    canSignOut: !user.isAnonymous,
    ...userFields(user),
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
    setStatus({ state: 'syncing', text: 'Syncing cloud save…', ...userFields(user) });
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
          canSignOut: !user.isAnonymous,
          ...userFields(user),
        });
        return false;
      }
      if (cloudObj && data.save === raw) {
        lastPushedRaw = raw;
        readyStatus();
        return true;
      }
    }
    const now = Date.now();
    await fb.fsM.setDoc(ref, { save: raw, updatedAt: now, v: 1 });
    lastPushedRaw = raw;
    lastSyncLabel = (user.isAnonymous ? 'Cloud save on (guest)' : 'Cloud save on · ' + (user.email || user.displayName || 'signed in')) +
      ' · synced ' + new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setStatus({
      state: 'synced',
      text: lastSyncLabel,
      canSync: true,
      canGoogle: !!user.isAnonymous,
      canSignOut: !user.isAnonymous,
      lastSyncAt: now,
      ...userFields(user),
    });
    return true;
  } catch (e) {
    setStatus({
      state: 'error',
      text: 'Cloud sync failed (' + shortErr(e) + ') — will retry.',
      canSync: true,
      canGoogle: !!(user && user.isAnonymous),
      canSignOut: !!(user && !user.isAnonymous),
      ...userFields(user),
    });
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
  setStatus({ state: 'syncing', text: 'Applying cloud save…', ...userFields(user) });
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
      if (cloudObj && compareSaveProgress(cloudObj, localObj) > 0) {
        const mergedCloudRaw = (hooks.mergeIapRaw && localObj) ? hooks.mergeIapRaw(data.save, localObj) : data.save;
        const rawToApply = mergedCloudRaw || data.save;
        if (canApply) {
          setStatus({ state: 'syncing', text: 'Found a further-ahead cloud save — loading it…', ...userFields(user) });
          hooks.applyCloudRaw(rawToApply);
          return; // page reloads with the cloud save as local
        }
        pendingCloudApplyRaw = rawToApply;
        setStatus({
          state: 'ready',
          text: 'Cloud save ready — will sync when leaving battle.',
          canSync: true,
          canGoogle: !!user.isAnonymous,
          canSignOut: !user.isAnonymous,
          ...userFields(user),
        });
        return;
      }
      if (cloudObj && hooks.mergeIapRaw && canApply) {
        const localRaw = hooks.getRaw();
        const mergedLocalRaw = localRaw ? hooks.mergeIapRaw(localRaw, cloudObj) : null;
        if (mergedLocalRaw && mergedLocalRaw !== localRaw) {
          setStatus({ state: 'syncing', text: 'Restoring cloud purchases into save…', ...userFields(user) });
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
    setStatus({
      state: 'error',
      text: 'Cloud check failed (' + shortErr(e) + ') — playing offline.',
      canSync: true,
      ...userFields(user),
    });
  } finally {
    reconciling = false;
  }
}

export async function cloudBoot(h) {
  hooks = h;
  if (!FIREBASE_CONFIG) {
    setStatus({
      configured: false,
      state: 'off',
      text: 'Cloud save is not set up yet — progress lives on this device only.',
      ...userFields(null),
    });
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
        if (lastAccountKey !== null) notifyAccountChange(null);
        setStatus({ ...userFields(null), canGoogle: false, canSync: false, canSignOut: false });
        try { await fb.authM.signInAnonymously(auth); }
        catch (e) { setStatus({ state: 'error', text: 'Cloud sign-in failed (' + shortErr(e) + ') — playing offline.' }); }
        return;
      }
      readyStatus();
      notifyAccountChange(u);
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
      if (user) notifyAccountChange(user);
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

function isLinkConflictError(e) {
  const code = e && e.code;
  return code === 'auth/credential-already-in-use' ||
    code === 'auth/account-exists-with-different-credential' ||
    code === 'auth/email-already-in-use';
}

function isSignInCancelled(e) {
  if (!e) return false;
  const code = String(e.code || '');
  const msg = String(e.message || '');
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return true;
  return /cancel|dismiss|12501/i.test(code + ' ' + msg);
}

export async function cloudGoogle() {
  if (!FIREBASE_CONFIG) {
    return { ok: false, cancelled: false, user: null, error: 'not-configured' };
  }
  if (!booted || !fb || !auth) {
    if (hooks) await cloudBoot(hooks);
    else return { ok: false, cancelled: false, user: null, error: 'not-booted' };
  }
  if (!auth || !fb) {
    return { ok: false, cancelled: false, user: null, error: 'not-ready' };
  }
  const isNative = isNativePlatform();
  setStatus({
    state: 'signing-in',
    text: 'Signing in with Google…',
    canGoogle: false,
    canSync: false,
    canSignOut: false,
  });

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
        try {
          user = (await fb.authM.linkWithCredential(user, cred)).user;
        } catch (le) {
          if (!isLinkConflictError(le)) throw le;
          user = (await fb.authM.signInWithCredential(auth, cred)).user;
        }
      } else {
        user = (await fb.authM.signInWithCredential(auth, cred)).user;
      }
      resetSessionState();
      readyStatus();
      notifyAccountChange(user);
      await reconcile();
      return { ok: true, cancelled: false, user: userFields(user), error: null };
    } catch (e) {
      if (isSignInCancelled(e)) {
        readyStatus();
        return { ok: false, cancelled: true, user: null, error: null };
      }
      const err = shortErr(e);
      setStatus({
        state: 'error',
        text: 'Google sign-in failed (' + err + ').',
        canGoogle: !!(user && user.isAnonymous),
        canSync: !!user,
        canSignOut: !!(user && !user.isAnonymous),
        ...userFields(user),
      });
      return { ok: false, cancelled: false, user: null, error: err };
    }
  }

  try {
    const provider = new fb.authM.GoogleAuthProvider();
    let cred;
    if (user && user.isAnonymous) {
      cred = await fb.authM.linkWithPopup(user, provider);
    } else {
      cred = await fb.authM.signInWithPopup(auth, provider);
    }
    user = cred.user;
    resetSessionState();
    readyStatus();
    notifyAccountChange(user);
    await reconcile();
    return { ok: true, cancelled: false, user: userFields(user), error: null };
  } catch (e) {
    if (isLinkConflictError(e) && user && user.isAnonymous) {
      try {
        const provider = new fb.authM.GoogleAuthProvider();
        const errCred = fb.authM.GoogleAuthProvider.credentialFromError
          ? fb.authM.GoogleAuthProvider.credentialFromError(e)
          : e.credential;
        const cred = errCred
          ? await fb.authM.signInWithCredential(auth, errCred)
          : await fb.authM.signInWithPopup(auth, provider);
        user = cred.user;
        resetSessionState();
        readyStatus();
        notifyAccountChange(user);
        await reconcile();
        return { ok: true, cancelled: false, user: userFields(user), error: null };
      } catch (e2) {
        if (isSignInCancelled(e2)) {
          readyStatus();
          return { ok: false, cancelled: true, user: null, error: null };
        }
        const err2 = shortErr(e2);
        setStatus({
          state: 'error',
          text: 'Google sign-in failed (' + err2 + ').',
          canGoogle: !!(user && user.isAnonymous),
          canSync: !!user,
          canSignOut: !!(user && !user.isAnonymous),
          ...userFields(user),
        });
        return { ok: false, cancelled: false, user: null, error: err2 };
      }
    }
    if (isSignInCancelled(e)) {
      readyStatus();
      return { ok: false, cancelled: true, user: null, error: null };
    }
    const err = shortErr(e);
    setStatus({
      state: 'error',
      text: 'Google sign-in failed (' + err + ').',
      canGoogle: !!(user && user.isAnonymous),
      canSync: !!user,
      canSignOut: !!(user && !user.isAnonymous),
      ...userFields(user),
    });
    return { ok: false, cancelled: false, user: null, error: err };
  }
}

export async function cloudSignOut() {
  if (!auth || !fb) return;
  resetSessionState();
  try {
    // Also clear the native plugin's Google session so the next LINK GOOGLE
    // shows the account picker again instead of silently reusing the account.
    if (isNativePlatform()) {
      const { FirebaseAuthentication } = await import('@capacitor-firebase/authentication');
      await FirebaseAuthentication.signOut();
    }
  } catch {}
  try { await fb.authM.signOut(auth); } catch {}
  // onAuthStateChanged fires with null and a fresh guest session starts,
  // so cloud backup keeps working; the Google account's save stays stored.
}
