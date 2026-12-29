// Dynamic Stage & Fight Audio Engine for These Hands
// Zero DOM dependencies — pure WebAudio synthesis + pure rhythm/profile math.

export const STAGE_AUDIO_PROFILES = {
  0: {
    id: 'cozy',
    space: { decay: 0.7, wet: 0.06, damp: 5200 },
    genre: 'warm toy-room chiptune',
    instruments: 'woodblock + sine lead + triangle bass',
    name: 'Cozy Corner',
    material: 'toy',
    rootMidi: 60, // C4
    scale: [0, 2, 4, 7, 9, 12, 14, 16], // C Major
    ornament: 'woodblock',
    breakStyle: 'stoptime',
    musicKey: 'stage_0',
  },
  1: {
    id: 'backyard',
    space: { decay: 0.9, wet: 0.08, damp: 6000 },
    genre: 'playful garden funk',
    instruments: 'bongo + square lead + saw bass',
    name: 'Backyard Bunch',
    material: 'cartoon',
    rootMidi: 62, // D4
    scale: [0, 3, 5, 6, 7, 10, 12, 15], // D Blues/Funk
    ornament: 'bongo',
    breakStyle: 'percSolo',
    musicKey: 'stage_1',
  },
  2: {
    id: 'fightclub',
    space: { decay: 1.3, wet: 0.13, damp: 4500 },
    genre: '80s gym synth-rock',
    instruments: 'ring bell + driving kick + square lead',
    name: 'Fight Club',
    material: 'leather',
    rootMidi: 57, // A3
    scale: [0, 3, 5, 7, 10, 12, 15, 17], // A Minor Rock
    ornament: 'bell',
    breakStyle: 'doubleKick',
    musicKey: 'stage_2',
  },
  3: {
    id: 'castle',
    space: { decay: 2.4, wet: 0.2, damp: 3800 },
    genre: 'royal medieval march',
    instruments: 'anvil + saw fanfare lead + square bass',
    name: 'Castle Guard',
    material: 'steel',
    rootMidi: 62, // D4
    scale: [0, 2, 3, 5, 7, 8, 10, 12], // D Minor Royal
    ornament: 'anvil',
    breakStyle: 'halftime',
    musicKey: 'stage_3',
  },
  4: {
    id: 'graveyard',
    space: { decay: 2.0, wet: 0.17, damp: 3000 },
    genre: 'spooky undead bounce',
    instruments: 'bone clacks + eerie square organ',
    name: 'Graveyard Shift',
    material: 'bone',
    rootMidi: 61, // C#4
    scale: [0, 2, 3, 5, 7, 8, 11, 12], // C# Harmonic Minor
    ornament: 'boneClack',
    breakStyle: 'stoptime',
    musicKey: 'stage_4',
  },
  5: {
    id: 'dojo',
    space: { decay: 0.45, wet: 0.04, damp: 7000 },
    genre: 'martial hirajoshi taiko',
    instruments: 'hyoshigi clacks + triangle lead',
    name: 'Shadow Dojo',
    material: 'dojo',
    rootMidi: 57, // A3
    scale: [0, 2, 3, 7, 8, 12, 14, 15], // A Hirajoshi
    ornament: 'hyoshigi',
    breakStyle: 'stoptime',
    musicKey: 'stage_5',
  },
  6: {
    id: 'darkwoods',
    space: { decay: 1.7, wet: 0.15, damp: 3400 },
    genre: 'misty forest dorian',
    instruments: 'twig snaps + sine arpeggio',
    name: 'Dark Woods',
    material: 'wood',
    rootMidi: 64, // E4
    scale: [0, 2, 3, 5, 7, 9, 10, 12], // E Dorian
    ornament: 'twig',
    breakStyle: 'halftime',
    musicKey: 'stage_6',
  },
  7: {
    id: 'pharaoh',
    space: { decay: 2.2, wet: 0.18, damp: 3200 },
    genre: 'Egyptian phrygian-dominant',
    instruments: 'finger zills + square lead',
    name: "Pharaoh's Tomb",
    material: 'sand',
    rootMidi: 64, // E4
    scale: [0, 1, 4, 5, 7, 8, 10, 12], // E Phrygian Dominant
    ornament: 'zill',
    breakStyle: 'percSolo',
    musicKey: 'stage_7',
  },
  8: {
    id: 'mountain',
    space: { decay: 2.6, wet: 0.2, damp: 2800 },
    genre: 'dwarven stone metal',
    instruments: 'boulder thuds + heavy saw bass',
    name: 'Mountain Stronghold',
    material: 'stone',
    rootMidi: 59, // B3
    scale: [0, 2, 3, 5, 7, 10, 12, 14], // B Minor
    ornament: 'boulder',
    breakStyle: 'halftime',
    musicKey: 'stage_8',
  },
  9: {
    id: 'mech',
    space: { decay: 1.1, wet: 0.11, damp: 6500 },
    genre: 'cyberpunk assembly-line techno',
    instruments: 'servo chirps + octave-jump bass',
    name: 'Mech Factory',
    material: 'mech',
    rootMidi: 60, // C4
    scale: [0, 3, 5, 7, 10, 12, 15, 19], // C Electro Minor
    ornament: 'servo',
    breakStyle: 'syncopated',
    musicKey: 'stage_14',
  },
  10: {
    id: 'deepsea',
    space: { decay: 2.8, wet: 0.22, damp: 1800 },
    genre: 'abyssal sonar ambient',
    instruments: 'sonar pings + slow sine lead',
    name: 'Deep Sea Abyss',
    material: 'water',
    rootMidi: 58, // Bb3
    scale: [0, 2, 3, 5, 7, 8, 10, 12], // Bb Minor
    ornament: 'sonar',
    breakStyle: 'halftime',
    musicKey: 'stage_17',
  },
  11: {
    id: 'dragon',
    space: { decay: 2.5, wet: 0.21, damp: 3600 },
    genre: 'volcanic epic boss metal',
    instruments: 'gong + fast saw/square lead',
    name: 'Dragon Lair',
    material: 'dragon',
    rootMidi: 60, // C4
    scale: [0, 1, 3, 5, 7, 8, 10, 12], // C Phrygian Epic
    ornament: 'gong',
    breakStyle: 'doubleKick',
    musicKey: 'stage_9',
  },
  world_0: {
    id: 'asura',
    space: { decay: 1.8, wet: 0.16, damp: 4200 },
    genre: 'Bhairav war drums',
    instruments: 'tabla + saw lead, tritone tension',
    name: 'Asura Realm',
    material: 'asura',
    rootMidi: 63, // D#4
    scale: [0, 1, 4, 5, 7, 8, 11, 12], // D# Bhairav
    ornament: 'tabla',
    breakStyle: 'percSolo',
    musicKey: 'asura',
  },
  world_1: {
    id: 'shadow',
    space: { decay: 1.5, wet: 0.14, damp: 5000 },
    genre: 'diminished synthwave void',
    instruments: 'glitch chirps + neon square lead',
    name: 'Shadow Verse',
    material: 'shadow',
    rootMidi: 62, // D4
    scale: [0, 2, 3, 6, 7, 9, 10, 12], // D Diminished Synth
    ornament: 'glitch',
    breakStyle: 'syncopated',
    musicKey: 'shadow',
  },
};

