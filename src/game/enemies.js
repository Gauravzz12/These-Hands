// These Hands — Authentic Enemies Definition & Sprite Generation
import { ROSTER } from './roster.js';
import { calcEnemyHp, calcEnemyDamage, calcEnemyInterval, calcEnemyBounty } from './config.js';
import { getV2Sprite } from './enemySpritesV2.js';

export const GIANT_SCALE = {"Giant Rooster":1.6,"Giant Spider":1.6,"Giant Serpent":1.6,"Giant Scorpion":1.6,"Storm Giant":1.65,"Kraken Spawn":1.6,"T-Rex King":1.6,"Glacier Titan":1.65};

let _allEnemies = null;

function buildAllEnemies() {
  if (_allEnemies) return _allEnemies;
  const roster60 = ROSTER.slice(0, 60);
  _allEnemies = roster60.map((r, i) => {
    const pos = i % 5;
    const boss = i % 10 === 9; // Overlord (49) boss #50, Whale (54) elite mini-boss #55, Dragon Lord (59) boss #60
    const miniBoss = pos === 4 && !boss;
    const elite = pos === 4 || i % 10 === 8;

    const hp = calcEnemyHp(i);
    const { coinRate, bounty } = calcEnemyBounty(hp, i);
    const interval = calcEnemyInterval(i);
    const atkDmg = calcEnemyDamage(i);

    const evasion = i < 20 ? 0 : i < 24 ? 0.05 : i < 28 ? 0.06 : i < 30 ? 0.08 : i < 38 ? 0.10 : i < 48 ? 0.12 : i < 58 ? 0.14 : i === 58 ? 0.15 : 0.16;
    const built = {
      idx: i,
      evasion,
      name: r[0],
      group: Math.floor(i / 5),
      elite,
      miniBoss,
      hp,
      coinRate,
      bounty,
      atkInterval: interval,
      atkDmg,
      boss,
      bossAnim: i === 9 ? "vine" : i === 19 ? "rubble" : i === 29 ? "drop" : i === 39 ? "burrow" : i === 59 ? "fly" : i === 49 ? "rubble" : i === 54 ? "drop" : null,
      scale: r[0] === "Dragon Lord" ? 1.65 : r[0] === "The Almighty Hand" ? 1.7 : (/giant|titan|dragon|golem|king|colossus|almighty|whale/i.test(r[0]) ? (GIANT_SCALE[r[0]] || 1.45) : (boss ? 1.15 : (elite ? 1.08 : 1.0)))
    };
    Object.defineProperty(built, "spr", {
      enumerable: true,
      get() {
        return getV2Sprite(i);
      }
    });
    return built;
  });

  // Ensure monotonic progression between normal enemies
  for (let i = 1; i < _allEnemies.length; i++) {
    const c = _allEnemies[i];
    if (!c.boss && !c.elite) {
      for (let j = i - 1; j >= 0; j--) {
        const p = _allEnemies[j];
        if (!p.boss && !p.elite) {
          if (c.hp < p.hp) c.hp = p.hp;
          if (c.bounty < p.bounty) c.bounty = p.bounty;
          /* chapter-entry dips removed 2026-12-13: tables are monotonic in
             hp/atkDmg/bounty across all 60 (asserted in test-g11g12) */
          break;
        }
      }
    }
  }

  return _allEnemies;
}

export const ALL_ENEMIES = new Proxy([], {
  get(target, prop, receiver) {
    const list = buildAllEnemies();
    const val = Reflect.get(list, prop, receiver);
    if (typeof val === 'function') {
      return val.bind(list);
    }
    return val;
  },
  set(target, prop, value, receiver) {
    return Reflect.set(buildAllEnemies(), prop, value, receiver);
  },
  has(target, prop) {
    return Reflect.has(buildAllEnemies(), prop);
  },
  ownKeys(_target) {
    return Reflect.ownKeys(buildAllEnemies());
  },
  getOwnPropertyDescriptor(target, prop) {
    return Object.getOwnPropertyDescriptor(buildAllEnemies(), prop);
  }
});

export const ENEMIES = ALL_ENEMIES;
