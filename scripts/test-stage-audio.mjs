import test from 'node:test';
import assert from 'node:assert/strict';
import { ENEMIES } from '../src/game/config.js';
import { WORLDS } from '../src/game/worlds.js';
import {
  STAGE_AUDIO_PROFILES,
  COMBO_MILESTONES,
  FIGHT_END_CONDITIONS,
  resolveEnemyAudio,
  resolveStageMusicKey,
  resolveStageSpace,
  computeMusicStepPlan,
  playStageSlap,
  playStageWhiff,
  playStageKo,
  playComboMilestone,
  stepStageMusic,
  shouldBattleMusicPlay,
  resolveVictoryCondition,
  playFightEndSfx,
} from '../src/game/stageAudio.js';

function createMockAudioCtx() {
  const stats = { osc: 0, buf: 0, gain: 0, filter: 0, badFreq: 0, badGain: 0 };
  const makeParam = (initVal) => ({
    value: initVal,
    setValueAtTime(v) {
      this.value = v;
      if (v <= 0 && initVal === 440) stats.badFreq++;
    },
    exponentialRampToValueAtTime(v) {
      if (v <= 0) stats.badGain++;
      this.value = v;
    },
    linearRampToValueAtTime(v) {
      this.value = v;
    },
    cancelScheduledValues() {},
  });
  const ctx = {
    currentTime: 0,
    sampleRate: 44100,
    createOscillator() {
      stats.osc++;
      return {
        type: 'sine',
        frequency: makeParam(440),
        connect() {},
        start() {},
        stop() {},
      };
    },
    createGain() {
      stats.gain++;
      return {
        gain: makeParam(1),
        connect() {},
      };
    },
    createBiquadFilter() {
      stats.filter++;
      return {
        type: 'bandpass',
        Q: makeParam(1),
        frequency: makeParam(1000),
        connect() {},
      };
    },
    createBuffer(channels, len) {
      stats.buf++;
      const arr = new Float32Array(len);
      return {
        getChannelData() { return arr; },
      };
    },
    createBufferSource() {
      return {
        buffer: null,
        connect() {},
        start() {},
        stop() {},
      };
    },
  };
  return { ctx, stats };
}

test('all 60 campaign enemies and 12 world enemies resolve to valid stage profiles and foley', () => {
  assert.equal(ENEMIES.length >= 60, true);
  for (const e of ENEMIES.slice(0, 60)) {
    const res = resolveEnemyAudio(e);
    assert.ok(res.stage && res.stage.id && res.stage.musicKey, `stage missing for ${e.name}`);
    assert.ok(res.stage.scale.length >= 6, `scale too short for ${e.name}`);
    assert.ok(res.foley && typeof res.foley === 'string', `foley missing for ${e.name}`);
  }
  for (let w = 0; w < WORLDS.length; w++) {
    for (let s = 0; s < WORLDS[w].enemies.length; s++) {
      const we = { ...WORLDS[w].enemies[s], world: w, wslot: s };
      const res = resolveEnemyAudio(we);
      assert.equal(res.stage.id, w === 0 ? 'asura' : 'shadow');
      assert.ok(res.foley);
    }
  }
});

test('iconic enemies map to signature comedic/themed foley', () => {
  const cases = [
    [{ name: 'Rubber Duck', group: 0 }, 'duck'],
    [{ name: 'Rubber Chicken', group: 0 }, 'chicken'],
    [{ name: 'Cardboard Knight', group: 0 }, 'cardboard'],
    [{ name: 'Training Dummy', group: 0 }, 'dummy'],
    [{ name: 'Grumpy Teddy', group: 0 }, 'plush'],
    [{ name: 'Mime', group: 1 }, 'mime'],
    [{ name: 'Cocky Goose', group: 1 }, 'goose'],
    [{ name: 'Skeleton Warrior', group: 4 }, 'bone'],
    [{ name: 'Rusty Bot', group: 9 }, 'mech'],
    [{ name: 'Bubble Crab', group: 10 }, 'water'],
    [{ name: 'Dragon Lord', group: 11 }, 'dragon'],
    [{ name: 'Ravana', world: 0, wslot: 5 }, 'asura'],
    [{ name: 'The Dark Slapper', world: 1, wslot: 5 }, 'shadow'],
  ];
  for (const [enemy, expected] of cases) {
    assert.equal(resolveEnemyAudio(enemy).foley, expected, `expected ${expected} for ${enemy.name}`);
  }
});

