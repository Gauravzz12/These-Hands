// Daily Challenge & Shadow Fight 2-style combat condition system (pure logic, zero DOM).
import { hashString32, isForwardKey } from './retention.js';

export const ALLOWED_MOD_KEYS = [
  'bonusCritChance',
  'bonusCritMult',
  'comboGainMult',
  'critsHealEnemyFrac',
  'darkArena',
  'disableCombo',
  'disableCrits',
  'disableDefense',
  'disableFrenzy',
  'disableGuard',
  'disableHealing',
  'disableSecondWind',
  'disableShields',
  'disableSkills',
  'disableSkinPower',
  'disableSpecials',
  'dodgeEveryN',
  'enemyAtkMult',
  'enemyEnrageAt',
  'enemyEnrageAtk',
  'enemyEnrageSpd',
  'enemyHealPctOnHit',
  'enemyHpMult',
  'enemyIntervalMult',
  'enemyRampPerAtk',
  'enemyRegenPctPerSec',
  'enemyStartShield',
  'enemyStunImmune',
  'enemyUnblockable',
  'extraMissChance',
  'fatiguePer8Slaps',
  'forceLeftHand',
  'forceOneHand',
  'forceWeakSpotEvery',
  'healMult',
  'hideAtkBar',
  'lowHpBonusDmg',
  'noWeakSpots',
  'nonCritDmgMult',
  'perfectDmgMult',
  'perfectFullDmg',
  'periodicComboReset',
  'periodicPlayerStun',
  'playerDecayCap',
  'playerDecayPerSec',
  'playerDmgMult',
  'playerDotPctPerSec',
  'playerIntervalMult',
  'reflectFrac',
  'selfDmgPctPerSlap',
  'selfStunEverySlaps',
  'specialCdSpeedMult',
  'specialDmgMult',
  'startPlayerHpFrac',
  'timeLimitSec',
  'weakSpotMult',
];

