// Endless: wave survival (pure logic, zero DOM).
// Identity vs other modes: Daily = HOW you fight (condition), Prize =
// HOW MUCH you risk (pot), Endless = HOW LONG you last (waves, HP
// carries, buff draft every 3 waves, surge foe every 5).
// Foes use the calibrated mode scaling (challenges.js MODE_SCALING
// normal: 24s theoretical DPS, kills in 5 swings at mult 1.0) with
// gentle wave multipliers on top, so wave 1 is a warm-up and the run
// ends by attrition, not a wall. Sim (eff DPS 1.85x, mitigation 38%,
// +12% heal/wave, draft buffs): conservative sim clears wave 6 (real play with specials/stun/heal runs longer), Wave 5
// leaderboard qualify is reachable on a decent first run.

export const ENDLESS_HEAL_FRAC = 0.12; // HP restored between waves
export const ENDLESS_DRAFT_EVERY = 3; // buff choice after waves 3,6,9...
export const ENDLESS_SURGE_EVERY = 5; // surge foe on waves 5,10,15...
export const ENDLESS_COOLDOWN_MS = 3600000;

export function endlessWaveScaling(wave) {
  const w = Math.max(1, Math.floor(Number(wave) || 1));
  const surge = w % ENDLESS_SURGE_EVERY === 0;
  return {
    wave: w,
    surge,
    hpMult: +(0.45 * Math.pow(1.14, w - 1) * (surge ? 1.3 : 1)).toFixed(3),
    atkMult: +(0.36 * Math.pow(1.055, w - 1) * (surge ? 1.08 : 1)).toFixed(3),
    intervalMult: +Math.max(0.8, 1 - 0.01 * (w - 1)).toFixed(3),
  };
}

// Coins for clearing a wave (before coinMult). Slap coins during the
// wave are capped separately in the engine (bounty = 0.4x frontier).
export function endlessWaveCoins(wave, frontierBounty) {
  const w = Math.max(1, Math.floor(Number(wave) || 1));
  const base = Math.max(30, Number(frontierBounty) || 30);
  return Math.max(20, Math.round(base * 0.3 * (1 + 0.22 * (w - 1))));
}

// Gems only on surge clears, growing slowly; no per-wave gem faucet.
export function endlessWaveGems(wave) {
  const w = Math.max(1, Math.floor(Number(wave) || 1));
  if (w % ENDLESS_SURGE_EVERY !== 0) return 0;
  return Math.min(8, 1 + w / ENDLESS_SURGE_EVERY);
}

// Buff pool: ids reuse engine effects already wired for Prize boons /
// cornerman draft (ironWraps, critOil, cornerShield, vampTape,
// bellRinger, specialSpark, loadedWraps, spotter) plus greed, whose
// +25% slap-coin effect already existed for endless in the engine.
export const ENDLESS_BUFFS = [
  { id: 'ironWraps', icon: '🥊', name: 'IRON WRAPS', desc: '+18% slap damage for this run (stacks).', stack: true },
  { id: 'critOil', icon: '⚡', name: 'CRIT OIL', desc: '+12% Crit Chance & +25% Crit DMG (stacks).', stack: true },
  { id: 'greed', icon: '🪙', name: 'GREEDY PALMS', desc: '+25% slap coins for this run (stacks).', stack: true },
  { id: 'cornerShield', icon: '🛡️', name: 'CORNER SHIELD', desc: 'Start every wave with a 25% Max HP shield.', once: true },
  { id: 'vampTape', icon: '🩸', name: 'VAMPIRIC TAPE', desc: 'Heal 2% Max HP every 6th primary slap.', once: true },
  { id: 'bellRinger', icon: '🔔', name: 'BELL RINGER', desc: 'Foes start stunned 1.5s & swing 12% slower.', once: true },
  { id: 'specialSpark', icon: '✨', name: 'SPECIAL SPARK', desc: 'Specials reset each wave & deal +20% damage.', once: true },
  { id: 'loadedWraps', icon: '💥', name: 'LOADED WRAPS', desc: 'First 8 slaps each wave deal ×1.75.', once: true },
  { id: 'spotter', icon: '🔭', name: "COACH'S SPOTTER", desc: 'Weak spots last +0.5s & hit +30% harder.', once: true },
  { id: 'secondBreath', icon: '❤️', name: 'SECOND BREATH', desc: 'Heal 35% Max HP immediately.', repeat: true },
];

export function endlessBuffById(id) {
  return ENDLESS_BUFFS.find((b) => b.id === id) || null;
}

// 3 distinct draft picks; owned once-buffs excluded, stacks/repeat stay.
export function endlessDraftPicks(ownedBuffs, rng = Math.random) {
  const owned = ownedBuffs || {};
  let pool = ENDLESS_BUFFS.filter((b) => !(b.once && owned[b.id]));
  if (pool.length < 3) pool = ENDLESS_BUFFS.slice();
  const picks = [];
  const copy = pool.slice();
  while (picks.length < 3 && copy.length) {
    picks.push(copy.splice(Math.floor(rng() * copy.length), 1)[0]);
  }
  return picks;
}

// Next foe from the defeated pool, avoiding the last few waves' foes.
export function endlessNextFoeIdx(pool, recentIdxs, rng = Math.random) {
  const p = Array.isArray(pool) && pool.length ? pool : [1];
  const recent = new Set((recentIdxs || []).slice(-3));
  let candidates = p.filter((i) => !recent.has(i));
  if (!candidates.length) candidates = p;
  return candidates[Math.floor(rng() * candidates.length)];
}