test('resolveStageMusicKey keeps chapter bosses on chapter DNA while Boss Rush uses boss track', () => {
  assert.equal(resolveStageMusicKey({ enemy: { group: 5, boss: true } }), 'stage_5');
  assert.equal(resolveStageMusicKey({ enemy: { group: 9, boss: true } }), 'stage_14');
  assert.equal(resolveStageMusicKey({ enemy: { group: 10, miniBoss: true } }), 'stage_17');
  assert.equal(resolveStageMusicKey({ enemy: { world: 0, worldBoss: true } }), 'asura');
  assert.equal(resolveStageMusicKey({ enemy: { world: 1, worldBoss: true } }), 'shadow');
  assert.equal(resolveStageMusicKey({ enemy: { group: 5 }, fightMode: { type: 'bossrush' } }), 'boss');
});

test('computeMusicStepPlan drives 8-bar rhythm breaks, low-HP urgency, and Frenzy Hyper-Remix', () => {
  const pat = { stepDur: 0.20, drums: 'x.h.y.h.x.h.y.h.' };

  // Bar 4 (steps 64..79) must be a rhythm break
  const breakPlan = computeMusicStepPlan({ step: 64 + 10, pat, state: { enemy: { group: 0 } } });
  assert.equal(breakPlan.isBreak, true);
  assert.equal(breakPlan.stage.breakStyle, 'stoptime');
  assert.equal(breakPlan.isSilence, true);
  assert.equal(breakPlan.playOrnament, true);

  // Low HP accelerates tempo and raises pitch +1 semitone
  const normal = computeMusicStepPlan({ step: 16, pat, state: { enemy: { group: 2 }, hpFrac: 0.8 } });
  const lowHp = computeMusicStepPlan({ step: 16, pat, state: { enemy: { group: 2 }, hpFrac: 0.2 } });
  assert.ok(lowHp.stepDur < normal.stepDur);
  assert.ok(lowHp.pitchMult > 1.05);

  // Frenzy accelerates even harder and shifts pitch +2 semitones with arp enabled
  const frenzy = computeMusicStepPlan({ step: 16, pat, state: { enemy: { group: 2 }, frenzy: true, hpFrac: 0.2 } });
  assert.ok(frenzy.stepDur < lowHp.stepDur);
  assert.ok(frenzy.pitchMult > 1.11);
  assert.equal(frenzy.playFrenzyArp, true);

  // Boss raises intensity and keeps chapter profile
  const boss = computeMusicStepPlan({ step: 16, pat, state: { enemy: { group: 5, boss: true }, hpFrac: 0.9 } });
  assert.ok(boss.stepDur < normal.stepDur);
  assert.equal(boss.stage.id, 'dojo');
});

