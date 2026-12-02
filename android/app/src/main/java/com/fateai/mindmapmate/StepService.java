package com.fateai.mindmapmate;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Build;
import android.os.IBinder;
import android.os.SystemClock;
import androidx.core.app.NotificationCompat;
import androidx.core.app.ServiceCompat;
import java.text.NumberFormat;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** Keeps counting steps while the screen is locked or the app is closed. Shows an ongoing notification. */
public class StepService extends Service implements SensorEventListener {

    interface Listener {
        void onSteps();
    }

    static final String PREFS = "steps";
    static final String DAY_PREFIX = "day:";
    static volatile Listener listener;

    private static final String CHANNEL = "steps";
    private static final int NOTIFICATION_ID = 1;
    private SensorManager manager;
    private SharedPreferences prefs;
    private boolean registered = false;
    private boolean hasReading = false;
    private long lastNotified = 0;

    static String today() {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
    }

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    @Override
    public void onCreate() {
        super.onCreate();
        prefs = prefs(this);
        manager = (SensorManager) getSystemService(Context.SENSOR_SERVICE);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        Sensor sensor = manager == null ? null : manager.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
        try {
            int type = Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE ? ServiceInfo.FOREGROUND_SERVICE_TYPE_HEALTH : 0;
            ServiceCompat.startForeground(this, NOTIFICATION_ID, notification(), type);
        } catch (RuntimeException e) {
            stopSelf();
            return START_NOT_STICKY;
        }
        if (sensor == null || !prefs.getBoolean("on", false)) {
            stopSelf();
            return START_NOT_STICKY;
        }
        /* Registering again makes the sensor send its current total straight away. */
        if (registered) manager.unregisterListener(this);
        registered = manager.registerListener(this, sensor, SensorManager.SENSOR_DELAY_NORMAL);
        return START_STICKY;
    }

    private Notification notification() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "Step counter", NotificationManager.IMPORTANCE_LOW);
            ch.setShowBadge(false);
            getSystemService(NotificationManager.class).createNotificationChannel(ch);
        }
        PendingIntent open = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        String n = NumberFormat.getIntegerInstance().format(prefs.getLong(DAY_PREFIX + today(), 0));
        return new NotificationCompat.Builder(this, CHANNEL)
            .setSmallIcon(R.drawable.ic_steps)
            .setContentTitle(n + " steps today")
            .setContentText("MindMapMate is counting")
            .setContentIntent(open)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setSilent(true)
            .build();
    }

    @Override
    public void onSensorChanged(SensorEvent event) {
        long count = (long) event.values[0];
        long now = System.currentTimeMillis();
        long boot = now - SystemClock.elapsedRealtime();
        String day = today();
        boolean sameDay = day.equals(prefs.getString("lastDay", ""));
        long d = StepMath.delta(prefs.getLong("count", -1), prefs.getLong("boot", 0), count, boot, sameDay, hasReading);
        hasReading = true;
        prefs
            .edit()
            .putLong(DAY_PREFIX + day, prefs.getLong(DAY_PREFIX + day, 0) + d)
            .putLong("count", count)
            .putLong("boot", boot)
            .putString("lastDay", day)
            .apply();
        Listener l = listener;
        if (l != null) l.onSteps();
        if (now - lastNotified > 5000) {
            lastNotified = now;
            try {
                ((NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE)).notify(NOTIFICATION_ID, notification());
            } catch (RuntimeException e) {
                /* Notifications are switched off; counting continues. */
            }
        }
    }

    @Override
    public void onAccuracyChanged(Sensor s, int accuracy) {}

    @Override
    public void onDestroy() {
        if (manager != null) manager.unregisterListener(this);
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
