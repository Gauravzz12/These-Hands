// Firebase config for the "idle-slapper" project — WEEKLY LEADERBOARDS ONLY.
// Cloud save is Google Play Games Snapshots (src/game/playGames.js); no
// save data goes to Firestore anymore. These values are NOT secret — they
// only identify the Firebase project. Leaderboard writes are protected by
// firestore.rules. Setup record: FIREBASE_SETUP.md (repo root).
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAlPhCkQETnpps3-9So3V3ed6J9Nxm2ow4",
  authDomain: "idle-slapper.firebaseapp.com",
  projectId: "idle-slapper",
  storageBucket: "idle-slapper.firebasestorage.app",
  messagingSenderId: "371519306578",
  appId: "1:371519306578:web:f1532d959773f343c3988b"
};
