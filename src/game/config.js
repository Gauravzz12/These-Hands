// These Hands — Authentic Game Configuration
export const CONFIG = {
  "playerBase": {
    "damage": 12,
    "attackInterval": 1.4,
    "critChance": 0,
    "critMult": 2.0
  },
  
  
  "levelCap": 50,
  "attrs": {
    "power": {
      "name": "Power",
      "baseCost": 170,
      "growth": 1.2993,
      "maxLevel": 80
    },
    "speed": {
      "name": "Speed",
      "baseCost": 270,
      "growth": 2.0137,
      "maxLevel": 28
    },
    "critChance": {
      "name": "Crit Chance",
      "baseCost": 300,
      "growth": 1.5607,
      "maxLevel": 35
    },
    "critDamage": {
      "name": "Crit Damage",
      "baseCost": 220,
      "growth": 1.3685,
      "maxLevel": 65
    },
    "defense": {
      "name": "Defense",
      "baseCost": 380,
      "growth": 1.5822,
      "maxLevel": 30
    },
    "stun": {
      "name": "Stun",
      "baseCost": 300,
      "growth": 1.5500,
      "maxLevel": 25
    },
    "combo": {
      "name": "Combo",
      "baseCost": 190,
      "growth": 1.3685,
      "maxLevel": 65
    },
    "coinMult": {
      "name": "Coin Mult.",
      "baseCost": 200,
      "growth": 1.3791,
      "maxLevel": 65
    },
    "accuracy": {
      "name": "Accuracy",
      "baseCost": 400,
      "growth": 3.0332,
      "maxLevel": 14
    },
    "bossDamage": {
      "name": "Giant Slayer",
      "baseCost": 400,
      "growth": 1.5929,
      "maxLevel": 20
    },
    "vampirism": {
      "name": "Life Leech",
      "baseCost": 540,
      "growth": 1.5822,
      "maxLevel": 22
    },
    "luck": {
      "name": "Fortune Luck",
      "baseCost": 320,
      "growth": 1.4751,
      "maxLevel": 50
    }
  },
  "attrOrder": [
    "power",
    "speed",
    "critChance",
    "critDamage",
    "defense",
    "stun",
    "combo",
    "coinMult",
    "accuracy",
    "bossDamage",
    "vampirism",
    "luck"
  ],
  "fx": {
    "skillCostMult": 1.0,
    "lossSlapCoinCapFrac": 0.40,
    "speedPerLevel": 0.98,
    "speedFloor": 0.80,
    "speedOverflowDmgCoeff": 0.50,
    "critChancePerLevel": 0.01,
    "critChanceCap": 0.6,
    "critDamagePerLevel": 0.05,
    "comboPerStackPerLevel": 0.005,
    "comboBaseStacks": 4,
    "coinPerLevel": 0.06,
    "accuracyBase": 0.85,
    "accuracyPerLevel": 0.02,
    "powerGrowth": 1.086,
    "powerFlatPerLvl": 2.5,
    "powerMilestoneMult": 1.25,
    "accuracyCap": 1.25,
    "bossDmgPerLevel": 0.015,
    "bossDmgCap": 0.3,
    "luckPerLevel": 0.005,
    "luckChanceCap": 0.25,
    "luckDmgMult": 1.5,
    "slapFightCapFrac": 0.85,
    "modeSlapCapFrac": 0.85,
    "slapTaperFrac": 0.25,
    "stunImmunitySec": 4.0,
    "bossStunMult": 0.5,
    "worldSlapCapFrac": 1.35,
    "slapEarlyCapFrac": 1.75,
    "slapEarlyFrontierCapFrac": 1.2,
    "slapFrontierCapFrac": 1.35,
    "worldSlapFrontierCapFrac": 1.75,
    "slapMidCapFrac": 0.85,
    "slapCoinBaseFrac": 0.18,
    "slapCoinDmgExponent": 0.45,
    "slapCoinCritMult": 1.35,
    "slapCoinLuckMult": 2.5,
    "vampPerLevel": 0.00035,
    "leechCap": 0.003,
    "leechCd": 1.5,
    "stunChanceBase": 0.05,
    "stunChancePerLevel": 0.004,
    "stunChanceCap": 0.15,
    "stunDurBase": 0.5,
    "stunDurPerLevel": 0.018,
    "stunDurCap": 1.4,
    "defensePerLevel": 0.01,
    "defenseCap": 0.3,
    "adOverdriveMult": 2.0
  },
  // Campaign enemy stats: the tables below are the ONLY source for
  // stages 1-60 (idx 0-59) and now hold FINAL values directly (the old
  // difficultyRamp351 multiplier bands are identity since the steepening
  // below; difficultyRamp351 kept as a no-op for callers).
  // Mech Factory 46-50 (Boss #50 Factory Overlord) -> Deep Sea 51-55
  // (Elite Mini-Boss #55 Whale) -> Dragon Lair 56-60 (Boss #60).
  // Curve adjusted for swapped order: stages 1-45 unchanged; 46-55 step
  // +15% HP per normal stage (+35% Overlord #50, +25% Whale mini-boss #55),
  // 56-60 step +16% HP (+38% Dragon Lord 13.77B); bounty +11% normals,
  // +28%/+18%/+30% chapter finales (Dragon Lord 140.8M).
  // Base ATK: smoothed 21-45, then +8% normal / +15% finale; final campaign
  // ATK also has a x1.07/x1.15 monotonic envelope (campaignAtkMult), capped by
  // the 4-hit floor. No dips: HP/ATK/bounty monotonic 1-60.
  // idx>=60 extrapolates from the last table entries (tableExtrapolate).
  // earlyRate/baseRate are the per-stage coinRate returned with bounty.
  "enemyProgression": {
    "hp": {
      "hpTable": [55,88,128,180,270,820,1400,2300,3900,9800,16275,23531,34736,50883,82261,112592,171167,265417,456806,942500,1235673,1620039,2123967,2784645,3650833,5606281,8609100,13220280,20301287,31175000,34958068,39200210,43957133,49291306,55272778,84090705,127933621,194635204,296113423,450500000,535337424,636151293,755950265,898309585,1067477778,1227599445,1411739361,1623500266,1867025306,2520484163,2898556787,3333340305,3833341351,4408342554,5510428192,6392096703,7414832175,8601205323,9977398175,13768809481]
    },
    "damage": {
      "dmgTable": [6,7,8,9,10,12,15,18,22,26,28,32,36,41,43,53,60,68,80,103,117,134,152,174,198,246,307,382,476,592,793,1064,1426,1911,2561,3215,4037,5069,6364,7990,9455,11189,13240,15667,18540,20023,21625,23355,25223,29007,31328,33834,36540,39464,45383,49014,52935,57170,61743,71005]
    },
    "interval": {
      "table": [
        2.3,
        2.25,
        2.2,
        2.15,
        2.05,
        2.15,
        2.1,
        2.05,
        2,
        1.95,
        2.08,
        2.05,
        2.02,
        1.98,
        1.95,
        1.94,
        1.91,
        1.88,
        1.85,
        1.8,
        1.84,
        1.82,
        1.8,
        1.78,
        1.75,
        1.73,
        1.71,
        1.69,
        1.66,
        1.62,
        1.65,
        1.63,
        1.61,
        1.59,
        1.56,
        1.54,
        1.52,
        1.5,
        1.48,
        1.45,
        1.46,
        1.45,
        1.43,
        1.42,
        1.4,
        1.4,
        1.4,
        1.39,
        1.39,
        1.38,
        1.39,
        1.38,
        1.38,
        1.37,
        1.36,
        1.39,
        1.38,
        1.38,
        1.37,
        1.37
      ]
    },
    "bounty": {
      "earlyRate": 0.5,
      "baseRate": 0.55,
      "bountyTable": [80,125,190,285,450,650,950,1400,2000,3000,4500,6500,9200,13000,18000,24000,31500,41000,52000,65000,82182,103905,131370,166096,210000,263244,329987,413653,518531,650000,844059,1096055,1423286,1848211,2400000,2955771,3640242,4483218,5521402,6800000,8479259,10573211,13184264,16440116,20500000,22755000,25258050,28036436,31120443,39834168,44215926,49079678,54478443,60471071,71355864,79205009,87917560,97588492,108323226,140820194]
    }
  },

  // Hard campaign stats derive from the NEXT stage (hardCampaignTarget);
  // only the dmg/interval easing below and the world* flat mults are live.
  // The old flat hpMult/bossHpMult/atkMult (+Late) were deleted 2026-12-11
  // (audit S23 Enemies #2) -- they no longer drove anything.
  "hard": {
    "dmgMult": 1.35,
    "intervalMult": 0.88,
    "dmgMultLate": 1.0,
    "intervalMultLate": 1.0,
    "worldHpMult": 1.85,
    "worldBossHpMult": 2.15,
    "worldAtkMult": 1.28,
    "worldDmgMult": 1.10,
    "worldIntervalMult": 0.90,
    "bountyFloorMult": 4.25,
    "worldCoinMult": 4.25,
    "nextEliteFactor": 1.15,
    "eliteHpUplift": 1.6,
    "eliteAtkUplift": 1.25,
    "finalHpFactor": 1.25,
    "finalAtkFactor": 1.15,
    "payoutPremium": 2.0,
    "noSlapCoins": true,
    "gemReward": 5,
    "emberBonus": 1.5,
    "groupMasteryGems": 15,
    "groupMasteryCoinPct": 0.06,
    "worldMasteryCoinPct": 0.05,
    "repeatBossGemChance": 0.2
  },
  
  "expectedBuild": {
    "levelCap": 25,
    "mainFrac": 0.92,
    "subFrac": 0.6,
    "bossFrac": 0.5
  },
  "slap": {
    "windup": 0.22,
    "strikeEnd": 0.3,
    "holdEnd": 0.38,
    "recoverEnd": 0.68
  },
  "feel": {
    "coinVisualsMax": 12,
    "shakePx": 7,
    "shakeCritPx": 13,
    "shakeHeavyPx": 17,
    "shakeUltPx": 26,
    "hitStop": 0.055,
    "hitStopCrit": 0.09,
    "hitStopHeavy": 0.105,
    "hitStopUlt": 0.15
  },
  "skills": [
    {
      "id": "basic",
      "name": "Basic Slap",
      "tier": 1,
      "cost": 0,
      "prereq": null,
      "fx": "The slap everything starts with. Already yours."
    },
    {
      "id": "staminaTraining",
      "name": "Stamina Training",
      "tier": 1,
      "cost": 250,
      "prereq": "basic",
      "fx": "+15% Max HP permanently."
    },
    {
      "id": "strongerHands",
      "name": "Stronger Hands",
      "tier": 1,
      "cost": 500,
      "prereq": "basic",
      "fx": "+20% damage on every slap."
    },
    {
      "id": "secondHand",
      "name": "Second Hand",
      "tier": 1,
      "cost": 0,
      "prereq": "basic",
      "reqBoss": 4,
      "fx": "Alternates L / R hands, doubling your cycle rate."
    },
    {
      "id": "twinMastery",
      "name": "Twin Mastery",
      "tier": 2,
      "cost": 2500,
      "prereq": "secondHand",
      "fx": "Slaps 12.5% faster. Frenzy charges +10% faster."
    },
    {
      "id": "deflect",
      "name": "Counter-Block",
      "tier": 2,
      "cost": 6500,
      "prereq": "basic",
      "fx": "12% chance to block a normal hit and counter for 1.5x. No Signature/boss-special blocks."
    },
    {
      "id": "quickReflexes",
      "name": "Quick Reflexes",
      "tier": 2,
      "cost": 12000,
      "prereq": "twinMastery",
      "reqBoss": 9,
      "fx": "+10% attack speed."
    },
    {
      "id": "criticalSlaps",
      "name": "Critical Slaps",
      "tier": 2,
      "cost": 22000,
      "prereq": "strongerHands",
      "fx": "+5% crit chance."
    },
    {
      "id": "thunderclap",
      "name": "Seismic Slam",
      "tier": 2,
      "cost": 35000,
      "prereq": "staminaTraining",
      "reqBoss": 9,
      "fx": "Every 8th slap: 3x damage + 0.4s daze (0.2s vs bosses)."
    },
    {
      "id": "heavySlap",
      "name": "Heavy Slap",
      "tier": 2,
      "cost": 55000,
      "prereq": "strongerHands",
      "reqBoss": 9,
      "fx": "12% chance a slap lands HEAVY for 2.5x damage."
    },
    {
      "id": "precisionInstinct",
      "name": "Precision Instinct",
      "tier": 2,
      "cost": 80000,
      "prereq": "strongerHands",
      "reqBoss": 9,
      "fx": "Tap weak spots for 2.5x damage. Max 3/fight (+1 per 5 Luck, max 6)."
    },
    {
      "id": "comboMastery",
      "name": "Combo Mastery",
      "tier": 3,
      "cost": 220000,
      "prereq": "twinMastery",
      "reqBoss": 9,
      "fx": "Combo cap +5 stacks and +0.5% damage per stack."
    },
    {
      "id": "dizzyPunisher",
      "name": "Opportunist",
      "tier": 3,
      "cost": 450000,
      "prereq": "quickReflexes",
      "fx": "Slaps deal +35% damage to Stunned enemies."
    },
    {
      "id": "clutchSurge",
      "name": "Adrenaline Rush",
      "tier": 3,
      "cost": 850000,
      "prereq": "thunderclap",
      "fx": "Below 30% HP: gain +20% attack speed and +25% damage."
    },
    {
      "id": "coinMagnet",
      "name": "Coin Magnet",
      "tier": 3,
      "cost": 1600000,
      "prereq": "criticalSlaps",
      "reqBoss": 19,
      "fx": "+20% coins from all sources."
    },
    {
      "id": "bossHunter",
      "name": "Boss Hunter",
      "tier": 3,
      "cost": 3000000,
      "prereq": "heavySlap",
      "reqBoss": 19,
      "fx": "+25% damage vs group elites and bosses."
    },
    {
      "id": "echoStrike",
      "name": "Acoustic Echo",
      "tier": 4,
      "cost": 8000000,
      "prereq": "comboMastery",
      "reqBoss": 29,
      "fx": "Crits have 20% chance to echo for +100% damage."
    },
    {
      "id": "dualHand",
      "name": "Dual-Hand Technique",
      "tier": 4,
      "cost": 12000000,
      "prereq": "dizzyPunisher",
      "reqBoss": 19,
      "fx": "+15% attack speed — both hands blur."
    },
    {
      "id": "unstoppable",
      "name": "Unstoppable Hands",
      "tier": 4,
      "cost": 18000000,
      "prereq": "clutchSurge",
      "reqBoss": 29,
      "fx": "+30% Max HP. Regen 0.12% Max HP/s in fights."
    },
    {
      "id": "kineticShield",
      "name": "Kinetic Barrier",
      "tier": 4,
      "cost": 28000000,
      "prereq": "clutchSurge",
      "reqBoss": 29,
      "fx": "Every 10 slaps (12s CD): shield for 6% Max HP (max 8%)."
    },
    {
      "id": "ironStance1",
      "name": "Counter-Block II",
      "tier": 4,
      "cost": 32000000,
      "prereq": "deflect",
      "reqBoss": 29,
      "fx": "Counter-Block chance rises to 18%."
    },
    {
      "id": "goldenTouch",
      "name": "Treasure Hunter",
      "tier": 4,
      "cost": 40000000,
      "prereq": "coinMagnet",
      "reqBoss": 29,
      "fx": "Elites/Bosses: +25% coins, +1 gem on defeat (daily cap)."
    },
    {
      "id": "frenzy",
      "name": "Frenzy",
      "tier": 4,
      "cost": 55000000,
      "prereq": "bossHunter",
      "reqBoss": 29,
      "fx": "~35s of slapping charges FRENZY: 10s of +50% damage, +30% speed."
    },
    {
      "id": "titanSlayer",
      "name": "Colossus Bane",
      "tier": 4,
      "cost": 95000000,
      "prereq": "bossHunter",
      "reqBoss": 34,
      "fx": "+35% damage vs enemies #35+ and World foes."
    },
    {
      "id": "rapidBarrage",
      "name": "Rapid Barrage",
      "tier": 5,
      "cost": 180000000,
      "prereq": "dualHand",
      "reqBoss": 39,
      "fx": "Every 6th slap: 3 extra hits at 40% damage."
    },
    {
      "id": "ironStance2",
      "name": "Counter-Block III",
      "tier": 5,
      "cost": 220000000,
      "prereq": "ironStance1",
      "reqBoss": 39,
      "fx": "Counter-Block counters deal 2.0x total."
    },
    {
      "id": "aegisBulwark",
      "name": "Bulwark Guard",
      "tier": 5,
      "cost": 280000000,
      "prereq": "kineticShield",
      "reqBoss": 39,
      "fx": "Reflect 50% of damage blocked by Defense/Barrier."
    },
    {
      "id": "ultimateSlap",
      "name": "Godhand Strike",
      "tier": 5,
      "cost": 450000000,
      "prereq": "titanSlayer",
      "reqBoss": 44,
      "fx": "Slaps charge an 8x Ultimate strike."
    },
    {
      "id": "ironStance3",
      "name": "Counter-Block IV",
      "tier": 5,
      "cost": 1200000000,
      "prereq": "ironStance2",
      "reqBoss": 59,
      "fx": "Counter-Block chance rises to 25%."
    }
  ],
  "skillFx": {
    "strongerDmg": 1.2,
    "quickSpeed": 0.9,
    "dualSpeed": 0.85,
    "critSlaps": 0.05,
    "heavyChance": 0.12,
    "heavyMult": 2.5,
    "staminaHpPct": 1.15,
    "unstoppableHpPct": 1.30,
    "regen": 0.0012,
    "comboMasteryStacks": 5,
    "comboMasteryPer": 0.005,
    "bossMult": 1.25,
    "magnetCoins": 1.2,
    "goldenCoins": 1.25,
    "barrageEvery": 6,
    "barrageHits": 3,
    "barrageMult": 0.4,
    "ultEvery": 20,
    "ultMult": 8.0,
    "counterBlockChance": 0.12, "counterBlockChanceIS1": 0.18, "counterBlockChanceIS3": 0.25, "counterBlockMult": 1.5, "counterBlockIS2Bonus": 0.5,
    "dizzyMult": 1.35,
    "clutchHpFrac": 0.3,
    "clutchSpeed": 0.833,
    "clutchDmg": 1.25,
    "shieldPerHits": 10, "thunderclapEvery": 8, "thunderclapDazeSec": 0.4, "thunderclapMult": 3.0, "aegisReflect": 0.5,
    "shieldAmt": 0.06,
    "shieldMax": 0.08,
    "shieldCd": 12,
    "echoChance": 0.2,
    "echoMult": 1.0,
    "titanMult": 1.35
  },
  "levelAbilities": [
    {
      "level": 2,
      "id": "ironPalm",
      "name": "Iron Palm",
      "fx": "1.15x permanent slap damage."
    },
    {
      "level": 4,
      "id": "quickening",
      "name": "Quickening",
      "fx": "+8% slap speed (interval x0.92)."
    },
    {
      "level": 6,
      "id": "thickSkin",
      "name": "Thick Skin",
      "fx": "-10% damage taken, +15% Max HP (reduction cap 45%)."
    },
    {
      "level": 8,
      "id": "greed",
      "name": "Greed",
      "fx": "1.15x coins from all sources."
    },
    {
      "level": 10,
      "id": "vampireSlap",
      "name": "Vampire Slap",
      "fx": "Every 8th slap (2.5s CD) heals 0.6% Max HP (minimum 10 HP)."
    },
    {
      "level": 12,
      "id": "critSurge",
      "name": "Crit Surge",
      "fx": "+6% crit chance & +15% crit damage."
    },
    {
      "level": 14,
      "id": "ironWill",
      "name": "Iron Will",
      "fx": "+15% Max HP and +20% healing from all sources."
    },
    {
      "level": 16,
      "id": "bossBane",
      "name": "Boss Bane",
      "fx": "1.20x damage vs Elites, Mini-Bosses, Bosses."
    },
    {
      "level": 18,
      "id": "goldenAura",
      "name": "Golden Aura",
      "fx": "1.20x coins from all sources (multiplicative with Greed)."
    },
    {
      "level": 20,
      "id": "riposteMastery",
      "name": "Riposte Mastery",
      "fx": "Guard block: counter 2.2x + 10 Frenzy. Counter-Block: +10 Frenzy."
    },
    {
      "level": 22,
      "id": "battleFocus",
      "name": "Battle Focus",
      "fx": "10+ combo: +10% speed, stuns +0.25s."
    },
    {
      "level": 24,
      "id": "toughGrit",
      "name": "Tough Grit",
      "fx": "Below 40% HP: -20% damage taken, 5% lifesteal (max 0.8% Max HP / 2s)."
    },
    {
      "level": 26,
      "id": "ironResolve",
      "name": "Iron Resolve",
      "fx": "Every 20th slap (15s CD): cleanse debuffs + 6% Max HP shield."
    },
    {
      "level": 28,
      "id": "overcharge",
      "name": "Overcharge",
      "fx": "Crit Damage x(1 + 0.008 x Defense Lv), max 1.32x."
    },
    {
      "level": 30,
      "id": "titanStature",
      "name": "Titan Stature",
      "fx": "1.25x Max HP. +1 combo stack on Elite/Boss hits."
    },
    {
      "level": 32,
      "id": "swiftRecovery",
      "name": "Swift Recovery",
      "fx": "Guard block: +25% slap speed for 2.5s."
    },
    {
      "level": 34,
      "id": "midasRhythm",
      "name": "Midas Rhythm",
      "fx": "Slap within 0.6s of enemy swing: 1.60x coins, 1.20x damage."
    },
    {
      "level": 36,
      "id": "executioner",
      "name": "Executioner",
      "fx": "1.35x damage vs enemies below 30% HP."
    },
    {
      "level": 38,
      "id": "dragonbloodVigour",
      "name": "Dragonblood Vigour",
      "fx": "1.25x Max HP. -25% Signature/burn damage."
    },
    {
      "level": 40,
      "id": "thunderFocus",
      "name": "Thunder Focus",
      "fx": "Cadence strikes deal +25% damage."
    },
    {
      "level": 42,
      "id": "momentumSurge",
      "name": "Momentum Surge",
      "fx": "Every 10 combo: +5% Crit Damage."
    },
    {
      "level": 44,
      "id": "asuraSlayer",
      "name": "Asura Slayer",
      "fx": "1.25x World damage. +10% Accuracy (and cap)."
    },
    {
      "level": 46,
      "id": "frenzyEcho",
      "name": "Frenzy Echo",
      "fx": "In Frenzy, every 5th slap echoes at 100%."
    },
    {
      "level": 48,
      "id": "sovereignsGuard",
      "name": "Sovereign's Guard",
      "fx": "Boss heals -20% more. Boss Specials/Signatures: -15% damage."
    },
    {
      "level": 50,
      "id": "transcendentHand",
      "name": "Transcendent Hand",
      "fx": "+10% slap speed and +15% crit damage."
    }
  ],
  "abilityFx": {
    "masteryPer": 0.04,
    "ironPalm": 1.15,
    "quickening": 0.92,
    "thickSkin": 0.9,
    "thickSkinHpPct": 0.15,
    "greed": 1.15,
    "vampEvery": 8,
    "vampHealPct": 0.006,
    "vampCd": 2.5,
    "critSurgeChance": 0.06,
    "critSurgeMult": 0.15,
    "secondWindFrac": 0.3,
    "bossBane": 1.2,
    "goldenAura": 1.2,
    "counterCadence": 1.8,
    "battleFocusStacks": 10,
    "battleFocusSpeed": 0.9,
    "battleFocusStunDur": 0.25,
    "toughGritHp": 0.4,
    "toughGritReduction": 0.8,
    "toughGritLifesteal": 0.05,
    "toughGritLeechCap": 0.008,
    "toughGritCd": 2.0,
    "brownBeltReduction": 0.85,
    "purpleBeltDmgMult": 1.25,
    "purpleBeltHealCut": 0.30,
    "ironResolveEvery": 20,
    "ironResolveShieldPct": 0.06,
    "ironResolveCd": 15,
    "overchargeDefScale": 0.008,
    "overchargeCap": 0.32,
    "titanStatureHpPct": 0.25,
    "swiftRecoverySpeed": 0.8,
    "swiftRecoveryDur": 2.5,
    "midasRhythmWindow": 0.6,
    "midasRhythmCoins": 1.6,
    "midasRhythmDmg": 1.2,
    "executionerHpFrac": 0.3,
    "executionerDmgMult": 1.35,
    "dragonbloodHpPct": 0.25,
    "dragonbloodSigReduction": 0.75,
    "godhandEvery": 25,
    "godhandMult": 3.0,
    "godhandStun": 1.0,
    "momentumSurgePer10": 0.05,
    
    "asuraSlayerAcc": 0.1,
    "frenzyEchoEvery": 5,
    "frenzyEchoPct": 1.0,
    "sovereignsGuardHealCut": 0.20,
    "sovereignsGuardSpecialReduction": 0.15,
    
    
    "transcendentSpeed": 0.9,
    "ironWillHpPct": 0.15,
    "ironWillHealPct": 0.20,
    "riposteCounterMult": 2.2,
    "riposteFrenzyGain": 10,
    "thunderFocusCadencePct": 0.25,
    "transcendentCritDmg": 0.15,
    "grandmasterDmg": 1.30,
    "grandmasterHp": 1.25
  },
  "boss": {
    "enrageBelow": 0.4,
    "enrageIntervalMult": 0.8,
    "enrageDmgMult": 1.1,
    "introSeconds": 1.8
  },
  "bossSpecials": {
    "9": {
      "name": "BANANA SLING",
      "kind": "acc",
      "dur": 5,
      "amt": 0.4,
      "dmgMult": 1.5,
      "blurb": "1.5× damage. Your Accuracy -40% for 5s.",
      "desc": "Launches slippery bananas that blur your vision"
    },
    "19": {
      "name": "IRON BULWARK",
      "kind": "shield",
      "hits": 6,
      "shieldAmt": 0.65,
      "reflect": 0.1,
      "dmgMult": 1.2,
      "blurb": "1.2× damage. Next 6 slaps -65%, 10% reflected.",
      "desc": "Raises an impenetrable iron shield"
    },
    "29": {
      "name": "KATANA OMNISLASH",
      "kind": "heavy",
      "mult": 1.5,
      "stun": 1.5,
      "blurb": "Unblockable: 1.5× damage, 1.5s stagger.",
      "desc": "Swift dual-blade strike leaving you staggered"
    },
    "39": {
      "name": "PHARAOH'S SAND CURSE",
      "kind": "slow",
      "dur": 5,
      "amt": 0.35,
      "dmgMult": 1.0,
      "blurb": "1.0× damage. Your slap speed -35% for 5s.",
      "desc": "Ancient cursed sands drag down your arms"
    },
    "49": {
      "name": "FURNACE OVERHEAT",
      "kind": "overheat",
      "dur": 6,
      "dmgMult": 1.15,
      "pctPerSec": 0.008,
      "ventBonus": 0.35,
      "blurb": "1.15× hit, halves Defense & burns 0.8% HP/s for 6s. Cast ANY Special to vent (+35% DMG & purge).",
      "desc": "The chest reactor blasts molten slag — overheating your hands"
    },
    "59": {
      "name": "DRAGON HELLFIRE",
      "kind": "burn",
      "exposed": true,
      "dur": 6,
      "pctPerSec": 0.018,
      "blurb": "Unblockable burn: 1.8% Max HP/s for 6s. Next hit +35%.",
      "desc": "Fiery dragon breath scorching everything"
    },
    "202": {
      "name": "SEISMIC STOMP",
      "kind": "heavy",
      "mult": 2.0,
      "stun": 1.0,
      "blurb": "2× damage. Your slaps stunned 1s.",
      "desc": "Kumbhakaran stomps — and the whole realm shakes"
    },
    "205": {
      "name": "CHANDRAHASA STRIKE",
      "kind": "heavy",
      "mult": 1.4,
      "stun": 1.25,
      "healCut": 0.35,
      "leechDown": 6,
      "blurb": "Unblockable: 1.40× damage, 1.25s stagger, -35% healing 6s.",
      "desc": "Ten heads howl as the crescent strike falls"
    },
    "212": {
      "name": "MARIONETTE GRIP",
      "kind": "shield",
      "hits": 5,
      "shieldAmt": 0.5,
      "slowAmt": 0.2,
      "dmgMult": 1.1,
      "blurb": "1.1× damage. Barrier: 5 slaps at 50%. You -20% speed 3s.",
      "desc": "The puppet lunges as a web of strings seals the Puppeteer"
    },
    "215": {
      "name": "COUNTER SLAP",
      "kind": "heavy",
      "mult": 1.65,
      "stun": 1.45,
      "stripShield": true,
      "blurb": "Unblockable: 1.65× damage, 1.45s stagger, strips shield.",
      "desc": "The shadow slaps back with your own technique"
    }
  },
  "healBosses": {
    "9": {
      "name": "BANANA FEAST",
      "pct": 0.15,
      "at": [
        0.5
      ],
      "blurb": "Heals 15% HP once, at 50% HP."
    },
    "19": {
      "name": "DARK RENEWAL",
      "pct": 0.15,
      "at": [
        0.5
      ],
      "blurb": "Heals 15% HP once, at 50% HP."
    },
    "29": {
      "name": "RONIN'S RESOLVE",
      "pct": 0.15,
      "at": [
        0.5
      ],
      "blurb": "Heals 15% HP once, at 50% HP."
    },
    "39": {
      "name": "ETERNAL RENEWAL",
      "pct": 0.15,
      "at": [
        0.5
      ],
      "blurb": "Heals 15% HP once, at 50% HP."
    },
    "49": {
      "name": "FACTORY REPAIR",
      "pct": 0.15,
      "at": [
        0.5
      ],
      "blurb": "Heals 15% HP once, at 50% HP."
    },
    "59": {
      "name": "DRAGON RENEWAL",
      "pct": 0.22,
      "at": [
        0.5
      ],
      "blurb": "Heals 22% HP once, at 50% HP."
    },
    "202": {
      "name": "AMRITA OF THE NAVEL",
      "pct": 0.15,
      "at": [
        0.5
      ],
      "blurb": "Heals 15% HP once, at 50% HP."
    },
    "205": {
      "name": "AMRITA OF THE NAVEL",
      "pct": 0.16,
      "at": [
        0.65,
        0.3
      ],
      "blurb": "Heals 16% HP twice, at 65% and 30% HP."
    },
    "212": {
      "name": "MARIONETTE MENDING",
      "pct": 0.15,
      "at": [
        0.5
      ],
      "blurb": "Heals 15% HP once, at 50% HP."
    },
    "215": {
      "name": "SHADOW RENEWAL",
      "pct": 0.18,
      "at": [
        0.65,
        0.3
      ],
      "blurb": "Heals 18% HP twice, at 65% and 30% HP."
    }
  },
  "firstClearChests": {
    "4": {
      "coins": 300,
      "gems": 2
    },
    "9": {
      "coins": 3000,
      "gems": 5
    },
    "14": {
      "coins": 18000,
      "gems": 2
    },
    "19": {
      "coins": 85000,
      "gems": 5
    },
    "24": {
      "coins": 350000,
      "gems": 2
    },
    "29": {
      "coins": 1800000,
      "gems": 5
    },
    "34": {
      "coins": 9000000,
      "gems": 3
    },
    "39": {
      "coins": 48000000,
      "gems": 5
    },
    "44": {
      "coins": 175000000,
      "gems": 3
    },
    "49": {
      "coins": 420000000,
      "gems": 5
    },
    "54": {
      "coins": 850000000,
      "gems": 3
    },
    "59": {
      "coins": 2500000000,
      "gems": 15
    }
  },
  "worldArts": [
    {
      "id": "echoPalm",
      "icon": "[[ico:repeat]]",
      "name": "Echo Palm",
      "cost": 20,
      "desc": "Every 8th slap echoes at 60% damage."
    },
    {
      "id": "frenzyHeart",
      "icon": "[[ico:heart]]",
      "name": "Frenzy Heart",
      "cost": 15,
      "desc": "Your frenzy meter fills 30% faster."
    },
    {
      "id": "phoenixHeart",
      "icon": "[[ico:dove]]",
      "name": "Phoenix Heart",
      "cost": 35,
      "desc": "Once per fight: survive a fatal blow at 25% HP."
    },
    {
      "id": "battleTrance",
      "icon": "[[ico:bolt]]",
      "name": "Battle Trance",
      "cost": 25,
      "desc": "+12% slap speed, +25% crit damage."
    },
    {
      "id": "giantsGrip",
      "icon": "[[ico:fist]]",
      "name": "Giant's Grip",
      "cost": 15,
      "desc": "+1 max precision crits per fight (weak-spot cap)."
    },
    {
      "id": "eagleEye",
      "icon": "[[ico:eye]]",
      "name": "Eagle Eye",
      "cost": 12,
      "desc": "Weak-spot window +0.5s"
    },
    {
      "id": "greedMantra",
      "icon": "[[ico:coin]]",
      "name": "Greed Mantra",
      "cost": 18,
      "desc": "+25% coins from world fights."
    },
    {
      "id": "bossHunter",
      "icon": "[[ico:bow]]",
      "name": "Sovereign's Bane",
      "cost": 25,
      "desc": "+15% damage against all bosses."
    }
  ],
  "relics": [
    {
      "id": "warBell",
      "icon": "[[ico:bell]]",
      "name": "Bronze War Bell",
      "srcW": 0,
      "srcS": 0,
      "vals": [
        0.1,
        0.2,
        0.3
      ],
      "fmt": "pct",
      "desc": "+{v} coins in world fights"
    },
    {
      "id": "rakshasaFang",
      "icon": "[[ico:dagger]]",
      "name": "Rakshasa Fang",
      "srcW": 0,
      "srcS": 1,
      "vals": [
        0.08,
        0.16,
        0.24
      ],
      "fmt": "pct",
      "desc": "+{v} crit damage"
    },
    {
      "id": "stampedeHorn",
      "icon": "[[ico:horn]]",
      "name": "Horn of the Stampede",
      "srcW": 0,
      "srcS": 3,
      "vals": [
        0.1,
        0.2,
        0.3
      ],
      "fmt": "pct",
      "desc": "+{v} damage in world fights"
    },
    {
      "id": "graveChill",
      "icon": "[[ico:bell]]",
      "name": "Slumber Bell",
      "srcW": 0,
      "srcS": 2,
      "vals": [
        0.04,
        0.08,
        0.12
      ],
      "fmt": "pct",
      "desc": "Enemies attack {v} slower"
    },
    {
      "id": "skullWhispers",
      "icon": "[[ico:skull]]",
      "name": "Skull of Whispers",
      "srcW": 0,
      "srcS": 4,
      "vals": [
        0.1,
        0.2,
        0.3
      ],
      "fmt": "pct",
      "desc": "Weak spots appear {v} sooner"
    },
    {
      "id": "tenKingsCrown",
      "icon": "[[ico:crown]]",
      "name": "Crown of Ten Kings",
      "srcW": 0,
      "srcS": 5,
      "vals": [
        0.15,
        0.25,
        0.4
      ],
      "fmt": "pct",
      "desc": "+{v} damage vs world final bosses"
    },
    {
      "id": "firstFoeSplinter",
      "icon": "[[ico:wood]]",
      "name": "Splinter of the First Foe",
      "srcW": 1,
      "srcS": 0,
      "vals": [
        0.08,
        0.16,
        0.24
      ],
      "fmt": "pct",
      "desc": "+{v} damage vs non-bosses"
    },
    {
      "id": "silentGlove",
      "icon": "[[ico:glove]]",
      "name": "Silent Glove",
      "srcW": 1,
      "srcS": 1,
      "vals": [
        0.04,
        0.07,
        0.1
      ],
      "fmt": "pct",
      "desc": "+{v} slap speed"
    },
    {
      "id": "eclipseSigil",
      "icon": "[[ico:mask]]",
      "name": "Puppet Strings",
      "srcW": 1,
      "srcS": 2,
      "vals": [
        0.15,
        0.3,
        0.45
      ],
      "fmt": "pct",
      "desc": "Boss specials charge {v} slower"
    },
    {
      "id": "venomfangCoil",
      "icon": "[[ico:snake]]",
      "name": "Venomfang Coil",
      "srcW": 1,
      "srcS": 3,
      "vals": [
        0.1,
        0.2,
        0.3
      ],
      "fmt": "pct",
      "desc": "+{v} damage vs stunned enemies"
    },
    {
      "id": "beadsVoid",
      "icon": "[[ico:beads]]",
      "name": "Beads of the Void",
      "srcW": 1,
      "srcS": 4,
      "vals": [
        0.2,
        0.4,
        0.6
      ],
      "fmt": "pct",
      "desc": "+{v} Soul Embers earned"
    },
    {
      "id": "mirrorPalm",
      "icon": "[[ico:mirror]]",
      "name": "Mirror Palm",
      "srcW": 1,
      "srcS": 5,
      "vals": [
        10,
        9,
        8
      ],
      "fmt": "count",
      "desc": "Skin power charges every {v} slaps"
    }
  ],
  "ads": {
    "enabled": true,
    "admob": {
      "rewardedId": "ca-app-pub-4838625298188198/2176399244",
      "interstitialId": "ca-app-pub-4838625298188198/4210303088",
      "bannerId": "ca-app-pub-4838625298188198/9493052378"
    },
    "interstitialMinGapSec": 300,
    "interstitialEveryWins": 3,
    "interstitialEveryLosses": 5,
    "interstitialRewardedGraceSec": 120,
    "globalAdCooldownSec": 120,
    "interstitialMinPlayTimeSec": 0
  },
  "weakSpot": {
    "mult": 2.5,
    "dur": 1.25,
    "durHard": 1.0,
    "firstAt": 2.2,
    "everyMin": 5,
    "everyMax": 8,
    "frenzyGain": 5,
    "capBase": 3,
    "capPerLuck": 5,
    "capMax": 6,
    "luckScale": 0.06
  },
  "gems": {
    "elite": 1,
    "pairBoss": 3,
    "finalDragon": 25,
    "finalDragonDailyMax": 3,
    "stageGemDailyMax": 20
  },
  "groupReward": {
    "bountyMult": 1.0
  },
  "collection": {
    "gems": 1000
  },
  "offline": {
    "rate": 0.00018,
    "capSeconds": 28800,
    "minAway": 60,
    "price": 450
  },
  "skins": [
    {
      "id": "classic",
      "name": "Classic",
      "rarity": "DEFAULT",
      "desc": "Your own hand, knuckles out. The original slap.",
      "price": null,
      "sprite": null
    },
    {
      "id": "iron",
      "name": "Iron Knuckle",
      "rarity": "UNCOMMON",
      "desc": "Crimson-gold armor with a glowing core.",
      "bonus": {
        "stat": "dmg",
        "amt": 0.08,
        "label": "+8% SLAP DAMAGE"
      },
      "bonus2": {
        "stat": "coins",
        "amt": 0.05,
        "label": "+5% COINS"
      },
      "power": {
        "name": "IRON CLAP",
        "desc": "Every {n} slaps, tap icon: 1.35x damage + 0.8s stun. 4.5s rest."
      },
      "price": {
        "cur": "gems",
        "amt": 600
      },
      "sprite": "/fx/skin-iron.webp"
    },
    {
      "id": "spidey",
      "name": "Web Slinger",
      "rarity": "RARE",
      "desc": "Crimson webbed glove, lightning reflexes.",
      "bonus": {
        "stat": "speed",
        "amt": 0.1,
        "label": "+10% SLAP SPEED"
      },
      "power": {
        "name": "WEB SNARE",
        "desc": "Every {n} slaps, tap icon: 1.5x damage, enemy swings -25% for 2.5s. 5s rest."
      },
      "price": {
        "cur": "gems",
        "amt": 1500
      },
      "sprite": "/fx/skin-spidey.webp"
    },
    {
      "id": "logan",
      "name": "Claw Brawler",
      "rarity": "EPIC",
      "desc": "Three alloy claws. The slap is the slash.",
      "bonus": {
        "stat": "critDmg",
        "amt": 0.15,
        "label": "+15% CRIT DAMAGE"
      },
      "power": {
        "name": "BERSERKER SLASH",
        "desc": "Every {n} slaps, tap icon: 2.2x crit, heal 2% Max HP. 6s rest."
      },
      "price": {
        "cur": "gems",
        "amt": 4000
      },
      "sprite": "/fx/skin-logan.webp"
    },
    {
      "id": "thor",
      "name": "Storm God",
      "rarity": "LEGENDARY",
      "desc": "Every slap smells of thunder.",
      "bonus": {
        "stat": "dmg",
        "amt": 0.15,
        "label": "+15% DAMAGE"
      },
      "bonus2": {
        "stat": "coins",
        "amt": 0.15,
        "label": "+15% COINS"
      },
      "power": {
        "name": "THUNDER CALL",
        "desc": "Every {n} slaps, tap icon: 3x damage + 0.6s daze. 6s rest."
      },
      "price": {
        "cur": "gems",
        "amt": 8000
      },
      "sprite": "/fx/skin-thor.webp"
    },
    {
      "id": "hulk",
      "name": "Gamma Titan",
      "rarity": "LEGENDARY",
      "desc": "The biggest hand. It claps, not knocks.",
      "bonus": {
        "stat": "dmg",
        "amt": 0.25,
        "label": "+25% DAMAGE"
      },
      "bonus2": {
        "stat": "hp",
        "amt": 0.15,
        "label": "+15% MAX HP"
      },
      "power": {
        "name": "GAMMA SMASH",
        "desc": "Every {n} slaps, tap icon: 4x damage, +20% damage 3s. 8s rest."
      },
      "price": {
        "cur": "gems",
        "amt": 13000
      },
      "sprite": "/fx/skin-hulk.webp"
    },
    {
      "id": "gauntlet",
      "name": "Cosmic Gauntlet",
      "rarity": "MYTHIC",
      "desc": "Six astral gems in one mythic gauntlet.",
      "bonus": {
        "stat": "dmg",
        "amt": 0.35,
        "label": "+35% DAMAGE"
      },
      "bonus2": {
        "stat": "coins",
        "amt": 0.2,
        "label": "+20% COINS"
      },
      "power": {
        "name": "TIME STOP",
        "desc": "Every {n} slaps, tap icon: stop time 5s (+30% dmg, +50% speed). 16s recharge."
      },
      "price": {
        "cur": "gems",
        "amt": 32000
      },
      "sprite": "/fx/skin-gauntlet.webp"
    },
    {
      "id": "event_test",
      "name": "Test Glove",
      "rarity": "EVENT",
      "desc": "Framework test event skin. Cosmetic only.",
      "price": null,
      "sprite": null,
      "eventOnly": true
    }
  ],
  "specials": [
    {
      "id": "doubleSlap",
      "name": "Double Slap",
      "boss": 9,
      "mult": 4,
      "multMax": 10,
      "cd": 25,
      "cdMax": 15,
      "kind": "instant",
      "upgCosts": [15000, 85000, 450000, 2400000],
      "desc": "Both hands slam together for one crushing hit."
    },
    {
      "id": "barrier",
      "name": "Guard",
      "boss": 19,
      "cd": 24,
      "cdMax": 18,
      "kind": "barrier",
      "maxLevel": 3,
      "upgCosts": [100000000, 1000000000],
      "desc": "Block 100% of the next normal attack. Signatures pierce it."
    },
    {
      "id": "uppercut",
      "name": "Uppercut Punch",
      "boss": 39,
      "mult": 18,
      "multMax": 32,
      "cd": 32,
      "cdMax": 20,
      "kind": "instant",
      "stun": 2.5,
      "upgCosts": [35000000, 110000000, 320000000, 900000000],
      "desc": "Huge damage. Knocks the enemy dizzy."
    },
    {
      "id": "restoreHealth",
      "name": "Restore Health",
      "boss": 59,
      "cd": 45,
      "cdMax": 45,
      "kind": "heal",
      "maxLevel": 4,
      "healPcts": [10, 15, 25, 40],
      "healUses": [1, 1, 2, 2],
      "upgCosts": [400000000, 1500000000, 5000000000],
      "gemCosts": [150, 400, 900],
      "desc": "Restore 10% Max HP. 45s cooldown, 1 use per fight. Sealed in Daily Challenge."
    },
    {
      "id": "whistle",
      "name": "Slap Barrage",
      "cd": 40,
      "cdMax": 30,
      "kind": "barrage",
      "dur": 5,
      "tapMult": 0.45,
      "tapMultMax": 0.9,
      "unlockHint": "Finish Asura Realm to unlock this special.",
      "bossName": "ASURA REALM",
      "upgCosts": [250000000, 800000000, 2400000000, 7200000000],
      "desc": "Time stops for 5s. Tap as fast as you can — every tap slaps for 45% damage."
    }
  ],
  "coinPacks": [
    {
      "name": "Pocket of Coins",
      "coins": 50000,
      "frontierMult": 2,
      "gems": 300,
      "bonus": "",
      "tag": "SMALL BOOST",
      "desc": "Coins scaled to your Frontier enemy."
    },
    {
      "name": "Chest of Gold",
      "coins": 1500000,
      "frontierMult": 11,
      "gems": 1400,
      "bonus": "",
      "tag": "POPULAR",
      "desc": "Bigger coin chest for mid-game walls."
    },
    {
      "name": "Dragon's Hoard",
      "coins": 35000000,
      "frontierMult": 45,
      "gems": 5000,
      "bonus": "",
      "tag": "BEST VALUE",
      "desc": "Huge coins, scaled to your Frontier."
    }
  ],
  "gemPacks": [
    {
      "id": "gem_pouch",
      "name": "Pouch of Gems",
      "gems": 80,
      "bonusGems": 0,
      "price": "₹49",
      "tag": "STARTER",
      "desc": "A gleaming starter pouch of rare cut diamonds."
    },
    {
      "id": "gem_sack",
      "name": "Sack of Gems",
      "gems": 240,
      "bonusGems": 35,
      "price": "₹149",
      "tag": "POPULAR",
      "desc": "Gem pouch + 35 bonus gems."
    },
    {
      "id": "gem_chest",
      "name": "Chest of Gems",
      "gems": 700,
      "bonusGems": 150,
      "price": "₹399",
      "tag": "+21% BONUS",
      "desc": "Chest full of blue gems."
    },
    {
      "id": "gem_vault",
      "name": "Vault of Gems",
      "gems": 1600,
      "bonusGems": 500,
      "price": "₹799",
      "tag": "BEST VALUE",
      "desc": "Big gem crate for top skins and perks."
    },
    {
      "id": "gem_treasury",
      "name": "Titan's Treasury",
      "gems": 3800,
      "bonusGems": 1800,
      "price": "₹1,699",
      "tag": "+47% BONUS",
      "desc": "Mountain vault of gems."
    },
    {
      "id": "gem_mountain",
      "name": "Cosmic Hoard",
      "gems": 9000,
      "bonusGems": 6000,
      "price": "₹3,499",
      "tag": "+67% BONUS · ULTIMATE",
      "desc": "The biggest gem pile in the shop."
    }
  ],
  "bundles": [
    {
      "id": "starter",
      "name": "Starter Bundle",
      "badge": "STARTER DEAL",
      "price": "₹149",
      "valPrice": "₹499",
      "skin": "spidey",
      "coins": 25000,
      "frontierMult": 4,
      "gems": 200,
      "tagline": "The Webbed Crusader Set",
      "desc": "Web Slinger glove + coins + gems."
    },
    {
      "id": "weapon_x",
      "name": "Feral Claw Bundle",
      "badge": "FEROCIOUS DEAL",
      "price": "₹249",
      "valPrice": "₹799",
      "skin": "logan",
      "coins": 80000,
      "frontierMult": 10,
      "gems": 400,
      "tagline": "Alloy Claw Rage Set",
      "desc": "Unleash the Claw Brawler with heavy gold and gems."
    },
    {
      "id": "inferno",
      "name": "Thunder Bundle",
      "badge": "HOT DEAL",
      "price": "₹399",
      "valPrice": "₹1,199",
      "skin": "thor",
      "coins": 250000,
      "frontierMult": 22,
      "gems": 800,
      "tagline": "Storm Sovereign Set",
      "desc": "Storm God skin + big coins + gems."
    },
    {
      "id": "dragon",
      "name": "Hero Bundle",
      "badge": "MOST POPULAR",
      "price": "₹799",
      "valPrice": "₹2,499",
      "skin": "hulk",
      "coins": 1000000,
      "frontierMult": 45,
      "gems": 1600,
      "tagline": "Gamma Breaker Set",
      "desc": "Gamma Titan skin + huge coins + gems."
    },
    {
      "id": "cosmic",
      "name": "Cosmic Gauntlet Bundle",
      "badge": "SUPREME · 4X VALUE",
      "price": "₹2,499",
      "valPrice": "₹9,999",
      "skin": "gauntlet",
      "coins": 10000000,
      "frontierMult": 90,
      "gems": 3000,
      "tagline": "Astral Sovereign Set",
      "desc": "Cosmic Gauntlet skin + max coins + gems."
    }
  ],
  
  "frenzy": {
    "cadence": 35,
    "duration": 10,
    "dmgMult": 1.5,
    "speedMult": 1.3
  },
  "timeStop": {
    "duration": 5,
    "dmgMult": 1.3,
    "speedMult": 1.5
  },
  "daily": {
    "chestDayMult": 0.6,
    "chestDayRamp": 0.15,
    "chestDay7Mult": 2.5,
    "chestDayCapMults": [1.5, 2, 2.5, 3, 3.5, 4],
    "chestDay7BountyCapMult": 10,
    "chestDay7Gems": 25,
    "chestMinCoins": 150,
    "adQuestBoardChance": 0.4,
    "adQuestRerollChance": 0.25,
    "adQuestMaxAds": 5,
    "needGemsReward": 5,
    "questPool": [
      "defeats",
      "battleCoins",
      "crits",
      "slaps",
      "hardClear",
      "frenzies",
      "buys",
      "bossKills",
      "specials",
      "weakHits",
      "stuns",
      "parries",
      "heavies",
      "starClears",
      "luckyHits",
      "worldKills"
    ]
  },
  "products": [
    {
      "id": "bundle_starter",
      "kind": "bundle",
      "ref": "starter"
    },
    {
      "id": "bundle_weapon_x",
      "kind": "bundle",
      "ref": "weapon_x"
    },
    {
      "id": "bundle_inferno",
      "kind": "bundle",
      "ref": "inferno"
    },
    {
      "id": "bundle_dragon",
      "kind": "bundle",
      "ref": "dragon"
    },
    {
      "id": "bundle_cosmic",
      "kind": "bundle",
      "ref": "cosmic"
    },
    {
      "id": "feature_vip",
      "kind": "feature",
      "ref": "vip"
    },
    {
      "id": "feature_frenzy_boost",
      "kind": "feature",
      "ref": "frenzy_boost"
    },
    {
      "id": "feature_remove_ads",
      "kind": "feature",
      "ref": "remove_ads"
    },
    {
      "id": "feature_vip_noads",
      "kind": "feature",
      "ref": "vip_noads"
    },
    {
      "id": "gem_pouch",
      "kind": "gem",
      "ref": "gem_pouch"
    },
    {
      "id": "gem_sack",
      "kind": "gem",
      "ref": "gem_sack"
    },
    {
      "id": "gem_chest",
      "kind": "gem",
      "ref": "gem_chest"
    },
    {
      "id": "gem_vault",
      "kind": "gem",
      "ref": "gem_vault"
    },
    {
      "id": "gem_treasury",
      "kind": "gem",
      "ref": "gem_treasury"
    },
    {
      "id": "gem_mountain",
      "kind": "gem",
      "ref": "gem_mountain"
    }
  ],
  "appVersion": "3.5.10 · Crash + Dice"
};

