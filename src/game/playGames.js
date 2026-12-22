// Google Play Games Services (Android): THE cloud save. Sign-in +
// Snapshots only — the old Firestore save sync is removed. Web has no
// cloud save: progress stays on the device (localStorage), which the UI
// says plainly. Leaderboards keep their own Firebase session
// (firebaseSession.js) and never touch save data.
//
// Sign-out / switch account: Play Games v2 has NO in-game sign-out API
// (Google removed it; account management lives in OS settings:
// Settings → Google → All services → Play Games → Sign in account →
// Idle Slapper → Change). Best possible in-game flow, implemented here:
//  - SIGN OUT = local disconnect: flush + stash this account's save slot,
//    stop syncing, remember the disconnect so auto-sign-in on next launch
//    does not silently re-link. Local progress stays playable as guest.
//  - SWITCH ACCOUNT = local disconnect + open Play Games / Settings with
//    guidance; when the player returns and taps SIGN IN, the new player
//    id is detected and saves are swapped per-account (see below).
//
// Per-account isolation: the device remembers which player id owns the
// current local save (hooks.getOwnerId/setOwnerId) and keeps a stashed
// local slot per player id (hooks.stashSlot/getSlot). When a different
// player signs in, the previous save is stashed under its owner and the
// new account loads ITS slot, else ITS snapshot, else starts fresh —
// one account's progress is never pushed into another's snapshot, and
// pushes are blocked while owner != signed-in player. First ever sign-in
// (no owner yet) claims the existing local save and compares it against
// the snapshot by progress, so existing players keep their progress.
import { compareSaveProgress, shouldPushSave } from './saveCompare.js';

export const SNAPSHOT_NAME = 'idle-slapper-save';
const DISCONNECTED_KEY = 'thPlayGamesDisconnected.v1';
export const SWITCH_GUIDANCE = 'Settings → Google → All services → Play Games → Sign in account → Idle Slapper → Change, then return here and tap SIGN IN.';

let hooks = null;
let plugin = null;
let booted = false;
let bootPromise = null; // single-flight: tap during boot joins it, never races a second boot
let reconciled = false;
let reconciling = false;
let pushTimer = 0;
let pushing = false;
let lastPushedRaw = null;
let pendingApplyRaw = null;
let accountBlocked = false; // signed-in player != local save owner, switch unresolved

let status = {
  configured: false,
  native: false,
  signedIn: false,
  disconnected: false,
  playerId: null,
  displayName: null,
  avatarUrl: null,
  state: 'off', // off | guest | signing-in | ready | synced | error
  text: '',
  lastSyncAt: 0,
  syncing: false,
  canSignIn: false,
  canSignOut: false,
  canSync: false,
  canSwitch: false,
  lastError: '', // visible diagnostic (code/message) in Settings
  appId: null,
};

function isNativePlatform() {
  return !!(typeof window !== 'undefined' && window.Capacitor
    && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
}

function setStatus(patch) {
  status = Object.assign({}, status, { native: isNativePlatform() }, patch);
  status.canSignIn = !!(!status.signedIn && status.state !== 'signing-in'); // button always visible for guests; tap retries init
  status.canSignOut = !!(status.configured && status.signedIn && !status.syncing);
  status.canSync = !!(status.configured && status.signedIn && !accountBlocked && !status.syncing);
  status.canSwitch = !!(status.configured && status.signedIn && !status.syncing);
  if (hooks && hooks.onStatus) { try { hooks.onStatus(status); } catch {} }
}

export function playGamesGetStatus() { return status; }

function shortErr(e) {
  if (!e) return 'error';
  const code = e.code != null && String(e.code).trim() !== '' ? String(e.code) : '';
  const msg = e.message ? String(e.message) : '';
  const s = code && msg && msg.indexOf(code) < 0 ? code + ': ' + msg : (msg || code || 'error');
  return s.slice(0, 180);
}
function diag(e, where) {
  const err = shortErr(e);
  setStatus({ lastError: where + ' failed — ' + err });
  return err;
}

function withTimeout(promise, ms, label) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(label + ' timed out')), ms)),
  ]);
}

function disconnectedId() {
  try { return localStorage.getItem(DISCONNECTED_KEY) || null; } catch { return null; }
}
function setDisconnected(id) {
  try {
    if (id) localStorage.setItem(DISCONNECTED_KEY, String(id));
    else localStorage.removeItem(DISCONNECTED_KEY);
  } catch {}
}

