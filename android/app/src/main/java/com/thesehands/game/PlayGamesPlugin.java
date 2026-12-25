package com.thesehands.game;

import android.app.Activity;
import android.content.Intent;
import android.provider.Settings;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.common.api.ApiException;
import com.google.android.gms.games.PlayGames;
import com.google.android.gms.games.PlayGamesSdk;
import com.google.android.gms.games.Player;
import com.google.android.gms.games.SnapshotsClient;
import com.google.android.gms.games.snapshot.Snapshot;
import com.google.android.gms.games.snapshot.SnapshotMetadata;
import com.google.android.gms.games.snapshot.SnapshotMetadataChange;

import java.nio.charset.StandardCharsets;

/**
 * Google Play Games Services v2 bridge (sign-in + Snapshots cloud save).
 *
 * In-house Capacitor plugin on Google's official SDK
 * (com.google.android.gms:play-services-games-v2) — the community Capacitor
 * plugins for PGS are 0.x and unproven, and this surface is small.
 *
 * This is THE cloud save (Firestore save sync was removed). Graceful when
 * unconfigured: until the numeric PGS app id is in res/values/strings.xml
 * (play_games_app_id), every method resolves with configured=false and the
 * SDK is never initialised, so no error UI can appear and the local save
 * keeps working. See PLAY_GAMES_SETUP.md.
 *
 * Play Games v2 has no in-game sign-out API (Google removed it; account
 * management lives in OS settings), so sign-out/switch is a JS-side local
 * disconnect plus openAccountSettings() below.
 */
@CapacitorPlugin(name = "PlayGames")
public class PlayGamesPlugin extends Plugin {

    private boolean sdkInitialised = false;

    /** PGS app id from strings.xml; null while still the placeholder. */
    private String appId() {
        try {
            int resId = getContext().getResources()
                    .getIdentifier("play_games_app_id", "string", getContext().getPackageName());
            if (resId == 0) return null;
            String v = getContext().getString(resId).trim();
            if (v.isEmpty() || !v.matches("[0-9]{5,}")) return null;
            return v;
        } catch (Exception e) {
            return null;
        }
    }

    private boolean ensureSdk() {
        if (appId() == null) return false;
        if (!sdkInitialised) {
            try {
                PlayGamesSdk.initialize(getContext());
                sdkInitialised = true;
            } catch (Exception e) {
                return false;
            }
        }
        return true;
    }

    private JSObject notConfigured() {
        JSObject ret = new JSObject();
        ret.put("configured", false);
        ret.put("signedIn", false);
        return ret;
    }

    // Full diagnostic: ApiException status code is THE clue for PGS
    // failures (10 = developer error / SHA-1+package mismatch,
    // 12501 = sign-in cancelled/blocked, 12502 = in progress,
    // 7 = network, 8 = internal). Never swallow it.
    private String errText(Exception e) {
        if (e == null) return "unknown";
        String m = e.getMessage();
        String base = (m == null || m.isEmpty()) ? e.getClass().getSimpleName() : m;
        if (e instanceof ApiException) {
            int code = ((ApiException) e).getStatusCode();
            return "code " + code + " (" + codeName(code) + "): " + base;
        }
        return base;
    }

    private String codeName(int code) {
        switch (code) {
            case 0: return "SUCCESS";
            case 4: return "SIGN_IN_REQUIRED";
            case 7: return "NETWORK_ERROR";
            case 8: return "INTERNAL_ERROR";
            case 10: return "DEVELOPER_ERROR - check SHA-1/package/app id in Play Console credentials";
            case 16: return "CANCELED";
            case 12500: return "SIGN_IN_FAILED";
            case 12501: return "SIGN_IN_CANCELLED_OR_BLOCKED - check OAuth consent/test users";
            case 12502: return "SIGN_IN_CURRENTLY_IN_PROGRESS";
            default: return "status " + code;
        }
    }

    private void reject(PluginCall call, Exception e) {
        String code = (e instanceof ApiException)
                ? String.valueOf(((ApiException) e).getStatusCode()) : null;
        if (code != null) call.reject(errText(e), code);
        else call.reject(errText(e));
    }

    @PluginMethod
    public void initialize(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("configured", ensureSdk());
        ret.put("appId", appId());
        ret.put("packageName", getContext().getPackageName());
        call.resolve(ret);
    }

    @PluginMethod
    public void isAuthenticated(PluginCall call) {
        if (!ensureSdk()) { call.resolve(notConfigured()); return; }
        Activity activity = getActivity();
        PlayGames.getGamesSignInClient(activity).isAuthenticated()
                .addOnSuccessListener(result -> {
                    JSObject ret = new JSObject();
                    ret.put("configured", true);
                    ret.put("signedIn", result != null && result.isAuthenticated());
                    call.resolve(ret);
                })
                .addOnFailureListener(e -> {
                    JSObject ret = new JSObject();
                    ret.put("configured", true);
                    ret.put("signedIn", false);
                    ret.put("error", errText(e));
                    if (e instanceof ApiException) ret.put("errorCode", ((ApiException) e).getStatusCode());
                    call.resolve(ret);
                });
    }

