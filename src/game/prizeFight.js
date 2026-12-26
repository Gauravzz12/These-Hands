// Prize Fight: Push-Your-Luck Escalation Ladder (pure logic, zero DOM).
import { normalizeOpponentPool } from './challenges.js';

export const PRIZE_BOONS = [
  { id: 'ironWraps', short: '+18% damage', icon: '[[ico:glove]]', img: '/icons/buff-loadedWraps.webp', name: 'IRON WRAPS', desc: '+18% slap damage for this run (stacks).', stack: true },
  { id: 'cornerShield', short: '25% shield / floor', icon: '[[ico:shield]]', img: '/icons/buff-towel.webp', name: 'CORNER SHIELD', desc: 'Start every floor with a 25% Max HP shield.', once: true },
  { id: 'vampTape', short: 'Heal 2% / 6 slaps', icon: '[[ico:drop]]', img: '/icons/buff-tonic.webp', name: 'VAMPIRIC TAPE', desc: 'Heal 2% Max HP every 6th primary slap.', once: true },
  { id: 'critOil', short: '+12% crit, +25% crit dmg', icon: '[[ico:bolt]]', img: '/icons/buff-heavyHands.webp', name: 'CRIT OIL', desc: '+12% Crit Chance & +25% Crit DMG (stacks).', stack: true },
  { id: 'specialSpark', short: 'Specials reset, +20% dmg', icon: '[[ico:sparkles]]', img: '/icons/buff-salts.webp', name: 'SPECIAL SPARK', desc: 'Specials reset each floor & deal +20% damage.', once: true },
  { id: 'bellRinger', short: 'Stun 1.5s, foes slower', icon: '[[ico:bell]]', img: '/icons/buff-bell.webp', name: 'BELL RINGER', desc: 'Opponents start stunned 1.5s & swing 12% slower.', once: true },
  { id: 'luckyDice', short: '+25% pot coins', icon: '[[ico:dice]]', img: '/icons/buff-highRoller.webp', name: 'LUCKY DICE', desc: '+25% Prize Pot coins on future floors (stacks).', stack: true },
  { id: 'secondBreath', short: 'Heal 35% now', icon: '[[ico:heart]]', img: '/icons/buff-secondHeart.webp', name: 'SECOND BREATH', desc: 'Heal 35% Max HP immediately.', repeat: true },
];

export function prizeBoonById(id) {
  return PRIZE_BOONS.find((b) => b.id === id) || null;
}

export function prizeStreakMult(floorsCleared) {
  const n = Math.max(0, Math.floor(Number(floorsCleared) || 0));
  if (n <= 0) return 0;
  if (n === 1) return 1.0;
  if (n === 2) return 1.15;
  if (n === 3) return 1.35;
  if (n === 4) return 1.6;
  if (n === 5) return 1.9;
  return Math.round((1.9 + (n - 5) * 0.3) * 100) / 100;
}

function pickRandom(arr, rng) {
  return arr[Math.floor(rng() * arr.length)];
}

