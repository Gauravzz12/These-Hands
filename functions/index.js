// OPTIONAL hardening — NOT deployed on the Spark plan.
// Cloud Functions require the Blaze (pay-as-you-go) plan. This code is ready
// to deploy when/if the project upgrades; until then the client writes
// leaderboards directly under firestore.rules + App Check (monitor first).
// See docs/HARDENING.md for the full sequence and client switch-over.
const { onCall, onRequest, HttpsError } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const admin = require('firebase-admin');

admin.initializeApp();
const db = admin.firestore();

// Server-side leaderboard submission: App Check + Auth enforced, same caps
// and closed enums as firestore.rules, score can only move up. When this is
// live, tighten firestore.rules to `allow create, update: if false;` so the
// function (Admin SDK, bypasses rules) is the only writer.
exports.submitLeaderboardScore = onCall(
  { enforceAppCheck: true, region: 'asia-south1' },
  async (req) => {
    if (!req.auth) throw new HttpsError('unauthenticated', 'Sign in required.');
    const d = req.data || {};
    const board = d.board === 'blitz' ? 'blitz' : 'prize';
    const weekKey = String(d.weekKey || '').slice(0, 10);
    if (!/^[0-9]{4}-(0[1-9]|1[0-2])-([0-2][0-9]|3[01])$/.test(weekKey)) {
      throw new HttpsError('invalid-argument', 'Bad weekKey.');
    }
    const raw = Math.floor(Number(d.score) || 0);
    const score = board === 'prize' ? Math.min(200, raw) : Math.min(1e15, raw);
    if (score < 1) throw new HttpsError('invalid-argument', 'Bad score.');
    const ref = db.doc(`leaderboards/${weekKey}_${board}/entries/${req.auth.uid}`);
    const prev = await ref.get();
    if (prev.exists && (prev.data().score || 0) > score) return { ok: true, skippedLower: true };
    await ref.set({
      uid: req.auth.uid,
      board,
      weekKey,
      name: String(d.name || 'Golden Slapper').slice(0, 18),
      score,
      tier: board === 'prize' ? 0 : Math.max(0, Math.min(20, Math.floor(Number(d.tier) || 0))),
      prestige: Math.max(0, Math.min(50, Math.floor(Number(d.prestige) || 0))),
      emblem: ['', 'emblem_pinata_26', 'emblem_storm_26', 'emblem_infernal_26'].includes(d.emblem) ? d.emblem : '',
      title: String(d.title || '').slice(0, 32),
      titleEmblem: ['', 'hand', 'banana', 'goose', 'crown', 'trophy', 'dragon'].includes(d.titleEmblem) ? d.titleEmblem : '',
      updatedAt: Date.now(),
    });
    return { ok: true };
  },
);

// RevenueCat webhook: RevenueCat already verifies Google Play receipts
// server-side; this records entitlement state per app-user-id so a rooted
// client cannot forge VIP/no-ads for anything server-checked later.
// Set the same secret in RevenueCat -> Integrations -> Webhooks ->
// Authorization header, and: firebase functions:secrets:set RC_WEBHOOK_SECRET
const RC_SECRET = defineSecret('RC_WEBHOOK_SECRET');
exports.revenueCatWebhook = onRequest(
  { secrets: [RC_SECRET], region: 'asia-south1' },
  async (req, res) => {
    if (req.get('authorization') !== RC_SECRET.value()) { res.status(401).send('no'); return; }
    const ev = (req.body && req.body.event) || {};
    const uid = String(ev.app_user_id || '');
    if (!uid) { res.status(400).send('no uid'); return; }
    await db.doc(`entitlements/${uid}`).set({
      type: String(ev.type || ''),
      productId: String(ev.product_id || ''),
      entitlementIds: Array.isArray(ev.entitlement_ids) ? ev.entitlement_ids : [],
      updatedAt: Date.now(),
    }, { merge: true });
    res.status(200).send('ok');
  },
);