    /** Manual sign-in: shows the Play Games account UI if needed. */
    @PluginMethod
    public void signIn(PluginCall call) {
        if (!ensureSdk()) { call.resolve(notConfigured()); return; }
        Activity activity = getActivity();
        PlayGames.getGamesSignInClient(activity).signIn()
                .addOnSuccessListener(result -> {
                    JSObject ret = new JSObject();
                    ret.put("configured", true);
                    ret.put("signedIn", result != null && result.isAuthenticated());
                    call.resolve(ret);
                })
                .addOnFailureListener(e -> reject(call, e));
    }

    @PluginMethod
    public void getPlayer(PluginCall call) {
        if (!ensureSdk()) { call.resolve(notConfigured()); return; }
        Activity activity = getActivity();
        PlayGames.getPlayersClient(activity).getCurrentPlayer()
                .addOnSuccessListener((Player player) -> {
                    JSObject ret = new JSObject();
                    ret.put("configured", true);
                    ret.put("signedIn", player != null);
                    if (player != null) {
                        ret.put("playerId", player.getPlayerId());
                        ret.put("displayName", player.getDisplayName());
                        try {
                            if (player.getHiResImageUri() != null) {
                                ret.put("avatarUrl", player.getHiResImageUri().toString());
                            } else if (player.getIconImageUri() != null) {
                                ret.put("avatarUrl", player.getIconImageUri().toString());
                            }
                        } catch (Exception ignored) {}
                    }
                    call.resolve(ret);
                })
                .addOnFailureListener(e -> reject(call, e));
    }

    private interface SnapshotCallback {
        void onSnapshot(Snapshot snapshot);
        void onError(Exception e);
    }

    /**
     * Open a snapshot, resolving PGS-level conflicts in favour of the server
     * copy. The JS layer then compares progress against the local save and
     * decides apply-vs-push, so conflict policy here only needs to hand back
     * one consistent snapshot.
     */
    private void openSnapshot(String name, boolean createIfNotFound, SnapshotCallback cb) {
        Activity activity = getActivity();
        SnapshotsClient client = PlayGames.getSnapshotsClient(activity);
        client.open(name, createIfNotFound, SnapshotsClient.RESOLUTION_POLICY_MOST_RECENTLY_MODIFIED)
                .addOnSuccessListener(result -> {
                    if (result == null) { cb.onError(new Exception("empty snapshot result")); return; }
                    if (!result.isConflict()) {
                        cb.onSnapshot(result.getData());
                        return;
                    }
                    SnapshotsClient.SnapshotConflict conflict = result.getConflict();
                    if (conflict == null) { cb.onError(new Exception("snapshot conflict without data")); return; }
                    client.resolveConflict(conflict.getConflictId(), conflict.getSnapshot())
                            .addOnSuccessListener(resolved -> {
                                if (resolved != null && !resolved.isConflict()) {
                                    cb.onSnapshot(resolved.getData());
                                } else if (resolved != null && resolved.getConflict() != null) {
                                    // Still conflicted: take server copy, discard local conflict copy.
                                    Snapshot server = resolved.getConflict().getSnapshot();
                                    try { client.discardAndClose(resolved.getConflict().getConflictingSnapshot()); } catch (Exception ignored) {}
                                    cb.onSnapshot(server);
                                } else {
                                    cb.onError(new Exception("snapshot conflict unresolved"));
                                }
                            })
                            .addOnFailureListener(cb::onError);
                })
                .addOnFailureListener(cb::onError);
    }

    private static final String SNAPSHOT_NAME = "idle-slapper-save";

    @PluginMethod
    public void loadSnapshot(PluginCall call) {
        if (!ensureSdk()) { call.resolve(notConfigured()); return; }
        openSnapshot(SNAPSHOT_NAME, false, new SnapshotCallback() {
            @Override public void onSnapshot(Snapshot snapshot) {
                JSObject ret = new JSObject();
                ret.put("configured", true);
                if (snapshot == null) {
                    ret.put("found", false);
                    call.resolve(ret);
                    return;
                }
                try {
                    byte[] bytes = snapshot.getSnapshotContents().readFully();
                    SnapshotMetadata meta = snapshot.getMetadata();
                    ret.put("found", bytes != null && bytes.length > 0);
                    if (bytes != null && bytes.length > 0) {
                        ret.put("data", new String(bytes, StandardCharsets.UTF_8));
                    }
                    if (meta != null) {
                        ret.put("description", meta.getDescription());
                        ret.put("lastModified", meta.getLastModifiedTimestamp());
                        ret.put("progressValue", meta.getProgressValue());
                    }
                } catch (Exception e) {
                    call.reject(errText(e));
                    return;
                } finally {
                    try {
                        PlayGames.getSnapshotsClient(getActivity()).discardAndClose(snapshot);
                    } catch (Exception ignored) {}
                }
                call.resolve(ret);
            }
            @Override public void onError(Exception e) {
                // A missing snapshot surfaces as an error on some SDK paths;
                // treat "not found" as an empty slot, not a failure.
                String msg = errText(e);
                if (msg != null && (msg.contains("not found") || msg.contains("NOT_FOUND")
                        || msg.contains("Snapshot not found"))) {
                    JSObject ret = new JSObject();
                    ret.put("configured", true);
                    ret.put("found", false);
                    call.resolve(ret);
                } else {
                    reject(call, e);
                }
            }
        });
    }

