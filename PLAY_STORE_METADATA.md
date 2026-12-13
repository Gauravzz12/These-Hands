# Google Play Store Listing & Metadata — Idle Slapper

Use the text and assets below when filling out your Google Play Console store presence.

> **ASO update 2026-12-03:** Title and short description replaced with the ASO-optimized copy (see the ASO pass doc). Full description scrubbed of IP character names and stale claims (the removed counter mechanic, the inflated boss count), then replaced with the ASO pass's fully rewritten description (regenerated 2026-12-03; 2,398/4,000 chars).

---

## 1. Store Text & Descriptions

### App Name (Max 30 characters)
`Idle Slapper: Clicker RPG`  *(25 / 30 chars)*

### Short Description (Max 80 characters)
`A silly idle slap game: big bosses, belt ranks and coins while you're away`  *(74 / 80 chars)*

### Full Description (Up to 4,000 characters)
*(2,398 / 4,000 chars)*

```markdown
This is an idle slap game built around one simple joy: slapping ridiculous bosses until they fall over — and getting paid for every slap. No skill required. Timing helps. A grudge against a mime helps more.

🥊 60 STAGES OF BOSS FIGHTS
Work through 60 stages in 12 groups, from a humble Training Dummy all the way up to the Dragon Lord. Every fifth fight is a mini-boss, and bosses guard each chapter pair with a telegraphed special move — when the warning flashes, get ready. Expect banana barrages, iron bulwark shields, furnace beams, and bosses who really should have seen the slap coming. Fill the Frenzy gauge as you slap, then let loose a supersonic barrage when it pops.

🌋 TWO MORE WORLDS
Finish the campaign and the portals open. The Asura Realm and the Shadow Verse add 12 more enemies, including a ten-headed demon king and the Dark Slapper himself. They hit much harder. By then, so do you. World fights also pay out in embers, the worlds' own currency.

⚡ MODES FOR EVERY MOOD
Blitz for pure speed. Boss Rush for back-to-back bosses. Endless to find out how long you last. And daily Dojo contracts when you want a bounty with your name on it — they refresh every day and pay out properly.

📈 NUMBERS THAT GO SILLY
Level up 12 attributes, unlock skills and abilities, and climb the belt ranks from Yellow all the way to Grandmaster. Counter-Block turns incoming hits into free counter-slaps, crits land in the billions, and your coin pile stops making sense in the best way.

🧤 HERO HANDS
Unlock superhero-style hand skins, each with a tap-to-fire power: snare a boss in webs, call down thunder, unleash titan fists, or stop time mid-fight. Half the fun is the build. The other half is the outfit. New hands turn up from bosses, chests and the shop — collecting the whole set is a problem you will enjoy having.

💤 IT PLAYS WHILE YOU DON'T
Your hands keep earning coins offline, so you always come back to a pile. Daily quests, daily rewards and streak chests keep it growing — check in, cash in, slap on.

The honest bit: Idle Slapper is free. There are ads and optional purchases, but nothing you actually need is locked behind paying. Slapping is free forever.

So — ready to climb from dummy-slapper to legend? If your perfect idle slap game has real boss fights, clicker RPG progression, offline earnings and a sense of humor, you just found it. This is that idle slap game. Download it and start slapping.
```

---

## 2. Store Categorization & Tags

- **Application Type**: Game
- **Category**: Action / Casual / Arcade
- **Tags**:
  - Idle
  - Clicker
  - Beat 'em up
  - Casual
  - Pixel Art
  - Single Player
  - Offline

---

## 3. Mandatory Graphics Checklist

| Asset | Size | Format | Required |
| :--- | :--- | :--- | :--- |
| **App Icon** | 512 x 512 px | 32-bit PNG, max 1MB (No alpha/transparency) | Yes |
| **Feature Graphic** | 1024 x 500 px | JPEG or 24-bit PNG, max 15MB (No alpha) | Yes |
| **Phone Screenshots** | Min 2, Max 8 | JPEG or 24-bit PNG (16:9 or 18:9, e.g. 1080x1920 or 1080x2400) | Yes (At least 4 recommended) |

### Recommended Screenshot Captures:
1. **Battle Screen**: Live slap combat showing floating damage numbers, combo counter, and boss HP bar.
2. **Hero Hand Wardrobe**: The skin selector showcasing the unlockable hero hand skins and their tap-to-fire powers.
3. **Attribute Upgrade Tree**: Upgrading Power, Speed, Crit, and Defense.
4. **Bazaar / Vault**: Gem packs, Starter Bundles, and Daily Chest streak.
5. **Main Menu / Hub**: Showing the circular 2X Coin & 2X Damage ad boosters and active passive showcase.

---

## 4. IARC Content Rating Guidance

When completing the Content Rating questionnaire:
- **Violence**: Mild Cartoon / Fantasy Violence (characters are cartoon hands slapping each other; no blood, no gore, no realistic dismemberment).
- **Fear / Horror**: None.
- **Gambling**: None (no real money gambling or simulated casino games).
- **In-App Purchases**: Yes (Digital currency & character skins).
- **Shares Location / Personal Info**: No.
- **Expected Rating**: Everyone 10+ (ESRB) / PEGI 7.

---

## 5. Data Safety Form Answers

> Updated 2026-12-08 to include Firebase Cloud Save (Auth + Firestore), which was
> added after this template was first written — see `FIREBASE_SETUP.md` §8.
> The full entry-by-entry sheet (collected/shared, purposes, SDK source) is in
> `play-console-readiness-2026-12-08.md` in the goal files.

- **Does your app collect or share user data?**: Yes — via Google AdMob, Google Play Billing / RevenueCat, and Firebase (Authentication + Cloud Firestore).
- **Personal info → User IDs**: Firebase Authentication user ID (anonymous device session, or Google account ID if the player links Google Sign-In). Collected, linked to the user's identity, used for App functionality (cloud save sync). Not shared.
- **App activity → Other actions**: The cloud save document (game progress: stages cleared, currencies, unlocks) stored in Cloud Firestore under the user's ID. Collected, linked to the user's identity, used for App functionality. Not shared.
- **Location**: Approximate location (collected and shared by AdMob for ad serving; not linked to user identity).
- **Financial Info → Purchase history**: Managed by Google Play for in-app billing; RevenueCat processes purchase receipts/tokens to credit items. Collected, used for App functionality.
- **Device or other IDs**: Device / Advertising ID (collected and shared by AdMob for ads and analytics; the release manifest merges `com.google.android.gms.permission.AD_ID` from the AdMob SDK, so the separate **Advertising ID declaration must be answered "Yes"**).
- **Is data encrypted in transit?**: Yes (all traffic via HTTPS).
- **Can users request data deletion?**: Yes (reset the advertising ID or clear app data for local/ad data; contact us to delete the cloud save stored for your account).

