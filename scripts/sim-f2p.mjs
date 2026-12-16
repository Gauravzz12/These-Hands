// F2P Progression & Economy Simulator for Idle Slapper
// Uses live formulas from src/game/config.js, enemies.js, worlds.js.
import {
  CONFIG,
  ALL_ENEMIES,
  BELT_RANKS,
  getLevelUpCost,
  calcAttrCost,
  calcPlayerMaxHp,
  calculateSlapCoins,
  campaignAtkMult,
  hardCampaignTarget,
  fightTimeLimitFor,
  berserkAtFor,
  ENEMIES,
  cappedBossDamageMult,
} from '../src/game/config.js';
import { worldEnemyDef } from '../src/game/worlds.js';
import { initTraitState, traitSlapGate, traitDamageMult, traitReflect, traitStealCoins, traitHoardDrop, traitCheckEnrage, traitAtkMult, traitIntervalMult, traitFlurryExtra, traitOnEnemyAttack, traitTick, traitSlapIntervalMult } from '../src/game/traits.js';

const isDirectRun = process.argv[1] && process.argv[1].endsWith('sim-f2p.mjs');
const withBeltGates = process.argv.includes('--with-belt-gates');
const verbose = process.argv.includes('--verbose');

function makeState() {
  const attrs = {};
  for (const k of CONFIG.attrOrder) attrs[k] = 0;
  return {
    level: 1,
    coins: 0,
    attrs,
    skills: new Set(['basic']),
    defeated: new Set(),
    hardCleared: new Set(),
    hardMastered: new Set(),
    groupRewards: new Set(),
    worldsDefeated: [[], []],
    dragonMastery: 0,
  };
}

function hasSkill(S, id) {
  return S.skills.has(id);
}

function hasAbility(S, id) {
  const ab = CONFIG.levelAbilities.find((a) => a.id === id);
  return !!(ab && S.level >= ab.level);
}

function highestCleared(S) {
  let max = 0;
  for (const idx of S.defeated) {
    if (idx + 1 > max) max = idx + 1;
  }
  return max;
}

function canBuyLevel(S, opts = {}) {
  if (S.level >= (CONFIG.levelCap || 50)) return false;
  if (opts.withBeltGates ?? withBeltGates) {
    const nextLv = S.level + 1;
    const belt = BELT_RANKS[nextLv];
    if (belt && highestCleared(S) < belt.reqStage) return false;
  }
  return true;
}

function playerMaxHp(S) {
  const baseHp = calcPlayerMaxHp(
    S.level,
    hasSkill(S, 'staminaTraining'),
    hasSkill(S, 'unstoppable')
  );
  let mult = 1.0;
  const af = CONFIG.abilityFx;
  if (hasAbility(S, 'thickSkin')) mult *= 1 + (af.thickSkinHpPct ?? 0.15);
  if (hasAbility(S, 'titanStature')) mult *= 1 + (af.titanStatureHpPct ?? 0.25);
  if (hasAbility(S, 'dragonbloodVigour')) mult *= 1 + (af.dragonbloodHpPct ?? 0.25);
  if (hasAbility(S, 'ironWill')) mult *= 1 + (af.ironWillHpPct ?? 0.15);
  if (S.level >= 50) mult *= (af.grandmasterHp ?? 1.25);
  return Math.max(100, Math.round(baseHp * mult));
}