    @PluginMethod
    public void saveSnapshot(PluginCall call) {
        if (!ensureSdk()) { call.resolve(notConfigured()); return; }
        String data = call.getString("data");
        if (data == null || data.isEmpty()) { call.reject("saveSnapshot: data is required"); return; }
        String description = call.getString("description", "Idle Slapper save");
        Long progress = call.getLong("progressValue");
        Long played = call.getLong("playedTimeMillis");
        openSnapshot(SNAPSHOT_NAME, true, new SnapshotCallback() {
            @Override public void onSnapshot(Snapshot snapshot) {
                if (snapshot == null) { call.reject("saveSnapshot: could not open snapshot"); return; }
                try {
                    snapshot.getSnapshotContents().writeBytes(data.getBytes(StandardCharsets.UTF_8));
                    SnapshotMetadataChange.Builder builder = new SnapshotMetadataChange.Builder()
                            .setDescription(description);
                    if (progress != null && progress > 0) builder.setProgressValue(progress);
                    if (played != null && played > 0) builder.setPlayedTimeMillis(played);
                    PlayGames.getSnapshotsClient(getActivity())
                            .commitAndClose(snapshot, builder.build())
                            .addOnSuccessListener(meta -> {
                                JSObject ret = new JSObject();
                                ret.put("configured", true);
                                ret.put("saved", true);
                                if (meta != null) ret.put("lastModified", meta.getLastModifiedTimestamp());
                                call.resolve(ret);
                            })
                            .addOnFailureListener(e -> reject(call, e));
                } catch (Exception e) {
                    try { PlayGames.getSnapshotsClient(getActivity()).discardAndClose(snapshot); } catch (Exception ignored) {}
                    call.reject(errText(e));
                }
            }
            @Override public void onError(Exception e) { call.reject(errText(e)); }
        });
    }

    /**
     * Delete the cloud-save snapshot (account/data deletion path).
     * Missing snapshot counts as already deleted.
     */
    @PluginMethod
    public void deleteSnapshot(PluginCall call) {
        if (!ensureSdk()) { call.resolve(notConfigured()); return; }
        openSnapshot(SNAPSHOT_NAME, false, new SnapshotCallback() {
            @Override public void onSnapshot(Snapshot snapshot) {
                if (snapshot == null) {
                    JSObject ret = new JSObject();
                    ret.put("configured", true);
                    ret.put("deleted", true);
                    call.resolve(ret);
                    return;
                }
                SnapshotMetadata meta = snapshot.getMetadata();
                PlayGames.getSnapshotsClient(getActivity()).discardAndClose(snapshot)
                    .addOnCompleteListener(discarded -> {
                        PlayGames.getSnapshotsClient(getActivity()).delete(meta)
                            .addOnSuccessListener(id -> {
                                JSObject ret = new JSObject();
                                ret.put("configured", true);
                                ret.put("deleted", true);
                                call.resolve(ret);
                            })
                            .addOnFailureListener(e -> reject(call, e));
                    });
            }
            @Override public void onError(Exception e) {
                String msg = errText(e);
                if (msg != null && (msg.contains("not found") || msg.contains("NOT_FOUND")
                        || msg.contains("Snapshot not found"))) {
                    JSObject ret = new JSObject();
                    ret.put("configured", true);
                    ret.put("deleted", true);
                    call.resolve(ret);
                } else {
                    reject(call, e);
                }
            }
        });
    }

    /**
     * Open where Google keeps Play Games account choice: the Play Games
     * app if installed, else Android Settings. The JS layer shows the
     * exact path (Settings > Google > All services > Play Games >
     * Sign in account > Idle Slapper > Change).
     */
    @PluginMethod
    public void openAccountSettings(PluginCall call) {
        JSObject ret = new JSObject();
        Activity activity = getActivity();
        boolean opened = false;
        String via = null;
        try {
            Intent launch = activity.getPackageManager()
                    .getLaunchIntentForPackage("com.google.android.play.games");
            if (launch != null) {
                launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                activity.startActivity(launch);
                opened = true;
                via = "play-games-app";
            }
        } catch (Exception ignored) {}
        if (!opened) {
            try {
                Intent settings = new Intent(Settings.ACTION_SETTINGS);
                settings.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                activity.startActivity(settings);
                opened = true;
                via = "android-settings";
            } catch (Exception ignored) {}
        }
        ret.put("opened", opened);
        ret.put("via", via);
        call.resolve(ret);
    }
}