export const GROUPS = [
  {
    "name": "Cozy Corner",
    "theme": "Soft targets, warm room, zero danger"
  },
  {
    "name": "Backyard Bunch",
    "theme": "Garden pests with attitude"
  },
  {
    "name": "Fight Club",
    "theme": "They actually hit the gym"
  },
  {
    "name": "Castle Guard",
    "theme": "Steel, armor, and the royal garrison"
  },
  {
    "name": "Graveyard Shift",
    "theme": "Dead, undead, and grumpy about it"
  },
  {
    "name": "Shadow Dojo",
    "theme": "Bamboo, lanterns, and martial arts masters"
  },
  {
    "name": "Dark Woods",
    "theme": "The trees are the least of your worries"
  },
  {
    "name": "Pharaoh's Tomb",
    "theme": "Cursed gold, ancient sands, and royal tombs"
  },
  {
    "name": "Mountain Stronghold",
    "theme": "Earth, stone, and mountain giants"
  },
  {
    "name": "Mech Factory",
    "theme": "Riveted steel, furnace cores, and assembly-line fists"
  },
  {
    "name": "Deep Sea Abyss",
    "theme": "Sunken dark, glowing lures, and things that breach"
  },
  {
    "name": "Dragon Lair",
    "theme": "The supreme dragon broods atop the caldera"
  }
];