function statsFor(S, enemy = null) {
  const a = S.attrs;
  const b = CONFIG.playerBase;
  const f = CONFIG.fx;
  const sf = CONFIG.skillFx;
  const af = CONFIG.abilityFx;

  const pwr = a.power || 0;
  const basePowerDmg =
    (b.damage + pwr * (f.powerFlatPerLvl || 2.5)) *
    Math.pow(f.powerGrowth || 1.08, pwr) *
    Math.pow(f.powerMilestoneMult || 1.25, Math.floor(pwr / 10));

  const levelMult = Math.pow(1.04, Math.max(0, S.level - 1));
  const inWorld = !!(enemy && enemy.world != null);
  const perHandFloor = f.speedFloor || 0.80;
  const attrInterval = Math.max(
    perHandFloor,
    b.attackInterval * Math.pow(f.speedPerLevel || 0.94, a.speed || 0)
  );
  const rawInterval =
    attrInterval *
    (hasSkill(S, 'quickReflexes') ? sf.quickSpeed || 0.85 : 1) *
    (hasSkill(S, 'dualHand') ? sf.dualSpeed || 0.85 : 1) *
    (hasAbility(S, 'quickening') ? af.quickening || 0.92 : 1) *
    (hasAbility(S, 'transcendentHand') ? af.transcendentSpeed || 0.9 : 1);
  const interval = Math.max(perHandFloor, rawInterval);
  const speedOverflowMult =
    rawInterval < perHandFloor
      ? 1 + (perHandFloor / Math.max(0.1, rawInterval) - 1) * (f.speedOverflowDmgCoeff ?? 0.5)
      : 1.0;

  const overchargeMult = hasAbility(S, 'overcharge')
    ? 1 + Math.min(af.overchargeCap || 0.32, (a.defense || 0) * (af.overchargeDefScale || 0.008))
    : 1.0;
  const avgCombo = a.combo > 0 ? f.comboBaseStacks + Math.round(a.combo * 0.25) + (hasSkill(S, 'comboMastery') ? sf.comboMasteryStacks : 0) : (hasSkill(S, 'comboMastery') ? sf.comboMasteryStacks : 0);
  const momentumMult = hasAbility(S, 'momentumSurge')
    ? Math.pow(1 + (af.momentumSurgePer10 || 0.05), Math.floor(avgCombo / 10))
    : 1.0;

  const baseCritMult =
    (b.critMult || 2.0) +
    (f.critDamagePerLevel || 0.05) * (a.critDamage || 0) +
    (hasAbility(S, 'critSurge') ? af.critSurgeMult || 0.15 : 0) +
    (S.level >= 45 ? 0.25 : 0) +
    (hasAbility(S, 'transcendentHand') ? af.transcendentCritDmg || 0.15 : 0);

  const hardGroupBonus = ((CONFIG.hard && CONFIG.hard.groupMasteryCoinPct) || 0.06) * S.hardMastered.size;

  const damage =
    basePowerDmg *
    levelMult *
    speedOverflowMult *
    (hasSkill(S, 'strongerHands') ? sf.strongerDmg : 1) *
    (hasAbility(S, 'ironPalm') ? af.ironPalm : 1) *
    (S.level >= 50 ? af.grandmasterDmg || 1.3 : 1) *
    (S.dragonMastery >= 2 ? 1.45 : S.dragonMastery >= 1 ? 1.25 : 1) *
    (inWorld && hasAbility(S, 'asuraSlayer') ? 1.25 : 1) *
    (inWorld && S.level >= 45 ? 1.3 : 1);

  const critChance = Math.min(
    f.critChanceCap || 0.75,
    Math.max(
      0,
      b.critChance +
        (f.critChancePerLevel || 0.01) * (a.critChance || 0) +
        (hasSkill(S, 'criticalSlaps') ? sf.critSlaps : 0) +
        (hasAbility(S, 'critSurge') ? af.critSurgeChance || 0.06 : 0)
    )
  );

  const critMult = baseCritMult * overchargeMult * momentumMult;
  const comboPer = (f.comboPerStackPerLevel || 0.01) * (a.combo || 0) + (hasSkill(S, 'comboMastery') ? sf.comboMasteryPer : 0);
  const comboMax =
    (a.combo > 0 ? f.comboBaseStacks + Math.round(a.combo * 0.25) : 0) +
    (hasSkill(S, 'comboMastery') ? sf.comboMasteryStacks : 0);

  const coinMult =
    (1 + (f.coinPerLevel || 0.05) * (a.coinMult || 0)) *
    (1 + hardGroupBonus) *
    (hasSkill(S, 'coinMagnet') ? sf.magnetCoins : 1) *
    (hasAbility(S, 'greed') ? af.greed : 1) *
    (hasAbility(S, 'goldenAura') ? af.goldenAura : 1);

  const hitChance = Math.min(
    (f.accuracyCap || 0.95) + (hasAbility(S, 'asuraSlayer') ? af.asuraSlayerAcc || 0.1 : 0),
    (f.accuracyBase || 0.85) + (f.accuracyPerLevel || 0.01) * (a.accuracy || 0) + (hasAbility(S, 'asuraSlayer') ? af.asuraSlayerAcc || 0.1 : 0)
  );

  const bossDmgMult = cappedBossDamageMult(
    (1 + Math.min(f.bossDmgCap || 0.3, (f.bossDmgPerLevel || 0.005) * (a.bossDamage || 0))) *
    (hasAbility(S, 'bossBane') ? af.bossBane : 1)
  );

  const luckChance = Math.min(f.luckChanceCap || 0.25, (f.luckPerLevel || 0.005) * (a.luck || 0));
  const stunChance = Math.min(f.stunChanceCap || 0.25, (f.stunChanceBase || 0.05) + (f.stunChancePerLevel || 0.005) * (a.stun || 0));
  const stunDuration =
    Math.min(f.stunDurCap || 1.4, (f.stunDurBase || 0.5) + (f.stunDurPerLevel || 0.02) * (a.stun || 0)) +
    (hasAbility(S, 'battleFocus') && avgCombo >= 10 ? af.battleFocusStunDur || 0.25 : 0);
  const damageReduction = Math.min(f.defenseCap || 0.4, (f.defensePerLevel || 0.01) * (a.defense || 0));

  return {
    damage,
    interval,
    critChance,
    critMult,
    comboPer,
    comboMax,
    coinMult,
    hitChance,
    bossDmgMult,
    luckChance,
    stunChance,
    stunDuration,
    damageReduction,
  };
}