export const COMBO_MILESTONES = [5, 10, 15, 25, 40];

function midiToHz(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function clampFreq(f) {
  return Math.max(20, Math.min(18000, Number.isFinite(f) ? f : 440));
}

function clampGain(g) {
  return Math.max(0.0005, Math.min(1.0, Number.isFinite(g) ? g : 0.01));
}

function getStageProfile(enemy) {
  if (!enemy) return STAGE_AUDIO_PROFILES[0];
  if (enemy.world === 0) return STAGE_AUDIO_PROFILES.world_0;
  if (enemy.world === 1) return STAGE_AUDIO_PROFILES.world_1;
  const g = typeof enemy.group === 'number'
    ? enemy.group
    : (typeof enemy.idx === 'number' && enemy.idx >= 0 ? Math.floor(enemy.idx / 5) : 0);
  return STAGE_AUDIO_PROFILES[Math.max(0, Math.min(11, g))] || STAGE_AUDIO_PROFILES[0];
}

export function resolveEnemyAudio(enemy) {
  const stage = getStageProfile(enemy);
  const name = (enemy && enemy.name) ? String(enemy.name) : '';
  const low = name.toLowerCase();

  let foley = stage.material;
  if (/rubber duck/.test(low)) foley = 'duck';
  else if (/rubber chicken/.test(low)) foley = 'chicken';
  else if (/cardboard/.test(low)) foley = 'cardboard';
  else if (/training dummy/.test(low)) foley = 'dummy';
  else if (/teddy/.test(low)) foley = 'plush';
  else if (/mime/.test(low)) foley = 'mime';
  else if (/goose/.test(low)) foley = 'goose';
  else if (/monkey/.test(low)) foley = 'monkey';
  else if (/skeleton/.test(low)) foley = 'bone';
  else if (/knight|guard|executioner/.test(low)) foley = 'steel';
  else if (/bot|drone|mech|sentinel|overlord/.test(low)) foley = 'mech';
  else if (/crab|squid|shark|angler|whale/.test(low)) foley = 'water';
  else if (/dragon/.test(low)) foley = 'dragon';

  return { stage, foley, name };
}

export function resolveStageMusicKey(ctxState) {
  const s = ctxState || {};
  if (s.fightMode && s.fightMode.type === 'bossrush') return 'boss';
  if (s.enemy) {
    return getStageProfile(s.enemy).musicKey;
  }
  return 'stage_0';
}

export function resolveStageSpace(enemy) {
  const stage = getStageProfile(enemy);
  const sp = stage.space || { decay: 0.8, wet: 0.07, damp: 5000 };
  return { id: stage.id, decay: sp.decay, wet: sp.wet, damp: sp.damp };
}

export function computeMusicStepPlan({ step = 0, pat = {}, state = {} } = {}) {
  const stage = getStageProfile(state.enemy);
  const baseStepDur = Math.max(0.09, pat.stepDur || 0.19);
  const bar8 = Math.floor(step / 16) % 8;
  const bar4 = Math.floor(step / 16) % 4;
  const absBar = Math.floor(step / 16);
  const i = step % 16;

  const isFrenzy = !!state.frenzy;
  const isTense = !!(state.enraged || state.berserk || (state.hpFrac != null && state.hpFrac <= 0.30));
  const isBoss = !!(state.boss || (state.enemy && (state.enemy.boss || state.enemy.miniBoss || state.enemy.worldBoss)));

  let tempoMult = 1.0;
  let pitchMult = 1.0;
  if (isFrenzy) {
    tempoMult = 0.84;
    pitchMult = 1.12246; // +2 semitones Hyper shift
  } else if (isTense) {
    tempoMult = 0.89;
    pitchMult = 1.05946; // +1 semitone climax shift
  } else if (isBoss) {
    tempoMult = 0.94;
  }

  const isBreak = bar8 === 4;
  const isChorus = bar8 === 5 || bar8 === 6;
  const isFill = (bar8 === 3 && i >= 11) || (bar8 === 7 && i >= 10);
  const isPickup = isBreak && i >= 14;
  const isSilence =
    (isBreak && stage.breakStyle === 'stoptime' && i >= 8 && i <= 13) ||
    (isBreak && (stage.breakStyle === 'syncopated' || stage.breakStyle === 'doubleKick') && i === 13);

  let playKick = false;
  let playSnare = false;
  let playHat = false;
  let openHat = false;
  let playBass = true;
  let playLead = absBar > 0;
  let playOrnament = false;
  let ornamentAccent = 0.7;

  const baseDrums = pat.drums || 'x.h.y.h.x.h.y.h.';
  const d = baseDrums[i % baseDrums.length];

  if (isBreak) {
    const bs = stage.breakStyle;
    if (bs === 'stoptime') {
      playBass = i < 8 || i >= 14;
      playLead = i < 4 || i >= 14;
      if (i === 0 || i === 3 || i === 6 || i === 10) {
        playOrnament = true;
        ornamentAccent = i === 10 ? 1.0 : 0.75;
      }
      if (i === 14) { playKick = true; playSnare = true; }
      if (i === 15) { playSnare = true; openHat = true; playOrnament = true; ornamentAccent = 1.0; }
    } else if (bs === 'halftime') {
      playLead = false;
      playBass = i === 0 || i === 14 || i === 15;
      playKick = i === 0 || i === 14;
      playSnare = i === 8 || i === 15;
      playHat = i % 2 === 0;
      if (i === 4 || i === 6 || i === 12 || i === 14) {
        playOrnament = true;
        ornamentAccent = i === 12 ? 0.95 : 0.72;
      }
    } else if (bs === 'percSolo') {
      playLead = false;
      playBass = i === 0 || i === 15;
      playKick = i === 0 || i === 6 || i === 10 || i === 14;
      playSnare = i === 4 || i === 12 || i === 15;
      playHat = i % 2 === 1;
      if (i === 2 || i === 3 || i === 7 || i === 9 || i === 11 || i === 13 || i === 15) {
        playOrnament = true;
        ornamentAccent = i >= 13 ? 1.0 : 0.78;
      }
    } else {
      // doubleKick / syncopated
      playLead = i < 8 || i >= 14;
      playBass = i % 2 === 0 && !isSilence;
      playKick = !isSilence && (i === 0 || i === 2 || i === 5 || i === 8 || i === 10 || i === 12 || i === 14);
      playSnare = !isSilence && (i === 4 || i === 11 || i === 15);
      playHat = !isSilence;
      openHat = i === 15;
      if (i === 3 || i === 7 || i === 11 || i === 15) {
        playOrnament = true;
        ornamentAccent = i === 15 ? 1.0 : 0.8;
      }
    }
  } else {
    playKick = d === 'k' || d === 'x' || (isBoss && (i === 6 || i === 14));
    playSnare = d === 's' || d === 'y';
    playHat = d === 'h' || d === 'x' || d === 'y' || ((isBoss || isFrenzy || isChorus) && i % 2 === 1);
    openHat = d === 'o';
    if (isFill) {
      playSnare = true;
      if (i === 15) openHat = true;
    }
    if (bar8 === 0 && (i === 12 || i === 14)) {
      playOrnament = true;
      ornamentAccent = 0.6;
    } else if (isChorus && (i === 2 || i === 6 || i === 10 || i === 14)) {
      playOrnament = true;
      ornamentAccent = i === 14 ? 0.95 : 0.7;
    } else if (bar8 === 2 && i === 14) {
      playOrnament = true;
      ornamentAccent = 0.75;
    }
  }

  return {
    stage,
    bar8,
    bar4,
    absBar,
    i,
    stepDur: baseStepDur * tempoMult,
    tempoMult,
    pitchMult,
    isFrenzy,
    isTense,
    isBoss,
    isBreak,
    isChorus,
    isFill,
    isPickup,
    isSilence,
    playKick,
    playSnare,
    playHat,
    openHat,
    playBass: playBass && !isSilence,
    playLead: playLead && !isSilence,
    playOrnament,
    ornamentAccent,
    useAltPhrase: bar8 === 2 || bar8 === 6,
    playPad: i === 0 && absBar > 0 && !isBreak,
    playSparkle: (isChorus || bar8 === 1 || bar8 === 3) && i % 4 === 2 && !isBreak,
    playFrenzyArp: isFrenzy && !isSilence && i % 2 === 0,
  };
}

// ---------- Low-level safe WebAudio helpers ----------

function safeOsc(ctx, dest, freqA, freqB, dur, type, vol, t0, dry) {
  if (!ctx || !dest) return;
  try {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || 'sine';
    const fA = clampFreq(freqA);
    const fB = clampFreq(freqB);
    const v = clampGain(vol);
    o.frequency.setValueAtTime(fA, t0);
    if (Math.abs(fB - fA) > 0.5) {
      o.frequency.exponentialRampToValueAtTime(fB, t0 + Math.max(0.01, dur));
    }
    g.gain.setValueAtTime(dry ? v : 0.0001, t0);
    if (!dry) g.gain.exponentialRampToValueAtTime(v, t0 + 0.0005);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + Math.max(0.015, dur));
    o.connect(g);
    g.connect(dest);
    if (!dry && ctx._thVerbSend) { try { g.connect(ctx._thVerbSend); } catch {} }
    o.start(t0);
    o.stop(t0 + dur + 0.03);
  } catch {}
}

