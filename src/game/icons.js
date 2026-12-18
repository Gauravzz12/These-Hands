// Icon URL resolver & SVG image helpers for Idle Slapper.

const ICON_CACHE = Object.create(null);

const BELT_IDS = new Set([
  'yellow', 'orange', 'green', 'blue', 'purple',
  'brown', 'red', 'black', 'master', 'grandmaster',
]);

const ABILITY_MAP = {
  ironPalm: 'strongerHands',
  quickening: 'quickReflexes',
  thickSkin: 'unstoppable',
  greed: 'goldenTouch',
  vampireSlap: 'ability-vampire',
  critSurge: 'criticalSlaps',
  ironWill: 'aegisBulwark',
  bossBane: 'bossHunter',
  goldenAura: 'ultimateSlap',
  riposteMastery: 'retaliation',
  battleFocus: 'precisionInstinct',
  toughGrit: 'clutchSurge',
  ironResolve: 'ironStance2',
  overcharge: 'echoStrike',
  titanStature: 'titanSlayer',
  giantStature: 'titanSlayer',
  swiftRecovery: 'quickReflexes',
  midasRhythm: 'coinMagnet',
  midasStrike: 'goldenTouch',
  executioner: 'executioner',
  dragonbloodVigour: 'ability-dragon',
  thunderFocus: 'thunderclap',
  momentumSurge: 'comboMastery',
  asuraSlayer: 'ability-asura',
  frenzyEcho: 'frenzy',
  sovereignsGuard: 'ironStance3',
  transcendentHand: 'ultimateSlap',
  mastery: 'ultimateSlap',
};

const SIG_IDS = new Set([
  'mite', 'mud', 'recoil', 'thorns', 'wither',
  'siphon', 'glass', 'emp', 'sands', 'dragonfire',
]);

const SIG_ALIAS = {
  overdrive: 'emp',
  abyss: 'glass',
};

const SKILL_IDS = new Set([
  'basic', 'staminaTraining', 'strongerHands', 'secondHand',
  'twinMastery', 'quickReflexes', 'criticalSlaps', 'heavySlap',
  'thunderclap', 'precisionInstinct', 'comboMastery', 'dizzyPunisher',
  'deflect', 'ironStance1', 'ironStance2', 'ironStance3',
  'clutchSurge', 'coinMagnet', 'bossHunter', 'goldenTouch',
  'echoStrike', 'dualHand', 'unstoppable', 'kineticShield',
  'frenzy', 'titanSlayer', 'rapidBarrage', 'aegisBulwark',
  'ultimateSlap', 'retaliation',
]);

export function getIconDataUrl(kind, id) {
  const key = kind + ':' + id;
  if (ICON_CACHE[key]) return ICON_CACHE[key];

  let uri;
  if (kind === 'skill') {
    const target = SKILL_IDS.has(id) ? id : 'basic';
    uri = '/icons/' + target + '.webp';
  } else if (kind === 'ability') {
    if (BELT_IDS.has(id)) {
      uri = '/icons/belt-' + id + '.webp';
    } else {
      const target = ABILITY_MAP[id] || (SKILL_IDS.has(id) ? id : 'basic');
      uri = '/icons/' + target + '.webp';
    }
  } else if (kind === 'sig') {
    const mapped = SIG_ALIAS[id] || id;
    const target = SIG_IDS.has(mapped) ? mapped : 'mite';
    uri = '/icons/sig-' + target + '.webp';
  } else {
    uri = '/icons/basic.webp';
  }

  ICON_CACHE[key] = uri;
  return uri;
}

export const UPGRADED_ATTR_SVGS = {
  power: '<img class="attr-ico-img" src="/icons/attr-power.webp" alt="">',
  speed: '<img class="attr-ico-img" src="/icons/attr-speed.webp" alt="">',
  critChance: '<img class="attr-ico-img" src="/icons/attr-critChance.webp" alt="">',
  critDamage: '<img class="attr-ico-img" src="/icons/attr-critDamage.webp" alt="">',
  defense: '<img class="attr-ico-img" src="/icons/attr-defense.webp" alt="">',
  stun: '<img class="attr-ico-img" src="/icons/attr-stun.webp" alt="">',
  combo: '<img class="attr-ico-img" src="/icons/attr-combo.webp" alt="">',
  coinMult: '<img class="attr-ico-img" src="/icons/attr-coinMult.webp" alt="">',
  bossDamage: '<img class="attr-ico-img" src="/icons/attr-bossDamage.webp" alt="">',
  vampirism: '<img class="attr-ico-img" src="/icons/attr-vampirism.webp" alt="">',
  luck: '<img class="attr-ico-img" src="/icons/attr-luck.webp" alt="">',
  accuracy: '<img class="attr-ico-img" src="/icons/attr-accuracy.webp" alt="">',
};

export const UPGRADED_QUEST_SVGS = {
  defeats: '<img class="quest-ico-img" src="/icons/quest-defeats.webp" alt="">',
  battleCoins: '<img class="quest-ico-img" src="/icons/quest-battleCoins.webp" alt="">',
  crits: '<img class="quest-ico-img" src="/icons/quest-crits.webp" alt="">',
  slaps: '<img class="quest-ico-img" src="/icons/quest-slaps.webp" alt="">',
  hardClear: '<img class="quest-ico-img" src="/icons/quest-hardClear.webp" alt="">',
  frenzies: '<img class="quest-ico-img" src="/icons/quest-frenzies.webp" alt="">',
  buys: '<img class="quest-ico-img" src="/icons/quest-buys.webp" alt="">',
  bossKills: '<img class="quest-ico-img" src="/icons/quest-bossKills.webp" alt="">',
  specials: '<img class="quest-ico-img" src="/icons/quest-specials.webp" alt="">',
  weakHits: '<img class="quest-ico-img" src="/icons/quest-weakHits.webp" alt="">',
  stuns: '<img class="quest-ico-img" src="/icons/quest-stuns.webp" alt="">',
  parries: '<img class="quest-ico-img" src="/icons/quest-parries.webp" alt="">',
  heavies: '<img class="quest-ico-img" src="/icons/quest-heavies.webp" alt="">',
  starClears: '<img class="quest-ico-img" src="/icons/quest-starClears.webp" alt="">',
  luckyHits: '<img class="quest-ico-img" src="/icons/quest-luckyHits.webp" alt="">',
  worldKills: '<img class="quest-ico-img" src="/icons/quest-worldKills.webp" alt="">',
  watchAds: '<img class="quest-ico-img" src="/icons/quest-watchAds.webp" alt="">',
};

export const FIN_FLAVOR_SVGS = {
  sky: '<img class="fin-ico-img" src="/icons/fin-sky.webp" alt="">',
  pancake: '<img class="fin-ico-img" src="/icons/fin-pancake.webp" alt="">',
  pinball: '<img class="fin-ico-img" src="/icons/fin-pinball.webp" alt="">',
  clap: '<img class="fin-ico-img" src="/icons/fin-clap.webp" alt="">',
};

export function generatedIconImg(prefix, id, cls) {
  return '<img class="' + cls + '" src="/icons/' + prefix + '-' + id + '.webp" alt="">';
}