function cycleInterval(S, enemy = null) {
  const st = statsFor(S, enemy);
  const perHandFloor = CONFIG.fx.speedFloor || 0.80;
  const minCycle = hasSkill(S, 'secondHand') ? perHandFloor / 2 : perHandFloor;
  return Math.max(
    minCycle,
    st.interval / (hasSkill(S, 'secondHand') ? 2 : 1) * (hasSkill(S, 'twinMastery') ? 0.875 : 1)
  );
}

function isColossus(e) {
  if (!e) return false;
  if (e.world != null) return true;
  return (e.idx || 0) >= 34;
}

function theoreticalDPS(S, enemy = null, comboStack = 0) {
  const st = statsFor(S, enemy);
  const sf = CONFIG.skillFx;
  const effHit = enemy ? Math.max(0.05, st.hitChance - (enemy.evasion || 0)) : st.hitChance;
  const comboMult = 1 + Math.min(comboStack, st.comboMax) * st.comboPer;
  const pH = hasSkill(S, 'heavySlap') ? sf.heavyChance : 0;
  let per = st.damage * comboMult * ((1 - pH) * (1 + st.critChance * (st.critMult - 1)) + pH * sf.heavyMult);
  if (hasSkill(S, 'bossHunter') && enemy && enemy.elite) per *= sf.bossMult;
  if (hasSkill(S, 'titanSlayer') && enemy && isColossus(enemy)) per *= sf.titanMult;
  if (enemy && (enemy.elite || enemy.boss)) per *= st.bossDmgMult;
  if (hasSkill(S, 'rapidBarrage')) per *= 1 + (sf.barrageHits * sf.barrageMult) / sf.barrageEvery;
  per *= 1 + st.luckChance * (CONFIG.fx.luckDmgMult - 1);
  // Belt cadence expectations (Yellow x2/5th, Thunderclap x3/8th, Godhand x3/25th, Purple x1.25 boss/elite)
  if (S.level >= 5) per *= 1 + 1 / 5;
  if (hasSkill(S, 'thunderclap')) per *= 1 + ((sf.thunderclapMult || 3) - 1) / (sf.thunderclapEvery || 8);
  if (S.level >= 25 && enemy && (enemy.boss || enemy.elite || enemy.miniBoss || enemy.worldBoss)) per *= 1.25;
  if (S.level >= 40) per *= 1 + 2 / 25;
  if (hasSkill(S, 'echoStrike')) per *= 1 + (1 - pH) * st.critChance * (sf.echoChance || 0.2) * (sf.echoMult || 1);
  return (per * effHit) / cycleInterval(S, enemy);
}

function hardMultsFor(idx, isBoss) {
  const H = CONFIG.hard || {};
  if (typeof idx === 'number' && idx >= 200) {
    return {
      hp: isBoss ? H.worldBossHpMult || 1.65 : H.worldHpMult || 1.55,
      atk: H.worldAtkMult || 1.15,
      dmg: H.worldDmgMult || 1.1,
      interval: H.worldIntervalMult || 0.94,
      bounty: H.worldCoinMult || 4.25,
    };
  }
  const def = ENEMIES[idx];
  if (!def) return { hp: 1, atk: 1, dmg: 1, interval: 1, bounty: 1 };
  const t = hardCampaignTarget(idx, def, ENEMIES[Math.min(idx + 1, 49)]);
  const et = idx > 20 ? Math.min(1, (idx - 20) / 20) : 0;
  const L = (a, b) => a + (b - a) * et;
  return {
    hp: t.hp / def.hp, atk: t.atk / def.atkDmg,
    dmg: L(H.dmgMult || 1, H.dmgMultLate || 1),
    interval: t.interval / def.atkInterval, // single formula in hardCampaignTarget (audit #13)
    bounty: t.bounty / def.bounty, target: t,
  };
}

function overLevelDmgMult(S, idx) {
  const over = Math.max(0, S.level - (idx + 1));
  return 1 + Math.min(1.2, over * 0.08);
}

