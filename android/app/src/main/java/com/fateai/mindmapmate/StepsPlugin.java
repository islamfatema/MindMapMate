package com.fateai.mindmapmate;

import android.Manifest;
import android.content.Context;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Build;
import android.os.SystemClock;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/** Reports the phone's built-in step counter (steps since the last restart) to the web app. */
@CapacitorPlugin(
    name = "Steps",
    permissions = { @Permission(alias = "activity", strings = { Manifest.permission.ACTIVITY_RECOGNITION }) }
)
public class StepsPlugin extends Plugin implements SensorEventListener {

    private SensorManager manager;
    private Sensor sensor;
    private boolean wanted = false;
    private boolean registered = false;

    @Override
    public void load() {
        manager = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
        sensor = manager == null ? null : manager.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
    }

    /** The permission exists only on Android 10 and newer; older phones need none. */
    private boolean allowed() {
        return Build.VERSION.SDK_INT < Build.VERSION_CODES.Q || getPermissionState("activity") == PermissionState.GRANTED;
    }

    private JSObject permissionResult() {
        JSObject o = new JSObject();
        o.put("activity", allowed() ? "granted" : getPermissionState("activity").toString());
        return o;
    }

    @PluginMethod
    public void isAvailable(PluginCall call) {
        JSObject o = new JSObject();
        o.put("available", sensor != null);
        call.resolve(o);
    }

    @Override
    @PluginMethod
    public void checkPermissions(PluginCall call) {
        call.resolve(permissionResult());
    }

    @Override
    @PluginMethod
    public void requestPermissions(PluginCall call) {
        if (allowed()) call.resolve(permissionResult());
        else requestPermissionForAlias("activity", call, "onPermission");
    }

    @PermissionCallback
    private void onPermission(PluginCall call) {
        call.resolve(permissionResult());
    }

    @PluginMethod
    public void start(PluginCall call) {
        if (sensor == null || !allowed()) {
            call.reject("Step counter is not available");
            return;
        }
        wanted = true;
        register();
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        wanted = false;
        unregister();
        call.resolve();
    }

    private void register() {
        if (wanted && !registered && allowed()) registered = manager.registerListener(this, sensor, SensorManager.SENSOR_DELAY_UI);
    }

    private void unregister() {
        if (registered) manager.unregisterListener(this);
        registered = false;
    }

    /** Re-registering makes the sensor send its current total, so steps walked in the background are picked up. */
    @Override
    protected void handleOnResume() {
        if (registered) unregister();
        register();
    }

    @Override
    protected void handleOnDestroy() {
        unregister();
    }

    @Override
    public void onSensorChanged(SensorEvent event) {
        JSObject o = new JSObject();
        o.put("count", (long) event.values[0]);
        o.put("bootTime", System.currentTimeMillis() - SystemClock.elapsedRealtime());
        notifyListeners("steps", o);
    }

    @Override
    public void onAccuracyChanged(Sensor s, int accuracy) {}
}