function safeNoise(ctx, dest, dur, filterType, freqA, freqB, q, vol, t0, dry) {
  if (!ctx || !dest) return;
  try {
    const sr = ctx.sampleRate || 44100;
    if (!ctx._thNoiseBuf) {
      const buf = ctx.createBuffer(1, sr, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < sr; i++) data[i] = Math.random() * 2 - 1;
      ctx._thNoiseBuf = buf;
    }
    const src = ctx.createBufferSource();
    src.buffer = ctx._thNoiseBuf;
    const fl = ctx.createBiquadFilter();
    fl.type = filterType || 'bandpass';
    fl.Q.value = q || 1.0;
    const fA = clampFreq(freqA);
    const fB = clampFreq(freqB);
    fl.frequency.setValueAtTime(fA, t0);
    if (Math.abs(fB - fA) > 1) {
      fl.frequency.exponentialRampToValueAtTime(fB, t0 + Math.max(0.01, dur));
    }
    const g = ctx.createGain();
    g.gain.setValueAtTime(dry ? clampGain(vol) : 0.0001, t0);
    if (!dry) g.gain.exponentialRampToValueAtTime(clampGain(vol), t0 + 0.0005);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + Math.max(0.015, dur));
    src.connect(fl);
    fl.connect(g);
    g.connect(dest);
    if (!dry && ctx._thVerbSend) { try { g.connect(ctx._thVerbSend); } catch {} }
    src.start(t0, Math.random() * 0.7, dur + 0.03);
  } catch {}
}

// ---------- Enemy / Stage Foley layers ----------