export const CHALLENGE_CONDITIONS = [
  { id: 'one_hand', name: 'ONE-HANDED DUEL', icon: '✋', tier: 'normal', gems: 20, category: 'hands', desc: 'Only 1 hand can slap (Second Hand disabled).', mods: { forceOneHand: true } },
  { id: 'left_hand_only', name: 'OFF-HAND TRIAL', icon: '🤚', tier: 'normal', gems: 20, category: 'hands', desc: 'Left hand only, −15% damage.', mods: { forceOneHand: true, forceLeftHand: true, playerDmgMult: 0.85 } },
  { id: 'heavy_gloves', name: 'IRON GLOVES', icon: '🥊', tier: 'normal', gems: 20, category: 'tempo', desc: 'Slaps 35% slower, +30% harder.', mods: { playerIntervalMult: 1.35, playerDmgMult: 1.30 } },
  { id: 'feather_palms', name: 'FEATHER PALMS', icon: '🪶', tier: 'hard', gems: 25, category: 'damage', desc: 'Your slap damage is −35%.', mods: { playerDmgMult: 0.65 } },
  { id: 'glass_slapper', name: 'GLASS CANNON', icon: '🔮', tier: 'hard', gems: 25, category: 'chaos', desc: 'Both sides deal ×2.0 damage.', mods: { playerDmgMult: 2.0, enemyAtkMult: 2.0 } },
  { id: 'weak_arms', name: 'WITHERING STAMINA', icon: '🥀', tier: 'hard', gems: 25, category: 'damage', desc: 'Your damage decays −3%/s down to −50%.', mods: { playerDecayPerSec: 0.03, playerDecayCap: 0.50 } },
  { id: 'slippery_palms', name: 'SLIPPERY PALMS', icon: '🫧', tier: 'normal', gems: 20, category: 'accuracy', desc: '+25% miss chance on primary slaps.', mods: { extraMissChance: 0.25 } },
  { id: 'shock_5s', name: 'THUNDER SHOCK', icon: '⚡', tier: 'hard', gems: 25, category: 'stun', desc: 'You get stunned for 1.5s every 5s.', mods: { periodicPlayerStun: { every: 5, dur: 1.5 } } },
  { id: 'tremor_4s', name: 'SEISMIC TREMOR', icon: '🌋', tier: 'brutal', gems: 35, category: 'stun', desc: 'Stunned 1.2s every 4s + foe +15% ATK.', mods: { periodicPlayerStun: { every: 4, dur: 1.2 }, enemyAtkMult: 1.15 } },
  { id: 'frozen_joints', name: 'CHILLED JOINTS', icon: '🧊', tier: 'hard', gems: 25, category: 'tempo', desc: 'Slap speed −30%.', mods: { playerIntervalMult: 1.30 } },
  { id: 'blind_fog', name: 'BLINDING MIST', icon: '🌫️', tier: 'normal', gems: 20, category: 'accuracy', desc: 'No weak spots & +20% miss chance.', mods: { noWeakSpots: true, extraMissChance: 0.20 } },
  { id: 'static_field', name: 'STATIC FEEDBACK', icon: '🔌', tier: 'hard', gems: 25, category: 'stun', desc: 'Every 6th slap shocks you for 1.2s.', mods: { selfStunEverySlaps: { every: 6, dur: 1.2 } } },
  { id: 'exhaustion', name: 'LEAD ARMS', icon: '⚓', tier: 'hard', gems: 25, category: 'tempo', desc: 'Every 8 slaps slow +12% (up to 5 stacks).', mods: { fatiguePer8Slaps: 0.12 } },
  { id: 'disoriented', name: 'DIZZY SPELL', icon: '💫', tier: 'normal', gems: 20, category: 'combo', desc: 'Combo resets to 0 every 6s.', mods: { periodicComboReset: 6 } },
  { id: 'blackout', name: 'LIGHTS OUT', icon: '🌑', tier: 'hard', gems: 25, category: 'shadow', desc: 'Arena darkened, enemy attack timer hidden, foe +12% ATK.', mods: { hideAtkBar: true, darkArena: true, enemyAtkMult: 1.12 } },
  { id: 'no_skills', name: 'SKILL SEAL', icon: '🚫', tier: 'hard', gems: 25, category: 'seal', desc: 'All Skill Tree passives disabled.', mods: { disableSkills: true } },
  { id: 'no_specials', name: 'LOCKED SPECIALS', icon: '🔒', tier: 'normal', gems: 20, category: 'seal', desc: 'Active Specials are sealed.', mods: { disableSpecials: true } },
  { id: 'no_frenzy', name: 'CALM SPIRIT', icon: '🧘', tier: 'normal', gems: 20, category: 'seal', desc: 'Frenzy & Skin Powers disabled.', mods: { disableFrenzy: true, disableSkinPower: true } },
  { id: 'no_crits', name: 'BLUNT FORCE', icon: '🪵', tier: 'hard', gems: 25, category: 'seal', desc: 'Critical hits disabled.', mods: { disableCrits: true } },
  { id: 'no_stuns', name: 'UNSHAKABLE', icon: '🗿', tier: 'normal', gems: 20, category: 'seal', desc: 'Enemy is immune to stuns & freezes.', mods: { enemyStunImmune: true } },
  { id: 'no_heal', name: 'WITHER CURSE', icon: '🩺', tier: 'hard', gems: 25, category: 'seal', desc: 'Healing, lifesteal, regen & shields disabled.', mods: { disableHealing: true, disableShields: true } },
  { id: 'no_guard', name: 'SHATTERED GUARD', icon: '💔', tier: 'normal', gems: 20, category: 'seal', desc: 'Guard Barrier & Counter-Block disabled.', mods: { disableGuard: true } },
  { id: 'no_combo', name: 'BROKEN RHYTHM', icon: '🎵', tier: 'normal', gems: 20, category: 'seal', desc: 'Combo locked at 0×.', mods: { disableCombo: true } },
  { id: 'purist_duel', name: 'PURIST CODE', icon: '🥋', tier: 'brutal', gems: 35, category: 'seal', desc: 'No Skills, Specials, Frenzy, or Skin Powers.', mods: { disableSkills: true, disableSpecials: true, disableSkinPower: true, disableFrenzy: true } },
  { id: 'turbo_foe', name: 'HYPER FOE', icon: '💨', tier: 'hard', gems: 25, category: 'enemy', desc: 'Enemy attacks 35% faster.', mods: { enemyIntervalMult: 0.65 } },
  { id: 'blitz_duel', name: 'HYPER BRAWL', icon: '⚔️', tier: 'normal', gems: 20, category: 'tempo', desc: 'Both sides attack 35% faster.', mods: { playerIntervalMult: 0.74, enemyIntervalMult: 0.65 } },
  { id: 'short_clock', name: 'SUDDEN CLOCK', icon: '⏱️', tier: 'hard', gems: 25, category: 'clock', desc: '18-second KO time limit.', mods: { timeLimitSec: 18 } },
  { id: 'speed_trial', name: 'FLASH KO', icon: '🔥', tier: 'brutal', gems: 35, category: 'clock', desc: '15-second KO sprint.', mods: { timeLimitSec: 15, enemyHpMult: 0.90 } },
  { id: 'accelerating_foe', name: 'OVERCLOCKED FOE', icon: '⚙️', tier: 'hard', gems: 25, category: 'enemy', desc: 'Enemy swings 8% faster per attack (up to 2×).', mods: { enemyRampPerAtk: 0.08 } },
  { id: 'slow_motion', name: 'TAR PIT', icon: '🍯', tier: 'normal', gems: 20, category: 'tempo', desc: 'Both sides 35% slower, foe +25% ATK.', mods: { playerIntervalMult: 1.35, enemyIntervalMult: 1.35, enemyAtkMult: 1.25 } },
  { id: 'long_cds', name: 'CHI DRAIN', icon: '🌀', tier: 'normal', gems: 20, category: 'seal', desc: 'Special cooldowns recharge at ½ speed.', mods: { specialCdSpeedMult: 0.5 } },
  { id: 'hot_ground', name: 'SCORCHING FLOOR', icon: '♨️', tier: 'hard', gems: 25, category: 'hazard', desc: 'Lava floor drains 2.5% Max HP/s.', mods: { playerDotPctPerSec: 0.025 } },
  { id: 'poison_air', name: 'TOXIC MIASMA', icon: '☠️', tier: 'brutal', gems: 35, category: 'hazard', desc: 'Poison drains 3.5% Max HP/s & halves healing.', mods: { playerDotPctPerSec: 0.035, healMult: 0.5 } },
  { id: 'half_hp', name: 'WOUNDED START', icon: '🩹', tier: 'hard', gems: 25, category: 'hazard', desc: 'Start the fight at 55% HP.', mods: { startPlayerHpFrac: 0.55 } },
  { id: 'cursed_blood', name: 'BLOOD TOLL', icon: '🩸', tier: 'hard', gems: 25, category: 'hazard', desc: 'Every slap costs 2.5% Max HP (non-lethal).', mods: { selfDmgPctPerSlap: 0.025 } },
  { id: 'vampiric_foe', name: 'LEECH STRIKE', icon: '🦇', tier: 'hard', gems: 25, category: 'enemy', desc: 'Enemy heals 6% Max HP on every hit.', mods: { enemyHealPctOnHit: 0.06 } },
  { id: 'regen_foe', name: 'TROLL BLOOD', icon: '💚', tier: 'hard', gems: 25, category: 'enemy', desc: 'Enemy regenerates 2.2% Max HP/s.', mods: { enemyRegenPctPerSec: 0.022 } },
  { id: 'reversing_tide', name: 'DESPERATE STAND', icon: '🌊', tier: 'normal', gems: 20, category: 'chaos', desc: 'Start at 60% HP; +35% damage below 40% HP.', mods: { startPlayerHpFrac: 0.60, lowHpBonusDmg: 0.35 } },
  { id: 'no_second_wind', name: 'NO SAFETY NET', icon: '💀', tier: 'normal', gems: 20, category: 'seal', desc: 'Second Wind & Phoenix disabled; foe +20% ATK.', mods: { disableSecondWind: true, enemyAtkMult: 1.20 } },
  { id: 'fragile_armor', name: 'PAPER GUARD', icon: '🧻', tier: 'hard', gems: 25, category: 'hazard', desc: 'Defense damage reduction set to 0%.', mods: { disableDefense: true } },
  { id: 'thorns_ring', name: 'SPIKED RING', icon: '🌵', tier: 'hard', gems: 25, category: 'enemy', desc: 'Enemy reflects 12% slap damage back (non-lethal).', mods: { reflectFrac: 0.12 } },
  { id: 'iron_skin', name: 'IRON PLATING', icon: '🦾', tier: 'hard', gems: 25, category: 'enemy', desc: 'Non-crit slaps deal −50%; Perfect/Crits & Specials hit full.', mods: { nonCritDmgMult: 0.50, perfectFullDmg: true } },
  { id: 'crit_only', name: 'CRIT MASTER', icon: '🎯', tier: 'brutal', gems: 35, category: 'chaos', desc: 'Non-crit slaps −75% (Perfect slaps hit normal), Crit Chance +20% & Crit DMG +35%.', mods: { nonCritDmgMult: 0.25, perfectFullDmg: true, perfectDmgMult: 1, bonusCritChance: 0.20, bonusCritMult: 0.35 } },
  { id: 'phantom_dodge', name: 'SHADOW STEP', icon: '👻', tier: 'hard', gems: 25, category: 'enemy', desc: 'Enemy dodges every 3rd primary slap (Perfect/Crits/Stuns hit).', mods: { dodgeEveryN: 3 } },
  { id: 'mirror_guard', name: 'ILLUSIONIST', icon: '🪞', tier: 'brutal', gems: 35, category: 'enemy', desc: 'Enemy blocks every 2nd primary slap (Perfect/Crits/Stuns hit).', mods: { dodgeEveryN: 2 } },
  { id: 'juggernaut', name: 'COLOSSUS', icon: '🏔️', tier: 'hard', gems: 25, category: 'enemy', desc: 'Enemy +45% HP & immune to stuns.', mods: { enemyHpMult: 1.45, enemyStunImmune: true } },
  { id: 'berserker_foe', name: 'BLOODLUST', icon: '💢', tier: 'hard', gems: 25, category: 'enemy', desc: 'Below 50% HP: foe +50% ATK & +40% speed.', mods: { enemyEnrageAt: 0.50, enemyEnrageAtk: 1.50, enemyEnrageSpd: 0.71 } },
  { id: 'opening_shield', name: 'BASTION WARD', icon: '🛡️', tier: 'normal', gems: 20, category: 'enemy', desc: 'Enemy starts with 10-slap −60% damage shield.', mods: { enemyStartShield: { hits: 10, amt: 0.60 } } },
  { id: 'unblockable_foe', name: 'PIERCING BLOWS', icon: '🗡️', tier: 'hard', gems: 25, category: 'enemy', desc: 'Enemy attacks pierce Guard Barrier & Counter-Block.', mods: { enemyUnblockable: true } },
  { id: 'crits_heal_foe', name: 'SOUL SIPHON', icon: '🕯️', tier: 'hard', gems: 25, category: 'enemy', desc: 'Crits deal normal damage & heal enemy 2.5% HP.', mods: { critsHealEnemyFrac: 0.025 } },
  { id: 'weakspot_hunt', name: 'PRECISION TEST', icon: '🏹', tier: 'normal', gems: 20, category: 'chaos', desc: 'Normal slaps −45%, Weak Spots spawn every 1.6s at ×3.5!', mods: { playerDmgMult: 0.55, forceWeakSpotEvery: 1.6, weakSpotMult: 3.5 } },
  { id: 'special_surge', name: 'ARCANE DUEL', icon: '✨', tier: 'normal', gems: 20, category: 'chaos', desc: 'Slaps −40%, Specials recharge 2× faster & deal +50%.', mods: { playerDmgMult: 0.60, specialCdSpeedMult: 2.0, specialDmgMult: 1.50 } },
  { id: 'combo_king', name: 'RHYTHM TEST', icon: '🥁', tier: 'normal', gems: 20, category: 'chaos', desc: 'Base slap damage −35%, combo builds 2.5× faster.', mods: { playerDmgMult: 0.65, comboGainMult: 2.5 } },
  { id: 'sudden_death', name: 'ECLIPSE DUEL', icon: '☄️', tier: 'brutal', gems: 35, category: 'chaos', desc: 'Both sides deal ×3.0 damage, no Second Wind!', mods: { playerDmgMult: 3.0, enemyAtkMult: 3.0, disableSecondWind: true } },
  { id: 'double_curse', name: 'SHACKLED MASTER', icon: '⛓️', tier: 'brutal', gems: 35, category: 'chaos', desc: '1 hand only, stunned 1.2s every 6s, foe +25% faster.', mods: { forceOneHand: true, periodicPlayerStun: { every: 6, dur: 1.2 }, enemyIntervalMult: 0.75 } },
];

