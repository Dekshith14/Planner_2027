package com.ambitiousplanner.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public final class AppUpdater {
    public static final String DEFAULT_UPDATE_URL = "https://ambitious-planner-2027-psi.vercel.app/version.json";
    private static final String PREF_NAME = "planner_updater";
    private static final String KEY_URL = "update_url";
    private static final ExecutorService IO_EXEC = Executors.newSingleThreadExecutor();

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
                String body = fetchHttpsText(feedUrl, 256 * 1024);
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
                if (!resolvedPageUrl.startsWith("https://")) {
                    resolvedPageUrl = feedUrl;
                }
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

    private static String fetchHttpsText(String urlStr, int maxBytes) throws Exception {
        String current = urlStr;
        for (int hop = 0; hop <= 3; hop++) {
            if (!current.startsWith("https://")) {
                throw new SecurityException("Only HTTPS URLs are allowed.");
            }
            URL u = new URL(current);
            HttpURLConnection conn = (HttpURLConnection) u.openConnection();
            try {
                conn.setInstanceFollowRedirects(false);
                conn.setConnectTimeout(10000);
                conn.setReadTimeout(12000);
                conn.setRequestProperty("Cache-Control", "no-cache");
                conn.setRequestProperty("Accept", "application/json");
                conn.setRequestProperty("User-Agent", "AmbitiousPlanner/1.4");
                int code = conn.getResponseCode();
                if (code == HttpURLConnection.HTTP_MOVED_PERM
                    || code == HttpURLConnection.HTTP_MOVED_TEMP
                    || code == 307
                    || code == 308) {
                    String loc = conn.getHeaderField("Location");
                    if (loc == null || loc.isEmpty()) throw new IllegalStateException("Empty redirect.");
                    current = new URL(u, loc).toString();
                    continue;
                }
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
        throw new IllegalStateException("Too many redirects.");
    }
}
