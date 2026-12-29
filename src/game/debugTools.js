// Pure post-event mood classifiers & full testing debug mutation helpers (zero DOM).

export function inferResultMood(o = {}) {
  if (o && o.loss) return 'loss';
  const head = String((o && o.head) || '');
  if (/FLED/i.test(head)) return 'flee';
  if (/JACKPOT|PERSONAL BEST|CHAMPION/i.test(head)) return 'jackpot';
  return 'win';
}

export function resultEmblemFor(o = {}, mood = inferResultMood(o)) {
  if (o && o.emblem) return String(o.emblem);
  if (mood === 'loss') return '[[ico:skull]]';
  if (mood === 'flee') return '[[ico:wind]]';
  const text = `${(o && o.badge) || ''} ${(o && o.head) || ''}`;
  if (mood === 'jackpot') return /PLINKO|JACKPOT/i.test(text) ? '[[ico:slot]]' : '[[ico:trophy]]';
  if (/PLINKO|VAULT/i.test(text)) return '[[ico:coin]]';
  if (/PRIZE/i.test(text)) return '[[ico:bag]]';
  if (/BLITZ/i.test(text)) return '[[ico:bolt]]';
  if (/CHALLENGE/i.test(text)) return '[[ico:swords]]';
  return '[[ico:trophy]]';
}

function clampInt(val, min, max, fallback = min) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(n)));
}

export function dbgSetResource(G, key, value) {
  if (!G) return;
  const v = Math.max(0, Math.floor(Number(value) || 0));
  if (key === 'coins') {
    G.totalCoins = v;
    G.shownCoins = v;
  } else if (key === 'gems') {
    G.gems = v;
  } else if (key === 'embers') {
    G.embers = v;
  } else if (key === 'eventTokens') {
    G.event = G.event && typeof G.event === 'object' ? G.event : { emblems: [], grantedSkins: [], active: null, archive: {}, legacyMigrated: true };
    if (!G.event.active) G.event.active = { eventId: 'debug', tokens: 0, earnedTotal: 0, counters: {}, missionsClaimed: {}, shopClaims: {}, dailyEarned: { dateKey: '', amount: 0 }, startedAt: 0 };
    G.event.active.tokens = v;
  }
}

export function dbgSetLevel(G, lv, maxLv = 50) {
  if (!G) return 1;
  const hi = Math.max(1, Math.floor(Number(maxLv) || 50));
  G.level = clampInt(lv, 1, hi, 1);
  return G.level;
}

export function dbgSetPrestige(G, count) {
  if (!G) return 0;
  G.prestigeCount = clampInt(count, 0, 50, 0);
  return G.prestigeCount;
}

export function dbgSetDragonMastery(G, level) {
  if (!G) return 0;
  G.dragonMastery = clampInt(level, 0, 2, 0);
  return G.dragonMastery;
}

export function dbgSetAttr(G, CONFIG, key, value, maxVal) {
  if (!G || !CONFIG) return 0;
  G.attrs = G.attrs && typeof G.attrs === 'object' ? G.attrs : {};
  const cfgMax = (CONFIG.attrs && CONFIG.attrs[key] && CONFIG.attrs[key].maxLevel) || 250;
  const cap = Number.isFinite(Number(maxVal)) ? Math.max(0, Math.floor(Number(maxVal))) : cfgMax;
  G.attrs[key] = clampInt(value, 0, cap, 0);
  return G.attrs[key];
}

export function dbgMaxAllAttrs(G, CONFIG, maxFn) {
  if (!G || !CONFIG) return;
  G.attrs = G.attrs && typeof G.attrs === 'object' ? G.attrs : {};
  const order = Array.isArray(CONFIG.attrOrder) ? CONFIG.attrOrder : Object.keys(CONFIG.attrs || {});
  for (const key of order) {
    const cap = typeof maxFn === 'function' ? maxFn(key) : ((CONFIG.attrs && CONFIG.attrs[key] && CONFIG.attrs[key].maxLevel) || 100);
    G.attrs[key] = Math.max(0, Math.floor(Number(cap) || 0));
  }
}

export function dbgResetAttrs(G, CONFIG) {
  if (!G || !CONFIG) return;
  G.attrs = {};
  const order = Array.isArray(CONFIG.attrOrder) ? CONFIG.attrOrder : Object.keys(CONFIG.attrs || {});
  for (const key of order) G.attrs[key] = 0;
}

export function dbgToggleSkill(G, CONFIG, id) {
  if (!G || !CONFIG || !id) return false;
  G.skills = Array.isArray(G.skills) ? G.skills.slice() : ['basic'];
  if (!G.skills.includes('basic')) G.skills.unshift('basic');
  if (id === 'basic') return true;
  if (!Array.isArray(CONFIG.skills) || !CONFIG.skills.some((s) => s.id === id)) return false;
  const idx = G.skills.indexOf(id);
  if (idx >= 0) {
    G.skills.splice(idx, 1);
    return false;
  }
  G.skills.push(id);
  return true;
}

export function dbgUnlockAllSkills(G, CONFIG) {
  if (!G || !CONFIG || !Array.isArray(CONFIG.skills)) return;
  G.skills = CONFIG.skills.map((s) => s.id);
  if (!G.skills.includes('basic')) G.skills.unshift('basic');
}

export function dbgResetSkills(G) {
  if (!G) return;
  G.skills = ['basic'];
}