// Centralized formula calculators driven entirely by CONFIG

// Belt gate (§23 A2): levelling INTO a belt level requires highestStageCleared >= reqStage
// (reqStage = belt level for every rank; Master was 40 vs level 45, aligned to 45).
// Enforced in engine bulkLevelCount via beltGateFor(); saves already past a belt level
// when the gate shipped are grandfathered (persisted beltGrandfatherLv, see engine).
// Intentional duplicate effects (§23 A8, do not double-stack): Orange Belt (Lv10) IS
// Vampire Slap (Lv10 ability, single consumer in applyHit); Red Belt Executioner (Lv35)
// vs Executioner ability (Lv36) deduped by _beltExec; Grandmaster "permanent Golden
// Aura" is the Lv18 Golden Aura ability — one coinMult consumer, no second stack.
export const BELT_RANKS = {
  5:  { id: 'yellow',      name: 'Yellow Belt — Shockwave',      reqStage: 5,   desc: 'Every 5th slap deals 2x damage + screen shake.' },
  10: { id: 'orange',      name: 'Orange Belt — Vampire Grip',   reqStage: 10,  desc: 'Every 8th slap (2.5s CD) heals 0.6% Max HP (minimum 10 HP).' },
  15: { id: 'green',       name: 'Green Belt — Second Wind',     reqStage: 15,  desc: 'Survive a fatal blow once per fight at 30% HP + 1.5s invulnerability.' },
  20: { id: 'blue',        name: 'Blue Belt — Counter Slap',     reqStage: 20,  desc: 'Taking a hit charges your next slap to 1.8x damage.' },
  25: { id: 'purple',      name: 'Purple Belt — Boss Breaker',   reqStage: 25,  desc: '+25% damage vs Elites/Bosses & reduces boss self-heals by 30%.' },
  30: { id: 'brown',       name: "Brown Belt — Titan's Guard",   reqStage: 30,  desc: 'Below 40% HP: take -15% damage & slap +15% faster. Total damage reduction caps at 45%.' },
  35: { id: 'red',         name: 'Red Belt — Executioner',       reqStage: 35,  desc: '+35% damage against enemies below 30% HP.' },
  40: { id: 'black',       name: 'Black Belt — Godhand',         reqStage: 40,  desc: 'Every 25th slap unleashes a 3x Thunder Slap + 1s stun.' },
  45: { id: 'master',      name: 'Master Belt — Realm Breaker',  reqStage: 45,  desc: '+30% damage in Worlds + 25% Crit Damage.' },
  50: { id: 'grandmaster', name: 'Grandmaster — Transcendent',   reqStage: 60,  desc: '1.30x Damage, 1.25x Max HP, permanent Golden Aura.' }, // 60 = Complete Campaign (stage 60)
};


