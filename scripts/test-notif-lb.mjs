import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadNotifPrefs, saveNotifPrefs, normalizeNotifPrefs, NotificationService, buildNotificationPayloads } from '../src/services/notifications.js';
import { fetchWeeklyTop, getCachedWeeklyTop, prefetchWeeklyBoards, _setLbSessionForTest, invalidateWeeklyCache } from '../src/game/leaderboard.js';

const engine = fs.readFileSync(new URL('../src/game/gameEngine.js', import.meta.url), 'utf8');
const notif = fs.readFileSync(new URL('../src/services/notifications.js', import.meta.url), 'utf8');

function memStorage(){ const m=new Map(); return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}; }

test('notif prefs persist device-locally incl cats/dismissed/asked', () => {
  const st = memStorage();
  saveNotifPrefs({enabled:true,optIn:true,cats:{modes:false},promptShown:true,promptDismissed:true,permissionAsked:true,permissionState:'denied'}, st);
  const p = loadNotifPrefs(st);
  assert.equal(p.enabled,true); assert.equal(p.cats.modes,false); assert.equal(p.cats.rewards,true);
  assert.equal(p.promptDismissed,true); assert.equal(p.permissionState,'denied');
  // partial patch keeps other fields
  saveNotifPrefs({cats:{events:false}}, st);
  const p2 = loadNotifPrefs(st);
  assert.equal(p2.enabled,true); assert.equal(p2.cats.modes,false); assert.equal(p2.cats.events,false);
  assert.equal(normalizeNotifPrefs({permissionState:'bogus'}).permissionState,'prompt');
});

test('permission only requested on explicit action, never resume/boot', async () => {
  // non-native: silent false either way; source must gate requestPermissions
  assert.equal(await NotificationService.requestPermissionIfNeeded(), false);
  assert.match(notif, /if \(!opts\.explicit\) return false;/);
  const reqIdx = notif.indexOf('LocalNotifications.requestPermissions()');
  assert.ok(notif.indexOf('if (!opts.explicit) return false;') < reqIdx);
  // engine: every request call is explicit; hide/show never requests
  const calls = engine.match(/requestPermissionIfNeeded\([^)]*\)/g) || [];
  assert.ok(calls.length >= 2 && calls.every(c => c.includes('explicit:true')), calls.join(','));
  const hide = engine.slice(engine.indexOf('function handleAppHide'), engine.indexOf('window.__handleAppHide'));
  assert.ok(!hide.includes('requestPermission'));
  assert.match(hide, /_notifPromptSuppressed=true/);
  assert.match(engine, /promptShown:true/);
  assert.match(engine, /loadNotifPrefs\(\)/);
});

test('settings survive cloud merge (device-local wins)', () => {
  assert.match(engine, /loserObj\.settings&&typeof loserObj\.settings==="object"/);
  assert.match(engine, /loserObj\.notifPromptDismissed===true/);
});

function fakeSession(delayMs, counter){
  const rows=[{name:'Golden Slapper',score:9,tier:3},{name:'Iron Palm',score:7,tier:2}];
  return { user:{uid:'me'}, db:{}, fb:{ fsM:{
    collection:(...a)=>({a}), doc:(...a)=>({a}), orderBy:()=>({}), limit:(n)=>({n}),
    query:(c,...rest)=>({c,rest}),
    getDocs: async()=>{ counter.n++; await new Promise(r=>setTimeout(r,delayMs));
      return { forEach:cb=>rows.forEach((d,i)=>cb({id:i===0?'me':'other'+i,data:()=>d})) }; },
    getDoc: async()=>({exists:()=>false,data:()=>({})}), setDoc: async()=>{},
  }}};
}

test('leaderboard: cache makes repeat loads instant, prefetch parallel', async () => {
  const counter={n:0};
  _setLbSessionForTest(fakeSession(300,counter));
  const wk='2026-12-14';
  const t0=Date.now();
  const first=await fetchWeeklyTop({board:'prize',weekKey:wk,localEntry:{score:9,name:'Golden Slapper'}});
  const firstMs=Date.now()-t0;
  assert.equal(first.online,true); assert.equal(first.rows[0].isSelf,true);
  const t1=Date.now();
  const second=await fetchWeeklyTop({board:'prize',weekKey:wk});
  const secondMs=Date.now()-t1;
  assert.equal(second.cached,true);
  assert.equal(counter.n,1,'fresh cache must not hit network');
  assert.ok(secondMs < 50, `cached ${secondMs}ms`);
  assert.ok(getCachedWeeklyTop({board:'prize',weekKey:wk}).rows.length===2);
  // parallel prefetch of both boards ~ one delay, not two; prize fresh so only blitz fetches
  const t2=Date.now(); await prefetchWeeklyBoards(wk); const preMs=Date.now()-t2;
  assert.ok(preMs < 550, `prefetch ${preMs}ms`);
  assert.ok(getCachedWeeklyTop({board:'blitz',weekKey:wk}));
  console.log(`lb timing first=${firstMs}ms cached=${secondMs}ms prefetch=${preMs}ms fetches=${counter.n}`);
  invalidateWeeklyCache('prize',wk);
  assert.equal(getCachedWeeklyTop({board:'prize',weekKey:wk}),null);
  _setLbSessionForTest(null);
});

test('reminders are inexact: no SCHEDULE_EXACT_ALARM needed', () => {
  const now = new Date(2026, 11, 22, 10, 0, 0).getTime();
  const payloads = buildNotificationPayloads({
    chestUnlocked: true, chestClaimedToday: true, questsUnlocked: true,
    blitzChargeAt: now + 3600_000, prizeReadyAt: now + 3600_000,
    plinkoReadyAt: now + 3600_000, offlineUnlocked: true,
    dailyChallengeUnlocked: true, defeatedCount: 5,
  }, now);
  assert.ok(payloads.length >= 6, `payloads ${payloads.length}`);
  assert.ok(payloads.every(p => p.isExactNotification === false));
  assert.match(notif, /isExactNotification: false,\n\s+schedule: \{ at: new Date\(scheduledAt\) \}/);
  const manifest = fs.readFileSync(new URL('../android/app/src/main/AndroidManifest.xml', import.meta.url), 'utf8');
  assert.match(manifest, /SCHEDULE_EXACT_ALARM"\s+tools:node="remove"/);
});