function simulateFight(S, baseDef, { hard = false, isFrontier = false } = {}) {
  const hm = hard ? hardMultsFor(baseDef.idx, baseDef.boss || baseDef.miniBoss) : null;
  const maxHpE = hm ? Math.round(baseDef.hp * hm.hp) : baseDef.hp;
  const atkIvBase = hm ? Math.round(baseDef.atkInterval * hm.interval * 100) / 100 : baseDef.atkInterval;
  let atkDmgBase = hm ? Math.max(1, Math.round(baseDef.atkDmg * hm.atk)) : baseDef.atkDmg;
  if (baseDef.world == null) atkDmgBase = Math.max(1, Math.round(atkDmgBase * (hard && baseDef.idx < 59 ? campaignAtkMult(baseDef.idx + 1, ENEMIES[baseDef.idx + 1]) : campaignAtkMult(baseDef.idx, baseDef)) * overLevelDmgMult(S, baseDef.idx)));
  const hardDmgMult = hm ? hm.dmg : 1;

  const st = statsFor(S, baseDef);
  const iv = cycleInterval(S, baseDef);
  const pMax = playerMaxHp(S);
  const af = CONFIG.abilityFx;
  const sf = CONFIG.skillFx;
  const healMult = hasAbility(S, 'ironWill') ? 1 + (af.ironWillHealPct || 0.2) : 1.0;

  let eHp = maxHpE;
  let pHp = pMax;
  let t = 0;
  let slapT = 0;
  let eAtkT = atkIvBase;
  let slaps = 0;
  let secondWindUsed = false;
  let invulnT = 0;
  const healUsed = {};
  let shield = 0;
  let lastShieldAt = -99;
  let lastIronResolveAt = -99;
  let lastToughGritAt = -99;
  let lastVampSlapAt = -99;
  let lastLeechAt = -99;
  const bs = CONFIG.bossSpecials?.[baseDef.idx];
  const hb = CONFIG.healBosses?.[baseDef.idx];
  let bs70 = false;
  let bsT = 0;
  let berserk = false;

  const traitE = { idx: baseDef.idx, world: baseDef.world ?? null, hp: maxHpE, maxHp: maxHpE, atkCount: 0 };
  if (baseDef.world == null) initTraitState(traitE); else traitE.trait = null;
  const dt = 0.05;
  const maxTime = fightTimeLimitFor(baseDef, null) || 120; // 30/40/50s fight limits; timeout = defeat
  const dpsAvg = theoreticalDPS(S, baseDef, st.comboMax);
  // Per-slap expected damage (matched to theoreticalDPS * iv)
  const avgSlapDmg = dpsAvg * iv;

  // Approximate slap coin gain from engine formula
  const frontierI = Math.min(49, Math.max(0, S.defeated.size));
  let slapCoinsTotal = 0;
  const slapCapFrac =
    baseDef.world != null
      ? isFrontier
        ? CONFIG.fx.worldSlapFrontierCapFrac ?? 1.75
        : CONFIG.fx.worldSlapCapFrac ?? 1.35
      : baseDef.idx < 10
        ? isFrontier
          ? CONFIG.fx.slapEarlyFrontierCapFrac ?? 2.0
          : CONFIG.fx.slapEarlyCapFrac ?? 1.75
        : baseDef.idx < 30
          ? isFrontier
            ? CONFIG.fx.slapFrontierCapFrac ?? 1.35
            : CONFIG.fx.slapMidCapFrac ?? 0.85
          : isFrontier
            ? CONFIG.fx.slapFrontierCapFrac ?? 1.35
            : CONFIG.fx.slapFightCapFrac ?? 0.85;
  const slapCoinCap = hard ? 0 : Math.round((baseDef.bounty || 0) * slapCapFrac * st.coinMult);

  while (t < maxTime && eHp > 0 && pHp > 0) {
    t += dt;
    if (!berserk && t >= berserkAtFor(baseDef, null)) { // 25/35/45s by tier (audit #3)
      berserk = true;
    }
    if (invulnT > 0) invulnT = Math.max(0, invulnT - dt);
    if (hasSkill(S, 'unstoppable')) {
      pHp = Math.min(pMax, pHp + (sf.regen || 0.0012) * pMax * healMult * dt);
    }

    // Player slap tick
    traitTick(traitE, dt);
    slapT += dt / traitSlapIntervalMult(traitE);
    while (slapT >= iv && eHp > 0) {
      slapT -= iv;
      slaps++;
      let dmg = avgSlapDmg;
      if (S.level >= 35 && eHp / maxHpE < 0.3) dmg *= 1.35;
      else if (hasAbility(S, 'executioner') && eHp / maxHpE <= 0.3) dmg *= af.executionerDmgMult || 1.35;
      if (hasAbility(S, 'toughGrit') && pHp / pMax <= 0.4 && (t - lastToughGritAt) >= (af.toughGritCd || 2.0)) {
        lastToughGritAt = t;
        const leech = Math.min(dmg * (af.toughGritLifesteal || 0.05), pMax * (af.toughGritLeechCap || 0.008)) * healMult;
        pHp = Math.min(pMax, pHp + leech);
      }
      if ((S.attrs.vampirism || 0) > 0 && slaps % 3 === 0 && (t - lastLeechAt) >= (CONFIG.fx.leechCd || 1.5)) {
        lastLeechAt = t;
        const hv = Math.round(pMax * Math.min(CONFIG.fx.leechCap || 0.003, S.attrs.vampirism * (CONFIG.fx.vampPerLevel || 0.00035) * iv) * healMult);
        pHp = Math.min(pMax, pHp + hv);
      }
      if (hasAbility(S, 'vampireSlap') && slaps % 8 === 0 && (t - lastVampSlapAt) >= (af.vampCd || 2.5)) {
        lastVampSlapAt = t;
        pHp = Math.min(pMax, pHp + Math.max(10, Math.round(pMax * (af.vampHealPct || 0.006) * healMult)));
      }
      if (hasSkill(S, 'kineticShield') && slaps % 10 === 0 && (t - lastShieldAt) >= (sf.shieldCd || 12)) {
        lastShieldAt = t;
        shield = Math.min(pMax * (sf.shieldMax || 0.08), shield + pMax * (sf.shieldAmt || 0.06));
      }
      if (hasAbility(S, 'ironResolve') && slaps % 20 === 0 && (t - lastIronResolveAt) >= (af.ironResolveCd || 15)) {
        lastIronResolveAt = t;
        shield = Math.min(pMax * (sf.shieldMax || 0.08), shield + pMax * (af.ironResolveShieldPct || 0.06));
      }
      if (traitE.trait && traitSlapGate(traitE, {}).blocked) { dmg = 0; }
      dmg *= traitDamageMult(traitE, {});
      const hpBefore = eHp;
      eHp -= dmg;
      if (dmg > 0) pHp -= Math.min(traitReflect(traitE, dmg, pMax), Math.max(0, pHp - 1));
      traitE.hp = eHp; traitCheckEnrage(traitE);
      if (!hard && slapCoinsTotal < slapCoinCap) {
        const sc = calculateSlapCoins({
          stageBounty: baseDef.bounty,
          slapDamage: Math.min(dmg, Math.max(0, hpBefore)),
          enemyMaxHP: maxHpE,
          coinMult: st.coinMult,
        });
        slapCoinsTotal = Math.min(slapCoinCap, slapCoinsTotal + traitStealCoins(traitE, sc).kept);
      }
      // Multi-phase heal boss check
      if (hb && hb.at && eHp > 0) {
        const frac = eHp / Math.max(1, maxHpE);
        const cut = (S.level >= 25 ? 0.3 : 0) + (hasAbility(S, 'sovereignsGuard') ? 0.2 : 0);
        for (const th of hb.at) {
          if (frac <= th && !healUsed[th]) {
            healUsed[th] = 1;
            eHp = Math.min(maxHpE, eHp + maxHpE * hb.pct * (1 - cut));
          }
        }
      }
    }

    if (eHp <= 0) break;

    // Enemy attack tick
    const enr = baseDef.boss && eHp <= maxHpE * 0.4;
    const curEIv = atkIvBase * (enr ? 0.8 : 1) * (berserk ? 0.75 : 1) * traitIntervalMult(traitE);
    eAtkT -= dt;
    if (eAtkT <= 0) {
      eAtkT = curEIv;
      traitE.atkCount += 1; traitOnEnemyAttack(traitE);
      const cbChance = hasSkill(S, 'deflect')
        ? hasSkill(S, 'ironStance3')
          ? (sf.counterBlockChanceIS3 || 0.25)
          : hasSkill(S, 'ironStance1')
            ? (sf.counterBlockChanceIS1 || 0.18)
            : (sf.counterBlockChance || 0.12)
        : 0;
      // Expected enemy attack mitigated by counter-block
      let dmg = atkDmgBase * (enr ? 1.1 : 1) * (berserk ? 2 : 1) * hardDmgMult * (1 - cbChance) * traitAtkMult(traitE);
      dmg += traitFlurryExtra(traitE, atkDmgBase);
      if (traitE.trait === 'counter') dmg += atkDmgBase * 0.6 * Math.min(1, 0.35 / iv); // expected counter
      if (invulnT > 0) dmg = 0;
      else {
        let dr = st.damageReduction;
        if (hasAbility(S, 'toughGrit') || S.level >= 30) {
          if (pHp / pMax <= 0.4) dr = 1 - (1 - dr) * (S.level >= 30 ? 0.85 : 0.8);
        }
        if (hasAbility(S, 'thickSkin')) dr = 1 - (1 - dr) * 0.9;
        dr = Math.min(0.45, dr);
        dmg = Math.max(1, dmg * (1 - dr));
        if (shield > 0) {
          const abs = Math.min(shield, dmg);
          shield -= abs;
          dmg -= abs;
        }
      }
      if (pHp - dmg <= 0 && S.level >= 15 && !secondWindUsed) {
        secondWindUsed = true;
        pHp = Math.ceil(pMax * 0.3);
        invulnT = 1.5;
      } else {
        pHp = Math.max(0, pHp - dmg);
      }
    }

    // Boss special average pressure (simplified deterministic check)
    if (bs && baseDef.boss) {
      if (!bs70 && (eHp <= maxHpE * 0.7 || t >= 6)) {
        bs70 = true;
        bsT = hard ? 8 : 9;
      } else if (bs70) {
        bsT -= dt;
      }
    }
  }

  const win = eHp <= 0;
  let bonus = 0;
  if (win) {
    if (hard) {
      bonus = Math.round((baseDef.world != null ? ((CONFIG.hard && CONFIG.hard.worldCoinMult) || 4.25) : (hm.bounty || 1)) * baseDef.bounty * st.coinMult);
      if (baseDef.world == null && baseDef.idx <= frontierI - 6) {
        bonus = Math.max(1, Math.round(bonus * Math.max(0.4, 1 - 0.1 * (frontierI - 5 - baseDef.idx))));
      }
    } else {
      bonus = Math.round(baseDef.bounty * st.coinMult);
      if (baseDef.world == null && baseDef.idx <= frontierI - 6) {
        bonus = Math.max(1, Math.round(bonus * Math.max(0.4, 1 - 0.1 * (frontierI - 5 - baseDef.idx))));
      }
      if (hasSkill(S, 'goldenTouch') && (baseDef.boss || baseDef.elite)) bonus = Math.round(bonus * 1.25);
    }
  } else if (!hard) {
    slapCoinsTotal = Math.min(slapCoinsTotal, Math.floor((baseDef.bounty || 0) * 0.4 * st.coinMult));
  }

  const totalCoins = slapCoinsTotal + bonus + (win && !hard ? traitHoardDrop(traitE) : 0);
  const fightDur = t + 1.5; // +~1.5s spawn/end overhead
  return {
    win,
    ttk: t,
    hpLeftFrac: pHp / pMax,
    enemyHpLeftFrac: Math.max(0, eHp / Math.max(1, maxHpE)),
    dpsAvg,
    coins: totalCoins,
    coinsPerSec: totalCoins / fightDur,
  };
}

