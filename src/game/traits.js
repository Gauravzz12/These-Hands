// Early-game enemy traits (stages 3-15 prototype, 2026-12-14).
// Auto-slap stays the default: counterplay is specials timing, Guard,
// build/upgrade choices and finisher timing -- not tap timing.
// Pure logic only; gameEngine.js owns banners/floaters/damage application.
// Traits apply to campaign fights only (not worlds/modes): callers gate on
// e.world == null && !G.fightMode before consulting this module.

export const TRAITS = {
  2:  { id: 'dodge',         icon: '[[ico:cyclone]]', name: 'SQUEAKY DODGE',   intel: 'Dodges every 3rd slap — perfect/crit always lands.' },
  3:  { id: 'shielded',      icon: '[[ico:shield]]', name: 'SHIELDED',        intel: 'Shield blocks slaps — vulnerable 2.5s after he attacks. Specials bypass.' },
  4:  { id: 'thorns',        icon: '[[ico:cactus]]', name: 'THORNS',          intel: 'Reflects 8% of slap damage back at you.' },
  5:  { id: 'counter',       icon: '[[ico:back]]', name: 'COUNTER',         intel: 'Slapping his wind-up triggers a counter hit. Guard/stun him.' },
  6:  { id: 'mirror',        icon: '[[ico:mirror]]', name: 'MIRROR',          intel: 'Every 5th slap mirrors back as healing — perfect/crit/specials bypass.' },
  7:  { id: 'honk',          icon: '[[ico:mega]]', name: 'HONK BLAST',      intel: 'Honks every 6s: slaps slow 30% for 2s. Enrages under 30% HP.' },
  8:  { id: 'hoarder',       icon: '[[ico:raccoon]]', name: 'HOARDER',         intel: 'Steals half your slap coins — drops 2× the loot when beaten.' },
  9:  { id: 'bananaPeel',    icon: '[[ico:banana]]', name: 'BANANA PEEL',     intel: 'Peel every 7s: next slap slips. Guard/perfect/Special clears.' },
  10: { id: 'armored',       icon: '[[ico:arm]]', name: 'ARMORED',         intel: 'Slaps deal −35%. Perfect/crit/specials hit full.' },
  11: { id: 'grappler',      icon: '[[ico:wrestle]]', name: 'GRAPPLER',        intel: 'Grabs a hand for 3s — slaps slow down. Stun breaks the grip.' },
  12: { id: 'flurry',        icon: '[[ico:glove]]', name: 'FLURRY',          intel: 'Regularly strikes twice in one swing. Guard the combo.' },
  13: { id: 'counterStance', icon: '[[ico:brick]]', name: 'COUNTER-STANCE',  intel: 'Blocks in stance — perfect/crit breaks it for good.' },
  14: { id: 'immovable',     icon: '[[ico:moai]]', name: 'IMMOVABLE',       intel: 'Combo builds half as fast against him.' },
};

export function traitForIdx(idx) {
  return TRAITS[idx] || null;
}

export function initTraitState(e) {
  const t = e && e.world == null ? traitForIdx(e.idx) : null;
  e.trait = t ? t.id : null;
  e.traitSlaps = 0;        // primary slaps seen (dodge/mirror cadence)
  e.traitVulnT = 0;        // shielded/counterStance vulnerable window
  e.traitStolen = 0;       // hoarder coin pool
  e.traitEnraged = false;  // enrage latch (banner once)
  e.traitLockT = 0;        // grappler hand-lock remaining
  e.traitLockCd = 0;       // grappler re-grab cooldown
  e.traitCounterCycle = -1; // goblin counter: enemy atkCount already countered
  e.traitPeelArmed = false; // banana peel waiting on the floor
  e.traitPeelCd = 5;        // first peel after 5s, then every 7s
  e.traitHonkCd = 4;        // first honk after 4s, then every 6s
  e.traitStanceBroken = false;
  return e.trait;
}

// Gate for a primary slap, consulted after the crit roll. A perfect
// manual slap counts like a crit for these gates only -- no crit damage,
// no crit stats/effects (crit chance base is 0; timing is the counterplay).
// Specials/barrage never call this -- they bypass traits by design.
// Returns { blocked, label } ; mutates cadence counters.
export function traitSlapGate(e, { crit = false, stunned = false, guard = false, perfect = false } = {}) {
  if (!e || !e.trait) return { blocked: false };
  if (e.trait === 'bananaPeel' && e.traitPeelArmed) {
    e.traitPeelArmed = false;
    e.traitPeelCd = 7;
    if (guard || perfect || crit || stunned) return { blocked: false, peelCleared: true };
    return { blocked: true, label: 'SLIPPED! [[ico:banana]]', peelSlip: true };
  }
  e.traitSlaps = (e.traitSlaps || 0) + 1;
  switch (e.trait) {
    case 'dodge':
      if (e.traitSlaps % 3 === 0 && !crit && !perfect && !stunned) return { blocked: true, label: 'DODGED!' };
      break;
    case 'mirror':
      if (e.traitSlaps % 5 === 0 && !crit && !perfect && !stunned) return { blocked: true, label: 'MIRRORED!', mirrorHealFrac: 0.5 };
      break;
    case 'shielded':
      if ((e.traitVulnT || 0) <= 0 && !stunned) return { blocked: true, label: 'BLOCKED!' };
      break;
    case 'counterStance':
      if ((crit || perfect) && !e.traitStanceBroken) { e.traitStanceBroken = true; return { blocked: false, stanceBroken: true }; }
      if (!e.traitStanceBroken && (e.traitVulnT || 0) <= 0 && !stunned) return { blocked: true, label: 'STANCE BLOCK!' };
      break;
  }
  return { blocked: false };
}