function playFoleyHit(ctx, dest, foley, t0, pitch, big, slapCount) {
  const accent = big || (slapCount % 3 === 0);
  switch (foley) {
    case 'duck':
      // Squishy rubber squeak + double quack on crits/heavies/every 3rd hit
      safeOsc(ctx, dest, 1250 * pitch, 680 * pitch, big ? 0.14 : 0.075, 'sawtooth', big ? 0.16 : 0.09, t0);
      safeOsc(ctx, dest, 1650 * pitch, 920 * pitch, 0.06, 'triangle', 0.09, t0);
      if (accent) {
        safeOsc(ctx, dest, 1080 * pitch, 540 * pitch, 0.11, 'sawtooth', 0.13, t0 + 0.09);
      }
      break;
    case 'chicken':
      // Warbling rubber-chicken BWAAAAK on big/every 3rd hit, mini-squeak otherwise
      if (accent) {
        safeOsc(ctx, dest, 920 * pitch, 340 * pitch, 0.24, 'sawtooth', 0.14, t0);
        safeOsc(ctx, dest, 1480 * pitch, 510 * pitch, 0.20, 'square', 0.07, t0 + 0.03);
        safeOsc(ctx, dest, 680 * pitch, 290 * pitch, 0.14, 'triangle', 0.10, t0 + 0.10);
      } else {
        safeOsc(ctx, dest, 1100 * pitch, 520 * pitch, 0.09, 'sawtooth', 0.09, t0);
      }
      break;
    case 'cardboard':
      safeNoise(ctx, dest, 0.10, 'bandpass', 580 * pitch, 260, 1.4, big ? 0.45 : 0.30, t0);
      safeOsc(ctx, dest, 210 * pitch, 95, 0.08, 'triangle', 0.24, t0);
      safeNoise(ctx, dest, 0.06, 'highpass', 3200, 5000, 0.8, 0.14, t0 + 0.015);
      break;
    case 'dummy':
    case 'plush':
      safeOsc(ctx, dest, 150 * pitch, 62, 0.10, 'sine', 0.28, t0);
      if (foley === 'plush' && accent) {
        safeOsc(ctx, dest, 1280 * pitch, 1780 * pitch, 0.07, 'sine', 0.09, t0 + 0.01);
      } else {
        safeNoise(ctx, dest, 0.07, 'lowpass', 720, 220, 0.9, 0.22, t0);
      }
      break;
    case 'mime':
      // Cartoon boing + invisible glass tink
      safeOsc(ctx, dest, 260 * pitch, 720 * pitch, 0.11, 'sine', 0.14, t0);
      if (accent) safeOsc(ctx, dest, 2400 * pitch, 2400 * pitch, 0.10, 'triangle', 0.09, t0 + 0.03);
      break;
    case 'goose':
      // Brassy detuned HONK!
      safeOsc(ctx, dest, 340 * pitch, 285 * pitch, accent ? 0.18 : 0.09, 'sawtooth', accent ? 0.14 : 0.09, t0);
      safeOsc(ctx, dest, 515 * pitch, 420 * pitch, accent ? 0.16 : 0.08, 'square', accent ? 0.07 : 0.05, t0);
      break;
    case 'monkey':
    case 'cartoon':
      safeOsc(ctx, dest, 310 * pitch, 540 * pitch, 0.07, 'triangle', 0.16, t0);
      if (accent) safeOsc(ctx, dest, 980 * pitch, 1460 * pitch, 0.07, 'sine', 0.09, t0 + 0.045);
      break;
    case 'leather':
      safeOsc(ctx, dest, 185 * pitch, 48, 0.12, 'triangle', 0.36, t0);
      safeNoise(ctx, dest, 0.09, 'bandpass', 1100 * pitch, 420, 1.0, 0.34, t0);
      break;
    case 'steel':
      // Metallic armor CLANG
      safeOsc(ctx, dest, 880 * pitch, 820 * pitch, 0.16, 'square', 0.08, t0);
      safeOsc(ctx, dest, 1340 * pitch, 1180 * pitch, 0.14, 'triangle', 0.11, t0);
      safeOsc(ctx, dest, 2110 * pitch, 1980 * pitch, 0.10, 'sine', 0.07, t0);
      break;
    case 'bone':
      // Xylophone bone clatter
      safeOsc(ctx, dest, 1040 * pitch, 920 * pitch, 0.06, 'triangle', 0.16, t0);
      safeOsc(ctx, dest, 1520 * pitch, 1380 * pitch, 0.05, 'sine', 0.10, t0 + 0.028);
      break;
    case 'dojo':
      // Crisp hyoshigi woodblock clack
      safeOsc(ctx, dest, 1680 * pitch, 1520 * pitch, 0.055, 'triangle', 0.14, t0);
      safeNoise(ctx, dest, 0.04, 'bandpass', 2400 * pitch, 1600, 2.2, 0.22, t0);
      break;
    case 'wood':
      safeOsc(ctx, dest, 240 * pitch, 92, 0.09, 'triangle', 0.24, t0);
      safeNoise(ctx, dest, 0.06, 'bandpass', 920 * pitch, 420, 1.6, 0.20, t0);
      break;
    case 'sand':
      safeNoise(ctx, dest, 0.11, 'highpass', 2600, 5200, 0.8, 0.19, t0);
      if (accent) safeOsc(ctx, dest, 1980 * pitch, 2060 * pitch, 0.10, 'sine', 0.08, t0 + 0.01);
      break;
    case 'stone':
      safeOsc(ctx, dest, 115 * pitch, 40, 0.16, 'sine', 0.36, t0);
      safeNoise(ctx, dest, 0.11, 'lowpass', 620, 140, 0.9, 0.34, t0);
      break;
    case 'mech':
      safeOsc(ctx, dest, 640 * pitch, 1320 * pitch, 0.07, 'square', 0.08, t0);
      safeOsc(ctx, dest, 980 * pitch, 420 * pitch, 0.09, 'sawtooth', 0.06, t0 + 0.02);
      if (big) safeNoise(ctx, dest, 0.12, 'highpass', 3600, 6200, 0.7, 0.16, t0 + 0.04);
      break;
    case 'water':
      // Splash + rising bubble blip (+ sonar on big hits)
      safeOsc(ctx, dest, 340 * pitch, 860 * pitch, 0.09, 'sine', 0.14, t0);
      safeNoise(ctx, dest, 0.11, 'bandpass', 1800, 680, 1.0, 0.24, t0);
      if (big) safeOsc(ctx, dest, 1480 * pitch, 1440 * pitch, 0.22, 'sine', 0.10, t0 + 0.03);
      break;
    case 'dragon':
      safeNoise(ctx, dest, 0.14, 'bandpass', 520, 2600, 1.0, 0.26, t0);
      safeOsc(ctx, dest, 165 * pitch, 52, 0.18, 'sawtooth', 0.14, t0);
      break;
    case 'asura':
      // Punchy tabla pop + bright brass overtone
      safeOsc(ctx, dest, 260 * pitch, 195 * pitch, 0.12, 'triangle', 0.24, t0);
      if (accent) safeOsc(ctx, dest, 622 * pitch, 659 * pitch, 0.12, 'sawtooth', 0.07, t0 + 0.02);
      break;
    case 'shadow':
      // Glitchy downward chirp
      safeOsc(ctx, dest, 1420 * pitch, 280 * pitch, 0.08, 'square', 0.07, t0);
      safeOsc(ctx, dest, 220 * pitch, 110 * pitch, 0.12, 'sawtooth', 0.10, t0);
      break;
    case 'toy':
    default:
      safeOsc(ctx, dest, 520 * pitch, 310 * pitch, 0.06, 'triangle', 0.11, t0);
      break;
  }
}

// ---------- Public Sound API ----------

export function playStageSlap(sound, kind, ctxState) {
  if (!sound || !sound.ctx || sound.muted || !sound.master) return;
  const ctx = sound.ctx;
  const dest = sound.master;
  const t0 = ctx.currentTime;

  // Numeric call (e.g., Vault Mines/Crash/Dice Sound.slap(1.12)) -> crisp clean slap
  if (typeof kind === 'number') {
    const p = Math.max(0.6, Math.min(1.8, kind));
    safeNoise(ctx, dest, 0.075, 'bandpass', 2000 * p, 1000 * p, 0.9, 0.68, t0, true);
    safeOsc(ctx, dest, 175 * p, 40, 0.11, 'sine', 0.68, t0, true);
    return;
  }

  const state = ctxState || {};
  const crit = kind === 'crit';
  const heavy = kind === 'heavy';
  const ult = kind === 'ultimate';
  const big = crit || heavy || ult;
  const { stage, foley } = resolveEnemyAudio(state.enemy);

  const handSkew = state.hand === 'L' ? 0.94 : 1.06;
  const jitter = 0.96 + Math.random() * 0.08;
  const pitch = handSkew * jitter * (state.frenzy ? 1.08 : 1.0);

  // Core tactile slap transient
  const dur = ult ? 0.16 : heavy ? 0.13 : 0.085;
  const bpFreq = (ult ? 740 : heavy ? 980 : crit ? 2600 : 2000) * pitch;
  const nVol = ult ? 0.98 : heavy ? 0.92 : crit ? 0.88 : 0.68;
  safeNoise(ctx, dest, dur, 'bandpass', bpFreq, bpFreq * 0.55, 0.9, nVol, t0, true);
  safeOsc(
    ctx,
    dest,
    (ult ? 148 : heavy ? 132 : crit ? 215 : 168) * handSkew,
    36,
    ult ? 0.24 : 0.13,
    'sine',
    ult ? 0.92 : heavy ? 0.84 : crit ? 0.72 : 0.64,
    t0,
    true
  );

  // Iconic enemy / stage material foley layer
  playFoleyHit(ctx, dest, foley, t0, pitch, big, state.slapCount || 0);

  // In-key musical combo melody accent (builds upward across the chapter's scale)
  const combo = Math.max(0, state.combo || 0);
  if (combo >= 1 || big) {
    const scaleIdx = combo % stage.scale.length;
    const octBoost = Math.min(12, Math.floor(combo / stage.scale.length) * 12);
    const noteHz = midiToHz(stage.rootMidi + stage.scale[scaleIdx] + (state.frenzy ? 2 : 0) + octBoost * 0.5);
    safeOsc(ctx, dest, noteHz, noteHz * 1.005, big ? 0.16 : 0.10, crit ? 'triangle' : 'sine', big ? 0.095 : 0.055, t0);
  }

  if (crit) {
    safeOsc(ctx, dest, 1220 * pitch, 2440 * pitch, 0.09, 'square', 0.09, t0);
  }
  if (ult) {
    safeOsc(ctx, dest, 300, 1480, 0.20, 'sawtooth', 0.14, t0);
    safeOsc(ctx, dest, 92, 38, 0.30, 'sine', 0.72, t0 + 0.02);
  }
}

