package com.ambitiousplanner.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;

public final class ReminderScheduler {
    private static final String PREFS = "planner_reminders_prefs";
    private static final String KEY_ITEMS = "items_json";

    private ReminderScheduler() {}

    public static boolean canScheduleExact(Context ctx) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return true;
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        return am != null && am.canScheduleExactAlarms();
    }

    public static synchronized void saveAndSchedule(Context ctx, String jsonArray) {
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        cancelStoredAlarms(ctx, sp.getString(KEY_ITEMS, "[]"));
        String safeJson = (jsonArray == null || jsonArray.isEmpty()) ? "[]" : jsonArray;
        sp.edit().putString(KEY_ITEMS, safeJson).apply();
        scheduleArray(ctx, safeJson);
    }

    public static synchronized void rescheduleFromPrefs(Context ctx) {
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        scheduleArray(ctx, sp.getString(KEY_ITEMS, "[]"));
    }

    public static synchronized void removeFiredAlarm(Context ctx, int id) {
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        try {
            JSONArray arr = new JSONArray(sp.getString(KEY_ITEMS, "[]"));
            JSONArray next = new JSONArray();
            for (int i = 0; i < arr.length(); i++) {
                JSONObject o = arr.optJSONObject(i);
                if (o != null && o.optInt("id", -1) != id) {
                    next.put(o);
                }
            }
            sp.edit().putString(KEY_ITEMS, next.toString()).apply();
        } catch (Exception ignored) {}
    }

    public static void cancelAlarmById(Context ctx, int id) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        PendingIntent pi = buildPendingIntent(ctx, id, "", "", "", "task", PendingIntent.FLAG_NO_CREATE | PendingIntent.FLAG_IMMUTABLE);
        if (pi != null) {
            am.cancel(pi);
            pi.cancel();
        }
    }

    private static void cancelStoredAlarms(Context ctx, String json) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        try {
            JSONArray arr = new JSONArray(json);
            for (int i = 0; i < arr.length(); i++) {
                JSONObject o = arr.optJSONObject(i);
                if (o == null) continue;
                int id = o.optInt("id", 0);
                if (id <= 0) continue;
                PendingIntent pi = buildPendingIntent(ctx, id, "", "", "", "task", PendingIntent.FLAG_NO_CREATE | PendingIntent.FLAG_IMMUTABLE);
                if (pi != null) {
                    am.cancel(pi);
                    pi.cancel();
                }
            }
        } catch (Exception ignored) {}
    }

    private static void scheduleArray(Context ctx, String json) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        long now = System.currentTimeMillis();
        boolean exact = canScheduleExact(ctx);
        try {
            JSONArray arr = new JSONArray(json);
            for (int i = 0; i < arr.length(); i++) {
                JSONObject o = arr.optJSONObject(i);
                if (o == null) continue;
                int id = o.optInt("id", 0);
                long triggerAt = o.optLong("triggerAt", 0L);
                if (id <= 0 || triggerAt <= now) continue;
                String title = o.optString("title", "Reminder");
                String body = o.optString("body", "");
                String tag = o.optString("tag", "");
                String kind = o.optString("kind", "task");
                PendingIntent pi = buildPendingIntent(
                    ctx, id, title, body, tag, kind,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
                );
                if (pi == null) continue;
                scheduleOneAlarm(ctx, am, triggerAt, pi, exact);
            }
        } catch (Exception ignored) {}
    }

    /** Schedule a one-off background test alarm using the exact AlarmManager path. */
    public static boolean scheduleTest(Context ctx, int delaySeconds) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return false;
        int sec = Math.max(2, Math.min(delaySeconds, 120));
        long triggerAt = System.currentTimeMillis() + sec * 1000L;
        PendingIntent pi = buildPendingIntent(
            ctx,
            990002,
            "Background reminder active",
            "Scheduled reminder alarms are working properly on this phone.",
            "test",
            "task",
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        if (pi == null) return false;
        scheduleOneAlarm(ctx, am, triggerAt, pi, canScheduleExact(ctx));
        return true;
    }

    private static void scheduleOneAlarm(
        Context ctx, AlarmManager am, long triggerAt, PendingIntent pi, boolean exact
    ) {
        try {
            if (exact) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                    Intent launchIntent = new Intent(ctx, MainActivity.class);
                    launchIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
                    PendingIntent showIntent = PendingIntent.getActivity(
                        ctx,
                        990001,
                        launchIntent,
                        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
                    );
                    am.setAlarmClock(new AlarmManager.AlarmClockInfo(triggerAt, showIntent), pi);
                } else {
                    am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pi);
                }
            } else {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pi);
            }
        } catch (SecurityException se) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pi);
        }
    }

    private static PendingIntent buildPendingIntent(
        Context ctx, int id, String title, String body, String tag, String kind, int flags
    ) {
        Intent intent = new Intent(ctx, ReminderReceiver.class);
        intent.setAction("com.ambitiousplanner.app.REMINDER_" + id);
        intent.putExtra(ReminderReceiver.EXTRA_ID, id);
        intent.putExtra(ReminderReceiver.EXTRA_TITLE, title);
        intent.putExtra(ReminderReceiver.EXTRA_BODY, body);
        intent.putExtra(ReminderReceiver.EXTRA_TAG, tag);
        intent.putExtra(ReminderReceiver.EXTRA_KIND, kind);
        return PendingIntent.getBroadcast(ctx, id, intent, flags);
    }
}
