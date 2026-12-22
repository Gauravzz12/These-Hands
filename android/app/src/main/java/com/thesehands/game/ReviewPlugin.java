package com.thesehands.game;

import android.app.Activity;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.play.core.review.ReviewInfo;
import com.google.android.play.core.review.ReviewManager;
import com.google.android.play.core.review.ReviewManagerFactory;
import com.google.android.gms.tasks.Task;

/**
 * Google Play In-App Review bridge (official Play review library).
 * JS decides WHEN (natural point: boss victory, quota-gated in
 * reviewPrompt.js); this only requests + launches the flow.
 * Google controls whether the dialog actually appears (quota), and
 * never tells us if the user reviewed — we resolve shown=true when
 * the flow completes, without claiming a review happened.
 */
@CapacitorPlugin(name = "InAppReview")
public class ReviewPlugin extends Plugin {

    @PluginMethod
    public void requestReview(PluginCall call) {
        Activity activity = getActivity();
        if (activity == null) {
            JSObject ret = new JSObject();
            ret.put("shown", false);
            ret.put("error", "no-activity");
            call.resolve(ret);
            return;
        }
        try {
            ReviewManager manager = ReviewManagerFactory.create(activity);
            Task<ReviewInfo> request = manager.requestReviewFlow();
            request.addOnCompleteListener(task -> {
                if (!task.isSuccessful() || task.getResult() == null) {
                    JSObject ret = new JSObject();
                    ret.put("shown", false);
                    ret.put("error", "request-failed");
                    call.resolve(ret);
                    return;
                }
                ReviewInfo info = task.getResult();
                Task<Void> flow = manager.launchReviewFlow(activity, info);
                flow.addOnCompleteListener(done -> {
                    JSObject ret = new JSObject();
                    ret.put("shown", true);
                    call.resolve(ret);
                });
            });
        } catch (Exception e) {
            JSObject ret = new JSObject();
            ret.put("shown", false);
            ret.put("error", e.getClass().getSimpleName());
            call.resolve(ret);
        }
    }
}