export function playStageWhiff(sound, ctxState) {
  if (!sound || !sound.ctx || sound.muted || !sound.master) return;
  const ctx = sound.ctx;
  const dest = sound.master;
  const t0 = ctx.currentTime;
  const { foley } = resolveEnemyAudio(ctxState && ctxState.enemy);

  if (foley === 'water') {
    safeOsc(ctx, dest, 640, 210, 0.12, 'sine', 0.12, t0);
  } else if (foley === 'mech' || foley === 'shadow') {
    safeOsc(ctx, dest, 340, 180, 0.09, 'square', 0.08, t0);
  } else if (foley === 'duck' || foley === 'chicken' || foley === 'mime') {
    // Classic playful slide-whistle whiff
    safeOsc(ctx, dest, 1180, 420, 0.12, 'sine', 0.10, t0);
  } else {
    safeNoise(ctx, dest, 0.09, 'bandpass', 1500, 480, 1.4, 0.10, t0);
  }
}

export function playComboMilestone(sound, combo, ctxState) {
  if (!sound || !sound.ctx || sound.muted || !sound.master) return;
  const ctx = sound.ctx;
  const dest = sound.master;
  const t0 = ctx.currentTime;
  const { stage } = resolveEnemyAudio(ctxState && ctxState.enemy);
  const shift = (ctxState && ctxState.frenzy) ? 2 : 0;

  const idxs = combo >= 25 ? [0, 2, 4, 7] : [0, 2, 4];
  for (let k = 0; k < idxs.length; k++) {
    const semi = stage.scale[idxs[k] % stage.scale.length];
    const hz = midiToHz(stage.rootMidi + semi + shift + (combo >= 15 ? 12 : 0));
    safeOsc(ctx, dest, hz, hz, 0.14, k === idxs.length - 1 ? 'square' : 'triangle', 0.09, t0 + k * 0.055);
  }
  playStageOrnamentNode(ctx, dest, stage.ornament, t0 + idxs.length * 0.055, 0.9, 1.0);
}

export function playStageKo(sound, ctxState, isBoss) {
  if (!sound || !sound.ctx || sound.muted || !sound.master) return;
  const ctx = sound.ctx;
  const dest = sound.master;
  const t0 = ctx.currentTime;
  const { stage, foley } = resolveEnemyAudio(ctxState && ctxState.enemy);

  if (isBoss) {
    safeOsc(ctx, dest, 150, 26, 0.85, 'sawtooth', 0.45, t0);
    safeOsc(ctx, dest, 72, 24, 1.0, 'sine', 0.58, t0);
    safeNoise(ctx, dest, 0.65, 'lowpass', 1000, 110, 0.7, 0.45, t0);
  }

  switch (foley) {
    case 'duck':
      safeOsc(ctx, dest, 1480, 320, 0.42, 'sawtooth', 0.16, t0);
      safeOsc(ctx, dest, 880, 420, 0.14, 'sawtooth', 0.14, t0 + 0.36);
      break;
    case 'chicken':
      safeOsc(ctx, dest, 1260, 210, 0.58, 'sawtooth', 0.16, t0);
      safeOsc(ctx, dest, 1820, 360, 0.48, 'square', 0.07, t0 + 0.04);
      break;
    case 'goose':
      safeOsc(ctx, dest, 380, 290, 0.16, 'sawtooth', 0.16, t0);
      safeOsc(ctx, dest, 340, 190, 0.32, 'sawtooth', 0.15, t0 + 0.18);
      break;
    case 'cardboard':
      safeNoise(ctx, dest, 0.12, 'bandpass', 560, 220, 1.3, 0.42, t0);
      safeNoise(ctx, dest, 0.12, 'bandpass', 480, 180, 1.3, 0.34, t0 + 0.13);
      safeNoise(ctx, dest, 0.15, 'bandpass', 400, 150, 1.2, 0.28, t0 + 0.27);
      break;
    case 'bone':
      for (let k = 0; k < 5; k++) {
        const hz = midiToHz(stage.rootMidi + 12 - k * 2);
        safeOsc(ctx, dest, hz, hz * 0.92, 0.09, 'triangle', 0.15, t0 + k * 0.065);
      }
      break;
    case 'steel':
      safeOsc(ctx, dest, 920, 780, 0.28, 'square', 0.10, t0);
      safeOsc(ctx, dest, 1380, 1100, 0.24, 'triangle', 0.13, t0 + 0.06);
      safeOsc(ctx, dest, 760, 620, 0.30, 'triangle', 0.10, t0 + 0.22);
      break;
    case 'dojo':
      safeOsc(ctx, dest, 1860, 1680, 0.06, 'triangle', 0.18, t0);
      safeOsc(ctx, dest, 1860, 1680, 0.06, 'triangle', 0.18, t0 + 0.10);
      safeOsc(ctx, dest, 110, 48, 0.72, 'sine', 0.42, t0 + 0.18);
      break;
    case 'mech':
      safeOsc(ctx, dest, 880, 65, 0.65, 'sawtooth', 0.16, t0);
      safeNoise(ctx, dest, 0.35, 'highpass', 3200, 6000, 0.7, 0.20, t0 + 0.12);
      break;
    case 'water':
      for (let k = 0; k < 4; k++) {
        safeOsc(ctx, dest, 280 + k * 140, 620 + k * 210, 0.10, 'sine', 0.14, t0 + k * 0.07);
      }
      safeOsc(ctx, dest, 1180, 880, 0.45, 'sine', 0.12, t0 + 0.12);
      break;
    default:
      if (!isBoss) {
        safeOsc(ctx, dest, 500, 70, 0.35, 'sawtooth', 0.17, t0);
        safeOsc(ctx, dest, 900, 120, 0.30, 'sine', 0.20, t0 + 0.02);
        const rootHz = midiToHz(stage.rootMidi);
        safeOsc(ctx, dest, rootHz, rootHz * 0.98, 0.32, 'triangle', 0.12, t0 + 0.04);
        safeOsc(ctx, dest, rootHz * 1.5, rootHz * 1.48, 0.32, 'triangle', 0.09, t0 + 0.04);
      }
      break;
  }
}

// ---------- Stage-specific Musical Ornaments ----------

