// These Hands — WORLDS (post-game realms unlocked after completing the campaign)
// Two original realms, 6 enemies each: slot 3 (index 2) is the mini-boss,
// slot 6 (index 5) is the world final boss. Virtual idx 200-205 / 210-215
// keep world enemies clear of the main roster (0-59) and the reserved
// 60-99 expansion. Base stats below are pre-scaling; worldEnemyDef applies
// the world scale (HP x4.5, ATK x3.75, bounty x3) on top, so effective
// stats step smoothly above Campaign Stage #60 (13.77B HP / 71K base ATK /
// 140.8M bounty): Asura Realm spans 15.75B - 29.25B HP, 71.3K - 75.4K ATK
// (165M - 555M bounty) and Shadow Verse spans 31.95B - 67.50B HP,
// 76.1K - 84.4K ATK (720M - 2.70B bounty). Guardian names/sprites stay
// with the shipped art (Ravana, Dark Slapper et al.).
import { getV2Sprite } from './enemySpritesV2.js';

export const WORLD_IDX_BASE = [200, 210];

// Bounty is stored explicitly per stage below and scaled x3 in
// worldEnemyDef (HP x4.5), so the effective bounty/HP ratio is NOT a
// constant: it falls from ~0.0062 (Asura Footman) to ~0.0022 (Dark
// Slapper) as HP outgrows bounty across the realms. The old
// "0.286 x HP" claim and the unused WORLD_RATES export were removed
// 2026-12-11 (audit S23 Enemies #8); coinRate is derived per enemy as
// bounty/hp in worldEnemyDef. No balance change.

