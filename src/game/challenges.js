// Daily Challenge & Shadow Fight 2-style combat condition system (pure logic, zero DOM).
import { hashString32, isForwardKey } from './retention.js';

export const ALLOWED_MOD_KEYS = [
  'alternateHands',
  'comboGate',
  'nonPerfectDmgMult',
  'nthSlap',
  'openingSlaps',
  'phaseDmg',
  'slapBudget',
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
  { id: 'one_hand', name: 'ONE-HANDED DUEL', icon: '[[ico:hand]]', tier: 'normal', gems: 10, category: 'hands', desc: 'Only 1 hand can slap (Second Hand disabled).', mods: { forceOneHand: true } },
  { id: 'left_hand_only', name: 'OFF-HAND TRIAL', icon: '[[ico:hand]]', tier: 'normal', gems: 10, category: 'hands', desc: 'Left hand only, −15% damage.', mods: { forceOneHand: true, forceLeftHand: true, playerDmgMult: 0.85 } },
  { id: 'heavy_gloves', name: 'IRON GLOVES', icon: '[[ico:glove]]', tier: 'normal', gems: 10, category: 'tempo', desc: 'Slaps 35% slower, +30% harder.', mods: { playerIntervalMult: 1.35, playerDmgMult: 1.30 } },
  { id: 'feather_palms', name: 'FEATHER PALMS', icon: '[[ico:feather]]', tier: 'hard', gems: 15, category: 'damage', desc: 'Your slap damage is −35%.', mods: { playerDmgMult: 0.65 } },
  { id: 'glass_slapper', name: 'GLASS CANNON', icon: '[[ico:crystal]]', tier: 'hard', gems: 15, category: 'chaos', desc: 'Both sides deal ×2.0 damage.', mods: { playerDmgMult: 2.0, enemyAtkMult: 2.0 } },
  { id: 'weak_arms', name: 'WITHERING STAMINA', icon: '[[ico:flower]]', tier: 'hard', gems: 15, category: 'damage', desc: 'Your damage decays −3%/s down to −50%.', mods: { playerDecayPerSec: 0.03, playerDecayCap: 0.50 } },
  { id: 'slippery_palms', name: 'SLIPPERY PALMS', icon: '[[ico:bubbles]]', tier: 'normal', gems: 10, category: 'accuracy', desc: '+25% miss chance on primary slaps.', mods: { extraMissChance: 0.25 } },
  { id: 'shock_5s', name: 'THUNDER SHOCK', icon: '[[ico:bolt]]', tier: 'hard', gems: 15, category: 'stun', desc: 'You get stunned for 1.5s every 5s.', mods: { periodicPlayerStun: { every: 5, dur: 1.5 } } },
  { id: 'tremor_4s', name: 'SEISMIC TREMOR', icon: '[[ico:volcano]]', tier: 'brutal', gems: 20, category: 'stun', desc: 'Stunned 1.2s every 4s + foe +15% ATK.', mods: { periodicPlayerStun: { every: 4, dur: 1.2 }, enemyAtkMult: 1.15 } },
  { id: 'frozen_joints', name: 'CHILLED JOINTS', icon: '[[ico:ice]]', tier: 'hard', gems: 15, category: 'tempo', desc: 'Slap speed −30%.', mods: { playerIntervalMult: 1.30 } },
  { id: 'blind_fog', name: 'BLINDING MIST', icon: '[[ico:cloud]]', tier: 'normal', gems: 10, category: 'accuracy', desc: 'No weak spots & +20% miss chance.', mods: { noWeakSpots: true, extraMissChance: 0.20 } },
  { id: 'static_field', name: 'STATIC FEEDBACK', icon: '[[ico:plug]]', tier: 'hard', gems: 15, category: 'stun', desc: 'Every 6th slap shocks you for 1.2s.', mods: { selfStunEverySlaps: { every: 6, dur: 1.2 } } },
  { id: 'exhaustion', name: 'LEAD ARMS', icon: '[[ico:anchor]]', tier: 'hard', gems: 15, category: 'tempo', desc: 'Every 8 slaps slow +12% (up to 5 stacks).', mods: { fatiguePer8Slaps: 0.12 } },
  { id: 'disoriented', name: 'DIZZY SPELL', icon: '[[ico:sparkles]]', tier: 'normal', gems: 10, category: 'combo', desc: 'Combo resets to 0 every 6s.', mods: { periodicComboReset: 6 } },
  { id: 'blackout', name: 'LIGHTS OUT', icon: '[[ico:moon]]', tier: 'hard', gems: 15, category: 'shadow', desc: 'Arena darkened, enemy attack timer hidden, foe +12% ATK.', mods: { hideAtkBar: true, darkArena: true, enemyAtkMult: 1.12 } },
  { id: 'no_skills', name: 'SKILL SEAL', icon: '[[ico:ban]]', tier: 'hard', gems: 15, category: 'seal', desc: 'All Skill Tree passives disabled.', mods: { disableSkills: true } },
  { id: 'no_specials', name: 'LOCKED SPECIALS', icon: '[[ico:lock]]', tier: 'normal', gems: 10, category: 'seal', desc: 'Active Specials are sealed.', mods: { disableSpecials: true } },
  { id: 'no_frenzy', name: 'CALM SPIRIT', icon: '[[ico:lotus]]', tier: 'normal', gems: 10, category: 'seal', desc: 'Frenzy & Skin Powers disabled.', mods: { disableFrenzy: true, disableSkinPower: true } },
  { id: 'no_crits', name: 'BLUNT FORCE', icon: '[[ico:wood]]', tier: 'hard', gems: 15, category: 'seal', desc: 'Critical hits disabled.', mods: { disableCrits: true } },
  { id: 'no_stuns', name: 'UNSHAKABLE', icon: '[[ico:moai]]', tier: 'normal', gems: 10, category: 'seal', desc: 'Enemy is immune to stuns & freezes.', mods: { enemyStunImmune: true } },
  { id: 'no_heal', name: 'WITHER CURSE', icon: '[[ico:stetho]]', tier: 'hard', gems: 15, category: 'seal', desc: 'Healing, lifesteal, regen & shields disabled.', mods: { disableHealing: true, disableShields: true } },
  { id: 'no_guard', name: 'SHATTERED GUARD', icon: '[[ico:heart]]', tier: 'normal', gems: 10, category: 'seal', desc: 'Guard Barrier & Counter-Block disabled.', mods: { disableGuard: true } },
  { id: 'no_combo', name: 'BROKEN RHYTHM', icon: '[[ico:music]]', tier: 'normal', gems: 10, category: 'seal', desc: 'Combo locked at 0×.', mods: { disableCombo: true } },
  { id: 'purist_duel', name: 'PURIST CODE', icon: '[[ico:gi]]', tier: 'brutal', gems: 20, category: 'seal', desc: 'No Skills, Specials, Frenzy, or Skin Powers.', mods: { disableSkills: true, disableSpecials: true, disableSkinPower: true, disableFrenzy: true } },
  { id: 'turbo_foe', name: 'HYPER FOE', icon: '[[ico:wind]]', tier: 'hard', gems: 15, category: 'enemy', desc: 'Enemy attacks 35% faster.', mods: { enemyIntervalMult: 0.65 } },
  { id: 'blitz_duel', name: 'HYPER BRAWL', icon: '[[ico:swords]]', tier: 'normal', gems: 10, category: 'tempo', desc: 'Both sides attack 35% faster.', mods: { playerIntervalMult: 0.74, enemyIntervalMult: 0.65 } },
  { id: 'short_clock', name: 'SUDDEN CLOCK', icon: '[[ico:timer]]', tier: 'hard', gems: 15, category: 'clock', desc: '18-second KO time limit.', mods: { timeLimitSec: 18 } },
  { id: 'speed_trial', name: 'FLASH KO', icon: '[[ico:flame]]', tier: 'brutal', gems: 20, category: 'clock', desc: '15-second KO sprint.', mods: { timeLimitSec: 15, enemyHpMult: 0.90 } },
  { id: 'accelerating_foe', name: 'OVERCLOCKED FOE', icon: '[[ico:gear]]', tier: 'hard', gems: 15, category: 'enemy', desc: 'Enemy swings 8% faster per attack (up to 2×).', mods: { enemyRampPerAtk: 0.08 } },
  { id: 'slow_motion', name: 'TAR PIT', icon: '[[ico:pot]]', tier: 'normal', gems: 10, category: 'tempo', desc: 'Both sides 35% slower, foe +25% ATK.', mods: { playerIntervalMult: 1.35, enemyIntervalMult: 1.35, enemyAtkMult: 1.25 } },
  { id: 'long_cds', name: 'CHI DRAIN', icon: '[[ico:cyclone]]', tier: 'normal', gems: 10, category: 'seal', desc: 'Special cooldowns recharge at ½ speed.', mods: { specialCdSpeedMult: 0.5 } },
  { id: 'hot_ground', name: 'SCORCHING FLOOR', icon: '[[ico:flame]]', tier: 'hard', gems: 15, category: 'hazard', desc: 'Lava floor drains 2.5% Max HP/s.', mods: { playerDotPctPerSec: 0.025 } },
  { id: 'poison_air', name: 'TOXIC MIASMA', icon: '[[ico:skull]]', tier: 'brutal', gems: 20, category: 'hazard', desc: 'Poison drains 3.5% Max HP/s & halves healing.', mods: { playerDotPctPerSec: 0.035, healMult: 0.5 } },
  { id: 'half_hp', name: 'WOUNDED START', icon: '[[ico:bandage]]', tier: 'hard', gems: 15, category: 'hazard', desc: 'Start the fight at 55% HP.', mods: { startPlayerHpFrac: 0.55 } },
  { id: 'cursed_blood', name: 'BLOOD TOLL', icon: '[[ico:drop]]', tier: 'hard', gems: 15, category: 'hazard', desc: 'Every slap costs 2.5% Max HP (non-lethal).', mods: { selfDmgPctPerSlap: 0.025 } },
  { id: 'vampiric_foe', name: 'LEECH STRIKE', icon: '[[ico:bat]]', tier: 'hard', gems: 15, category: 'enemy', desc: 'Enemy heals 6% Max HP on every hit.', mods: { enemyHealPctOnHit: 0.06 } },
  { id: 'regen_foe', name: 'TROLL BLOOD', icon: '[[ico:heart-green]]', tier: 'hard', gems: 15, category: 'enemy', desc: 'Enemy regenerates 2.2% Max HP/s.', mods: { enemyRegenPctPerSec: 0.022 } },
  { id: 'reversing_tide', name: 'DESPERATE STAND', icon: '[[ico:wave]]', tier: 'normal', gems: 10, category: 'chaos', desc: 'Start at 60% HP; +35% damage below 40% HP.', mods: { startPlayerHpFrac: 0.60, lowHpBonusDmg: 0.35 } },
  { id: 'no_second_wind', name: 'NO SAFETY NET', icon: '[[ico:skull]]', tier: 'normal', gems: 10, category: 'seal', desc: 'Second Wind & Phoenix disabled; foe +20% ATK.', mods: { disableSecondWind: true, enemyAtkMult: 1.20 } },
  { id: 'fragile_armor', name: 'PAPER GUARD', icon: '[[ico:doc]]', tier: 'hard', gems: 15, category: 'hazard', desc: 'Defense damage reduction set to 0%.', mods: { disableDefense: true } },
  { id: 'thorns_ring', name: 'SPIKED RING', icon: '[[ico:cactus]]', tier: 'hard', gems: 15, category: 'enemy', desc: 'Enemy reflects 12% slap damage back (non-lethal).', mods: { reflectFrac: 0.12 } },
  { id: 'iron_skin', name: 'IRON PLATING', icon: '[[ico:arm]]', tier: 'hard', gems: 15, category: 'enemy', desc: 'Non-crit slaps deal −50%; Perfect/Crits & Specials hit full.', mods: { nonCritDmgMult: 0.50, perfectFullDmg: true } },
  { id: 'crit_only', name: 'CRIT MASTER', icon: '[[ico:target]]', tier: 'brutal', gems: 20, category: 'chaos', desc: 'Non-crit slaps −75% (Perfect slaps hit normal), Crit Chance +20% & Crit DMG +35%.', mods: { nonCritDmgMult: 0.25, perfectFullDmg: true, perfectDmgMult: 1, bonusCritChance: 0.20, bonusCritMult: 0.35 } },
  { id: 'phantom_dodge', name: 'SHADOW STEP', icon: '[[ico:ghost]]', tier: 'hard', gems: 15, category: 'enemy', desc: 'Enemy dodges every 3rd primary slap (Perfect/Crits/Stuns hit).', mods: { dodgeEveryN: 3 } },
  { id: 'mirror_guard', name: 'ILLUSIONIST', icon: '[[ico:mirror]]', tier: 'brutal', gems: 20, category: 'enemy', desc: 'Enemy blocks every 2nd primary slap (Perfect/Crits/Stuns hit).', mods: { dodgeEveryN: 2 } },
  { id: 'juggernaut', name: 'COLOSSUS', icon: '[[ico:mountain]]', tier: 'hard', gems: 15, category: 'enemy', desc: 'Enemy +45% HP & immune to stuns.', mods: { enemyHpMult: 1.45, enemyStunImmune: true } },
  { id: 'berserker_foe', name: 'BLOODLUST', icon: '[[ico:anger]]', tier: 'hard', gems: 15, category: 'enemy', desc: 'Below 50% HP: foe +50% ATK & +40% speed.', mods: { enemyEnrageAt: 0.50, enemyEnrageAtk: 1.50, enemyEnrageSpd: 0.71 } },
  { id: 'opening_shield', name: 'BASTION WARD', icon: '[[ico:shield]]', tier: 'normal', gems: 10, category: 'enemy', desc: 'Enemy starts with 10-slap −60% damage shield.', mods: { enemyStartShield: { hits: 10, amt: 0.60 } } },
  { id: 'unblockable_foe', name: 'PIERCING BLOWS', icon: '[[ico:dagger]]', tier: 'hard', gems: 15, category: 'enemy', desc: 'Enemy attacks pierce Guard Barrier & Counter-Block.', mods: { enemyUnblockable: true } },
  { id: 'crits_heal_foe', name: 'SOUL SIPHON', icon: '[[ico:candle]]', tier: 'hard', gems: 15, category: 'enemy', desc: 'Crits deal normal damage & heal enemy 2.5% HP.', mods: { critsHealEnemyFrac: 0.025 } },
  { id: 'weakspot_hunt', name: 'PRECISION TEST', icon: '[[ico:bow]]', tier: 'normal', gems: 10, category: 'chaos', desc: 'Normal slaps −45%, Weak Spots spawn every 1.6s at ×3.5!', mods: { playerDmgMult: 0.55, forceWeakSpotEvery: 1.6, weakSpotMult: 3.5 } },
  { id: 'special_surge', name: 'ARCANE DUEL', icon: '[[ico:sparkles]]', tier: 'normal', gems: 10, category: 'chaos', desc: 'Slaps −40%, Specials recharge 2× faster & deal +50%.', mods: { playerDmgMult: 0.60, specialCdSpeedMult: 2.0, specialDmgMult: 1.50 } },
  { id: 'combo_king', name: 'RHYTHM TEST', icon: '[[ico:drum]]', tier: 'normal', gems: 10, category: 'chaos', desc: 'Base slap damage −35%, combo builds 2.5× faster.', mods: { playerDmgMult: 0.65, comboGainMult: 2.5 } },
  { id: 'sudden_death', name: 'ECLIPSE DUEL', icon: '[[ico:comet]]', tier: 'brutal', gems: 20, category: 'chaos', desc: 'Both sides deal ×3.0 damage, no Second Wind!', mods: { playerDmgMult: 3.0, enemyAtkMult: 3.0, disableSecondWind: true } },
  { id: 'double_curse', name: 'SHACKLED MASTER', icon: '[[ico:chain]]', tier: 'brutal', gems: 20, category: 'chaos', desc: '1 hand only, stunned 1.2s every 6s, foe +25% faster.', mods: { forceOneHand: true, periodicPlayerStun: { every: 6, dur: 1.2 }, enemyIntervalMult: 0.75 } },
  // --- 2026-12-18 expansion: new gate mechanics (alternate hands, combo
  // gate, slap budget, perfect-only, phase damage, nth-slap, opening) ---
  { id: 'alternate_hands', name: 'LEFT-RIGHT RHYTHM', icon: '[[ico:repeat]]', tier: 'normal', gems: 10, category: 'rhythm', desc: 'Same hand twice in a row deals −70%, −10% damage overall. Alternate!', mods: { alternateHands: { sameMult: 0.30 }, playerDmgMult: 0.90 } },
  { id: 'combo_gate', name: 'COMBO GATE', icon: '[[ico:climb]]', tier: 'normal', gems: 10, category: 'combo', desc: 'Below 8 combo −60% damage; at 8+ combo +5%. Combo builds 1.6× faster.', mods: { comboGate: { stacks: 8, belowMult: 0.40, aboveMult: 1.05 }, comboGainMult: 1.6 } },
  { id: 'opening_burst', name: 'FIRST STRIKE', icon: '[[ico:sunrise]]', tier: 'normal', gems: 10, category: 'tempo', desc: 'First 6 slaps deal ×1.8, then −25% damage.', mods: { openingSlaps: { count: 6, mult: 1.8, afterMult: 0.75 } } },
  { id: 'five_palm_seal', name: 'FIVE-PALM SEAL', icon: '[[ico:hand]]', tier: 'normal', gems: 10, category: 'rhythm', desc: 'Every 5th slap deals ×2.6; other slaps −40%.', mods: { nthSlap: { every: 5, mult: 2.6, baseMult: 0.60 } } },
  { id: 'sniper_palms', name: 'SNIPER PALMS', icon: '[[ico:scope]]', tier: 'normal', gems: 10, category: 'precision', desc: 'Slaps −55%, Weak Spots every 2.2s at ×4.0!', mods: { playerDmgMult: 0.45, forceWeakSpotEvery: 2.2, weakSpotMult: 4.0 } },
  { id: 'finishers_oath', name: "FINISHER'S OATH", icon: '[[ico:flag]]', tier: 'normal', gems: 10, category: 'chaos', desc: 'Slaps −50%, Specials recharge 1.6× faster & deal ×2.2.', mods: { playerDmgMult: 0.50, specialCdSpeedMult: 1.6, specialDmgMult: 2.2 } },
  { id: 'armor_crack', name: 'ARMOR CRACK', icon: '[[ico:egg]]', tier: 'normal', gems: 10, category: 'phase', desc: 'Above 60% HP foe takes −35%; below 60% takes +35%.', mods: { phaseDmg: { at: 0.60, aboveMult: 0.65, belowMult: 1.35 } } },
  { id: 'slap_budget', name: 'SLAP BUDGET', icon: '[[ico:ticket]]', tier: 'hard', gems: 15, category: 'budget', desc: 'Only 26 full-power slaps; after that −75% damage.', mods: { slapBudget: { slaps: 26, afterMult: 0.25 } } },
  { id: 'perfect_discipline', name: 'PERFECT DISCIPLINE', icon: '[[ico:clock]]', tier: 'hard', gems: 15, category: 'precision', desc: 'Non-Perfect slaps −65%; Perfect slaps deal ×2.2.', mods: { nonPerfectDmgMult: 0.35, perfectDmgMult: 2.2 } },
  { id: 'executioner', name: 'EXECUTIONER', icon: '[[ico:axe]]', tier: 'hard', gems: 15, category: 'phase', desc: 'Above 30% HP foe takes −30%; below 30% takes ×2.2!', mods: { phaseDmg: { at: 0.30, aboveMult: 0.70, belowMult: 2.2 } } },
  { id: 'rhythm_tyrant', name: 'RHYTHM TYRANT', icon: '[[ico:crown]]', tier: 'hard', gems: 15, category: 'combo', desc: 'Below 15 combo −70%; at 15+ +25%. Combo resets every 9s, builds 2× faster.', mods: { comboGate: { stacks: 15, belowMult: 0.30, aboveMult: 1.25 }, comboGainMult: 2.0, periodicComboReset: 9 } },
  { id: 'twin_tempest', name: 'TWIN TEMPEST', icon: '[[ico:tornado]]', tier: 'hard', gems: 15, category: 'rhythm', desc: 'Slaps 15% faster, −15% damage, same hand twice deals −85%.', mods: { alternateHands: { sameMult: 0.15 }, playerIntervalMult: 0.87, playerDmgMult: 0.85 } },
  { id: 'blitz_decay', name: 'BLITZ DECAY', icon: '[[ico:chart]]', tier: 'hard', gems: 15, category: 'tempo', desc: 'First 8 slaps ×1.6, then damage decays −3%/s to −50%.', mods: { openingSlaps: { count: 8, mult: 1.6, afterMult: 1.0 }, playerDecayPerSec: 0.03, playerDecayCap: 0.50 } },
  { id: 'budget_clock', name: 'COUNTDOWN PALMS', icon: '[[ico:abacus]]', tier: 'hard', gems: 15, category: 'budget', desc: '22-second limit and only 24 full-power slaps.', mods: { timeLimitSec: 22, slapBudget: { slaps: 24, afterMult: 0.25 } } },
  { id: 'dark_sniper', name: 'DARK SNIPER', icon: '[[ico:owl]]', tier: 'hard', gems: 15, category: 'precision', desc: 'Arena dark, slaps −45%, Weak Spots every 1.8s at ×3.5.', mods: { darkArena: true, hideAtkBar: true, playerDmgMult: 0.55, forceWeakSpotEvery: 1.8, weakSpotMult: 3.5 } },
  { id: 'phase_enrage', name: 'WOUNDED BEAST', icon: '[[ico:boar]]', tier: 'hard', gems: 15, category: 'phase', desc: 'Below 50% HP foe takes +35% but enrages: +40% ATK, +30% speed.', mods: { phaseDmg: { at: 0.50, aboveMult: 0.80, belowMult: 1.35 }, enemyEnrageAt: 0.50, enemyEnrageAtk: 1.40, enemyEnrageSpd: 0.77 } },
  { id: 'crit_rhythm', name: 'CRIT RHYTHM', icon: '[[ico:music]]', tier: 'hard', gems: 15, category: 'combo', desc: 'Below 10 combo −50%; at 10+ Crit Chance +25%. Combo builds 1.8× faster.', mods: { comboGate: { stacks: 10, belowMult: 0.50, aboveMult: 1.0 }, bonusCritChance: 0.25, comboGainMult: 1.8 } },
  { id: 'one_hand_perfect', name: 'LONE PERFECTIONIST', icon: '[[ico:tap]]', tier: 'hard', gems: 15, category: 'precision', desc: '1 hand only; non-Perfect −50%, Perfect ×2.0.', mods: { forceOneHand: true, nonPerfectDmgMult: 0.50, perfectDmgMult: 2.0 } },
  { id: 'perfect_master', name: 'PERFECT MASTER', icon: '[[ico:trophy]]', tier: 'brutal', gems: 20, category: 'precision', desc: 'Non-Perfect slaps −80%; Perfect ×2.5. Foe +10% ATK.', mods: { nonPerfectDmgMult: 0.20, perfectDmgMult: 2.5, enemyAtkMult: 1.10 } },
  { id: 'twenty_palms', name: 'TWENTY PALMS', icon: '[[ico:hand]]', tier: 'brutal', gems: 20, category: 'budget', desc: 'Only 20 full-power slaps (foe −15% HP); after that −85%.', mods: { slapBudget: { slaps: 20, afterMult: 0.15 }, enemyHpMult: 0.85 } },
  { id: 'sealed_rhythm', name: 'SEALED RHYTHM', icon: '[[ico:mask]]', tier: 'brutal', gems: 20, category: 'rhythm', desc: 'Alternate hands or −80%; Specials sealed, foe 20% faster.', mods: { alternateHands: { sameMult: 0.20 }, disableSpecials: true, enemyIntervalMult: 0.83 } },
  { id: 'phase_colossus', name: 'CRACKING COLOSSUS', icon: '[[ico:statue]]', tier: 'brutal', gems: 20, category: 'phase', desc: 'Foe +10% HP; above 50% takes −50%, below 50% takes +60%.', mods: { enemyHpMult: 1.10, phaseDmg: { at: 0.50, aboveMult: 0.50, belowMult: 1.60 } } },
];