const BY_ID = new Map(CHALLENGE_CONDITIONS.map((c) => [c.id, c]));

export const PRIZE_MODIFIER_IDS = [
  'one_hand',
  'glass_slapper',
  'shock_5s',
  'frozen_joints',
  'slippery_palms',
  'no_crits',
  'no_heal',
  'turbo_foe',
  'hot_ground',
  'cursed_blood',
  'vampiric_foe',
  'thorns_ring',
  'iron_skin',
  'phantom_dodge',
  'berserker_foe',
  'unblockable_foe',
  'weakspot_hunt',
  'special_surge',
  'tremor_4s',
  'sudden_death',
];

export function conditionById(id) {
  return BY_ID.get(id) || null;
}

// Per-slap outcome for crit-gated mode conditions. A perfect slap counts
// for the gate only (lands vs dodge/block, full damage vs plating) with
// no crit damage — crit chance stays whatever the build earned (base 0).
// CRIT MASTER: perfect floors at 1.0x — it rescues the slap from the
// −75% non-crit penalty (perfectFullDmg) but earns no ×1.5 bonus
// (perfectDmgMult: 1 overrides the usual perfect multiplier), so crits
// stay king there. perfectMult is null when no override applies.
export function conditionSlapGate(mods, { crit = false, perfect = false, stunned = false, slapIndex = 0 } = {}) {
  const m = mods || {};
  const dodgeN = typeof m.dodgeEveryN === 'number' ? m.dodgeEveryN : 0;
  const dodged = dodgeN > 0 && (slapIndex % dodgeN === dodgeN - 1) && !crit && !perfect && !stunned;
  const nonCritMult = typeof m.nonCritDmgMult === 'number' ? m.nonCritDmgMult : 1;
  const dmgMult = !crit && nonCritMult < 1 && !(perfect && m.perfectFullDmg) ? nonCritMult : 1;
  const perfectMult = perfect && !crit && typeof m.perfectDmgMult === 'number' ? m.perfectDmgMult : null;
  return { dodged, dmgMult, perfectMult };
}

