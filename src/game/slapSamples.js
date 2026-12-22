// Sampled slap SFX — real recorded CC0 slaps (see public/sfx/README-licences.md).
//
// Gaurav's pick (2026-12-22): candidate 02 ONLY (Blazerdragoon sharp palm
// smack, crispest). No randomizer, no variation: every slap is this exact
// sample at the same pitch and gain.
//
// Playback is one BufferSource + one Gain per hit against pre-decoded
// buffers — no fetch/decode/allocation of sample data per tap, so Slap
// Barrage (~22 taps/sec) stays cheap. If buffers aren't loaded yet (or
// loading failed), playSampledSlap returns false and the caller falls back
// to the synth slap.

export const SLAP_SAMPLE_DEFS = [
  { id: 'slap-02', url: '/sfx/slap-02.wav', weight: 1, main: true },
];

// No jitter: identical slap every time.
export const SLAP_PITCH_JITTER = 0;
export const SLAP_GAIN_JITTER = 0;

// Cap overlapping voices so barrage stacking can't pile up unboundedly.
// 22 taps/sec × ~0.45s tail ≈ 10 live voices worst case; 16 leaves headroom.
export const SLAP_MAX_VOICES = 16;

// Very slight dampening (2026-12-22): candidate 02 raw was a touch too
// crisp/ear-irritating. Gentle high shelf only — attack and body untouched,
// still a sharp slap, just less fizz on top.
export const SLAP_TONE_SHELF = { type: 'highshelf', frequency: 6500, gainDb: -3 };

let buffers = null; // Map<id, AudioBuffer> once decoded
let loadPromise = null;
let loadCtx = null;
let liveVoices = 0;

export function pickSlapSample(rand = Math.random) {
  const r = rand();
  let acc = 0;
  for (const def of SLAP_SAMPLE_DEFS) {
    acc += def.weight;
    if (r < acc) return def;
  }
  return SLAP_SAMPLE_DEFS[0];
}

// Same pitch/gain for every hit kind — no variation.
export function slapVariant(kind) {
  return { pitch: 1.0, gain: 0.9 };
}

export function jitteredVariant(kind, rand = Math.random) {
  const base = slapVariant(kind);
  const pitch = base.pitch * (1 + (rand() * 2 - 1) * SLAP_PITCH_JITTER);
  const gain = base.gain * (1 + (rand() * 2 - 1) * SLAP_GAIN_JITTER);
  return { pitch, gain };
}

export function slapSamplesReady() {
  return !!buffers && buffers.size > 0;
}

// Test hook: inject fake buffers without fetch/decode.
export function _setSlapBuffersForTest(map) {
  buffers = map;
  loadPromise = null;
  loadCtx = null;
  liveVoices = 0;
}

export function preloadSlapSamples(ctx) {
  if (!ctx || typeof fetch !== 'function') return Promise.resolve(false);
  if (buffers && loadCtx === ctx) return Promise.resolve(true);
  if (loadPromise && loadCtx === ctx) return loadPromise;
  loadCtx = ctx;
  loadPromise = (async () => {
    try {
      const loaded = new Map();
      await Promise.all(SLAP_SAMPLE_DEFS.map(async (def) => {
        const res = await fetch(def.url);
        if (!res.ok) throw new Error(`slap sample ${def.id}: HTTP ${res.status}`);
        const bytes = await res.arrayBuffer();
        const buf = await ctx.decodeAudioData(bytes);
        loaded.set(def.id, buf);
      }));
      // Only publish if every sample decoded; partial sets would skew weights.
      if (loaded.size === SLAP_SAMPLE_DEFS.length) {
        buffers = loaded;
        return true;
      }
      return false;
    } catch {
      // Leave buffers null: caller keeps using the synth fallback.
      loadPromise = null;
      return false;
    }
  })();
  return loadPromise;
}

// Returns true if a sampled slap was played, false if caller should fall back.
export function playSampledSlap(sound, kind, rand = Math.random) {
  if (!sound || !sound.ctx || sound.muted || !sound.master) return false;
  if (!slapSamplesReady()) {
    // Kick off loading for next time; this hit uses the synth fallback.
    preloadSlapSamples(sound.ctx);
    return false;
  }
  if (liveVoices >= SLAP_MAX_VOICES) return true; // drop excess tail, don't synth-stack
  const def = pickSlapSample(rand);
  const buffer = buffers.get(def.id) || buffers.get(SLAP_SAMPLE_DEFS[0].id);
  if (!buffer) return false;
  try {
    const ctx = sound.ctx;
    const { pitch, gain } = jitteredVariant(kind, rand);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = pitch;
    const g = ctx.createGain();
    g.gain.value = gain;
    src.connect(g);
    // Shared gentle high-shelf (created once per context), then dry to master.
    if (!sound._slapToneFilter && typeof ctx.createBiquadFilter === 'function') {
      const f = ctx.createBiquadFilter();
      f.type = SLAP_TONE_SHELF.type;
      f.frequency.value = SLAP_TONE_SHELF.frequency;
      f.gain.value = SLAP_TONE_SHELF.gainDb;
      f.connect(sound.master);
      sound._slapToneFilter = f;
    }
    g.connect(sound._slapToneFilter || sound.master); // dry: no reverb, no bass
    liveVoices += 1;
    src.onended = () => { liveVoices = Math.max(0, liveVoices - 1); };
    src.start(ctx.currentTime);
    return true;
  } catch {
    return false;
  }
}