function hardUnlocked(S, idx) {
  const g = Math.floor(idx / 5);
  for (let k = 0; k < 5; k++) if (!S.defeated.has(g * 5 + k)) return false;
  return true;
}

function effectiveSurvival(S, baseDef = null) {
  const pMax = playerMaxHp(S);
  const st = statsFor(S, baseDef);
  let dr = st.damageReduction;
  if (hasAbility(S, 'thickSkin')) dr = 1 - (1 - dr) * 0.9;
  dr = Math.min(0.45, dr);
  const vampFactor = 1 + (S.attrs.vampirism || 0) * 0.015;
  return (pMax / Math.max(0.55, 1 - dr)) * vampFactor;
}

function greedyUpgrade(S, targetEnemy, opts = {}) {
  const levelCostFn = opts.levelCostFn || getLevelUpCost;
  let bought = true;
  while (bought) {
    bought = false;
    const scoreOf = () => {
      const d = theoreticalDPS(S, targetEnemy, 4);
      const surv = effectiveSurvival(S, targetEnemy);
      const cMult = statsFor(S, targetEnemy).coinMult;
      return d * Math.pow(surv, 0.55) * Math.pow(cMult, 0.85);
    };
    const curScore = scoreOf();
    let bestOpt = null;
    let bestRatio = 0;

    // 1. Level up
    if (canBuyLevel(S, opts)) {
      const c = levelCostFn(S.level);
      if (c <= S.coins) {
        S.level++;
        const r = (scoreOf() - curScore) / c;
        S.level--;
        if (r > bestRatio) {
          bestRatio = r;
          bestOpt = { kind: 'level', cost: c };
        }
      }
    }

    // 2. Attributes
    for (const k of CONFIG.attrOrder) {
      const maxL = CONFIG.attrs[k].maxLevel || 999;
      if ((S.attrs[k] || 0) >= maxL) continue;
      const c = calcAttrCost(k, S.attrs[k] || 0);
      if (c > S.coins) continue;
      S.attrs[k]++;
      const r = (scoreOf() - curScore) / c;
      S.attrs[k]--;
      if (r > bestRatio) {
        bestRatio = r;
        bestOpt = { kind: 'attr', key: k, cost: c };
      }
    }

    // 3. Skills
    for (const sk of CONFIG.skills) {
      if (S.skills.has(sk.id)) continue;
      if (sk.prereq && !S.skills.has(sk.prereq)) continue;
      if (sk.id === 'secondHand') continue; // gifted on stage 5
      if (sk.cost > S.coins) continue;
      S.skills.add(sk.id);
      let r = (scoreOf() - curScore) / Math.max(1, sk.cost);
      S.skills.delete(sk.id);
      if (sk.id === 'deflect' || sk.id === 'kineticShield' || sk.id === 'aegisBulwark') r = Math.max(r, 1e-6);
      if (r > bestRatio) {
        bestRatio = r;
        bestOpt = { kind: 'skill', id: sk.id, cost: sk.cost };
      }
    }

    if (bestOpt) {
      S.coins -= bestOpt.cost;
      if (bestOpt.kind === 'level') S.level++;
      else if (bestOpt.kind === 'attr') S.attrs[bestOpt.key]++;
      else if (bestOpt.kind === 'skill') S.skills.add(bestOpt.id);
      bought = true;
    }
  }
}