export const WORLDS = [
  {
    key: 'asura',
    name: 'Asura Realm',
    tag: 'REALM OF THE DEMON KINGS',
    sub: 'Lanka burns gold under a blood-orange sky. The demon court that even dragons bow to awaits.',
    bg: '/world-art/asura-bg.webp',
    accent: '#e8862e',
    lockText: 'COMPLETE THE CAMPAIGN TO OPEN THE PORTAL',
    enemies: [
      { name: 'Asura Footman',     slug: 'w1-01-asura-footman',     hp: 3500000000,  atkDmg: 19000, atkInterval: 1.38, bounty: 55000000,  evasion: 0.14, embersFirst: 3, embersRepeat: 1, scale: 1.0 },
      { name: 'Rakshasa Huntress', slug: 'w1-02-rakshasa-huntress', hp: 4000000000,  atkDmg: 19200, atkInterval: 1.36, bounty: 70000000,  evasion: 0.14, embersFirst: 4, embersRepeat: 1, scale: 1.0 },
      { name: 'Kumbhakaran',       slug: 'w1-03-kumbhakaran',       hp: 4600000000,  atkDmg: 19400, atkInterval: 1.35, bounty: 90000000,  evasion: 0.15, embersFirst: 5, embersRepeat: 2, scale: 1.3,  role: 'MINI BOSS', title: 'The Sleeping Giant' },
      { name: 'Mahishasura',       slug: 'w1-04-mahishasura',       hp: 5100000000,  atkDmg: 19600, atkInterval: 1.34, bounty: 115000000, evasion: 0.15, embersFirst: 5, embersRepeat: 2, scale: 1.3 },
      { name: 'Vetala Warlock',    slug: 'w1-05-vetala-warlock',    hp: 5700000000,  atkDmg: 19800, atkInterval: 1.32, bounty: 145000000, evasion: 0.16, embersFirst: 6, embersRepeat: 2, scale: 1.1 },
      { name: 'Ravana',            slug: 'w1-06-ravana',            hp: 6500000000,  atkDmg: 20100, atkInterval: 1.30, bounty: 185000000, evasion: 0.16, embersFirst: 10, embersRepeat: 3, scale: 1.45, role: 'WORLD BOSS', title: 'The Ten-Headed King' },
    ],
  },
  {
    key: 'shadow',
    name: 'Shadow Verse',
    tag: 'WHERE YOUR OWN SHADOW FIGHTS BACK',
    sub: 'An eclipsed mirror-world of everything you have slapped. The last shadow wears your hands.',
    bg: '/world-art/shadow-bg.webp',
    accent: '#9a6ae0',
    lockText: 'FINISH ASURA REALM TO CROSS INTO THE SHADOW VERSE',
    enemies: [
      { name: 'Shade of the Dummy',  slug: 'w2-01-shade-dummy',      hp: 7100000000,  atkDmg: 20300, atkInterval: 1.30, bounty: 240000000,  evasion: 0.16, embersFirst: 6,  embersRepeat: 2, scale: 1.0 },
      { name: 'Umbral Mime',         slug: 'w2-02-umbral-mime',      hp: 7700000000,  atkDmg: 20500, atkInterval: 1.28, bounty: 310000000,  evasion: 0.16, embersFirst: 7,  embersRepeat: 3, scale: 1.0 },
      { name: 'Umbral Puppeteer',    slug: 'w2-03-umbral-puppeteer', hp: 8400000000,  atkDmg: 20800, atkInterval: 1.26, bounty: 400000000,  evasion: 0.17, embersFirst: 8,  embersRepeat: 3, scale: 1.25, role: 'MINI BOSS', title: 'Master of Strings' },
      { name: 'Gloom Serpent',       slug: 'w2-04-gloom-serpent',    hp: 8900000000,  atkDmg: 21000, atkInterval: 1.25, bounty: 520000000,  evasion: 0.17, embersFirst: 9,  embersRepeat: 4, scale: 1.2 },
      { name: 'The Hollow Monk',     slug: 'w2-05-hollow-monk',      hp: 9400000000,  atkDmg: 21200, atkInterval: 1.24, bounty: 680000000,  evasion: 0.18, embersFirst: 10, embersRepeat: 5, scale: 1.1 },
      { name: 'The Dark Slapper',    slug: 'w2-06-dark-slapper',     hp: 15000000000, atkDmg: 22500, atkInterval: 1.22, bounty: 900000000,  evasion: 0.18, embersFirst: 15, embersRepeat: 6, scale: 1.5,  role: 'WORLD BOSS', title: 'Your Shadow, Perfected' },
    ],
  },
];

// Build a roster-shaped enemy definition for a world slot, so spawnEnemy /
// killEnemy / boss-special systems treat it exactly like a roster enemy.
export function worldEnemyDef(w, s) {
  const W = WORLDS[w];
  const e = W.enemies[s];
  const idx = WORLD_IDX_BASE[w] + s;
  const boss = s === 5;
  const mini = s === 2;
  const hp = Math.round(e.hp * 4.5); // v3.5.1: world HP x4.5
  const bounty = Math.round((e.bounty || 0) * 3); // Phase 1: scale world bounty x3 with HP
  const def = {
    idx,
    name: e.name,
    group: 9,
    elite: mini || boss,
    boss: mini || boss, // mini-bosses also get boss intro + special treatment
    miniBoss: mini,
    worldBoss: boss,
    hp,
    coinRate: hp ? bounty / hp : 0,
    bounty,
    embersFirst: e.embersFirst,
    embersRepeat: e.embersRepeat,
    atkInterval: e.atkInterval,
    atkDmg: Math.round(e.atkDmg * 3.75), // v3.5.1 x2.5, x1.5 more so Asura opener ATK stays above Campaign Stage #60 base ATK
    evasion: e.evasion || 0,
    bossAnim: null,
    scale: e.scale,
    world: w,
    wslot: s,
  };
  let sprCache = null;
  Object.defineProperty(def, 'spr', {
    enumerable: true,
    get() {
      if (!sprCache) sprCache = getV2Sprite(idx);
      return sprCache;
    },
  });
  return def;
}