function prevDateKeyOf(dateKey) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateKey || ''));
  if (!m) return '';
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) - 1));
  return (
    dt.getUTCFullYear() +
    '-' +
    String(dt.getUTCMonth() + 1).padStart(2, '0') +
    '-' +
    String(dt.getUTCDate()).padStart(2, '0')
  );
}

// Mode opponents come ONLY from enemies the player has already defeated
// (campaign idx 1-59, world idx 200-205/210-215). Callers pass the defeated
// pool; generators never invent an undefeated/spoiler opponent. The [1]
// fallback only covers a degenerate empty pool (mode unlock gates already
// require defeated enemies, so real saves always pass a non-empty pool).
export function normalizeOpponentPool(pool) {
  const out = [];
  const seen = new Set();
  for (const v of Array.isArray(pool) ? pool : []) {
    const idx = Math.floor(Number(v));
    const valid = (idx >= 1 && idx <= 59) || (idx >= 200 && idx <= 205) || (idx >= 210 && idx <= 215);
    if (valid && !seen.has(idx)) { seen.add(idx); out.push(idx); }
  }
  return out.length ? out : [1];
}

function rawDailyPick(dateKey, pool) {
  const h1 = hashString32('dc-cond-' + String(dateKey || ''));
  const h2 = hashString32('dc-foe-' + String(dateKey || ''));
  return {
    condIdx: h1 % CHALLENGE_CONDITIONS.length,
    challengerIdx: pool[h2 % pool.length],
  };
}

