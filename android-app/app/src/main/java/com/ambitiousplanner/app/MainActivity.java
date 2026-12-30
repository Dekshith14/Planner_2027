package com.ambitiousplanner.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Insets;
import android.hardware.biometrics.BiometricManager;
import android.hardware.biometrics.BiometricPrompt;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.Message;
import android.provider.Settings;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.lang.ref.WeakReference;
import java.nio.charset.StandardCharsets;
import java.util.Map;

public class MainActivity extends Activity {
    private static final String LOCAL_HOST = "planner.local";
    private static final String START_URL = "https://" + LOCAL_HOST + "/index.html";
    private static final int REQ_FILE_PICK = 1001;
    private static final int REQ_FILE_SAVE = 1002;
    private static final int REQ_NOTIF_PERM = 1003;

    private WebView webView;
    private ValueCallback<Uri[]> fileCallback;
    private String pendingSaveText;
    private String pendingView;
    private boolean pageLoaded = false;
    private final Object kvLock = new Object();
    private static volatile WeakReference<MainActivity> activeRef;

    public static Activity getActiveActivity() {
        return activeRef != null ? activeRef.get() : null;
    }

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        activeRef = new WeakReference<>(this);
        ReminderReceiver.ensureChannels(this);

        getWindow().setStatusBarColor(Color.parseColor("#05070B"));
        getWindow().setNavigationBarColor(Color.parseColor("#05070B"));

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#05070B"));

