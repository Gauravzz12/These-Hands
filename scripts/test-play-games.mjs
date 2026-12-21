import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { decideSnapshotAction, decideAccountAction, SNAPSHOT_NAME } from '../src/game/playGames.js';

const base = { defeated: [0, 1, 2], level: 8, coins: 12000, attrs: { power: 5 }, lastSeen: 1000 };

test('pgs: snapshot decision mirrors progress ranking', () => {
  assert.equal(decideSnapshotAction(base, null), 'push', 'no snapshot -> write local');
  assert.equal(decideSnapshotAction(null, base), 'apply', 'no local -> load snapshot');
  assert.equal(decideSnapshotAction(null, null), 'none');
  assert.equal(decideSnapshotAction(base, { ...base, defeated: [0, 1, 2, 3] }), 'apply', 'snapshot ahead');
  assert.equal(decideSnapshotAction({ ...base, level: 9 }, base), 'push', 'local ahead');
  assert.equal(decideSnapshotAction(base, { ...base, lastSeen: 999999 }), 'none',
    'newer timestamp alone never applies (no reload loop) and is not overwritten');
  assert.equal(decideSnapshotAction({ ...base, wipedAt: 5000 }, { ...base, lastSeen: 1000 }), 'push',
    'reset tombstone beats stale snapshot');
  assert.equal(SNAPSHOT_NAME, 'idle-slapper-save');
});

