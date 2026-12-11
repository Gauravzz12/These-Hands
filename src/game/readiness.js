// Pure progression readiness, upgrade impact deltas, next-goal banner, and honest defeat coaching.
// Zero DOM dependencies so gameEngine.js and Node tests share identical math.

export function computeStageReadiness({
  dps = 1,
  playerHp = 100,
  damageReduction = 0,
  enemyHp = 100,
  enemyAtk = 10,
  enemyInterval = 2,
  targetTtk = 22,
} = {}) {
  const safeDps = Math.max(1, dps);
  const safeHp = Math.max(1, enemyHp);
  const ttk = safeHp / safeDps;

  const effDr = Math.min(0.45, Math.max(0, damageReduction || 0));
  const eAtk = Math.max(1, enemyAtk * (1 - effDr));
  const eDps = eAtk / Math.max(0.4, enemyInterval || 2);
  const survivalSec = playerHp / Math.max(0.5, eDps);

  // Needed DPS scales so clear fits comfortably inside ~targetTtk AND beats enemy survival clock with ~15% buffer
  const neededForClock = safeHp / Math.max(6, survivalSec * 0.85);
  const neededForTtk = safeHp / Math.max(6, targetTtk);
  const neededDps = Math.max(neededForClock, neededForTtk);

  const ratio = safeDps / Math.max(1, neededDps);
  const pct = Math.max(1, Math.min(999, Math.round(ratio * 100)));

  // Difficulty label bands on ratio = player DPS / needed DPS (needed = kill
  // inside targetTtk AND inside the survival clock with buffer, so survival
  // is already baked into the ratio). 100% = exactly enough DPS.
  //   Easy       >= 1.00  enough DPS, comfortable clear
  //   Hard       >= 0.72  close — winnable with effort (old TOUGH band)
  //   Insane     >= 0.45  needs ~1.4-2.2x more DPS
  //   Impossible >= 0.25  needs ~2.2-4x more DPS
  //   Miracle    <  0.25  needs >4x more DPS
  const difficulty =
    ratio >= 1.0 ? { tier: 'easy', dot: '🟢', label: 'EASY' }
    : ratio >= 0.72 ? { tier: 'hard', dot: '🟡', label: 'HARD' }
    : ratio >= 0.45 ? { tier: 'insane', dot: '🟠', label: 'INSANE' }
    : ratio >= 0.25 ? { tier: 'impossible', dot: '🔴', label: 'IMPOSSIBLE' }
    : { tier: 'miracle', dot: '🟣', label: 'MIRACLE' };

  return {
    ...difficulty,
    pct,
    ratio,
    ttk,
    neededDps,
    shortfallPct: ratio >= 1 ? 0 : Math.max(1, Math.round((1 - Math.min(0.99, ratio)) * 100)),
  };
}

export function computeNextGoal({
  currentCoins = 0,
  frontierBounty = 50,
  nextTargetName = 'Level Up',
  nextCost = 100,
  dpsDeltaPct = 0,
  ehpDeltaPct = 0,
  readiness = null,
} = {}) {
  const deficit = Math.max(0, nextCost - currentCoins);
  const estIncomePerFight = Math.max(1, frontierBounty * 1.15);
  const fightsNeeded = deficit <= 0 ? 0 : Math.max(1, Math.ceil(deficit / estIncomePerFight));

  let impactLabel = '';
  if (dpsDeltaPct >= 0.1) impactLabel = `+${dpsDeltaPct.toFixed(1)}% DPS`;
  else if (ehpDeltaPct >= 0.1) impactLabel = `+${ehpDeltaPct.toFixed(1)}% SURVIVAL`;

  return {
    readyNow: deficit <= 0,
    fightsNeeded,
    nextTargetName,
    nextCost,
    impactLabel,
    readiness,
  };
}

export function computeDefeatCoaching({
  dps = 1,
  playerHp = 100,
  damageReduction = 0,
  enemyHp = 100,
  enemyMaxHp = 100,
  enemyAtk = 10,
  enemyInterval = 2,
  farmStageIdx = 0,
  farmStageName = 'Stage',
  farmBounty = 50,
  cheapestUpgradeCost = 200,
  currentCoins = 0,
  hasStarterBundle = false,
} = {}) {
  const r = computeStageReadiness({ dps, playerHp, damageReduction, enemyHp: enemyMaxHp, enemyAtk, enemyInterval });
  const hpLeftPct = Math.min(100, Math.max(1, Math.ceil((Math.max(1, enemyHp) / Math.max(1, enemyMaxHp)) * 100)));
  const deficit = Math.max(0, cheapestUpgradeCost - currentCoins);
  const fightsNeeded = deficit <= 0 ? 1 : Math.min(25, Math.max(1, Math.ceil(deficit / Math.max(1, farmBounty * 1.1))));

  const dpsGap = Math.max(0, Math.round(r.neededDps - dps));
  const headline = dpsGap > 0
    ? `${r.label} fight (${Math.round(dps)} vs ~${Math.round(r.neededDps)} DPS needed)`
    : `Foe survived with ${hpLeftPct}% HP left — boost burst or defense`;

  return {
    headline,
    readiness: r,
    levers: [
      {
        kind: 'grind',
        label: `Grind #${farmStageIdx + 1} ${farmStageName} (~${fightsNeeded} fight${fightsNeeded === 1 ? '' : 's'})`,
      },
      {
        kind: 'ad',
        label: hpLeftPct <= 10 ? 'Watch Ad to Close-Revive at 50% HP (boss ≤10% HP)' : 'Watch Ad for 2× Damage boost',
      },
      {
        kind: 'iap',
        label: hasStarterBundle ? 'Upgrade Skills / Gems in Shop' : 'Grab Starter Bundle (+Coins & Iron Hand)',
      },
    ],
  };
}
