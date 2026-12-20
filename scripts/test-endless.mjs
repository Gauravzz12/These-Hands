import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { endlessWaveScaling, endlessWaveCoins, endlessWaveGems, endlessDraftPicks, endlessNextFoeIdx, ENDLESS_BUFFS } from '../src/game/endless.js';
import { computeScaledEnemyStats } from '../src/game/challenges.js';

test('wave scaling: warm-up start, monotonic ramp, surge every 5', () => {
  const w1 = endlessWaveScaling(1), w5 = endlessWaveScaling(5), w10 = endlessWaveScaling(10);
  assert.equal(w1.hpMult, 0.45); assert.equal(w1.atkMult, 0.36); assert.equal(w1.surge, false);
  assert.equal(w5.surge, true); assert.equal(w10.surge, true);
  assert.ok(w5.hpMult > endlessWaveScaling(4).hpMult * 1.2, 'surge jumps');
  for (let w = 2; w <= 20; w++) {
    if (w % 5 !== 1) assert.ok(endlessWaveScaling(w).atkMult > endlessWaveScaling(w - 1).atkMult);
    assert.ok(endlessWaveScaling(w).intervalMult >= 0.8);
  }
});

test('rewards: coins grow per wave, gems only on surge', () => {
  assert.ok(endlessWaveCoins(10, 100000) > endlessWaveCoins(1, 100000) * 2);
  assert.equal(endlessWaveGems(1), 0); assert.equal(endlessWaveGems(4), 0);
  assert.equal(endlessWaveGems(5), 2); assert.equal(endlessWaveGems(10), 3);
  assert.ok(endlessWaveGems(100) <= 8);
});

test('draft: 3 distinct picks, owned once-buffs excluded', () => {
  const picks = endlessDraftPicks({ cornerShield: true, vampTape: true, bellRinger: true });
  assert.equal(picks.length, 3);
  assert.equal(new Set(picks.map((p) => p.id)).size, 3);
  assert.ok(!picks.some((p) => ['cornerShield', 'vampTape', 'bellRinger'].includes(p.id)));
  assert.ok(ENDLESS_BUFFS.some((b) => b.id === 'greed'));
});

test('foe pick avoids recent, pool fallback', () => {
  for (let i = 0; i < 50; i++) assert.ok(![2, 3, 4].includes(endlessNextFoeIdx([1, 2, 3, 4, 5], [2, 3, 4])));
  assert.equal(endlessNextFoeIdx([], []), 1);
});

// Balance sim vs calibrated mode scaling: eff DPS 1.85x theoretical,
// mitigation 38%, +12% heal/wave, draft ~+18% dmg every 3 waves.
// Typical run should qualify (Wave 5) but end by attrition ~8-14.
test('sim: typical run clears wave 5, ends by attrition before wave 16', () => {
  const dps = 10000, maxHp = 5000;
  let hp = maxHp, dmgBuff = 1, cleared = 0;
  for (let wave = 1; wave <= 30; wave++) {
    const sc = endlessWaveScaling(wave);
    const foe = computeScaledEnemyStats({ enemyDef: { atkInterval: 1.8 }, playerDps: dps, playerMaxHp: maxHp, difficulty: 'normal', hpMult: sc.hpMult, atkMult: sc.atkMult, intervalMult: sc.intervalMult });
    const koSec = foe.hp / (dps * 1.85 * dmgBuff);
    const hits = koSec / foe.atkInterval;
    hp -= hits * foe.atkDmg * (1 - 0.38);
    if (hp <= 0) break;
    cleared = wave;
    hp = Math.min(maxHp, hp + maxHp * 0.12);
    if (wave % 3 === 0) dmgBuff *= 1.18;
  }
  assert.ok(cleared >= 5, `qualify reachable, cleared ${cleared}`);
  assert.ok(cleared <= 15, `attrition ends run, cleared ${cleared}`);
});

test('engine wiring: endless playable, leaderboard records endlessWave', () => {
  const eng = readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.ok(eng.includes('function openEndlessModal()'));
  assert.ok(eng.includes('function onEndlessWaveWin()'));
  assert.ok(eng.includes('recordWeeklyBoardScore("endless"'));
  assert.ok(eng.includes('if(s>(wb.endlessWave||0))wb.endlessWave=s'), 'endless score not folded into prize');
  assert.ok(eng.includes('"▶ PLAY ENDLESS"'));
  assert.ok(app.includes('id="hubEndlessCard"') && app.includes('id="endlessOverlay"'));
  assert.ok(app.includes('HOW LONG you last'));
});