test('pgs: dormant until console app id is set', () => {
  const strings = fs.readFileSync(new URL('../android/app/src/main/res/values/strings.xml', import.meta.url), 'utf8');
  const m = strings.match(/play_games_app_id"[^>]*>([^<]+)</);
  assert.ok(m, 'play_games_app_id string exists');
  assert.ok(m[1].trim() === '0' || /^[0-9]{5,}$/.test(m[1].trim()),
    'app id is placeholder 0 or a real numeric PGS id');
  const plugin = fs.readFileSync(new URL(
    '../android/app/src/main/java/com/thesehands/game/PlayGamesPlugin.java', import.meta.url), 'utf8');
  assert.ok(plugin.includes('matches("[0-9]{5,}")'), 'native side refuses placeholder app id');
  assert.ok(plugin.includes('PlayGamesSdk.initialize'), 'official v2 SDK init');
  assert.ok(plugin.includes('RESOLUTION_POLICY_MOST_RECENTLY_MODIFIED'));
  assert.ok(plugin.includes('commitAndClose') && plugin.includes('readFully'));
});

test('pgs: manifest, gradle and registration wired', () => {
  const manifest = fs.readFileSync(new URL('../android/app/src/main/AndroidManifest.xml', import.meta.url), 'utf8');
  assert.ok(manifest.includes('com.google.android.gms.games.APP_ID'));
  assert.ok(manifest.includes('@string/play_games_app_id'));
  const gradle = fs.readFileSync(new URL('../android/app/build.gradle', import.meta.url), 'utf8');
  assert.ok(gradle.includes('play-services-games-v2'));
  const vars = fs.readFileSync(new URL('../android/variables.gradle', import.meta.url), 'utf8');
  assert.ok(/playServicesGamesV2Version\s*=\s*'22\.1\.0'/.test(vars));
  const main = fs.readFileSync(new URL(
    '../android/app/src/main/java/com/thesehands/game/MainActivity.java', import.meta.url), 'utf8');
  assert.ok(main.includes('registerPlugin(PlayGamesPlugin.class)'));
});

test('pgs: account isolation decisions (sign-out / switch / multiple accounts)', () => {
  assert.equal(decideAccountAction(null, 'p1', false, 'empty'), 'claim', 'first sign-in claims local save');
  assert.equal(decideAccountAction('p1', 'p1', false, 'unknown'), 'same');
  assert.equal(decideAccountAction('p1', 'p2', true, 'unknown'), 'load-slot', 'stashed slot wins, no snapshot check needed');
  assert.equal(decideAccountAction('p1', 'p2', false, 'found'), 'load-snapshot');
  assert.equal(decideAccountAction('p1', 'p2', false, 'empty'), 'fresh', 'new account never inherits previous progress');
  assert.equal(decideAccountAction('p1', 'p2', false, 'unknown'), 'blocked', 'unknown snapshot state touches nothing');
  assert.equal(decideAccountAction('p1', null, false, 'empty'), 'blocked');
});

test('pgs: only cloud save — Firestore save logic removed, leaderboard session kept', () => {
  const js = fs.readFileSync(new URL('../src/game/playGames.js', import.meta.url), 'utf8');
  assert.ok(js.includes('isAuthenticated()'), 'silent boot check');
  assert.ok(!/playGamesBoot[\s\S]*?plugin\.signIn\(\)[\s\S]*?^}/m.test(js.split('playGamesSignIn')[0]),
    'boot must not call manual signIn');
  assert.ok(js.includes('playGamesSignOut') && js.includes('playGamesSwitchAccount'), 'sign-out + switch exposed');
  assert.ok(js.includes('DISCONNECTED_KEY'), 'local disconnect remembered across launches');
  assert.ok(js.includes('accountBlocked') && js.includes('ownerMatches'), 'cross-account push guard');
  assert.ok(!js.includes('cloudSave'), 'no Firestore save module');
  assert.ok(!fs.existsSync(new URL('../src/game/cloudSave.js', import.meta.url)), 'cloudSave.js deleted');
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.ok(eng.includes('playGamesBoot(__pgHooks)'));
  assert.ok(!eng.includes('cloudBoot') && !eng.includes('cloudGoogle()'), 'no Firebase save wiring in engine');
  assert.ok(eng.includes('thPlayGamesOwner.v1') && eng.includes('thPlayGamesSlot.v1.'), 'per-account owner + slots');
  assert.ok(eng.includes('cloudSwitchBtn') && eng.includes('triggerPlayGamesSignOut'), 'sign-out/switch UI wired');
  assert.ok(eng.includes('PLAY GAMES LINKED'));
  const lb = fs.readFileSync(new URL('../src/game/leaderboard.js', import.meta.url), 'utf8');
  assert.ok(lb.includes('firebaseSession.js'), 'leaderboard keeps its own Firebase session');
  const sess = fs.readFileSync(new URL('../src/game/firebaseSession.js', import.meta.url), 'utf8');
  assert.ok(!sess.includes("'saves'") && !sess.includes('GoogleAuthProvider'), 'session never touches saves or Google sign-in');
  const rules = fs.readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
  assert.ok(!rules.includes('/saves/'), 'firestore rules: no save docs');
  assert.ok(rules.includes('/leaderboards/'), 'leaderboard rules kept');
  const plugin = fs.readFileSync(new URL(
    '../android/app/src/main/java/com/thesehands/game/PlayGamesPlugin.java', import.meta.url), 'utf8');
  assert.ok(plugin.includes('openAccountSettings'), 'native settings opener for account switch');
  const pkg = fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8');
  assert.ok(!pkg.includes('@capacitor-firebase/authentication'), 'firebase auth plugin removed');
});

