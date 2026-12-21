// Google Play Games Services (Android): sign-in + Snapshots cloud save.
//
// Layered ON TOP of the Firebase cloud save (cloudSave.js), never replacing
// it: web keeps Firebase only, Android gets both, and whichever cloud copy
// is further ahead by progress wins (same ranking as Firebase reconcile).
//
// Dormant until configured: the native plugin reports configured=false
// until the Play Console PGS project exists and its numeric app id is in
// android/app/src/main/res/values/strings.xml (play_games_app_id).
// See PLAY_GAMES_SETUP.md. While dormant this module makes no SDK calls
// beyond one initialize() probe and changes no behaviour.
import { compareSaveProgress, shouldPushSave } from './cloudSave.js';

export const SNAPSHOT_NAME = 'idle-slapper-save';

let hooks = null;
let plugin = null;
let booted = false;
let reconciled = false;
let reconciling = false;
let pushTimer = 0;
let pushing = false;
let lastPushedRaw = null;
let pendingApplyRaw = null;

let status = {
  configured: false,
  signedIn: false,
  playerId: null,
  displayName: null,
  avatarUrl: null,
  state: 'off', // off | guest | signing-in | ready | synced | error
  text: '',
  lastSyncAt: 0,
};

function isNativePlatform() {
  return !!(typeof window !== 'undefined' && window.Capacitor
    && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
}

function setStatus(patch) {
  status = Object.assign({}, status, patch);
  if (hooks && hooks.onStatus) { try { hooks.onStatus(status); } catch {} }
}

export function playGamesGetStatus() { return status; }

function shortErr(e) {
  const s = (e && (e.code || e.message)) || 'error';
  return String(s).slice(0, 64);
}

function withTimeout(promise, ms, label) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(label + ' timed out')), ms)),
  ]);
}

// Pure decision helper (unit-tested): what to do with a snapshot vs local.
// 'apply'  snapshot progress is strictly ahead -> load it
// 'push'   local is ahead/equal and may overwrite -> write snapshot
// 'none'   nothing to do (no local save, or snapshot ahead but unparseable)
export function decideSnapshotAction(localObj, snapshotObj) {
  if (!snapshotObj) return localObj ? 'push' : 'none';
  if (!localObj) return 'apply';
  if (compareSaveProgress(snapshotObj, localObj) > 0) return 'apply';
  return shouldPushSave(localObj, snapshotObj) ? 'push' : 'none';
}

async function getPlugin() {
  if (plugin) return plugin;
  const { registerPlugin } = await import('@capacitor/core');
  plugin = registerPlugin('PlayGames');
  return plugin;
}

async function refreshPlayer() {
  try {
    const p = await withTimeout(plugin.getPlayer(), 15000, 'Play Games player');
    if (p && p.signedIn) {
      setStatus({
        signedIn: true,
        playerId: p.playerId || null,
        displayName: p.displayName || null,
        avatarUrl: p.avatarUrl || null,
        state: status.state === 'synced' ? 'synced' : 'ready',
        text: 'Play Games · ' + (p.displayName || 'signed in') + ' · cloud save on',
      });
      return true;
    }
  } catch {}
  return false;
}

