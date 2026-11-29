# Graph Report - these-hands  (2026-11-30)

## Corpus Check
- 30 files · ~78,686 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 23 file(s) not represented in the graph (top: .xml 10, (none) 3, .properties 2)

## Summary
- 791 nodes · 2125 edges · 46 communities (34 shown, 12 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 39 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `740134fa`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- buildBlitzTiersPanel
- package.json
- initGameEngine
- cloudSave.js
- draw
- fmtNum
- renderHub
- SkillEffectType
- .unlock
- react
- update
- .store
- dependencies
- enterHub
- gameEngine.js
- ExampleInstrumentedTest.java
- MainActivity.java
- renderWorlds
- .unlock
- castSpecial
- .oxlintrc.json
- scripts
- renderSelect
- PerkEffectType
- @revenuecat/purchases-capacitor
- BalanceConfig.cs
- BalanceConfig
- genQuests
- AttributeType
- RelicEffectType
- nativeBridge.js
- SpecialMoveEffectType
- EnemyTag
- CornermanCardId
- StreetBrawlAnomaly
- SkillActivationTrigger
- generate_android_icons.cjs
- SkinId
- atkRefDps

## God Nodes (most connected - your core abstractions)
1. `initGameEngine()` - 429 edges
2. `fmtNum()` - 52 edges
3. `switchTab()` - 44 edges
4. `update()` - 40 edges
5. `applyHit()` - 38 edges
6. `BalanceConfig` - 36 edges
7. `stats()` - 34 edges
8. `hasSkill()` - 32 edges
9. `spawnEnemy()` - 31 edges
10. `killEnemy()` - 30 edges

## Surprising Connections (you probably didn't know these)
- `initGameEngine()` --indirect_call--> `cloudGetStatus()`  [INFERRED]
  src/game/gameEngine.js → src/game/cloudSave.js
- `initGameEngine()` --indirect_call--> `compareSaveObjs()`  [INFERRED]
  src/game/gameEngine.js → src/game/cloudSave.js
- `App()` --calls--> `initGameEngine()`  [EXTRACTED]
  src/App.jsx → src/game/gameEngine.js
- `initGameEngine()` --calls--> `calcAttrCost()`  [EXTRACTED]
  src/game/gameEngine.js → src/game/config.js
- `attrCost()` --calls--> `calcAttrCost()`  [EXTRACTED]
  src/game/gameEngine.js → src/game/config.js

## Import Cycles
- 2-file cycle: `src/game/config.js -> src/game/enemies.js -> src/game/config.js`

## Communities (46 total, 12 thin omitted)

### Community 0 - "buildBlitzTiersPanel"
Cohesion: 0.40
Nodes (5): blitzPayText(), btLeague(), buildBlitzTiersPanel(), tickBlitz(), updateBlitzPanelProgress()

### Community 1 - "package.json"
Cohesion: 0.13
Nodes (19): devDependencies, oxlint@^1.88.0, puppeteer-core@^25.16.0, sharp@^0.35.5, @types/react@^19.3.0, @types/react-dom@^19.3.0, vite@^8.3.4, @vitejs/plugin-react@^6.1.2 (+11 more)

### Community 2 - "initGameEngine"
Cohesion: 0.06
Nodes (31): initGameEngine(), abilityDef(), closeMockCheckout(), closeStoreCheckoutModal(), confirmMockPurchase(), confirmStoreCheckoutModal(), defaultAttrs(), defaultChest() (+23 more)

### Community 3 - "cloudSave.js"
Cohesion: 0.18
Nodes (21): @capacitor-firebase/authentication, clearedCount(), cloudBoot(), cloudGetStatus(), cloudGoogle(), cloudNotifySaved(), cloudSignOut(), cloudSyncNow() (+13 more)

### Community 4 - "draw"
Cohesion: 0.10
Nodes (22): bossBgImg(), draw(), drawEnemy(), drawFlashCallout(), drawFx(), drawHands(), drawHandSprite(), drawSpecialFx() (+14 more)

### Community 5 - "fmtNum"
Cohesion: 0.10
Nodes (51): applySkinVisuals(), attrCurText(), attrFxText(), attrNextShort(), attrNextText(), buildSkinArt(), bundleCoinsOf(), buyCoinPack() (+43 more)

### Community 6 - "renderHub"
Cohesion: 0.09
Nodes (50): abilitiesHtml(), attrCap(), attrCost(), attrEffectiveCap(), attrLevelGate(), attrPermanentMax(), bulkAttrCost(), bulkAttrCount() (+42 more)

### Community 7 - "SkillEffectType"
Cohesion: 0.07
Nodes (27): SkillEffectType, BossDamage, BossSigParryMitigation, CoinMult, ColossusDamage, ComboCapBonus, ComboChargeBonus, ComboPersistOnSwitch (+19 more)

### Community 8 - ".unlock"
Cohesion: 0.40
Nodes (4): initShopFilters(), setShopFilter(), Sound, wireAccordion()

### Community 10 - "update"
Cohesion: 0.08
Nodes (79): activateFrenzy(), adDmgBoostActive(), advanceEndless(), advanceRush(), applyBossEffect(), applyHit(), applySignatureHit(), applySpecialHit() (+71 more)

### Community 11 - ".store"
Cohesion: 0.07
Nodes (67): acknowledgeSpecialUnlock(), activateCoinBoost(), activateDmgBoost(), checkAchievements(), chestPreview(), chestUnlocked(), claimChest(), claimSpecialUnlock() (+59 more)

### Community 12 - "dependencies"
Cohesion: 0.14
Nodes (14): dependencies, @capacitor/android@^8.6.0, @capacitor/cli@^8.6.0, @capacitor-community/admob@^8.3.0, @capacitor-firebase/authentication@^8.6.0, @capacitor/splash-screen@^8.0.2, firebase@^12.19.0, react-dom@^19.3.1 (+6 more)

### Community 13 - "enterHub"
Cohesion: 0.25
Nodes (8): enterHub(), fmtAway(), hidePlayLoader(), maybeShowAwayCard(), renderIntroCard(), setPlayProgress(), showIntro(), showPlayLoader()

### Community 14 - "gameEngine.js"
Cohesion: 0.05
Nodes (70): ABILITY_ICONS, ACH_ICON_FALLBACK, ACH_ICONS, ENEMY_ART, HAND_URI, ICON_URL_CACHE, iconUrl(), makeSprite() (+62 more)

### Community 17 - "renderWorlds"
Cohesion: 0.17
Nodes (17): ascendRelic(), bossSpecTip(), buyArt(), closeSigIntel(), openSigIntelWorld(), relicAscendReq(), relicDef(), relicDescText() (+9 more)

### Community 18 - ".unlock"
Cohesion: 0.27
Nodes (10): hideEndOverlay(), startTutorial(), tutAdvance(), tutBuild(), tutEnd(), tutGate(), tutNav(), tutPlace() (+2 more)

### Community 19 - "castSpecial"
Cohesion: 0.27
Nodes (15): barrierStats(), buySpecUpgrade(), castSpecial(), fmtMult(), renderSpecials(), renderSpecRail(), renderSpecRailCd(), specCdOf() (+7 more)

### Community 20 - ".oxlintrc.json"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 22 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, build:apk, build:bundle, cap:open, cap:sync, dev, lint (+2 more)

### Community 29 - "renderSelect"
Cohesion: 0.16
Nodes (19): bossSpecialFor(), chooseEnemy(), enemiesByStageMap(), enemyUnlocked(), ensureContracts(), getHighestStageCleared(), groupComplete(), groupRewardCoins() (+11 more)

### Community 30 - "PerkEffectType"
Cohesion: 0.09
Nodes (22): EvenLevelPerkConfig, PerkEffectType, CoinMult, CounterSlapDamageMult, CritChance, DamageMult, DamageReduction, DamageVsBoss (+14 more)

### Community 32 - "BalanceConfig.cs"
Cohesion: 0.15
Nodes (11): IdleSlapper.Config, BlitzTierConfig, ChapterGateConfig, CoinPackConfig, EmberArtConfig, EnemyConfig, SlapCoinBandConfig, WorldId (+3 more)

### Community 35 - "genQuests"
Cohesion: 0.33
Nodes (6): dailyStage(), dailyStageMult(), dailyTier(), genQuests(), highestDefeatedBounty(), seededPick()

### Community 36 - "AttributeType"
Cohesion: 0.13
Nodes (14): AttributeConfig, AttributeType, Accuracy, CoinMult, Combo, CritChance, CritDamage, Defense (+6 more)

### Community 37 - "RelicEffectType"
Cohesion: 0.14
Nodes (14): RelicConfig, RelicEffectType, CritBonus, EmberBonus, EnemyAttackSlow, EnemySpecialSlow, NonBossDamageMult, SetSkinSlapTriggerTo (+6 more)

### Community 38 - "nativeBridge.js"
Cohesion: 0.16
Nodes (9): @capacitor/app@^8.1.2, @capacitor/core@^8.6.0, @capacitor/status-bar@^8.0.4, @capacitor/app, @capacitor/core, @capacitor/status-bar, App(), NativeBridge (+1 more)

### Community 39 - "SpecialMoveEffectType"
Cohesion: 0.15
Nodes (11): SpecialMoveConfig, SpecialMoveEffectType, BlockNext, DamageMult, None, SelfBuff, StunDuration, SpecialMoveId (+3 more)

### Community 40 - "EnemyTag"
Cohesion: 0.29
Nodes (7): EnemyTag, Boss, Elite, FinalBoss, MiniBoss, Normal, WorldBoss

### Community 42 - "CornermanCardId"
Cohesion: 0.20
Nodes (10): CornermanCardConfig, CornermanCardId, CoachsSpotter, CornermansTowel, CutmansIcePack, HighRollerPurse, LoadedWraps, SavedByTheBell (+2 more)

### Community 44 - "StreetBrawlAnomaly"
Cohesion: 0.29
Nodes (7): AnomalyConfig, StreetBrawlAnomaly, Berserker, None, Pinata, SlapStorm, SuddenDeath

### Community 45 - "SkillActivationTrigger"
Cohesion: 0.33
Nodes (6): SkillActivationTrigger, ActiveDurationState, AlwaysOn, OnLowHpState, ProcEveryNSlaps, ProcOnHit

### Community 47 - "generate_android_icons.cjs"
Cohesion: 0.22
Nodes (7): densities, fs, generate(), path, resDir, sharp, srcIcon

### Community 48 - "SkinId"
Cohesion: 0.22
Nodes (9): HandSkinConfig, RealMoneyBundleConfig, SkinId, Classic, Hulk, InfinityGauntlet, SpiderMan, Thor (+1 more)

### Community 55 - "atkRefDps"
Cohesion: 0.67
Nodes (4): atkRefDps(), designMult(), expectedBuild(), expectedDps()

## Knowledge Gaps
- **111 isolated node(s):** `CoinMult`, `CounterSlapDamageMult`, `CritChance`, `DamageMult`, `DamageReduction` (+106 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 206 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `initGameEngine()` connect `initGameEngine` to `buildBlitzTiersPanel`, `cloudSave.js`, `draw`, `fmtNum`, `renderHub`, `nativeBridge.js`, `genQuests`, `.unlock`, `update`, `.store`, `enterHub`, `gameEngine.js`, `renderWorlds`, `.unlock`, `castSpecial`, `atkRefDps`, `renderSelect`?**
  _High betweenness centrality (0.475) - this node is a cross-community bridge._
- **Are the 32 inferred relationships involving `initGameEngine()` (e.g. with `cloudGetStatus()` and `compareSaveObjs()`) actually correct?**
  _`initGameEngine()` has 32 INFERRED edges - model-reasoned connections that need verification._
- **What connects `CoinMult`, `CounterSlapDamageMult`, `CritChance` to the rest of the system?**
  _111 weakly-connected nodes found - possible missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.12554112554112554 - nodes in this community are weakly interconnected._
- **Why does `@capacitor-firebase/authentication` connect `cloudSave.js` to `package.json`, `dependencies`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Should `initGameEngine` be split into smaller, more focused modules?**
  _Cohesion score 0.06448202959830866 - nodes in this community are weakly interconnected._
- **Why does `cloudGoogle()` connect `cloudSave.js` to `initGameEngine`, `gameEngine.js`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._