function playStageOrnamentNode(ctx, dest, ornament, t, accent = 0.8, pitchMult = 1.0) {
  const v = Math.max(0.03, Math.min(0.28, 0.14 * accent));
  switch (ornament) {
    case 'woodblock':
      safeOsc(ctx, dest, 1180 * pitchMult, 1080 * pitchMult, 0.055, 'triangle', v * 1.1, t);
      break;
    case 'bongo':
      safeOsc(ctx, dest, 340 * pitchMult, 210 * pitchMult, 0.09, 'sine', v * 1.4, t);
      break;
    case 'bell':
      safeOsc(ctx, dest, 1760 * pitchMult, 1750 * pitchMult, 0.26, 'triangle', v * 0.9, t);
      safeOsc(ctx, dest, 2640 * pitchMult, 2620 * pitchMult, 0.18, 'sine', v * 0.55, t);
      break;
    case 'anvil':
      safeOsc(ctx, dest, 1040 * pitchMult, 990 * pitchMult, 0.16, 'square', v * 0.6, t);
      safeOsc(ctx, dest, 1560 * pitchMult, 1480 * pitchMult, 0.14, 'triangle', v * 0.7, t);
      break;
    case 'boneClack':
      safeOsc(ctx, dest, 1320 * pitchMult, 1120 * pitchMult, 0.045, 'triangle', v, t);
      safeOsc(ctx, dest, 1680 * pitchMult, 1480 * pitchMult, 0.04, 'triangle', v * 0.7, t + 0.035);
      break;
    case 'hyoshigi':
      safeOsc(ctx, dest, 1980 * pitchMult, 1820 * pitchMult, 0.05, 'square', v * 0.55, t);
      safeNoise(ctx, dest, 0.035, 'bandpass', 2800 * pitchMult, 1800, 2.0, v * 1.1, t);
      break;
    case 'twig':
      safeNoise(ctx, dest, 0.045, 'highpass', 2400 * pitchMult, 4200, 1.2, v * 1.1, t);
      break;
    case 'zill':
      safeOsc(ctx, dest, 3480 * pitchMult, 3440 * pitchMult, 0.14, 'sine', v * 0.6, t);
      safeNoise(ctx, dest, 0.06, 'highpass', 5800, 7400, 0.9, v * 0.5, t);
      break;
    case 'boulder':
      safeOsc(ctx, dest, 96 * pitchMult, 38, 0.16, 'sine', v * 1.7, t);
      safeNoise(ctx, dest, 0.10, 'lowpass', 480, 110, 0.9, v * 1.1, t);
      break;
    case 'servo':
      safeOsc(ctx, dest, 880 * pitchMult, 1760 * pitchMult, 0.065, 'square', v * 0.55, t);
      break;
    case 'sonar':
      safeOsc(ctx, dest, 1480 * pitchMult, 1450 * pitchMult, 0.28, 'sine', v * 0.85, t);
      break;
    case 'gong':
      safeOsc(ctx, dest, 130 * pitchMult, 118 * pitchMult, 0.45, 'sawtooth', v * 0.55, t);
      safeOsc(ctx, dest, 260 * pitchMult, 240 * pitchMult, 0.35, 'triangle', v * 0.65, t);
      break;
    case 'tabla':
      safeOsc(ctx, dest, 290 * pitchMult, 220 * pitchMult, 0.11, 'sine', v * 1.35, t);
      safeOsc(ctx, dest, 435 * pitchMult, 410 * pitchMult, 0.07, 'triangle', v * 0.6, t);
      break;
    case 'glitch':
      safeOsc(ctx, dest, (iRand(t) ? 1680 : 620) * pitchMult, 310 * pitchMult, 0.06, 'square', v * 0.55, t);
      break;
    default:
      safeOsc(ctx, dest, 980 * pitchMult, 880 * pitchMult, 0.05, 'triangle', v * 0.8, t);
      break;
  }
}

function iRand(seed) {
  return Math.sin(seed * 12.9898) > 0;
}

export function playStageOrnament(music, sound, ornament, t, accent, pitchMult) {
  if (!sound || !sound.ctx || !music || !music.bus) return;
  playStageOrnamentNode(sound.ctx, music.bus, ornament, t, accent, pitchMult);
}

// ---------- Dynamic 8-Bar Rhythm-Breaking Scheduler ----------

export function stepStageMusic(music, sound, ctxState) {
  if (!sound || !sound.ctx || !music || !music.mode) return;
  const pat = music.patterns[music.mode] || music.patterns.stage_0 || music.patterns.battle;
  if (!pat) return;

  if (music.nextT < sound.ctx.currentTime - 0.25) {
    music.nextT = sound.ctx.currentTime + 0.05;
  }

  let guard = 0;
  while (music.nextT < sound.ctx.currentTime + 0.14 && guard++ < 8) {
    const s = music.step;
    const t = Math.max(music.nextT, sound.ctx.currentTime + 0.02);
    const plan = computeMusicStepPlan({ step: s, pat, state: ctxState });
    const v = music.vary(pat);
    const pm = plan.pitchMult;

    if (plan.playKick) {
      music.kick(t, (pat.kickVol || 0.26) * (plan.isPickup ? 1.25 : 1.0));
    }
    if (plan.playSnare) {
      const sVol = plan.isFill
        ? 0.10 + Math.max(0, plan.i - 10) * 0.02
        : (pat.snareVol || 0.18) * (plan.isBreak && plan.stage.breakStyle === 'halftime' ? 1.25 : 1.0);
      music.snare(t, sVol);
    }
    if (plan.playHat) {
      music.hat(t, plan.isChorus || plan.isFrenzy ? 0.055 : (pat.hatVol || 0.06), false);
    }
    if (plan.openHat) {
      music.hat(t, pat.hatVol || 0.09, true);
    }
    if (plan.playOrnament) {
      playStageOrnament(music, sound, plan.stage.ornament, t, plan.ornamentAccent, pm);
    }
    if (plan.playPad && v.padRoot) {
      music.note(v.padRoot * pm, t, plan.stepDur * 15.2, 'triangle', plan.isChorus ? 0.055 : 0.042);
      music.note(v.padRoot * 1.5 * pm, t, plan.stepDur * 15.2, 'triangle', 0.032);
    }

    if (plan.playBass) {
      const bassArr = (plan.useAltPhrase && v.bass2) ? v.bass2 : pat.bass;
      if (bassArr && bassArr[plan.i]) {
        music.note(
          bassArr[plan.i] * pm,
          t,
          pat.bassDur || plan.stepDur * 0.9,
          pat.bassType || 'sawtooth',
          (pat.bassVol || 0.16) * (plan.isChorus ? 1.12 : 1.0)
        );
      }
    }

    if (plan.playLead) {
      const leadArr = (plan.useAltPhrase && v.lead2) ? v.lead2 : pat.lead;
      if (leadArr && leadArr[plan.i]) {
        const lVol = (pat.leadVol || 0.11) * (plan.isBoss || plan.isChorus || plan.isFrenzy ? 1.15 : 1.0);
        music.note(leadArr[plan.i] * pm, t, pat.leadDur || plan.stepDur * 0.85, pat.leadType || 'square', lVol);
        if (plan.playSparkle) {
          music.note(leadArr[plan.i] * 2 * pm, t + plan.stepDur * 0.5, plan.stepDur * 0.38, 'triangle', 0.036);
        }
      }
    }

    if (plan.playFrenzyArp) {
      const semi = plan.stage.scale[(s / 2 | 0) % plan.stage.scale.length];
      const hz = midiToHz(plan.stage.rootMidi + semi + 14);
      music.note(hz, t, plan.stepDur * 0.72, 'triangle', 0.042);
    }

    if (pat.harm && pat.harm[plan.i] && !plan.isSilence && !plan.isBreak) {
      music.note(pat.harm[plan.i] * pm, t, pat.harmDur || plan.stepDur * 1.35, pat.harmType || 'triangle', pat.harmVol || 0.085);
    }

    music.step++;
    music.nextT += plan.stepDur;
  }
}