// Starting curve stays HIGH (owner 2026-12-15, reversing the same-day
// early-soft taper): no early discount -- level/attribute costs are the
// full farm-harder curve from the first purchase.
export function getAttributeCost(attrKey, currentLevel) {
  const cfg = CONFIG.attrs[attrKey];
  if (!cfg) return 999999;
  const maxLvl = cfg.max || cfg.maxLevel || 999;
  const lvl = currentLevel != null ? currentLevel : 0;
  if (lvl >= maxLvl) return Infinity;
  return Math.round((cfg.base || cfg.baseCost) * Math.pow(cfg.growth, lvl));
}

export function calcAttrCost(key, currentLevel) {
  return getAttributeCost(key, currentLevel);
}

export function getLevelUpCost(currentLevel) {
  const lv = Math.max(1, currentLevel != null ? currentLevel : 1);
  if (lv >= 50) return Infinity;

  // Level-up cost curve (steepened 2026-12-15, owner: farm harder/more per
  // level and attribute; afford time must climb, was 0.1-0.4min all game):
  // x1.69 (1-10) / x1.375 (11-30) / x1.385 (31-40) / x1.395 (41-49), base 600.
  // Old curve: x1.65 (1-10) / x1.34 (11-20), then STEEPER
  // exponential after LV20 (2026-12-13, owner: "price to level up should
  // increase exponentially after level 20" -- the old x1.30/1.28/1.27
  // bands grew slower than bounty income, so players out-levelled the
  // campaign: LV19 at stage 20, no deaths 20->25). New bands:
  // x1.34 (21-30) / x1.35 (31-40) / x1.36 (41-49). Lv1-20 unchanged.
  // Anchors: LV20->21 508K (same), LV25->26 2.19M (was 1.88M),
  // LV30->31 9.47M (was 7.0M), LV40->41 191M (was 82.6M),
  // LV49->50 4.55B (was 1.07B; post-Dragon, belt-gated anyway).
  let baseCost;
  const costAt10 = 600 * Math.pow(1.69, 9);
  const costAt11 = costAt10 * 1.375;
  const costAt20 = costAt11 * Math.pow(1.375, 9);
  const costAt30 = costAt20 * Math.pow(1.375, 10);
  const costAt40 = costAt30 * Math.pow(1.385, 10);

  if (lv <= 10) {
    baseCost = 600 * Math.pow(1.69, lv - 1);
  } else if (lv <= 20) {
    baseCost = costAt11 * Math.pow(1.375, lv - 11);
  } else if (lv <= 30) {
    baseCost = costAt20 * Math.pow(1.375, lv - 20);
  } else if (lv <= 40) {
    baseCost = costAt30 * Math.pow(1.385, lv - 30);
  } else {
    baseCost = costAt40 * Math.pow(1.395, lv - 40);
  }

  // 1.5x Belt Promotion surcharge on levels 4->5, 9->10, ..., 49->50
  const nextLevel = lv + 1;
  const isBeltPromotion = nextLevel % 5 === 0;
  const cost = isBeltPromotion ? baseCost * 1.5 : baseCost;
  return Math.round(cost);
}

export const calcLevelUpCost = getLevelUpCost;

// Additional damage vs bosses/elites is hard-capped at +30% total
// (owner 2026-12-15): Giant Slayer attribute + Boss Bane ability +
// Boss Hunter art + skin boss bonus all feed this one capped bonus.
export function cappedBossDamageMult(rawMult) {
  const cap = 1 + ((CONFIG.fx && CONFIG.fx.bossDmgCap) || 0.3);
  const raw = Number(rawMult) || 1;
  return Math.min(cap, Math.max(1, raw));
}

// Interstitial gate: campaign cadence triggers every 3 wins OR 5 losses;
// mode-exit interstitials are guaranteed after a mode run. GLOBAL AD
// COOLDOWN (owner 2026-12-27): no interstitial within 2 minutes of ANY
// ad shown (interstitial adLastShown or rewarded adRewardedGraceUntil),
// including campaign-exit and mode-exit triggers. Counters and
// pendingModeInterstitial are preserved during the cooldown, so the
// trigger fires at the next natural break after it expires instead of
// being eaten. Vault/timed checks additionally enforce the 300s gap.
export function globalAdCooldownWaitMs(state, now = Date.now(), adsCfg = CONFIG.ads || {}) {
  const s = state || {};
  const cdMs = Math.max(0, (adsCfg.globalAdCooldownSec != null ? adsCfg.globalAdCooldownSec : 120) * 1000);
  const lastInterstitial = Number(s.adLastShown) || 0;
  const until = Math.max(lastInterstitial > 0 ? lastInterstitial + cdMs : 0, Number(s.adRewardedGraceUntil) || 0);
  return Math.max(0, until - now);
}

export function interstitialEligibility(state, now = Date.now(), adsCfg = CONFIG.ads || {}) {
  const s = state || {};
  const winThresh = adsCfg.interstitialEveryWins || 3;
  const lossThresh = adsCfg.interstitialEveryLosses || 5;
  const threshold = winThresh;
  if (adsCfg.enabled === false) return { ok: false, reason: 'disabled', threshold, winThresh, lossThresh };
  if (s.adsRemoved) return { ok: false, reason: 'ads-removed', threshold, winThresh, lossThresh };
  const cooldownWait = globalAdCooldownWaitMs(s, now, adsCfg);
  if (cooldownWait > 0) {
    return { ok: false, reason: 'global-cooldown', waitMs: cooldownWait, threshold, winThresh, lossThresh };
  }
  if (s.modeEnd || s.pendingModeInterstitial) {
    return { ok: true, reason: 'mode-guaranteed', threshold, winThresh, lossThresh };
  }
  if ((s.adWins || 0) >= winThresh || (s.adLosses || 0) >= lossThresh) {
    return { ok: true, reason: 'campaign-cadence', threshold, winThresh, lossThresh };
  }
  if ((s.adRewardedGraceUntil || 0) > now) {
    return { ok: false, reason: 'rewarded-grace', threshold, winThresh, lossThresh };
  }
  if (s.timedCheck) {
    const minGap = (adsCfg.interstitialMinGapSec || 300) * 1000;
    const last = Number(s.adLastShown) || 0;
    const elapsed = last > 0 ? Math.max(0, now - last) : minGap;
    if (last > 0 && elapsed < minGap) {
      return { ok: false, reason: 'min-gap', waitMs: minGap - elapsed, threshold, winThresh, lossThresh };
    }
    return { ok: true, reason: 'eligible', threshold, winThresh, lossThresh };
  }
  return { ok: false, reason: 'fights', threshold, winThresh, lossThresh };
}