// Per-condition fight tips shown on the Daily screen. 2-3 each; the
// modal rotates them (daily offset + tap the tip to cycle).
export const CONDITION_TIPS = {
  one_hand: ['One hand means half the slap rate — perfect timing matters twice as much.', 'Save specials for his wind-up; you cannot out-tap him today.'],
  left_hand_only: ['Left hand only and −15%: lean on weak spots and specials.', 'Tap in a steady rhythm — panic tapping wastes your one hand.'],
  heavy_gloves: ['Slow but +30% harder: every slap must be a perfect or weak-spot slap.', 'Specials ignore slap speed — fire them on cooldown.'],
  feather_palms: ['−35% slap damage: weak spots and specials carry this fight.', 'Do not trade hits. Guard his wind-up, then answer.'],
  glass_slapper: ['Both sides ×2: whoever lands first usually wins. Open with specials.', 'Guard is worth double today — block his first swing.'],
  weak_arms: ['Your damage decays every second — front-load specials and frenzy.', 'If the first 10 seconds go badly, the retry is cheaper than the slog.'],
  slippery_palms: ['+25% misses: slow down, clean slaps beat wild tapping.', 'Specials cannot miss — they are your reliable damage.'],
  shock_5s: ['Stunned 1.5s every 5s: Guard right before each shock lands.', 'Burst between shocks; do not start a combo you cannot finish.'],
  tremor_4s: ['Shock every 4s plus +15% ATK: play around the tremor timer.', 'Hold Guard for the stun window, specials for right after.'],
  frozen_joints: ['Slaps 30% slower: perfects and specials ignore the chill.', 'Weak spots are worth more when each slap is precious.'],
  blind_fog: ['No weak spots, +20% misses: specials are your sure damage.', 'Steady rhythm beats speed — misses also break combo.'],
  static_field: ['Every 6th slap shocks you: count slaps, Guard before the 6th.', 'Use specials as your 6th hit when you can.'],
  exhaustion: ['Slaps slow down as you go — finish fast or reset with specials.', 'Perfect slaps early, before the fatigue stacks up.'],
  disoriented: ['Combo resets every 6s: burst hard inside each window.', 'Do not save specials for a combo that is about to vanish.'],
  blackout: ['No attack timer: watch his wind-up animation, not the bar.', 'Dark arena, +12% ATK — Guard on reaction, not on schedule.'],
  no_skills: ['No skill passives: your raw Power and perfects must carry.', 'Weak spots and specials still work — use both.'],
  no_specials: ['Specials sealed: combo and perfects are your whole kit.', 'Alternate hands cleanly to keep combo climbing.'],
  no_frenzy: ['No frenzy or skin power: steady slaps, no burst windows.', 'Save Guard for his biggest wind-up.'],
  no_crits: ['No crits today: perfect slaps (×1.5) are your crits now.', 'Weak spots still multiply — hunt every one.'],
  no_stuns: ['He cannot be stunned: do not waste stun specials early.', 'Guard his wind-up instead of trying to interrupt it.'],
  no_heal: ['No healing or shields: every hit taken is permanent.', 'Play patient — Guard more, trade less.'],
  no_guard: ['No Guard: dodge by ending the fight fast.', 'Stuns are your only defence today — time them on wind-ups.'],
  no_combo: ['Combo locked at 0: raw slap damage only, so perfects matter most.', 'Specials and weak spots ignore combo — lean on them.'],
  purist_duel: ['No skills, specials, frenzy or skin: pure slapping.', 'Perfect timing and weak spots are the whole strategy.'],
  turbo_foe: ['He attacks 35% faster: Guard earlier than feels natural.', 'Short bursts between his swings, never greedy.'],
  blitz_duel: ['Both sides 35% faster: rhythm over power.', 'Perfects come quicker too — tap on the flash.'],
  short_clock: ['18 seconds: open with everything, no warm-up.', 'Ignore defence unless a hit would end you.'],
  speed_trial: ['15-second sprint, foe −10% HP: all-out from second one.', 'Specials first, questions later.'],
  accelerating_foe: ['He speeds up every swing: the longer it lasts, the worse it gets.', 'Burst early while his interval is still slow.'],
  slow_motion: ['Both slow, foe +25% ATK: each of his hits hurts — Guard them.', 'Perfect slaps land harder relative to the slow pace.'],
  long_cds: ['Special cooldowns at half speed: pick one moment and commit.', 'Your slaps must do the work between specials.'],
  hot_ground: ['Lava drains 2.5%/s: this is a race, not a duel.', 'Ignore perfect setups — raw speed wins.'],
  poison_air: ['Poison plus halved healing: finish before the drain does.', 'Do not rely on lifesteal today.'],
  half_hp: ['Start at 55% HP: Guard his first two swings no matter what.', 'Healing is worth double — use it early, not late.'],
  cursed_blood: ['Every slap costs HP: fewer, bigger slaps win.', 'Specials do not toll you — they are free damage today.'],
  vampiric_foe: ['He heals on every hit: Guard denies him health, not just damage.', 'Burst him down; a long fight feeds him.'],
  regen_foe: ['He regenerates 2.2%/s: never let up pressure.', 'Save burst for when he drops below half.'],
  reversing_tide: ['Start hurt, hit +35% below 40% HP: embrace the low HP.', 'Do not heal above 40% unless you are about to die.'],
  no_second_wind: ['No safety net and foe +20% ATK: one mistake ends it.', 'Guard like your run depends on it — it does.'],
  fragile_armor: ['Zero defence: his hits land full. Guard or stun every wind-up.', 'End it fast; you cannot tank this one.'],
  thorns_ring: ['He reflects 12%: big single hits reflect big damage back.', 'Specials and weak spots still reflect — watch your HP bar.'],
  iron_skin: ['Plain slaps −50%: perfects, crits and specials hit full.', 'Wait for the white flash — timing beats tapping.'],
  crit_only: ['Non-crits −75%, perfects hit normal, crits are king (+20% chance).', 'Tap perfects to stay alive, pray for crits to kill.', 'Weak spots multiply crits — save them for crit fishing.'],
  phantom_dodge: ['Every 3rd slap dodged — perfects, crits and stuns always land.', 'Make the 3rd slap a perfect or a special.'],
  mirror_guard: ['Every 2nd slap blocked: alternate plain and perfect slaps.', 'Specials bypass the mirror — fire on cooldown.'],
  juggernaut: ['+45% HP and stun-immune: a marathon, pace your Guard.', 'Combo and weak spots grind him down.'],
  berserker_foe: ['Below 50% he enrages: save Guard and burst for the second half.', 'Do not enter his enrage at low HP yourself.'],
  opening_shield: ['First 10 slaps are shielded −60%: burn them fast with plain taps.', 'Save specials until the shield cracks.'],
  unblockable_foe: ['His hits pierce Guard: stuns and speed are your defence.', 'Do not waste Guard charges today.'],
  crits_heal_foe: ['Crits heal him: perfect slaps are your big hits instead.', 'If your crit chance is high, lean on specials.'],
  weakspot_hunt: ['Weak spots every 1.6s at ×3.5: slap the glow, ignore the rest.', 'Plain slaps are filler between weak spots.'],
  special_surge: ['Specials recharge 2× and hit +50%: rotate them constantly.', 'Slaps are just filler while cooldowns spin.'],
  combo_king: ['Combo builds 2.5× faster: never let it drop.', 'Alternate hands cleanly — one miss costs a fortune.'],
  sudden_death: ['Both ×3 damage, no Second Wind: first clean combo wins.', 'Guard his first swing or the fight is already over.'],
  double_curse: ['One hand, periodic stuns, faster foe: patience is everything.', 'Specials between stuns, Guard through them.'],
  alternate_hands: ['Left, right, left, right — same hand twice deals −70%.', 'Slow is smooth: a steady alternation beats fast mashing.', 'Auto-slap alternates for you, but perfects need manual taps.'],
  combo_gate: ['Below 8 combo you hit like a feather — build combo first.', 'Once past 8, protect the combo: one miss drops your damage.'],
  opening_burst: ['First 6 slaps ×1.8: make them perfects and weak spots.', 'After the burst you fade — specials cover the late fight.'],
  five_palm_seal: ['Every 5th slap ×2.6: count to five, make it a perfect.', 'Plain slaps are just charging the seal.'],
  sniper_palms: ['Weak spots ×4 every 2.2s: wait for the glow, then strike.', 'Do not waste perfect timing on plain slaps.'],
  finishers_oath: ['Specials ×2.2 and recharge fast: rotate, do not hoard.', 'Slaps −50% are filler — the oath is won by specials.'],
  armor_crack: ['Above 60% he shrugs you off; below 60% he cracks (+35%).', 'Save burst for after the crack.'],
  slap_budget: ['26 full-power slaps only: perfects stretch the budget.', 'Specials do not spend budget — fire every one.', 'Weak-spot slaps count once but hit triple — hunt them.'],
  perfect_discipline: ['Non-perfect −65%, perfect ×2.2: wait for the white flash.', 'Crits do not rescue sloppy timing today.', 'Slower tapping, perfect every time, beats mashing.'],
  executioner: ['Below 30% HP he takes ×2.2: save everything for the execution.', 'Grind him to 30%, then unload specials and perfects.'],
  rhythm_tyrant: ['15 combo or feather damage — and combo resets every 9s.', 'Sprint to 15, burst, repeat each window.'],
  twin_tempest: ['Fast slaps but same hand twice −85%: alternate at speed.', 'Find the tempo and lock in — do not chase.'],
  blitz_decay: ['First 8 slaps ×1.6, then decay: win it in the opening.', 'Specials and frenzy immediately, no setup.'],
  budget_clock: ['22 seconds and 24 slaps: every tap must count double.', 'Perfects and specials only — no filler slaps.'],
  dark_sniper: ['Dark arena, weak spots ×3.5: slap the glow in the dark.', 'His timer is hidden — watch the wind-up.'],
  phase_enrage: ['Below 50% he takes +35% but enrages: Guard ready before you push him over.', 'Burst through the enrage, do not trade with it.'],
  crit_rhythm: ['10+ combo unlocks +25% crit: build rhythm, then crits rain.', 'Protect the combo — dropping below 10 loses the crits.'],
  one_hand_perfect: ['One hand, perfects ×2: slow, deliberate, perfect.', 'Every non-perfect is half damage — wait for the flash.'],
  perfect_master: ['Non-perfect −80%, perfect ×2.5: only perfects exist today.', 'Tap less. Perfect more. That is the whole fight.', 'Specials still hit full — use them between perfects.'],
  twenty_palms: ['20 slaps, then −85%: specials and weak spots are mandatory.', 'Count your slaps. Make each one a perfect.'],
  sealed_rhythm: ['Alternate hands, no specials, faster foe: pure rhythm.', 'Guard his swings; your hands never stop alternating.'],
  phase_colossus: ['Above 50% he takes −50%: grind patiently to the crack.', 'Below 50% +60% damage taken — unload everything then.'],
};