// Pure decision helper (unit-tested): snapshot vs local for the SAME owner.
// 'apply' snapshot progress strictly ahead -> load it
// 'push'  local ahead/equal and may overwrite -> write snapshot
// 'none'  nothing to do
export function decideSnapshotAction(localObj, snapshotObj) {
  if (!snapshotObj) return localObj ? 'push' : 'none';
  if (!localObj) return 'apply';
  if (compareSaveProgress(snapshotObj, localObj) > 0) return 'apply';
  return shouldPushSave(localObj, snapshotObj) ? 'push' : 'none';
}

// Pure decision helper (unit-tested): what a sign-in means for local save.
// 'claim'         first sign-in ever: local save becomes this account's
// 'same'          same owner as before: normal progress reconcile
// 'load-slot'     different account with a stashed local slot: load it
// 'load-snapshot' different account, no slot, snapshot exists: load it
// 'fresh'         different account, nothing anywhere: start fresh
// 'blocked'       different account but snapshot state unknown (load
//                 failed): touch nothing, never push across accounts
export function decideAccountAction(prevOwnerId, nextPlayerId, hasSlot, snapshotState) {
  if (!nextPlayerId) return 'blocked';
  if (!prevOwnerId) return 'claim';
  if (prevOwnerId === nextPlayerId) return 'same';
  if (hasSlot) return 'load-slot';
  if (snapshotState === 'found') return 'load-snapshot';
  if (snapshotState === 'empty') return 'fresh';
  return 'blocked';
}

async function getPlugin() {
  if (plugin) return true;
  // Timeout the dynamic import too: a hung chunk load must surface as a
  // visible diagnostic, never as a tap that silently does nothing.
  const { registerPlugin } = await withTimeout(import('@capacitor/core'), 8000, 'Play Games bridge load');
  plugin = registerPlugin('PlayGames');
  // NEVER return/await the Capacitor proxy itself: promise resolution
  // probes `.then` on it, and the proxy throws for unimplemented plugins,
  // leaving the promise unsettled forever (tap does nothing, no error).
  // Callers use the module-level `plugin` instead.
  return true;
}

function notifyAccount() {
  if (hooks && hooks.onAccountChange) {
    try {
      hooks.onAccountChange(status.signedIn && status.playerId
        ? { playerId: status.playerId, displayName: status.displayName }
        : null);
    } catch {}
  }
}

async function refreshPlayer() {
  try {
    const p = await withTimeout(plugin.getPlayer(), 15000, 'Play Games player');
    if (p && p.signedIn && p.playerId) {
      setStatus({
        playerId: p.playerId,
        displayName: p.displayName || null,
        avatarUrl: p.avatarUrl || null,
      });
      return p;
    }
  } catch (e) { diag(e, 'Play Games player check'); }
  return null;
}

function ownerMatches() {
  if (!hooks || !hooks.getOwnerId) return true;
  const owner = hooks.getOwnerId();
  return !owner || owner === status.playerId;
}

