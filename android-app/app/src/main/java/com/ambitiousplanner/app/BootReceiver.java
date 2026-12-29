package com.ambitiousplanner.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null || intent.getAction() == null) return;
        String act = intent.getAction();
        if (Intent.ACTION_BOOT_COMPLETED.equals(act)
            || Intent.ACTION_MY_PACKAGE_REPLACED.equals(act)
            || Intent.ACTION_TIME_CHANGED.equals(act)
            || Intent.ACTION_TIMEZONE_CHANGED.equals(act)
            || "android.intent.action.QUICKBOOT_POWERON".equals(act)) {
            ReminderScheduler.rescheduleFromPrefs(context);
        }
    }
}
