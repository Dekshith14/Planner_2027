package com.ambitiousplanner.app;

import android.app.Activity;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.os.Build;
import android.widget.Toast;

public class UpdateResultReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null) return;
        int status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        String msg = intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE);

        if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent confirmIntent;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                confirmIntent = intent.getParcelableExtra(Intent.EXTRA_INTENT, Intent.class);
            } else {
                @SuppressWarnings("deprecation")
                Intent legacyExtra = intent.getParcelableExtra(Intent.EXTRA_INTENT);
                confirmIntent = legacyExtra;
            }
            if (confirmIntent != null) {
                Activity act = MainActivity.getActiveActivity();
                if (act != null && !act.isFinishing()) {
                    act.runOnUiThread(() -> {
                        try {
                            act.startActivity(confirmIntent);
                        } catch (Exception e) {
                            confirmIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                            context.startActivity(confirmIntent);
                        }
                    });
                } else {
                    confirmIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    context.startActivity(confirmIntent);
                }
            }
            return;
        }

        if (status == PackageInstaller.STATUS_SUCCESS) {
            Toast.makeText(context, "Update installed", Toast.LENGTH_SHORT).show();
            AppUpdater.notifyInstallState("installed", "Update installed cleanly.");
            return;
        }

        if (status == PackageInstaller.STATUS_FAILURE_ABORTED) {
            AppUpdater.notifyInstallState("cancelled", "Update cancelled.");
            return;
        }

        String err = "Install failed";
        if (status == PackageInstaller.STATUS_FAILURE_CONFLICT) {
            err = "Update signature or package conflicts with the installed app.";
        } else if (status == PackageInstaller.STATUS_FAILURE_STORAGE) {
            err = "Not enough storage space to install this update.";
        } else if (msg != null && !msg.trim().isEmpty()) {
            err = "Update failed: " + msg.trim();
        }
        Toast.makeText(context, err, Toast.LENGTH_LONG).show();
        AppUpdater.notifyInstallState("error", err);
    }
}
