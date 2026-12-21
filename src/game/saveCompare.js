// Pure save-progress ranking, shared by the Play Games snapshot sync.
// (Extracted from the removed Firestore cloudSave.js — no network here.)

function clearedCount(o) {
  if (!o) return -1;
  let n = 0;
  if (Array.isArray(o.defeated)) n += o.defeated.length;
  if (Array.isArray(o.worldsDefeated)) for (const w of o.worldsDefeated) if (Array.isArray(w)) n += w.length;
  if (Array.isArray(o.hardCleared)) n += o.hardCleared.length;
  return n;
}

function attrAndSkillScore(o) {
  if (!o) return 0;
  let score = 0;
  if (o.attrs && typeof o.attrs === 'object') {
    for (const k of Object.keys(o.attrs)) score += Math.max(0, o.attrs[k] | 0);
  }
  if (Array.isArray(o.skills)) score += o.skills.length * 5;
  if (o.specials && typeof o.specials === 'object') {
    for (const k of Object.keys(o.specials)) score += Math.max(0, o.specials[k] | 0) * 10;
  }
  return score;
}

function lifetimeCoinsScore(o) {
  if (!o) return 0;
  const earned = (o.stats && typeof o.stats.coinsEarned === 'number') ? o.stats.coinsEarned : 0;
  return Math.max(earned, typeof o.coins === 'number' ? o.coins : 0);
}

// 1 = a is further ahead, -1 = b is, 0 = equal. null loses to anything.
// Progress-only ranking: lastSeen is NOT a tiebreaker. A cloud save that is
// merely more recent (same progress) must never trigger an apply+reload —
// that was the random-reload loop.
export function compareSaveProgress(a, b) {
  if (!a && !b) return 0;
  if (!a) return -1;
  if (!b) return 1;
  if ((a.wipedAt || 0) > (b.lastSeen || 0)) return 1;
  if ((b.wipedAt || 0) > (a.lastSeen || 0)) return -1;
  const ka = [a.prestigeCount || 0, a.dragonMastery || 0, clearedCount(a), a.level || 1, attrAndSkillScore(a), lifetimeCoinsScore(a)];
  const kb = [b.prestigeCount || 0, b.dragonMastery || 0, clearedCount(b), b.level || 1, attrAndSkillScore(b), lifetimeCoinsScore(b)];
  for (let i = 0; i < ka.length; i++) {
    if (ka[i] !== kb[i]) return ka[i] > kb[i] ? 1 : -1;
  }
  return 0;
}

export function compareSaveObjs(a, b) {
  if (!a && !b) return 0;
  if (!a) return -1;
  if (!b) return 1;
  // Reset tombstone: a save wiped at wipedAt is authoritative over any save
  // that has not been touched since before the wipe (prevents a stale rich
  // cloud save from resurrecting a reset the player deliberately made).
  if ((a.wipedAt || 0) > (b.lastSeen || 0)) return 1;
  if ((b.wipedAt || 0) > (a.lastSeen || 0)) return -1;
  // Monotonic milestones + prestige + cumulative investment + lifetime coins
  // before lastSeen, so prestiged saves always beat pre-prestige snapshots
  // and spending coins never causes an older unspent save to win.
  const ka = [
    a.prestigeCount || 0,
    a.dragonMastery || 0,
    clearedCount(a),
    a.level || 1,
    attrAndSkillScore(a),
    lifetimeCoinsScore(a),
    a.lastSeen || 0,
  ];
  const kb = [
    b.prestigeCount || 0,
    b.dragonMastery || 0,
    clearedCount(b),
    b.level || 1,
    attrAndSkillScore(b),
    lifetimeCoinsScore(b),
    b.lastSeen || 0,
  ];
  for (let i = 0; i < ka.length; i++) {
    if (ka[i] !== kb[i]) return ka[i] > kb[i] ? 1 : -1;
  }
  return 0;
}

// Local may overwrite cloud only when cloud is NOT strictly ahead under the
// same ranking reconcile uses. A stale second device can therefore never
// clobber a further-ahead cloud save.
export function shouldPushSave(localObj, cloudObj) {
  if (!cloudObj) return true;
  if (!localObj) return false;
  return compareSaveObjs(cloudObj, localObj) <= 0;
}