function bestFarmStage(S, enemies, worldDefFn) {
  let best = null;
  for (const idx of S.defeated) {
    if (idx < 0 || idx >= 60) continue;
    const e = enemies[idx];
    const rN = simulateFight(S, e, { hard: false, isFrontier: false });
    if (rN.win && (!best || rN.coinsPerSec > best.coinsPerSec)) {
      best = { idx, hard: false, coins: rN.coins, coinsPerSec: rN.coinsPerSec };
    }
    if (hardUnlocked(S, idx)) {
      const rH = simulateFight(S, e, { hard: true, isFrontier: false });
      if (rH.win && (!best || rH.coinsPerSec > best.coinsPerSec)) {
        best = { idx, hard: true, coins: rH.coins, coinsPerSec: rH.coinsPerSec };
      }
    }
  }
  for (let w = 0; w < 2; w++) {
    for (const s of S.worldsDefeated[w]) {
      const we = worldDefFn(w, s);
      const rW = simulateFight(S, we, { hard: false, isFrontier: false });
      if (rW.win && (!best || rW.coinsPerSec > best.coinsPerSec)) {
        best = { world: w, slot: s, hard: false, coins: rW.coins, coinsPerSec: rW.coinsPerSec };
      }
    }
  }
  return best;
}

export function runSim(opts = {}) {
  const enemies = opts.enemies || ALL_ENEMIES;
  const worldDefFn = opts.worldDefFn || worldEnemyDef;
  const S = makeState();
  const rows = [];
  const bandFarms = { '1-5': 0, '6-10': 0, '11-20': 0, '21-30': 0, '31-40': 0, '41-50': 0, '51-60': 0 };

  for (let i = 0; i < 60; i++) {
    const e = enemies[i];
    let farms = 0;
    let res = simulateFight(S, e, { hard: false, isFrontier: true });

    while (!res.win && farms < (opts.campaignFarmCap ?? 250)) {
      const farm = bestFarmStage(S, enemies, worldDefFn);
      if (!farm) {
        S.coins += res.coins;
      } else {
        S.coins += farm.coins;
      }
      farms++;
      greedyUpgrade(S, e, opts);
      res = simulateFight(S, e, { hard: false, isFrontier: true });
    }

    const bKey =
      i < 5 ? '1-5' : i < 10 ? '6-10' : i < 20 ? '11-20' : i < 30 ? '21-30' : i < 40 ? '31-40' : i < 50 ? '41-50' : '51-60';
    bandFarms[bKey] += farms;

    rows.push({
      stage: i + 1,
      name: e.name,
      hp: e.hp,
      atk: e.atkDmg,
      win: res.win,
      ttk: res.ttk,
      hpLeftPct: Math.round(res.hpLeftFrac * 100),
      enemyHpLeftPct: Math.round((res.enemyHpLeftFrac || 0) * 100),
      farms,
      lv: S.level,
      pwr: S.attrs.power,
    });

    if (res.win) {
      S.defeated.add(i);
      S.coins += res.coins;
      if (i === 4) S.skills.add('secondHand');
      if (i === 59) S.dragonMastery = 1;
      const ch = CONFIG.firstClearChests?.[i];
      if (ch && ch.coins) S.coins += ch.coins;
      const gg = Math.floor(i / 5);
      if (hardUnlocked(S, i) && !S.groupRewards.has(gg)) {
        S.groupRewards.add(gg);
        let sum = 0;
        for (let k = 0; k < 5; k++) sum += enemies[gg * 5 + k].bounty || 0;
        S.coins += sum;
      }
      greedyUpgrade(S, enemies[Math.min(59, i + 1)], opts);
    } else {
      break;
    }
  }

  // Worlds (Asura + Shadow) after completing campaign
  const worldRows = [];
  if (S.defeated.has(59)) {
    let worldBlocked = false;
    for (let w = 0; w < 2 && !worldBlocked; w++) {
      for (let s = 0; s < 6; s++) {
        const we = worldDefFn(w, s);
        let farms = 0;
        let res = simulateFight(S, we, { hard: false, isFrontier: true });
        while (!res.win && farms < (opts.worldFarmCap ?? 120)) {
          const farm = bestFarmStage(S, enemies, worldDefFn);
          S.coins += farm ? farm.coins : res.coins;
          farms++;
          greedyUpgrade(S, we, opts);
          res = simulateFight(S, we, { hard: false, isFrontier: true });
        }
        worldRows.push({
          stage: `W${w + 1}-${s + 1}`,
          name: we.name,
          hp: we.hp,
          atk: we.atkDmg,
          win: res.win,
          ttk: res.ttk,
          hpLeftPct: Math.round(res.hpLeftFrac * 100),
          enemyHpLeftPct: Math.round((res.enemyHpLeftFrac || 0) * 100),
          farms,
          lv: S.level,
          pwr: S.attrs.power,
        });
        if (res.win) {
          S.worldsDefeated[w].push(s);
          S.coins += res.coins;
          if (w === 0 && s === 5) S.dragonMastery = 2;
          greedyUpgrade(S, we, opts);
        } else {
          worldBlocked = true;
          break;
        }
      }
    }
  }

  return { rows, bandFarms, worldRows, finalState: S };
}


