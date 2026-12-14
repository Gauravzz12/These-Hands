// Slap Tournament: 3-Round Knockout Bracket (QF -> SF -> Championship Final, pure logic, zero DOM).
import { TOURNAMENT_STYLE_IDS, conditionById, normalizeOpponentPool } from './challenges.js';

export const TOURNAMENT_ROUNDS = [
  { key: 'qf', name: 'QUARTERFINAL', short: 'QF', difficulty: 'normal', hpMult: 1.0, atkMult: 1.0, intervalMult: 1.0, coinMult: 1.0, healAfter: 0.35, isBoss: false },
  { key: 'sf', name: 'SEMIFINAL', short: 'SF', difficulty: 'hard', hpMult: 1.22, atkMult: 1.14, intervalMult: 0.92, coinMult: 1.75, healAfter: 0.35, isBoss: false },
  { key: 'final', name: 'CHAMPIONSHIP FINAL', short: 'FINAL', difficulty: 'brutal', hpMult: 1.50, atkMult: 1.28, intervalMult: 0.86, coinMult: 4.5, healAfter: 0, isBoss: true },
];

export const TOURNAMENT_PERKS = [
  { id: 'champWraps', icon: '🥊', img: '/icons/buff-loadedWraps.webp', name: 'CHAMPION WRAPS', desc: '+20% slap damage for the rest of the tournament.' },
  { id: 'ironGuard', icon: '🛡️', img: '/icons/buff-icePack.webp', name: 'IRON GUARD', desc: 'Start every remaining round with a 30% Max HP shield.' },
  { id: 'adrenaline', icon: '⚡', img: '/icons/buff-salts.webp', name: 'ADRENALINE RUSH', desc: 'Specials reset each round & recharge 25% faster.' },
  { id: 'vampGrip', icon: '🩸', img: '/icons/buff-tonic.webp', name: 'VAMPIRE GRIP', desc: 'Heal 2.5% Max HP every 5th primary slap.' },
  { id: 'critFocus', icon: '🎯', img: '/icons/buff-heavyHands.webp', name: 'CRITICAL FOCUS', desc: '+15% Crit Chance & +30% Crit DMG this tournament.' },
  { id: 'crowdRoar', icon: '📣', img: '/icons/buff-spotter.webp', name: 'CROWD ROAR', desc: 'Frenzy fills +50% faster & +15% slap speed.' },
  { id: 'heavyBell', icon: '🔔', img: '/icons/buff-bell.webp', name: 'HEAVY BELL', desc: 'Opponents start stunned 1.8s & swing 12% slower.' },
  { id: 'secondWindPlus', icon: '❤️', img: '/icons/buff-secondHeart.webp', name: 'CORNER RECOVERY', desc: 'Heal 40% Max HP immediately.' },
];

export function tournamentPerkById(id) {
  return TOURNAMENT_PERKS.find((p) => p.id === id) || null;
}

function pickOne(arr, rng) {
  return arr[Math.floor(rng() * arr.length)];
}

export function generateTournamentBracket({ frontierBounty = 100, unlockedWorlds = false, opponentPool = null, rng = Math.random } = {}) {
  // Defeated enemies only. Bracket fillers repeat defeated foes when the
  // pool is smaller than 7; your three round opponents stay distinct
  // whenever the pool allows it.
  const pool = normalizeOpponentPool(opponentPool);
  const shuffled = pool.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const opps = [];
  while (opps.length < 7) {
    if (opps.length < shuffled.length) opps.push(shuffled[opps.length]);
    else {
      const opts = pool.filter((i) => i !== opps[opps.length - 1]);
      opps.push(opts.length ? opts[Math.floor(rng() * opts.length)] : pool[0]);
    }
  }

  const qfPairs = [
    ['YOU', opps[0]],
    [opps[1], opps[2]],
    [opps[3], opps[4]],
    [opps[5], opps[6]],
  ];

  const sfOpp = rng() < 0.5 ? opps[1] : opps[2];
  const otherSf1 = rng() < 0.5 ? opps[3] : opps[4];
  const otherSf2 = rng() < 0.5 ? opps[5] : opps[6];
  const finalOpp = rng() < 0.5 ? otherSf1 : otherSf2;

  const allStyles = TOURNAMENT_STYLE_IDS.map((id) => conditionById(id)).filter(Boolean);
  const normStyles = allStyles.filter((c) => c.tier === 'normal');
  const hardStyles = allStyles.filter((c) => c.tier === 'hard');
  const finalStyles = allStyles.filter((c) => c.tier === 'hard' || c.tier === 'brutal');

  const used = new Set();
  const pickUnique = (list) => {
    const avail = list.filter((c) => !used.has(c.id));
    const chosen = pickOne(avail.length ? avail : allStyles, rng);
    if (chosen) used.add(chosen.id);
    return chosen ? chosen.id : null;
  };

  const s0 = pickUnique(normStyles.length ? normStyles : allStyles);
  const s1 = pickUnique(hardStyles.length ? hardStyles : allStyles);
  const s2 = pickUnique(finalStyles.length ? finalStyles : allStyles);

  const baseBounty = Math.max(50, Number(frontierBounty) || 50);

  return {
    fighters: opps,
    qfPairs,
    sfOpp,
    otherSf: [otherSf1, otherSf2],
    finalOpp,
    roundOpponents: [opps[0], sfOpp, finalOpp],
    roundStyles: [s0, s1, s2],
    champCoins: Math.round(baseBounty * 4.5),
    champGems: unlockedWorlds ? 12 : 8,
    champEmbers: unlockedWorlds ? 8 : 0,
  };
}
