package com.fateai.mindmapmate;

import android.Manifest;
import android.content.Context;
import android.location.Location;
import android.location.LocationManager;
import android.os.Build;
import android.os.CancellationSignal;
import android.os.Handler;
import android.os.Looper;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/**
 * Approximate location for the weather card, from Android's own location service.
 * The WebView's built-in geolocation is unreliable with "approximate" permission on some phones.
 */
@CapacitorPlugin(
    name = "Place",
    permissions = { @Permission(alias = "location", strings = { Manifest.permission.ACCESS_COARSE_LOCATION }) }
)
public class PlacePlugin extends Plugin {

    private static final long FRESH_MS = 30 * 60 * 1000;
    private static final long TIMEOUT_MS = 12000;

    private boolean allowed() {
        return getPermissionState("location") == PermissionState.GRANTED;
    }

    @PluginMethod
    public void status(PluginCall call) {
        JSObject o = new JSObject();
        o.put("permission", getPermissionState("location").toString());
        o.put("enabled", enabled());
        call.resolve(o);
    }

    /** ask: request the permission when it is missing (shows Android's dialog). */
    @PluginMethod
    public void locate(PluginCall call) {
        if (allowed()) find(call);
        else if (call.getBoolean("ask", false)) requestPermissionForAlias("location", call, "onPermission");
        else call.reject("denied");
    }

    @PermissionCallback
    private void onPermission(PluginCall call) {
        if (allowed()) find(call);
        else call.reject("denied");
    }

    private boolean enabled() {
        LocationManager m = (LocationManager) getContext().getSystemService(Context.LOCATION_SERVICE);
        if (m == null) return false;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) return m.isLocationEnabled();
        return m.isProviderEnabled(LocationManager.NETWORK_PROVIDER) || m.isProviderEnabled(LocationManager.GPS_PROVIDER);
    }

    @SuppressWarnings("MissingPermission")
    private void find(PluginCall call) {
        LocationManager m = (LocationManager) getContext().getSystemService(Context.LOCATION_SERVICE);
        if (m == null || !enabled()) {
            call.reject("off");
            return;
        }
        Location best = null;
        for (String p : m.getProviders(true)) {
            try {
                Location l = m.getLastKnownLocation(p);
                if (l != null && (best == null || l.getTime() > best.getTime())) best = l;
            } catch (SecurityException | IllegalArgumentException e) {
                /* provider not allowed with approximate permission */
            }
        }
        if (best != null && System.currentTimeMillis() - best.getTime() < FRESH_MS) {
            send(call, best);
            return;
        }
        final Location fallback = best;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            String provider = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && m.isProviderEnabled(LocationManager.FUSED_PROVIDER)
                ? LocationManager.FUSED_PROVIDER
                : m.isProviderEnabled(LocationManager.NETWORK_PROVIDER) ? LocationManager.NETWORK_PROVIDER : LocationManager.GPS_PROVIDER;
            CancellationSignal cancel = new CancellationSignal();
            final boolean[] done = { false };
            Handler main = new Handler(Looper.getMainLooper());
            main.postDelayed(() -> {
                if (done[0]) return;
                done[0] = true;
                cancel.cancel();
                if (fallback != null) send(call, fallback);
                else call.reject("timeout");
            }, TIMEOUT_MS);
            try {
                m.getCurrentLocation(provider, cancel, ContextCompat.getMainExecutor(getContext()), (l) -> {
                    if (done[0]) return;
                    done[0] = true;
                    if (l != null) send(call, l);
                    else if (fallback != null) send(call, fallback);
                    else call.reject("timeout");
                });
            } catch (SecurityException | IllegalArgumentException e) {
                done[0] = true;
                if (fallback != null) send(call, fallback);
                else call.reject("timeout");
            }
        } else if (fallback != null) {
            send(call, fallback);
        } else {
            call.reject("timeout");
        }
    }

    /** About 1 km precision is plenty for weather and keeps the exact position private. */
    private void send(PluginCall call, Location l) {
        JSObject o = new JSObject();
        o.put("lat", Math.round(l.getLatitude() * 100) / 100.0);
        o.put("lon", Math.round(l.getLongitude() * 100) / 100.0);
        call.resolve(o);
    }
}
