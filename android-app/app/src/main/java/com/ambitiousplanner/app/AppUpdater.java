package com.ambitiousplanner.app;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.os.Build;
import android.provider.Settings;
import android.net.Uri;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public final class AppUpdater {
    public static final String DEFAULT_UPDATE_URL = "https://ambitious-planner-2027-psi.vercel.app/version.json";
    private static final String PREF_NAME = "planner_updater";
    private static final String KEY_URL = "update_url";
    private static final ExecutorService IO_EXEC = Executors.newSingleThreadExecutor();
    private static volatile boolean downloading = false;

    private AppUpdater() {}

    public static String getUpdateUrl(Context ctx) {
        SharedPreferences sp = ctx.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        String saved = sp.getString(KEY_URL, DEFAULT_UPDATE_URL);
        if (saved == null || saved.trim().isEmpty()) return DEFAULT_UPDATE_URL;
        return saved.trim();
    }

    public static boolean setUpdateUrl(Context ctx, String url) {
        String clean = url == null ? "" : url.trim();
        if (clean.isEmpty()) {
            ctx.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().remove(KEY_URL).apply();
            return true;
        }
        if (!clean.startsWith("https://")) return false;
        try {
            URL u = new URL(clean);
            if (u.getHost() == null || u.getHost().isEmpty()) return false;
        } catch (Exception e) {
            return false;
        }
        ctx.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putString(KEY_URL, clean).apply();
        return true;
    }

    public static long getInstalledVersionCode(Context ctx) {
        try {
            PackageInfo pi = ctx.getPackageManager().getPackageInfo(ctx.getPackageName(), 0);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                return pi.getLongVersionCode();
            }
            @SuppressWarnings("deprecation")
            int legacy = pi.versionCode;
            return legacy;
        } catch (Exception e) {
            return 1;
        }
    }

    public static String getInstalledVersionName(Context ctx) {
        try {
            PackageInfo pi = ctx.getPackageManager().getPackageInfo(ctx.getPackageName(), 0);
            return pi.versionName != null ? pi.versionName : "1.0.0";
        } catch (Exception e) {
            return "1.0.0";
        }
    }

    public static String getVersionJson(Context ctx) {
        try {
            JSONObject obj = new JSONObject();
            obj.put("versionCode", getInstalledVersionCode(ctx));
            obj.put("versionName", getInstalledVersionName(ctx));
            obj.put("updateUrl", getUpdateUrl(ctx));
            return obj.toString();
        } catch (Exception e) {
            return "{\"versionCode\":1,\"versionName\":\"1.0.0\"}";
        }
    }

    public static boolean canInstallPackages(Context ctx) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            return ctx.getPackageManager().canRequestPackageInstalls();
        }
        return true;
    }

    public static void openInstallPermissionSettings(Activity act) {
        if (act == null || Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        try {
            Intent intent = new Intent(
                Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:" + act.getPackageName())
            );
            act.startActivity(intent);
        } catch (Exception ignored) {}
    }

    public static void checkForUpdate(MainActivity activity, String overrideUrl) {
        final String feedUrl = (overrideUrl != null && !overrideUrl.trim().isEmpty())
            ? overrideUrl.trim()
            : getUpdateUrl(activity);
        IO_EXEC.execute(() -> {
            JSONObject res = new JSONObject();
            try {
                if (!feedUrl.startsWith("https://")) {
                    throw new IllegalArgumentException("Update URL must start with https://");
                }
                String body = fetchHttpsText(feedUrl, 512 * 1024);
                JSONObject remote = new JSONObject(body);
                long installedCode = getInstalledVersionCode(activity);
                String installedName = getInstalledVersionName(activity);
                long remoteCode = remote.optLong("versionCode", 0);
                String remoteName = remote.optString("versionName", "");
                String rawApkUrl = remote.optString("apkUrl", "");
                if (remoteCode <= 0 || rawApkUrl.isEmpty()) {
                    throw new IllegalStateException("Release feed is missing versionCode or apkUrl.");
                }
                URL base = new URL(feedUrl);
                String resolvedApkUrl = new URL(base, rawApkUrl).toString();
                if (!resolvedApkUrl.startsWith("https://")) {
                    throw new IllegalStateException("APK download link must use HTTPS.");
                }
                String pageUrl = remote.optString("pageUrl", "/");
                String resolvedPageUrl = new URL(base, pageUrl).toString();
                JSONArray notes = remote.optJSONArray("changelog");
                if (notes == null) notes = new JSONArray();

                res.put("ok", true);
                res.put("available", remoteCode > installedCode);
                res.put("installedCode", installedCode);
                res.put("installedName", installedName);
                res.put("versionCode", remoteCode);
                res.put("versionName", remoteName);
                res.put("releasedAt", remote.optString("releasedAt", ""));
                res.put("sizeBytes", remote.optLong("sizeBytes", 0));
                res.put("sha256", remote.optString("sha256", ""));
                res.put("apkUrl", resolvedApkUrl);
                res.put("pageUrl", resolvedPageUrl);
                res.put("changelog", notes);
                res.put("updateUrl", feedUrl);
            } catch (Exception e) {
                try {
                    res.put("ok", false);
                    res.put("available", false);
                    res.put("installedCode", getInstalledVersionCode(activity));
                    res.put("installedName", getInstalledVersionName(activity));
                    res.put("error", e.getMessage() != null ? e.getMessage() : "Could not check for updates.");
                } catch (Exception ignored) {}
            }
            activity.notifyUpdateCheckResult(res.toString());
        });
    }

    public static void downloadAndInstall(MainActivity activity, String apkUrl, String expectedSha256) {
        if (!canInstallPackages(activity)) {
            emitProgress("needs_permission", 0, "Enable 'Allow from this source' in Android settings, then tap Update again.");
            activity.runOnUiThread(() -> openInstallPermissionSettings(activity));
            return;
        }
        if (downloading) {
            emitProgress("downloading", 0, "Download already in progress...");
            return;
        }
        if (apkUrl == null || !apkUrl.startsWith("https://")) {
            emitProgress("error", 0, "APK download URL must use HTTPS.");
            return;
        }
        downloading = true;
        IO_EXEC.execute(() -> {
            File tmpApk = new File(activity.getCacheDir(), "update-pending.apk");
            HttpURLConnection conn = null;
            try {
                emitProgress("downloading", 0, "Connecting to release server...");
                conn = openHttpsWithRedirects(apkUrl, 4);
                int status = conn.getResponseCode();
                if (status < 200 || status >= 300) {
                    throw new IllegalStateException("Server returned HTTP " + status);
                }
                long total = conn.getContentLengthLong();
                if (total > 35L * 1024L * 1024L) {
                    throw new IllegalStateException("APK exceeds maximum expected size.");
                }
                MessageDigest md = MessageDigest.getInstance("SHA-256");
                long downloaded = 0;
                int lastPct = -1;
                byte[] buf = new byte[16384];
                try (InputStream in = conn.getInputStream();
                     FileOutputStream out = new FileOutputStream(tmpApk)) {
                    int n;
                    while ((n = in.read(buf)) != -1) {
                        out.write(buf, 0, n);
                        md.update(buf, 0, n);
                        downloaded += n;
                        if (downloaded > 35L * 1024L * 1024L) {
                            throw new IllegalStateException("APK exceeds maximum expected size.");
                        }
                        if (total > 0) {
                            int pct = (int) ((downloaded * 100L) / total);
                            if (pct != lastPct && (pct == 100 || pct - lastPct >= 3)) {
                                lastPct = pct;
                                emitProgress("downloading", pct, "Downloading " + pct + "%...");
                            }
                        } else if (downloaded % (131072) < buf.length) {
                            emitProgress("downloading", -1, "Downloaded " + (downloaded / 1024) + " KB...");
                        }
                    }
                    out.flush();
                }

                emitProgress("verifying", 100, "Verifying package integrity...");
                if (expectedSha256 != null && !expectedSha256.trim().isEmpty()) {
                    String actual = toHex(md.digest());
                    if (!actual.equalsIgnoreCase(expectedSha256.trim())) {
                        tmpApk.delete();
                        throw new SecurityException("Checksum verification failed. Update aborted.");
                    }
                }

                PackageInfo archiveInfo = activity.getPackageManager().getPackageArchiveInfo(tmpApk.getAbsolutePath(), 0);
                if (archiveInfo == null || !activity.getPackageName().equals(archiveInfo.packageName)) {
                    tmpApk.delete();
                    throw new SecurityException("Downloaded APK does not match this app package.");
                }

                emitProgress("installing", 100, "Starting Android installer...");
                installWithSession(activity, tmpApk);
            } catch (Exception e) {
                tmpApk.delete();
                emitProgress("error", 0, e.getMessage() != null ? e.getMessage() : "Update failed.");
            } finally {
                if (conn != null) conn.disconnect();
                downloading = false;
            }
        });
    }

    public static void notifyInstallState(String state, String message) {
        emitProgress(state, "installed".equals(state) ? 100 : 0, message);
    }

    private static void emitProgress(String state, int progress, String message) {
        Activity act = MainActivity.getActiveActivity();
        if (!(act instanceof MainActivity)) return;
        try {
            JSONObject obj = new JSONObject();
            obj.put("state", state);
            obj.put("progress", progress);
            obj.put("message", message != null ? message : "");
            ((MainActivity) act).notifyUpdateProgress(obj.toString());
        } catch (Exception ignored) {}
    }

    private static void installWithSession(Context ctx, File apkFile) throws Exception {
        PackageInstaller installer = ctx.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams params = new PackageInstaller.SessionParams(
            PackageInstaller.SessionParams.MODE_FULL_INSTALL
        );
        params.setAppPackageName(ctx.getPackageName());
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            params.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_REQUIRED);
        }
        int sessionId = installer.createSession(params);
        try (PackageInstaller.Session session = installer.openSession(sessionId)) {
            long size = apkFile.length();
            try (InputStream in = new FileInputStream(apkFile);
                 OutputStream out = session.openWrite("app.apk", 0, size)) {
                byte[] buf = new byte[16384];
                int n;
                while ((n = in.read(buf)) != -1) {
                    out.write(buf, 0, n);
                }
                session.fsync(out);
            }
            Intent callbackIntent = new Intent(ctx, UpdateResultReceiver.class);
            callbackIntent.setAction("com.ambitiousplanner.app.UPDATE_COMMIT_" + sessionId);
            int flags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                flags |= PendingIntent.FLAG_MUTABLE;
            }
            PendingIntent pi = PendingIntent.getBroadcast(ctx, sessionId, callbackIntent, flags);
            session.commit(pi.getIntentSender());
        } finally {
            apkFile.delete();
        }
    }

    private static String fetchHttpsText(String urlStr, int maxBytes) throws Exception {
        HttpURLConnection conn = openHttpsWithRedirects(urlStr, 4);
        try {
            conn.setRequestProperty("Cache-Control", "no-cache");
            conn.setRequestProperty("Accept", "application/json");
            int code = conn.getResponseCode();
            if (code < 200 || code >= 300) {
                throw new IllegalStateException("Server returned HTTP " + code);
            }
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int total = 0;
            try (InputStream in = conn.getInputStream()) {
                int n;
                while ((n = in.read(buf)) != -1) {
                    total += n;
                    if (total > maxBytes) throw new IllegalStateException("Response too large.");
                    baos.write(buf, 0, n);
                }
            }
            return baos.toString(StandardCharsets.UTF_8.name());
        } finally {
            conn.disconnect();
        }
    }

    private static HttpURLConnection openHttpsWithRedirects(String urlStr, int maxHops) throws Exception {
        String current = urlStr;
        for (int hop = 0; hop <= maxHops; hop++) {
            if (!current.startsWith("https://")) {
                throw new SecurityException("Only HTTPS URLs are allowed.");
            }
            URL u = new URL(current);
            HttpURLConnection conn = (HttpURLConnection) u.openConnection();
            conn.setInstanceFollowRedirects(false);
            conn.setConnectTimeout(12000);
            conn.setReadTimeout(20000);
            conn.setRequestProperty("User-Agent", "AmbitiousPlannerUpdater/1.3");
            int code = conn.getResponseCode();
            if (code == HttpURLConnection.HTTP_MOVED_PERM
                || code == HttpURLConnection.HTTP_MOVED_TEMP
                || code == 307
                || code == 308) {
                String loc = conn.getHeaderField("Location");
                conn.disconnect();
                if (loc == null || loc.isEmpty()) throw new IllegalStateException("Empty redirect.");
                current = new URL(u, loc).toString();
                continue;
            }
            return conn;
        }
        throw new IllegalStateException("Too many redirects.");
    }

    private static String toHex(byte[] bytes) {
        StringBuilder sb = new StringBuilder(bytes.length * 2);
        for (byte b : bytes) {
            sb.append(String.format(Locale.US, "%02x", b & 0xff));
        }
        return sb.toString();
    }
}