// ---------- Fight-End Music Gating & Condition SFX ----------

export const FIGHT_END_CONDITIONS = [
  'victory',
  'perfectVictory',
  'bossVictory',
  'finaleVictory',
  'defeat',
  'timeout',
  'flee',
  'prizeWin',
  'modeWin',
  'revive',
];

export function shouldBattleMusicPlay({
  tab,
  phase,
  over,
  menuOpen,
  modeResultOpen,
} = {}) {
  if (tab !== 'battle') return false;
  if (menuOpen) return false;
  if (over) return false;
  if (modeResultOpen) return false;
  if (phase === 'dying' || phase === 'lost' || phase === 'over') return false;
  return true;
}

export function resolveVictoryCondition({
  enemy,
  stars = 0,
  isFirstClear = false,
  isFinale = false,
} = {}) {
  if (isFinale) return 'finaleVictory';
  if (enemy && (enemy.boss || enemy.miniBoss || enemy.worldBoss)) return 'bossVictory';
  if (stars >= 3 || isFirstClear) return 'perfectVictory';
  return 'victory';
}

export function playFightEndSfx(sound, condition, ctxState) {
  if (!sound || !sound.ctx || sound.muted || !sound.master) return;
  const ctx = sound.ctx;
  const dest = sound.master;
  const t0 = ctx.currentTime;
  const state = ctxState || {};
  const { stage, foley } = resolveEnemyAudio(state.enemy);
  const noteAt = (scaleIdx, octShift = 0) => {
    const semi = stage.scale[((scaleIdx % stage.scale.length) + stage.scale.length) % stage.scale.length];
    return midiToHz(stage.rootMidi + semi + octShift * 12);
  };

  switch (condition) {
    case 'victory': {
      // Bright 4-note ascending fanfare in the stage's own key + warm triad + ornament
      const seq = [0, 2, 4, 7];
      for (let k = 0; k < seq.length; k++) {
        const hz = noteAt(seq[k], k === 3 ? 1 : 0);
        safeOsc(ctx, dest, hz, hz, 0.14, 'triangle', 0.15, t0 + k * 0.085);
        safeOsc(ctx, dest, hz * 2, hz * 2, 0.08, 'sine', 0.04, t0 + k * 0.085);
      }
      const tc = t0 + 0.34;
      safeOsc(ctx, dest, noteAt(0, 0), noteAt(0, 0), 0.38, 'triangle', 0.12, tc);
      safeOsc(ctx, dest, noteAt(2, 0), noteAt(2, 0), 0.38, 'triangle', 0.10, tc);
      safeOsc(ctx, dest, noteAt(4, 0), noteAt(4, 0), 0.38, 'triangle', 0.11, tc);
      safeOsc(ctx, dest, noteAt(0, 1), noteAt(0, 1), 0.30, 'square', 0.06, tc);
      playStageOrnamentNode(ctx, dest, stage.ornament, tc, 0.85, 1.0);
      break;
    }

    case 'perfectVictory': {
      // Richer 3-star / first-clear fanfare + crystal sparkle cascade
      const seq = [0, 2, 4, 7];
      for (let k = 0; k < seq.length; k++) {
        const hz = noteAt(seq[k], k === 3 ? 1 : 0);
        safeOsc(ctx, dest, hz, hz, 0.16, 'triangle', 0.16, t0 + k * 0.08);
        safeOsc(ctx, dest, hz * 1.5, hz * 1.5, 0.12, 'sine', 0.06, t0 + k * 0.08);
      }
      const tc = t0 + 0.33;
      safeOsc(ctx, dest, noteAt(0, 0), noteAt(0, 0), 0.48, 'triangle', 0.13, tc);
      safeOsc(ctx, dest, noteAt(2, 0), noteAt(2, 0), 0.48, 'triangle', 0.11, tc);
      safeOsc(ctx, dest, noteAt(4, 0), noteAt(4, 0), 0.48, 'triangle', 0.12, tc);
      safeOsc(ctx, dest, noteAt(0, 1), noteAt(0, 1), 0.42, 'square', 0.065, tc);
      // Shimmering high-octave glints
      const sparkle = [noteAt(4, 1), noteAt(0, 2), noteAt(2, 2)];
      for (let k = 0; k < sparkle.length; k++) {
        safeOsc(ctx, dest, sparkle[k], sparkle[k] * 1.005, 0.14, 'sine', 0.09, tc + 0.06 + k * 0.065);
      }
      safeNoise(ctx, dest, 0.24, 'highpass', 4200, 6800, 0.7, 0.06, tc);
      playStageOrnamentNode(ctx, dest, stage.ornament, tc + 0.02, 1.0, 1.08);
      break;
    }

    case 'bossVictory': {
      // Deep timpani boom + bold heroic brass fanfare + octave climax chord
      safeOsc(ctx, dest, 98, 38, 0.42, 'sine', 0.46, t0);
      safeNoise(ctx, dest, 0.18, 'lowpass', 620, 140, 0.8, 0.28, t0);
      const seq = [0, 2, 4, 4, 7];
      const times = [0.04, 0.15, 0.26, 0.38, 0.50];
      for (let k = 0; k < seq.length; k++) {
        const hz = noteAt(seq[k], k === 4 ? 1 : 0);
        safeOsc(ctx, dest, hz, hz, k === 4 ? 0.46 : 0.13, 'sawtooth', 0.10, t0 + times[k]);
        safeOsc(ctx, dest, hz * 0.5, hz * 0.5, k === 4 ? 0.48 : 0.13, 'triangle', 0.15, t0 + times[k]);
      }
      const tc = t0 + 0.50;
      safeOsc(ctx, dest, noteAt(0, 0), noteAt(0, 0), 0.56, 'triangle', 0.16, tc);
      safeOsc(ctx, dest, noteAt(4, 0), noteAt(4, 0), 0.56, 'triangle', 0.14, tc);
      safeOsc(ctx, dest, noteAt(0, 1), noteAt(0, 1), 0.56, 'square', 0.09, tc);
      safeNoise(ctx, dest, 0.36, 'highpass', 3800, 6500, 0.7, 0.08, tc);
      playStageOrnamentNode(ctx, dest, stage.ornament, tc, 1.0, 1.0);
      break;
    }

    case 'finaleVictory': {
      // Grand coronation sequence: double timpani roll + 6-note anthem + sparkle cascade
      safeOsc(ctx, dest, 92, 36, 0.28, 'sine', 0.46, t0);
      safeOsc(ctx, dest, 110, 40, 0.42, 'sine', 0.52, t0 + 0.14);
      const seq = [0, 2, 4, 5, 7, 0];
      const times = [0.22, 0.33, 0.44, 0.55, 0.66, 0.80];
      for (let k = 0; k < seq.length; k++) {
        const oct = k === 5 ? 2 : k >= 4 ? 1 : 0;
        const hz = noteAt(seq[k], oct);
        safeOsc(ctx, dest, hz, hz, k === 5 ? 0.72 : 0.14, 'sawtooth', 0.11, t0 + times[k]);
        safeOsc(ctx, dest, hz * 0.5, hz * 0.5, k === 5 ? 0.76 : 0.16, 'triangle', 0.15, t0 + times[k]);
      }
      const tc = t0 + 0.80;
      safeOsc(ctx, dest, noteAt(0, 0), noteAt(0, 0), 0.78, 'triangle', 0.16, tc);
      safeOsc(ctx, dest, noteAt(2, 0), noteAt(2, 0), 0.78, 'triangle', 0.13, tc);
      safeOsc(ctx, dest, noteAt(4, 0), noteAt(4, 0), 0.78, 'triangle', 0.14, tc);
      safeOsc(ctx, dest, noteAt(0, 1), noteAt(0, 1), 0.72, 'square', 0.08, tc);
      safeNoise(ctx, dest, 0.48, 'highpass', 4000, 7400, 0.7, 0.09, tc);
      for (let k = 0; k < 6; k++) {
        const shz = noteAt(k * 2, k >= 3 ? 2 : 1);
        safeOsc(ctx, dest, shz, shz * 1.005, 0.14, 'sine', 0.065, tc + 0.08 + k * 0.06);
      }
      playStageOrnamentNode(ctx, dest, stage.ornament, tc, 1.0, 1.0);
      break;
    }

    case 'defeat': {
      // Punchy defeat drop + stage-flavored downward cadence
      safeOsc(ctx, dest, 180, 48, 0.36, 'sawtooth', 0.22, t0);
      if (foley === 'duck' || foley === 'chicken' || foley === 'mime' || foley === 'toy') {
        // Playful sad cartoon slide
        safeOsc(ctx, dest, 560, 290, 0.20, 'triangle', 0.16, t0 + 0.04);
        safeOsc(ctx, dest, 420, 165, 0.42, 'sawtooth', 0.12, t0 + 0.24);
      } else if (foley === 'steel' || foley === 'mech') {
        // Metallic clank / robot power-down
        safeOsc(ctx, dest, 720, 190, 0.42, 'square', 0.10, t0 + 0.04);
        safeOsc(ctx, dest, 310, 92, 0.46, 'sawtooth', 0.14, t0 + 0.18);
      } else if (foley === 'water' || foley === 'stone' || foley === 'dragon') {
        // Deep resonant sink
        safeOsc(ctx, dest, 146, 52, 0.56, 'sine', 0.34, t0);
        safeOsc(ctx, dest, noteAt(2, -1), noteAt(0, -1), 0.48, 'triangle', 0.18, t0 + 0.18);
      } else {
        // Classic 4-note downward minor cadence
        const seq = [noteAt(3, 0), noteAt(2, 0), noteAt(1, 0), noteAt(0, 0) * 0.89];
        for (let k = 0; k < seq.length; k++) {
          const d = k === 3 ? 0.48 : 0.16;
          safeOsc(ctx, dest, seq[k], k === 3 ? seq[k] * 0.82 : seq[k], d, k === 3 ? 'triangle' : 'square', 0.11, t0 + 0.04 + k * 0.16);
        }
      }
      // Subtle warm "so close!" spark if enemy survived at <=15% HP
      if (state.nearMiss) {
        const nm = noteAt(0, 0);
        safeOsc(ctx, dest, nm, nm, 0.20, 'sine', 0.09, t0 + 0.56);
        safeOsc(ctx, dest, nm * 1.5, nm * 1.5, 0.26, 'triangle', 0.09, t0 + 0.64);
      }
      break;
    }

    case 'timeout': {
      // Unmistakable boxing-ring triple bell (DING-DING-DING!) + buzzer
      for (let k = 0; k < 3; k++) {
        const tb = t0 + k * 0.17;
        safeOsc(ctx, dest, 1480, 1470, 0.22, 'triangle', 0.17, tb);
        safeOsc(ctx, dest, 2210, 2195, 0.16, 'sine', 0.10, tb);
        safeOsc(ctx, dest, 3120, 3090, 0.10, 'sine', 0.06, tb);
      }
      safeOsc(ctx, dest, 210, 130, 0.36, 'sawtooth', 0.15, t0 + 0.50);
      safeOsc(ctx, dest, 105, 68, 0.36, 'square', 0.09, t0 + 0.50);
      break;
    }

    case 'flee': {
      // Playful cartoon zip-away whistle + flutter noise
      safeOsc(ctx, dest, 520, 1850, 0.18, 'sine', 0.16, t0);
      safeOsc(ctx, dest, 1850, 480, 0.28, 'sine', 0.13, t0 + 0.18);
      safeNoise(ctx, dest, 0.22, 'bandpass', 1800, 620, 1.5, 0.12, t0 + 0.05);
      if (state.chestEarned) {
        safeOsc(ctx, dest, 1240, 1240, 0.08, 'square', 0.09, t0 + 0.38);
        safeOsc(ctx, dest, 1860, 1860, 0.16, 'triangle', 0.11, t0 + 0.45);
      }
      break;
    }

    case 'prizeWin':
    case 'modeWin': {
      // Arcade jackpot cash-in flourish
      const seq = condition === 'prizeWin'
        ? [523, 659, 784, 1047, 1319]
        : [523, 659, 784, 988, 1047];
      for (let k = 0; k < seq.length; k++) {
        safeOsc(ctx, dest, seq[k], seq[k], 0.14, 'triangle', 0.14, t0 + k * 0.06);
        safeOsc(ctx, dest, seq[k] * 2, seq[k] * 2, 0.09, 'sine', 0.055, t0 + k * 0.06);
      }
      const tc = t0 + seq.length * 0.06;
      safeOsc(ctx, dest, 523, 523, 0.42, 'triangle', 0.13, tc);
      safeOsc(ctx, dest, 659, 659, 0.42, 'triangle', 0.11, tc);
      safeOsc(ctx, dest, 784, 784, 0.42, 'triangle', 0.11, tc);
      safeOsc(ctx, dest, 1047, 1047, 0.36, 'square', 0.06, tc);
      safeNoise(ctx, dest, 0.28, 'highpass', 4800, 7200, 0.7, 0.06, tc);
      break;
    }

    case 'revive': {
      // Uplifting heroic resurrection sweep + major triad chime
      safeOsc(ctx, dest, 260, 880, 0.32, 'triangle', 0.18, t0);
      safeOsc(ctx, dest, 390, 1320, 0.28, 'sine', 0.09, t0 + 0.04);
      safeOsc(ctx, dest, 523, 523, 0.32, 'triangle', 0.13, t0 + 0.24);
      safeOsc(ctx, dest, 659, 659, 0.32, 'triangle', 0.12, t0 + 0.30);
      safeOsc(ctx, dest, 784, 784, 0.38, 'square', 0.07, t0 + 0.36);
      safeOsc(ctx, dest, 1047, 1047, 0.40, 'sine', 0.10, t0 + 0.36);
      break;
    }

    default: {
      safeOsc(ctx, dest, 523, 523, 0.12, 'triangle', 0.12, t0);
      safeOsc(ctx, dest, 659, 659, 0.16, 'triangle', 0.12, t0 + 0.09);
      break;
    }
  }
}
