package com.ambitiousplanner.app;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;

public class ReminderReceiver extends BroadcastReceiver {
    public static final String EXTRA_ID = "id";
    public static final String EXTRA_TITLE = "title";
    public static final String EXTRA_BODY = "body";
    public static final String EXTRA_TAG = "tag";
    public static final String EXTRA_KIND = "kind";

    private static final String CHANNEL_TASKS = "planner_tasks";
    private static final String CHANNEL_FOCUS = "planner_focus";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null) return;
        int id = intent.getIntExtra(EXTRA_ID, 1000);
        String title = intent.getStringExtra(EXTRA_TITLE);
        String body = intent.getStringExtra(EXTRA_BODY);
        String kind = intent.getStringExtra(EXTRA_KIND);
        if (title == null || title.isEmpty()) title = "Planned reminder";
        showNotification(context, id, title, body == null ? "" : body, kind == null ? "task" : kind);
        ReminderScheduler.removeFiredAlarm(context, id);
    }

    public static void showNotification(Context ctx, int id, String title, String body, String kind) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ctx.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                return;
            }
        }
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;

        ensureChannels(nm);
        boolean isFocus = "focus".equals(kind);
        String channelId = isFocus ? CHANNEL_FOCUS : CHANNEL_TASKS;

        Intent openIntent = new Intent(ctx, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        openIntent.putExtra("open_view", isFocus ? "focus" : "today");
        PendingIntent contentIntent = PendingIntent.getActivity(
            ctx,
            isFocus ? 2 : 1,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Notification.Builder b = new Notification.Builder(ctx, channelId)
            .setSmallIcon(R.drawable.ic_notif)
            .setContentTitle(title)
            .setContentText(body)
            .setAutoCancel(true)
            .setContentIntent(contentIntent)
            .setCategory(isFocus ? Notification.CATEGORY_ALARM : Notification.CATEGORY_REMINDER)
            .setVisibility(Notification.VISIBILITY_PUBLIC);

        if (body != null && body.length() > 40) {
            b.setStyle(new Notification.BigTextStyle().bigText(body));
        }
        nm.notify(id, b.build());
    }

    private static void ensureChannels(NotificationManager nm) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        if (nm.getNotificationChannel(CHANNEL_TASKS) == null) {
            NotificationChannel tasks = new NotificationChannel(
                CHANNEL_TASKS,
                "Task & Event Reminders",
                NotificationManager.IMPORTANCE_HIGH
            );
            tasks.setDescription("Scheduled reminders when a planned task or event time arrives");
            tasks.enableVibration(true);
            nm.createNotificationChannel(tasks);
        }
        if (nm.getNotificationChannel(CHANNEL_FOCUS) == null) {
            NotificationChannel focus = new NotificationChannel(
                CHANNEL_FOCUS,
                "Focus Timer",
                NotificationManager.IMPORTANCE_HIGH
            );
            focus.setDescription("Alerts when a focus session finishes");
            focus.enableVibration(true);
            nm.createNotificationChannel(focus);
        }
    }
}