export function generatePrizeContracts({
  floor = 1,
  frontierBounty = 100,
  unlockedWorlds = false,
  recentIdxs = [],
  ownedOnceBoons = [],
  opponentPool = null,
  rng = Math.random,
} = {}) {
  const safeFloor = Math.max(1, Math.floor(Number(floor) || 1));
  // Defeated enemies only — never an undefeated/spoiler foe. A tiny pool
  // (just unlocked) repeats defeated foes rather than reaching ahead.
  const pool = normalizeOpponentPool(opponentPool);
  const recentSet = new Set((recentIdxs || []).slice(-3));
  let candidates = pool.filter((i) => !recentSet.has(i));
  if (candidates.length < 3) candidates = pool.slice();
  const pickedIdxs = [];
  const poolCopy = candidates.slice();
  while (pickedIdxs.length < 3 && poolCopy.length) {
    const pos = Math.floor(rng() * poolCopy.length);
    pickedIdxs.push(poolCopy.splice(pos, 1)[0]);
  }
  while (pickedIdxs.length < 3) {
    const opts = pool.filter((i) => i !== pickedIdxs[pickedIdxs.length - 1]);
    pickedIdxs.push(pickRandom(opts.length ? opts : pool, rng));
  }

  const ownedOnce = new Set(ownedOnceBoons || []);
  const boonPool = PRIZE_BOONS.filter((b) => !(b.once && ownedOnce.has(b.id)));
  const bPool = boonPool.length ? boonPool : PRIZE_BOONS;
  const boonRisky = pickRandom(bPool, rng);
  let boonBrutal = pickRandom(bPool, rng);
  if (boonBrutal && boonRisky && boonBrutal.id === boonRisky.id && bPool.length > 1) {
    const altB = bPool.filter((b) => b.id !== boonRisky.id);
    boonBrutal = pickRandom(altB, rng) || boonBrutal;
  }

  const hpRamp = Math.pow(1.22, safeFloor - 1); // owner 2026-12-26: was too easy
  const atkRamp = Math.pow(1.16, safeFloor - 1);
  const bountyScale = 1 + (safeFloor - 1) * 0.2;
  const baseBounty = Math.max(30, Number(frontierBounty) || 30);

  return [
    {
      tier: 'safe',
      label: 'SAFE',
      badge: '[[ico:dot-green]] SAFE',
      enemyIdx: pickedIdxs[0],
      hpMult: +(1.15 * hpRamp).toFixed(3),
      atkMult: +(1.10 * atkRamp).toFixed(3),
      intervalMult: 0.92,
      difficulty: 'normal',
      condId: null,
      boonId: null,
      coinAdd: Math.max(30, Math.round(baseBounty * 0.6 * bountyScale)),
      gemAdd: 0,
      emberAdd: 0,
      healFrac: 0.15,
    },
    {
      tier: 'risky',
      label: 'RISKY',
      badge: '[[ico:dot-orange]] RISKY',
      enemyIdx: pickedIdxs[1],
      hpMult: +(1.32 * hpRamp).toFixed(3),
      atkMult: +(1.26 * atkRamp).toFixed(3),
      intervalMult: 0.88,
      difficulty: 'hard',
      condId: null,
      boonId: boonRisky ? boonRisky.id : null,
      coinAdd: Math.max(60, Math.round(baseBounty * 1.2 * bountyScale)),
      gemAdd: safeFloor % 2 === 0 ? 1 : 0,
      emberAdd: unlockedWorlds ? 1 : 0,
      healFrac: 0.08,
    },
    {
      tier: 'brutal',
      label: 'BRUTAL',
      badge: '[[ico:dot-red]] BRUTAL',
      enemyIdx: pickedIdxs[2],
      hpMult: +(1.55 * hpRamp).toFixed(3),
      atkMult: +(1.42 * atkRamp).toFixed(3),
      intervalMult: 0.84,
      difficulty: 'brutal',
      condId: null,
      boonId: boonBrutal ? boonBrutal.id : null,
      coinAdd: Math.max(100, Math.round(baseBounty * 2.0 * bountyScale)),
      gemAdd: 1,
      emberAdd: unlockedWorlds ? 2 : 0,
      healFrac: 0,
    },
  ];
}

export function prizeCashOutPayout(pot, floorsCleared, coinMult = 1) {
  const mult = prizeStreakMult(floorsCleared);
  const rawCoins = (pot && pot.coins) || 0;
  return {
    mult,
    coins: Math.round(rawCoins * mult * Math.max(1, Number(coinMult) || 1)),
    gems: Math.max(0, Math.floor((pot && pot.gems) || 0)),
    embers: Math.max(0, Math.floor((pot && pot.embers) || 0)),
  };
}

export function prizeBustConsolation(pot, coinMult = 1) {
  const rawCoins = (pot && pot.coins) || 0;
  return {
    coins: Math.round(rawCoins * 0.10 * Math.max(1, Number(coinMult) || 1)),
    gems: 0,
    embers: 0,
  };
}