export function tipsForCondition(cond) {
  if (!cond) return [];
  const own = CONDITION_TIPS[cond.id];
  if (own && own.length) return own;
  return [];
}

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
export function conditionSlapGate(mods, { crit = false, perfect = false, stunned = false, slapIndex = 0, hand = null, prevHand = null, combo = 0, enemyHpFrac = 1 } = {}) {
  const m = mods || {};
  const dodgeN = typeof m.dodgeEveryN === 'number' ? m.dodgeEveryN : 0;
  const dodged = dodgeN > 0 && (slapIndex % dodgeN === dodgeN - 1) && !crit && !perfect && !stunned;
  const nonCritMult = typeof m.nonCritDmgMult === 'number' ? m.nonCritDmgMult : 1;
  let dmgMult = !crit && nonCritMult < 1 && !(perfect && m.perfectFullDmg) ? nonCritMult : 1;
  // Perfect-only: crits do not rescue a non-perfect slap here — timing is
  // the whole test. Perfect bonus rides perfectDmgMult as usual.
  if (typeof m.nonPerfectDmgMult === 'number' && !perfect) dmgMult *= m.nonPerfectDmgMult;
  if (m.alternateHands && hand && prevHand && hand === prevHand) {
    dmgMult *= typeof m.alternateHands.sameMult === 'number' ? m.alternateHands.sameMult : 0.3;
  }
  if (m.comboGate) {
    dmgMult *= combo >= (m.comboGate.stacks || 0)
      ? (typeof m.comboGate.aboveMult === 'number' ? m.comboGate.aboveMult : 1)
      : (typeof m.comboGate.belowMult === 'number' ? m.comboGate.belowMult : 1);
  }
  if (m.slapBudget && slapIndex >= (m.slapBudget.slaps || 0)) {
    dmgMult *= typeof m.slapBudget.afterMult === 'number' ? m.slapBudget.afterMult : 0.25;
  }
  if (m.phaseDmg) {
    dmgMult *= enemyHpFrac > (typeof m.phaseDmg.at === 'number' ? m.phaseDmg.at : 0.5)
      ? (typeof m.phaseDmg.aboveMult === 'number' ? m.phaseDmg.aboveMult : 1)
      : (typeof m.phaseDmg.belowMult === 'number' ? m.phaseDmg.belowMult : 1);
  }
  if (m.nthSlap && m.nthSlap.every > 0) {
    dmgMult *= (slapIndex % m.nthSlap.every === m.nthSlap.every - 1)
      ? (typeof m.nthSlap.mult === 'number' ? m.nthSlap.mult : 1)
      : (typeof m.nthSlap.baseMult === 'number' ? m.nthSlap.baseMult : 1);
  }
  if (m.openingSlaps) {
    dmgMult *= slapIndex < (m.openingSlaps.count || 0)
      ? (typeof m.openingSlaps.mult === 'number' ? m.openingSlaps.mult : 1)
      : (typeof m.openingSlaps.afterMult === 'number' ? m.openingSlaps.afterMult : 1);
  }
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

// Net player-DPS factor of a condition's mods (1 = clean duel). Used by
// BOTH foe scaling (HP counts the condition, so a -35% damage day does
// not double-penalise on top of the tier) and the Daily readiness
// estimate, so the two can never disagree. Survival mods (DoT, start HP,
// enemy ATK) are not DPS and stay out; enemy regen/heal-on-hit act as
// effective foe HP, so they fold in as a DPS cut.
export function conditionDpsFactor(mods) {
  const m = mods || {};
  let f = typeof m.playerDmgMult === 'number' ? m.playerDmgMult : 1;
  if (typeof m.playerIntervalMult === 'number' && m.playerIntervalMult > 0) f /= m.playerIntervalMult;
  if (m.forceOneHand) f *= 0.55;
  if (m.disableCombo) f *= 0.82;
  if (m.disableSkills) f *= 0.72;
  if (m.disableSpecials) f *= 0.80;
  if (m.disableCrits) f *= 0.85;
  if (m.disableFrenzy) f *= 0.90;
  if (m.disableSkinPower) f *= 0.96;
  if (m.noWeakSpots) f *= 0.88;
  if (typeof m.extraMissChance === 'number') f *= Math.max(0.25, 1 - m.extraMissChance);
  if (typeof m.dodgeEveryN === 'number' && m.dodgeEveryN > 1) f *= (m.dodgeEveryN - 0.5) / m.dodgeEveryN;
  if (typeof m.nonCritDmgMult === 'number') f *= 0.45 + 0.55 * m.nonCritDmgMult;
  if (typeof m.nonPerfectDmgMult === 'number') f *= 0.35 + 0.65 * m.nonPerfectDmgMult;
  if (typeof m.perfectDmgMult === 'number' && m.perfectDmgMult > 1) f *= 1 + 0.18 * (m.perfectDmgMult - 1);
  if (typeof m.comboGainMult === 'number' && m.comboGainMult > 1) f *= Math.min(1.18, 1 + 0.10 * Math.log2(m.comboGainMult));
  if (m.comboGate) f *= 0.45 * (m.comboGate.belowMult ?? 1) + 0.55 * (m.comboGate.aboveMult ?? 1);
  if (m.alternateHands) f *= 0.92;
  if (m.nthSlap && m.nthSlap.every > 0) f *= ((m.nthSlap.every - 1) * (m.nthSlap.baseMult ?? 1) + (m.nthSlap.mult ?? 1)) / m.nthSlap.every;
  if (m.openingSlaps) f *= 0.35 * (m.openingSlaps.mult ?? 1) + 0.65 * (m.openingSlaps.afterMult ?? 1);
  if (m.phaseDmg) {
    const at = typeof m.phaseDmg.at === 'number' ? m.phaseDmg.at : 0.5;
    f *= 1 / ((1 - at) / Math.max(0.1, m.phaseDmg.aboveMult ?? 1) + at / Math.max(0.1, m.phaseDmg.belowMult ?? 1));
  }
  if (m.slapBudget) f *= 0.75 + 0.25 * (m.slapBudget.afterMult ?? 0.25);
  if (m.playerDecayPerSec) f *= Math.max(0.5, 1 - (m.playerDecayCap || 0.5) * 0.55);
  if (m.periodicPlayerStun) f *= Math.max(0.35, 1 - (m.periodicPlayerStun.dur || 1) / Math.max(2, m.periodicPlayerStun.every || 5));
  if (m.selfStunEverySlaps) f *= Math.max(0.4, 1 - (m.selfStunEverySlaps.dur || 1) / Math.max(2, (m.selfStunEverySlaps.every || 6) * 0.5));
  if (m.fatiguePer8Slaps) f *= 0.88;
  if (m.periodicComboReset) f *= 0.94;
  if (typeof m.specialCdSpeedMult === 'number' && m.specialCdSpeedMult > 0) f *= 1 + 0.12 * Math.log2(m.specialCdSpeedMult);
  if (typeof m.specialDmgMult === 'number') f *= 1 + 0.15 * (m.specialDmgMult - 1);
  if (m.forceWeakSpotEvery) f *= 1 + 0.10 * Math.max(0, (m.weakSpotMult || 3) - 1);
  if (typeof m.bonusCritChance === 'number') f *= 1 + m.bonusCritChance * 0.8;
  if (typeof m.bonusCritMult === 'number') f *= 1 + m.bonusCritMult * 0.2;
  if (m.lowHpBonusDmg) f *= 1.12;
  if (m.enemyStartShield) f *= 0.92;
  if (m.critsHealEnemyFrac) f *= 0.94;
  if (m.enemyRegenPctPerSec) f *= Math.max(0.6, 1 - m.enemyRegenPctPerSec * 8);
  if (m.enemyHealPctOnHit) f *= Math.max(0.65, 1 - m.enemyHealPctOnHit * 3.5);
  return Math.max(0.35, Math.min(2.2, f));
}

// Effective DPS in a real fight vs theoreticalDPS (combo build-up,
// specials, weak spots, perfects, frenzy, skin power). Monte Carlo
// calibration 2026-12-20 (eff factor median ~1.9, mitigation ~38%,
// real condition-factor distribution): old 16/18/20s + 6/5.5/5 swings
// gave Daily ~90/81/49% and Prize Safe floor 1 ~98% — always winnable.
// 24/26/28s + 5.0/4.7/4.4 swings landed Daily ~73/54/34%, Safe
// floor 1 ~83% — still always-winnable in practice (owner 2026-12-21).
// Retuned 25/27/29s + 4.8/4.5/4.2 swings, faster foe interval:
// Monte Carlo (eff DPS median 1.9 sigma 0.30, mitigation 38+-13%,
// second-wind/heal/stun pool x1.15, real condition distribution)
// Daily ~64/44/27%, Prize Safe floor 1 ~75%, Risky ~37%, Brutal ~15%.
// Scaling is to THEORETICAL slap DPS: combo/specials/perfects/weak
// spots push real DPS ~1.85-1.9x theoretical and guard/stun/heal cut
// incoming, so good play outplays the foe — that margin is the win.
export const MODE_EFF_DPS_FACTOR = 1.85;
export const MODE_SCALING = {
  normal: { targetSec: 25, targetSwings: 4.8, diffIv: 0.93 },
  hard: { targetSec: 27, targetSwings: 4.5, diffIv: 0.88 },
  brutal: { targetSec: 29, targetSwings: 4.2, diffIv: 0.83 },
};

export function computeScaledEnemyStats({
  enemyDef,
  playerDps,
  playerMaxHp,
  playerDR = 0,
  difficulty = 'normal',
  hpMult = 1,
  atkMult = 1,
  intervalMult = 1,
  condFactor = 1,
  isBoss = false,
} = {}) {
  const safeDps = Math.max(25, Number(playerDps) || 25);
  const safeHp = Math.max(100, Number(playerMaxHp) || 100);
  const effDr = Math.max(0, Math.min(0.45, Number(playerDR) || 0));
  const tier = MODE_SCALING[difficulty] || MODE_SCALING.normal;
  const targetSec = tier.targetSec;
  const targetSwings = tier.targetSwings;
  // Condition counted in HP (clamped): a damage-penalty condition gets a
  // proportionally softer foe, a damage-buff condition a tougher one, so
  // the tier win rate holds and the condition tests playstyle, not maths.
  const condHp = Math.max(0.6, Math.min(1.2, Number(condFactor) || 1));
  const hp = Math.max(200, Math.round(safeDps * targetSec * (hpMult || 1) * condHp));
  const atkDmg = Math.max(8, Math.round((safeHp / Math.max(0.55, 1 - effDr)) / targetSwings * (atkMult || 1)));
  const baseIv = (enemyDef && enemyDef.atkInterval) || 1.8;
  const diffIv = tier.diffIv;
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
    miniBest: {},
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

export function sanitizeMiniBest(v) {
  const out = {};
  if (v && typeof v === 'object') {
    for (const k of ['whack', 'memory', 'knife', 'bell']) {
      const n = Math.floor(Number(v[k]) || 0);
      if (n > 0) out[k] = Math.min(9999, n);
    }
  }
  return out;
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
      miniBest: sanitizeMiniBest(cur.miniBest),
    };
  }
  if (cur.dateKey === pick.dateKey) {
    // Keep today's already-rolled defeated opponent & condition stable if the
    // player defeats a new stage mid-day; still replace stale undefeated foes.
    const pool = normalizeOpponentPool(opponentPool);
    const savedIdx = Math.floor(Number(cur.challengerIdx));
    const keepSavedFoe = pool.includes(savedIdx);
    const savedCond = conditionById(cur.condId);
    const useSavedCond = keepSavedFoe && !!savedCond;
    return {
      dateKey: pick.dateKey,
      challengerIdx: keepSavedFoe ? savedIdx : pick.challengerIdx,
      condId: useSavedCond ? savedCond.id : pick.condId,
      difficulty: useSavedCond ? savedCond.tier : pick.difficulty,
      gems: useSavedCond ? savedCond.gems : pick.gems,
      attempted: !!cur.attempted,
      won: !!cur.won,
      retriesUsed: Math.max(0, Math.floor(Number(cur.retriesUsed) || 0)),
      totalWins: Math.max(0, cur.totalWins | 0),
      streak: Math.max(0, cur.streak | 0),
      bestStreak: Math.max(0, cur.bestStreak | 0),
      lastWinKey: cur.lastWinKey || '',
      miniBest: sanitizeMiniBest(cur.miniBest),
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
      miniBest: sanitizeMiniBest(cur.miniBest),
    };
  }
  // Backward clock guard: preserve stored date state unchanged
  return cur;
}
