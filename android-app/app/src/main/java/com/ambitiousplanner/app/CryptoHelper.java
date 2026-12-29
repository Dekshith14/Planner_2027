package com.ambitiousplanner.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;

import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import java.security.SecureRandom;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

public final class CryptoHelper {
    private static final String ANDROID_KEYSTORE = "AndroidKeyStore";
    private static final String ALIAS = "planner_storage_aes_v1";
    private static final String PREFIX = "ENC1:";
    private static final String PREFS = "planner_sec_prefs";
    private static final String KEY_FALLBACK = "fb_aes_b64";
    private static final int IV_LEN = 12;

    private static SecretKey cachedKey;

    private CryptoHelper() {}

    private static synchronized SecretKey getSecretKey(Context ctx) throws Exception {
        if (cachedKey != null) return cachedKey;
        try {
            KeyStore ks = KeyStore.getInstance(ANDROID_KEYSTORE);
            ks.load(null);
            if (ks.containsAlias(ALIAS)) {
                KeyStore.Entry entry = ks.getEntry(ALIAS, null);
                if (entry instanceof KeyStore.SecretKeyEntry) {
                    cachedKey = ((KeyStore.SecretKeyEntry) entry).getSecretKey();
                    return cachedKey;
                }
            }
            KeyGenerator kg = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, ANDROID_KEYSTORE);
            kg.init(new KeyGenParameterSpec.Builder(
                ALIAS,
                KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT
            )
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setKeySize(256)
                .build());
            cachedKey = kg.generateKey();
            return cachedKey;
        } catch (Exception ignored) {
            SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            String b64 = sp.getString(KEY_FALLBACK, null);
            byte[] raw;
            if (b64 != null) {
                raw = Base64.decode(b64, Base64.NO_WRAP);
            } else {
                raw = new byte[32];
                new SecureRandom().nextBytes(raw);
                sp.edit().putString(KEY_FALLBACK, Base64.encodeToString(raw, Base64.NO_WRAP)).apply();
            }
            cachedKey = new SecretKeySpec(raw, "AES");
            return cachedKey;
        }
    }

    public static String encrypt(Context ctx, String plain) {
        if (plain == null) return "";
        try {
            SecretKey key = getSecretKey(ctx);
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.ENCRYPT_MODE, key);
            byte[] iv = cipher.getIV();
            byte[] ct = cipher.doFinal(plain.getBytes(StandardCharsets.UTF_8));
            byte[] combined = new byte[iv.length + ct.length];
            System.arraycopy(iv, 0, combined, 0, iv.length);
            System.arraycopy(ct, 0, combined, iv.length, ct.length);
            return PREFIX + Base64.encodeToString(combined, Base64.NO_WRAP);
        } catch (Exception e) {
            return plain;
        }
    }

    public static String decrypt(Context ctx, String stored) {
        if (stored == null || !stored.startsWith(PREFIX)) return stored;
        try {
            byte[] combined = Base64.decode(stored.substring(PREFIX.length()), Base64.NO_WRAP);
            if (combined.length <= IV_LEN) return "";
            byte[] iv = new byte[IV_LEN];
            byte[] ct = new byte[combined.length - IV_LEN];
            System.arraycopy(combined, 0, iv, 0, IV_LEN);
            System.arraycopy(combined, IV_LEN, ct, 0, ct.length);
            SecretKey key = getSecretKey(ctx);
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.DECRYPT_MODE, key, new GCMParameterSpec(128, iv));
            byte[] plain = cipher.doFinal(ct);
            return new String(plain, StandardCharsets.UTF_8);
        } catch (Exception e) {
            return "";
        }
    }
}