test('procedural WebAudio synthesizers run cleanly across every stage profile and iconic enemy', () => {
  const { ctx, stats } = createMockAudioCtx();
  const dest = ctx.createGain();
  const sound = { ctx, master: dest, muted: false };

  const sampleEnemies = [
    { name: 'Rubber Duck', group: 0 },
    { name: 'Rubber Chicken', group: 0 },
    { name: 'Cardboard Knight', group: 0 },
    { name: 'Training Dummy', group: 0 },
    { name: 'Grumpy Teddy', group: 0 },
    { name: 'Mime', group: 1 },
    { name: 'Cocky Goose', group: 1 },
    { name: 'Mischievous Monkey', group: 1 },
    { name: 'Skeleton Warrior', group: 4 },
    { name: 'Knight', group: 3 },
    { name: 'Rusty Bot', group: 9 },
    { name: 'Bubble Crab', group: 10 },
    { name: 'Dragon Lord', group: 11 },
    { name: 'Ravana', world: 0, wslot: 5 },
    { name: 'The Dark Slapper', world: 1, wslot: 5 },
  ];

  // Numeric Vault call stays safe
  playStageSlap(sound, 1.12, null);

  for (const enemy of sampleEnemies) {
    for (const kind of [undefined, 'crit', 'heavy', 'ultimate']) {
      playStageSlap(sound, kind, {
        enemy,
        combo: 12,
        slapCount: 6,
        hand: kind === 'crit' ? 'L' : 'R',
        frenzy: kind === 'ultimate',
      });
    }
    playStageWhiff(sound, { enemy });
    playStageKo(sound, { enemy }, false);
    playStageKo(sound, { enemy }, true);
    for (const m of COMBO_MILESTONES) {
      playComboMilestone(sound, m, { enemy, frenzy: m >= 25 });
    }
  }

  // Run 128 steps (8 full bars) per stage profile through stepStageMusic
  for (const key of Object.keys(STAGE_AUDIO_PROFILES)) {
    const profile = STAGE_AUDIO_PROFILES[key];
    const enemy = key.startsWith('world_')
      ? { name: profile.name, world: Number(key.split('_')[1]), wslot: 0 }
      : { name: profile.name, group: Number(key) };
    const pat = {
      stepDur: 0.18,
      drums: 'x.h.y.h.x.h.y.o.',
      bass: new Array(16).fill(110),
      lead: new Array(16).fill(440),
      harm: new Array(16).fill(220),
    };
    const music = {
      mode: profile.musicKey,
      step: 0,
      nextT: 0,
      bus: dest,
      patterns: { [profile.musicKey]: pat },
      vary() { return { bass2: pat.bass, lead2: pat.lead, padRoot: 220 }; },
      kick() {},
      snare() {},
      hat() {},
      note() {},
    };
    for (let s = 0; s < 128; s++) {
      ctx.currentTime = s * 0.18;
      stepStageMusic(music, sound, { enemy, frenzy: s >= 80 && s < 112, hpFrac: s >= 112 ? 0.2 : 0.7 });
    }
    assert.ok(music.step >= 128, `expected >= 128 steps for ${key}, got ${music.step}`);
  }

  assert.ok(stats.osc > 100);
  assert.ok(stats.buf >= 1 && stats.buf <= 2, `noise buffer should be cached/reused, got ${stats.buf} allocations`);
  assert.equal(stats.badFreq, 0);
  assert.equal(stats.badGain, 0);
});

test('every chapter has distinct themed BG music across all 60 stages', () => {
  const keys = new Set(); const genres = new Set();
  for (let idx = 0; idx < 60; idx++) {
    const e = ENEMIES[idx];
    const key = resolveStageMusicKey({ enemy: e });
    keys.add(key);
    const prof = resolveEnemyAudio(e).stage;
    assert.ok(prof.genre && prof.instruments, `theme missing stage ${idx}`);
    genres.add(prof.genre);
  }
  assert.equal(keys.size, 12, '12 chapters = 12 distinct music patterns');
  assert.equal(genres.size, 12, '12 distinct genres');
  assert.equal(resolveStageMusicKey({ enemy: { world: 0 } }), 'asura');
  assert.equal(resolveStageMusicKey({ enemy: { world: 1 } }), 'shadow');
});

test('every chapter has a distinct bounded reverb space', () => {
  const spaces = Object.values(STAGE_AUDIO_PROFILES).map((p) => p.space);
  assert.equal(spaces.length, 14);
  for (const sp of spaces) {
    assert.ok(sp.decay >= 0.4 && sp.decay <= 3, `decay ${sp.decay}`);
    assert.ok(sp.wet >= 0.03 && sp.wet <= 0.25, `wet ${sp.wet}`);
    assert.ok(sp.damp >= 1500 && sp.damp <= 8000, `damp ${sp.damp}`);
  }
  assert.ok(new Set(spaces.map((sp) => `${sp.decay}/${sp.wet}/${sp.damp}`)).size >= 12);
  assert.equal(resolveStageSpace({ group: 3 }).id, 'castle');
  assert.ok(resolveStageSpace({ group: 10 }).decay > resolveStageSpace({ group: 5 }).decay, 'deep sea wetter/longer than dry dojo');
  assert.equal(resolveStageSpace({ world: 1 }).id, 'shadow');
});

