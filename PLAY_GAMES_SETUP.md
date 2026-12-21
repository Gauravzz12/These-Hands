# Google Play Games Services — Setup

Play Games sign-in + Snapshots is THE cloud save. The old Firestore save
sync was removed (2026-12-21); Firebase remains only for weekly
leaderboards (`src/game/firebaseSession.js`, anonymous/existing session,
no save data). Web has no cloud save — progress stays on the device and
the UI says so.

Sign-out / switch account: Play Games v2 has no in-game sign-out API
(Google removed it). In-game SIGN OUT is a local disconnect (flush, stash
per-account slot, stop syncing, remembered across launches). SWITCH
ACCOUNT disconnects and opens Play Games/Settings with the exact path
(Settings → Google → All services → Play Games → Sign in account →
Idle Slapper → Change); on return, SIGN IN detects the new player id and
swaps saves per-account — previous save stashed under its owner, new
account loads its own slot/snapshot or starts fresh. Pushes are blocked
while the signed-in player is not the local save owner.

Code is DONE and dormant: in-house Capacitor plugin
(`android/app/src/main/java/com/thesehands/game/PlayGamesPlugin.java`) on
Google's official `play-services-games-v2` SDK (22.1.0), JS layer in
`src/game/playGames.js`. Until step 4 below, the plugin reports
`configured=false`, never initialises the SDK, and the local save behaves
exactly as before. No community plugin is used (the Capacitor PGS plugins are 0.x).

Snapshot: one slot, name `idle-slapper-save`, payload = the exact signed
save string. Push is debounced 15s after saves, flushed on hide; load
compares progress before applying (never overwrites a further-ahead save).

## Console steps (Play Console + Google Cloud, account owner)

### 1. Create the Play Games Services project

Play Console → Idle Slapper → **Grow → Play Games Services → Setup and
management → Configuration**:

- If asked whether the game uses Google APIs: prefer **using the existing
  Google Cloud project `idle-slapper`** (the Firebase project, number
  371519306578) so OAuth clients/SHA-1s already registered there are
  reused. If the console forces a new project, that also works — the
  credentials in step 2 must then be created in that new project.
- Name: `Idle Slapper`. Category: game.
- Note the **numeric Project ID / app id** shown on the Configuration page
  (digits only). That is the value for step 4.

### 2. Credentials (OAuth Android clients)

Configuration page → **Credentials → Add credential → Android**:

- Package name: `com.idleslapper.game`
- One credential per signing SHA-1 that must sign in. Internal-testing /
  production installs are signed by Play App Signing; locally built release
  AABs use the upload key. Add at least:
  - App signing key: `C9:82:CA:09:48:A9:D2:88:A6:CC:4E:AC:C0:13:0F:DF:FA:06:65:1E`
  - Upload key: `35:25:C2:D8:DB:A8:CD:78:CF:33:FE:E2:F5:1D:A0:08:A8:42:D1:67`
  - (Optional, for debug builds) debug keystore SHA-1:
    `keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey`
- If the flow sends you to Google Cloud Console to create the OAuth client,
  create an **Android** OAuth client with the same package + SHA-1 in the
  project from step 1, then select it back in Play Console. A **Web** OAuth
  client is only needed for server-side access — not used here, skip it.
- OAuth consent screen (Google Cloud → APIs & Services): app name
  `Idle Slapper`, support email, scopes `auth/games` (and
  `auth/drive.appdata` if offered — Snapshots storage). While the consent
  screen / PGS is unpublished, only listed **test users** can sign in.

### 3. Enable Saved Games + add testers, publish

- Configuration page: make sure **Saved Games** is enabled (some console
  layouts: Play Games Services → Setup and management → Configuration →
  Saved Games toggle). Without it, snapshot calls fail.
- **Testers** tab: add the Google account(s) used on the test phone.
- **Review and publish** the Play Games Services configuration. Until
  published, only testers can sign in; after publishing, all players can.
- Achievements/leaderboards are NOT required for sign-in + snapshots.

### 4. Put the app id in the app (code, one line)

`android/app/src/main/res/values/strings.xml`:

```xml
<string name="play_games_app_id" translatable="false">PASTE_NUMERIC_ID</string>
```

(replacing the placeholder `0`). The manifest meta-data
`com.google.android.gms.games.APP_ID` already points at this string.
Then rebuild the AAB (next versionCode) and roll to internal testing.

### 5. Verify on device

- Fresh install from internal testing → menu shows the account row;
  Play Games auto-signs-in if the phone has a Play Games profile, else
  tap **SIGN IN WITH GOOGLE PLAY**.
- Settings → CLOUD SAVE badge reads **PLAY GAMES LINKED**, status shows
  the player name.
- Play a fight, wait ~15s (or minimise), reinstall / second device with
  the same Play account → further-ahead save loads.
- Sign-in failure with status/error 10 = SHA-1/package mismatch (step 2);
  "app not correctly configured" = app id mismatch (steps 1/4) or PGS not
  published and account not a tester (step 3).

## Data safety / privacy

Play Games profile (player id, display name, avatar) + save file are
collected for app functionality, linked to the account. Reflect this in
the Data safety form and privacy policy. Firebase is now leaderboard-only
(anonymous id + weekly score entries).

## Turning it off

Set `play_games_app_id` back to `0` and rebuild. Local progress is
unaffected; there is no other cloud save to fall back to.