async function pushNow() {
  if (!status.configured || !status.signedIn || !plugin || pushing) return false;
  const raw = hooks && hooks.getRaw ? hooks.getRaw() : null;
  if (!raw || raw === lastPushedRaw) return true;
  pushing = true;
  try {
    // Compare before writing so a stale device can never clobber a
    // further-ahead snapshot (same guard as the Firebase push).
    const snap = await withTimeout(plugin.loadSnapshot({ name: SNAPSHOT_NAME }), 20000, 'Play Games load');
    if (snap && snap.found && snap.data && snap.data !== raw) {
      const snapObj = hooks.parseRaw ? hooks.parseRaw(snap.data) : null;
      const localObj = hooks.parseRaw ? hooks.parseRaw(raw) : null;
      if (snapObj && decideSnapshotAction(localObj, snapObj) === 'apply') {
        const merged = (hooks.mergeIapRaw && localObj) ? hooks.mergeIapRaw(snap.data, localObj) : snap.data;
        pendingApplyRaw = merged || snap.data;
        setStatus({ state: 'ready', text: 'Play Games save is further ahead — loading it instead of overwriting.' });
        return false;
      }
    }
    const localObj = hooks.parseRaw ? hooks.parseRaw(raw) : null;
    const res = await withTimeout(plugin.saveSnapshot({
      name: SNAPSHOT_NAME,
      data: raw,
      description: 'Level ' + ((localObj && localObj.level) || 1) + ' · Idle Slapper',
      progressValue: (localObj && localObj.level) || 1,
    }), 20000, 'Play Games save');
    if (res && res.saved) {
      lastPushedRaw = raw;
      const now = Date.now();
      setStatus({
        state: 'synced',
        lastSyncAt: now,
        text: 'Play Games · ' + (status.displayName || 'signed in') + ' · synced '
          + new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
      return true;
    }
    return false;
  } catch (e) {
    setStatus({ state: 'error', text: 'Play Games sync failed (' + shortErr(e) + ') — Firebase backup still on.' });
    return false;
  } finally {
    pushing = false;
  }
}

export async function playGamesFlush() {
  if (pushTimer) { clearTimeout(pushTimer); pushTimer = 0; }
  return pushNow();
}

// Debounced push after every local save write (15s: snapshot opens are
// heavier than a Firestore write; hide/reset flush immediately).
export function playGamesNotifySaved() {
  if (!status.configured || !status.signedIn) return;
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => { pushNow(); }, 15000);
}

export function playGamesFlushPendingApply() {
  if (!pendingApplyRaw || !hooks || !hooks.applyCloudRaw) return false;
  const canApply = typeof hooks.allowApply === 'function' ? hooks.allowApply() : !!hooks.allowApply;
  if (!canApply) return false;
  const raw = pendingApplyRaw;
  pendingApplyRaw = null;
  hooks.applyCloudRaw(raw);
  return true;
}

async function reconcile() {
  if (reconciled || reconciling || !status.signedIn || !plugin) return;
  reconciling = true;
  try {
    const snap = await withTimeout(plugin.loadSnapshot({ name: SNAPSHOT_NAME }), 20000, 'Play Games load');
    reconciled = true;
    if (snap && snap.found && snap.data) {
      const snapObj = hooks.parseRaw ? hooks.parseRaw(snap.data) : null;
      const localObj = hooks.getLocalObj ? hooks.getLocalObj() : null;
      const action = decideSnapshotAction(localObj, snapObj);
      if (action === 'apply') {
        const merged = (hooks.mergeIapRaw && localObj) ? hooks.mergeIapRaw(snap.data, localObj) : snap.data;
        const rawToApply = merged || snap.data;
        const canApply = typeof hooks.allowApply === 'function' ? hooks.allowApply() : !!hooks.allowApply;
        if (canApply) {
          setStatus({ state: 'ready', text: 'Found a further-ahead Play Games save — loading it…' });
          hooks.applyCloudRaw(rawToApply);
          return; // page reloads with the snapshot as local
        }
        pendingApplyRaw = rawToApply;
        setStatus({ state: 'ready', text: 'Play Games save ready — will sync when leaving battle.' });
        return;
      }
      if (snap.data === (hooks.getRaw ? hooks.getRaw() : null)) lastPushedRaw = snap.data;
    }
    await pushNow();
  } catch (e) {
    reconciled = false;
    setStatus({ state: 'error', text: 'Play Games check failed (' + shortErr(e) + ') — Firebase backup still on.' });
  } finally {
    reconciling = false;
  }
}

export async function playGamesBoot(h) {
  hooks = h;
  if (!isNativePlatform()) return; // web: Firebase only
  if (booted) return;
  booted = true;
  try {
    await getPlugin();
    const init = await withTimeout(plugin.initialize(), 10000, 'Play Games init');
    if (!init || !init.configured) {
      setStatus({ configured: false, state: 'off', text: '' });
      return; // dormant: PGS project not set up yet
    }
    setStatus({ configured: true, state: 'guest', text: 'Sign in with Play Games to back up progress.' });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') playGamesFlush();
    });
    // Silent check only — PGS v2 auto-signs-in at launch when the player
    // has a Play Games profile; never prompt unprompted from boot.
    const auth = await withTimeout(plugin.isAuthenticated(), 15000, 'Play Games auth');
    if (auth && auth.signedIn) {
      setStatus({ signedIn: true, state: 'ready' });
      await refreshPlayer();
      await reconcile();
    }
  } catch (e) {
    // Unconfigured/misconfigured PGS must never break the game.
    setStatus({ configured: false, state: 'off', text: '' });
  }
}

// Manual sign-in from the account button. Returns {ok, configured, error}
// so the caller can fall back to Firebase Google when PGS is unavailable.
export async function playGamesSignIn() {
  if (!isNativePlatform()) return { ok: false, configured: false, error: 'not-native' };
  if (!booted && hooks) await playGamesBoot(hooks);
  if (!status.configured || !plugin) return { ok: false, configured: false, error: 'not-configured' };
  if (status.signedIn) { await reconcile(); return { ok: true, configured: true, error: null }; }
  setStatus({ state: 'signing-in', text: 'Signing in with Play Games…' });
  try {
    const res = await withTimeout(plugin.signIn(), 60000, 'Play Games sign-in');
    if (!res || !res.signedIn) {
      setStatus({ state: 'guest', text: 'Play Games sign-in was not completed.' });
      return { ok: false, configured: true, error: 'not-signed-in' };
    }
    setStatus({ signedIn: true, state: 'ready' });
    await refreshPlayer();
    reconciled = false;
    await reconcile();
    return { ok: true, configured: true, error: null };
  } catch (e) {
    const err = shortErr(e);
    setStatus({ state: 'error', text: 'Play Games sign-in failed (' + err + ').' });
    return { ok: false, configured: true, error: err };
  }
}

export async function playGamesSyncNow() {
  if (!status.configured) return false;
  if (!status.signedIn) {
    const res = await playGamesSignIn();
    return res.ok;
  }
  reconciled = false;
  await reconcile();
  return pushNow();
}
