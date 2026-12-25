# Hardening runbook — Firestore rules, App Check, server verification

State in code (v48): `firestore.rules` is the hardened leaderboard-only ruleset;
`firebase.json` + `.firebaserc` (project `idle-slapper`) make it deployable with
the Firebase CLI; the Android app attests with Play Integrity via
`@capacitor-firebase/app-check` and forwards the token to the Firebase JS SDK
(`src/game/firebaseSession.js`). Web attests with reCAPTCHA v3 only when built
with `VITE_FIREBASE_RECAPTCHA_SITE_KEY`.

## 1. Deploy firestore.rules (console or CLI)
- CLI: `npm i -g firebase-tools && firebase login && firebase deploy --only firestore:rules`
- Or Firebase Console → Firestore Database → Rules → paste `firestore.rules` → Publish.
- Verify in Rules Playground: unauthenticated write denied; own-entry write with
  a curated handle allowed; free-text name / score > caps denied.

## 2. App Check — monitor first, enforce later (order matters)
Enforcing before real clients send valid tokens breaks leaderboards.
1. Firebase Console → App Check → Apps → Android `com.idleslapper.game` →
   register **Play Integrity** (needs the Play app-signing SHA-256 already on
   the Firebase Android app; add it from Play Console → App integrity if asked).
2. Ship v48 (internal → closed). In App Check → APIs, watch Firestore/Auth
   metrics: verified requests should appear from the new build.
3. Web: register the web app with reCAPTCHA v3, put the site key in the Vercel
   env as `VITE_FIREBASE_RECAPTCHA_SITE_KEY`, redeploy. (Without this, web
   leaderboard requests are unverified and enforcement would cut them off —
   either add the key or accept web leaderboards going dark at enforcement.)
4. Only when verified share is high (old builds aged out): App Check → APIs →
   Cloud Firestore → **Enforce**; same for Authentication if desired.
5. Debug builds/emulators: register a debug token in App Check → Apps →
   Manage debug tokens; never ship the debug provider in release.

## 3. Optional server-side verification (needs Blaze plan)
Project is on Spark; Cloud Functions require Blaze, so `functions/` is
ready-but-not-deployed:
- `submitLeaderboardScore` callable (App Check + Auth enforced, caps/enums
  mirrored). After deploy, switch `submitWeeklyScore` to call it and set
  rules `allow create, update: if false;` (function writes via Admin SDK).
- `revenueCatWebhook` records entitlement state; RevenueCat already verifies
  Play receipts server-side — this only matters once something server-side
  checks VIP/no-ads. Set `RC_WEBHOOK_SECRET` and the same value as the
  Authorization header in RevenueCat webhook settings.
- Deploy (Blaze): `cd functions && npm i && cd .. && firebase deploy --only functions`