export function canShowTimedInterstitial(adLastShown, now = Date.now(), adsCfg = CONFIG.ads || {}) {
  const minGapMs = Math.max(0, (adsCfg.interstitialMinGapSec || 300) * 1000);
  if (adsCfg.enabled === false) {
    return { ok: false, reason: 'disabled', waitMs: 0, minGapMs };
  }
  const last = Number(adLastShown) || 0;
  if (last > 0) {
    const elapsed = Math.max(0, now - last);
    if (elapsed < minGapMs) {
      return { ok: false, reason: 'min-gap', waitMs: minGapMs - elapsed, minGapMs };
    }
  }
  return { ok: true, reason: 'eligible', waitMs: 0, minGapMs };
}

export function canLevelUp(state) {
  const currentLevel = Math.max(1, state.level || state.playerLevel || 1);
  const nextLevel = currentLevel + 1;
  if (nextLevel > 50 || nextLevel > (state.chapterLevelCap || 50)) {
    return { ok: false, reason: 'CHAPTER_CAP' };
  }

  const belt = BELT_RANKS[nextLevel];
  if (belt && nextLevel > (state.beltGrandfatherLv || 0) && (state.highestStageCleared || 0) < belt.reqStage) {
    return { ok: false, reason: 'BOSS_GATE', reqStage: belt.reqStage, belt };
  }

  const cost = getLevelUpCost(currentLevel);
  if ((state.coins || 0) < cost) {
    return { ok: false, reason: 'COINS', cost };
  }

  return { ok: true, cost, belt: belt || null };
}

export function getLevelMasteryMultiplier(level) {
  const lv = Math.max(1, Number(level) || 1);
  return Math.pow(1 + ((CONFIG.abilityFx && CONFIG.abilityFx.masteryPer) || 0.04), lv - 1); // +4% compounding damage EVERY level from Lv 1
}


export function calculateSlapCoins({
  stageBounty,
  slapDamage,
  enemyMaxHP,
  isCrit = false,
  isLucky = false,
  coinMult = 1.0,
}) {
  if (!stageBounty || !enemyMaxHP || slapDamage <= 0) return 0;

  const dmgRatio = Math.min(1.0, slapDamage / enemyMaxHP);
  let hitBonus = 1.0;
  const fx = CONFIG.fx || {};
  if (isCrit) hitBonus *= (fx.slapCoinCritMult != null ? fx.slapCoinCritMult : 1.35);
  if (isLucky) hitBonus *= (fx.slapCoinLuckMult != null ? fx.slapCoinLuckMult : 2.50);

  // Zero mid-fight taper/decay; per-fight cap is enforced separately in slapCoinGain.
  // Higher stageBounty immediately boosts coins/slap; higher slapDamage also boosts coins/slap.
  const rawCoins = stageBounty * (fx.slapCoinBaseFrac != null ? fx.slapCoinBaseFrac : 0.18) * Math.pow(dmgRatio, fx.slapCoinDmgExponent != null ? fx.slapCoinDmgExponent : 0.45) * hitBonus * coinMult;
  return Math.max(1, Math.round(rawCoins));
}

// Slap coins bank instantly up to this cap; anything above it is PENDING
// (win to keep, forfeited on loss). The HUD shows banked coins plus a
// separate pending chip, so the counter never drops unexplained on defeat.
export function lossSlapCoinCap({ bounty = 0, coinMult = 1, worldMult = 1, frac = null } = {}) {
  const f = frac != null ? frac : ((CONFIG.fx && CONFIG.fx.lossSlapCoinCapFrac != null) ? CONFIG.fx.lossSlapCoinCapFrac : 0.40);
  return Math.max(0, Math.floor((bounty || 0) * f * (coinMult || 1) * (worldMult || 1)));
}
export function pendingSlapCoins(fightHitCoins = 0, cap = 0) {
  return Math.max(0, Math.floor(fightHitCoins || 0) - Math.max(0, Math.floor(cap || 0)));
}

export function getPlayerMaxHP(state) {
  const level = Math.max(1, state.level || state.playerLevel || 1);

  // Smooth geometric base HP matching calcPlayerMaxHp: 120 * 1.125^(level - 1)
  let hp = Math.round(120 * Math.pow(1.125, level - 1));

  // IMPORTANT: Always multiply by (1 + bonus), NEVER by 0.15!
  if (state.skills?.staminaTraining) {
    hp *= 1.15; // +15% Max HP (was accidentally * 0.15 -> 39 HP at Lv7)
  }
  if (state.skills?.unstoppableHands || state.skills?.unstoppable) {
    hp *= 1.30; // +30% Max HP
  }
  if (level >= 50) {
    hp *= 1.25; // Grandmaster Belt: +25% Max HP
  }

  const skinHpBonus = state.activeSkin?.hpBonus || 0; // e.g., 0.10 for +10%
  hp *= (1 + skinHpBonus);

  return Math.max(100, Math.round(hp));
}

export function calcPlayerMaxHp(playerLevel, hasStamina = false, hasUnstoppable = false) {
  const lvl = Math.max(1, playerLevel || 1);
  let hp = Math.round(120 * Math.pow(1.125, lvl - 1));
  if (hasStamina) hp *= 1.15;
  if (hasUnstoppable) hp *= 1.30;
  if (lvl >= 50) hp *= 1.25;
  return Math.max(100, Math.round(hp));
}


// Enemy tier -- the single classification every system must use instead of
// re-deriving it from the boss/miniBoss/elite/worldBoss flags (audit S23
// Enemies #6). The flags overlap by construction: campaign mini-bosses are
// elite+miniBoss, world mini/boss are elite+boss (+miniBoss/worldBoss).
// Intended per-tier behaviour (explicit, preserved from before):
//   tier       fight timer  target hits  signature*  boss special/heal**
//   normal     30s          8            yes         no
//   elite      40s          7            yes         no
//   miniboss   50s          6 (boss)     yes         only if configured
//   boss       50s          6            no          yes (configured)
//   worldboss  50s          6 (boss)     no          yes (configured)
// * signature = group signature move, every 3rd attack (campaign; world
//   foes only in Endless). Campaign mini-bosses keep their group signature:
//   they have no bossSpecials/healBosses entry, so the signature IS their
//   special. World mini-bosses DO have bossSpecials+healBosses entries
//   (idx 202/212) and those fire -- config presence is the gate, not tier.
// ** heal/special fire iff CONFIG.healBosses/bossSpecials has the idx
//   (Boss Rush's generic Second Wind heal stays boss/worldboss-only).
export function enemyTier(enemy) {
  if (!enemy) return 'normal';
  if (enemy.worldBoss) return 'worldboss';
  if (enemy.miniBoss) return 'miniboss';
  if (enemy.boss) return 'boss';
  if (enemy.elite) return 'elite';
  return 'normal';
}
export function isBossTierEnemy(enemy) {
  const t = enemyTier(enemy);
  return t === 'miniboss' || t === 'boss' || t === 'worldboss';
}

// Signature-move constants (audit S23 Enemies #11): the ONE source for the
// numbers the engine applies AND the SIG_INFO text the player reads --
// SIG_INFO in gameEngine.js is built from these, and applySignatureHit /
// sigDamage / the PFX tick consumers read them, so text and behaviour
// cannot drift apart. Values are the shipped balance, unchanged.
export const SIG_FX = {
  mite:       { dmgMult: 0.8, dur: 6, coinEatFrac: 0.30 },
  mud:        { dur: 9, cycle: 3, slipWindow: 1, missBonus: 0.35 },
  recoil:     { slaps: 24, every: 8, frac: 0.30, capFrac: 0.05 },
  thorns:     { dur: 8, reflectFrac: 0.06, capFrac: 0.03 },
  wither:     { dur: 10, decayPerSec: 0.04, decayCap: 0.40 },
  emp:        { dur: 8, cdSpeedMult: 0.5 },
  sands:      { stacksPerHit: 2, maxStacks: 4, slowPerStack: 0.10, shedEverySec: 3, shedEverySlaps: 10 },
  siphon:     { dur: 6, healFrac: 0.01 },
  glass:      { dur: 8, dmgMult: 1.25 },
  abyss:      { dur: 7, slowPerStack: 0.06, healCutPerStack: 0.25, comboDrainFrac: 0.25, maxStacks: 3 },
  overdrive:  { dur: 6, enemySpeedMult: 0.80, critBonus: 0.20, critShaveSec: 1.5 },
  dragonfire: { dur: 6, tickFrac: 0.008, tickEvery: 0.5, idleAfter: 1.5, idleMult: 2 },
};

// idx>=60 fallback (audit S23 Enemies #1): extrapolate a stat table past
// its last entry at the geometric-mean growth of its last 5 steps. Only a
// hypothetical stage-61+ extension reads this; stages 1-60 are table-exact
// and unchanged. Tier premiums are already baked into the table pattern,
// so no boss/elite multiplier is applied on top.
function tableExtrapolate(table, i) {
  const n = table.length;
  if (i < n) return table[Math.max(0, i)];
  const steps = Math.min(5, n - 1);
  const growth = Math.pow(table[n - 1] / table[n - 1 - steps], 1 / steps);
  return table[n - 1] * Math.pow(growth, i - (n - 1));
}

function calcEnemyHpBase(i) {
  return Math.round(tableExtrapolate(CONFIG.enemyProgression.hp.hpTable, i));
}

// Former Phase 1 difficulty ramp: identity since the 2026-12-13 curve
// steepening baked final values into the tables above. Kept as a no-op
// so calcEnemyHp/calcEnemyDamage callers and tests stay stable.
const RAMP351_BANDS = [
  [10, 1, 1, 1, 1],
  [20, 1, 1, 1, 1],
  [30, 1, 1, 1, 1],
  [40, 1, 1, 1, 1],
  [50, 1, 1, 1, 1],
];
export function difficultyRamp351(i) {
  if (i < 10 || i > 59) return [1, 1];
  for (const [start, hpFrom, hpTo, atkFrom, atkTo] of RAMP351_BANDS) {
    if (i >= start && i < start + 10) {
      const t = (i - start) / 9;
      return [hpFrom + (hpTo - hpFrom) * t, atkFrom + (atkTo - atkFrom) * t];
    }
  }
  return [1, 1];
}

export function calcEnemyHp(i) {
  return Math.round(calcEnemyHpBase(i) * difficultyRamp351(i)[0]);
}

function calcEnemyDamageBase(i) {
  return Math.round(tableExtrapolate(CONFIG.enemyProgression.damage.dmgTable, i));
}

export function calcEnemyDamage(i) {
  return Math.round(calcEnemyDamageBase(i) * difficultyRamp351(i)[1]);
}

// Campaign enemy ATK: hits-to-kill normalization (2026-12-11, owner at
// LV30: "enemies are still so easy... increase damage a lot so that only
// 6-8 of their attacks are enough to defeat us or find a better logic").
//
// Better logic than a flat multiplier: derive each campaign enemy's ATK
// from the player it is meant to threaten, so a level-appropriate player
// at the frontier dies in ~6-8 LANDED hits (boss ~6, elite ~7, normal ~8;
// stages 1-10 gentler at ~9-11, ramping down by stage 20):
//
//   targetAtk = expectedHp(stage) * poolFactor
//               / (targetHits * mitigationFrac(stage))
//
// - expectedHp: frontier player level (sim pacing anchors) through
//   calcPlayerMaxHp + Stamina, with HP ability unlocks (Thick Skin 6,
//   Iron Will 14, Titan 30, Dragonblood 38) smoothed over the 4 levels
//   before each threshold so ATK does not cliff on unlock stages.
// - mitigationFrac: share of a landed hit that gets through expected
//   defense/Thick Skin/low-HP reduction (0.92 early -> 0.62 from stage 30;
//   engine floors taken damage at 55%). Blocked/dodged swings are not
//   "landed" and are excluded — active defence still buys survival.
// - poolFactor: Second Wind (+30% once, LV15+) plus shield/sustain over a
//   fight, counted partially (1.10 early, 1.35 from stage 15) so the
//   6-8 hits are to actually defeat the player, not to first proc.
//
// The multiplier is floored at the previous flat x1.30: late stages
// already land harder than the 6-8 target, and this retune must never
// make any stage easier than it was. Early/mid stages rise well above
// the floor (up to ~x2.4 total at stage ~19).
//
// Stages 34-50 stay HARD on purpose (owner direction, audit S23 Enemies
// #12): pinned at the x1.30 floor they land at 4.0-7.0 effective hits
// (34:7.0 35:5.8 36:5.4 37:5.8 38:5.6 39:6.0 40:4.8 41:5.7 42:5.3
// 43:4.9 44:4.5 45:4.0 46:4.5 47:4.6 48:5.2 49:5.0 50:5.3) -- below the
// 6-8 headline, deliberately. The only guard is a 4.0-hit floor: no
// stage may kill the expected frontier player in under 4 landed hits.
// Stage 45 (Stone Golem mini-boss) was the sole breach at 3.96 hits and
// is lifted to exactly 4.0 (mult x1.287 instead of the x1.30 floor);
// every other stage is untouched.
//
// Campaign + Hard only (Hard derives from the next stage, then this
// multiplier applies on top, landing Hard at the low end ~4-6 hits).
// Base atkDmg is untouched, so Worlds / Endless seed / Boss Rush anchor /
// Blitz keep their existing damage — deliberate: mode balance is tuned
// around base stats and their own scaling chains.
// Anchors recalibrated 2026-12-13 to sim + live pacing (sim: LV17 at
// stage 20, LV21 at 25; owner LV19 at stage 20). Old [20,16]/[25,20]
// understated frontier HP, so normalized ATK under-threatened 21-25.
const FRONTIER_LEVEL_ANCHORS = [
  [1, 1], [5, 2], [10, 6], [15, 9], [20, 17], [25, 21],
  [30, 28], [35, 32], [40, 39], [45, 44], [50, 48], [55, 50], [60, 50],
];
export function expectedFrontierLevel(stage) {
  const s = Math.min(60, Math.max(1, stage || 1));
  for (let k = 1; k < FRONTIER_LEVEL_ANCHORS.length; k++) {
    const [s1, l1] = FRONTIER_LEVEL_ANCHORS[k];
    if (s <= s1) {
      const [s0, l0] = FRONTIER_LEVEL_ANCHORS[k - 1];
      return l0 + ((l1 - l0) * (s - s0)) / (s1 - s0);
    }
  }
  return 50;
}

export function expectedPlayerHpAtStage(stage) {
  const lv = expectedFrontierLevel(stage);
  let hp = calcPlayerMaxHp(Math.round(lv), true, false); // + Stamina Training
  const ramp = (threshold, factor) =>
    1 + (factor - 1) * Math.min(1, Math.max(0, (lv - (threshold - 4)) / 4));
  hp *= ramp(6, 1.15) * ramp(14, 1.15) * ramp(30, 1.25) * ramp(38, 1.25);
  return hp;
}