test('shouldBattleMusicPlay stops music on fight end, overlays, and non-battle tabs', () => {
  for (const phase of ['loading', 'bossIntro', 'spawning', 'fighting']) {
    assert.equal(shouldBattleMusicPlay({ tab: 'battle', phase, over: null, menuOpen: false, modeResultOpen: false }), true, phase);
  }
  for (const phase of ['dying', 'lost', 'over']) {
    assert.equal(shouldBattleMusicPlay({ tab: 'battle', phase, over: null, menuOpen: false, modeResultOpen: false }), false, phase);
  }
  assert.equal(shouldBattleMusicPlay({ tab: 'battle', phase: 'fighting', over: 'victory', menuOpen: false }), false);
  assert.equal(shouldBattleMusicPlay({ tab: 'battle', phase: 'fighting', over: 'lose', menuOpen: false }), false);
  assert.equal(shouldBattleMusicPlay({ tab: 'battle', phase: 'fighting', over: null, menuOpen: true }), false);
  assert.equal(shouldBattleMusicPlay({ tab: 'battle', phase: 'fighting', over: null, modeResultOpen: true }), false);
  assert.equal(shouldBattleMusicPlay({ tab: 'home', phase: 'fighting', over: null, menuOpen: false }), false);
});

test('resolveVictoryCondition picks finale, boss, perfect/first, or standard victory', () => {
  assert.equal(resolveVictoryCondition({ enemy: { group: 11, boss: true }, stars: 3, isFirstClear: true, isFinale: true }), 'finaleVictory');
  assert.equal(resolveVictoryCondition({ enemy: { group: 5, boss: true }, stars: 1, isFirstClear: false }), 'bossVictory');
  assert.equal(resolveVictoryCondition({ enemy: { group: 2, miniBoss: true }, stars: 2 }), 'bossVictory');
  assert.equal(resolveVictoryCondition({ enemy: { world: 0, worldBoss: true }, stars: 3 }), 'bossVictory');
  assert.equal(resolveVictoryCondition({ enemy: { group: 0 }, stars: 3, isFirstClear: false }), 'perfectVictory');
  assert.equal(resolveVictoryCondition({ enemy: { group: 0 }, stars: 1, isFirstClear: true }), 'perfectVictory');
  assert.equal(resolveVictoryCondition({ enemy: { group: 0 }, stars: 2, isFirstClear: false }), 'victory');
});

test('playFightEndSfx synthesizes every end condition cleanly across stages with no invalid WebAudio params', () => {
  const { ctx, stats } = createMockAudioCtx();
  const dest = ctx.createGain();
  const sound = { ctx, master: dest, muted: false };
  const sampleEnemies = [
    { name: 'Training Dummy', group: 0 },
    { name: 'Rubber Duck', group: 0 },
    { name: 'Cardboard Knight', group: 0 },
    { name: 'Knight', group: 3 },
    { name: 'Rusty Bot', group: 9 },
    { name: 'Bubble Crab', group: 10 },
    { name: 'Dragon Lord', group: 11 },
    { name: 'Ravana', world: 0, wslot: 5 },
    { name: 'The Dark Slapper', world: 1, wslot: 5 },
    null,
  ];
  for (const enemy of sampleEnemies) {
    for (const cond of FIGHT_END_CONDITIONS) {
      playFightEndSfx(sound, cond, {
        enemy,
        nearMiss: cond === 'defeat',
        chestEarned: cond === 'flee',
      });
    }
  }
  // Muted sound is a safe no-op
  const oscBefore = stats.osc;
  playFightEndSfx({ ctx, master: dest, muted: true }, 'victory', { enemy: { group: 0 } });
  assert.equal(stats.osc, oscBefore);
  assert.ok(stats.osc > 100);
  assert.equal(stats.badFreq, 0);
  assert.equal(stats.badGain, 0);
});
