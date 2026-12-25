import test from 'node:test';import assert from 'node:assert/strict';
import {MINI_GAMES,miniGameForDate,miniGemsForScore,miniDifficulty} from '../src/game/dailyMiniGames.js';
import {generatePrizeContracts,prizeStreakMult,prizeBustConsolation} from '../src/game/prizeFight.js';
test('5 mini games, deterministic daily pick, rotation varies',()=>{
 assert.equal(MINI_GAMES.length,5);
 assert.equal(miniGameForDate('2026-12-26').id,miniGameForDate('2026-12-26').id);
 const ids=new Set();for(let d=1;d<=28;d++)ids.add(miniGameForDate(`2026-12-${String(d).padStart(2,'0')}`).id);
 assert.ok(ids.size>=4,ids.size)});
test('gem tiers modest 0/3/6/10',()=>{for(const g of MINI_GAMES){
 assert.equal(miniGemsForScore(g,0),0);assert.equal(miniGemsForScore(g,g.tiers[0]),3);
 assert.equal(miniGemsForScore(g,g.tiers[1]),6);assert.equal(miniGemsForScore(g,g.tiers[2]),10)}});
test('difficulty scales capped',()=>{assert.ok(miniDifficulty(30)>miniDifficulty(10));assert.ok(miniDifficulty(99)<=1.9)});
test('prize harder + payout cut',()=>{
 const c=generatePrizeContracts({floor:1,frontierBounty:1000,opponentPool:[0,1,2,3],rng:()=>0.1});
 assert.ok(c[0].hpMult>=1.15&&c[2].hpMult>=1.5);assert.equal(c[0].coinAdd,600);assert.equal(c[2].coinAdd,2000);
 assert.ok(c[0].healFrac<=0.15);assert.ok(prizeStreakMult(5)<=1.9);
 assert.equal(prizeBustConsolation({coins:1000}).coins,100);
 const f5=generatePrizeContracts({floor:5,frontierBounty:1000,opponentPool:[0,1,2,3],rng:()=>0.1});
 assert.ok(f5[0].hpMult>c[0].hpMult*2)});