export function targetHitsToKill(stage, enemy = null) {
  const tier = enemyTier(enemy);
  const boss = tier === 'miniboss' || tier === 'boss' || tier === 'worldboss';
  const elite = tier === 'elite';
  // Late targets tightened 2026-12-13 (was 6/7/8): with counter-block,
  // Guard, sustain and Second Wind the old targets produced no deaths
  // across stages 21-25 for a real build. Boss/mini 5.5, elite 6.5,
  // normal 7 landed hits from stage 20. Stages 34-50 remain pinned by
  // the x1.30 floor at 4-7 hits (deliberately hard, unchanged).
  const late = boss ? 5.5 : elite ? 6.5 : 7;
  // Early game hardened 2026-12-14 (Gaurav: first 10 should beat the
  // player quite a few times; growth earned, not handed over). Stages
  // 1-2 stay gentle for teaching; 3-10 normal 11->8, elite 10->7.5,
  // boss 9->7. Stages 11-19 interpolate from the new early values.
  const gentle = boss ? 9 : elite ? 10 : 11;
  const early = boss ? 7 : elite ? 7.5 : 8;
  if (stage <= 2) return gentle;
  if (stage <= 10) return early;
  if (stage >= 20) return late;
  return early + ((late - early) * (stage - 10)) / 10;
}

export function campaignTargetAtk(i, enemy = null, hitsOverride = null) {
  const stage = i + 1;
  const mitigationFrac = stage <= 10 ? 0.92 : stage >= 30 ? 0.62 : 0.92 - ((stage - 10) / 20) * 0.30;
  const poolFactor = stage >= 15 ? 1.35 : 1.10;
  const hits = hitsOverride != null ? hitsOverride : targetHitsToKill(stage, enemy);
  return (expectedPlayerHpAtStage(stage) * poolFactor) / (hits * mitigationFrac);
}

// Effective landed hits to defeat the expected frontier player, for
// tests/audits. `atk` is the enemy's final campaign ATK.
export function effectiveHitsToKill(i, atk) {
  const stage = i + 1;
  const mitigationFrac = stage <= 10 ? 0.92 : stage >= 30 ? 0.62 : 0.92 - ((stage - 10) / 20) * 0.30;
  const poolFactor = stage >= 15 ? 1.35 : 1.10;
  return (expectedPlayerHpAtStage(stage) * poolFactor) / (Math.max(1, atk) * mitigationFrac);
}

function campaignAtkMultRaw(i, enemy = null) {
  // Tier from the enemy when given, else from the roster pattern
  // (boss every 10th, elite at position 5 and stage 9/19/29/39/49).
  const tier = enemy ? enemyTier(enemy)
    : i % 10 === 9 ? 'boss'
    : i % 10 === 4 ? 'miniboss'
    : (i % 5 === 4 || i % 10 === 8) ? 'elite' : 'normal';
  const tierEnemy = enemy || { boss: tier === 'boss', miniBoss: tier === 'miniboss', elite: tier === 'elite' || tier === 'miniboss' };
  const baseAtk = enemy && enemy.atkDmg ? enemy.atkDmg : calcEnemyDamage(i);
  const normalized = campaignTargetAtk(i, tierEnemy) / Math.max(1, baseAtk);
  // 4.0 effective-hit floor (see header): cap the multiplier so no stage
  // kills in under 4 landed hits. Only stages 45/60 bind today.
  const capFor4Hits = campaignTargetAtk(i, tierEnemy, 4) / Math.max(1, baseAtk);
  return Math.min(Math.max(1.30, normalized), capFor4Hits);
}

export function campaignAtkMult(i, enemy = null) {
  if (typeof i !== 'number' || i < 0 || i > 59) return 1;
  const baseAtk = enemy && enemy.atkDmg ? enemy.atkDmg : calcEnemyDamage(i);
  let mult = campaignAtkMultRaw(i, enemy);
  if (i > 0) {
    // No chapter-entry ATK dip (2026-12-13, owner: remove dips across
    // the whole game): finale bosses target 5.5 hits vs the next
    // chapter opener's 7, so normalized final ATK used to DROP at
    // stages 6/11/21/26/31/56 even though base ATK rose. Floor each
    // stage's final ATK at previous stage final x1.07 (x1.15 into a chapter
    // finale; envelope over
    // raw finals, tier inferred from roster pattern). This only lifts
    // openers a few stages past each finale (hits ~6.2-6.5 instead of
    // 7 there; steepened from x1.02 in the 2026-12-13 curve pass);
    // finales and the 4-hit cap are untouched -- the cap
    // still wins if it ever binds below the envelope.
    let prevFinal = 0;
    for (let k = 0; k < i; k++) {
      const rawFinal = calcEnemyDamage(k) * campaignAtkMultRaw(k);
      prevFinal = Math.max(rawFinal, prevFinal * (k % 5 === 4 ? 1.15 : 1.07));
    }
    const tierEnemy = enemy || {};
    const capFor4Hits = campaignTargetAtk(i, tierEnemy, 4) / Math.max(1, baseAtk);
    mult = Math.min(Math.max(mult, (prevFinal * (i % 5 === 4 ? 1.15 : 1.07)) / Math.max(1, baseAtk)), capFor4Hits);
  }
  return mult;
}

// Hard Mode campaign scaling (2026-12-11, owner: "a stage's first enemy
// should be tougher than the next stage's elite and if next stage has boss
// it should be equivalent to that. Make hard actually hard and pay
// accordingly"). Hard stage N is derived from stage N+1, not from flat
// multipliers on stage N:
//   - N+1 is a boss/mini-boss -> Hard N equals that boss (x1.0).
//   - N+1 is an elite         -> Hard N is tougher: elite x1.15.
//   - N+1 is a regular        -> elite-equivalent of N+1 (HP x1.6,
//     ATK x1.25, the elite premium), then x1.15 tougher still.
//   - Stage 60 (no N+1)       -> Dragon Lord x1.25 HP / x1.15 ATK.
// Swing interval: faster of reference x0.95 and own x easing (see below).
// Payout keeps the old Hard floor (bountyFloorMult x own bounty) or pays
// payoutPremium x the reference bounty, whichever is higher, so tougher
// fights pay accordingly and no
// existing Hard payout drops. No per-slap coins on Hard (unchanged).
export function hardCampaignTarget(idx, self, ref) {
  const H = CONFIG.hard || {};
  const coinMult = H.bountyFloorMult || 4.25; // campaign Hard bounty floor only; world Hard payout uses hard.worldCoinMult
  const premium = H.payoutPremium || 2.0;
  // Swing interval, ONE formula for spawn/intel/readiness (audit S23
  // Enemies #13): the faster of (a) the reference enemy's interval x0.95
  // and (b) own interval x the easing curve (x0.88 early, fading to x1.0
  // by idx 40 -- early Hard swings faster than the reference alone would
  // give, which is the intended early pressure). hardMultsFor derives its
  // interval multiplier from this value, so target/spawn/intel agree.
  const et = idx > 20 ? Math.min(1, (idx - 20) / 20) : 0;
  const easeMult = (H.intervalMult || 1) + ((H.intervalMultLate || 1) - (H.intervalMult || 1)) * et;
  const intervalFor = (refInterval) => Math.round(Math.min(
    Math.min(self.atkInterval, refInterval) * 0.95,
    self.atkInterval * easeMult,
  ) * 100) / 100;
  if (idx >= 59 || !ref) {
    const hpF = H.finalHpFactor || 1.25;
    const atkF = H.finalAtkFactor || 1.15;
    return {
      kind: 'final-boss',
      hp: Math.round(self.hp * hpF),
      atk: Math.max(1, Math.round(self.atkDmg * atkF)),
      interval: intervalFor(self.atkInterval),
      // Payout (audit #5): the old premium term (2.0 x hpF x own = 2.5x)
      // could never beat the 4.25x coinMult floor -- dead branch. The
      // floor now scales with the tougher of the HP/ATK factors, so the
      // final-boss premium is real: 4.25 x 1.25 = 5.3125x own bounty
      // (+25% vs the old 178.5M). No Hard payout drops.
      bounty: Math.round(coinMult * Math.max(hpF, atkF) * self.bounty),
    };
  }
  let kind, hpF, atkF;
  const refTier = enemyTier(ref);
  if (refTier === 'boss' || refTier === 'miniboss' || refTier === 'worldboss') { kind = 'next-boss'; hpF = 1; atkF = 1; }
  else if (refTier === 'elite') { kind = 'next-elite'; hpF = H.nextEliteFactor || 1.15; atkF = hpF; }
  else {
    kind = 'next-regular-elite-equivalent';
    hpF = (H.eliteHpUplift || 1.6) * (H.nextEliteFactor || 1.15);
    atkF = (H.eliteAtkUplift || 1.25) * (H.nextEliteFactor || 1.15);
  }
  return {
    kind,
    hp: Math.max(Math.round(ref.hp * hpF), Math.round(self.hp * 1.3)),
    atk: Math.max(1, Math.round(ref.atkDmg * atkF), Math.round(self.atkDmg * 1.1)),
    interval: intervalFor(ref.atkInterval),
    // Premium basis (audit #5): pay for the tougher dimension,
    // max(hpFactor, atkFactor), not HP alone. In every current case
    // hpF >= atkF (next-regular 1.84 vs 1.4375; others equal), so no
    // stage's payout changes -- the formula is now principled if the
    // uplifts are ever retuned ATK-heavy.
    bounty: Math.round(Math.max(coinMult * self.bounty, premium * Math.max(hpF, atkF) * ref.bounty)),
  };
}

export function calcEnemyInterval(i) {
  const table = CONFIG.enemyProgression.interval.table;
  if (i < table.length) return table[Math.max(0, i)];
  // Past the table: keep decaying 1%/stage from the last entry, floored
  // at 1.20s (the table itself ends flat at 1.38s).
  return Math.round(Math.max(1.2, table[table.length - 1] * Math.pow(0.99, i - (table.length - 1))) * 100) / 100;
}

export function calcEnemyBounty(hp, i) {  const cfg = CONFIG.enemyProgression.bounty;
  const coinRate = i < 10 ? (cfg.earlyRate || 0.50) : (cfg.baseRate || 0.55);
  return { coinRate, bounty: Math.round(tableExtrapolate(cfg.bountyTable, i)) };
}


export { ROSTER } from './roster.js';
export { ALL_ENEMIES, ENEMIES } from './enemies.js';



// ============================================================================
// 6. CLEARANCE STARS (1[[ico:star]] / 2[[ico:star]] / 3[[ico:star]]) & GROUP / WORLD STAR GATES
// ============================================================================
export const STAR_COIN_MULTS = {
  1: 0.80,
  2: 1.00,
  3: 1.30,
};

export const CAMPAIGN_GROUP_STAR_REQS = [10, 11, 11, 11, 11, 12, 12, 12, 12, 12, 12, 12];
export const WORLD_STAR_REQS = [13, 14];

export const WORLD_CLEAR_REWARDS = [
  { coins: 325000000, gems: 15 },
  { coins: 2070000000, gems: 25 },
];

export const CLEAN_FINISH_HP_FRAC = 0.50;

export const CAMPAIGN_STAR_SCENARIOS = [
  // Group 1: Cozy Corner (0..4)
  [{ type: 'hpMin', val: 60 },        { type: 'timeMax', val: 12 }],
  [{ type: 'slapsMax', val: 14 }, { type: 'dmgTakenMax', val: 80 }],
  [{ type: 'enemyAtksMax', val: 5 }, { type: 'hpMin', val: 40 }],
  [{ type: 'missesMax', val: 3 }, { type: 'timeMax', val: 15 }],
  [{ type: 'hpMin', val: 50 },        { type: 'enemyAtksMax', val: 7 }],
  // Group 2: Backyard Bunch (5..9)
  [{ type: 'comboMin', val: 6 }, { type: 'missesMax', val: 3 }],
  [{ type: 'dmgTakenMax', val: 100 }, { type: 'slapsMax', val: 24 }],
  [{ type: 'critsMin', val: 2 }, { type: 'hpMin', val: 25 }],
  [{ type: 'hpMin', val: 55 },        { type: 'timeMax', val: 18 }],
  [{ type: 'hpMin', val: 10 }, { type: 'missesMax', val: 6 }],
  // Group 3: Fight Club (10..14)
  [{ type: 'specialsMin', val: 1 }, { type: 'hpMin', val: 15 }],
  [{ type: 'comboMin', val: 10 }, { type: 'dmgTakenMax', val: 75 }],
  [{ type: 'timeMax', val: 20 },      { type: 'noSpecials' }],
  [{ type: 'stunsMin', val: 1 },      { type: 'slapsMax', val: 32 }],
  [{ type: 'powerHitsMin', val: 1 }, { type: 'timeMax', val: 24 }],
  // Group 4: Castle Guard (15..19)
  [{ type: 'hpMin', val: 20 }, { type: 'critsMin', val: 5 }],
  [{ type: 'dmgTakenMax', val: 75 }, { type: 'enemyAtksMax', val: 9 }],
  [{ type: 'noSpecials' }, { type: 'hpMin', val: 10 }],
  [{ type: 'timeMax', val: 22 },      { type: 'weakHitsMin', val: 1 }],
  [{ type: 'hpMin', val: 10 }, { type: 'timeMax', val: 26 }],
  // Group 5: Graveyard Shift (20..24)
  [{ type: 'parriesMin', val: 1 }, { type: 'slapsMax', val: 54 }],
  [{ type: 'hpMin', val: 10 }, { type: 'enemyAtksMax', val: 10 }],
  [{ type: 'powerHitsMin', val: 4 }, { type: 'dmgTakenMax', val: 130 }],
  [{ type: 'missesMax', val: 2 },     { type: 'comboMin', val: 14 }],
  [{ type: 'specialsMin', val: 2 }, { type: 'hpMin', val: 10 }],
  // Group 6: Shadow Dojo (25..29)
  [{ type: 'missesMax', val: 1 }, { type: 'timeMax', val: 28 }],
  [{ type: 'critsMin', val: 6 }, { type: 'dmgTakenMax', val: 415 }],
  [{ type: 'parriesMin', val: 2 },    { type: 'weakHitsMin', val: 1 }],
  [{ type: 'hpMin', val: 35 }, { type: 'missesMax', val: 1 }],
  [{ type: 'dmgTakenMax', val: 170 }, { type: 'timeMax', val: 28 }],
  // Group 7: Dark Woods (30..34)
  [{ type: 'comboMin', val: 16 }, { type: 'hpMin', val: 15 }],
  [{ type: 'stunsMin', val: 2 },      { type: 'enemyAtksMax', val: 11 }],
  [{ type: 'noSpecials' }, { type: 'slapsMax', val: 90 }],
  [{ type: 'specialsMin', val: 2 }, { type: 'dmgTakenMax', val: 190 }],
  [{ type: 'hpMin', val: 20 }, { type: 'timeMax', val: 24 }],
  // Group 8: Pharaoh's Tomb (35..39)
  [{ type: 'slapsMax', val: 196 }, { type: 'missesMax', val: 2 }],
  [{ type: 'powerHitsMin', val: 5 }, { type: 'hpMin', val: 40 }],
  [{ type: 'weakHitsMin', val: 2 },   { type: 'comboMin', val: 18 }],
  [{ type: 'dmgTakenMax', val: 110 }, { type: 'timeMax', val: 20 }],
  [{ type: 'hpMin', val: 40 }, { type: 'enemyAtksMax', val: 16 }],
  // Group 9: Mountain Stronghold (40..44)
  [{ type: 'critsMin', val: 8 }, { type: 'hpMin', val: 43 }],
  [{ type: 'stunsMin', val: 2 }, { type: 'slapsMax', val: 113 }],
  [{ type: 'parriesMin', val: 2 }, { type: 'dmgTakenMax', val: 160 }],
  [{ type: 'missesMax', val: 1 },     { type: 'weakHitsMin', val: 2 }],
  [{ type: 'powerHitsMin', val: 5 },  { type: 'timeMax', val: 25 }],
  // Group 10: Deep Sea Abyss (45..49)
  [{ type: 'hpMin', val: 40 }, { type: 'comboMin', val: 20 }],
  [{ type: 'specialsMin', val: 2 }, { type: 'timeMax', val: 40 }],
  [{ type: 'critsMin', val: 10 }, { type: 'hpMin', val: 35 }],
  [{ type: 'dmgTakenMax', val: 30 },  { type: 'noSpecials' }],
  [{ type: 'hpMin', val: 44 }, { type: 'timeMax', val: 30 }],
  // Group 11: Mech Factory (50..54)
  [{ type: 'hpMin', val: 40 }, { type: 'comboMin', val: 20 }],
  [{ type: 'specialsMin', val: 2 }, { type: 'timeMax', val: 40 }],
  [{ type: 'critsMin', val: 10 }, { type: 'hpMin', val: 35 }],
  [{ type: 'dmgTakenMax', val: 30 },  { type: 'noSpecials' }],
  [{ type: 'hpMin', val: 44 }, { type: 'timeMax', val: 30 }],
  // Group 12: Dragon Lair (55..59)
  [{ type: 'hpMin', val: 40 }, { type: 'comboMin', val: 20 }],
  [{ type: 'specialsMin', val: 2 }, { type: 'timeMax', val: 44 }],
  [{ type: 'dmgTakenMax', val: 30 },  { type: 'noSpecials' }],
  [{ type: 'critsMin', val: 10 }, { type: 'hpMin', val: 35 }],
  [{ type: 'hpMin', val: 44 }, { type: 'timeMax', val: 28 }],
];