        root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override
            public WindowInsets onApplyWindowInsets(View v, WindowInsets insets) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                    Insets bars = insets.getInsets(
                        WindowInsets.Type.systemBars()
                            | WindowInsets.Type.displayCutout()
                            | WindowInsets.Type.ime()
                    );
                    v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                    return WindowInsets.CONSUMED;
                } else {
                    v.setPadding(
                        insets.getSystemWindowInsetLeft(),
                        insets.getSystemWindowInsetTop(),
                        insets.getSystemWindowInsetRight(),
                        insets.getSystemWindowInsetBottom()
                    );
                    return insets.consumeSystemWindowInsets();
                }
            }
        });

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#05070B"));
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setVerticalScrollBarEnabled(false);

        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setAllowFileAccessFromFileURLs(false);
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            s.setSafeBrowsingEnabled(true);
        }
        s.setSupportMultipleWindows(true);
        s.setJavaScriptCanOpenWindowsAutomatically(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);

        webView.addJavascriptInterface(new AndroidBridge(), "AndroidBridge");

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (url != null && "https".equals(url.getScheme()) && LOCAL_HOST.equals(url.getHost())) {
                    String path = url.getPath();
                    if (path == null || path.isEmpty() || "/".equals(path) || "/index.html".equals(path)) {
                        try {
                            InputStream is = getAssets().open("index.html");
                            return new WebResourceResponse("text/html", "UTF-8", is);
                        } catch (Exception e) {
                            return new WebResourceResponse(
                                "text/plain", "UTF-8", 500, "Error", null,
                                new ByteArrayInputStream("Asset missing".getBytes(StandardCharsets.UTF_8))
                            );
                        }
                    }
                    return new WebResourceResponse(
                        "text/plain", "UTF-8", 404, "Not Found", null,
                        new ByteArrayInputStream(new byte[0])
                    );
                }
                return super.shouldInterceptRequest(view, request);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (url != null && "https".equals(url.getScheme()) && LOCAL_HOST.equals(url.getHost())) {
                    return false;
                }
                openExternalUri(url);
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                pageLoaded = true;
                if (pendingView != null && !pendingView.isEmpty()) {
                    String target = pendingView;
                    pendingView = null;
                    openViewInJs(target);
                }
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(
                WebView view,
                ValueCallback<Uri[]> filePathCallback,
                FileChooserParams fileChooserParams
            ) {
                if (fileCallback != null) {
                    fileCallback.onReceiveValue(null);
                }
                fileCallback = filePathCallback;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("*/*");
                try {
                    startActivityForResult(intent, REQ_FILE_PICK);
                    return true;
                } catch (Exception e) {
                    fileCallback = null;
                    return false;
                }
            }

            @Override
            public boolean onCreateWindow(WebView view, boolean isDialog, boolean isUserGesture, Message resultMsg) {
                WebView.HitTestResult hit = view.getHitTestResult();
                if (hit != null && hit.getExtra() != null) {
                    openExternalUri(Uri.parse(hit.getExtra()));
                    return false;
                }
                WebView temp = new WebView(MainActivity.this);
                temp.setWebViewClient(new WebViewClient() {
                    @Override
                    public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                        openExternalUri(req.getUrl());
                        temp.destroy();
                        return true;
                    }
                });
                WebView.WebViewTransport transport = (WebView.WebViewTransport) resultMsg.obj;
                transport.setWebView(temp);
                resultMsg.sendToTarget();
                return true;
            }
        });

        root.addView(webView, new FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.MATCH_PARENT
        ));
        setContentView(root);

        if (getIntent() != null) {
            pendingView = getIntent().getStringExtra("open_view");
        }
        webView.loadUrl(START_URL);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        if (intent != null) {
            String target = intent.getStringExtra("open_view");
            if (target != null && !target.isEmpty()) {
                openViewInJs(target);
            }
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        activeRef = new WeakReference<>(this);
        ReminderReceiver.ensureChannels(this);
        if (webView != null) {
            webView.onResume();
            if (pageLoaded) {
                webView.evaluateJavascript("window.__onAppResume && window.__onAppResume()", null);
            }
        }
    }

    @Override
    protected void onPause() {
        if (webView != null) {
            if (pageLoaded) {
                webView.evaluateJavascript("window.__onAppBackground && window.__onAppBackground()", null);
            }
            webView.onPause();
        }
        super.onPause();
    }

    @Override
    public void onBackPressed() {
        if (webView == null) {
            super.onBackPressed();
            return;
        }
        webView.evaluateJavascript("Boolean(window.__handleBack && window.__handleBack())", value -> {
            if (!"true".equals(value)) {
                runOnUiThread(() -> MainActivity.super.onBackPressed());
            }
        });
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_FILE_PICK) {
            if (fileCallback != null) {
                Uri[] results = null;
                if (resultCode == RESULT_OK && data != null && data.getData() != null) {
                    results = new Uri[]{data.getData()};
                }
                fileCallback.onReceiveValue(results);
                fileCallback = null;
            }
        } else if (requestCode == REQ_FILE_SAVE) {
            String content = pendingSaveText;
            pendingSaveText = null;
            if (resultCode == RESULT_OK && data != null && data.getData() != null && content != null) {
                try (OutputStream os = getContentResolver().openOutputStream(data.getData())) {
                    if (os != null) {
                        os.write(content.getBytes(StandardCharsets.UTF_8));
                        os.flush();
                        runOnUiThread(() -> {
                            if (webView != null) {
                                webView.evaluateJavascript("window.WP && WP.app && WP.app.toast && WP.app.toast('File saved')", null);
                            }
                        });
                    }
                } catch (Exception e) {
                    Toast.makeText(this, "Could not save file", Toast.LENGTH_SHORT).show();
                }
            }
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_NOTIF_PERM) {
            boolean granted = grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED;
            boolean ok = granted && areNotificationsEnabled();
            if (ok) {
                ReminderReceiver.ensureChannels(this);
                ReminderScheduler.rescheduleFromPrefs(this);
            }
            notifyPermissionResult(ok);
        }
    }

    private boolean areNotificationsEnabled() {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (nm != null && !nm.areNotificationsEnabled()) return false;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            return checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
        }
        return true;
    }

    private void notifyPermissionResult(boolean granted) {
        if (webView != null) {
            webView.post(() -> webView.evaluateJavascript(
                "window.__onNotifPerm && window.__onNotifPerm(" + (granted ? "true" : "false") + ")",
                null
            ));
        }
    }

    private void notifyBiometricResult(boolean ok) {
        if (webView != null) {
            webView.post(() -> webView.evaluateJavascript(
                "window.__onBiometricResult && window.__onBiometricResult(" + (ok ? "true" : "false") + ")",
                null
            ));
        }
    }

    public void notifyUpdateCheckResult(String json) {
        if (webView != null) {
            String quoted = JSONObject.quote(json != null ? json : "{}");
            webView.post(() -> webView.evaluateJavascript(
                "window.__onUpdateCheckResult && window.__onUpdateCheckResult(" + quoted + ")",
                null
            ));
        }
    }

    private void openViewInJs(String view) {
        String safe = view.replaceAll("[^a-zA-Z0-9_-]", "");
        if (webView != null && !safe.isEmpty()) {
            webView.evaluateJavascript("window.__openView && window.__openView('" + safe + "')", null);
        }
    }

    private void openExternalUri(Uri uri) {
        if (uri == null || !"https".equalsIgnoreCase(uri.getScheme())) return;
        try {
            Intent intent = new Intent(Intent.ACTION_VIEW, uri);
            startActivity(intent);
        } catch (Exception ignored) {}
    }

    public final class AndroidBridge {
        @JavascriptInterface
        public boolean isNative() {
            return true;
        }

        @JavascriptInterface
        public boolean hasNotificationPermission() {
            return areNotificationsEnabled();
        }

        @JavascriptInterface
        public void requestNotificationPermission() {
            runOnUiThread(() -> {
                if (areNotificationsEnabled()) {
                    notifyPermissionResult(true);
                    return;
                }
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_NOTIF_PERM);
                } else {
                    notifyPermissionResult(false);
                }
            });
        }

        @JavascriptInterface
        public boolean canScheduleExactAlarms() {
            return ReminderScheduler.canScheduleExact(MainActivity.this);
        }

        @JavascriptInterface
        public void openNotificationSettings() {
            runOnUiThread(() -> {
                try {
                    Intent intent = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
                    intent.putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName());
                    startActivity(intent);
                } catch (Exception ignored) {}
            });
        }

        @JavascriptInterface
        public void openExactAlarmSettings() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    try {
                        Intent intent = new Intent(
                            Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,
                            Uri.parse("package:" + getPackageName())
                        );
                        startActivity(intent);
                    } catch (Exception ignored) {}
                }
            });
        }

        @JavascriptInterface
        public void openAppInfoSettings() {
            runOnUiThread(() -> {
                try {
                    Intent intent = new Intent(
                        Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                        Uri.parse("package:" + getPackageName())
                    );
                    startActivity(intent);
                } catch (Exception ignored) {}
            });
        }

        @JavascriptInterface
        public void syncReminders(String jsonArray) {
            ReminderScheduler.saveAndSchedule(MainActivity.this, jsonArray);
        }

        @JavascriptInterface
        public boolean scheduleTestReminder(int delaySeconds) {
            return ReminderScheduler.scheduleTest(MainActivity.this, delaySeconds);
        }

        @JavascriptInterface
        public void showNow(String title, String body, String tag, String kind) {
            int id = "focus".equals(kind) ? 900001 : Math.abs((tag == null ? title : tag).hashCode() % 800000) + 1000;
            ReminderScheduler.cancelAlarmById(MainActivity.this, id);
            ReminderScheduler.removeFiredAlarm(MainActivity.this, id);
            ReminderReceiver.showNotification(MainActivity.this, id, title, body, kind);
        }

        @JavascriptInterface
        public void saveFile(String filename, String content, String mimeType) {
            runOnUiThread(() -> {
                pendingSaveText = content;
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType(mimeType != null && !mimeType.isEmpty() ? mimeType : "application/octet-stream");
                intent.putExtra(Intent.EXTRA_TITLE, filename != null ? filename : "backup.json");
                try {
                    startActivityForResult(intent, REQ_FILE_SAVE);
                } catch (Exception e) {
                    pendingSaveText = null;
                    Toast.makeText(MainActivity.this, "Cannot open file saver", Toast.LENGTH_SHORT).show();
                }
            });
        }

        @JavascriptInterface
        public String encryptData(String plain) {
            return CryptoHelper.encrypt(MainActivity.this, plain);
        }

        @JavascriptInterface
        public String decryptData(String cipherText) {
            return CryptoHelper.decrypt(MainActivity.this, cipherText);
        }

        @JavascriptInterface
        public void setSecureScreen(boolean enabled) {
            runOnUiThread(() -> {
                if (enabled) {
                    getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
                } else {
                    getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
                }
            });
        }

        @JavascriptInterface
        public boolean canUseBiometrics() {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                BiometricManager bm = getSystemService(BiometricManager.class);
                if (bm == null) return false;
                int res = bm.canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_WEAK);
                return res == BiometricManager.BIOMETRIC_SUCCESS;
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                return getPackageManager().hasSystemFeature(PackageManager.FEATURE_FINGERPRINT);
            }
            return false;
        }

        @JavascriptInterface
        public void authenticateBiometric() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P || !canUseBiometrics()) {
                    notifyBiometricResult(false);
                    return;
                }
                try {
                    BiometricPrompt.Builder builder = new BiometricPrompt.Builder(MainActivity.this)
                        .setTitle("Unlock Ambitious Planner")
                        .setSubtitle("Verify your fingerprint or face");
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                        builder.setAllowedAuthenticators(
                            BiometricManager.Authenticators.BIOMETRIC_WEAK
                                | BiometricManager.Authenticators.DEVICE_CREDENTIAL
                        );
                    } else {
                        builder.setNegativeButton("Use PIN", getMainExecutor(), (d, w) -> notifyBiometricResult(false));
                    }
                    BiometricPrompt prompt = builder.build();
                    prompt.authenticate(
                        new CancellationSignal(),
                        getMainExecutor(),
                        new BiometricPrompt.AuthenticationCallback() {
                            @Override
                            public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult result) {
                                notifyBiometricResult(true);
                            }

                            @Override
                            public void onAuthenticationError(int errorCode, CharSequence errString) {
                                notifyBiometricResult(false);
                            }

                            @Override
                            public void onAuthenticationFailed() {
                            }
                        }
                    );
                } catch (Exception e) {
                    notifyBiometricResult(false);
                }
            });
        }

        @JavascriptInterface
        public void kvSet(String key, String value) {
            if (key == null || key.isEmpty() || value == null) return;
            synchronized (kvLock) {
                getSharedPreferences("planner_kv_mirror", MODE_PRIVATE)
                    .edit()
                    .putString(key, value)
                    .commit();
            }
        }

        @JavascriptInterface
        public void kvRemove(String key) {
            if (key == null || key.isEmpty()) return;
            synchronized (kvLock) {
                getSharedPreferences("planner_kv_mirror", MODE_PRIVATE)
                    .edit()
                    .remove(key)
                    .commit();
            }
        }

        @JavascriptInterface
        public String kvDump() {
            synchronized (kvLock) {
                try {
                    SharedPreferences prefs = getSharedPreferences("planner_kv_mirror", MODE_PRIVATE);
                    JSONObject out = new JSONObject();
                    for (Map.Entry<String, ?> entry : prefs.getAll().entrySet()) {
                        Object v = entry.getValue();
                        if (v instanceof String) {
                            out.put(entry.getKey(), v);
                        }
                    }
                    return out.toString();
                } catch (Exception e) {
                    return "{}";
                }
            }
        }

        @JavascriptInterface
        public String getAppVersionJson() {
            return AppUpdater.getVersionJson(MainActivity.this);
        }

        @JavascriptInterface
        public String getUpdateUrl() {
            return AppUpdater.getUpdateUrl(MainActivity.this);
        }

        @JavascriptInterface
        public boolean setUpdateUrl(String url) {
            return AppUpdater.setUpdateUrl(MainActivity.this, url);
        }

        @JavascriptInterface
        public void checkForUpdate(String overrideUrl) {
            AppUpdater.checkForUpdate(MainActivity.this, overrideUrl);
        }

        @JavascriptInterface
        public void openExternalUrl(String url) {
            if (url == null || !url.startsWith("https://")) return;
            runOnUiThread(() -> openExternalUri(Uri.parse(url)));
        }
    }
}