// A green sim run must mean every campaign stage AND every world stage
// cleared inside the farm caps. Anything else is a failure (exit 1).
// Campaign failures are reported as a campaign wall. World failures are
// reported separately as a world wall / sim gap: this simulator does not
// model World Arts, Relics, premium skins, active Specials, finishers or
// prestige, all of which a real post-Dragon player can bring, so an
// unbeaten world stage here is not by itself proof of a live-game wall —
// but it is also never a pass.
export function assessSim(out) {
  const rows = (out && out.rows) || [];
  const worldRows = (out && out.worldRows) || [];
  const campaignFailures = rows.filter((r) => !r.win);
  const campaignMissing = Math.max(0, 60 - rows.length);
  const worldFailures = worldRows.filter((r) => !r.win);
  const worldMissing = Math.max(0, 12 - worldRows.length);
  const ok = campaignFailures.length === 0 && campaignMissing === 0
    && worldFailures.length === 0 && worldMissing === 0;
  let classification = 'ALL CLEAR';
  if (campaignFailures.length || campaignMissing) classification = 'CAMPAIGN WALL';
  else if (worldFailures.length || worldMissing) classification = 'WORLD WALL / SIM GAP';
  return {
    ok,
    exitCode: ok ? 0 : 1,
    classification,
    campaignFailures,
    campaignMissing,
    worldFailures,
    worldMissing,
  };
}