export const WORLD_STAR_SCENARIOS = [
  // World 0: Asura Realm
  [
    [{ type: 'missesMax', val: 2 }, { type: 'timeMax', val: 35 }],
    [{ type: 'comboMin', val: 22 }, { type: 'hpMin', val: 45 }],
    [{ type: 'hpMin', val: 50 }, { type: 'stunsMin', val: 2 }],
    [{ type: 'parriesMin', val: 2 }, { type: 'dmgTakenMax', val: 70 }],
    [{ type: 'weakHitsMin', val: 2 },   { type: 'noSpecials' }],
    [{ type: 'hpMin', val: 45 }, { type: 'timeMax', val: 32 }],
  ],
  // World 1: Shadow Verse
  [
    [{ type: 'missesMax', val: 1 }, { type: 'slapsMax', val: 239 }],
    [{ type: 'critsMin', val: 12 }, { type: 'dmgTakenMax', val: 65 }],
    [{ type: 'powerHitsMin', val: 6 }, { type: 'timeMax', val: 32 }],
    [{ type: 'comboMin', val: 25 }, { type: 'hpMin', val: 50 }],
    [{ type: 'parriesMin', val: 2 }, { type: 'enemyAtksMax', val: 22 }],
    [{ type: 'hpMin', val: 50 }, { type: 'timeMax', val: 34 }],
  ],
];

const ACCUMULATION_STAR_TYPES = new Set([
  'comboMin',
  'critsMin',
  'powerHitsMin',
  'specialsMin',
  'weakHitsMin',
  'stunsMin',
  'parriesMin',
]);

function formatStarScenarioMeta(cond) {
  const v = cond.val || 0;
  switch (cond.type) {
    case 'hpMin':
      return { ...cond, label: `Finish with ≥${v}% HP`, shortLabel: `≥${v}% HP` };
    case 'timeMax':
      return { ...cond, label: `Win in ≤${v}s`, shortLabel: `≤${v}s` };
    case 'dmgTakenMax':
      return { ...cond, label: `Take ≤${v}% HP damage`, shortLabel: `≤${v}% Dmg` };
    case 'enemyAtksMax':
      return { ...cond, label: `Win in ≤${v} enemy swings`, shortLabel: `≤${v} Swings` };
    case 'slapsMax':
      return { ...cond, label: `KO in ≤${v} slaps`, shortLabel: `≤${v} Slaps` };
    case 'missesMax':
      return {
        ...cond,
        label: v === 0 ? 'Land every slap (0 misses)' : `Miss ≤${v} slap${v > 1 ? 's' : ''}`,
        shortLabel: v === 0 ? '0 Misses' : `≤${v} Miss`,
      };
    case 'comboMin':
      return { ...cond, label: `Reach ${v}× Combo`, shortLabel: `${v}× Combo` };
    case 'critsMin':
      return { ...cond, label: `Land ≥${v} Critical Slap${v > 1 ? 's' : ''}`, shortLabel: `≥${v} Crits` };
    case 'powerHitsMin':
      return { ...cond, label: `Land ≥${v} Heavy/Special hits`, shortLabel: `≥${v} Power` };
    case 'specialsMin':
      return { ...cond, label: `Cast ≥${v} Special Skill${v > 1 ? 's' : ''}`, shortLabel: `≥${v} Spec` };
    case 'noSpecials':
      return { ...cond, label: 'Pure Hands (0 Specials cast)', shortLabel: '0 Specials' };
    case 'weakHitsMin':
      return { ...cond, label: `Hit ≥${v} Weak Spot${v > 1 ? 's' : ''}`, shortLabel: `≥${v} Weak` };
    case 'stunsMin':
      return { ...cond, label: `Stun foe ≥${v}×`, shortLabel: `≥${v} Stun` };
    case 'parriesMin':
      return { ...cond, label: `Block/Counter ≥${v} hit${v > 1 ? 's' : ''}`, shortLabel: `≥${v} Block` };
    default:
      return { ...cond, label: 'Complete Stage Goal', shortLabel: 'Goal' };
  }
}

export function getFightStarPar(enemy) {
  if (!enemy) return 18;
  const hardBonus = enemy.hard ? 6 : 0;
  if (enemy.world != null) {
    if (enemy.worldBoss || enemy.wslot === 5) return 34 + hardBonus;
    if (enemy.miniBoss || enemy.wslot === 2) return 28 + hardBonus;
    return 22 + hardBonus;
  }
  if (enemy.boss || enemy.miniBoss) return 28 + hardBonus;
  if (enemy.elite) return 22 + hardBonus;
  return 18 + hardBonus;
}

export function getStageStarScenarios(enemy) {
  if (!enemy) {
    return [
      formatStarScenarioMeta({ type: 'hpMin', val: 50 }),
      formatStarScenarioMeta({ type: 'timeMax', val: 18 }),
    ];
  }
  let pair = null;
  if (enemy.world != null) {
    pair = WORLD_STAR_SCENARIOS[enemy.world]?.[enemy.wslot] || null;
  } else if (enemy.idx != null && enemy.idx >= 0 && enemy.idx < CAMPAIGN_STAR_SCENARIOS.length) {
    pair = CAMPAIGN_STAR_SCENARIOS[enemy.idx];
  }
  if (!pair) {
    pair = [
      { type: 'hpMin', val: 50 },
      { type: 'timeMax', val: getFightStarPar(enemy) },
    ];
  }
  return [formatStarScenarioMeta(pair[0]), formatStarScenarioMeta(pair[1])];
}

export function getRequiredStarsForStageGems(enemy) {
  if (!enemy) return 0;
  if (enemy.world != null) {
    return (enemy.wslot === 2 || enemy.wslot === 5) ? 2 : 0;
  }
  const hasChestGems = (CONFIG.firstClearChests?.[enemy.idx]?.gems || 0) > 0;
  const hasVictoryGems = enemy.idx === 59 || enemy.boss || Boolean(enemy.elite);
  return (hasChestGems || hasVictoryGems) ? 2 : 0;
}

export function getGroupStarReq(groupIndex) {
  return CAMPAIGN_GROUP_STAR_REQS[groupIndex] ?? 12;
}

export function getWorldStarReq(worldIndex) {
  return WORLD_STAR_REQS[worldIndex] ?? 14;
}

export function getWorldClearReward(worldIndex) {
  return WORLD_CLEAR_REWARDS[worldIndex] || { coins: 0, gems: 0 };
}

function evalSingleStarScenario(cond, m, overpowerKo) {
  const hpPct = Math.ceil(Math.max(0, Math.min(1, m.hpFrac)) * 100);
  const tDisp = (m.fightTime || 0).toFixed(1);
  const dmgTakenPct = Math.round(((m.damageTaken || 0) / Math.max(1, m.maxHp || 1)) * 100);
  const slaps = m.slaps || 0;
  const misses = m.misses || 0;
  const enemyAtks = m.enemyAttacks || 0;
  const maxCombo = m.maxCombo || 0;
  const crits = m.crits || 0;
  const powerHits = (m.heavies || 0) + (m.specialsUsed || 0);
  const specialsUsed = m.specialsUsed || 0;
  const weakHits = m.weakHits || 0;
  const stuns = m.stuns || 0;
  const parries = m.parries || 0;
  const v = cond.val || 0;
  const autoPass = overpowerKo && ACCUMULATION_STAR_TYPES.has(cond.type);

  switch (cond.type) {
    case 'hpMin': {
      const met = m.hpFrac * 100 >= v - 1e-6;
      return {
        met,
        hud: `[[ico:heart]]${hpPct}%/${v}%`,
        result: `${cond.shortLabel} (${hpPct}%)`,
      };
    }
    case 'timeMax': {
      const met = (m.fightTime || 0) <= v + 1e-6;
      return {
        met,
        hud: `[[ico:timer]]${tDisp}s/${v}s`,
        result: `${cond.shortLabel} (${tDisp}s)`,
      };
    }
    case 'dmgTakenMax': {
      const met = ((m.damageTaken || 0) / Math.max(1, m.maxHp || 1)) * 100 <= v + 1e-6;
      return {
        met,
        hud: `[[ico:shield]]${dmgTakenPct}%/${v}% DMG`,
        result: `${cond.shortLabel} (${dmgTakenPct}%)`,
      };
    }
    case 'enemyAtksMax': {
      const met = enemyAtks <= v;
      return {
        met,
        hud: `[[ico:fist]]${enemyAtks}/${v} Swings`,
        result: `${cond.shortLabel} (${enemyAtks})`,
      };
    }
    case 'slapsMax': {
      const met = slaps <= v;
      return {
        met,
        hud: `[[ico:hand]]${slaps}/${v} Slaps`,
        result: `${cond.shortLabel} (${slaps})`,
      };
    }
    case 'missesMax': {
      const met = misses <= v;
      return {
        met,
        hud: v === 0 ? `[[ico:target]]${misses}/0 Miss` : `[[ico:target]]${misses}/${v} Miss`,
        result: `${cond.shortLabel} (${misses})`,
      };
    }
    case 'comboMin': {
      const met = maxCombo >= v || autoPass;
      return {
        met,
        hud: `[[ico:flame]]${maxCombo}/${v} Combo`,
        result: autoPass && maxCombo < v ? `${cond.shortLabel} (${maxCombo}×) [[ico:bolt]] Blitz KO` : `${cond.shortLabel} (${maxCombo}×)`,
      };
    }
    case 'critsMin': {
      const met = crits >= v || autoPass;
      return {
        met,
        hud: `[[ico:burst]]${crits}/${v} Crits`,
        result: autoPass && crits < v ? `${cond.shortLabel} (${crits}) [[ico:bolt]] Blitz KO` : `${cond.shortLabel} (${crits})`,
      };
    }
    case 'powerHitsMin': {
      const met = powerHits >= v || autoPass;
      return {
        met,
        hud: `[[ico:anger]]${powerHits}/${v} Power`,
        result: autoPass && powerHits < v ? `${cond.shortLabel} (${powerHits}) [[ico:bolt]] Blitz KO` : `${cond.shortLabel} (${powerHits})`,
      };
    }
    case 'specialsMin': {
      const met = specialsUsed >= v || autoPass;
      return {
        met,
        hud: `[[ico:bolt]]${specialsUsed}/${v} Spec`,
        result: autoPass && specialsUsed < v ? `${cond.shortLabel} (${specialsUsed}) [[ico:bolt]] Blitz KO` : `${cond.shortLabel} (${specialsUsed})`,
      };
    }
    case 'noSpecials': {
      const met = specialsUsed === 0;
      return {
        met,
        hud: met ? '[[ico:fist]]0 Spec' : `[[ico:fist]]${specialsUsed} Spec!`,
        result: met ? '0 Specials' : `0 Specials (used ${specialsUsed})`,
      };
    }
    case 'weakHitsMin': {
      const met = weakHits >= v || autoPass;
      return {
        met,
        hud: `[[ico:target]]${weakHits}/${v} Weak`,
        result: autoPass && weakHits < v ? `${cond.shortLabel} (${weakHits}) [[ico:bolt]] Blitz KO` : `${cond.shortLabel} (${weakHits})`,
      };
    }
    case 'stunsMin': {
      const met = stuns >= v || autoPass;
      return {
        met,
        hud: `[[ico:sparkles]]${stuns}/${v} Stun`,
        result: autoPass && stuns < v ? `${cond.shortLabel} (${stuns}) [[ico:bolt]] Blitz KO` : `${cond.shortLabel} (${stuns})`,
      };
    }
    case 'parriesMin': {
      const met = parries >= v || autoPass;
      return {
        met,
        hud: `[[ico:shield]]${parries}/${v} Block`,
        result: autoPass && parries < v ? `${cond.shortLabel} (${parries}) [[ico:bolt]] Blitz KO` : `${cond.shortLabel} (${parries})`,
      };
    }
    default:
      return { met: false, hud: cond.shortLabel, result: cond.shortLabel };
  }
}

export function evaluateFightStars(enemy, metrics = {}) {
  const [cond2, cond3] = getStageStarScenarios(enemy);
  const fightTime = metrics.fightTime || 0;
  const slaps = metrics.slaps || 0;
  const hpFrac = metrics.hpFrac != null ? metrics.hpFrac : 1;
  const isVictory = !!metrics.isVictory;
  const isLivePace = !!metrics.isLivePace;
  const parSec = cond2.type === 'timeMax' ? cond2.val : (cond3.type === 'timeMax' ? cond3.val : getFightStarPar(enemy));
  const allowOverpower = !enemy || enemy.world != null || (enemy.idx != null && enemy.idx >= 4);
  // Allow both ultra-fast KOs (<=4s, <=6 slaps) and clean fast overpowers (<=8s, <=18 slaps, >=50% HP)
  // to pass accumulation criteria, closing the 3.1s-8s dead zone on replays.
  const overpowerKo = isVictory && allowOverpower && ((fightTime <= 4.0 && slaps <= 6) || (fightTime <= 8.0 && slaps <= 18 && hpFrac >= 0.5));

  let r2 = evalSingleStarScenario(cond2, { ...metrics, fightTime, slaps }, overpowerKo);
  let r3 = evalSingleStarScenario(cond3, { ...metrics, fightTime, slaps }, overpowerKo);
  if (isLivePace && !isVictory) {
    // While fighting, accumulation stars stay "on pace" only until the par window expires
    // (or once directly achieved), while fail-if-exceeded conditions drop live immediately.
    const liveProj = (cond, res) => {
      if (res.met) return res;
      if (ACCUMULATION_STAR_TYPES.has(cond.type)) {
        return { ...res, met: fightTime <= parSec };
      }
      return res;
    };
    r2 = liveProj(cond2, r2);
    r3 = liveProj(cond3, r3);
  }
  const stars = 1 + (r2.met ? 1 : 0) + (r3.met ? 1 : 0);

  return {
    stars,
    cond2,
    cond3,
    cond2Met: r2.met,
    cond3Met: r3.met,
    cond2Hud: r2.hud,
    cond3Hud: r3.hud,
    cond2Result: r2.result,
    cond3Result: r3.result,
    overpowerKo,
    parSec,
    coinMult: STAR_COIN_MULTS[stars] ?? 1.0,
  };
}