export function dailyChallengeForDate(dateKey, opponentPool) {
  const key = String(dateKey || '2026-01-01');
  const pool = normalizeOpponentPool(opponentPool);
  const raw = rawDailyPick(key, pool);
  let condIdx = raw.condIdx;
  let challengerIdx = raw.challengerIdx;
  const prevKey = prevDateKeyOf(key);
  if (prevKey) {
    const prevRaw = rawDailyPick(prevKey, pool);
    if (condIdx === prevRaw.condIdx) {
      condIdx = (condIdx + 7) % CHALLENGE_CONDITIONS.length;
    }
    if (challengerIdx === prevRaw.challengerIdx && pool.length > 1) {
      challengerIdx = pool[(pool.indexOf(challengerIdx) + 11) % pool.length];
      if (challengerIdx === prevRaw.challengerIdx) {
        challengerIdx = pool[(pool.indexOf(challengerIdx) + 1) % pool.length];
      }
    }
  }
  const cond = CHALLENGE_CONDITIONS[condIdx] || CHALLENGE_CONDITIONS[0];
  return {
    dateKey: key,
    challengerIdx,
    condId: cond.id,
    cond,
    difficulty: cond.tier,
    gems: cond.gems,
  };
}

export function computeScaledEnemyStats({
  enemyDef,
  playerDps,
  playerMaxHp,
  playerDR = 0,
  difficulty = 'normal',
  hpMult = 1,
  atkMult = 1,
  intervalMult = 1,
  isBoss = false,
} = {}) {
  const safeDps = Math.max(25, Number(playerDps) || 25);
  const safeHp = Math.max(100, Number(playerMaxHp) || 100);
  const effDr = Math.max(0, Math.min(0.45, Number(playerDR) || 0));
  // Mode foes are deliberately slightly tougher than a frontier campaign
  // fight (Gaurav 2026-12-14: "make them slightly tougher than us, don't
  // make these easy"): HP = 16/18/20s of theoretical DPS and ATK kills in
  // 6.0/5.5/5.0 landed swings. Specials/frenzy/weak-spots raise effective
  // DPS above theoretical and Guard/stun/heal cut incoming damage, so a
  // clean run wins with HP to spare while sloppy play loses. Provisional.
  const targetSec = difficulty === 'brutal' ? 20.0 : difficulty === 'hard' ? 18.0 : 16.0;
  const targetSwings = difficulty === 'brutal' ? 5.0 : difficulty === 'hard' ? 5.5 : 6.0;
  const hp = Math.max(200, Math.round(safeDps * targetSec * (hpMult || 1)));
  const atkDmg = Math.max(8, Math.round((safeHp / Math.max(0.55, 1 - effDr)) / targetSwings * (atkMult || 1)));
  const baseIv = (enemyDef && enemyDef.atkInterval) || 1.8;
  const diffIv = difficulty === 'brutal' ? 0.84 : difficulty === 'hard' ? 0.89 : 0.94;
  const atkInterval = Math.max(0.75, Math.min(2.45, Math.round(baseIv * diffIv * (intervalMult || 1) * 100) / 100));
  return { hp, atkDmg, atkInterval, isBoss: !!isBoss };
}

