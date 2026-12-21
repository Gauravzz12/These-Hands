import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { decideSnapshotAction, SNAPSHOT_NAME } from '../src/game/playGames.js';

const base = { defeated: [0, 1, 2], level: 8, coins: 12000, attrs: { power: 5 }, lastSeen: 1000 };

test('pgs: snapshot decision mirrors Firebase progress ranking', () => {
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

test('pgs: JS layer keeps Firebase fallback and never prompts on boot', () => {
  const js = fs.readFileSync(new URL('../src/game/playGames.js', import.meta.url), 'utf8');
  assert.ok(js.includes('isAuthenticated()'), 'silent boot check');
  assert.ok(!/playGamesBoot[\s\S]*?plugin\.signIn\(\)[\s\S]*?^}/m.test(js.split('playGamesSignIn')[0]),
    'boot must not call manual signIn');
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.ok(eng.includes('playGamesBoot(Object.assign({},__cloudHooks'));
  assert.ok(eng.includes('cloudBoot(__cloudHooks)'), 'Firebase boot unchanged');
  assert.ok(eng.includes('const res=await cloudGoogle();'), 'Firebase Google fallback kept');
  assert.ok(eng.includes('playGamesNotifySaved()'));
  assert.ok(eng.includes('PLAY GAMES LINKED'));
});