async function pushNow() {
  if (!status.configured || !status.signedIn || !plugin || pushing) return false;
  if (accountBlocked || !ownerMatches()) return false; // never cross accounts
  const raw = hooks && hooks.getRaw ? hooks.getRaw() : null;
  if (!raw || raw === lastPushedRaw) return true;
  pushing = true;
  try {
    // Compare before writing so a stale device can never clobber a
    // further-ahead snapshot.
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
    setStatus({ state: 'error', text: 'Play Games sync failed (' + shortErr(e) + ') — progress is safe on this device, will retry.' });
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
// heavier than a local write; hide/reset/sign-out flush immediately).
export function playGamesNotifySaved() {
  if (!status.configured || !status.signedIn || accountBlocked) return;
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

// Same-owner reconcile: progress compare, further-ahead copy wins.
async function reconcile() {
  if (reconciled || reconciling || !status.signedIn || !plugin || accountBlocked) return;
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
    setStatus({ state: 'error', text: 'Play Games check failed (' + shortErr(e) + ') — playing with on-device save.' });
  } finally {
    reconciling = false;
  }
}

// Resolve signed-in player vs local save owner. Handles first claim,
// same account, and account switch with slot/snapshot/fresh isolation.
// Returns true when sync may proceed for this player.
async function ensureAccount() {
  const nextId = status.playerId;
  if (!nextId || !hooks) return false;
  const prevOwner = hooks.getOwnerId ? hooks.getOwnerId() : null;
  if (!prevOwner || prevOwner === nextId) {
    if (!prevOwner && hooks.setOwnerId) hooks.setOwnerId(nextId); // claim local save
    accountBlocked = false;
    reconciled = false;
    await reconcile();
    return true;
  }
  // Different account: stash the previous owner's save before touching
  // anything, then load only what belongs to the new account.
  const slot = hooks.getSlot ? hooks.getSlot(nextId) : null;
  let snapshotState = 'unknown';
  let snapshotData = null;
  if (!slot) {
    try {
      const snap = await withTimeout(plugin.loadSnapshot({ name: SNAPSHOT_NAME }), 20000, 'Play Games load');
      if (snap && snap.found && snap.data && hooks.parseRaw && hooks.parseRaw(snap.data)) {
        snapshotState = 'found';
        snapshotData = snap.data;
      } else if (snap && !snap.found) {
        snapshotState = 'empty';
      }
    } catch {
      snapshotState = 'unknown';
    }
  }
  const action = decideAccountAction(prevOwner, nextId, !!slot, snapshotState);
  if (action === 'blocked') {
    accountBlocked = true;
    setStatus({
      state: 'error',
      text: 'Different Play Games account detected, but its cloud save could not be checked. Nothing was overwritten — check connection and tap SYNC.',
    });
    return false;
  }
  const currentRaw = hooks.getRaw ? hooks.getRaw() : null;
  if (currentRaw && hooks.stashSlot) hooks.stashSlot(prevOwner, currentRaw);
  if (hooks.setOwnerId) hooks.setOwnerId(nextId);
  accountBlocked = false;
  if (action === 'load-slot') {
    setStatus({ state: 'ready', text: 'Switching to ' + (status.displayName || 'this account') + ' — loading its save…' });
    hooks.applyAccountRaw(slot); // reloads; reconcile runs on next boot
    return true;
  }
  if (action === 'load-snapshot') {
    setStatus({ state: 'ready', text: 'Switching to ' + (status.displayName || 'this account') + ' — loading its cloud save…' });
    hooks.applyAccountRaw(snapshotData);
    return true;
  }
  // fresh: new account starts its own progress; previous save stays stashed.
  setStatus({ state: 'ready', text: 'New Play Games account — starting fresh. Previous account save is kept on this device.' });
  hooks.startFreshAccount(nextId); // clears local save + reloads
  return true;
}

async function afterAuthenticated() {
  const p = await refreshPlayer();
  if (!p) {
    setStatus({ signedIn: false, state: 'guest', text: 'Sign in with Play Games to back up progress.' });
    return false;
  }
  setStatus({
    signedIn: true,
    disconnected: false,
    state: 'ready', lastError: '',
    text: 'Play Games · ' + (status.displayName || 'signed in') + ' · cloud save on',
  });
  notifyAccount();
  return ensureAccount();
}

export function playGamesBoot(h) {
  hooks = h;
  if (bootPromise) return bootPromise;
  bootPromise = playGamesBootInner().finally(() => { bootPromise = null; });
  return bootPromise;
}

async function playGamesBootInner() {
  if (!isNativePlatform()) {
    setStatus({
      configured: false, native: false, signedIn: false, state: 'off',
      text: 'Play Games cloud save is Android-only — web progress stays on this device.',
    });
    return;
  }
  if (booted) return;
  booted = true;
  try {
    await getPlugin();
    const init = await withTimeout(plugin.initialize(), 10000, 'Play Games init');
    if (!init || !init.configured) {
      booted = false; // allow SIGN IN tap to retry init instead of hiding the button
      setStatus({ configured: false, state: 'guest', lastError: 'Play Games init returned configured=false (appId=' + ((init && init.appId) || 'none') + ', package=' + ((init && init.packageName) || 'unknown') + ') — SDK init or app id problem.', text: 'Progress lives on this device only. Tap SIGN IN WITH GOOGLE PLAY to back it up.' });
      return;
    }
    setStatus({ configured: true, appId: init.appId || null, state: 'guest', text: 'Sign in with Play Games to back up progress.' });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') playGamesFlush();
    });
    if (disconnectedId()) {
      // Player signed out locally: do not silently re-link on launch,
      // even though PGS auto-authenticates at OS level.
      setStatus({
        signedIn: false, disconnected: true, state: 'guest',
        text: 'Signed out on this device — progress is local only. Tap SIGN IN to reconnect Play Games.',
      });
      return;
    }
    // Silent check only — PGS v2 auto-signs-in at launch when the player
    // has a Play Games profile; never prompt unprompted from boot.
    const auth = await withTimeout(plugin.isAuthenticated(), 15000, 'Play Games auth');
    if (auth && auth.error) setStatus({ lastError: 'Auto sign-in check failed — ' + auth.error });
    if (auth && auth.signedIn) await afterAuthenticated();
  } catch (e) {
    // Misconfigured PGS must never break the game; local save continues.
    booted = false; // SIGN IN tap retries
    setStatus({ configured: false, state: 'guest', lastError: 'Play Games start failed — ' + shortErr(e), text: 'Progress lives on this device only. Tap SIGN IN WITH GOOGLE PLAY to back it up.' });
  }
}

