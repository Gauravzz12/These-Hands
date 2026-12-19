import test from 'node:test';
import assert from 'node:assert/strict';
import { TRIAL_ATTRS, TRIAL_TIERS, trialReqLevel, featuredTrialAttr, trialCard, recordTrialWin, defaultTrialState, ensureTrialState, trialFoeIdx } from '../src/game/trials.js';
test('trials gates scale with caps and brackets',()=>{
  assert.equal(TRIAL_ATTRS.length,6); assert.equal(TRIAL_TIERS.length,5);
  assert.equal(trialReqLevel('power',1),12); assert.equal(trialReqLevel('power',5),72);
  assert.ok(trialReqLevel('speed',5)<=28);
  assert.deepEqual(TRIAL_TIERS.map(t=>t.bracket),[10,20,30,40,50]);
});
test('featured rotation deterministic and cycles attrs',()=>{
  assert.equal(featuredTrialAttr('2026-12-20'),featuredTrialAttr('2026-12-20'));
  const seen=new Set(); for(let d=20;d<26;d++) seen.add(featuredTrialAttr(`2026-12-${d}`));
  assert.equal(seen.size,6);
});
test('locked card shows req+have, win pays once, featured doubles once',()=>{
  const st=defaultTrialState(); const f=featuredTrialAttr('2026-12-20');
  const locked=trialCard(st,'power',3,'2026-12-20');
  assert.equal(locked.unlocked,false); assert.equal(locked.req,12); assert.equal(locked.have,3);
  const card=trialCard(st,f,999,'2026-12-20'); assert.equal(card.featuredBonus,true); assert.equal(card.gems,30);
  const r=recordTrialWin(st,f,1,'2026-12-20'); assert.equal(r.gems,30);
  assert.equal(recordTrialWin(r.state,f,1,'2026-12-20').gems,0,'repeat pays nothing');
  const c2=trialCard(r.state,f,999,'2026-12-20'); assert.equal(c2.tier,2); assert.equal(c2.featuredBonus,false);
});
test('state sanitizes and foe deterministic from pool',()=>{
  assert.deepEqual(ensureTrialState({cleared:{power:99,bogus:3}}).cleared,{power:5});
  assert.equal(trialFoeIdx('power',1,[1,2,3,4,5]),trialFoeIdx('power',1,[1,2,3,4,5]));
});
