import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { compareSaveObjs, compareSaveProgress } from '../src/game/saveCompare.js';

const base = { defeated: [0, 1, 2], level: 8, coins: 12000, attrs: { power: 5 }, lastSeen: 1000 };

test('cloud: lastSeen-only difference is NOT progress (no reload loop)', () => {
  const cloud = { ...base, lastSeen: 999999 };
  assert.equal(compareSaveObjs(cloud, base), 1); // full ranking: newer
  assert.equal(compareSaveProgress(cloud, base), 0); // progress: equal -> never apply+reload
});

test('cloud: real progress still wins', () => {
  assert.equal(compareSaveProgress({ ...base, defeated: [0, 1, 2, 3] }, base), 1);
  assert.equal(compareSaveProgress({ ...base, level: 9 }, base), 1);
  assert.equal(compareSaveProgress(base, { ...base, level: 9 }), -1);
});

test('canvas stability guards present', () => {
  const src = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.ok(!/getContext\("2d",\{[^}]*desynchronized/.test(src), 'desync canvas blanks Android WebView');
  assert.ok(src.includes('"contextlost"') && src.includes('"contextrestored"'));
  assert.ok(src.includes('recreateCanvas'));
  assert.ok(src.includes('_autoPausedByHide'), 'hide-paused fight must resume on show');
  assert.ok(src.includes('thCloudReloadGuard'), 'cloud reload loop guard');
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('id="preBoot"'), 'inline loading screen, no white flash');
});

test('banner never strands in gameplay', () => {
  const bridge = fs.readFileSync(new URL('../src/services/nativeBridge.js', import.meta.url), 'utf8');
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  assert.ok(bridge.includes('_reconcileBanner') && bridge.includes('_bannerGen'), 'coalesced desired-state banner reconciler');
  assert.ok(bridge.includes('AdMob.removeBanner()'), 'hide destroys native banner view (hidden view can resurrect over gameplay)');
  assert.ok(eng.includes('Ads.refreshBanner(true);if(G.tab!=="battle")return;'), '1s battle watchdog self-heals banner');
  assert.ok(!bridge.includes('if (!this.bannerVisible && !this._bannerPending) return true;'), 'hide must always reach native (desync no-op stranded banner in battle)');
  assert.ok(bridge.includes('if (h > 0 && !this._wantBanner) this.hideBanner();'), 'late show self-heals via SizeChanged');
  assert.ok(eng.includes('Ads.refreshBanner(true);if((name==="home"||_fromBattleEnd)'), 'switchTab force re-asserts banner state');
  assert.ok(eng.includes('function spawnEnemy(initial){try{Ads.refreshBanner(true)}'), 'fight start force-hides banner');
  assert.ok(eng.includes('_ovOpen("challengeOverlay")') && eng.includes('_ovOpen("prizeOverlay")'), 'mode config overlays are gameplay for banner');
});