export function dbgSetSpecialLevel(G, CONFIG, id, lv) {
  if (!G || !CONFIG || !id) return 0;
  const sp = Array.isArray(CONFIG.specials) ? CONFIG.specials.find((x) => x.id === id) : null;
  if (!sp) return 0;
  G.specials = G.specials && typeof G.specials === 'object' ? G.specials : {};
  const maxLv = sp.maxLevel || (sp.id === 'barrier' ? 3 : 5);
  const next = clampInt(lv, 0, maxLv, 0);
  if (next <= 0) {
    delete G.specials[id];
    return 0;
  }
  G.specials[id] = next;
  return next;
}

export function dbgMaxAllSpecials(G, CONFIG) {
  if (!G || !CONFIG || !Array.isArray(CONFIG.specials)) return;
  G.specials = G.specials && typeof G.specials === 'object' ? G.specials : {};
  for (const sp of CONFIG.specials) {
    const maxLv = sp.maxLevel || (sp.id === 'barrier' ? 3 : 5);
    G.specials[sp.id] = maxLv;
  }
}

export function dbgClearSpecials(G) {
  if (!G) return;
  G.specials = {};
}

export function dbgUnlockAllSkins(G, CONFIG) {
  if (!G || !CONFIG || !Array.isArray(CONFIG.skins)) return;
  G.ownedSkins = CONFIG.skins.map((s) => s.id);
}

export function dbgEquipSkin(G, CONFIG, id) {
  if (!G || !CONFIG || !Array.isArray(CONFIG.skins)) return null;
  if (!CONFIG.skins.some((s) => s.id === id)) return G.skin || 'classic';
  G.ownedSkins = Array.isArray(G.ownedSkins) ? G.ownedSkins.slice() : ['classic'];
  if (!G.ownedSkins.includes(id)) G.ownedSkins.push(id);
  G.skin = id;
  return id;
}

export function dbgUnlockAllFinishers(G, finOrder = []) {
  if (!G || !Array.isArray(finOrder)) return;
  G.ownedFinishers = finOrder.slice();
  if (!G.finisher && finOrder.length) G.finisher = finOrder[0];
}

export function dbgEquipFinisher(G, finOrder = [], id) {
  if (!G || !Array.isArray(finOrder) || !finOrder.includes(id)) return G ? G.finisher : null;
  G.ownedFinishers = Array.isArray(G.ownedFinishers) ? G.ownedFinishers.slice() : [];
  if (!G.ownedFinishers.includes(id)) G.ownedFinishers.push(id);
  G.finisher = id;
  return id;
}

export function dbgUnlockAllWorldsGear(G, CONFIG) {
  if (!G || !CONFIG) return;
  G.arts = Array.isArray(CONFIG.worldArts) ? CONFIG.worldArts.map((a) => a.id) : [];
  G.relics = {};
  const list = Array.isArray(CONFIG.relics) ? CONFIG.relics : [];
  for (const r of list) G.relics[r.id] = 3;
  G.relicsEquipped = list.slice(0, 3).map((r) => r.id);
}

export function dbgClearUpToStage(G, stageNum, { stars = 3, hard = false } = {}) {
  if (!G) return;
  const n = clampInt(stageNum, 0, 60, 0);
  const st = clampInt(stars, 1, 3, 3);
  G.defeated = new Set();
  G.stageStars = {};
  if (hard) {
    G.hardCleared = new Set();
    G.hardMastered = [];
  }
  for (let i = 0; i < n; i++) {
    G.defeated.add(i);
    G.stageStars[i] = st;
    if (hard) G.hardCleared.add(i);
  }
  if (hard) {
    const groups = Math.floor(n / 5);
    for (let g = 0; g < groups; g++) G.hardMastered.push(g);
  }
  G.unlocked = Math.min(60, Math.max(1, n + 1));
  G.current = Math.min(59, Math.max(0, G.unlocked - 1));
  G.gameCompleted = n >= 60;
  G.dragonMilestone = n >= 60;
}

export function dbgUnlockWorlds(G, { clearAll = false, hard = false } = {}) {
  if (!G) return;
  G.defeated = G.defeated instanceof Set ? G.defeated : new Set(Array.isArray(G.defeated) ? G.defeated : []);
  G.defeated.add(59);
  G.unlocked = 60;
  G.gameCompleted = true;
  G.dragonMilestone = true;
  G.worldsDefeated = Array.isArray(G.worldsDefeated) && G.worldsDefeated.length === 2 ? G.worldsDefeated : [[], []];
  G.worldStars = Array.isArray(G.worldStars) && G.worldStars.length === 2 ? G.worldStars : [[], []];
  if (clearAll) {
    for (let w = 0; w < 2; w++) {
      G.worldsDefeated[w] = [0, 1, 2, 3, 4, 5];
      G.worldStars[w] = [3, 3, 3, 3, 3, 3];
    }
    if (hard) {
      G.worldsHardCleared = [[0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5]];
      G.worldsHardMastered = [0, 1];
    }
  }
}

export function dbgClearAllCooldownsAndCaps(G) {
  if (!G) return;
  G.prizeReadyAt = 0;
  G.plinkoReadyAt = 0;
  G.plinkoExitAdPending = false;
  G.blitzCharges = 2;
  G.blitzChargeAt = 0;
  G.blitzReadyAt = 0;
  if (G.dailyChallenge && typeof G.dailyChallenge === 'object') {
    G.dailyChallenge.attempted = false;
    G.dailyChallenge.won = false;
    G.dailyChallenge.retriesUsed = 0;
  }
  if (G.daily && G.daily.counters && typeof G.daily.counters === 'object') {
    for (const k of Object.keys(G.daily.counters)) {
      G.daily.counters[k] = 0;
    }
  }
  if (G.chest && typeof G.chest === 'object') {
    G.chest.lastClaim = '';
  }
}