// Manual sign-in from the account button. A tap must ALWAYS produce
// immediate visible feedback: status flips to signing-in synchronously,
// before any await (boot retry included), and every failure path leaves
// a persistent lastError diagnostic in Settings.
export async function playGamesSignIn() {
  setStatus({ state: 'signing-in', lastError: '', text: 'Signing in with Play Games…' });
  try {
    if (!isNativePlatform()) {
      setStatus({ state: 'off', lastError: 'Sign-in tapped but this is not the Android app (Play Games is Android-only).', text: 'Play Games cloud save is Android-only — web progress stays on this device.' });
      return { ok: false, configured: false, error: 'not-native' };
    }
    if ((!booted || !status.configured) && hooks) { booted = false; await playGamesBoot(hooks); }
    if (!status.configured || !plugin) {
      const why = status.lastError || 'native PlayGames plugin did not report configured (app id / SDK init)';
      setStatus({ state: 'guest', lastError: 'Sign-in could not start — ' + why, text: 'Play Games could not start on this device yet — progress is safe locally. Tap SIGN IN WITH GOOGLE PLAY to retry.' });
      return { ok: false, configured: false, error: 'not-configured: ' + why };
    }
    if (status.signedIn && !accountBlocked) { await reconcile(); return { ok: true, configured: true, error: null }; }
    setStatus({ state: 'signing-in', text: 'Signing in with Play Games…' });
    const res = await withTimeout(plugin.signIn(), 60000, 'Play Games sign-in');
    if (!res || !res.signedIn) {
      setStatus({ state: 'guest', lastError: 'Sign-in returned not-authenticated (no account chosen, or Play Games profile missing/blocked for this account).', text: 'Play Games sign-in was not completed.' });
      return { ok: false, configured: true, error: 'not-signed-in' };
    }
    setDisconnected(null);
    const ok = await afterAuthenticated();
    return { ok: !!ok, configured: true, error: ok ? null : 'account-check-failed' };
  } catch (e) {
    const err = diag(e, 'Sign-in');
    setStatus({ state: 'error', text: 'Play Games sign-in failed (' + err + ').' });
    return { ok: false, configured: true, error: err };
  }
}

