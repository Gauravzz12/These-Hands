import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  SLAP_SAMPLE_DEFS,
  SLAP_PITCH_JITTER,
  SLAP_GAIN_JITTER,
  pickSlapSample,
  slapVariant,
  jitteredVariant,
  playSampledSlap,
  _setSlapBuffersForTest,
} from '../src/game/slapSamples.js';

// Deterministic RNG (mulberry32) so weight assertions are stable.
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('main sample carries ~85%, other two rare ~15% total', () => {
  const rand = seeded(42);
  const counts = {};
  const N = 20000;
  for (let i = 0; i < N; i++) {
    const def = pickSlapSample(rand);
    counts[def.id] = (counts[def.id] || 0) + 1;
  }
  const main = SLAP_SAMPLE_DEFS.find((d) => d.main);
  assert.equal(main.id, 'slap-06');
  const mainFrac = counts[main.id] / N;
  assert.ok(mainFrac > 0.83 && mainFrac < 0.87, `main frac ${mainFrac}`);
  for (const def of SLAP_SAMPLE_DEFS.filter((d) => !d.main)) {
    const frac = counts[def.id] / N;
    assert.ok(frac > 0.055 && frac < 0.095, `${def.id} frac ${frac}`);
  }
  const totalWeight = SLAP_SAMPLE_DEFS.reduce((s, d) => s + d.weight, 0);
  assert.ok(Math.abs(totalWeight - 1) < 1e-9);
});

test('jitter is tiny: pitch ±2%, gain ±5% around the variant', () => {
  const rand = seeded(7);
  for (const kind of [undefined, 'crit', 'heavy', 'ultimate', 'barrage', 1.12]) {
    const base = slapVariant(kind);
    for (let i = 0; i < 500; i++) {
      const v = jitteredVariant(kind, rand);
      assert.ok(Math.abs(v.pitch / base.pitch - 1) <= SLAP_PITCH_JITTER + 1e-9, `pitch jitter ${kind}`);
      assert.ok(Math.abs(v.gain / base.gain - 1) <= SLAP_GAIN_JITTER + 1e-9, `gain jitter ${kind}`);
    }
  }
});

test('crit brighter, heavy/ultimate deeper and louder than normal', () => {
  const normal = slapVariant(undefined);
  const crit = slapVariant('crit');
  const heavy = slapVariant('heavy');
  const ult = slapVariant('ultimate');
  assert.ok(crit.pitch > normal.pitch && crit.gain >= normal.gain);
  assert.ok(heavy.pitch < normal.pitch && heavy.gain > normal.gain);
  assert.ok(ult.pitch < heavy.pitch && ult.gain > heavy.gain);
  assert.equal(slapVariant(1.12).pitch, 1.12);
});

function mockSound() {
  const started = [];
  const ctx = {
    currentTime: 0,
    createBufferSource() {
      const src = {
        buffer: null,
        playbackRate: { value: 1 },
        onended: null,
        connect() {},
        start(t) { started.push({ buffer: src.buffer, rate: src.playbackRate.value, t }); },
      };
      return src;
    },
    createGain() {
      return { gain: { value: 1 }, connect() {} };
    },
  };
  return { sound: { ctx, master: {}, muted: false }, started };
}

test('sampled path plays a buffer; no buffers -> false (synth fallback)', () => {
  const { sound, started } = mockSound();
  _setSlapBuffersForTest(null);
  assert.equal(playSampledSlap(sound, undefined, seeded(1)), false);
  assert.equal(started.length, 0);

  _setSlapBuffersForTest(new Map(SLAP_SAMPLE_DEFS.map((d) => [d.id, { id: d.id }])));
  // rand 0.5 -> main sample; jitter rands follow.
  const seq = [0.5, 0.5, 0.5];
  let i = 0;
  assert.equal(playSampledSlap(sound, 'crit', () => seq[i++ % seq.length]), true);
  assert.equal(started.length, 1);
  assert.equal(started[0].buffer.id, 'slap-06');
  assert.ok(Math.abs(started[0].rate - 1.18) < 0.001);
  _setSlapBuffersForTest(null);
});

test('barrage-rate playback: 110 taps (22/sec x 5s) all served from buffers', () => {
  const { sound, started } = mockSound();
  _setSlapBuffersForTest(new Map(SLAP_SAMPLE_DEFS.map((d) => [d.id, { id: d.id }])));
  const rand = seeded(99);
  const t0 = performance.now();
  for (let i = 0; i < 110; i++) {
    sound.ctx.currentTime = i / 22;
    assert.equal(playSampledSlap(sound, 'barrage', rand), true);
  }
  const ms = performance.now() - t0;
  // Voice cap drops excess overlapping tails instead of stacking synths.
  assert.ok(started.length > 0 && started.length <= 110);
  assert.ok(ms < 100, `110 sampled slaps took ${ms}ms`);
  _setSlapBuffersForTest(null);
});

test('sample assets + licence README exist in repo', () => {
  for (const def of SLAP_SAMPLE_DEFS) {
    const path = new URL(`../public${def.url}`, import.meta.url);
    const stat = fs.statSync(path);
    assert.ok(stat.size > 10000, `${def.url} too small`);
    const head = fs.readFileSync(path).subarray(0, 4).toString('ascii');
    assert.equal(head, 'RIFF', `${def.url} not a WAV`);
  }
  const readme = fs.readFileSync(new URL('../public/sfx/README-licences.md', import.meta.url), 'utf8');
  assert.match(readme, /CC0/);
  assert.match(readme, /582265/);
  assert.match(readme, /206115/);
  assert.match(readme, /opengameart\.org\/content\/thwack-sounds/);
});
