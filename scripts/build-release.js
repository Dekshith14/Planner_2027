#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const GRADLE_PATH = path.join(ROOT, 'android-app', 'app', 'build.gradle');
const APK_BUILD = path.join(ROOT, 'android-app', 'app', 'build', 'outputs', 'apk', 'release', 'app-release.apk');
const APK_ROOT = path.join(ROOT, 'Ambitious-Planner-2027.apk');
const APK_WEB = path.join(ROOT, 'website', 'downloads', 'Ambitious-Planner-2027.apk');
const VERSION_JSON = path.join(ROOT, 'website', 'version.json');
const PORTAL_HTML = path.join(ROOT, 'website', 'index.html');

const gradleSrc = fs.readFileSync(GRADLE_PATH, 'utf8');
const vcMatch = /versionCode\s+(\d+)/.exec(gradleSrc);
const vnMatch = /versionName\s+"([^"]+)"/.exec(gradleSrc);
if (!vcMatch || !vnMatch) {
  throw new Error('Could not read versionCode/versionName from app/build.gradle');
}
const versionCode = Number(vcMatch[1]);
const versionName = vnMatch[1];

const apkSrc = fs.existsSync(APK_BUILD) ? APK_BUILD : APK_ROOT;
if (!fs.existsSync(apkSrc)) {
  throw new Error('Release APK not found at ' + apkSrc);
}

const apkBuf = fs.readFileSync(apkSrc);
const sha256 = crypto.createHash('sha256').update(apkBuf).digest('hex');
const sizeBytes = apkBuf.length;

fs.copyFileSync(apkSrc, APK_ROOT);
fs.mkdirSync(path.dirname(APK_WEB), { recursive: true });
fs.copyFileSync(apkSrc, APK_WEB);

const releases = [
  {
    versionCode: 6,
    versionName: '1.5.0',
    releasedAt: '2026-12-30',
    apkUrl: '/downloads/Ambitious-Planner-2027.apk',
    changes: [
      'Added Neon cloud account sync across Android APK reinstalls and Web (/app) with offline cache & legacy account migration',
      'Fixed Android notifications: eager channel creation on startup, setAlarmClock wakeup scheduling, foreground alert posting, and guided exact-timing setup',
      'Added Send test alert & Test 5s background alarm diagnostic buttons in Settings > Reminders, plus Cloud Sync status & one-tap sync in Settings > You'
    ]
  },
  {
    versionCode: 5,
    versionName: '1.4.0',
    releasedAt: '2026-12-29',
    apkUrl: '/downloads/Ambitious-Planner-2027.apk',
    changes: [
      'Removed REQUEST_INSTALL_PACKAGES, USE_EXACT_ALARM, WAKE_LOCK, and in-app APK installer code for maximum Play Protect & Android OS safety',
      'Update prompt now opens the verified HTTPS release portal safely in Chrome instead of downloading binaries inside the app',
      'Hardened WebView SafeBrowsing, disabled mixed content, added APK Signature Scheme v3, and declared appCategory productivity'
    ]
  },
  {
    versionCode: 4,
    versionName: '1.3.0',
    releasedAt: '2026-12-29',
    changes: [
      'Added read-only HTTPS update feed checker (/version.json) and Settings > App updates card',
      'Added web release portal (/), live version manifest (/version.json), Web Sign In (/app), and Ark Night Ridge brand icon'
    ]
  },
  {
    versionCode: 3,
    versionName: '1.2.0',
    releasedAt: '2026-12-29',
    changes: [
      'Added synchronous Android SharedPreferences storage mirror & startup hydration so account data persists across updates cleanly',
      'Bumped APK versionCode above v1/v2 so Android PackageInstaller updates in place without wiping data',
      'Added Restore from backup directly on the Sign In / Create Account screen (plain & encrypted .json)'
    ]
  },
  {
    versionCode: 2,
    versionName: '1.1.0',
    releasedAt: '2026-12-29',
    changes: [
      'Redesigned mobile bottom navigation to 5 clean tabs (Today, Week, Habits, Focus, More)',
      'Switched default units to Liters (L), kilograms (kg), and kilometers (km)',
      'Added Android KeyStore AES-256 storage encryption, 4-6 digit PIN + Biometric lock, FLAG_SECURE, and encrypted backups'
    ]
  },
  {
    versionCode: 1,
    versionName: '1.0.0',
    releasedAt: '2026-12-29',
    changes: [
      'Initial Android APK wrapper preserving the liquid glassmorphism UI',
      'Added multi-account Sign In / Create Account and exact AlarmManager task & focus reminders'
    ]
  }
];

const existingCurrent = releases.find((r) => r.versionCode === versionCode);
if (!existingCurrent) {
  releases.unshift({
    versionCode,
    versionName,
    releasedAt: new Date().toISOString().slice(0, 10),
    apkUrl: '/downloads/Ambitious-Planner-2027.apk',
    changes: ['Updated release build v' + versionName]
  });
}

const currentRelease = releases.find((r) => r.versionCode === versionCode);
const manifest = {
  versionCode,
  versionName,
  releasedAt: currentRelease.releasedAt,
  apkUrl: '/downloads/Ambitious-Planner-2027.apk',
  pageUrl: '/#releases',
  sizeBytes,
  sha256,
  changelog: currentRelease.changes,
  releases
};

fs.writeFileSync(VERSION_JSON, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

if (fs.existsSync(PORTAL_HTML)) {
  const html = fs.readFileSync(PORTAL_HTML, 'utf8');
  const startMarker = '/*__RELEASE_DATA_START__*/';
  const endMarker = '/*__RELEASE_DATA_END__*/';
  const sIdx = html.indexOf(startMarker);
  const eIdx = html.indexOf(endMarker);
  if (sIdx !== -1 && eIdx !== -1 && eIdx > sIdx) {
    const injected =
      startMarker +
      '\n  var FALLBACK_MANIFEST = ' +
      JSON.stringify(manifest, null, 2).replace(/\n/g, '\n  ') +
      ';\n  ' +
      endMarker;
    const updatedHtml = html.slice(0, sIdx) + injected + html.slice(eIdx + endMarker.length);
    fs.writeFileSync(PORTAL_HTML, updatedHtml, 'utf8');
  }
}

console.log('Published release metadata:', VERSION_JSON);
console.log('APK:', APK_WEB);
console.log('Version:', versionName, '(code ' + versionCode + ')');
console.log('Size:', sizeBytes, 'bytes | SHA-256:', sha256);