if (isDirectRun) {
  const out = runSim();
  const fmtS = (v) => (v >= 1e12 ? (v / 1e12).toFixed(2) + 'T' : v >= 1e9 ? (v / 1e9).toFixed(2) + 'B' : v >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : v >= 1e3 ? (v / 1e3).toFixed(1) + 'K' : String(v));
  console.log(`Sim mode: ${withBeltGates ? 'WITH BELT GATES' : 'NO BELT GATES (live runtime)'}`);
  console.log('Stage | Enemy                | HP        | ATK    | Win | TTK   | HP% | Farms | LV | PWR');
  for (const r of out.rows) {
    if (verbose || [1,2,3,5,6,10,11,15,20,25,26,30,35,36,40,43,45,46,49,50].includes(r.stage) || !r.win || r.farms >= 10) {
      console.log(
        `${String(r.stage).padStart(5)} | ${r.name.padEnd(20)} | ${fmtS(r.hp).padStart(9)} | ${fmtS(r.atk).padStart(6)} | ${r.win ? 'YES' : ' NO'} | ${r.ttk.toFixed(1).padStart(4)}s | ${String(r.hpLeftPct).padStart(3)}% | ${String(r.farms).padStart(5)} | ${String(r.lv).padStart(2)} | ${String(r.pwr).padStart(3)}`
      );
    }
  }
  console.log('\nBand Farm Fights:', out.bandFarms);
  console.log('5-Stage Band Summary:');
  const bands5 = [[1,5],[6,10],[11,15],[16,20],[21,25],[26,30],[31,35],[36,40],[41,45],[46,50],[51,55],[56,60]];
  for (const [a, b] of bands5) {
    const slice = out.rows.filter((r) => r.stage >= a && r.stage <= b);
    if (!slice.length) continue;
    const avgTtk = slice.reduce((s, r) => s + r.ttk, 0) / slice.length;
    const minHp = Math.min(...slice.map((r) => r.hpLeftPct));
    const maxHp = Math.max(...slice.map((r) => r.hpLeftPct));
    const farms = slice.reduce((s, r) => s + r.farms, 0);
    const wins = slice.filter((r) => r.win).length;
    console.log(`  ${String(a).padStart(2)}-${String(b).padStart(2)}: wins=${wins}/${slice.length}, TTK=${avgTtk.toFixed(1)}s, HPleft=${minHp}-${maxHp}%, farms=${farms}`);
  }
  if (out.worldRows.length) {
    console.log('\nWorlds:');
    for (const r of out.worldRows) {
      console.log(
        `${r.stage.padStart(5)} | ${r.name.padEnd(20)} | ${fmtS(r.hp).padStart(9)} | ${fmtS(r.atk).padStart(6)} | ${r.win ? 'YES' : ' NO'} | ${r.ttk.toFixed(1).padStart(4)}s | ${String(r.hpLeftPct).padStart(3)}% | ${String(r.farms).padStart(5)} | ${String(r.lv).padStart(2)} | ${String(r.pwr).padStart(3)}`
      );
    }
  }
  const verdict = assessSim(out);
  console.log('\nSIM VERDICT: ' + verdict.classification);
  for (const r of verdict.campaignFailures) {
    console.log(`  CAMPAIGN WALL: stage ${r.stage} ${r.name} unbeaten after ${r.farms} farm fights (enemy HP left ${r.enemyHpLeftPct ?? '?'}%).`);
  }
  if (verdict.campaignMissing) console.log(`  CAMPAIGN WALL: ${verdict.campaignMissing} campaign stage(s) never reached.`);
  for (const r of verdict.worldFailures) {
    console.log(`  WORLD WALL / SIM GAP: ${r.stage} ${r.name} unbeaten after ${r.farms} farm fights (enemy HP left ${r.enemyHpLeftPct ?? '?'}%). Sim omits Arts/Relics/skins/active Specials/finishers/prestige, so this is not proof of a live wall — but it is not a pass.`);
  }
  if (!verdict.campaignFailures.length && !verdict.campaignMissing && verdict.worldMissing) {
    console.log(`  WORLD WALL / SIM GAP: ${verdict.worldMissing} world stage(s) never reached.`);
  }
  if (verdict.ok) console.log('  All 60 campaign + 12 world stages cleared inside the farm caps.');
  process.exitCode = verdict.exitCode;
}