// Manual SYNC tap: ALWAYS visible feedback. syncing flips synchronously
// (button spinner/disabled via onStatus), a minimum spin time so a fast
// no-op sync is still seen, and success always refreshes lastSyncAt +
// status text even when the snapshot already matched (pushNow no-op used
// to leave the old time on screen — tap looked dead). Errors keep the
// error state/text reconcile/pushNow set, for the toast + card.
export async function playGamesSyncNow() {
  if (status.syncing) return false;
  if (!status.configured) {
    setStatus({ lastError: 'Sync tapped but Play Games is not configured on this device yet.' });
    return false;
  }
  if (!status.signedIn) {
    const res = await playGamesSignIn();
    return res.ok;
  }
  const startedAt = Date.now();
  setStatus({ syncing: true, state: 'syncing', lastError: '', text: 'Syncing with Play Games…' });
  let ok = false;
  try {
    if (accountBlocked) ok = await ensureAccount();
    else {
      reconciled = false;
      await reconcile();
      ok = status.state !== 'error' ? await pushNow() : false;
    }
    // pushNow returns false when a further-ahead snapshot is pending
    // apply — that is still a successful sync check, not an error.
    if (!ok && status.state !== 'error' && status.signedIn) ok = true;
  } catch (e) {
    const err = diag(e, 'Sync');
    setStatus({ state: 'error', text: 'Play Games sync failed (' + err + ') — progress is safe on this device.' });
    ok = false;
  }
  const elapsed = Date.now() - startedAt;
  if (elapsed < 650) await new Promise((r) => setTimeout(r, 650 - elapsed));
  if (ok && status.signedIn && status.state !== 'error') {
    const now = Date.now();
    setStatus({
      syncing: false, state: 'synced', lastSyncAt: now,
      text: 'Play Games · ' + (status.displayName || 'signed in') + ' · synced '
        + new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
  } else {
    setStatus({ syncing: false });
  }
  return ok;
}

// Local disconnect (PGS v2 has no in-game sign-out API): flush + stash,
// stop syncing, remember it across launches. Local save stays playable.
export async function playGamesSignOut() {
  if (!status.configured) return { ok: false, error: 'not-configured' };
  try { await playGamesFlush(); } catch {}
  const owner = (hooks && hooks.getOwnerId && hooks.getOwnerId()) || status.playerId;
  const raw = hooks && hooks.getRaw ? hooks.getRaw() : null;
  if (owner && raw && hooks.stashSlot) { try { hooks.stashSlot(owner, raw); } catch {} }
  if (pushTimer) { clearTimeout(pushTimer); pushTimer = 0; }
  setDisconnected(status.playerId || owner || '1');
  reconciled = false;
  lastPushedRaw = null;
  pendingApplyRaw = null;
  accountBlocked = false;
  setStatus({
    signedIn: false, disconnected: true, playerId: null, displayName: null, avatarUrl: null,
    state: 'guest',
    text: 'Signed out on this device — progress is local only. Tap SIGN IN to reconnect Play Games.',
  });
  notifyAccount();
  return { ok: true };
}

// Switch account: disconnect locally, open Play Games / Android Settings
// where Google keeps account choice, and tell the player the exact path.
// On return, SIGN IN detects the new player and swaps saves per-account.
export async function playGamesSwitchAccount() {
  if (!isNativePlatform() || !status.configured) return { ok: false, opened: false, guidance: SWITCH_GUIDANCE };
  await playGamesSignOut();
  let opened = false;
  try {
    if (plugin && plugin.openAccountSettings) {
      const res = await withTimeout(plugin.openAccountSettings(), 10000, 'Play Games settings');
      opened = !!(res && res.opened);
    }
  } catch {}
  setStatus({
    state: 'guest',
    text: 'To switch account: ' + SWITCH_GUIDANCE,
  });
  return { ok: true, opened, guidance: SWITCH_GUIDANCE };
}

// Account/data deletion: delete the Play Games cloud-save snapshot, then
// local-disconnect WITHOUT flushing (a flush would recreate it). The
// caller wipes the local save; the Google account itself is Google's.
export async function playGamesDeleteCloudSave() {
  if (!isNativePlatform()) return { ok: true, deleted: false, reason: 'web' };
  try { await getPlugin(); } catch { return { ok: false, error: 'bridge' }; }
  if (!status.configured || !status.signedIn) {
    return { ok: true, deleted: false, reason: 'not-signed-in' };
  }
  if (pushTimer) { clearTimeout(pushTimer); pushTimer = 0; }
  try {
    const res = await withTimeout(plugin.deleteSnapshot({ name: SNAPSHOT_NAME }), 20000, 'Play Games delete');
    const deleted = !!(res && res.deleted);
    setDisconnected(status.playerId || '1');
    reconciled = false;
    lastPushedRaw = null;
    pendingApplyRaw = null;
    accountBlocked = false;
    setStatus({
      signedIn: false, disconnected: true, playerId: null, displayName: null, avatarUrl: null,
      state: 'guest',
      text: 'Cloud save deleted. Progress on this device is local only.',
    });
    notifyAccount();
    return { ok: deleted, deleted };
  } catch (e) {
    return { ok: false, error: shortErr(e) };
  }
}