export function getWorldSlotGemReward(wslot) {
  if (wslot === 5) return 30;
  if (wslot === 2) return 5;
  return 0;
}

export function getStageVictoryBaseGems(enemy) {
  if (!enemy) return 0;
  if (enemy.world != null) return getWorldSlotGemReward(enemy.wslot);
  if (enemy.idx === 59) return CONFIG.gems?.finalDragon || 100;
  if (enemy.boss) return CONFIG.gems?.pairBoss || 3;
  if (enemy.elite) return CONFIG.gems?.elite || 1;
  return 0;
}

export function getStageChestGems(enemy) {
  if (!enemy || enemy.world != null) return 0;
  return CONFIG.firstClearChests?.[enemy.idx]?.gems || 0;
}




/**
 * Returns the average coin cost across the player's current next level-up and
 * all un-maxed attribute upgrades (retained for general economy helpers).
 */
export function calcAvgUpgradeCost(playerLevel = 1, attrs = {}) {
  const maxLv = CONFIG.levelCap || 50;
  const lvForCost = Math.min(Math.max(1, playerLevel || 1), maxLv - 1);
  const lvCost = getLevelUpCost(lvForCost);

  const attrCosts = [];
  for (const key of (CONFIG.attrOrder || [])) {
    const cfg = CONFIG.attrs?.[key];
    const maxAttrLv = cfg?.maxLevel || 999;
    const cur = attrs?.[key] || 0;
    if (cur >= maxAttrLv) continue;
    const c = getAttributeCost(key, cur);
    if (Number.isFinite(c) && c > 0) attrCosts.push(c);
  }
  let avgAttrCost = lvCost;
  if (attrCosts.length > 0) {
    const sorted = [...attrCosts].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    avgAttrCost = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  }
  return Math.max(100, Math.round((lvCost + avgAttrCost) / 2));
}

/* Daily login chest (owner 2026-12-25: 310M reward cheesed 5 stages).
   Basis (avg upgrade cost) explodes far past bounty income late game, so
   the old 1.5x-7.5x basis paid ~50-100x a stage bounty. Now: smaller
   multipliers AND a hard cap vs highest defeated bounty, day 7 max 10x.
   Cap escalates per day (1.5x -> 4x, owner 2026-12-27): a flat 4x cap
   made every day display the same coins once basis inflated past it,
   hiding the 15%/day ramp. Ad-double still doubles the capped amount. */
export function calcDailyChestReward({ day = 1, basis = 0, coinMult = 1, bounty = 0 } = {}) {
  const d = Math.max(1, Math.min(7, Math.round(day) || 1));
  const cfg = CONFIG.daily || {};
  const mult = Math.sqrt(Math.max(1, coinMult || 1));
  const dayCapMult = (cfg.chestDayCapMults || [1.5, 2, 2.5, 3, 3.5, 4])[d - 1] ?? 4;
  const cap = Math.max(0, bounty || 0) * (d === 7 ? (cfg.chestDay7BountyCapMult ?? 10) : dayCapMult);
  if (d === 7) {
    const raw = Math.round((basis || 0) * (cfg.chestDay7Mult ?? 2.5) * mult);
    return { coins: Math.max(1000, cap > 0 ? Math.min(raw, Math.round(cap)) : raw), gems: cfg.chestDay7Gems ?? 25 };
  }
  const raw = Math.round((basis || 0) * (cfg.chestDayMult ?? 0.6) * (1 + (cfg.chestDayRamp ?? 0.15) * (d - 1)) * mult);
  const gems = d === 2 ? 5 : d === 4 ? 10 : d === 6 ? 15 : 0;
  return { coins: Math.max(cfg.chestMinCoins ?? 150, cap > 0 ? Math.min(raw, Math.round(cap)) : raw), gems };
}

/* Same cheese, other faucets (audit 2026-12-25): daily-quest coins
   (0.65x-0.85x basis, 3/day, one ad-doublable) and the need-coins
   rewarded ad (1.4x basis, 3/day) used the uncapped basis the daily
   chest was just capped for. At stage 40 (basis 40.7M, bounty 6.8M)
   that was ~26-35M per quest and ~57M per need-coins ad -- up to
   ~270M/day, the same 310M cheese through a side door. Cap both vs
   highest defeated bounty (quests 2x each, need-coins ad 3x each);
   multipliers unchanged, cap only binds when basis has inflated
   past bounty income. Weekly missions already scale off bounty
   (2.4-3.5x, retention.js) and need no cap. */
export function calcCappedBasisCoins({ basis = 0, mult = 1, coinMult = 1, bounty = 0, capMult = 2 } = {}) {
  const raw = Math.round((basis || 0) * mult * Math.sqrt(Math.max(1, coinMult || 1)));
  const cap = Math.round(Math.max(0, bounty || 0) * capMult);
  return Math.max(150, cap > 0 ? Math.min(raw, cap) : raw);
}

/* ---------- Fight time limits ----------
   Normal fights 30s, elites 40s, bosses/mini-bosses/world bosses 50s.
   Expiry is a timeout defeat. Golden Blitz is already timed and Training
   is a sandbox, so both are exempt (limit 0). Boss Rush and Endless use
   the same per-tier limits. */
export const FIGHT_TIME_LIMITS = { normal: 30, elite: 40, boss: 50 };
export function fightTimeLimitFor(enemy, modeType) {
  if (!enemy || modeType === 'blitz' || modeType === 'training') return 0;
  const tier = enemyTier(enemy);
  if (tier === 'miniboss' || tier === 'boss' || tier === 'worldboss') return FIGHT_TIME_LIMITS.boss;
  if (tier === 'elite') return FIGHT_TIME_LIMITS.elite;
  return FIGHT_TIME_LIMITS.normal;
}

// Berserk (audit S23 Enemies #3): at 45s the enemy doubles ATK and swings
// 25% faster -- but normal (30s) and elite (40s) fights timed out before
// 45s, so only boss-tier ever saw it. Berserk now triggers 5s before the
// fight timer expires, capped at the old 45s: normal 25s, elite 35s,
// boss/mini/world 45s. Timer-exempt fights (Training) keep 45s. Applies
// in every mode with a fight timer (Boss Rush / Endless included); Blitz
// is excluded by the engine (its dummy cannot attack).
export function berserkAtFor(enemy, modeType) {
  const limit = fightTimeLimitFor(enemy, modeType);
  return limit > 0 ? Math.min(45, limit - 5) : 45;
}

/* ---------- Finishers + skin-trial practice policy ----------
   Finisher pricing has one source of truth so the shop render, buy action
   and tests cannot disagree about the first (300) vs later (900) price or
   about whether the current gem balance can afford it. */
export const FINISHER_PRICE_FIRST = 300;
export const FINISHER_PRICE_NEXT = 900;
export function finisherPriceForOwnedCount(ownedCount) {
  return (ownedCount || 0) === 0 ? FINISHER_PRICE_FIRST : FINISHER_PRICE_NEXT;
}
export function finisherBuyState(gems, ownedCount, owned = false) {
  const price = finisherPriceForOwnedCount(ownedCount);
  const balance = Math.max(0, Math.floor(gems || 0));
  const afford = !owned && balance >= price;
  return {
    price,
    afford,
    canBuy: afford,
    shortBy: owned ? 0 : Math.max(0, price - balance),
  };
}

/* A skin trial in a campaign / Hard / World fight is practice only: the
   player may fight and keep slap coins already earned, but the KO must not
   settle stage/world progression or clear rewards. Boss Rush, Endless and
   Blitz do not clear a stage and keep their existing one-fight trial
   consumption, so they are deliberately outside this policy. */
export function skinTrialPracticePolicy(skinTrial, modeType) {
  const active = !!(skinTrial && skinTrial.active && skinTrial.id);
  const practice = active && !modeType;
  return {
    active,
    practice,
    keepSlapCoins: practice,
    payKoBounty: !practice,
    bankStars: !practice,
    advanceProgress: !practice,
    grantClearRewards: !practice,
  };
}

/* ---------- Kept-progress cloud merge ----------
   Cloud sync picks one save as the winner; monotonic "kept" progress from
   the loser must be union-merged or it silently disappears (e.g. Hard
   clears erased -> "FIRST HARD CLEAR!" + gem reward fire again on stages
   already cleared). Campaign `defeated` is deliberately NOT merged:
   Dragon Ascension prestige resets it on purpose. */
const KEPT_NUM_ARRAYS = ['hardCleared', 'hardMastered', 'worldsHardMastered', 'groupRewards', 'starMilestonesClaimed'];
const KEPT_STR_ARRAYS = ['ownedFinishers', 'claimedAchievements', 'arts', 'blitzGemsClaimed'];
export function backfillHardCleared(save) {
  if (!save || typeof save !== 'object') return false;
  let changed = false;
  if (!Array.isArray(save.hardCleared)) { save.hardCleared = []; changed = true; }
  const have = new Set(save.hardCleared);
  for (const g of (Array.isArray(save.hardMastered) ? save.hardMastered : [])) {
    if (typeof g !== 'number' || g < 0 || g >= 12) continue;
    for (let k = 0; k < 5; k++) {
      const idx = g * 5 + k;
      if (!have.has(idx)) { have.add(idx); save.hardCleared.push(idx); changed = true; }
    }
  }
  return changed;
}
export function mergeKeptProgress(winner, loser) {
  if (!winner || !loser || typeof winner !== 'object' || typeof loser !== 'object') return false;
  let changed = false;
  if (migrateCampaignInsertSave(winner)) changed = true;
  if (migrateCampaignInsertSave(loser)) changed = true;
  const union = (key, valid) => {
    if (!Array.isArray(loser[key])) return;
    if (!Array.isArray(winner[key])) { winner[key] = []; changed = true; }
    const have = new Set(winner[key]);
    for (const v of loser[key]) {
      if (!valid(v) || have.has(v)) continue;
      have.add(v); winner[key].push(v); changed = true;
    }
  };
  for (const k of KEPT_NUM_ARRAYS) union(k, (v) => typeof v === 'number' && Number.isFinite(v));
  for (const k of KEPT_STR_ARRAYS) union(k, (v) => typeof v === 'string');
  // Nested per-world arrays: worldsDefeated / worldsHardCleared / worldGemsClaimed
  for (const k of ['worldsDefeated', 'worldsHardCleared', 'worldGemsClaimed']) {
    if (!Array.isArray(loser[k])) continue;
    if (!Array.isArray(winner[k])) { winner[k] = [[], []]; changed = true; }
    for (let w = 0; w < loser[k].length; w++) {
      if (!Array.isArray(loser[k][w])) continue;
      if (!Array.isArray(winner[k][w])) { winner[k][w] = []; changed = true; }
      const have = new Set(winner[k][w]);
      for (const v of loser[k][w]) {
        if (typeof v !== 'number' || have.has(v)) continue;
        have.add(v); winner[k][w].push(v); changed = true;
      }
    }
  }
  // Special-event permanents (emblems / granted skins) union across saves.
  for (const k of ['emblems', 'grantedSkins']) {
    const lv = loser.event && Array.isArray(loser.event[k]) ? loser.event[k] : null;
    if (!lv) continue;
    if (!winner.event || typeof winner.event !== 'object') { winner.event = {}; changed = true; }
    if (!Array.isArray(winner.event[k])) { winner.event[k] = []; changed = true; }
    for (const v of lv) {
      if (typeof v === 'string' && winner.event[k].indexOf(v) < 0) { winner.event[k].push(v); changed = true; }
    }
  }
  const _gf = Math.max(winner.beltGrandfatherLv || 0, loser.beltGrandfatherLv || 0);
  if (_gf !== (winner.beltGrandfatherLv || 0)) { winner.beltGrandfatherLv = _gf; changed = true; }
  if (backfillHardCleared(winner)) changed = true;
  return changed;
}

/* ---------- Campaign insert migration (2026-12-13) ----------
   Deep Sea (46-50) + Mech Factory (51-55) inserted before Dragon Lair;
   old Dragon Lair indices 45-49 are now 55-59. One-time, version-guarded
   shift of every index-keyed campaign progress field. Idempotent: saves
   stamped campaignInsertV>=1 (all saves written by this build) skip. */
export function migrateCampaignInsertSave(save) {
  if (!save || typeof save !== 'object') return false;
  if ((save.campaignInsertV || 0) >= 1) return false;
  const isOldDragonNum = (n) => typeof n === 'number' && n >= 45 && n < 50;
  const hasOldDragonKey = (obj) => {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
    return Object.keys(obj).some((k) => {
      const n = parseInt(k, 10);
      return Number.isInteger(n) && n >= 45 && n < 50;
    });
  };
  const hasOldDragonProgress = (
    (Array.isArray(save.defeated) && save.defeated.some(isOldDragonNum))
    || (Array.isArray(save.hardCleared) && save.hardCleared.some(isOldDragonNum))
    || (Array.isArray(save.chestGemsClaimed) && save.chestGemsClaimed.some(isOldDragonNum))
    || (Array.isArray(save.chestCoinsClaimed) && save.chestCoinsClaimed.some(isOldDragonNum))
    || hasOldDragonKey(save.stageStars)
    || hasOldDragonKey(save.records)
    || (Array.isArray(save.groupRewards) && save.groupRewards.includes(9))
    || (Array.isArray(save.hardMastered) && save.hardMastered.includes(9))
    || (typeof save.unlocked === 'number' && save.unlocked > 46)
  );
  const shiftIdx = (n) => (isOldDragonNum(n) ? n + 10 : n);
  const shiftArr = (arr) => Array.isArray(arr) ? [...new Set(arr.map(shiftIdx))] : arr;
  save.defeated = shiftArr(save.defeated);
  save.hardCleared = shiftArr(save.hardCleared);
  save.chestGemsClaimed = shiftArr(save.chestGemsClaimed);
  save.chestCoinsClaimed = shiftArr(save.chestCoinsClaimed);
  if (save.stageStars && typeof save.stageStars === 'object') {
    const out = {};
    for (const k of Object.keys(save.stageStars)) out[shiftIdx(parseInt(k, 10))] = save.stageStars[k];
    save.stageStars = out;
  }
  if (save.records && typeof save.records === 'object' && !Array.isArray(save.records)) {
    const out = {};
    for (const k of Object.keys(save.records)) {
      const n = parseInt(k, 10);
      out[Number.isInteger(n) ? shiftIdx(n) : k] = save.records[k];
    }
    save.records = out;
  }
  const shiftGroup = (g) => (g === 9 ? 11 : g);
  if (Array.isArray(save.groupRewards)) save.groupRewards = [...new Set(save.groupRewards.map(shiftGroup))];
  if (Array.isArray(save.hardMastered)) save.hardMastered = [...new Set(save.hardMastered.map(shiftGroup))];
  if (hasOldDragonProgress && typeof save.unlocked === 'number' && save.unlocked > 45) save.unlocked += 10;
  if (hasOldDragonProgress && typeof save.current === 'number') save.current = shiftIdx(save.current);
  save.campaignInsertV = 1;
  return true;
}