export function defaultDailyChallengeState() {
  return {
    dateKey: '',
    challengerIdx: 1,
    condId: CHALLENGE_CONDITIONS[0].id,
    difficulty: CHALLENGE_CONDITIONS[0].tier,
    gems: CHALLENGE_CONDITIONS[0].gems,
    attempted: false,
    won: false,
    retriesUsed: 0,
    totalWins: 0,
    streak: 0,
    bestStreak: 0,
    lastWinKey: '',
  };
}

// Record a Daily Challenge win once per date: total wins + consecutive-day
// streak (win yesterday or today keeps it, a gap resets to 1).
export function recordDailyChallengeWin(state, dateKey) {
  const cur = Object.assign(defaultDailyChallengeState(), state && typeof state === 'object' ? state : {});
  const key = String(dateKey || '');
  if (!key || cur.lastWinKey === key) return cur;
  const streak = cur.lastWinKey === prevDateKeyOf(key) ? (cur.streak | 0) + 1 : 1;
  return Object.assign({}, cur, {
    totalWins: (cur.totalWins | 0) + 1,
    streak,
    bestStreak: Math.max(cur.bestStreak | 0, streak),
    lastWinKey: key,
  });
}

export function ensureDailyChallengeState(saved, dateKey, opponentPool) {
  const cur = Object.assign(defaultDailyChallengeState(), saved && typeof saved === 'object' ? saved : {});
  const pick = dailyChallengeForDate(dateKey, opponentPool);
  if (!cur.dateKey) {
    return {
      dateKey: pick.dateKey,
      challengerIdx: pick.challengerIdx,
      condId: pick.condId,
      difficulty: pick.difficulty,
      gems: pick.gems,
      attempted: false,
      won: false,
      retriesUsed: 0,
      totalWins: Math.max(0, cur.totalWins | 0),
      streak: Math.max(0, cur.streak | 0),
      bestStreak: Math.max(0, cur.bestStreak | 0),
      lastWinKey: cur.lastWinKey || '',
    };
  }
  if (cur.dateKey === pick.dateKey) {
    return {
      dateKey: pick.dateKey,
      challengerIdx: pick.challengerIdx,
      condId: pick.condId,
      difficulty: pick.difficulty,
      gems: pick.gems,
      attempted: !!cur.attempted,
      won: !!cur.won,
      retriesUsed: Math.max(0, Math.floor(Number(cur.retriesUsed) || 0)),
      totalWins: Math.max(0, cur.totalWins | 0),
      streak: Math.max(0, cur.streak | 0),
      bestStreak: Math.max(0, cur.bestStreak | 0),
      lastWinKey: cur.lastWinKey || '',
    };
  }
  if (isForwardKey(pick.dateKey, cur.dateKey)) {
    return {
      dateKey: pick.dateKey,
      challengerIdx: pick.challengerIdx,
      condId: pick.condId,
      difficulty: pick.difficulty,
      gems: pick.gems,
      attempted: false,
      won: false,
      retriesUsed: 0,
      totalWins: Math.max(0, cur.totalWins | 0),
      streak: Math.max(0, cur.streak | 0),
      bestStreak: Math.max(0, cur.bestStreak | 0),
      lastWinKey: cur.lastWinKey || '',
    };
  }
  // Backward clock guard: preserve stored date state unchanged
  return cur;
}
