package com.fateai.mindmapmate;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.hardware.Sensor;
import android.hardware.SensorManager;
import android.os.Build;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.util.Map;

/** Connects the web app to {@link StepService}. */
@CapacitorPlugin(
    name = "Steps",
    permissions = {
        @Permission(alias = "activity", strings = { Manifest.permission.ACTIVITY_RECOGNITION }),
        @Permission(alias = "notify", strings = { Manifest.permission.POST_NOTIFICATIONS })
    }
)
public class StepsPlugin extends Plugin {

    private StepService.Listener mine;

    @Override
    public void load() {
        mine = () -> notifyListeners("steps", state());
        StepService.listener = mine;
    }

    /** The permission exists only on Android 10 and newer; older phones need none. */
    private boolean allowed() {
        return Build.VERSION.SDK_INT < Build.VERSION_CODES.Q || getPermissionState("activity") == PermissionState.GRANTED;
    }

    private JSObject state() {
        SharedPreferences p = StepService.prefs(getContext());
        JSObject days = new JSObject();
        for (Map.Entry<String, ?> e : p.getAll().entrySet()) {
            if (e.getKey().startsWith(StepService.DAY_PREFIX)) days.put(e.getKey().substring(StepService.DAY_PREFIX.length()), e.getValue());
        }
        SensorManager m = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
        JSObject o = new JSObject();
        o.put("days", days);
        o.put("on", p.getBoolean("on", false) && allowed());
        o.put("available", m != null && m.getDefaultSensor(Sensor.TYPE_STEP_COUNTER) != null);
        return o;
    }

    @PluginMethod
    public void getState(PluginCall call) {
        call.resolve(state());
    }

    /** Asks for the activity permission when told to, then starts the service. Also restarts it when it was killed. */
    @PluginMethod
    public void start(PluginCall call) {
        if (allowed()) run(call);
        else if (call.getBoolean("ask", false)) requestPermissionForAlias("activity", call, "onActivity");
        else call.reject("denied");
    }

    @PermissionCallback
    private void onActivity(PluginCall call) {
        if (allowed()) run(call);
        else call.reject("denied");
    }

    /** Optional, asked after counting has started: shows today's steps in the notification. */
    @PluginMethod
    public void askNotifications(PluginCall call) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && getPermissionState("notify") != PermissionState.GRANTED) requestPermissionForAlias("notify", call, "onNotify");
        else call.resolve();
    }

    @PermissionCallback
    private void onNotify(PluginCall call) {
        call.resolve();
    }

    private void run(PluginCall call) {
        StepService.prefs(getContext()).edit().putBoolean("on", true).commit();
        try {
            ContextCompat.startForegroundService(getContext(), new Intent(getContext(), StepService.class));
            call.resolve(state());
        } catch (RuntimeException e) {
            call.reject("Could not start");
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        StepService.prefs(getContext()).edit().putBoolean("on", false).remove("count").commit();
        getContext().stopService(new Intent(getContext(), StepService.class));
        call.resolve(state());
    }

    @Override
    protected void handleOnDestroy() {
        if (StepService.listener == mine) StepService.listener = null;
    }
}
