# Play Store Compliance & Data Safety — 2026-12-22

> Source of truth for the Data Safety form at production. **Do not edit
> Play Console declarations while the closed-test review is pending**;
> apply corrections after approval, before production rollout.
> `firestore.rules` in repo is ready to publish (leaderboards-only,
> owner-delete added 2026-12-22, stale `endless` board removed) —
> publishing it in Firebase Console is a manual step.

## What the app actually does (audited 2026-12-22)

| System | Data | Notes |
|---|---|---|
| Local save | Progress on device | localStorage/WebView storage |
| Google Play Games | Player ID, display name, avatar; save snapshot file | Optional sign-in; guest play available |
| Firebase Auth + Firestore | Anonymous (or existing) UID; leaderboard entry: generated handle, score, tier, prestige, title/emblem, week | Leaderboards ONLY — no save data in Firebase |
| Firebase Crashlytics (new v40) | Crash logs, stack traces, device model/OS, app version | No user ID/custom keys set |
| Google AdMob (+UMP consent) | Advertising ID, IP/approx location, ad interactions, device info | Banner/interstitial/rewarded; Privacy Options entry in Settings |
| Play Billing + RevenueCat | Purchase tokens/receipts, entitlement state; Play Games player ID as RevenueCat app-user ID when signed in | No card data |
| Play In-App Review (new v40) | Handled by Google Play; app learns nothing about rating | Prompt after boss wins, quota-gated, never incentivised |
| Notifications | Local only, opt-in | No push server |

Permissions: INTERNET, POST_NOTIFICATIONS (+ AD_ID merged by AdMob SDK).

## Data Safety answers

- Collects/shares data: **Yes**
- **Personal info → User IDs**: Play Games player ID + Firebase UID.
  Collected, linked to identity, App functionality. Not shared
  (RevenueCat receives player ID as app-user ID for purchases — declare
  shared with RevenueCat for App functionality if form asks per-type).
- **Personal info → Name**: Play Games display name (only if signed in).
  Collected, linked, App functionality. Not shared.
- **App activity → Other actions / Game progress**: cloud-save snapshot
  (Play Games) + leaderboard entry (Firestore). Collected, linked,
  App functionality. Not shared.
- **App info & performance → Crash logs**: Crashlytics. Collected, NOT
  linked to identity (no user ID set), Analytics/App functionality.
  Shared with Google (Firebase) as processor.
- **App info & performance → Diagnostics**: Crashlytics device/OS info.
  Same as crash logs.
- **Device or other IDs**: Advertising ID via AdMob. Collected + shared,
  Advertising. Advertising ID declaration: **Yes**.
- **Location → Approximate**: AdMob (IP-derived). Collected + shared,
  Advertising. Not linked.
- **Financial info → Purchase history**: Play Billing/RevenueCat.
  Collected, linked, App functionality.
- Encrypted in transit: **Yes**.
- Deletion: **Yes** — in-app Settings → DELETE MY DATA (cloud snapshot,
  leaderboard entries + account, local progress) + email request path
  in privacy policy. Account-deletion web link for Play Console: use
  the privacy policy URL section 5 until a dedicated page exists.

## Content rating notes

- Mild cartoon/fantasy violence (slapping, no blood/gore).
- **Simulated gambling: YES** — Vault Arcade (Plinko/Mines/Wheel) uses
  in-game coins only, no real-money gambling or prizes. (Old metadata
  said "Gambling: None" — that was wrong; fix at next rating update.)
- In-app purchases: Yes. Ads: Yes. User-generated content: none
  (handles/titles are curated word lists, no free text, no chat).
- Target audience: not designed for children; ads + simulated gambling
  + IAP present.

## In-app compliance surfaces (v40)

- Settings → PRIVACY OPTIONS: opens UMP privacy-options form when
  Google requires it; honest toast otherwise.
- Settings → PRIVACY POLICY: opens live policy page.
- Settings → DELETE MY DATA: two-tap confirm; deletes leaderboard
  entries (last 8 weeks, both boards) → Firebase account → Play Games
  snapshot → local save/slots/caches; failures keep local progress and
  report which part failed. Note: leaderboard entries older than
  8 weeks under the same UID are not reachable from the client; they
  hold only generated handle + score. Email path covers those.
- Review prompt: after boss/mini/world-boss victory only, ≥3 boss wins,
  ≤1 ask/90 days, ≤3 asks/device, no incentive, no rating filter.

## Manual console actions (after review approval)

1. Publish updated `firestore.rules` in Firebase Console.
2. Update Data Safety per table above (Play Games + Crashlytics rows).
3. Content rating: simulated gambling = Yes.
4. Enable Crashlytics in Firebase Console if prompted on first report.
5. Apply PLAY_STORE_LISTING.md copy; set AI-generated-asset label for
   listing art if applicable.
6. Account deletion URL field: privacy policy URL (section 5).
