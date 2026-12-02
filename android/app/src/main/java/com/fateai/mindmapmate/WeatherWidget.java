package com.fateai.mindmapmate;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.text.DateFormat;
import java.util.Date;
import java.util.Locale;
import org.json.JSONObject;

/**
 * Home screen weather. Uses the place saved the last time the app found the location,
 * and refreshes the temperature on its own about every 30 minutes. Tapping it opens the app,
 * which finds the current place again.
 */
public class WeatherWidget extends AppWidgetProvider {

    static final String PREFS = "place";

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        refresh(context, goAsync());
    }

    /** Fetches fresh weather for the saved place, then redraws every widget. */
    static void refresh(Context context, PendingResult pending) {
        final Context app = context.getApplicationContext();
        draw(app);
        new Thread(() -> {
            try {
                SharedPreferences p = prefs(app);
                if (p.contains("lat")) {
                    String url = String.format(Locale.US,
                        "https://api.open-meteo.com/v1/forecast?latitude=%.2f&longitude=%.2f&current=temperature_2m,weather_code",
                        p.getFloat("lat", 0), p.getFloat("lon", 0));
                    JSONObject cur = new JSONObject(get(url)).getJSONObject("current");
                    p.edit()
                        .putFloat("temp", (float) cur.getDouble("temperature_2m"))
                        .putInt("code", cur.getInt("weather_code"))
                        .putLong("time", System.currentTimeMillis())
                        .apply();
                }
            } catch (Exception e) {
                /* Offline: keep showing the last reading. */
            }
            draw(app);
            if (pending != null) pending.finish();
        }).start();
    }

    private static String get(String address) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(address).openConnection();
        c.setConnectTimeout(8000);
        c.setReadTimeout(8000);
        try (InputStream in = c.getInputStream(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] b = new byte[4096];
            for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
            return out.toString("UTF-8");
        } finally {
            c.disconnect();
        }
    }

    static String icon(int code) {
        if (code == 0) return "☀️";
        if (code == 1) return "🌤️";
        if (code == 2) return "⛅";
        if (code == 3) return "☁️";
        if (code == 45 || code == 48) return "🌫️";
        if (code >= 51 && code <= 57) return "🌦️";
        if (code >= 61 && code <= 67) return "🌧️";
        if (code >= 71 && code <= 77) return "🌨️";
        if (code >= 80 && code <= 82) return "🌧️";
        if (code == 85 || code == 86) return "🌨️";
        if (code >= 95) return "⛈️";
        return "🌡️";
    }

    static void draw(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, WeatherWidget.class));
        if (ids.length == 0) return;
        SharedPreferences p = prefs(context);
        RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.weather_widget);
        if (p.contains("temp")) {
            float t = p.getFloat("temp", 0);
            v.setTextViewText(R.id.wx_icon, icon(p.getInt("code", -1)));
            v.setTextViewText(R.id.wx_temp, Math.round(t) + "°C");
            v.setTextViewText(R.id.wx_f, Math.round(t * 9 / 5 + 32) + "°F");
            String name = p.getString("name", "");
            String when = DateFormat.getTimeInstance(DateFormat.SHORT).format(new Date(p.getLong("time", 0)));
            v.setTextViewText(R.id.wx_place, (name.isEmpty() ? "" : name + " · ") + when);
        } else {
            v.setTextViewText(R.id.wx_icon, "🌤️");
            v.setTextViewText(R.id.wx_temp, "--");
            v.setTextViewText(R.id.wx_f, "");
            v.setTextViewText(R.id.wx_place, "Tap to set your place");
        }
        Intent open = new Intent(context, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        v.setOnClickPendingIntent(R.id.wx_root, PendingIntent.getActivity(context, 1, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
        manager.updateAppWidget(ids, v);
    }
}
