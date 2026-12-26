// Leaderboard identity tests: uid tag, earned titles, builder parts.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tagForUid, displayHandle, highestEarnedTitle, unlockedParts, resolveTitleChoice, sanitizeTitle, sanitizeTitleEmblem } from '../src/game/titles.js';

test('tag: stable 3-digit from uid, differs across uids', () => {
  assert.match(tagForUid('abc123'), /^\d{3}$/);
  assert.equal(tagForUid('abc123'), tagForUid('abc123'));
  assert.notEqual(tagForUid('abc123'), tagForUid('xyz789'));
  assert.equal(displayHandle('Golden Slapper', 'abc123'), 'Golden Slapper #' + tagForUid('abc123'));
});

test('earned titles: highest feat wins', () => {
  assert.equal(highestEarnedTitle({}).title, 'Rookie Slapper');
  assert.equal(highestEarnedTitle({ maxStage: 10 }).title, 'Monkey Slayer');
  assert.equal(highestEarnedTitle({ maxStage: 10, prizeBestFloor: 5 }).title, 'Prize King');
  assert.equal(highestEarnedTitle({ maxStage: 60 }).title, 'Dragon Slayer');
  assert.equal(highestEarnedTitle({ maxStage: 60, prestige: 1 }).title, 'Ascendant');
});

test('builder: parts unlock by feats, locked choice falls back to earned', () => {
  const parts = unlockedParts({ maxStage: 10 });
  assert.equal(parts.adjs.find((p) => p.id === 'banana').unlocked, true);
  assert.equal(parts.adjs.find((p) => p.id === 'dragon').unlocked, false);
  const custom = resolveTitleChoice({ adj: 'banana', noun: 'peeler', emblem: 'banana' }, { maxStage: 10 });
  assert.equal(custom.title, 'Banana Peeler'); assert.equal(custom.emblem, '[[ico:banana]]'); assert.equal(custom.custom, true);
  const locked = resolveTitleChoice({ adj: 'dragon', noun: 'slayer', emblem: 'dragon' }, { maxStage: 10 });
  assert.equal(locked.title, 'Monkey Slayer'); assert.equal(locked.custom, false);
  assert.equal(resolveTitleChoice(null, { prizeBestFloor: 6 }).title, 'Prize King');
});

test('sanitize: firestore title/emblem closed sets', () => {
  assert.equal(sanitizeTitle('Banana Peeler'), 'Banana Peeler');
  assert.equal(sanitizeTitle('<script>'), '');
  assert.equal(sanitizeTitleEmblem('crown'), 'crown');
  assert.equal(sanitizeTitleEmblem('hax'), '');
});

test('rules + wiring: title fields stored, builder UI present', () => {
  const rules = fs.readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
  assert.ok(rules.includes("'title'") && rules.includes('titleEmblem'));
  const eng = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
  for (const n of ['condFlavourName', 'boonFlavourName', 'renderTitleBuilder', 'displayHandle(r.name,r.uid)', 'BANANA PEEL', 'HONK BLAST']) assert.ok(eng.includes(n), n);
});