test('pgs: sign-in button always visible for guests (not gated on configured)', () => {
  const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.ok(app.includes('id="cloudGoogleBtn">SIGN IN WITH GOOGLE PLAY'),
    'cloud card sign-in button rendered visible by default');
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.ok(eng.includes('g2.style.display=linked?"none":""'),
    'guest always sees sign-in; linked sees sign-out/switch instead');
  const js = fs.readFileSync(new URL('../src/game/playGames.js', import.meta.url), 'utf8');
  assert.ok(!js.includes('canSignIn = !!(status.configured'),
    'canSignIn not gated on native configured check');
  assert.ok(js.includes('booted = false; // SIGN IN tap retries'),
    'init failure allows retry from button tap');
  const css = fs.readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
  assert.ok(/#perfectDemo\{[^}]*top:38px/.test(css), 'practice card compact at top, off the target');
  assert.ok(!/#perfectDemo\{[^}]*bottom:38%/.test(css), 'practice card no longer covers target centre');
});

test('pgs: sign-in diagnostics visible, error codes not swallowed', () => {
  const plugin = fs.readFileSync(new URL(
    '../android/app/src/main/java/com/thesehands/game/PlayGamesPlugin.java', import.meta.url), 'utf8');
  assert.ok(plugin.includes('ApiException') && plugin.includes('getStatusCode()'),
    'native surfaces ApiException status code');
  assert.ok(plugin.includes('DEVELOPER_ERROR') && plugin.includes('12501'),
    'code names explain SHA-1/consent failures');
  const main = fs.readFileSync(new URL(
    '../android/app/src/main/java/com/thesehands/game/MainActivity.java', import.meta.url), 'utf8');
  assert.ok(main.includes('PlayGamesSdk.initialize(this)'),
    'SDK initialised in Activity.onCreate for auto sign-in');
  const js = fs.readFileSync(new URL('../src/game/playGames.js', import.meta.url), 'utf8');
  assert.ok(js.includes('lastError'), 'JS keeps visible diagnostic');
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.ok(eng.includes('pg.lastError'), 'Settings cloud card shows diagnostic');
});

test('pgs: tap never silent — proxy not awaited, immediate feedback, diagnostic', () => {
  const js = fs.readFileSync(new URL('../src/game/playGames.js', import.meta.url), 'utf8');
  assert.ok(!/return plugin;/.test(js),
    'getPlugin must not return Capacitor proxy (thenable probe hangs promise forever)');
  assert.ok(js.includes('NEVER return/await the Capacitor proxy'));
  const signIn = js.slice(js.indexOf('export async function playGamesSignIn'));
  assert.ok(signIn.indexOf("state: 'signing-in'") < signIn.indexOf('await playGamesBoot'),
    'signing-in status set synchronously before any await');
  assert.ok(js.includes('Sign-in could not start'), 'not-configured path leaves diagnostic');
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.ok(!eng.includes('playGamesSignIn().catch(()=>null)'), 'sign-in errors not swallowed');
  assert.ok(eng.includes('pgDelegated'), 'delegated click backup wiring present');
});

test('pgs: SYNC tap feedback + switch layout/guide (no dead tap, no overflow)', () => {
  const js = fs.readFileSync(new URL('../src/game/playGames.js', import.meta.url), 'utf8');
  const sync = js.slice(js.indexOf('export async function playGamesSyncNow'), js.indexOf('// Local disconnect'));
  assert.ok(sync.indexOf("syncing: true") < sync.indexOf('await reconcile'),
    'syncing state set synchronously before await (spinner/disabled immediately)');
  assert.ok(sync.includes('lastSyncAt: now'), 'success refreshes synced time even on no-op sync');
  assert.ok(js.includes('!status.syncing'), 'canSync/canSignOut/canSwitch blocked while syncing');
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.ok(eng.includes('triggerPlayGamesSync') && eng.includes('Cloud save synced'),
    'sync tap: immediate button feedback + success toast with time');
  assert.ok(eng.includes('Sync failed'), 'sync error toast');
  assert.ok(eng.includes('cloudSwitchGuide') && eng.includes('confirmPlayGamesSwitch'),
    'switch explains in-app before opening settings');
  assert.ok(eng.includes('__pgSwitchReturn'), 'return-from-settings sign-in prompt');
  const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.ok(app.includes('id="cloudSwitchGuide"') && app.includes('OPEN SETTINGS'),
    'switch guide card with steps + confirm/cancel');
  const css = fs.readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
  assert.ok(/\.cloud-switch-btn,\s*\n\.set-cloud-actions \.cloud-google-btn \{\s*\n\s*flex: 1 1 100%;/.test(css),
    'switch button full-width row, label cannot overflow');
  assert.ok(!/\.set-cloud-actions \.set-toggle \{[^}]*white-space: nowrap/.test(css),
    'cloud action labels wrap instead of clipping');
  assert.ok(css.includes('cloudSyncSpin'), 'sync spinner animation');
});