// Damage multiplier for a landed primary slap.
export function traitDamageMult(e, { crit = false, perfect = false } = {}) {
  if (e && e.trait === 'armored' && !crit && !perfect) return 0.65;
  return 1;
}

// Thorns reflect for a landed slap; capped so it can never one-shot.
export function traitReflect(e, damage, playerMaxHp) {
  if (!e || e.trait !== 'thorns' || damage <= 0) return 0;
  return Math.min(Math.round(damage * 0.08), Math.round(playerMaxHp * 0.04));
}

// Goblin counter: slap landed during his wind-up (enemyAtkT <= window),
// once per enemy attack cycle. Returns counter damage or 0.
export function traitCounterDamage(e, enemyAtkT, atkDmg) {
  if (!e || e.trait !== 'counter') return 0;
  if (enemyAtkT > 0.35) return 0;
  const cycle = e.atkCount || 0;
  if (e.traitCounterCycle === cycle) return 0;
  e.traitCounterCycle = cycle;
  return Math.max(1, Math.round(atkDmg * 0.6));
}

// Hoarder: split slap-coin gain into kept vs stolen.
export function traitStealCoins(e, gain) {
  if (!e || e.trait !== 'hoarder' || gain <= 0) return { kept: gain, stolen: 0 };
  const stolen = Math.floor(gain / 2);
  e.traitStolen = (e.traitStolen || 0) + stolen;
  return { kept: gain - stolen, stolen };
}

export function traitHoardDrop(e) {
  if (!e || e.trait !== 'hoarder') return 0;
  return (e.traitStolen || 0) * 2;
}

// Enrage latch: true only on the crossing slap (banner once).
export function traitCheckEnrage(e) {
  if (!e || (e.trait !== 'enrage' && e.trait !== 'honk') || e.traitEnraged) return false;
  if (e.hp > 0 && e.hp <= e.maxHp * 0.30) { e.traitEnraged = true; return true; }
  return false;
}

export function traitAtkMult(e) {
  return e && (e.trait === 'enrage' || e.trait === 'honk') && e.traitEnraged ? 1.4 : 1;
}

export function traitIntervalMult(e) {
  return e && (e.trait === 'enrage' || e.trait === 'honk') && e.traitEnraged ? 1 / 1.4 : 1;
}

// Flurry: extra strike on attacks 2, 5, 8... (every 3rd attack is the
// group signature, so flurry rides the normal swings between them).
export function traitFlurryExtra(e, atkDmg) {
  if (!e || e.trait !== 'flurry') return 0;
  return (e.atkCount || 0) % 3 === 2
    ? Math.max(1, Math.round(atkDmg * 0.6)) : 0;
}

// Called when the enemy's attack resolves: opens shield/stance windows,
// grappler may grab. Returns 'grab' when a hand lock starts.
export function traitOnEnemyAttack(e) {
  if (!e || !e.trait) return null;
  if (e.trait === 'shielded') e.traitVulnT = 2.5;
  if (e.trait === 'counterStance') e.traitVulnT = 2.0;
  if (e.trait === 'grappler' && (e.traitLockCd || 0) <= 0 && (e.traitLockT || 0) <= 0) {
    e.traitLockT = 3;
    e.traitLockCd = 8;
    return 'grab';
  }
  return null;
}

// Returns timed trait events for the engine to present: 'peel' | 'honk'.
export function traitTick(e, dt) {
  const events = [];
  if (!e || !e.trait) return events;
  if (e.traitVulnT > 0) e.traitVulnT = Math.max(0, e.traitVulnT - dt);
  if (e.traitLockT > 0) e.traitLockT = Math.max(0, e.traitLockT - dt);
  if (e.traitLockCd > 0) e.traitLockCd = Math.max(0, e.traitLockCd - dt);
  if (e.trait === 'bananaPeel' && !e.traitPeelArmed && (e.stunT || 0) <= 0) {
    e.traitPeelCd -= dt;
    if (e.traitPeelCd <= 0) { e.traitPeelArmed = true; events.push('peel'); }
  }
  if (e.trait === 'honk' && (e.stunT || 0) <= 0) {
    e.traitHonkCd -= dt;
    if (e.traitHonkCd <= 0) { e.traitHonkCd = 6; events.push('honk'); }
  }
  return events;
}

// Slap-interval multiplier while grappled (one hand held).
export function traitSlapIntervalMult(e) {
  return e && e.trait === 'grappler' && (e.traitLockT || 0) > 0 ? 1.8 : 1;
}

// Combo gain per landed slap (Immovable: every 2nd slap only).
export function traitComboGain(e, landedSlaps) {
  if (e && e.trait === 'immovable') return landedSlaps % 2 === 0 ? 1 : 0;
  return 1;
}
