#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC_HTML = path.join(ROOT, 'Ambitious Planner 2027.html');
const ARK_LOGO_SVG = path.join(ROOT, 'ark-logo.svg');
const OUT_HTML = path.join(ROOT, 'android-app', 'app', 'src', 'main', 'assets', 'index.html');
const OUT_WEB_APP = path.join(ROOT, 'website', 'app.html');
const ARK_LOGO_URI = 'data:image/svg+xml;base64,' + fs.readFileSync(ARK_LOGO_SVG).toString('base64');

function replaceExact(src, target, replacement, label) {
  const idx = src.indexOf(target);
  if (idx === -1) {
    throw new Error('Could not find target anchor for: ' + label);
  }
  if (src.indexOf(target, idx + target.length) !== -1) {
    throw new Error('Target anchor matched multiple times for: ' + label);
  }
  return src.slice(0, idx) + replacement + src.slice(idx + target.length);
}

let html = fs.readFileSync(SRC_HTML, 'utf8');
html = replaceExact(
  html,
  '<title>2027 planner</title>',
  '<link rel="icon" type="image/svg+xml" href="' + ARK_LOGO_URI + '">\n<title>Ambitious Planner 2027</title>',
  'favicon link'
);

// 1. Add CSS for Auth UI, Security PIN pad, More sheet, top quick actions, and smooth mobile polish
const AUTH_AND_UX_CSS = `.welcome-foot { display: flex; align-items: center; gap: .5rem; }
.auth-head { display: flex; flex-direction: column; gap: .9rem; }
.auth-head .seg { align-self: flex-start; }
.auth-head .seg button { min-height: 2.3rem; }
.auth-fields { display: flex; flex-direction: column; gap: .75rem; }
.auth-label { display: flex; flex-direction: column; gap: .32rem; }
.auth-label > span { color: var(--mist); font-size: .92rem; padding-left: .15rem; }
.auth-chips { display: flex; flex-wrap: wrap; gap: .4rem; }
.auth-chips .chip { padding: .35rem .75rem; border-radius: .8rem; cursor: pointer; background: rgba(255, 255, 255, .09); }
.auth-chips .chip[aria-pressed=true] { background: rgba(var(--rgb), .22); box-shadow: inset 0 0 0 1px rgba(var(--rgb), .55); }
.auth-check { display: flex; align-items: center; gap: .65rem; color: var(--mist); font-size: .94rem; cursor: pointer; padding: .15rem 0; }
.auth-check input { width: 1.05rem; height: 1.05rem; accent-color: var(--ac); flex: none; }
.acct-box { display: flex; flex-direction: column; gap: .75rem; padding-top: .45rem; border-top: 1px solid var(--hair); }
.acct-who { display: flex; align-items: center; justify-content: space-between; gap: .6rem; flex-wrap: wrap; }
.acct-badge { color: var(--mist); font-size: .94rem; }
.acct-badge b { color: var(--ice); font-weight: 500; }
.acct-pass { display: flex; flex-direction: column; gap: .55rem; padding: .75rem; border-radius: 1rem; background: rgba(2, 4, 8, .35); box-shadow: inset 0 0 0 1px var(--hair); }
.top-bar { display: flex; align-items: center; justify-content: space-between; gap: .6rem; }
.top-acts { display: flex; align-items: center; gap: .25rem; flex: none; }
.top-acts .icon-btn { width: 2.2rem; height: 2.2rem; }
.rail-more { display: none; }
.more-sheet { display: flex; flex-direction: column; gap: 1rem; }
.more-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .6rem; }
.more-tile { display: flex; align-items: center; gap: .75rem; padding: .95rem 1rem; border-radius: 1.1rem; background: rgba(255, 255, 255, .08); box-shadow: inset 0 0 0 1px var(--hair); text-align: left; font-size: 1.04rem; transition: background-color .14s ease, transform .1s var(--ease-out); }
.more-tile:active { transform: scale(.97); }
.more-tile[aria-current="page"] { background: rgba(var(--rgb), .18); box-shadow: var(--lit); color: var(--ice); }
.more-tile .icon { width: 1.3rem; height: 1.3rem; color: var(--ac); }
.lock-wrap { z-index: 95; background: rgba(5, 7, 11, .78); -webkit-backdrop-filter: blur(18px); backdrop-filter: blur(18px); }
.pin-dots { display: flex; justify-content: center; gap: .8rem; padding: .35rem 0; }
.pin-dots i { width: .82rem; height: .82rem; border-radius: 50%; box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, .55); transition: background-color .12s ease, transform .12s ease; }
.pin-dots i.on { background: var(--ac); box-shadow: 0 0 .75rem rgba(var(--rgb), .8); transform: scale(1.08); }
.pin-pad { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .55rem; max-width: 19rem; width: 100%; margin: 0 auto; }
.pin-key { height: 3.4rem; border-radius: 1rem; background: rgba(255, 255, 255, .09); box-shadow: inset 0 0 0 1px var(--hair); font-size: 1.35rem; font-weight: 400; display: grid; place-items: center; transition: background-color .1s ease, transform .08s ease; }
.pin-key:active { transform: scale(.95); background: rgba(255, 255, 255, .2); }
.pin-key.fn { font-size: .95rem; color: var(--mist); background: rgba(255, 255, 255, .04); }
.sec-row { display: flex; flex-direction: column; gap: .65rem; }
.welcome-restore { display: flex; align-items: center; justify-content: space-between; gap: .6rem; padding-top: .75rem; border-top: 1px solid var(--hair); flex-wrap: wrap; }
.restore-summary { padding: .65rem .8rem; border-radius: .9rem; background: rgba(2, 4, 8, .35); box-shadow: inset 0 0 0 1px var(--hair); color: var(--mist); font-size: .92rem; line-height: 1.4; }
.restore-summary b { color: var(--ice); font-weight: 500; }
.upd-overlay { position: fixed; inset: 0; z-index: 90; display: grid; place-items: center; padding: 1.1rem; background: rgba(5, 7, 11, .72); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); }
.upd-card { width: min(100%, 27rem); display: flex; flex-direction: column; gap: 1rem; padding: 1.4rem 1.3rem 1.25rem; border-radius: 1.4rem; }
.upd-head { display: flex; align-items: center; justify-content: space-between; gap: .6rem; flex-wrap: wrap; }
.upd-head h2 { margin: 0; font-size: 1.45rem; font-weight: 400; color: var(--ice); }
.upd-badge { padding: .24rem .62rem; border-radius: 99rem; font-size: .8rem; color: var(--ac); background: rgba(var(--rgb), .16); box-shadow: inset 0 0 0 1px rgba(var(--rgb), .4); }
.upd-list { margin: 0; padding-left: 1.15rem; display: flex; flex-direction: column; gap: .38rem; color: var(--mist); font-size: .95rem; line-height: 1.45; }
.upd-bar { width: 100%; height: .45rem; border-radius: 99rem; background: rgba(255, 255, 255, .1); overflow: hidden; }
.upd-bar > i { display: block; height: 100%; border-radius: 99rem; background: var(--ac); transition: width .2s ease; }
.upd-url-row { display: flex; gap: .5rem; align-items: center; flex-wrap: wrap; }
.upd-url-row .field { flex: 1 1 13rem; min-width: 0; font-size: .88rem; }
a.btn { text-decoration: none; color: inherit; }
a.btn.solid { color: var(--ink); }
.auth-brand { display: flex; align-items: center; gap: .75rem; }
.auth-logo { width: 2.2rem; height: 2.2rem; border-radius: .5rem; flex: none; display: block; }`;

html = replaceExact(
  html,
  '.welcome-foot { display: flex; align-items: center; gap: .5rem; }',
  AUTH_AND_UX_CSS,
  'auth & ux css'
);

// 2. Replace mobile CSS block cleanly for uncrowded 5-tab navbar, aligned Today/Workout/Water cards, and smooth GPU scrolling
const OLD_MOBILE_CSS = `/* ---------- phone ---------- */
@media (max-width: 760px) {
  .app { display: block; }
  .rail { position: fixed; left: 0; right: 0; bottom: 0; z-index: 5; width: auto; margin: 0; border-radius: 1.3rem 1.3rem 0 0; flex-direction: row; padding: .35rem .3rem calc(.35rem + env(safe-area-inset-bottom, 0px)); gap: 0; background: rgba(6, 9, 14, .62); }
  .rail-main { flex-direction: row; flex: 6; gap: 0; }
  .rail button { flex: 1; min-width: 0; padding: .5rem 0 .4rem; font-size: .72rem; min-height: 3.2rem; border-radius: .9rem; gap: .2rem; }
  .rail button span { max-width: 100%; overflow: hidden; text-overflow: clip; white-space: nowrap; }
  .rail .icon { width: 1.3rem; height: 1.3rem; }
  .rail-settings { margin: 0; flex: 1 !important; }
  .main { scroll-padding-bottom: 6rem; display: block; height: 100dvh; padding: env(safe-area-inset-top, 0px) 0 calc(4.6rem + env(safe-area-inset-bottom, 0px)); }
  .notice { margin: .8rem .9rem 0; }
  .view { display: block; min-height: 0; }
  .todayview, .pageview, .weekview { height: auto; min-height: 0; display: flex; flex-direction: column; padding: 1.4rem .9rem 1.2rem; gap: .9rem; }
  .top h1 { font-size: 2.45rem; white-space: normal; margin-bottom: 1rem; }
  .top h1 .ed-b { overflow-wrap: anywhere; }
  .title { font-size: 2.05rem; white-space: normal; flex: 1 1 100%; }
  .ask { padding-left: 1.1rem; }
  .ask input, .field, .field.big { font-size: 16px; }
  .add { padding: .7rem 1.1rem; }
  .note { margin-left: .3rem; }
  .readings b { max-width: 100%; white-space: normal; }
  .note .readings { background: rgba(6, 9, 14, .5); border-radius: 1rem; padding: .7rem .8rem; margin-left: -.3rem; }
  .glass { background: linear-gradient(180deg, rgba(255, 255, 255, .06), rgba(255, 255, 255, .02) 40%), rgba(6, 9, 14, .56); }
  .shelf { grid-template-columns: 1fr; }
  .side { grid-template-rows: auto auto; }
  .scroll { overflow: visible; flex: none; margin-right: 0; padding-right: 0; padding-bottom: 0; -webkit-mask-image: none; mask-image: none; }`;

const NEW_MOBILE_CSS = `/* ---------- phone ---------- */
@media (max-width: 760px) {
  .scene { transform: translateZ(0); }
  .app { display: block; }
  .rail { position: fixed; left: 0; right: 0; bottom: 0; z-index: 5; width: auto; margin: 0; border-radius: 1.25rem 1.25rem 0 0; flex-direction: row; padding: .38rem .5rem calc(.38rem + env(safe-area-inset-bottom, 0px)); gap: .25rem; background: rgba(8, 12, 18, .86); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); transform: translateZ(0); }
  .rail-main { flex-direction: row; flex: 4; gap: .25rem; }
  .rail button { flex: 1; min-width: 0; padding: .5rem .15rem .42rem; font-size: .78rem; min-height: 3.3rem; border-radius: .95rem; gap: .22rem; }
  .rail button span { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .rail .icon { width: 1.35rem; height: 1.35rem; }
  .rail [data-view="goals"], .rail [data-view="workout"], .rail [data-view="journal"], .rail .rail-settings { display: none; }
  .rail .rail-more { display: flex; flex: 1 !important; margin: 0; }
  .main { scroll-padding-bottom: 6rem; display: block; height: 100dvh; padding: env(safe-area-inset-top, 0px) 0 calc(4.8rem + env(safe-area-inset-bottom, 0px)); -webkit-overflow-scrolling: touch; }
  .notice { margin: .8rem 1rem 0; }
  .view { display: block; min-height: 0; }
  .todayview, .pageview, .weekview { height: auto; min-height: 0; display: flex; flex-direction: column; padding: 1.1rem 1rem 1.35rem; gap: .9rem; }
  .top h1 { font-size: clamp(1.95rem, 7.6vw, 2.5rem); white-space: normal; margin: .15rem 0 .85rem; text-shadow: 0 0 1.2rem rgba(var(--rgb), .45); }
  .top h1 .ed-b { overflow-wrap: anywhere; }
  .title { font-size: 2rem; white-space: normal; flex: 1 1 100%; }
  .ask { width: 100%; padding: .35rem .4rem .35rem 1rem; gap: .35rem; border-radius: 2rem; }
  .ask input, .field, .field.big { font-size: 16px; }
  .ask input { padding: .48rem 0; }
  .add { padding: .58rem 1.1rem; box-shadow: 0 0 1.1rem rgba(var(--rgb), .5); }
  .note { margin: .55rem .2rem 0; }
  .readings b { max-width: 100%; white-space: normal; }
  .note .readings { background: rgba(6, 9, 14, .65); border-radius: 1rem; padding: .7rem .85rem; margin-left: -.2rem; }
  .glass { -webkit-backdrop-filter: blur(8px) saturate(1.18); backdrop-filter: blur(8px) saturate(1.18); background: linear-gradient(180deg, rgba(255, 255, 255, .075), rgba(255, 255, 255, .025) 45%), rgba(8, 12, 18, .64); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .11), inset 0 1px 0 rgba(255, 255, 255, .28), 0 .9rem 2rem rgba(0, 0, 0, .38); }
  .panel { padding: 1.05rem 1.15rem; }
  .examples { gap: .45rem; margin-top: .65rem; }
  .example { padding: .45rem .8rem; font-size: .92rem; }
  .water-canvas, .fig, .fig .lit { filter: none; }
  .shelf { grid-template-columns: 1fr; gap: .9rem; }
  .side { grid-template-rows: auto auto; gap: .9rem; }
  .scroll { overflow: visible; flex: none; margin-right: 0; padding-right: 0; padding-bottom: 0; -webkit-mask-image: none; mask-image: none; }`;

html = replaceExact(html, OLD_MOBILE_CSS, NEW_MOBILE_CSS, 'mobile layout & performance css');

const OLD_MOBILE_TODAY_TILES = `  .welcome { justify-content: flex-start; padding: 2rem .9rem; }
  .welcome-box { padding: 1.7rem 1.2rem 1.2rem; margin-top: 12vh; gap: 1.6rem; }
  .welcome h1 { font-size: 2rem; }
  .habit-add { flex-wrap: wrap; }
  .inline-add .field { flex: 1 1 12rem; }
}

@media (prefers-reduced-motion: reduce) {`;

const NEW_MOBILE_TODAY_TILES = `  .welcome { justify-content: flex-start; padding: max(1.4rem, env(safe-area-inset-top, 0px)) 1rem max(1.8rem, env(safe-area-inset-bottom, 0px)); }
  .welcome-box { padding: 1.55rem 1.2rem 1.2rem; margin: auto 0; gap: 1.35rem; }
  .welcome h1 { font-size: 1.95rem; }
  .habit-add { flex-wrap: wrap; }
  .inline-add .field { flex: 1 1 12rem; }
}

@media (prefers-reduced-motion: reduce) {`;

html = replaceExact(html, OLD_MOBILE_TODAY_TILES, NEW_MOBILE_TODAY_TILES, 'mobile welcome box');

html = replaceExact(
  html,
  `  .tworkout { min-height: 13.5rem; grid-template-columns: 6.4rem minmax(0, 1fr); column-gap: 1.2rem; }
  .shelf .fig { width: 6.2rem; left: 0; bottom: 0; }
  .side { display: contents; }
  .tfocus { flex-direction: row; justify-content: center; gap: 1.6rem; }
  .fdial { width: 9rem; }
  .lens3 { flex-direction: column; gap: .4rem; }`,
  `  .tworkout { min-height: 0; grid-template-columns: 5.5rem minmax(0, 1fr); column-gap: 1rem; align-items: center; padding: 1rem 1.15rem; }
  .tworkout .figbtn { height: 10rem; display: flex; align-items: center; justify-content: center; overflow: hidden; }
  .shelf .fig { position: relative; left: auto; bottom: auto; width: 5.2rem; max-height: 9.8rem; margin: 0 auto; }
  .tworkout .wktext { gap: .2rem; align-self: center; }
  .tworkout .wktext .btn { margin-top: .55rem; }
  .side { display: contents; }
  .tfocus { flex-direction: row; justify-content: space-between; padding: 1rem 1.15rem; gap: 1rem; }
  .fdial { width: 7.8rem; }
  .lens3 { flex-direction: column; gap: .42rem; }`,
  'mobile workout and focus alignment'
);

// 3. Inject WP.auth (with per-account PIN lock, biometrics, auto-lock, and secure screen) + encrypted WP.store + Liters/kg/km defaults
const OLD_STORE = `/* Everything the planner remembers lives here, saved on this device only.
   Safe when storage is blocked, full or damaged, and when two tabs are open. */
(function () {
  'use strict';
  var WP = window.WP = window.WP || {};
  var D = WP.dates;
  var KEY = 'ambitiousPlanner.v2', REV = 'ambitiousPlanner.v2.rev', BAD = 'ambitiousPlanner.v2.damaged', VERSION = 1;
  var state = null, rev = 0, listeners = [];
  var status = { saving: true, problem: null, recovered: false };`;

const NEW_AUTH_AND_STORE = `/* Cloud-synced accounts + PIN/Biometric App Lock + hardware AES encryption helpers. */
(function () {
  'use strict';
  var WP = window.WP = window.WP || {};
  var REG_KEY = 'ambitiousPlanner.v2.accounts';
  var LEGACY_KEY = 'ambitiousPlanner.v2';
  var CLOUD_URL = 'https://br-dry-frog-bsy4lofe-sync.compute.c-7.ap-southeast-1.aws.neon.tech';

  function kvSet(k, v) {
    if (k && v != null && window.AndroidBridge && window.AndroidBridge.kvSet) {
      try { window.AndroidBridge.kvSet(String(k), String(v)); } catch (e) { }
    }
  }
  function kvRemove(k) {
    if (k && window.AndroidBridge && window.AndroidBridge.kvRemove) {
      try { window.AndroidBridge.kvRemove(String(k)); } catch (e) { }
    }
  }
  function cloudReq(method, path, body, token) {
    if (typeof fetch !== 'function') {
      var noFetch = new Error('Offline or fetch unavailable.');
      noFetch.isNetwork = true;
      return Promise.reject(noFetch);
    }
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (e) { } }, 12000) : null;
    var headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers['Authorization'] = 'Bearer ' + token;
    return fetch(CLOUD_URL + path, {
      method: method,
      headers: headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) {
      if (timer) clearTimeout(timer);
      return res.text().then(function (txt) {
        var data = {};
        try { data = txt ? JSON.parse(txt) : {}; } catch (e) { data = {}; }
        if (!res.ok) {
          var err = new Error((data && data.error) || ('Cloud error (' + res.status + ')'));
          err.status = res.status;
          err.code = data && data.code;
          throw err;
        }
        return data;
      });
    }, function (e) {
      if (timer) clearTimeout(timer);
      if (e && e.status) throw e;
      var net = new Error('Cannot reach cloud sync right now. Check your internet connection.');
      net.isNetwork = true;
      throw net;
    });
  }
  function decodeRawVal(raw) {
    if (typeof raw === 'string' && raw.indexOf('ENC1:') === 0 && window.AndroidBridge && window.AndroidBridge.decryptData) {
      try { return window.AndroidBridge.decryptData(raw); } catch (e) { return ''; }
    }
    return raw;
  }
  function encodeRawVal(str) {
    if (window.AndroidBridge && window.AndroidBridge.encryptData) {
      try { var enc = window.AndroidBridge.encryptData(str); if (enc) return enc; } catch (e) { }
    }
    return str;
  }
  function readLocalStateObj(id) {
    try {
      var raw = localStorage.getItem('ambitiousPlanner.v2.u.' + id);
      if (!raw) return null;
      var parsed = JSON.parse(decodeRawVal(raw));
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch (e) { return null; }
  }
  function readLocalTs(id) {
    try { return +localStorage.getItem('ambitiousPlanner.v2.u.' + id + '.ts') || 0; } catch (e) { return 0; }
  }
  function writeLocalStateObj(id, stateObj, ts) {
    try {
      var uk = 'ambitiousPlanner.v2.u.' + id;
      var norm = (WP.store && WP.store.normalize) ? WP.store.normalize(stateObj || {}) : (stateObj || {});
      if (norm && norm.profile && !norm.profile.setup && ((norm.items && norm.items.length) || norm.profile.name)) norm.profile.setup = true;
      var enc = encodeRawVal(JSON.stringify(norm));
      var rKey = uk + '.rev', tsKey = uk + '.ts';
      var nextRev = String((+localStorage.getItem(rKey) || 0) + 1);
      var stamp = String(ts || Date.now());
      localStorage.setItem(uk, enc);
      localStorage.setItem(rKey, nextRev);
      localStorage.setItem(tsKey, stamp);
      kvSet(uk, enc); kvSet(rKey, nextRev); kvSet(tsKey, stamp);
      return true;
    } catch (e) { return false; }
  }
  /* Synchronously restore localStorage from Android SharedPreferences mirror if WebView dropped storage */
  function hydrateFromNative() {
    if (!window.AndroidBridge || !window.AndroidBridge.kvDump) return;
    try {
      var dump = JSON.parse(window.AndroidBridge.kvDump() || '{}');
      if (dump && typeof dump === 'object') {
        Object.keys(dump).forEach(function (k) {
          var cur = localStorage.getItem(k);
          if ((cur == null || cur === '') && typeof dump[k] === 'string' && dump[k] !== '') {
            try { localStorage.setItem(k, dump[k]); } catch (e) { }
          }
        });
      }
      var rawReg = localStorage.getItem(REG_KEY);
      if (rawReg && (!dump || !dump[REG_KEY])) {
        kvSet(REG_KEY, rawReg);
        try {
          var parsed = JSON.parse(rawReg);
          if (parsed && Array.isArray(parsed.accounts)) {
            parsed.accounts.forEach(function (a) {
              if (!a || !a.id) return;
              var uk = 'ambitiousPlanner.v2.u.' + a.id;
              ['', '.rev', '.ts'].forEach(function (sfx) {
                var val = localStorage.getItem(uk + sfx);
                if (val != null && (!dump || !dump[uk + sfx])) kvSet(uk + sfx, val);
              });
            });
          }
        } catch (e) { }
      }
    } catch (e) { }
  }
  hydrateFromNative();

  function uid() { return 'u_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function randHex(bytes) {
    var out = '', arr = new Uint8Array(bytes || 16), i;
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(arr);
    else for (i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    for (i = 0; i < arr.length; i++) out += (arr[i] < 16 ? '0' : '') + arr[i].toString(16);
    return out;
  }
  function bytesToHex(buf) {
    var a = new Uint8Array(buf), s = '', i;
    for (i = 0; i < a.length; i++) s += (a[i] < 16 ? '0' : '') + a[i].toString(16);
    return s;
  }
  function hexToBytes(hex) {
    var a = new Uint8Array(hex.length / 2), i;
    for (i = 0; i < a.length; i++) a[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16) || 0;
    return a;
  }
  function b64Enc(bytes) {
    var s = '', a = new Uint8Array(bytes), i;
    for (i = 0; i < a.length; i++) s += String.fromCharCode(a[i]);
    return btoa(s);
  }
  function b64Dec(str) {
    var bin = atob(str), a = new Uint8Array(bin.length), i;
    for (i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    return a;
  }
  /* Compact pure-JS SHA-256 fallback when crypto.subtle is unavailable */
  function sha256Str(str) {
    var utf8 = unescape(encodeURIComponent(str)), words = [], i, j, K = [
      0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
      0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
      0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
      0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
      0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
      0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
      0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
      0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
    ];
    var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    var bitLen = utf8.length * 8;
    for (i = 0; i < utf8.length; i++) words[i >> 2] |= (utf8.charCodeAt(i) & 0xff) << (24 - (i % 4) * 8);
    words[bitLen >> 5] |= 0x80 << (24 - bitLen % 32);
    words[((bitLen + 64 >> 9) << 4) + 15] = bitLen;
    function rr(n, x) { return (x >>> n) | (x << (32 - n)); }
    var w = new Array(64);
    for (j = 0; j < words.length; j += 16) {
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (i = 0; i < 64; i++) {
        if (i < 16) w[i] = words[j + i] | 0;
        else {
          var s0 = rr(7, w[i - 15]) ^ rr(18, w[i - 15]) ^ (w[i - 15] >>> 3);
          var s1 = rr(17, w[i - 2]) ^ rr(19, w[i - 2]) ^ (w[i - 2] >>> 10);
          w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
        }
        var S1 = rr(6, e) ^ rr(11, e) ^ rr(25, e), ch = (e & f) ^ (~e & g), t1 = (h + S1 + ch + K[i] + w[i]) | 0;
        var S0 = rr(2, a) ^ rr(13, a) ^ rr(22, a), maj = (a & b) ^ (a & c) ^ (b & c), t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    var out = '';
    for (i = 0; i < 8; i++) out += ('00000000' + (H[i] >>> 0).toString(16)).slice(-8);
    return out;
  }
  function hashSecret(secret, saltHex, iter, alg) {
    if ((!alg || alg === 'pbkdf2') && window.crypto && crypto.subtle && window.TextEncoder) {
      var enc = new TextEncoder(), count = iter || 40000;
      return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'PBKDF2' }, false, ['deriveBits'])
        .then(function (key) {
          return crypto.subtle.deriveBits({ name: 'PBKDF2', salt: hexToBytes(saltHex), iterations: count, hash: 'SHA-256' }, key, 256);
        })
        .then(function (bits) { return { hash: bytesToHex(bits), iter: count, alg: 'pbkdf2' }; })
        .catch(function () { return hashSecret(secret, saltHex, 3000, 'sha256'); });
    }
    var rounds = iter || 3000, cur = saltHex + ':' + secret, i;
    for (i = 0; i < rounds; i++) cur = sha256Str(saltHex + ':' + cur);
    return Promise.resolve({ hash: cur, iter: rounds, alg: 'sha256' });
  }
  function deriveAesKey(passphrase, saltBytes) {
    var enc = new TextEncoder();
    return crypto.subtle.importKey('raw', enc.encode(passphrase), { name: 'PBKDF2' }, false, ['deriveKey'])
      .then(function (k) {
        return crypto.subtle.deriveKey(
          { name: 'PBKDF2', salt: saltBytes, iterations: 60000, hash: 'SHA-256' },
          k,
          { name: 'AES-GCM', length: 256 },
          false,
          ['encrypt', 'decrypt']
        );
      });
  }
  function encryptTextWithPass(plainText, passphrase) {
    if (!window.crypto || !crypto.subtle || !window.TextEncoder) {
      return Promise.reject(new Error('Encrypted backups require secure browser crypto support.'));
    }
    var salt = crypto.getRandomValues(new Uint8Array(16));
    var iv = crypto.getRandomValues(new Uint8Array(12));
    return deriveAesKey(passphrase, salt).then(function (key) {
      return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, new TextEncoder().encode(plainText));
    }).then(function (ct) {
      return JSON.stringify({
        app: 'ambitious-planner-encrypted',
        v: 1,
        saved: new Date().toISOString(),
        salt: b64Enc(salt),
        iv: b64Enc(iv),
        ct: b64Enc(ct)
      }, null, 1);
    });
  }
  function decryptTextWithPass(envelope, passphrase) {
    if (!window.crypto || !crypto.subtle || !window.TextDecoder) {
      return Promise.reject(new Error('Encrypted backups require secure browser crypto support.'));
    }
    var salt = b64Dec(envelope.salt), iv = b64Dec(envelope.iv), ct = b64Dec(envelope.ct);
    return deriveAesKey(passphrase, salt).then(function (key) {
      return crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv }, key, ct);
    }).then(function (buf) {
      return new TextDecoder().decode(buf);
    }, function () {
      throw new Error('Incorrect backup passphrase or damaged file.');
    });
  }
  function readReg() {
    try {
      var raw = JSON.parse(localStorage.getItem(REG_KEY) || 'null');
      if (raw && Array.isArray(raw.accounts)) return { currentId: raw.currentId || null, accounts: raw.accounts };
    } catch (e) { }
    return { currentId: null, accounts: [] };
  }
  function writeReg(reg) {
    try {
      var raw = JSON.stringify(reg);
      localStorage.setItem(REG_KEY, raw);
      kvSet(REG_KEY, raw);
      return true;
    } catch (e) { return false; }
  }
  function normUser(u) { return String(u || '').trim().toLowerCase().replace(/\\s+/g, ''); }
  function findAcc(reg, idOrUser) {
    var k = String(idOrUser || ''), lu = normUser(k), i;
    for (i = 0; i < reg.accounts.length; i++) {
      if (reg.accounts[i].id === k || reg.accounts[i].username === lu) return reg.accounts[i];
    }
    return null;
  }
  function cleanSec(sec) {
    sec = sec && typeof sec === 'object' ? sec : {};
    return {
      lock: !!sec.lock && !!sec.pinHash,
      hasPin: !!sec.pinHash,
      bio: sec.bio !== false,
      autoLock: typeof sec.autoLock === 'number' ? sec.autoLock : 60,
      secureScreen: !!sec.secureScreen
    };
  }
  function publicAcc(a) {
    return a ? { id: a.id, username: a.username, displayUsername: a.displayUsername || a.username, name: a.name || '', createdAt: a.createdAt || 0, cloudSynced: !!(a.cloudToken), pendingCloud: !!a.pendingCloud, sec: cleanSec(a.sec) } : null;
  }

  WP.auth = {
    list: function () { return readReg().accounts.map(publicAcc); },
    current: function () {
      var r = readReg();
      if (!r.currentId) return null;
      return publicAcc(findAcc(r, r.currentId));
    },
    getCloudToken: function () {
      var r = readReg(), acc = r.currentId ? findAcc(r, r.currentId) : null;
      return (acc && acc.cloudToken) || '';
    },
    setCloudSynced: function (ts) {
      var r = readReg(), acc = r.currentId ? findAcc(r, r.currentId) : null;
      if (!acc) return;
      acc.cloudSyncedAt = ts || Date.now();
      acc.pendingCloud = false;
      writeReg(r);
    },
    clearCloudToken: function () {
      var r = readReg(), acc = r.currentId ? findAcc(r, r.currentId) : null;
      if (!acc) return;
      delete acc.cloudToken;
      acc.pendingCloud = true;
      writeReg(r);
    },
    cloudReq: cloudReq,
    hasLegacyData: function () {
      try {
        var r = readReg();
        if (r.accounts.length) return false;
        var raw = localStorage.getItem(LEGACY_KEY);
        if (!raw) return false;
        var d = JSON.parse(raw);
        return !!(d && typeof d === 'object' && ((d.profile && d.profile.setup) || (d.items && d.items.length) || (d.goals && d.goals.length) || (d.habits && d.habits.length)));
      } catch (e) { return false; }
    },
    createAccount: function (opts) {
      var name = String(opts.name || '').trim().slice(0, 60);
      var rawUser = String(opts.username || '').trim();
      var username = normUser(rawUser);
      var password = String(opts.password || '');
      if (!name) return Promise.reject(new Error('Please enter your name.'));
      if (username.length < 2 || username.length > 32 || !/^[a-z0-9._-]+$/.test(username)) {
        return Promise.reject(new Error('Username must be 2-32 letters, numbers, dots, _ or -.'));
      }
      if (password.length < 4) return Promise.reject(new Error('Password must be at least 4 characters.'));
      var reg = readReg();
      var existingLocal = findAcc(reg, username);
      var initialState = null, legRaw = null;
      if (opts.importLegacy) {
        try {
          legRaw = localStorage.getItem(LEGACY_KEY);
          if (legRaw) initialState = JSON.parse(legRaw);
        } catch (e) { initialState = null; }
      }
      var candidateId = existingLocal ? existingLocal.id : uid();
      var nowTs = Date.now();
      return cloudReq('POST', '/signup', {
        username: rawUser.slice(0, 32),
        name: name,
        password: password,
        clientAccountId: candidateId,
        initialState: initialState || {},
        updatedAt: initialState ? nowTs : 0
      }).then(function (cloudRes) {
        var salt = randHex(16);
        return hashSecret(password, salt).then(function (res) {
          var freshReg = readReg();
          var cloudAcc = cloudRes.account || {};
          var finalId = cloudAcc.id || candidateId;
          freshReg.accounts = freshReg.accounts.filter(function (a) { return a.id !== finalId && a.username !== username; });
          var acc = {
            id: finalId,
            username: username,
            displayUsername: cloudAcc.username || rawUser.slice(0, 32),
            name: cloudAcc.name || name,
            salt: salt,
            hash: res.hash,
            iter: res.iter,
            alg: res.alg,
            createdAt: cloudAcc.createdAt || nowTs,
            cloudToken: cloudRes.token,
            cloudSyncedAt: cloudRes.updatedAt || nowTs,
            pendingCloud: false,
            sec: (existingLocal && existingLocal.sec) || { lock: false, bio: true, autoLock: 60, secureScreen: false }
          };
          freshReg.accounts.push(acc);
          freshReg.currentId = acc.id;
          if (!writeReg(freshReg)) throw new Error('Device storage is full or blocked.');
          if (initialState) writeLocalStateObj(acc.id, initialState, cloudRes.updatedAt || nowTs);
          return publicAcc(acc);
        });
      }, function (err) {
        if (!err || !err.isNetwork) throw err;
        if (existingLocal) return Promise.reject(new Error('That username is already on this device. Switch to Sign in.'));
        var salt = randHex(16);
        return hashSecret(password, salt).then(function (res) {
          var acc = {
            id: candidateId,
            username: username,
            displayUsername: rawUser.slice(0, 32),
            name: name,
            salt: salt,
            hash: res.hash,
            iter: res.iter,
            alg: res.alg,
            createdAt: nowTs,
            pendingCloud: true,
            sec: { lock: false, bio: true, autoLock: 60, secureScreen: false }
          };
          reg.accounts.push(acc);
          reg.currentId = acc.id;
          if (!writeReg(reg)) throw new Error('Device storage is full or blocked.');
          if (initialState) writeLocalStateObj(acc.id, initialState, nowTs);
          return publicAcc(acc);
        });
      });
    },
    signIn: function (username, password) {
      var u = normUser(username), rawDisp = String(username || '').trim(), p = String(password || '');
      if (!u || !p) return Promise.reject(new Error('Enter your username and password.'));
      var reg = readReg(), localAcc = findAcc(reg, u);
      function upsertSignedInAcc(cloudRes) {
        var cAcc = cloudRes.account || {};
        var targetId = cAcc.id || (localAcc ? localAcc.id : uid());
        var salt = randHex(16);
        return hashSecret(p, salt).then(function (res) {
          var freshReg = readReg();
          var prev = findAcc(freshReg, targetId) || findAcc(freshReg, u);
          var preservedSec = (prev && prev.sec) || { lock: false, bio: true, autoLock: 60, secureScreen: false };
          freshReg.accounts = freshReg.accounts.filter(function (a) { return a.id !== targetId && a.username !== u; });
          var merged = {
            id: targetId,
            username: u,
            displayUsername: cAcc.username || rawDisp.slice(0, 32) || u,
            name: cAcc.name || (prev && prev.name) || u,
            salt: salt,
            hash: res.hash,
            iter: res.iter,
            alg: res.alg,
            createdAt: cAcc.createdAt || (prev && prev.createdAt) || Date.now(),
            cloudToken: cloudRes.token,
            cloudSyncedAt: cloudRes.updatedAt || Date.now(),
            pendingCloud: false,
            sec: preservedSec
          };
          freshReg.accounts.push(merged);
          freshReg.currentId = merged.id;
          writeReg(freshReg);
          var localTs = readLocalTs(merged.id);
          var cloudTs = Number(cloudRes.updatedAt) || 0;
          var hasCloudData = cloudRes.state && typeof cloudRes.state === 'object' && Object.keys(cloudRes.state).length > 0;
          if (hasCloudData && (cloudTs >= localTs || localTs === 0)) {
            writeLocalStateObj(merged.id, cloudRes.state, cloudTs || Date.now());
          } else if (prev && prev.id !== merged.id) {
            var oldState = readLocalStateObj(prev.id);
            if (oldState) writeLocalStateObj(merged.id, oldState, readLocalTs(prev.id) || Date.now());
          }
          return publicAcc(merged);
        });
      }
      return cloudReq('POST', '/signin', { username: u, password: p }).then(upsertSignedInAcc, function (err) {
        if (err && err.status === 401) throw new Error('Wrong password.');
        if (err && err.status === 404 && localAcc) {
          return hashSecret(p, localAcc.salt, localAcc.iter, localAcc.alg).then(function (res) {
            if (res.hash !== localAcc.hash) throw new Error('Wrong password.');
            var localState = readLocalStateObj(localAcc.id) || {};
            var localTs = readLocalTs(localAcc.id) || localAcc.createdAt || Date.now();
            return cloudReq('POST', '/ensure', {
              username: localAcc.displayUsername || localAcc.username,
              name: localAcc.name || localAcc.username,
              password: p,
              clientAccountId: localAcc.id,
              initialState: localState,
              updatedAt: localTs
            }).then(upsertSignedInAcc, function () {
              reg.currentId = localAcc.id;
              writeReg(reg);
              return publicAcc(localAcc);
            });
          });
        }
        if (err && err.status === 404) {
          throw new Error('No account found with that username. Create an account or restore from backup.');
        }
        if (err && err.isNetwork) {
          if (!localAcc) {
            throw new Error('Offline and no cached account on this device. Connect to internet to sign in.');
          }
          return hashSecret(p, localAcc.salt, localAcc.iter, localAcc.alg).then(function (res) {
            if (res.hash !== localAcc.hash) throw new Error('Wrong password.');
            reg.currentId = localAcc.id;
            writeReg(reg);
            return publicAcc(localAcc);
          });
        }
        throw err;
      });
    },
    linkCloud: function (password) {
      var reg = readReg(), acc = reg.currentId ? findAcc(reg, reg.currentId) : null;
      if (!acc) return Promise.reject(new Error('Not signed in.'));
      var p = String(password || '');
      if (p.length < 4) return Promise.reject(new Error('Enter your account password (min 4 chars).'));
      return hashSecret(p, acc.salt, acc.iter, acc.alg).then(function (res) {
        if (res.hash !== acc.hash) throw new Error('Password does not match this account.');
        var localState = (WP.store && WP.store.get) ? WP.store.get() : (readLocalStateObj(acc.id) || {});
        var localTs = readLocalTs(acc.id) || Date.now();
        return cloudReq('POST', '/ensure', {
          username: acc.displayUsername || acc.username,
          name: acc.name || acc.username,
          password: p,
          clientAccountId: acc.id,
          initialState: localState,
          updatedAt: localTs
        }).then(function (cloudRes) {
          var freshReg = readReg(), cur = findAcc(freshReg, acc.id);
          if (!cur) throw new Error('Account missing.');
          var cAcc = cloudRes.account || {};
          var finalId = cAcc.id || cur.id;
          cur.cloudToken = cloudRes.token;
          cur.cloudSyncedAt = cloudRes.updatedAt || localTs;
          cur.pendingCloud = false;
          if (finalId !== cur.id) {
            var oldId = cur.id;
            cur.id = finalId;
            freshReg.currentId = finalId;
            writeLocalStateObj(finalId, localState, localTs);
          }
          writeReg(freshReg);
          if (cloudRes.updatedAt > localTs && cloudRes.state && WP.store && WP.store.applyCloudState) {
            WP.store.applyCloudState(cloudRes.state, cloudRes.updatedAt);
          }
          return publicAcc(cur);
        });
      });
    },
    verifyCurrentPassword: function (password) {
      var reg = readReg(), acc = reg.currentId ? findAcc(reg, reg.currentId) : null;
      if (!acc) return Promise.resolve(false);
      return hashSecret(String(password || ''), acc.salt, acc.iter, acc.alg).then(function (res) {
        return res.hash === acc.hash;
      });
    },
    signOut: function () {
      var reg = readReg(), acc = reg.currentId ? findAcc(reg, reg.currentId) : null;
      if (acc && acc.cloudToken) {
        cloudReq('POST', '/signout', {}, acc.cloudToken).catch(function () { });
      }
      reg.currentId = null;
      writeReg(reg);
    },
    syncName: function (name) {
      var reg = readReg(), acc = reg.currentId ? findAcc(reg, reg.currentId) : null;
      if (!acc) return;
      var clean = String(name || '').trim().slice(0, 60);
      if (clean && acc.name !== clean) { acc.name = clean; writeReg(reg); }
    },
    setPin: function (pin) {
      var clean = String(pin || '').replace(/\\D/g, '');
      if (clean.length < 4 || clean.length > 6) return Promise.reject(new Error('PIN must be 4 to 6 digits.'));
      var reg = readReg(), acc = reg.currentId ? findAcc(reg, reg.currentId) : null;
      if (!acc) return Promise.reject(new Error('Not signed in.'));
      var salt = randHex(16);
      return hashSecret('pin:' + clean, salt, 20000).then(function (res) {
        acc.sec = acc.sec || {};
        acc.sec.pinSalt = salt; acc.sec.pinHash = res.hash; acc.sec.pinIter = res.iter; acc.sec.pinAlg = res.alg;
        acc.sec.lock = true;
        if (typeof acc.sec.autoLock !== 'number') acc.sec.autoLock = 60;
        if (typeof acc.sec.bio !== 'boolean') acc.sec.bio = true;
        writeReg(reg);
        return publicAcc(acc);
      });
    },
    verifyPin: function (pin) {
      var clean = String(pin || '').replace(/\\D/g, '');
      var reg = readReg(), acc = reg.currentId ? findAcc(reg, reg.currentId) : null;
      if (!acc || !acc.sec || !acc.sec.pinHash) return Promise.resolve(false);
      return hashSecret('pin:' + clean, acc.sec.pinSalt, acc.sec.pinIter, acc.sec.pinAlg).then(function (res) {
        return res.hash === acc.sec.pinHash;
      });
    },
    updateSec: function (patch) {
      var reg = readReg(), acc = reg.currentId ? findAcc(reg, reg.currentId) : null;
      if (!acc) return null;
      acc.sec = acc.sec || {};
      if ('lock' in patch) acc.sec.lock = !!patch.lock && !!acc.sec.pinHash;
      if ('bio' in patch) acc.sec.bio = !!patch.bio;
      if ('autoLock' in patch) acc.sec.autoLock = patch.autoLock;
      if ('secureScreen' in patch) acc.sec.secureScreen = !!patch.secureScreen;
      writeReg(reg);
      return publicAcc(acc);
    },
    changePassword: function (oldPass, newPass) {
      var reg = readReg(), acc = reg.currentId ? findAcc(reg, reg.currentId) : null;
      if (!acc) return Promise.reject(new Error('Not signed in.'));
      if (String(newPass || '').length < 4) return Promise.reject(new Error('New password must be at least 4 characters.'));
      return hashSecret(String(oldPass || ''), acc.salt, acc.iter, acc.alg).then(function (res) {
        if (res.hash !== acc.hash) throw new Error('Current password is incorrect.');
        var remoteStep = acc.cloudToken
          ? cloudReq('POST', '/change-password', { oldPassword: String(oldPass || ''), newPassword: String(newPass || '') }, acc.cloudToken)
          : Promise.resolve(true);
        return remoteStep.then(function () {
          var salt = randHex(16);
          return hashSecret(String(newPass || ''), salt).then(function (next) {
            var fresh = readReg(), target = findAcc(fresh, acc.id);
            if (!target) throw new Error('Account missing.');
            target.salt = salt; target.hash = next.hash; target.iter = next.iter; target.alg = next.alg;
            writeReg(fresh);
            return true;
          });
        });
      });
    },
    deleteCurrent: function () {
      var reg = readReg(), id = reg.currentId;
      if (!id) return;
      var acc = findAcc(reg, id);
      if (acc && acc.cloudToken) {
        cloudReq('DELETE', '/account', undefined, acc.cloudToken).catch(function () { });
      }
      reg.accounts = reg.accounts.filter(function (a) { return a.id !== id; });
      reg.currentId = null;
      writeReg(reg);
      ['', '.rev', '.ts', '.damaged', '.reminded'].forEach(function (sfx) {
        var uk = 'ambitiousPlanner.v2.u.' + id + sfx;
        try { localStorage.removeItem(uk); } catch (e) { }
        kvRemove(uk);
      });
      try { sessionStorage.removeItem('ambitiousPlanner.v2.u.' + id + '.typing'); } catch (e) { }
    },
    encryptBackup: encryptTextWithPass,
    decryptBackup: decryptTextWithPass
  };
})();

/* Everything the planner remembers lives here, cached encrypted per signed-in account and synced with Neon cloud. */
(function () {
  'use strict';
  var WP = window.WP = window.WP || {};
  var D = WP.dates;
  var VERSION = 1;
  var accountId = null, KEY = '', REV = '', TS = '', BAD = '';
  var state = null, rev = 0, listeners = [];
  var status = { saving: true, problem: null, recovered: false };
  function setKeys(id) {
    accountId = id || null;
    if (accountId) {
      KEY = 'ambitiousPlanner.v2.u.' + accountId;
      REV = KEY + '.rev';
      TS = KEY + '.ts';
      BAD = KEY + '.damaged';
    } else {
      KEY = ''; REV = ''; TS = ''; BAD = '';
    }
  }
  setKeys(WP.auth && WP.auth.current() && WP.auth.current().id);`;

html = replaceExact(html, OLD_STORE, NEW_AUTH_AND_STORE, 'WP.auth + security + WP.store header');

// 4. Default units to Liters ('l'), Kilograms ('kg'), Kilometers ('km'), and include focusNotify
const OLD_DEFAULTS = `  function localDefaults() {
    var o = { unit: 'ml', weekStart: 1, clock: 24 };
    try {
      var lang = navigator.language || 'en-US';
      if (/-(US|LR|MM)$/i.test(lang)) o.unit = 'oz';
      o.clock = new Intl.DateTimeFormat(lang, { hour: 'numeric' }).resolvedOptions().hour12 === false ? 24 : 12;
      var loc = new Intl.Locale(lang), info = loc.getWeekInfo ? loc.getWeekInfo() : loc.weekInfo;
      if (info && info.firstDay) o.weekStart = info.firstDay === 7 ? 0 : info.firstDay === 6 ? 6 : 1;
      else if (/-(US|CA|MX|JP|BR|AU|PH|IL|IN|ZA|KR|TW|HK|CO|PE|VE|SA)$/i.test(lang)) o.weekStart = 0;
    } catch (e) { }
    return o;
  }
  function blank() {
    var d = localDefaults();
    return {
      v: VERSION,
      profile: { name: '', setup: false, unit: d.unit, target: d.unit === 'oz' ? 64 * WP.parse.OZ : 2000, weekStart: d.weekStart, clock: d.clock, reminders: false, sound: false, glass: { oz: 8, ml: 250 }, sizes: { oz: [4, 16, 24], ml: [125, 500, 750] }, lengths: [25, 50, 90], weekView: 'week', weight: d.unit === 'oz' ? 'lb' : 'kg', dist: d.unit === 'oz' ? 'mi' : 'km' },
      items: [], water: {}, habits: [], goals: [], focus: { sessions: [], active: null }, journal: {}, workout: WP.train.blank()
    };
  }`;

const NEW_DEFAULTS = `  function localDefaults() {
    var o = { unit: 'l', weekStart: 1, clock: 12 };
    try {
      var lang = navigator.language || 'en-US';
      o.clock = new Intl.DateTimeFormat(lang, { hour: 'numeric' }).resolvedOptions().hour12 === false ? 24 : 12;
      var loc = new Intl.Locale(lang), info = loc.getWeekInfo ? loc.getWeekInfo() : loc.weekInfo;
      if (info && info.firstDay) o.weekStart = info.firstDay === 7 ? 0 : info.firstDay === 6 ? 6 : 1;
      else if (/-(US|CA|MX|JP|BR|AU|PH|IL|IN|ZA|KR|TW|HK|CO|PE|VE|SA)$/i.test(lang)) o.weekStart = 0;
    } catch (e) { }
    return o;
  }
  function blank() {
    var d = localDefaults();
    return {
      v: VERSION,
      profile: { name: '', setup: false, unit: 'l', target: 2000, weekStart: d.weekStart, clock: d.clock, reminders: false, focusNotify: true, sound: false, glass: { oz: 8, ml: 250, l: 0.25 }, sizes: { oz: [4, 16, 24], ml: [125, 500, 750], l: [0.25, 0.5, 1] }, lengths: [25, 50, 90], weekView: 'week', weight: 'kg', dist: 'km' },
      items: [], water: {}, habits: [], goals: [], focus: { sessions: [], active: null }, journal: {}, workout: WP.train.blank()
    };
  }`;

html = replaceExact(html, OLD_DEFAULTS, NEW_DEFAULTS, 'Liters/kg/km defaults');

// 5. Update normalize() for 'l' unit, glass.l, sizes.l, and focusNotify
const OLD_NORMALIZE_PROFILE = `    if (p.unit === 'ml' || p.unit === 'oz') b.profile.unit = p.unit;
    b.profile.target = p.target >= 100 && p.target <= 20000 ? +p.target : (b.profile.unit === 'oz' ? 64 * WP.parse.OZ : 2000);
    if (p.weekStart === 0 || p.weekStart === 1 || p.weekStart === 6) b.profile.weekStart = p.weekStart;
    if (p.clock === 12 || p.clock === 24) b.profile.clock = p.clock;
    b.profile.glass = { oz: numbers([obj(p.glass).oz], [8], 500)[0], ml: numbers([obj(p.glass).ml], [250], 10000)[0] };
    b.profile.sizes = { oz: numbers(obj(p.sizes).oz, [4, 16, 24], 500), ml: numbers(obj(p.sizes).ml, [125, 500, 750], 10000) };
    b.profile.lengths = numbers(p.lengths, [25, 50, 90], 600).map(Math.round);
    if (['week', 'hours', 'month'].indexOf(p.weekView) >= 0) b.profile.weekView = p.weekView;
    if (p.weight === 'lb' || p.weight === 'kg') b.profile.weight = p.weight;
    if (p.dist === 'mi' || p.dist === 'km') b.profile.dist = p.dist;
    b.profile.reminders = !!p.reminders; b.profile.sound = !!p.sound;`;

const NEW_NORMALIZE_PROFILE = `    if (p.unit === 'l' || p.unit === 'ml' || p.unit === 'oz') b.profile.unit = p.unit;
    b.profile.target = p.target >= 100 && p.target <= 20000 ? +p.target : (b.profile.unit === 'oz' ? 64 * WP.parse.OZ : 2000);
    if (p.weekStart === 0 || p.weekStart === 1 || p.weekStart === 6) b.profile.weekStart = p.weekStart;
    if (p.clock === 12 || p.clock === 24) b.profile.clock = p.clock;
    b.profile.glass = { oz: numbers([obj(p.glass).oz], [8], 500)[0], ml: numbers([obj(p.glass).ml], [250], 10000)[0], l: numbers([obj(p.glass).l], [0.25], 10)[0] };
    b.profile.sizes = { oz: numbers(obj(p.sizes).oz, [4, 16, 24], 500), ml: numbers(obj(p.sizes).ml, [125, 500, 750], 10000), l: numbers(obj(p.sizes).l, [0.25, 0.5, 1], 10) };
    b.profile.lengths = numbers(p.lengths, [25, 50, 90], 600).map(Math.round);
    if (['week', 'hours', 'month'].indexOf(p.weekView) >= 0) b.profile.weekView = p.weekView;
    if (p.weight === 'lb' || p.weight === 'kg') b.profile.weight = p.weight;
    if (p.dist === 'mi' || p.dist === 'km') b.profile.dist = p.dist;
    b.profile.reminders = !!p.reminders; b.profile.focusNotify = p.focusNotify !== false; b.profile.sound = !!p.sound;`;

html = replaceExact(html, OLD_NORMALIZE_PROFILE, NEW_NORMALIZE_PROFILE, 'normalize profile');

// 6. Update WP.store IO with hardware AndroidKeyStore encryption + isolated accounts
const OLD_STORE_IO = `  function readStored() {
    var raw = localStorage.getItem(KEY);
    if (raw == null) return blank();
    try { return normalize(JSON.parse(raw)); }
    catch (e) {
      try { localStorage.setItem(BAD, raw); } catch (e2) { }
      status.recovered = true;
      return blank();
    }
  }
  function load() {
    try {
      localStorage.setItem(KEY + '.test', '1'); localStorage.removeItem(KEY + '.test');
      state = readStored();
      rev = +localStorage.getItem(REV) || 0;
    } catch (e) {
      status.saving = false; status.problem = 'blocked';
      state = state || blank();
    }
  }
  function write() {
    if (!status.saving) return false;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      rev = (+localStorage.getItem(REV) || 0) + 1;
      localStorage.setItem(REV, String(rev));
      if (status.problem) { status.problem = null; emit('status'); }
      return true;
    } catch (e) {
      status.problem = 'full';
      emit('status');
      return false;
    }
  }
  /* Pick up what another tab saved before changing anything here. */
  function sync() {
    if (!status.saving) return false;
    try {
      var r = +localStorage.getItem(REV) || 0;
      if (r === rev) return false;
      state = readStored(); rev = r;
      return true;
    } catch (e) { return false; }
  }
  function change(fn, opts) {
    sync();
    var out = fn(state);
    write();
    if (!opts || !opts.silent) emit('change');
    return out;
  }
  window.addEventListener('storage', function (e) {
    if (e.key === KEY || e.key === REV || e.key === null) { if (e.key === null) { state = blank(); rev = 0; emit('remote'); } else if (sync()) emit('remote'); }
  });

  load();
  WP.store = {
    get: function () { return state; },
    change: change,
    on: function (fn) { listeners.push(fn); },
    status: status,
    uid: uid,
    exportText: function () { return JSON.stringify({ app: 'ambitious-planner', v: VERSION, saved: new Date().toISOString(), data: state }, null, 1); },
    importText: function (text) {
      var d;
      try { d = JSON.parse(text); } catch (e) { throw new Error('That file could not be read as a planner backup.'); }
      if (!d || typeof d !== 'object' || !(d.app === 'ambitious-planner' && d.data) && !(d.profile && d.items)) throw new Error('That file is not a planner backup.');
      state = normalize(d.data || d); state.profile.setup = true;
      write(); emit('change');
    },
    erase: function () { state = blank(); try { localStorage.removeItem(BAD); } catch (e) { } write(); emit('change'); },
    normalize: normalize
  };`;

const NEW_STORE_IO = `  function encodeForStorage(obj) {
    var raw = JSON.stringify(obj);
    if (window.AndroidBridge && window.AndroidBridge.encryptData) {
      try {
        var enc = window.AndroidBridge.encryptData(raw);
        if (enc) return enc;
      } catch (e) { }
    }
    return raw;
  }
  function decodeFromStorage(raw) {
    if (typeof raw === 'string' && raw.indexOf('ENC1:') === 0 && window.AndroidBridge && window.AndroidBridge.decryptData) {
      try { return window.AndroidBridge.decryptData(raw); } catch (e) { return ''; }
    }
    return raw;
  }
  function readStored() {
    if (!KEY) return blank();
    var raw = localStorage.getItem(KEY);
    if (raw == null) return blank();
    try {
      var plain = decodeFromStorage(raw);
      return normalize(JSON.parse(plain));
    } catch (e) {
      try { localStorage.setItem(BAD, raw); } catch (e2) { }
      status.recovered = true;
      return blank();
    }
  }
  function load() {
    status.recovered = false;
    try {
      localStorage.setItem('ambitiousPlanner.v2.test', '1'); localStorage.removeItem('ambitiousPlanner.v2.test');
      status.saving = true;
      if (status.problem === 'blocked') status.problem = null;
      state = KEY ? readStored() : blank();
      rev = REV ? (+localStorage.getItem(REV) || 0) : 0;
    } catch (e) {
      status.saving = false; status.problem = 'blocked';
      state = state || blank();
    }
  }
  function readTs() {
    if (!TS) return 0;
    try { return +localStorage.getItem(TS) || 0; } catch (e) { return 0; }
  }
  function write(writeOpts) {
    if (!status.saving || !KEY) return false;
    try {
      var enc = encodeForStorage(state);
      var stamp = String((writeOpts && writeOpts.ts) || Date.now());
      localStorage.setItem(KEY, enc);
      rev = (+localStorage.getItem(REV) || 0) + 1;
      localStorage.setItem(REV, String(rev));
      localStorage.setItem(TS, stamp);
      if (window.AndroidBridge && window.AndroidBridge.kvSet) {
        try {
          window.AndroidBridge.kvSet(KEY, enc);
          window.AndroidBridge.kvSet(REV, String(rev));
          window.AndroidBridge.kvSet(TS, stamp);
        } catch (e) { }
      }
      if (status.problem) { status.problem = null; emit('status'); }
      if ((!writeOpts || !writeOpts.fromCloud) && WP.cloud && WP.cloud.pushSoon) {
        WP.cloud.pushSoon(!!(writeOpts && writeOpts.force));
      }
      return true;
    } catch (e) {
      status.problem = 'full';
      emit('status');
      return false;
    }
  }
  /* Pick up what another tab saved before changing anything here. */
  function sync() {
    if (!status.saving || !REV) return false;
    try {
      var r = +localStorage.getItem(REV) || 0;
      if (r === rev) return false;
      state = readStored(); rev = r;
      return true;
    } catch (e) { return false; }
  }
  function change(fn, opts) {
    sync();
    var out = fn(state);
    write();
    if (WP.auth && state && state.profile && state.profile.name) WP.auth.syncName(state.profile.name);
    if (!opts || !opts.silent) emit('change');
    return out;
  }
  window.addEventListener('storage', function (e) {
    if (e.key === 'ambitiousPlanner.v2.accounts') {
      var cur = WP.auth && WP.auth.current();
      if ((cur && cur.id) !== accountId) { location.reload(); return; }
    }
    if (KEY && (e.key === KEY || e.key === REV || e.key === null)) {
      if (e.key === null) { state = blank(); rev = 0; emit('remote'); }
      else if (sync()) emit('remote');
    }
  });

  load();
  WP.store = {
    get: function () { return state; },
    getTs: readTs,
    change: change,
    on: function (fn) { listeners.push(fn); },
    status: status,
    uid: uid,
    accountId: function () { return accountId; },
    switchAccount: function (id) {
      setKeys(id);
      state = null;
      load();
      emit('status');
    },
    applyCloudState: function (remoteState, remoteTs, expectedId) {
      if (!KEY || (expectedId && expectedId !== accountId)) return false;
      var curTs = readTs();
      if (remoteTs && curTs > remoteTs) return false;
      state = normalize(remoteState || {});
      state.profile.setup = true;
      write({ fromCloud: true, ts: remoteTs || Date.now() });
      if (WP.auth && state.profile.name) WP.auth.syncName(state.profile.name);
      emit('remote');
      return true;
    },
    remindedKey: function () { return KEY ? KEY + '.reminded' : 'ambitiousPlanner.v2.reminded'; },
    exportText: function () { return JSON.stringify({ app: 'ambitious-planner', v: VERSION, saved: new Date().toISOString(), data: state }, null, 1); },
    importText: function (text) {
      var d;
      try { d = JSON.parse(text); } catch (e) { throw new Error('That file could not be read as a planner backup.'); }
      if (!d || typeof d !== 'object' || !(d.app === 'ambitious-planner' && d.data) && !(d.profile && d.items)) throw new Error('That file is not a planner backup.');
      state = normalize(d.data || d); state.profile.setup = true;
      write({ force: true }); emit('change');
    },
    erase: function (keepProfile) {
      var curName = state && state.profile ? state.profile.name : '';
      var curReminders = state && state.profile ? !!state.profile.reminders : false;
      var curFocusNotify = state && state.profile ? state.profile.focusNotify !== false : true;
      state = blank();
      if (keepProfile) {
        state.profile.setup = true;
        if (curName) state.profile.name = curName;
        state.profile.reminders = curReminders;
        state.profile.focusNotify = curFocusNotify;
      }
      try { if (BAD) localStorage.removeItem(BAD); } catch (e) { }
      write({ force: true }); emit('change');
    },
    normalize: normalize
  };

  /* Cloud bidirectional sync worker (Android APK <-> Web). */
  var cloudSt = { busy: false, lastAt: 0, lastPullAt: 0, err: '', timer: null, forcePending: false };
  function runCloudPush(forceFlag) {
    var tok = WP.auth && WP.auth.getCloudToken ? WP.auth.getCloudToken() : '';
    var id = accountId;
    if (!tok || !id) return Promise.resolve(false);
    var ts = readTs() || Date.now();
    cloudSt.busy = true; cloudSt.err = '';
    return WP.auth.cloudReq('PUT', '/sync', {
      state: state,
      updatedAt: ts,
      name: (state && state.profile && state.profile.name) || undefined,
      force: !!forceFlag
    }, tok).then(function (res) {
      cloudSt.busy = false;
      if (id !== accountId) return false;
      if (res && res.conflict && res.state && res.updatedAt) {
        WP.store.applyCloudState(res.state, res.updatedAt, id);
        cloudSt.lastAt = Date.now();
        WP.auth.setCloudSynced(res.updatedAt);
      } else {
        cloudSt.lastAt = Date.now();
        WP.auth.setCloudSynced(res && res.updatedAt ? res.updatedAt : ts);
      }
      emit('status');
      return true;
    }, function (err) {
      cloudSt.busy = false;
      if (err && err.status === 401 && WP.auth && WP.auth.clearCloudToken) WP.auth.clearCloudToken();
      cloudSt.err = (err && err.message) || 'Cloud sync paused.';
      emit('status');
      return false;
    });
  }
  function runCloudPull(manual) {
    var tok = WP.auth && WP.auth.getCloudToken ? WP.auth.getCloudToken() : '';
    var id = accountId;
    if (!tok || !id || cloudSt.busy) return Promise.resolve(false);
    if (!manual && Date.now() - cloudSt.lastPullAt < 8000) return Promise.resolve(false);
    cloudSt.lastPullAt = Date.now();
    cloudSt.busy = true; cloudSt.err = '';
    return WP.auth.cloudReq('GET', '/sync', undefined, tok).then(function (res) {
      cloudSt.busy = false;
      if (id !== accountId) return false;
      var localTs = readTs();
      var remoteTs = Number(res && res.updatedAt) || 0;
      var hasRemote = res && res.state && typeof res.state === 'object' && Object.keys(res.state).length > 0;
      if (hasRemote && remoteTs > localTs) {
        WP.store.applyCloudState(res.state, remoteTs, id);
        cloudSt.lastAt = Date.now();
        WP.auth.setCloudSynced(remoteTs);
        emit('status');
        return true;
      }
      if (localTs > remoteTs) {
        return runCloudPush(false);
      }
      cloudSt.lastAt = Date.now();
      WP.auth.setCloudSynced(remoteTs || localTs);
      emit('status');
      return true;
    }, function (err) {
      cloudSt.busy = false;
      if (err && err.status === 401 && WP.auth && WP.auth.clearCloudToken) WP.auth.clearCloudToken();
      if (manual) cloudSt.err = (err && err.message) || 'Cloud sync paused.';
      emit('status');
      return false;
    });
  }
  WP.cloud = {
    state: function () { return cloudSt; },
    pushSoon: function (force) {
      if (force) cloudSt.forcePending = true;
      if (!WP.auth || !WP.auth.getCloudToken || !WP.auth.getCloudToken()) return;
      clearTimeout(cloudSt.timer);
      cloudSt.timer = setTimeout(function () {
        var f = cloudSt.forcePending;
        cloudSt.forcePending = false;
        runCloudPush(f);
      }, 900);
    },
    pull: runCloudPull,
    syncNow: function (manual) {
      clearTimeout(cloudSt.timer);
      return runCloudPull(!!manual);
    }
  };`;

html = replaceExact(html, OLD_STORE_IO, NEW_STORE_IO, 'WP.store IO');

// 7. Smooth performance: disable SVG displacement backdrop-filter on mobile/Android & make sky static on mobile
html = replaceExact(
  html,
  "  var canBend = !!(window.CSS && CSS.supports && CSS.supports('backdrop-filter', 'url(#a)')) && /Chrome\\//.test(navigator.userAgent);",
  "  var isMobilePerf = !!(window.AndroidBridge || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches));\n  var canBend = !isMobilePerf && !!(window.CSS && CSS.supports && CSS.supports('backdrop-filter', 'url(#a)')) && /Chrome\\//.test(navigator.userAgent);",
  'disable SVG displacement filter on mobile'
);

html = replaceExact(
  html,
  `  function run() {
    var on = !document.hidden && !calm.matches && (tier !== STILL || stars.some(function (s) { return !s.rest; }));
    if (on && !raf) { last = performance.now(); fresh(last + 1500); raf = requestAnimationFrame(step); } else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
  }
  function begin() { if (tier !== STILL) tier = small.matches ? LITE : FULL; cv.style.opacity = ''; hang(); load(); run(); }`,
  `  var staticMobile = !!(window.AndroidBridge || small.matches);
  function run() {
    if (staticMobile) { if (raf) { cancelAnimationFrame(raf); raf = 0; } return; }
    var on = !document.hidden && !calm.matches && (tier !== STILL || stars.some(function (s) { return !s.rest; }));
    if (on && !raf) { last = performance.now(); fresh(last + 1500); raf = requestAnimationFrame(step); } else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
  }
  function begin() {
    staticMobile = !!(window.AndroidBridge || small.matches);
    if (staticMobile) { tier = STILL; cv.style.opacity = '0.72'; hang(); load(); stars.forEach(function (s) { s.v = 0.65; s.el.style.opacity = '0.65'; s.rest = true; }); return; }
    if (tier !== STILL) tier = small.matches ? LITE : FULL; cv.style.opacity = ''; hang(); load(); run();
  }`,
  'static sky on mobile for zero re-blur lag'
);

html = replaceExact(
  html,
  `    if (small.matches) { if (tier === STILL) return; if (!painted) { drawLight(t); painted = true; } cv.style.opacity = (.7 * breathe(t)).toFixed(3); }`,
  `    if (small.matches || staticMobile) { if (!painted) { drawLight(t); painted = true; } if (tier === STILL) return; cv.style.opacity = (.7 * breathe(t)).toFixed(3); }`,
  'draw static aurora on mobile'
);

// 8. Add lock icon & shield icon to ICONS
html = replaceExact(
  html,
  "    drop: 'M12 4c3 4 5.5 6.6 5.5 10a5.5 5.5 0 0 1-11 0C6.5 10.6 9 8 12 4z', arrow: 'M5 12h13 M13.5 7.5L18 12l-4.5 4.5'",
  "    drop: 'M12 4c3 4 5.5 6.6 5.5 10a5.5 5.5 0 0 1-11 0C6.5 10.6 9 8 12 4z', arrow: 'M5 12h13 M13.5 7.5L18 12l-4.5 4.5',\n    lock: 'M7 11V7a5 5 0 0 1 10 0v4 M5 11h14v9H5z', shield: 'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z'",
  'lock & shield icons'
);

// 9. Update water unit helpers (Liters 'l' + unitName)
const OLD_WATER_HELPERS = `  /* water. Saved in ml, shown in the person's unit. Each glass is read in that unit before adding up, so four 8 oz glasses are 32. */
  function waterOn(date) { return (S.get().water[date] || []).reduce(function (n, e) { return n + e.ml; }, 0); }
  function glassMl() { var p = profile(); return p.unit === 'oz' ? p.glass.oz * P.OZ : p.glass.ml; }
  function waterSizes() { var p = profile(); return p.sizes[p.unit].map(function (n) { return p.unit === 'oz' ? n * P.OZ : n; }); }
  function inUnit(ml) {
    if (profile().unit !== 'oz') return Math.round(ml);
    var v = ml / P.OZ, r = Math.round(v);
    return Math.abs(v - r) < 0.1 ? r : Math.round(v * 10) / 10;
  }
  function waterShown(date) {
    if (profile().unit !== 'oz') return Math.round(waterOn(date));
    return Math.round((S.get().water[date] || []).reduce(function (n, e) { return n + inUnit(e.ml); }, 0) * 10) / 10;
  }
  function num(n) { return n.toLocaleString('en-US', { maximumFractionDigits: 1 }); }
  function fmtWater(ml, unit) { return num(inUnit(ml)) + (unit ? ' ' + profile().unit : ''); }`;

const NEW_WATER_HELPERS = `  /* water. Saved in ml, shown in Liters (L), ml, or oz. */
  function unitName(u) { return u === 'l' ? 'L' : u; }
  function waterOn(date) { return (S.get().water[date] || []).reduce(function (n, e) { return n + e.ml; }, 0); }
  function glassMl() { var p = profile(); return p.unit === 'oz' ? p.glass.oz * P.OZ : p.unit === 'l' ? ((p.glass.l || 0.25) * 1000) : p.glass.ml; }
  function waterSizes() { var p = profile(), list = p.sizes[p.unit] || (p.unit === 'l' ? [0.25, 0.5, 1] : [125, 500, 750]); return list.map(function (n) { return p.unit === 'oz' ? n * P.OZ : p.unit === 'l' ? n * 1000 : n; }); }
  function inUnit(ml) {
    var u = profile().unit;
    if (u === 'l') return Math.round((ml / 1000) * 100) / 100;
    if (u !== 'oz') return Math.round(ml);
    var v = ml / P.OZ, r = Math.round(v);
    return Math.abs(v - r) < 0.1 ? r : Math.round(v * 10) / 10;
  }
  function waterShown(date) {
    var u = profile().unit;
    if (u === 'l') return Math.round((waterOn(date) / 1000) * 100) / 100;
    if (u !== 'oz') return Math.round(waterOn(date));
    return Math.round((S.get().water[date] || []).reduce(function (n, e) { return n + inUnit(e.ml); }, 0) * 10) / 10;
  }
  function num(n) { return n.toLocaleString('en-US', { maximumFractionDigits: 2 }); }
  function fmtWater(ml, unit) { return num(inUnit(ml)) + (unit ? ' ' + unitName(profile().unit) : ''); }`;

html = replaceExact(html, OLD_WATER_HELPERS, NEW_WATER_HELPERS, 'Liters water helpers');

// 10. Isolate sessionStorage TYPING drafts per account
const OLD_TYPING = `  /* ---- words that are typed but not added or saved yet. They are kept for this tab, so a reload does not lose them. ---- */
  var TYPING = 'ambitiousPlanner.v2.typing', words = {};
  try { words = JSON.parse(sessionStorage.getItem(TYPING) || '{}') || {}; } catch (e) { words = {}; }
  function kept(key) { return words[key]; }
  function keep(key, value) {
    if (value == null || value === '') { if (!(key in words)) return; delete words[key]; } else words[key] = value;
    try { sessionStorage.setItem(TYPING, JSON.stringify(words)); } catch (e) { }
  }
  function forget() { words = {}; try { sessionStorage.removeItem(TYPING); } catch (e) { } }`;

const NEW_TYPING = `  /* ---- words that are typed but not added or saved yet. Isolated per account in this tab. ---- */
  var words = {};
  function typingKey() {
    var id = S.accountId && S.accountId();
    return id ? 'ambitiousPlanner.v2.u.' + id + '.typing' : 'ambitiousPlanner.v2.typing.guest';
  }
  function reloadDrafts() {
    try { words = JSON.parse(sessionStorage.getItem(typingKey()) || '{}') || {}; } catch (e) { words = {}; }
  }
  reloadDrafts();
  function kept(key) { return words[key]; }
  function keep(key, value) {
    if (value == null || value === '') { if (!(key in words)) return; delete words[key]; } else words[key] = value;
    try { sessionStorage.setItem(typingKey(), JSON.stringify(words)); } catch (e) { }
  }
  function forget() { words = {}; try { sessionStorage.removeItem(typingKey()); } catch (e) { } }`;

html = replaceExact(html, OLD_TYPING, NEW_TYPING, 'sessionStorage drafts');

// 11. Upgrade focus.check() so Android notifies cleanly without double-alerting
const OLD_FOCUS_CHECK = `    check: function () {
      var st = focus.state();
      if (!st || st.paused || st.left > 0) return;
      var got = focus.save(st.a.length, st.a.start + st.a.paused + st.a.length);
      if (!got) return;
      toast('Focus time is up. ' + got.mins + ' minutes saved');
      chime(); notify('Focus time is up', got.mins + ' minutes saved');
    },`;

const NEW_FOCUS_CHECK = `    check: function () {
      var st = focus.state();
      if (!st || st.paused || st.left > 0) return;
      var label = st.a.label || '';
      var got = focus.save(st.a.length, st.a.start + st.a.paused + st.a.length);
      if (!got) return;
      toast('Focus time is up. ' + got.mins + ' minutes saved');
      chime();
      if (profile().focusNotify !== false) {
        if (window.AndroidBridge && window.AndroidBridge.showNow) {
          try { window.AndroidBridge.showNow('Focus time is up', (label ? label + ' \\u00b7 ' : '') + got.mins + (got.mins === 1 ? ' minute saved' : ' minutes saved'), 'focus-done', 'focus'); } catch (e) { }
        } else {
          notify('Focus time is up', got.mins + ' minutes saved', 'focus-done');
        }
      }
    },`;

html = replaceExact(html, OLD_FOCUS_CHECK, NEW_FOCUS_CHECK, 'focus check notification');

// 12. Replace notify(), checkReminders(), download(), enter(), and buildRail() (with 5-tab mobile bar + More sheet + smooth transitions)
const OLD_NOTIFY_AND_RAIL = `  /* ---- reminders: only while the planner is open ---- */
  function notify(title, body, tag) {
    if (!profile().reminders || !('Notification' in window) || Notification.permission !== 'granted') return;
    try { new Notification(title, { body: body || '', tag: tag || undefined }); } catch (e) { }
  }
  function checkReminders() {
    if (!profile().reminders || !('Notification' in window) || Notification.permission !== 'granted') return;
    var t = today(), nm = nowMin(), seen = { date: t, keys: [] }, changed = false;
    try { var raw = JSON.parse(localStorage.getItem('ambitiousPlanner.v2.reminded') || 'null'); if (raw && raw.date === t && Array.isArray(raw.keys)) seen = raw; } catch (e) { }
    occurrences(t).forEach(function (o) {
      var it = o.item, key = it.id + '@' + it.time;
      if (o.done || timeOn(it, t) == null || nm < it.time || nm - it.time > 5 || seen.keys.indexOf(key) >= 0) return;
      seen.keys.push(key); changed = true;
      notify(it.title, D.fmtTime(it.time, profile().clock), key);
    });
    if (changed) try { localStorage.setItem('ambitiousPlanner.v2.reminded', JSON.stringify(seen)); } catch (e) { }
  }

  /* ---- files ---- */
  function download(name, text, type) {
    var url = URL.createObjectURL(new Blob([text], { type: type })), a = h('a', { href: url, download: name });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }
  function pickFile(accept, then) {
    var input = h('input', { type: 'file', accept: accept, hidden: true, onchange: function () {
      var f = input.files && input.files[0]; input.remove(); if (!f) return;
      if (f.size > 20e6) { toast('That file is too big to read.'); return; }
      var r = new FileReader(); r.onload = function () { then(String(r.result || ''), f.name); }; r.onerror = function () { toast('That file could not be read.'); }; r.readAsText(f);
    } });
    document.body.appendChild(input); input.click();
  }

  /* ---- drawing the current screen. Screens redraw in place (see patch), so this only has to put the
     cursor back in the rare case where the box itself had to go. ---- */
  function render() {
    var v = views[ui.view]; if (!v || !viewEl) return;
    var a = document.activeElement, fk = a && viewEl.contains(a) ? a.getAttribute('data-fk') : null;
    var sel = fk && typeof a.selectionStart === 'number' ? [a.selectionStart, a.selectionEnd] : null, mainTop = $('main').scrollTop;
    v.render(viewEl);
    $('main').scrollTop = mainTop;
    if (fk && document.activeElement !== a) {
      var el = viewEl.querySelector('[data-fk="' + fk.replace(/["\\\\]/g, '\\\\$&') + '"]');
      if (el) {
        el.focus({ preventScroll: true });
        if (sel && el.setSelectionRange) try { el.setSelectionRange(sel[0], sel[1]); } catch (e) { }
      }
    }
    WP.glass.refresh();
  }
  function redraw() { render(); if (sheetRefresh && $('sheet').open) sheetRefresh(); WP.app.popRedraw(); }
  function enter() {
    if (WP.glass.calm.matches) return;
    var els = viewEl.querySelectorAll('.glass, .fadein'), i;
    for (i = 0; i < els.length && i < 14; i++) els[i].animate([{ opacity: 0, transform: 'translateY(7px)' }, { opacity: 1, transform: 'none' }], { duration: 220, delay: Math.min(i, 5) * 22, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' });
  }
  function go(view, opts) {
    if (!views[view]) return;
    var same = ui.view === view;
    WP.app.commitEdit(); WP.app.closePop();
    ui.view = view;
    document.body.setAttribute('data-view', view);
    Array.prototype.forEach.call($('rail').querySelectorAll('button[data-view]'), function (b) { if (b.getAttribute('data-view') === view) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    if (!same) { viewEl.replaceChildren(); viewEl.className = 'view view-' + view; $('main').scrollTop = 0; }
    render();
    if (!same && !(opts && opts.quiet)) enter();
    focus.beat();
  }
  function jumpToAsk() {
    if ($('sheet').open && !leaveSheet()) return;
    if (ui.view !== 'today') go('today', { quiet: true });
    var say = $('say'); if (say) { say.focus(); say.select(); }
  }
  function buildRail() {
    var rail = $('rail');
    rail.replaceChildren(
      h('div.rail-main', null, MENUS.map(function (m, i) {
        return h('button', { type: 'button', 'data-view': m[0], title: m[1] + ' (' + (i + 1) + ')', onclick: function () { go(m[0]); } }, icon(m[0]), h('span', { text: m[1] }));
      })),
      h('button.rail-settings', { type: 'button', 'data-view': 'settings', title: 'Settings', onclick: function () { go('settings'); } }, icon('settings'), h('span', { text: 'Settings' })));
  }`;

const NEW_NOTIFY_AND_RAIL = `  /* ---- reminders: native Android background alarms + browser fallback ---- */
  var permCallbacks = [], bioCallbacks = [];
  window.__onNotifPerm = function (granted) {
    var list = permCallbacks.splice(0, permCallbacks.length);
    list.forEach(function (cb) { try { cb(!!granted); } catch (e) { } });
    if (WP.notifyBridge && WP.notifyBridge.sync) WP.notifyBridge.sync();
  };
  window.__onBiometricResult = function (ok) {
    var list = bioCallbacks.splice(0, bioCallbacks.length);
    list.forEach(function (cb) { try { cb(!!ok); } catch (e) { } });
  };
  var updCheckManual = false;
  var updState = { info: null, busy: false, step: 'idle', progress: 0, msg: '', err: '', modalEl: null };
  function parseJsonSafe(raw) {
    if (typeof raw !== 'string') return raw;
    try { return JSON.parse(raw); } catch (e) { return null; }
  }
  function fmtBytes(n) {
    if (!n || n <= 0) return '';
    return (n / (1024 * 1024)).toFixed(2) + ' MB';
  }
  function renderUpdateModal() {
    var el = updState.modalEl, d = updState.info;
    if (!el || !d) return;
    var notes = Array.isArray(d.changelog) && d.changelog.length ? d.changelog : ['Stability & security improvements'];
    var metaParts = [];
    if (d.releasedAt) metaParts.push(d.releasedAt);
    if (d.sizeBytes) metaParts.push(fmtBytes(d.sizeBytes));
    var shaShort = d.sha256 ? ('SHA-256: ' + String(d.sha256).slice(0, 16) + '...') : '';
    var targetUrl = d.pageUrl || d.apkUrl;
    var body = h('div.upd-card.glass.lens', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Update available' },
      h('div.upd-head', null,
        h('h2', { text: 'Update available' }),
        h('span.upd-badge', { text: 'v' + (d.versionName || d.versionCode) + (metaParts.length ? ' \\u00b7 ' + metaParts.join(' \\u00b7 ') : '') })),
      h('ul.upd-list', null, notes.map(function (line) { return h('li', { text: String(line) }); })),
      shaShort ? h('p.help', { text: shaShort + ' (verified release portal)' }) : null,
      h('div.row-actions', null,
        targetUrl ? h('button.btn.solid', { type: 'button', text: 'Download in browser', 'data-fk': 'upd-dl', onclick: function () { WP.updateBridge.openDownload(); } }) : null,
        h('button.btn.ghost', { type: 'button', text: 'Later', 'data-fk': 'upd-later', onclick: function () { WP.updateBridge.dismiss(d.versionCode); } })));
    el.replaceChildren(body);
    WP.glass.refresh();
  }
  function showUpdateModal(info) {
    if (!info || !info.available) return;
    updState.info = info;
    if (!updState.modalEl) {
      updState.modalEl = h('div.upd-overlay', { id: 'update-modal' });
      document.body.appendChild(updState.modalEl);
    }
    renderUpdateModal();
  }
  function hideUpdateModal() {
    if (updState.modalEl) { updState.modalEl.remove(); updState.modalEl = null; }
  }
  window.__onUpdateCheckResult = function (raw) {
    var d = parseJsonSafe(raw), manual = updCheckManual;
    updCheckManual = false;
    updState.busy = false;
    if (d && d.ok) {
      updState.info = d;
      updState.err = '';
      try { localStorage.setItem('ambitiousPlanner.v2.lastUpdChk', String(Date.now())); } catch (e) { }
      if (d.available) {
        var skipped = localStorage.getItem('ambitiousPlanner.v2.skipUpd');
        var lockedNow = WP.isLocked && WP.isLocked();
        var appHidden = $('app') && $('app').hidden;
        if (manual || (skipped !== String(d.versionCode) && !lockedNow && !appHidden)) {
          showUpdateModal(d);
        }
      } else if (manual) {
        toast('You are on the latest version (v' + (d.installedName || '1.5.0') + ')');
      }
    } else if (d && !d.ok) {
      updState.info = d;
      updState.err = d.error || 'Could not check for updates.';
      if (manual) toast(updState.err);
    }
    if ($('app') && !$('app').hidden && ui.view === 'settings') render();
  };
  function hasNotifPerm() {
    if (window.AndroidBridge && window.AndroidBridge.hasNotificationPermission) {
      try { return !!window.AndroidBridge.hasNotificationPermission(); } catch (e) { return false; }
    }
    return 'Notification' in window && Notification.permission === 'granted';
  }
  function notifDenied() {
    if (window.AndroidBridge) return false;
    return !('Notification' in window) || Notification.permission === 'denied';
  }
  function requestNotifPerm(cb) {
    if (window.AndroidBridge && window.AndroidBridge.requestNotificationPermission) {
      if (hasNotifPerm()) { if (cb) cb(true); return; }
      if (cb) permCallbacks.push(cb);
      try { window.AndroidBridge.requestNotificationPermission(); } catch (e) { window.__onNotifPerm(false); }
      return;
    }
    if (!('Notification' in window)) { if (cb) cb(false); return; }
    Promise.resolve(Notification.requestPermission()).then(function (r) { if (cb) cb(r === 'granted'); });
  }
  function stableId(str) {
    var h = 2166136261, i;
    for (i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (Math.abs(h | 0) % 800000) + 1000;
  }
  function buildReminderPayload() {
    var s = S.get(), p = s.profile, list = [], now = Date.now(), t = today(), i, d, usedIds = { 900001: 1 };
    if (!WP.auth || !WP.auth.current()) return [];
    if (p.reminders) {
      for (i = 0; i < 14; i++) {
        d = D.addDays(t, i);
        s.items.forEach(function (it) {
          if (!D.occursOn(it, d)) return;
          var done = it.repeat ? !!(it.doneOn && it.doneOn[d]) : !!it.done;
          if (done) return;
          var tm = timeOn(it, d);
          if (tm == null) return;
          var at = D.toLocal(d, tm).getTime();
          if (at <= now) return;
          var body = D.fmtTime(tm, p.clock) + (it.dur ? ' \\u00b7 ' + D.fmtDur(it.dur) : '');
          var tag = it.id + '@' + d + '@' + tm;
          var nid = stableId('task:' + tag);
          while (usedIds[nid]) nid++;
          usedIds[nid] = 1;
          list.push({ id: nid, kind: 'task', triggerAt: at, title: it.title, body: body, tag: tag });
        });
      }
      list.sort(function (a, b) { return a.triggerAt - b.triggerAt; });
      if (list.length > 100) list = list.slice(0, 100);
    }
    var a = s.focus && s.focus.active;
    if (p.focusNotify !== false && a && !a.pausedAt) {
      var endAt = a.start + a.paused + a.length;
      if (endAt > now) {
        var mins = Math.round(a.length / 60000);
        list.push({
          id: 900001,
          kind: 'focus',
          triggerAt: endAt,
          title: 'Focus time is up',
          body: (a.label ? a.label + ' \\u00b7 ' : '') + mins + (mins === 1 ? ' minute saved' : ' minutes saved'),
          tag: 'focus-done'
        });
      }
    }
    return list;
  }
  WP.notifyBridge = {
    hasPermission: hasNotifPerm,
    requestPermission: requestNotifPerm,
    canExactAlarms: function () {
      if (window.AndroidBridge && window.AndroidBridge.canScheduleExactAlarms) {
        try { return !!window.AndroidBridge.canScheduleExactAlarms(); } catch (e) { return true; }
      }
      return true;
    },
    openSettings: function () {
      if (window.AndroidBridge && window.AndroidBridge.openNotificationSettings) {
        try { window.AndroidBridge.openNotificationSettings(); } catch (e) { }
      }
    },
    openExactAlarmSettings: function () {
      if (window.AndroidBridge && window.AndroidBridge.openExactAlarmSettings) {
        try { window.AndroidBridge.openExactAlarmSettings(); } catch (e) { }
      }
    },
    openAppInfo: function () {
      if (window.AndroidBridge && window.AndroidBridge.openAppInfoSettings) {
        try { window.AndroidBridge.openAppInfoSettings(); } catch (e) { }
      }
    },
    testAlarm: function (delaySec) {
      if (window.AndroidBridge && window.AndroidBridge.scheduleTestReminder) {
        try { return !!window.AndroidBridge.scheduleTestReminder(delaySec || 5); } catch (e) { return false; }
      }
      return false;
    },
    sendTestAlert: function () {
      var title = 'ARK Planner reminder test';
      var body = 'Task & focus notifications are active on this device.';
      if (window.AndroidBridge && window.AndroidBridge.showNow) {
        try { window.AndroidBridge.showNow(title, body, 'test-alert', 'task'); return true; } catch (e) { }
      }
      if ('Notification' in window && Notification.permission === 'granted') {
        try { new Notification(title, { body: body, tag: 'test-alert' }); return true; } catch (e) { }
      }
      return false;
    },
    sync: function () {
      if (!window.AndroidBridge || !window.AndroidBridge.syncReminders) return;
      try { window.AndroidBridge.syncReminders(JSON.stringify(buildReminderPayload())); } catch (e) { }
    },
    clear: function () {
      if (!window.AndroidBridge || !window.AndroidBridge.syncReminders) return;
      try { window.AndroidBridge.syncReminders('[]'); } catch (e) { }
    }
  };
  WP.secBridge = {
    canBio: function () {
      if (window.AndroidBridge && window.AndroidBridge.canUseBiometrics) {
        try { return !!window.AndroidBridge.canUseBiometrics(); } catch (e) { return false; }
      }
      return false;
    },
    authBio: function (cb) {
      if (window.AndroidBridge && window.AndroidBridge.authenticateBiometric) {
        bioCallbacks.push(cb);
        try { window.AndroidBridge.authenticateBiometric(); } catch (e) { window.__onBiometricResult(false); }
        return;
      }
      if (cb) cb(false);
    },
    applyScreenFlag: function () {
      var cur = WP.auth && WP.auth.current();
      var on = !!(cur && cur.sec && cur.sec.secureScreen);
      if (window.AndroidBridge && window.AndroidBridge.setSecureScreen) {
        try { window.AndroidBridge.setSecureScreen(on); } catch (e) { }
      }
    }
  };
  WP.updateBridge = {
    isSupported: function () { return !!(window.AndroidBridge && window.AndroidBridge.checkForUpdate); },
    installed: function () {
      if (window.AndroidBridge && window.AndroidBridge.getAppVersionJson) {
        return parseJsonSafe(window.AndroidBridge.getAppVersionJson()) || { versionCode: 6, versionName: '1.5.0' };
      }
      return { versionCode: 6, versionName: '1.5.0' };
    },
    getUrl: function () {
      if (window.AndroidBridge && window.AndroidBridge.getUpdateUrl) {
        try { return window.AndroidBridge.getUpdateUrl(); } catch (e) { }
      }
      return 'https://ark-planner-2027.vercel.app/version.json';
    },
    setUrl: function (u) {
      if (window.AndroidBridge && window.AndroidBridge.setUpdateUrl) {
        try { return !!window.AndroidBridge.setUpdateUrl(String(u || '')); } catch (e) { return false; }
      }
      return false;
    },
    state: function () { return updState; },
    check: function (manual, overrideUrl) {
      if (!WP.updateBridge.isSupported() || updState.busy) return;
      updCheckManual = !!manual;
      updState.busy = true;
      updState.err = '';
      if (manual && $('app') && !$('app').hidden && ui.view === 'settings') render();
      try { window.AndroidBridge.checkForUpdate(overrideUrl || ''); }
      catch (e) { updState.busy = false; updCheckManual = false; }
    },
    autoCheck: function () {
      if (!WP.updateBridge.isSupported()) return;
      var last = 0;
      try { last = +localStorage.getItem('ambitiousPlanner.v2.lastUpdChk') || 0; } catch (e) { }
      if (Date.now() - last < 6 * 3600 * 1000) return;
      WP.updateBridge.check(false);
    },
    openDownload: function () {
      var d = updState.info || {};
      var u = d.pageUrl || d.apkUrl;
      if (!u || String(u).indexOf('https://') !== 0) return;
      if (window.AndroidBridge && window.AndroidBridge.openExternalUrl) window.AndroidBridge.openExternalUrl(u);
      else window.open(u, '_blank', 'noopener');
      hideUpdateModal();
    },
    openModal: function () { if (updState.info && updState.info.available) showUpdateModal(updState.info); },
    dismiss: function (code) {
      if (code) try { localStorage.setItem('ambitiousPlanner.v2.skipUpd', String(code)); } catch (e) { }
      hideUpdateModal();
    }
  };
  function notify(title, body, tag) {
    if (!profile().reminders || !hasNotifPerm()) return;
    if (window.AndroidBridge && window.AndroidBridge.showNow) {
      try { window.AndroidBridge.showNow(title, body || '', tag || 'reminder', 'task'); } catch (e) { }
      return;
    }
    try { new Notification(title, { body: body || '', tag: tag || undefined }); } catch (e) { }
  }
  function checkReminders() {
    if (!WP.auth || !WP.auth.current() || !profile().reminders || !hasNotifPerm()) return;
    var t = today(), nm = nowMin(), seen = { date: t, keys: [] }, changed = false, rKey = S.remindedKey();
    try { var raw = JSON.parse(localStorage.getItem(rKey) || 'null'); if (raw && raw.date === t && Array.isArray(raw.keys)) seen = raw; } catch (e) { }
    occurrences(t).forEach(function (o) {
      var it = o.item, key = it.id + '@' + it.time;
      if (o.done || timeOn(it, t) == null || nm < it.time || nm - it.time > 5 || seen.keys.indexOf(key) >= 0) return;
      seen.keys.push(key); changed = true;
      if (window.AndroidBridge) {
        toast(it.title + ' \\u00b7 ' + D.fmtTime(it.time, profile().clock));
        notify(it.title, D.fmtTime(it.time, profile().clock), key);
      } else {
        notify(it.title, D.fmtTime(it.time, profile().clock), key);
      }
    });
    if (changed) try { localStorage.setItem(rKey, JSON.stringify(seen)); } catch (e) { }
  }

  /* ---- files ---- */
  function download(name, text, type) {
    if (window.AndroidBridge && window.AndroidBridge.saveFile) {
      try { window.AndroidBridge.saveFile(name, text, type || 'application/octet-stream'); return; } catch (e) { }
    }
    var url = URL.createObjectURL(new Blob([text], { type: type })), a = h('a', { href: url, download: name });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }
  function pickFile(accept, then) {
    var input = h('input', { type: 'file', accept: accept, hidden: true, onchange: function () {
      var f = input.files && input.files[0]; input.remove(); if (!f) return;
      if (f.size > 20e6) { toast('That file is too big to read.'); return; }
      var r = new FileReader(); r.onload = function () { then(String(r.result || ''), f.name); }; r.onerror = function () { toast('That file could not be read.'); }; r.readAsText(f);
    } });
    document.body.appendChild(input); input.click();
  }

  /* ---- drawing the current screen. ---- */
  function render() {
    var v = views[ui.view]; if (!v || !viewEl) return;
    var a = document.activeElement, fk = a && viewEl.contains(a) ? a.getAttribute('data-fk') : null;
    var sel = fk && typeof a.selectionStart === 'number' ? [a.selectionStart, a.selectionEnd] : null, mainTop = $('main').scrollTop;
    v.render(viewEl);
    $('main').scrollTop = mainTop;
    if (fk && document.activeElement !== a) {
      var el = viewEl.querySelector('[data-fk="' + fk.replace(/["\\\\]/g, '\\\\$&') + '"]');
      if (el) {
        el.focus({ preventScroll: true });
        if (sel && el.setSelectionRange) try { el.setSelectionRange(sel[0], sel[1]); } catch (e) { }
      }
    }
    WP.glass.refresh();
  }
  function redraw() { render(); if (sheetRefresh && $('sheet').open) sheetRefresh(); WP.app.popRedraw(); }
  function enter() {
    if (WP.glass.calm.matches) return;
    if (document.documentElement.classList.contains('phone') || window.AndroidBridge) {
      viewEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 110, easing: 'ease-out' });
      return;
    }
    var els = viewEl.querySelectorAll('.glass, .fadein'), i;
    for (i = 0; i < els.length && i < 14; i++) els[i].animate([{ opacity: 0, transform: 'translateY(7px)' }, { opacity: 1, transform: 'none' }], { duration: 220, delay: Math.min(i, 5) * 22, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' });
  }
  function isMoreView(v) { return v === 'goals' || v === 'workout' || v === 'journal' || v === 'settings'; }
  function go(view, opts) {
    if (!views[view]) return;
    var same = ui.view === view;
    WP.app.commitEdit(); WP.app.closePop();
    ui.view = view;
    document.body.setAttribute('data-view', view);
    Array.prototype.forEach.call($('rail').querySelectorAll('button[data-view]'), function (b) {
      var dv = b.getAttribute('data-view');
      if (dv === view || (dv === 'more' && isMoreView(view))) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
    if (!same) { viewEl.replaceChildren(); viewEl.className = 'view view-' + view; $('main').scrollTop = 0; }
    render();
    if (!same && !(opts && opts.quiet)) enter();
    focus.beat();
  }
  function jumpToAsk() {
    if ($('sheet').open && !leaveSheet()) return;
    if (ui.view !== 'today') go('today', { quiet: true });
    var say = $('say'); if (say) { say.focus(); say.select(); }
  }
  function openMoreMenu() {
    var curAcc = WP.auth && WP.auth.current();
    var hasLock = !!(curAcc && curAcc.sec && curAcc.sec.lock);
    var items = [['goals', 'Goals'], ['workout', 'Workout'], ['journal', 'Journal'], ['settings', 'Settings']];
    openSheet('More', function (box) {
      box.replaceChildren(h('div.more-sheet', null,
        h('div.head', null, h('h2', { text: 'More' }), h('button.icon-btn', { type: 'button', 'aria-label': 'Close', onclick: closeSheet }, icon('x'))),
        h('div.more-grid', null, items.map(function (m) {
          return h('button.more-tile', { type: 'button', 'aria-current': ui.view === m[0] ? 'page' : null, onclick: function () { closeSheet(); go(m[0]); } },
            icon(m[0]), h('span', { text: m[1] }));
        })),
        hasLock ? h('button.btn', { type: 'button', onclick: function () { closeSheet(); WP.lockScreen && WP.lockScreen(); } }, icon('lock'), 'Lock app now') : null));
    }, 'more');
  }
  function buildRail() {
    var rail = $('rail');
    rail.replaceChildren(
      h('div.rail-main', null, MENUS.map(function (m, i) {
        return h('button', { type: 'button', 'data-view': m[0], title: m[1] + ' (' + (i + 1) + ')', onclick: function () { go(m[0]); } }, icon(m[0]), h('span', { text: m[1] }));
      })),
      h('button.rail-more', { type: 'button', 'data-view': 'more', title: 'More', onclick: openMoreMenu }, icon('more'), h('span', { text: 'More' })),
      h('button.rail-settings', { type: 'button', 'data-view': 'settings', title: 'Settings', onclick: function () { go('settings'); } }, icon('settings'), h('span', { text: 'Settings' })));
  }`;

html = replaceExact(html, OLD_NOTIFY_AND_RAIL, NEW_NOTIFY_AND_RAIL, 'notifyBridge, smooth enter, and 5-tab rail');

// 13. Update S.on, start(), begin(), and WP.app exports (including lock screen, background timer, and unitName)
const OLD_LIFECYCLE = `    S.on(function (why) {
      showNotice();
      if (why === 'status') return;
      if (!$('welcome').hidden) return;
      if (why === 'remote' && !S.get().profile.setup && !S.get().items.length) { location.reload(); return; }
      redraw();
      if (!!S.get().focus.active !== !!focusTimer) focus.run();
    });
    lastDay = today();
    setInterval(function () {
      if (!newDay()) { var v = views[ui.view]; if (v && v.minute && !$('app').hidden) v.minute(); }
      checkReminders();
    }, 15000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { focus.beat(); newDay(); } });
    showNotice();
    var s = S.get();
    if (!s.profile.setup && !s.items.length && !s.goals.length && !s.habits.length) WP.welcome();
    else begin();
  }
  /* midnight passed: each screen may first say what it wants to hold on to (the journal keeps the entry being written) */
  function newDay() {
    var t = today(), was = lastDay;
    if (t === was) return false;
    lastDay = t;
    Object.keys(views).forEach(function (k) { if (views[k].dayChange) views[k].dayChange(was, t); });
    if (!$('app').hidden) render();
    return true;
  }
  function begin() {
    $('welcome').hidden = true; $('welcome').replaceChildren(); $('app').hidden = false;
    go(ui.view); focus.run(); fit();
    var open = kept('item'); if (open && findItem(open.id)) editItem(open.id, open.on, { words: open }); else keep('item', null);
  }

  WP.app = {
    keep: keep, kept: kept, keptAll: function () { return words; }, forget: forget, liveBox: liveBox,`;

const NEW_LIFECYCLE = `    var bgAt = 0, locked = false;
    WP.isLocked = function () { return locked; };
    WP.setLocked = function (v) { locked = !!v; };
    S.on(function (why) {
      showNotice();
      if (why === 'status') return;
      WP.notifyBridge.sync();
      if (!$('welcome').hidden) return;
      if (why === 'remote' && !S.get().profile.setup && !S.get().items.length) { location.reload(); return; }
      redraw();
      if (!!S.get().focus.active !== !!focusTimer) focus.run();
    });
    lastDay = today();
    setInterval(function () {
      if (!newDay()) { var v = views[ui.view]; if (v && v.minute && !$('app').hidden) v.minute(); }
      checkReminders();
    }, 15000);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { bgAt = Date.now(); }
      else { focus.beat(); newDay(); WP.notifyBridge.sync(); checkReminders(); if (WP.cloud && WP.cloud.pull) WP.cloud.pull(false); }
    });
    window.__onAppBackground = function () { bgAt = Date.now(); };
    window.__onAppResume = function () {
      var cur = WP.auth && WP.auth.current();
      if (cur && cur.sec && cur.sec.lock && cur.sec.autoLock >= 0 && bgAt && (Date.now() - bgAt >= cur.sec.autoLock * 1000)) {
        bgAt = 0;
        if (!locked && WP.lockScreen) WP.lockScreen();
        return;
      }
      bgAt = 0;
      focus.beat(); newDay(); WP.notifyBridge.sync(); checkReminders();
      if (WP.cloud && WP.cloud.pull) WP.cloud.pull(false);
      if (!$('app').hidden && (ui.view === 'settings' || ui.view === 'today')) render();
    };
    window.__openView = function (viewName) {
      if (locked) return;
      if (WP.auth && WP.auth.current() && views[viewName] && !$('app').hidden) go(viewName);
    };
    window.__handleBack = function () {
      if (locked) return true;
      if (WP.app.popOpen()) { WP.app.closePop(true); return true; }
      if ($('sheet').open) { leaveSheet(); return true; }
      if (!$('app').hidden && ui.view !== 'today') { go('today'); return true; }
      return false;
    };
    showNotice();
    var initAcc = WP.auth && WP.auth.current();
    WP.secBridge.applyScreenFlag();
    if (!initAcc) WP.welcome();
    else if (initAcc.sec && initAcc.sec.lock && WP.lockScreen) { begin(); WP.lockScreen(); }
    else begin();
  }
  /* midnight passed: each screen may first say what it wants to hold on to (the journal keeps the entry being written) */
  function newDay() {
    var t = today(), was = lastDay;
    if (t === was) return false;
    lastDay = t;
    Object.keys(views).forEach(function (k) { if (views[k].dayChange) views[k].dayChange(was, t); });
    if (!$('app').hidden) render();
    return true;
  }
  function begin() {
    var p = profile();
    reloadDrafts();
    ui.day = ui.week = ui.month = ui.goalOpen = ui.journalDay = ui.habitEdit = null;
    ui.query = ui.journalQuery = '';
    ui.weekMode = p.weekView || 'week';
    ui.focusLen = (p.lengths && p.lengths[1]) || 50;
    ui.focusItem = '';
    ui.view = 'today';
    $('welcome').hidden = true; $('welcome').replaceChildren(); $('app').hidden = false;
    WP.secBridge.applyScreenFlag();
    go(ui.view); focus.run(); fit();
    WP.notifyBridge.sync();
    checkReminders();
    if (WP.cloud && WP.cloud.pull) WP.cloud.pull(false);
    var open = kept('item'); if (open && findItem(open.id)) editItem(open.id, open.on, { words: open }); else keep('item', null);
    if (WP.updateBridge && WP.updateBridge.isSupported()) setTimeout(function () { WP.updateBridge.autoCheck(); }, 1800);
  }

  WP.app = {
    keep: keep, kept: kept, keptAll: function () { return words; }, reloadDrafts: reloadDrafts, forget: forget, liveBox: liveBox, notifDenied: notifDenied, unitName: unitName,`;

html = replaceExact(html, OLD_LIFECYCLE, NEW_LIFECYCLE, 'lifecycle, app lock, back & resume');
html = replaceExact(
  html,
  "    if (/and|&/i.test(sep)) return WHEN_END.test(left) || rv || (lw && rw) || parseWater(right) != null;",
  "    if (/and|&/i.test(sep)) return WHEN_END.test(left) || rv || (lw && rw) || parseWater(left) != null || parseWater(right) != null;",
  'split after water phrase'
);

// 15. Enhance Today view: clearer examples (with L & km), top-right Settings/Lock icons, clearer placeholder & hint
const OLD_TODAY_TOP = `  var EXAMPLES = ['gym at 8, call Sam tomorrow', 'dentist Jan 14 at 2pm for 45 min', 'read 20 pages every day'];
  var rd = A.reader({ id: 'say', draft: 'say', date: viewDay, commands: true, names: true, redraw: function () { preview(); }, focus: function () { el.say.focus(); } });

  function viewDay() { return ui.day || A.today(); }

  function mount() {
    glass = WP.water.create();
    el.date = h('p.date.fadein'); el.hi = h('h1.fadein');
    el.say = h('input', { id: 'say', type: 'text', 'aria-label': 'Type your day in one sentence', placeholder: 'Type your day in one sentence', autocomplete: 'off', enterkeyhint: 'done', dir: 'auto', maxlength: 1500, value: rd.text, oninput: function () { A.closePop(); read(); } });
    el.mic = h('button.mic', { type: 'button', 'aria-label': 'Speak your day', 'aria-pressed': 'false', hidden: !SR, onclick: speak }, icon('mic'));
    el.ask = h('form.ask.glass.lens', { id: 'ask', 'data-blur': 3, onsubmit: submit }, el.say, el.mic, h('button.add', { type: 'submit', text: 'Add' }));
    el.note = h('div.note', { id: 'note', 'aria-live': 'polite' });
    el.planHead = h('div.head'); el.planBody = h('div.scroll', { 'data-sk': 'plan' });
    /* the panel is short and shows the next few things; this opens the whole day */
    el.planMore = h('button.link.more-link', { type: 'button', hidden: true, onclick: function () { A.openDay(viewDay()); } });
    /* what is left from earlier days folds into one line, so today's plan is what shows */
    el.planLate = h('button.link.more-link', { type: 'button', hidden: true, 'data-fk': 'late', onclick: function () { ui.lateOpen = !ui.lateOpen; autoTop = null; A.render(); } });
    el.planFoot = h('div.plan-foot', null, el.planMore, el.planLate);
    el.plan = h('section.panel.glass.lens.plan', { 'aria-label': 'Plan' }, el.planHead, el.planBody, el.planFoot);
    el.planBody.addEventListener('scroll', function () { if (!moreQueued) moreQueued = requestAnimationFrame(countMore); }, { passive: true });
    /* water */
    el.amount = h('span.amount');
    el.tap = h('button.glass-tap', { type: 'button', onclick: function () { addWater(A.glassMl()); } }, glass.el);
    el.state = h('p.water-state');
    el.sizes = h('div.sizes');
    el.water = h('section.panel.glass.lens.water', { 'aria-label': 'Water' }, h('div.head', null, h('h2', { text: 'Water' }), el.amount), el.tap, el.state, el.sizes);
    el.workout = h('section.panel.glass.lens.tworkout', { 'aria-label': 'Workout' });
    el.habits = h('section.panel.glass.lens.thabits', { 'aria-label': 'Habits today' });
    el.focus = h('section.panel.glass.lens.tfocus', { 'aria-label': 'Focus' });
    el.days = h('section.days.glass.lens', { 'aria-label': 'Next 14 days' });
    root = h('div.todayview', null, h('div.top', null, el.date, el.hi, el.ask, el.note),`;

const NEW_TODAY_TOP = `  var EXAMPLES = ['gym at 8, call Sam tomorrow', 'drank 0.5 L water', 'ran 5 km in 28 min', 'read 20 pages every day'];
  var rd = A.reader({ id: 'say', draft: 'say', date: viewDay, commands: true, names: true, redraw: function () { preview(); }, focus: function () { el.say.focus(); } });

  function viewDay() { return ui.day || A.today(); }

  function mount() {
    glass = WP.water.create();
    el.date = h('p.date.fadein');
    el.lockBtn = h('button.icon-btn', { type: 'button', 'aria-label': 'Lock app', title: 'Lock app', onclick: function () { WP.lockScreen && WP.lockScreen(); } }, icon('lock'));
    el.setBtn = h('button.icon-btn', { type: 'button', 'aria-label': 'Settings', title: 'Settings', onclick: function () { A.go('settings'); } }, icon('settings'));
    el.topBar = h('div.top-bar', null, el.date, h('div.top-acts', null, el.lockBtn, el.setBtn));
    el.hi = h('h1.fadein');
    el.say = h('input', { id: 'say', type: 'text', 'aria-label': 'Add task, water, or workout in one line', placeholder: 'Add task, water, or workout...', autocomplete: 'off', enterkeyhint: 'done', dir: 'auto', maxlength: 1500, value: rd.text, oninput: function () { A.closePop(); read(); } });
    el.mic = h('button.mic', { type: 'button', 'aria-label': 'Speak your day', 'aria-pressed': 'false', hidden: !SR, onclick: speak }, icon('mic'));
    el.ask = h('form.ask.glass.lens', { id: 'ask', 'data-blur': 3, onsubmit: submit }, el.say, el.mic, h('button.add', { type: 'submit', text: 'Add' }));
    el.note = h('div.note', { id: 'note', 'aria-live': 'polite' });
    el.planHead = h('div.head'); el.planBody = h('div.scroll', { 'data-sk': 'plan' });
    /* the panel is short and shows the next few things; this opens the whole day */
    el.planMore = h('button.link.more-link', { type: 'button', hidden: true, onclick: function () { A.openDay(viewDay()); } });
    /* what is left from earlier days folds into one line, so today's plan is what shows */
    el.planLate = h('button.link.more-link', { type: 'button', hidden: true, 'data-fk': 'late', onclick: function () { ui.lateOpen = !ui.lateOpen; autoTop = null; A.render(); } });
    el.planFoot = h('div.plan-foot', null, el.planMore, el.planLate);
    el.plan = h('section.panel.glass.lens.plan', { 'aria-label': 'Plan' }, el.planHead, el.planBody, el.planFoot);
    el.planBody.addEventListener('scroll', function () { if (!moreQueued) moreQueued = requestAnimationFrame(countMore); }, { passive: true });
    /* water */
    el.amount = h('span.amount');
    el.tap = h('button.glass-tap', { type: 'button', onclick: function () { addWater(A.glassMl()); } }, glass.el);
    el.state = h('p.water-state');
    el.sizes = h('div.sizes');
    el.water = h('section.panel.glass.lens.water', { 'aria-label': 'Water' }, h('div.head', null, h('h2', { text: 'Water' }), el.amount), el.tap, el.state, el.sizes);
    el.workout = h('section.panel.glass.lens.tworkout', { 'aria-label': 'Workout' });
    el.habits = h('section.panel.glass.lens.thabits', { 'aria-label': 'Habits today' });
    el.focus = h('section.panel.glass.lens.tfocus', { 'aria-label': 'Focus' });
    el.days = h('section.days.glass.lens', { 'aria-label': 'Next 14 days' });
    root = h('div.todayview', null, h('div.top', null, el.topBar, el.hi, el.ask, el.note),`;

html = replaceExact(html, OLD_TODAY_TOP, NEW_TODAY_TOP, 'today top bar & examples');

// 16. Update water display & edit labels to use A.unitName(p.unit) ('L' instead of 'l')
html = replaceExact(
  html,
  `  function readWater(v, min, max, what) {
    var ml = P.amount(v, A.profile().unit);
    if (ml == null) return 'Type an amount, like ' + (A.profile().unit === 'oz' ? '40 or 1.2 L.' : '900 or 1.2 L.');
    if (ml < min || ml > max) return what + ' has to be between ' + unitText(min) + ' and ' + unitText(max) + '.';
    return ml;
  }`,
  `  function readWater(v, min, max, what) {
    var u = A.profile().unit, ml = P.amount(v, u);
    if (ml == null) return 'Type an amount, like ' + (u === 'l' ? '0.5 or 2 L.' : u === 'oz' ? '40 or 1.2 L.' : '500 or 1.2 L.');
    if (ml < min || ml > max) return what + ' has to be between ' + unitText(min) + ' and ' + unitText(max) + '.';
    return ml;
  }`,
  'readWater prompt for Liters'
);

html = replaceExact(
  html,
  `    return A.edit({ key: key, text: now + ' ' + p.unit, show: show, value: now, label: 'Daily target', kind: 'num', max: 12, title: 'Change the daily target', save: function (v) {`,
  `    return A.edit({ key: key, text: now + ' ' + A.unitName(p.unit), show: show, value: now, label: 'Daily target', kind: 'num', max: 12, title: 'Change the daily target', save: function (v) {`,
  'editTarget unitName'
);

html = replaceExact(
  html,
  `  function editSize(i) {
    var p = A.profile(), glassOne = i < 0, n = glassOne ? p.glass[p.unit] : p.sizes[p.unit][i], word = (glassOne ? '' : '+') + A.num(n);
    return A.edit({ key: 'size' + i, text: word, value: A.num(n), label: glassOne ? 'A full glass in ' + p.unit : 'Button ' + (i + 1) + ' in ' + p.unit, kind: 'num', max: 12, cls: glassOne ? '' : 'btn small', save: function (v) {
      var ml = readWater(v, 1, 5000, 'It'); if (typeof ml === 'string') return ml;
      var x = p.unit === 'oz' ? Math.round(ml / P.OZ * 10) / 10 : Math.round(ml);
      A.toast('Saved', A.change(function (s) { if (glassOne) s.profile.glass[p.unit] = x; else s.profile.sizes[p.unit][i] = x; }));
    } });
  }
  function drawWater() {
    var p = A.profile(), t = A.today(), amt = A.waterOn(t), frac = amt / p.target, hit = amt >= p.target - 0.5, any = (S.get().water[t] || []).length > 0, one = unitText(A.glassMl());
    A.patch(el.amount, h('span.now', { key: 'a' }, editWater(t, 'wamt')), h('span.of', { key: 'b' }, ' of ', editTarget('wtgt')));
    el.tap.setAttribute('aria-label', 'Add a glass of water, ' + one); el.tap.title = 'Add ' + one;
    A.patch(el.state, sizing ? ['A full glass is ', editSize(-1), ' ' + p.unit] : hit ? 'Target reached' : amt ? A.num(Math.max(0, Math.round((A.inUnit(p.target) - A.waterShown(t)) * 10) / 10)) + ' ' + p.unit + ' to go' : 'Tap to add ' + one);`,
  `  function editSize(i) {
    var p = A.profile(), uLabel = A.unitName(p.unit), glassOne = i < 0, n = glassOne ? p.glass[p.unit] : p.sizes[p.unit][i], word = (glassOne ? '' : '+') + A.num(n);
    return A.edit({ key: 'size' + i, text: word, value: A.num(n), label: glassOne ? 'A full glass in ' + uLabel : 'Button ' + (i + 1) + ' in ' + uLabel, kind: 'num', max: 12, cls: glassOne ? '' : 'btn small', save: function (v) {
      var ml = readWater(v, 1, 5000, 'It'); if (typeof ml === 'string') return ml;
      var x = p.unit === 'oz' ? Math.round(ml / P.OZ * 10) / 10 : p.unit === 'l' ? Math.round(ml / 1000 * 100) / 100 : Math.round(ml);
      A.toast('Saved', A.change(function (s) { if (glassOne) s.profile.glass[p.unit] = x; else s.profile.sizes[p.unit][i] = x; }));
    } });
  }
  function drawWater() {
    var p = A.profile(), uLabel = A.unitName(p.unit), t = A.today(), amt = A.waterOn(t), frac = amt / p.target, hit = amt >= p.target - 0.5, any = (S.get().water[t] || []).length > 0, one = unitText(A.glassMl());
    A.patch(el.amount, h('span.now', { key: 'a' }, editWater(t, 'wamt')), h('span.of', { key: 'b' }, ' of ', editTarget('wtgt')));
    el.tap.setAttribute('aria-label', 'Add a glass of water, ' + one); el.tap.title = 'Add ' + one;
    var leftAmt = Math.max(0, Math.round((A.inUnit(p.target) - A.waterShown(t)) * 100) / 100);
    A.patch(el.state, sizing ? ['A full glass is ', editSize(-1), ' ' + uLabel] : hit ? 'Target reached' : amt ? A.num(leftAmt) + ' ' + uLabel + ' to go' : 'Tap to add ' + one);`,
  'drawWater Liters support'
);

// Clarify Today empty state + toggle Lock icon visibility in drawTop
html = replaceExact(
  html,
  `    } else {
      kids.push(h('div.empty', null, h('p', { text: isToday ? 'Nothing planned yet.' : 'Nothing planned.' }),
        h('div.examples', null, EXAMPLES.map(function (x) { return h('button.example', { type: 'button', text: x, onclick: function () { fill(x); } }); }))));
    }`,
  `    } else {
      kids.push(h('div.empty', null, h('p', { text: isToday ? 'Type above to add tasks, water (0.5 L), or workouts (5 km):' : 'Nothing planned.' }),
        h('div.examples', null, EXAMPLES.map(function (x) { return h('button.example', { type: 'button', text: x, onclick: function () { fill(x); } }); }))));
    }`,
  'Today empty helper text'
);

html = replaceExact(
  html,
  `    el.say.placeholder = ui.day && ui.day !== A.today() ? 'Add to ' + D.label(ui.day, A.today(), { long: !small }) : small ? 'Type your day' : 'Type your day in one sentence';`,
  `    var curAcc = WP.auth && WP.auth.current();
    el.lockBtn.hidden = !(curAcc && curAcc.sec && curAcc.sec.lock);
    el.say.placeholder = ui.day && ui.day !== A.today() ? 'Add to ' + D.label(ui.day, A.today(), { long: !small }) : small ? 'Add task, water, or workout...' : 'Add task, water, or workout in one line';`,
  'drawTop lockBtn and clearer placeholder'
);

// Habits 30-day water chart unit labels
html = replaceExact(
  html,
  `        h('div', null, A.editWater(t, 'hwamt'), h('span', { text: p.unit + ' today' })),
        h('div', null, h('b', { text: hit }), h('span', { text: hit === 1 ? 'day at target' : 'days at target' })),
        h('div', null, h('b', { text: used ? A.fmtWater(sum / used) : '0' }), h('span', { text: p.unit + ' on an average day' }))),
      h('div.wchart', { role: 'group', 'aria-label': 'Water each day for 30 days against a target of ' + A.fmtWater(p.target, true) + '. ' + hit + ' days reached it.' },
        h('div.wline', { style: 'bottom:' + (p.target / max * 100) + '%' }, h('span', null, 'Target ', A.editTarget('hwtgt'))),
        h('div.wbars', { onkeydown: function (e) { var at = pickd || t, to; if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; to = D.addDays(at, e.key === 'ArrowLeft' ? -1 : 1); if (to < days[0].d || to > t) return; e.preventDefault(); choose(to); var b = document.querySelector('[data-fk="wb-' + to + '"]'); if (b) b.focus(); } }, days.map(function (x) {
          var said = D.label(x.d, null, { plain: true }) + ': ' + A.num(A.waterShown(x.d)) + ' ' + p.unit;
          return h('button.wbar' + (x.d === t ? '.now' : '') + (x.ml >= p.target - 0.5 ? '.hit' : '') + (x.d === pickd ? '.sel' : ''), { type: 'button', key: 'wb-' + x.d, 'data-fk': 'wb-' + x.d, tabindex: x.d === (pickd || t) ? 0 : -1, title: said, 'aria-label': said + '. Change', 'aria-pressed': String(x.d === pickd), onclick: function () { choose(x.d === pickd ? null : x.d); } }, h('i', { style: 'height:' + (x.ml / max * 100) + '%' }));
        }))),
      h('div.waxis', null, h('span', { text: D.label(days[0].d, null, { plain: true }).replace(/^\\w+, /, '') }), h('span', { text: D.label(days[15].d, null, { plain: true }).replace(/^\\w+, /, '') }), h('span', { text: 'Today' })),
      h('div.legend.wkey', { key: 'key' }, h('span', null, h('i.hit'), 'Reached the target'), h('span', null, h('i.low'), 'Below it'), h('span', null, h('i.now'), 'Today')),
      pickd ? h('div.wday', { key: 'wday' },
        h('button.icon-btn.small', { type: 'button', 'aria-label': 'Day before', 'data-fk': 'wd-prev', disabled: pickd <= days[0].d, onclick: function () { choose(D.addDays(pickd, -1)); } }, icon('left')),
        h('span', { text: document.documentElement.classList.contains('phone') ? D.label(pickd, t) : D.label(pickd, t, { long: true }) }),
        h('button.icon-btn.small', { type: 'button', 'aria-label': 'Day after', 'data-fk': 'wd-next', disabled: pickd >= t, onclick: function () { choose(D.addDays(pickd, 1)); } }, icon('right')),
        h('span.grow'), A.editWater(pickd, 'wd-' + pickd, h('b', { text: A.num(A.waterShown(pickd)) + ' ' + p.unit })))`,
  `        h('div', null, A.editWater(t, 'hwamt'), h('span', { text: A.unitName(p.unit) + ' today' })),
        h('div', null, h('b', { text: hit }), h('span', { text: hit === 1 ? 'day at target' : 'days at target' })),
        h('div', null, h('b', { text: used ? A.fmtWater(sum / used) : '0' }), h('span', { text: A.unitName(p.unit) + ' on an average day' }))),
      h('div.wchart', { role: 'group', 'aria-label': 'Water each day for 30 days against a target of ' + A.fmtWater(p.target, true) + '. ' + hit + ' days reached it.' },
        h('div.wline', { style: 'bottom:' + (p.target / max * 100) + '%' }, h('span', null, 'Target ', A.editTarget('hwtgt'))),
        h('div.wbars', { onkeydown: function (e) { var at = pickd || t, to; if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; to = D.addDays(at, e.key === 'ArrowLeft' ? -1 : 1); if (to < days[0].d || to > t) return; e.preventDefault(); choose(to); var b = document.querySelector('[data-fk="wb-' + to + '"]'); if (b) b.focus(); } }, days.map(function (x) {
          var said = D.label(x.d, null, { plain: true }) + ': ' + A.num(A.waterShown(x.d)) + ' ' + A.unitName(p.unit);
          return h('button.wbar' + (x.d === t ? '.now' : '') + (x.ml >= p.target - 0.5 ? '.hit' : '') + (x.d === pickd ? '.sel' : ''), { type: 'button', key: 'wb-' + x.d, 'data-fk': 'wb-' + x.d, tabindex: x.d === (pickd || t) ? 0 : -1, title: said, 'aria-label': said + '. Change', 'aria-pressed': String(x.d === pickd), onclick: function () { choose(x.d === pickd ? null : x.d); } }, h('i', { style: 'height:' + (x.ml / max * 100) + '%' }));
        }))),
      h('div.waxis', null, h('span', { text: D.label(days[0].d, null, { plain: true }).replace(/^\\w+, /, '') }), h('span', { text: D.label(days[15].d, null, { plain: true }).replace(/^\\w+, /, '') }), h('span', { text: 'Today' })),
      h('div.legend.wkey', { key: 'key' }, h('span', null, h('i.hit'), 'Reached the target'), h('span', null, h('i.low'), 'Below it'), h('span', null, h('i.now'), 'Today')),
      pickd ? h('div.wday', { key: 'wday' },
        h('button.icon-btn.small', { type: 'button', 'aria-label': 'Day before', 'data-fk': 'wd-prev', disabled: pickd <= days[0].d, onclick: function () { choose(D.addDays(pickd, -1)); } }, icon('left')),
        h('span', { text: document.documentElement.classList.contains('phone') ? D.label(pickd, t) : D.label(pickd, t, { long: true }) }),
        h('button.icon-btn.small', { type: 'button', 'aria-label': 'Day after', 'data-fk': 'wd-next', disabled: pickd >= t, onclick: function () { choose(D.addDays(pickd, 1)); } }, icon('right')),
        h('span.grow'), A.editWater(pickd, 'wd-' + pickd, h('b', { text: A.num(A.waterShown(pickd)) + ' ' + A.unitName(p.unit) })))`,
  'Habits water chart unitName'
);

// 17. Upgrade Settings (Account, Security panel, Reminders, Units with Liters/kg/km, Encrypted Backups) & WP.welcome + WP.lockScreen
const OLD_SETTINGS_WELCOME = `  /* ================= Settings ================= */
  var confirmErase = false, pendingBackup = null, noteLine = '';
  function row(label, control, help) { return h('div.set-row', { 'data-type': 'input' }, h('div.set-label', null, h('span', { text: label }), help ? h('small', { text: help }) : null), control); }
  A.views.settings = {
    render: function (box) {
      var p = A.profile(), canNotify = 'Notification' in window, perm = canNotify ? Notification.permission : 'denied';
      function set(fn, msg) { var undo = A.change(function (s) { fn(s.profile); }); if (undo && msg) A.toast(msg, undo); }
      var liveName = A.liveBox({ key: 's-name', get: function () { return A.profile().name; }, set: function (s, v) { s.profile.name = v; } });
      var name = h('input.field', { type: 'text', value: p.name, placeholder: 'Your name', 'aria-label': 'Your name', 'data-fk': 's-name', maxlength: 60, dir: 'auto', autocomplete: 'off', oninput: liveName.input, onchange: liveName.change });
      var target = h('input.field.num', { type: 'text', inputmode: 'decimal', value: A.fmtWater(p.target), 'aria-label': 'Daily water target in ' + p.unit, 'data-fk': 's-target', maxlength: 12, onchange: function () {
        var ml = P.amount(this.value, p.unit);
        if (ml >= 100 && ml <= 20000) set(function (x) { x.target = ml; }, 'Saved'); else { this.value = A.fmtWater(p.target); A.toast(p.unit === 'oz' ? 'Pick a target between 4 and 670 oz.' : 'Pick a target between 100 and 20,000 ml.'); }
      } });
      var remind = h('button.switch', { type: 'button', role: 'switch', 'aria-checked': String(p.reminders && perm === 'granted'), disabled: !canNotify, 'data-fk': 's-remind', onclick: function () {
        if (p.reminders && perm === 'granted') { set(function (x) { x.reminders = false; }); return; }
        if (perm === 'denied') { noteLine = 'Notifications are blocked for this page in your browser settings.'; A.render(); return; }
        Promise.resolve(Notification.requestPermission()).then(function (r) { noteLine = r === 'granted' ? '' : 'Notifications were not allowed, so reminders stay off.'; set(function (x) { x.reminders = r === 'granted'; }); });
      } }, h('i'), h('span', { text: 'Remind me when a planned time arrives' }));
      var data;
      if (confirmErase) data = h('div.confirm', { key: 'erase', role: 'alertdialog', 'aria-label': 'Erase everything' }, h('p', { text: 'Erase your plan, goals, habits, workouts, water, focus time and journal?' }),
        h('div.row-actions', null, h('button.btn.danger-solid', { type: 'button', text: 'Erase for good', 'data-fk': 's-erase2', onclick: function () {
          var before = S.exportText();
          confirmErase = false; A.forget(); S.erase(); A.$('app').hidden = true; WP.welcome();
          A.toast('Everything erased', function () { S.importText(before); A.begin(); });
        } }),
          h('button.btn', { type: 'button', text: 'Keep my data', 'data-fk': 's-keep', onclick: function () { confirmErase = false; A.render(); } })));
      else if (pendingBackup) data = h('div.confirm', { key: 'load', role: 'alertdialog', 'aria-label': 'Load backup' }, h('p', { text: 'Replace everything here with the backup \\u201c' + pendingBackup.name + '\\u201d?' }),
        h('div.row-actions', null, h('button.btn.solid', { type: 'button', text: 'Replace with backup', 'data-fk': 's-load2', onclick: function () {
          var b = pendingBackup, before = S.exportText(); pendingBackup = null;
          try { S.importText(b.text); A.toast('Backup loaded', function () { S.importText(before); }); } catch (err) { A.toast(err.message); A.render(); }
        } }), h('button.btn', { type: 'button', text: 'Cancel', 'data-fk': 's-load-no', onclick: function () { pendingBackup = null; A.render(); } })));
      else data = h('div.data-actions', { key: 'actions' },
        h('button.btn', { type: 'button', text: 'Download a backup', 'data-fk': 's-save', onclick: function () { A.download('ambitious-planner-backup-' + A.today() + '.json', S.exportText(), 'application/json'); A.toast('Backup downloaded'); } }),
        h('button.btn', { type: 'button', text: 'Load a backup', 'data-fk': 's-load', onclick: function () { A.pickFile('.json,application/json', function (text, fname) {
          try { var d = JSON.parse(text); if (!d || typeof d !== 'object' || !((d.app === 'ambitious-planner' && d.data) || (d.profile && d.items))) throw 0; pendingBackup = { text: text, name: fname }; A.render(); }
          catch (err) { A.toast('That file is not a planner backup.'); }
        }); } }),
        h('button.btn', { type: 'button', text: 'Add events from a calendar file', 'data-fk': 's-ics-in', title: 'Reads a .ics file from Google, Apple or Outlook calendar', onclick: function () { A.pickFile('.ics,text/calendar', importCalendar); } }),
        h('button.btn', { type: 'button', text: 'Save the plan as a calendar file', 'data-fk': 's-ics-out', onclick: function () {
          var items = S.get().items.filter(function (i) { return i.date; });
          if (!items.length) { A.toast('There is nothing with a day in the plan yet.'); return; }
          A.download('ambitious-planner-' + A.today() + '.ics', WP.ics.buildICS(items), 'text/calendar'); A.toast(items.length + (items.length === 1 ? ' item' : ' items') + ' saved as a calendar file');
        } }),
        h('button.btn.ghost.danger', { type: 'button', 'data-fk': 's-erase', onclick: function () { confirmErase = true; A.render(); } }, icon('trash'), 'Erase everything'));
      A.patch(box, h('div.pageview.settingsview', null, bar('Settings'),
        h('div.set-grid', null,
          h('section.panel.glass.lens', { 'aria-label': 'You and your days' }, h('h2', { text: 'You' }),
            row('Name', name),
            row('Week starts on', seg('Week starts on', [[0, 'Sunday'], [1, 'Monday'], [6, 'Saturday']], p.weekStart, function (v) { ui.week = null; set(function (x) { x.weekStart = v; }); }, 's-ws')),
            row('Clock', seg('Clock', [[12, '12 hour'], [24, '24 hour']], p.clock, function (v) { set(function (x) { x.clock = v; }); }, 's-clock'))),
          h('section.panel.glass.lens', { 'aria-label': 'Water and workouts' }, h('h2', { text: 'Water and workouts' }),
            row('Water unit', seg('Water unit', [['ml', 'Milliliters'], ['oz', 'Ounces']], p.unit, function (v) {
              set(function (x) { if (x.unit === v) return; var per = x.target / (x.unit === 'oz' ? P.OZ : 1); x.unit = v; x.target = v === 'oz' ? Math.round(x.target / P.OZ) * P.OZ : Math.round(x.target / 50) * 50; if (!(per > 0)) x.target = v === 'oz' ? 64 * P.OZ : 2000; });
            }, 's-unit')),
            row('Daily target', h('div.inline', null, target, h('span.dim', { text: p.unit }))),
            row('Weights', seg('Weights', [['lb', 'Pounds'], ['kg', 'Kilos']], p.weight, function (v) { set(function (x) { x.weight = v; }); }, 's-weight')),
            row('Distance', seg('Distance', [['mi', 'Miles'], ['km', 'Kilometers']], p.dist, function (v) { set(function (x) { x.dist = v; }); }, 's-dist'))),
          h('section.panel.glass.lens', { 'aria-label': 'Reminders' }, h('h2', { text: 'Reminders' }),
            remind,
            h('p.help', { text: canNotify ? 'Only works while this planner is open.' : 'This browser cannot show notifications.' }),
            noteLine ? h('p.help.warn', { text: noteLine }) : null),
          h('section.panel.glass.lens', { 'aria-label': 'Your data' }, h('h2', { text: 'Your data' }),
            h('p.help', { text: 'Saved in this browser only. Download a backup to move it or keep it safe.' }),
            data))));
    },
    escape: function () { if (confirmErase || pendingBackup) { confirmErase = false; pendingBackup = null; A.render(); } }
  };`;

const NEW_SETTINGS = `  /* ================= Settings ================= */
  var confirmErase = false, confirmDeleteAcct = false, changePassOpen = false, linkCloudOpen = false, passErr = '', passBusy = false;
  var pinSetupOpen = false, pinErr = '', pinBusy = false;
  var encPrompt = null, encPassErr = '', encBusy = false;
  var pendingBackup = null, noteLine = '';
  function row(label, control, help) { return h('div.set-row', { 'data-type': 'input' }, h('div.set-label', null, h('span', { text: label }), help ? h('small', { text: help }) : null), control); }
  function doSignOut() {
    document.activeElement && document.activeElement.blur && document.activeElement.blur();
    confirmErase = false; confirmDeleteAcct = false; changePassOpen = false; linkCloudOpen = false; pinSetupOpen = false; encPrompt = null; passErr = ''; pinErr = '';
    WP.notifyBridge.clear();
    WP.auth.signOut();
    S.switchAccount(null);
    WP.secBridge.applyScreenFlag();
    WP.setLocked && WP.setLocked(false);
    A.reloadDrafts();
    A.$('app').hidden = true;
    WP.welcome();
  }
  A.views.settings = {
    render: function (box) {
      var p = A.profile(), isNative = !!window.AndroidBridge, canNotify = isNative || ('Notification' in window), permGranted = WP.notifyBridge.hasPermission(), denied = A.notifDenied();
      var acc = WP.auth.current(), sec = (acc && acc.sec) || { lock: false, hasPin: false, bio: true, autoLock: 60, secureScreen: false };
      var uLabel = A.unitName(p.unit);
      function set(fn, msg) { var undo = A.change(function (s) { fn(s.profile); }); if (undo && msg) A.toast(msg, undo); }
      var liveName = A.liveBox({ key: 's-name', get: function () { return A.profile().name; }, set: function (s, v) { s.profile.name = v; } });
      var name = h('input.field', { type: 'text', value: p.name, placeholder: 'Your name', 'aria-label': 'Your name', 'data-fk': 's-name', maxlength: 60, dir: 'auto', autocomplete: 'off', oninput: liveName.input, onchange: liveName.change });
      var target = h('input.field.num', { type: 'text', inputmode: 'decimal', value: A.fmtWater(p.target), 'aria-label': 'Daily water target in ' + uLabel, 'data-fk': 's-target', maxlength: 12, onchange: function () {
        var ml = P.amount(this.value, p.unit);
        if (ml >= 100 && ml <= 20000) set(function (x) { x.target = ml; }, 'Saved');
        else { this.value = A.fmtWater(p.target); A.toast(p.unit === 'l' ? 'Pick a target between 0.1 and 20 L.' : p.unit === 'oz' ? 'Pick a target between 4 and 670 oz.' : 'Pick a target between 100 and 20,000 ml.'); }
      } });
      var remind = h('button.switch', { type: 'button', role: 'switch', 'aria-checked': String(!!(p.reminders && permGranted)), disabled: !canNotify, 'data-fk': 's-remind', onclick: function () {
        if (p.reminders && permGranted) { set(function (x) { x.reminders = false; }); return; }
        if (denied) { noteLine = 'Notifications are blocked in settings.'; A.render(); return; }
        WP.notifyBridge.requestPermission(function (ok) {
          noteLine = ok ? '' : 'Notifications were not allowed, so reminders stay off.';
          set(function (x) { x.reminders = ok; });
        });
      } }, h('i'), h('span', { text: 'Remind me when a planned time arrives' }));
      var focusRemind = h('button.switch', { type: 'button', role: 'switch', 'aria-checked': String(p.focusNotify !== false && permGranted), disabled: !canNotify, 'data-fk': 's-fremind', onclick: function () {
        if (p.focusNotify !== false && permGranted) { set(function (x) { x.focusNotify = false; }); return; }
        if (denied) { noteLine = 'Notifications are blocked in settings.'; A.render(); return; }
        WP.notifyBridge.requestPermission(function (ok) {
          noteLine = ok ? '' : 'Notifications were not allowed.';
          set(function (x) { x.focusNotify = ok; });
        });
      } }, h('i'), h('span', { text: 'Notify when focus timer ends' }));

      var acctSection;
      if (confirmDeleteAcct) {
        acctSection = h('div.confirm', { key: 'del-acct', role: 'alertdialog', 'aria-label': 'Delete account' },
          h('p', { text: 'Delete account @' + (acc ? acc.username : '') + ' and erase all its data from this device?' }),
          h('div.row-actions', null,
            h('button.btn.danger-solid', { type: 'button', text: 'Delete account', 'data-fk': 's-del2', onclick: function () {
              confirmDeleteAcct = false;
              WP.notifyBridge.clear();
              WP.auth.deleteCurrent();
              S.switchAccount(null);
              WP.secBridge.applyScreenFlag();
              A.reloadDrafts();
              A.$('app').hidden = true;
              WP.welcome();
            } }),
            h('button.btn', { type: 'button', text: 'Cancel', 'data-fk': 's-del-no', onclick: function () { confirmDeleteAcct = false; A.render(); } })));
      } else if (changePassOpen) {
        var oldIn = h('input.field', { type: 'password', placeholder: 'Current password', 'data-fk': 's-pold', autocomplete: 'current-password' });
        var newIn = h('input.field', { type: 'password', placeholder: 'New password (min 4 chars)', 'data-fk': 's-pnew', autocomplete: 'new-password' });
        acctSection = h('form.acct-pass', { key: 'chg-pass', onsubmit: function (e) {
          e.preventDefault();
          if (passBusy) return;
          passBusy = true; passErr = ''; A.render();
          WP.auth.changePassword(oldIn.value, newIn.value).then(function () {
            passBusy = false; changePassOpen = false; passErr = '';
            A.toast('Password updated'); A.render();
          }, function (err) {
            passBusy = false; passErr = err.message || 'Could not update password.'; A.render();
          });
        } },
          oldIn, newIn,
          passErr ? h('p.err', { text: passErr }) : null,
          h('div.row-actions', null,
            h('button.btn.solid', { type: 'submit', text: passBusy ? 'Saving...' : 'Save password', disabled: passBusy }),
            h('button.btn', { type: 'button', text: 'Cancel', onclick: function () { changePassOpen = false; passErr = ''; A.render(); } })));
      } else if (linkCloudOpen) {
        var linkIn = h('input.field', { type: 'password', placeholder: 'Enter your account password', 'data-fk': 's-linkp', autocomplete: 'current-password' });
        acctSection = h('form.acct-pass', { key: 'link-cloud', onsubmit: function (e) {
          e.preventDefault();
          if (passBusy) return;
          passBusy = true; passErr = ''; A.render();
          WP.auth.linkCloud(linkIn.value).then(function () {
            passBusy = false; linkCloudOpen = false; passErr = '';
            A.toast('Cloud sync enabled across reinstall & web');
            A.render();
          }, function (err) {
            passBusy = false; passErr = err.message || 'Could not enable cloud sync.'; A.render();
          });
        } },
          h('p.help', { text: 'Confirm your password once to sync this account to the cloud.' }),
          linkIn,
          passErr ? h('p.err', { text: passErr }) : null,
          h('div.row-actions', null,
            h('button.btn.solid', { type: 'submit', text: passBusy ? 'Syncing...' : 'Sync account now', disabled: passBusy }),
            h('button.btn', { type: 'button', text: 'Cancel', onclick: function () { linkCloudOpen = false; passErr = ''; A.render(); } })));
      } else {
        var cloudState = WP.cloud ? WP.cloud.state() : { busy: false, lastAt: 0, err: '' };
        var isSynced = !!(acc && acc.cloudSynced);
        acctSection = h('div.acct-box', { key: 'acct' },
          h('div.acct-who', null,
            h('span.acct-badge', null, 'Account: ', h('b', { text: '@' + (acc ? (acc.displayUsername || acc.username) : 'local') })),
            h('span.dim', { text: isSynced ? (cloudState.busy ? 'Syncing...' : 'Cloud synced') : 'Local only' })),
          cloudState.err ? h('p.help.warn', { text: cloudState.err }) : h('p.help', { text: isSynced ? 'Synced automatically between Android and Web. Reinstalling the APK keeps your account.' : 'Sync this account to keep your plan across reinstalls and on the web.' }),
          h('div.row-actions', null,
            !isSynced ? h('button.btn.small.solid', { type: 'button', text: 'Enable cloud sync', 'data-fk': 's-linkcloud', onclick: function () { linkCloudOpen = true; passErr = ''; A.render(); } })
              : h('button.btn.small', { type: 'button', text: cloudState.busy ? 'Syncing...' : 'Sync now', 'data-fk': 's-syncnow', disabled: cloudState.busy, onclick: function () {
                if (WP.cloud) WP.cloud.syncNow(true).then(function (ok) { if (ok) A.toast('Cloud synced'); });
              } }),
            h('button.btn.small', { type: 'button', text: 'Change password', 'data-fk': 's-chgpass', onclick: function () { changePassOpen = true; passErr = ''; A.render(); } }),
            h('button.btn.small', { type: 'button', text: 'Sign out', 'data-fk': 's-signout', onclick: doSignOut }),
            h('button.btn.small.ghost.danger', { type: 'button', text: 'Delete', 'data-fk': 's-delacct', onclick: function () { confirmDeleteAcct = true; A.render(); } })));
      }

      /* Security card */
      var secLockBtn = h('button.switch', { type: 'button', role: 'switch', 'aria-checked': String(sec.lock), 'data-fk': 's-lock', onclick: function () {
        if (sec.lock) { WP.auth.updateSec({ lock: false }); A.toast('App lock turned off'); A.render(); return; }
        if (sec.hasPin) { WP.auth.updateSec({ lock: true }); A.toast('App lock turned on'); A.render(); return; }
        pinSetupOpen = true; pinErr = ''; A.render();
      } }, h('i'), h('span', { text: 'Require PIN lock to open app' }));
      var canBio = isNative && WP.secBridge.canBio();
      var secBioBtn = canBio ? h('button.switch', { type: 'button', role: 'switch', 'aria-checked': String(sec.bio), disabled: !sec.lock, 'data-fk': 's-bio', onclick: function () {
        WP.auth.updateSec({ bio: !sec.bio }); A.render();
      } }, h('i'), h('span', { text: 'Unlock with Fingerprint / Face' })) : null;
      var secScreenBtn = isNative ? h('button.switch', { type: 'button', role: 'switch', 'aria-checked': String(sec.secureScreen), 'data-fk': 's-secscr', onclick: function () {
        WP.auth.updateSec({ secureScreen: !sec.secureScreen });
        WP.secBridge.applyScreenFlag();
        A.render();
      } }, h('i'), h('span', { text: 'Hide screen in Recent Apps & block screenshots' })) : null;

      var pinForm = null;
      if (pinSetupOpen) {
        var pinIn1 = h('input.field', { type: 'password', inputmode: 'numeric', maxlength: 6, placeholder: 'Enter 4-6 digit PIN', 'data-fk': 's-pin1' });
        var pinIn2 = h('input.field', { type: 'password', inputmode: 'numeric', maxlength: 6, placeholder: 'Repeat PIN', 'data-fk': 's-pin2' });
        pinForm = h('form.acct-pass', { key: 'pin-setup', onsubmit: function (e) {
          e.preventDefault();
          if (pinBusy) return;
          if (pinIn1.value !== pinIn2.value) { pinErr = 'PINs do not match.'; A.render(); return; }
          pinBusy = true; pinErr = ''; A.render();
          WP.auth.setPin(pinIn1.value).then(function () {
            pinBusy = false; pinSetupOpen = false; pinErr = '';
            A.toast('App lock PIN saved'); A.render();
          }, function (err) {
            pinBusy = false; pinErr = err.message || 'Invalid PIN.'; A.render();
          });
        } },
          pinIn1, pinIn2,
          pinErr ? h('p.err', { text: pinErr }) : null,
          h('div.row-actions', null,
            h('button.btn.solid', { type: 'submit', text: pinBusy ? 'Saving...' : 'Save PIN', disabled: pinBusy }),
            h('button.btn', { type: 'button', text: 'Cancel', onclick: function () { pinSetupOpen = false; pinErr = ''; A.render(); } })));
      }

      var data;
      if (confirmErase) data = h('div.confirm', { key: 'erase', role: 'alertdialog', 'aria-label': 'Erase everything' }, h('p', { text: 'Erase your plan, goals, habits, workouts, water, focus time and journal?' }),
        h('div.row-actions', null, h('button.btn.danger-solid', { type: 'button', text: 'Erase for good', 'data-fk': 's-erase2', onclick: function () {
          var before = S.exportText();
          confirmErase = false; A.forget(); S.erase(true);
          A.toast('Everything erased', function () { S.importText(before); });
        } }),
          h('button.btn', { type: 'button', text: 'Keep my data', 'data-fk': 's-keep', onclick: function () { confirmErase = false; A.render(); } })));
      else if (encPrompt) {
        var epIn = h('input.field', { type: 'password', placeholder: encPrompt.mode === 'export' ? 'Backup passphrase (min 4 chars)' : 'Enter backup passphrase', 'data-fk': 's-encp' });
        data = h('form.acct-pass', { key: 'enc-prompt', onsubmit: function (e) {
          e.preventDefault();
          if (encBusy) return;
          var pass = epIn.value;
          if (pass.length < 4) { encPassErr = 'Passphrase must be at least 4 characters.'; A.render(); return; }
          encBusy = true; encPassErr = ''; A.render();
          if (encPrompt.mode === 'export') {
            WP.auth.encryptBackup(S.exportText(), pass).then(function (out) {
              encBusy = false; encPrompt = null;
              A.download('ambitious-planner-encrypted-' + A.today() + '.json', out, 'application/json');
              if (!isNative) A.toast('Encrypted backup downloaded');
              A.render();
            }, function (err) {
              encBusy = false; encPassErr = err.message || 'Could not encrypt.'; A.render();
            });
          } else {
            WP.auth.decryptBackup(encPrompt.envelope, pass).then(function (plain) {
              encBusy = false;
              var fname = encPrompt.name;
              encPrompt = null;
              var d = JSON.parse(plain);
              if (!d || typeof d !== 'object' || !((d.app === 'ambitious-planner' && d.data) || (d.profile && d.items))) throw new Error('Invalid backup data.');
              pendingBackup = { text: plain, name: fname };
              A.render();
            }, function (err) {
              encBusy = false; encPassErr = err.message || 'Incorrect passphrase.'; A.render();
            });
          }
        } },
          h('p', { text: encPrompt.mode === 'export' ? 'Protect this backup file with a passphrase:' : 'Unlock encrypted backup \\u201c' + encPrompt.name + '\\u201d:' }),
          epIn,
          encPassErr ? h('p.err', { text: encPassErr }) : null,
          h('div.row-actions', null,
            h('button.btn.solid', { type: 'submit', text: encBusy ? 'Working...' : (encPrompt.mode === 'export' ? 'Save encrypted' : 'Unlock'), disabled: encBusy }),
            h('button.btn', { type: 'button', text: 'Cancel', onclick: function () { encPrompt = null; encPassErr = ''; A.render(); } })));
      }
      else if (pendingBackup) data = h('div.confirm', { key: 'load', role: 'alertdialog', 'aria-label': 'Load backup' }, h('p', { text: 'Replace everything here with the backup \\u201c' + pendingBackup.name + '\\u201d?' }),
        h('div.row-actions', null, h('button.btn.solid', { type: 'button', text: 'Replace with backup', 'data-fk': 's-load2', onclick: function () {
          var b = pendingBackup, before = S.exportText(); pendingBackup = null;
          try { S.importText(b.text); A.toast('Backup loaded', function () { S.importText(before); }); } catch (err) { A.toast(err.message); A.render(); }
        } }), h('button.btn', { type: 'button', text: 'Cancel', 'data-fk': 's-load-no', onclick: function () { pendingBackup = null; A.render(); } })));
      else data = h('div.data-actions', { key: 'actions' },
        h('button.btn', { type: 'button', text: 'Download a backup', 'data-fk': 's-save', onclick: function () { A.download('ambitious-planner-backup-' + A.today() + '.json', S.exportText(), 'application/json'); if (!isNative) A.toast('Backup downloaded'); } }),
        h('button.btn', { type: 'button', text: 'Encrypted backup', 'data-fk': 's-save-enc', onclick: function () { encPrompt = { mode: 'export' }; encPassErr = ''; A.render(); } }),
        h('button.btn', { type: 'button', text: 'Load a backup', 'data-fk': 's-load', onclick: function () { A.pickFile('.json,application/json', function (text, fname) {
          try {
            var d = JSON.parse(text);
            if (d && d.app === 'ambitious-planner-encrypted' && d.ct && d.iv && d.salt) { encPrompt = { mode: 'import', envelope: d, name: fname }; encPassErr = ''; A.render(); return; }
            if (!d || typeof d !== 'object' || !((d.app === 'ambitious-planner' && d.data) || (d.profile && d.items))) throw 0;
            pendingBackup = { text: text, name: fname }; A.render();
          }
          catch (err) { A.toast('That file is not a planner backup.'); }
        }); } }),
        h('button.btn', { type: 'button', text: 'Add events from a calendar file', 'data-fk': 's-ics-in', title: 'Reads a .ics file from Google, Apple or Outlook calendar', onclick: function () { A.pickFile('.ics,text/calendar', importCalendar); } }),
        h('button.btn', { type: 'button', text: 'Save the plan as a calendar file', 'data-fk': 's-ics-out', onclick: function () {
          var items = S.get().items.filter(function (i) { return i.date; });
          if (!items.length) { A.toast('There is nothing with a day in the plan yet.'); return; }
          A.download('ambitious-planner-' + A.today() + '.ics', WP.ics.buildICS(items), 'text/calendar'); if (!isNative) A.toast(items.length + (items.length === 1 ? ' item' : ' items') + ' saved as a calendar file');
        } }),
        h('button.btn.ghost.danger', { type: 'button', 'data-fk': 's-erase', onclick: function () { confirmErase = true; A.render(); } }, icon('trash'), 'Erase everything'));

      var exactMissing = isNative && !WP.notifyBridge.canExactAlarms();
      var updInfo = WP.updateBridge.installed();
      var updSt = WP.updateBridge.state();
      var updRemote = updSt.info;
      var updUrlVal = WP.updateBridge.getUrl();
      var updSection = isNative
        ? h('section.panel.glass.lens', { 'aria-label': 'App updates' }, h('h2', { text: 'App updates' }),
            h('p.help', { text: 'Installed: v' + updInfo.versionName + ' (Build ' + updInfo.versionCode + ')' }),
            updRemote && updRemote.ok && updRemote.available
              ? h('div.restore-summary', null,
                  h('b', { text: 'New version v' + updRemote.versionName + ' available' }),
                  updRemote.releasedAt ? h('div', { text: 'Released ' + updRemote.releasedAt }) : null)
              : updRemote && updRemote.ok && !updRemote.available
                ? h('p.help', { text: 'You are up to date (v' + updInfo.versionName + ').' })
                : updSt.err
                  ? h('p.err', { text: updSt.err })
                  : null,
            h('div.row-actions', null,
              h('button.btn.small', { type: 'button', text: updSt.busy ? 'Checking...' : 'Check for updates', 'data-fk': 's-updchk', disabled: updSt.busy, onclick: function () { WP.updateBridge.check(true); } }),
              (updRemote && updRemote.ok && updRemote.available)
                ? h('button.btn.small.solid', { type: 'button', text: 'View update v' + updRemote.versionName, 'data-fk': 's-updopen', onclick: function () { WP.updateBridge.openModal(); } })
                : null),
            h('div.upd-url-row', null,
              h('input.field', { id: 'upd-url-in', type: 'url', value: updUrlVal, placeholder: 'https://your-site.vercel.app/version.json', 'aria-label': 'Update release URL', 'data-fk': 's-updurl' }),
              h('button.btn.small', { type: 'button', text: 'Save & check', 'data-fk': 's-updsave', onclick: function () {
                var el = document.getElementById('upd-url-in');
                var v = el ? el.value.trim() : '';
                if (!WP.updateBridge.setUrl(v)) { A.toast('Update URL must start with https://'); return; }
                WP.updateBridge.check(true, v);
              } })))
        : h('section.panel.glass.lens', { 'aria-label': 'Android APK & Releases' }, h('h2', { text: 'Android app & sync' }),
            h('p.help', { text: 'Your account syncs automatically via cloud between the Web app and the Android APK. You can also export Encrypted backups above anytime.' }),
            h('div.row-actions', null,
              h('a.btn.small.solid', { href: './', text: 'Releases & Download APK' })));

      A.patch(box, h('div.pageview.settingsview', null, bar('Settings'),
        h('div.set-grid', null,
          h('section.panel.glass.lens', { 'aria-label': 'You and your days' }, h('h2', { text: 'You' }),
            row('Name', name),
            row('Week starts on', seg('Week starts on', [[0, 'Sunday'], [1, 'Monday'], [6, 'Saturday']], p.weekStart, function (v) { ui.week = null; set(function (x) { x.weekStart = v; }); }, 's-ws')),
            row('Clock', seg('Clock', [[12, '12 hour'], [24, '24 hour']], p.clock, function (v) { set(function (x) { x.clock = v; }); }, 's-clock')),
            acctSection),
          h('section.panel.glass.lens', { 'aria-label': 'Security' }, h('h2', { text: 'Security' }),
            secLockBtn,
            pinForm,
            sec.lock ? row('Auto-lock', seg('Auto-lock', [[0, 'Now'], [60, '1 min'], [300, '5 min'], [-1, 'Off']], sec.autoLock, function (v) { WP.auth.updateSec({ autoLock: v }); A.render(); }, 's-autolock')) : null,
            secBioBtn,
            secScreenBtn,
            h('div.row-actions', null,
              !pinSetupOpen ? h('button.btn.small', { type: 'button', text: sec.hasPin ? 'Change PIN' : 'Set PIN', 'data-fk': 's-setpin', onclick: function () { pinSetupOpen = true; pinErr = ''; A.render(); } }) : null,
              sec.lock ? h('button.btn.small', { type: 'button', text: 'Lock now', 'data-fk': 's-locknow', onclick: function () { WP.lockScreen && WP.lockScreen(); } }) : null),
            h('p.help', { text: isNative ? 'Planner data on this device is encrypted with Android KeyStore AES-256.' : 'Set a PIN to lock your planner when away.' })),
          h('section.panel.glass.lens', { 'aria-label': 'Units' }, h('h2', { text: 'Water and workouts' }),
            row('Water unit', seg('Water unit', [['l', 'Liters'], ['ml', 'ml'], ['oz', 'oz']], p.unit, function (v) {
              set(function (x) { if (x.unit === v) return; var per = x.target / (x.unit === 'oz' ? P.OZ : 1); x.unit = v; x.target = v === 'oz' ? Math.round(x.target / P.OZ) * P.OZ : Math.round(x.target / 50) * 50; if (!(per > 0)) x.target = v === 'oz' ? 64 * P.OZ : 2000; });
            }, 's-unit')),
            row('Daily target', h('div.inline', null, target, h('span.dim', { text: uLabel }))),
            row('Weights', seg('Weights', [['kg', 'kg'], ['lb', 'lb']], p.weight, function (v) { set(function (x) { x.weight = v; }); }, 's-weight')),
            row('Distance', seg('Distance', [['km', 'km'], ['mi', 'mi']], p.dist, function (v) { set(function (x) { x.dist = v; }); }, 's-dist'))),
          h('section.panel.glass.lens', { 'aria-label': 'Reminders' }, h('h2', { text: 'Reminders' }),
            remind,
            focusRemind,
            h('p.help', { text: isNative ? (permGranted ? (exactMissing ? 'Permission granted, but Exact Alarms are OFF — Android may delay alerts unless allowed below.' : 'Alerts & exact alarm timing active (works in background).') : 'Notification permission is currently OFF. Tap a toggle or open settings below.') : (canNotify ? 'Works while this planner is open.' : 'This browser cannot show notifications.') }),
            noteLine ? h('p.help.warn', { text: noteLine }) : null,
            h('div.row-actions', null,
              h('button.btn.small', { type: 'button', text: 'Send test alert', 'data-fk': 's-testnotif', onclick: function () {
                WP.notifyBridge.requestPermission(function (ok) {
                  if (!ok) { noteLine = 'Notifications are disabled in Android settings.'; A.render(); return; }
                  WP.notifyBridge.sendTestAlert();
                  A.toast('Test notification sent');
                });
              } }),
              isNative ? h('button.btn.small', { type: 'button', text: 'Test 5s background alarm', 'data-fk': 's-testalarm', onclick: function () {
                WP.notifyBridge.requestPermission(function (ok) {
                  if (!ok) { noteLine = 'Allow Notifications first so the 5s alarm can show.'; A.render(); return; }
                  if (WP.notifyBridge.testAlarm(5)) {
                    A.toast(exactMissing ? 'Test set (5s) — allow Exact Timing for instant wake' : 'Alarm set for 5s — lock screen or minimize to test');
                  }
                });
              } }) : null),
            isNative ? h('div.row-actions', null,
              !permGranted ? h('button.btn.small', { type: 'button', text: 'Open Android notification settings', onclick: function () { WP.notifyBridge.openSettings(); } }) : null,
              exactMissing ? h('button.btn.small.solid', { type: 'button', text: 'Allow exact reminder timing', onclick: function () { WP.notifyBridge.openExactAlarmSettings(); } }) : null,
              h('button.btn.small', { type: 'button', text: 'Battery / Autostart settings', onclick: function () { WP.notifyBridge.openAppInfo(); } })) : null),
          h('section.panel.glass.lens', { 'aria-label': 'Your data' }, h('h2', { text: 'Your data' }),
            h('p.help', { text: 'Encrypted locally per account & synced with your cloud profile. Export backups anytime.' }),
            data),
          updSection)));
    },
    escape: function () { if (confirmErase || confirmDeleteAcct || changePassOpen || linkCloudOpen || pinSetupOpen || encPrompt || pendingBackup) { confirmErase = false; confirmDeleteAcct = false; changePassOpen = false; linkCloudOpen = false; pinSetupOpen = false; encPrompt = null; pendingBackup = null; A.render(); } }
  };`;

html = replaceExact(html, OLD_SETTINGS_WELCOME, NEW_SETTINGS, 'Settings + Security panel');

const OLD_WELCOME = `  /* ================= First run ================= */
  WP.welcome = function () {
    var box = A.$('welcome'), d = S.get().profile, data = A.kept('setup') || { name: '' }, field;
    A.$('app').hidden = true; box.hidden = false;
    ui.day = ui.week = ui.month = ui.goalOpen = ui.journalDay = ui.habitEdit = ui.waterDay = null; ui.query = ui.journalQuery = ''; ui.weekMode = d.weekView; ui.focusLen = d.lengths[1];
    A.views.today.reset(); A.views.workout.reset(); ui.hourDay = null; ui.view = 'today';
    field = h('input.field.big', { type: 'text', value: data.name, 'aria-label': 'Your first name', maxlength: 60, autocomplete: 'given-name', dir: 'auto', enterkeyhint: 'done', oninput: function () { data.name = field.value; A.keep('setup', data); } });
    box.replaceChildren(h('form.welcome-box.glass.lens', { 'aria-label': 'Set up', onsubmit: function (e) {
      e.preventDefault(); A.keep('setup', null);
      S.change(function (s) { s.profile.setup = true; s.profile.name = field.value.trim().slice(0, 60); }, { silent: true });
      A.begin(); A.jumpToAsk();
    } }, h('div.welcome-body', null, h('h1', { text: 'What\\u2019s your name?' }), field), h('div.welcome-foot', null, h('span.grow'), h('button.btn.solid', { type: 'submit', text: 'Start' }))));
    WP.glass.refresh(); setTimeout(function () { field.focus(); }, 30);
  };`;

const NEW_WELCOME = `  /* ================= Lock Screen (PIN / Biometrics) ================= */
  WP.lockScreen = function () {
    var cur = WP.auth && WP.auth.current();
    if (!cur || !cur.sec || !cur.sec.lock) return;
    var box = A.$('welcome'), pin = '', err = '', busy = false, passMode = false;
    WP.setLocked && WP.setLocked(true);
    A.$('app').hidden = true;
    box.className = 'welcome lock-wrap';
    box.hidden = false;

    function unlockDone() {
      WP.setLocked && WP.setLocked(false);
      box.className = 'welcome';
      box.hidden = true;
      box.replaceChildren();
      A.$('app').hidden = false;
      A.render();
    }
    function tryPin() {
      if (busy || pin.length < 4) return;
      busy = true; err = ''; draw();
      WP.auth.verifyPin(pin).then(function (ok) {
        busy = false;
        if (ok) unlockDone();
        else { pin = ''; err = 'Incorrect PIN.'; draw(); }
      });
    }
    function tryBio() {
      if (!cur.sec.bio || !WP.secBridge.canBio()) return;
      WP.secBridge.authBio(function (ok) { if (ok) unlockDone(); });
    }
    function pressDigit(d) {
      if (busy || pin.length >= 6) return;
      pin += d; err = '';
      draw();
      if (pin.length >= 4) {
        WP.auth.verifyPin(pin).then(function (ok) {
          if (ok) unlockDone();
          else if (pin.length === 6) { pin = ''; err = 'Incorrect PIN.'; draw(); }
        });
      }
    }
    function draw() {
      if (passMode) {
        var pwIn = h('input.field', { type: 'password', placeholder: 'Account password', 'aria-label': 'Account password', autocomplete: 'current-password' });
        box.replaceChildren(h('form.welcome-box.glass.lens', { 'aria-label': 'Unlock with password', onsubmit: function (e) {
          e.preventDefault();
          if (busy) return;
          busy = true; err = ''; draw();
          WP.auth.verifyCurrentPassword(pwIn.value).then(function (ok) {
            busy = false;
            if (ok) unlockDone();
            else { err = 'Incorrect password.'; draw(); }
          });
        } },
          h('div.auth-head', null, h('h1', { text: 'Unlock planner' }), h('span.dim', { text: '@' + (cur.displayUsername || cur.username) })),
          h('div.auth-fields', null, pwIn, err ? h('p.err', { text: err }) : null),
          h('div.welcome-foot', null,
            h('button.btn', { type: 'button', text: 'Use PIN', onclick: function () { passMode = false; err = ''; draw(); } }),
            h('span.grow'),
            h('button.btn.solid', { type: 'submit', text: busy ? 'Checking...' : 'Unlock', disabled: busy }))));
        setTimeout(function () { pwIn.focus(); }, 30);
        return;
      }
      var dots = h('div.pin-dots', null, [0, 1, 2, 3, 4, 5].map(function (i) {
        return h('i' + (i < pin.length ? '.on' : ''));
      }));
      var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'bio', '0', 'del'];
      var canBio = cur.sec.bio && WP.secBridge.canBio();
      var pad = h('div.pin-pad', null, keys.map(function (k) {
        if (k === 'bio') {
          return canBio
            ? h('button.pin-key.fn', { type: 'button', text: 'Bio', 'aria-label': 'Biometric unlock', onclick: tryBio })
            : h('button.pin-key.fn', { type: 'button', text: 'OK', 'aria-label': 'Verify PIN', disabled: pin.length < 4, onclick: tryPin });
        }
        if (k === 'del') {
          return h('button.pin-key.fn', { type: 'button', text: '\\u232b', 'aria-label': 'Backspace', onclick: function () { pin = pin.slice(0, -1); err = ''; draw(); } });
        }
        return h('button.pin-key', { type: 'button', text: k, onclick: function () { pressDigit(k); } });
      }));
      box.replaceChildren(h('div.welcome-box.glass.lens', { 'aria-label': 'App lock' },
        h('div.auth-head', null, h('h1', { text: 'Locked' }), h('span.dim', { text: (cur.name || cur.username) + ' \\u00b7 Enter your PIN' })),
        dots,
        err ? h('p.err', { style: 'text-align:center', text: err }) : null,
        pad,
        h('div.welcome-foot', null,
          h('button.link', { type: 'button', text: 'Use password', onclick: function () { passMode = true; err = ''; draw(); } }),
          h('span.grow'),
          pin.length >= 4 ? h('button.btn.small.solid', { type: 'button', text: 'Unlock', onclick: tryPin }) : null,
          h('button.link', { type: 'button', text: 'Sign out', onclick: function () {
            WP.setLocked(false); box.className = 'welcome';
            WP.notifyBridge.clear(); WP.auth.signOut(); S.switchAccount(null); WP.secBridge.applyScreenFlag(); A.reloadDrafts(); WP.welcome();
          } }))));
    }
    draw();
    if (cur.sec.bio && WP.secBridge.canBio()) setTimeout(tryBio, 120);
  };

  /* ================= Sign in & Create account ================= */
  WP.welcome = function () {
    var box = A.$('welcome'), accounts = WP.auth.list(), hasLegacy = WP.auth.hasLegacyData();
    var mode = accounts.length ? 'signin' : 'create';
    var errText = '', busy = false, wantNotify = true, importLegacy = hasLegacy;
    var vals = { name: '', user: accounts.length ? (accounts[0].displayUsername || accounts[0].username) : '', pass: '', pass2: '' };
    var restore = null;
    A.$('app').hidden = true; box.className = 'welcome'; box.hidden = false;
    A.views.today.reset(); A.views.workout.reset(); ui.hourDay = null; ui.view = 'today';

    function suggestUsername(nameStr) {
      var s = String(nameStr || '').toLowerCase().replace(/[^a-z0-9._-]+/g, '').slice(0, 20);
      return s.length >= 2 ? s : '';
    }
    function isValidBackupObj(d) {
      return !!(d && typeof d === 'object' && ((d.app === 'ambitious-planner' && d.data) || (d.profile && d.items)));
    }
    function openRestoreAccount(plainText, parsed, fname) {
      var dataObj = parsed.data || parsed;
      var prof = dataObj && dataObj.profile ? dataObj.profile : {};
      var counts = {
        items: Array.isArray(dataObj.items) ? dataObj.items.length : 0,
        goals: Array.isArray(dataObj.goals) ? dataObj.goals.length : 0,
        habits: Array.isArray(dataObj.habits) ? dataObj.habits.length : 0
      };
      var defName = String(prof.name || '').trim().slice(0, 60);
      var defUser = suggestUsername(defName);
      restore = {
        step: 'account',
        name: fname,
        plain: plainText,
        counts: counts,
        accName: defName,
        user: defUser,
        pass: '',
        pass2: '',
        wantNotify: prof.reminders !== false,
        err: '',
        busy: false
      };
      errText = '';
      draw(defName ? (defUser ? 'rpass' : 'ruser') : 'rname');
    }
    function startRestorePick() {
      if (busy || (restore && restore.busy)) return;
      errText = '';
      A.pickFile('.json,application/json', function (text, fname) {
        try {
          var d = JSON.parse(text);
          if (d && d.app === 'ambitious-planner-encrypted' && d.ct && d.iv && d.salt) {
            restore = { step: 'decrypt', name: fname, envelope: d, pass: '', err: '', busy: false };
            draw('decpass');
            return;
          }
          if (!isValidBackupObj(d)) { errText = 'That file is not a valid planner backup.'; draw(); return; }
          openRestoreAccount(text, d, fname);
        } catch (e) {
          errText = 'That file could not be read as a planner backup.';
          draw();
        }
      });
    }

    function enterAccount(acc, enableNotif, isNew, jumpAsk) {
      S.switchAccount(acc.id);
      A.reloadDrafts();
      var curProf = (S.get() && S.get().profile) || {};
      if (isNew || !curProf.setup || (!curProf.name && acc.name)) {
        S.change(function (s) {
          s.profile.setup = true;
          if (!s.profile.name && acc.name) s.profile.name = acc.name;
          if (isNew) {
            s.profile.reminders = !!enableNotif;
            s.profile.focusNotify = !!enableNotif;
          }
        }, { silent: true });
      }
      if (isNew && enableNotif) {
        WP.notifyBridge.requestPermission(function (granted) {
          if (!granted) S.change(function (s) { s.profile.reminders = false; }, { silent: true });
          WP.notifyBridge.sync();
          if (granted && window.AndroidBridge && !WP.notifyBridge.canExactAlarms()) {
            A.toast('Tip: Allow exact reminder timing in Settings > Reminders');
          }
          if (!A.$('app').hidden && ui.view === 'settings') A.render();
        });
      }
      A.begin();
      if (acc.sec && acc.sec.lock && !isNew && WP.lockScreen) WP.lockScreen();
      else if (jumpAsk) A.jumpToAsk();
    }

    function draw(focusSel) {
      if (restore && restore.step === 'decrypt') {
        var decIn = h('input.field', { type: 'password', value: restore.pass, placeholder: 'Enter backup passphrase', 'aria-label': 'Backup passphrase', maxlength: 120, 'data-fk': 'w-decpass', oninput: function () { restore.pass = this.value; } });
        var decForm = h('form.welcome-box.glass.lens', { 'aria-label': 'Unlock encrypted backup', onsubmit: function (e) {
          e.preventDefault();
          if (restore.busy) return;
          if ((restore.pass || '').length < 4) { restore.err = 'Enter the backup passphrase (min 4 characters).'; draw('decpass'); return; }
          restore.busy = true; restore.err = ''; draw();
          WP.auth.decryptBackup(restore.envelope, restore.pass).then(function (plain) {
            var d = JSON.parse(plain);
            if (!isValidBackupObj(d)) throw new Error('Invalid backup contents.');
            openRestoreAccount(plain, d, restore.name);
          }, function (err) {
            restore.busy = false; restore.err = err.message || 'Could not unlock backup.'; draw('decpass');
          });
        } },
          h('div.auth-head', null, h('h1', { text: 'Unlock backup' })),
          h('p.restore-summary', null, 'File: ', h('b', { text: restore.name })),
          h('div.auth-fields', null,
            h('label.auth-label', null, h('span', { text: 'Backup passphrase' }), decIn),
            restore.err ? h('p.err', { text: restore.err }) : null),
          h('div.welcome-foot', null,
            h('button.btn', { type: 'button', text: 'Back', disabled: restore.busy, onclick: function () { restore = null; draw(); } }),
            h('span.grow'),
            h('button.btn.solid', { type: 'submit', text: restore.busy ? 'Unlocking...' : 'Unlock backup', 'data-fk': 'w-unlockbtn', disabled: restore.busy })));
        box.replaceChildren(decForm);
        WP.glass.refresh();
        if (focusSel === 'decpass') setTimeout(function () { decIn.focus(); }, 30);
        return;
      }

      if (restore && restore.step === 'account') {
        var rNameIn = h('input.field', { type: 'text', value: restore.accName, placeholder: 'Alex', 'aria-label': 'Your first name', maxlength: 60, dir: 'auto', 'data-fk': 'w-rname', oninput: function () { restore.accName = this.value; } });
        var rUserIn = h('input.field', { type: 'text', value: restore.user, placeholder: 'alex', 'aria-label': 'Username', maxlength: 32, autocapitalize: 'none', spellcheck: 'false', 'data-fk': 'w-ruser', oninput: function () { restore.user = this.value; } });
        var rPassIn = h('input.field', { type: 'password', value: restore.pass, placeholder: 'At least 4 characters', 'aria-label': 'New password', maxlength: 120, 'data-fk': 'w-rpass', oninput: function () { restore.pass = this.value; } });
        var rPass2In = h('input.field', { type: 'password', value: restore.pass2, placeholder: 'Repeat password', 'aria-label': 'Confirm password', maxlength: 120, 'data-fk': 'w-rpass2', oninput: function () { restore.pass2 = this.value; } });
        var rNotifBtn = h('button.switch', { type: 'button', role: 'switch', 'aria-checked': String(restore.wantNotify), onclick: function () { restore.wantNotify = !restore.wantNotify; draw(); } }, h('i'), h('span', { text: 'Enable task & focus reminders' }));
        var summaryParts = [restore.counts.items + ' tasks', restore.counts.goals + ' goals', restore.counts.habits + ' habits'].join(' \\u00b7 ');
        var accForm = h('form.welcome-box.glass.lens', { 'aria-label': 'Finish restoring backup', onsubmit: function (e) {
          e.preventDefault();
          if (restore.busy) return;
          restore.err = '';
          if (restore.pass !== restore.pass2) { restore.err = 'Passwords do not match.'; draw('rpass2'); return; }
          restore.busy = true; draw();
          var snapshot = restore;
          WP.auth.createAccount({ name: snapshot.accName, username: snapshot.user, password: snapshot.pass, importLegacy: false }).then(function (acc) {
            S.switchAccount(acc.id);
            A.reloadDrafts();
            S.importText(snapshot.plain);
            enterAccount(acc, snapshot.wantNotify, true, false);
          }, function (err) {
            restore.busy = false; restore.err = err.message || 'Could not restore account.'; draw();
          });
        } },
          h('div.auth-head', null, h('h1', { text: 'Restore account' })),
          h('div.restore-summary', null, h('b', { text: restore.name }), h('div', { text: summaryParts })),
          h('div.auth-fields', null,
            h('label.auth-label', null, h('span', { text: 'First name' }), rNameIn),
            h('label.auth-label', null, h('span', { text: 'Choose username' }), rUserIn),
            h('label.auth-label', null, h('span', { text: 'Set password' }), rPassIn),
            h('label.auth-label', null, h('span', { text: 'Confirm password' }), rPass2In),
            rNotifBtn,
            restore.err ? h('p.err', { text: restore.err }) : null),
          h('div.welcome-foot', null,
            h('button.btn', { type: 'button', text: 'Back', disabled: restore.busy, onclick: function () { restore = null; draw(); } }),
            h('span.grow'),
            h('button.btn.solid', { type: 'submit', text: restore.busy ? 'Restoring...' : 'Restore & open', 'data-fk': 'w-rsubmit', disabled: restore.busy })));
        box.replaceChildren(accForm);
        WP.glass.refresh();
        var rTarget = focusSel === 'rpass' ? rPassIn : focusSel === 'rpass2' ? rPass2In : focusSel === 'ruser' ? rUserIn : focusSel === 'rname' ? rNameIn : null;
        if (rTarget) setTimeout(function () { rTarget.focus(); }, 30);
        return;
      }

      var nameIn = h('input.field', { type: 'text', value: vals.name, placeholder: 'Alex', 'aria-label': 'Your first name', maxlength: 60, autocomplete: 'given-name', dir: 'auto', oninput: function () { vals.name = this.value; } });
      var userIn = h('input.field', { type: 'text', value: vals.user, placeholder: 'alex', 'aria-label': 'Username', maxlength: 32, autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false', oninput: function () { vals.user = this.value; } });
      var passIn = h('input.field', { type: 'password', value: vals.pass, placeholder: mode === 'create' ? 'At least 4 characters' : 'Your password', 'aria-label': 'Password', maxlength: 120, autocomplete: mode === 'create' ? 'new-password' : 'current-password', oninput: function () { vals.pass = this.value; } });
      var pass2In = mode === 'create' ? h('input.field', { type: 'password', value: vals.pass2, placeholder: 'Repeat password', 'aria-label': 'Confirm password', maxlength: 120, autocomplete: 'new-password', oninput: function () { vals.pass2 = this.value; } }) : null;

      var chips = mode === 'signin' && accounts.length ? h('div.auth-chips', { 'aria-label': 'Saved accounts' }, accounts.map(function (a) {
        var u = a.displayUsername || a.username;
        return h('button.chip', { type: 'button', 'aria-pressed': String(vals.user.trim().toLowerCase() === a.username), onclick: function () {
          vals.user = u; vals.pass = ''; errText = ''; draw('pass');
        } }, h('b', { text: a.name || u }), h('span.dim', { text: '@' + u }));
      })) : null;

      var notifyToggle = mode === 'create' ? h('button.switch', { type: 'button', role: 'switch', 'aria-checked': String(wantNotify), onclick: function () { wantNotify = !wantNotify; draw(); } }, h('i'), h('span', { text: 'Enable task & focus reminders' })) : null;
      var legCheck = mode === 'create' && hasLegacy ? h('label.auth-check', null, h('input', { type: 'checkbox', checked: importLegacy, onchange: function () { importLegacy = this.checked; } }), h('span', { text: 'Import existing planner data on this device' })) : null;

      var form = h('form.welcome-box.glass.lens', { 'aria-label': mode === 'signin' ? 'Sign in' : 'Create account', onsubmit: function (e) {
        e.preventDefault();
        if (busy) return;
        errText = '';
        if (mode === 'create') {
          if (vals.pass !== vals.pass2) { errText = 'Passwords do not match.'; draw('pass2'); return; }
          busy = true; draw();
          WP.auth.createAccount({ name: vals.name, username: vals.user, password: vals.pass, importLegacy: importLegacy }).then(function (acc) {
            busy = false;
            enterAccount(acc, wantNotify, true, true);
          }, function (err) {
            busy = false; errText = err.message || 'Could not create account.'; draw();
          });
        } else {
          busy = true; draw();
          WP.auth.signIn(vals.user, vals.pass).then(function (acc) {
            busy = false;
            enterAccount(acc, false, false, false);
          }, function (err) {
            busy = false; errText = err.message || 'Could not sign in.'; draw('pass');
          });
        }
      } },
        h('div.auth-head', null,
          h('div.auth-brand', null,
            h('img.auth-logo', { src: '${ARK_LOGO_URI}', alt: '', width: 35, height: 35 }),
            h('h1', { text: mode === 'signin' ? 'Sign in' : 'Create account' })),
          seg('Account action', [['signin', 'Sign in'], ['create', 'Create account']], mode, function (m) {
            mode = m; errText = ''; vals.pass = ''; vals.pass2 = '';
            if (m === 'create') vals.user = '';
            else if (!vals.user && accounts.length) vals.user = accounts[0].displayUsername || accounts[0].username;
            draw(m === 'create' ? 'name' : (vals.user ? 'pass' : 'user'));
          })),
        chips,
        h('div.auth-fields', null,
          mode === 'create' ? h('label.auth-label', null, h('span', { text: 'First name' }), nameIn) : null,
          h('label.auth-label', null, h('span', { text: 'Username' }), userIn),
          h('label.auth-label', null, h('span', { text: 'Password' }), passIn),
          pass2In ? h('label.auth-label', null, h('span', { text: 'Confirm password' }), pass2In) : null,
          notifyToggle,
          legCheck,
          errText ? h('p.err', { text: errText }) : null),
        h('div.welcome-foot', null,
          h('span.dim', { text: 'Cloud synced \\u00b7 Encrypted on device' }),
          h('span.grow'),
          h('button.btn.solid', { type: 'submit', text: busy ? 'Please wait...' : (mode === 'signin' ? 'Sign in' : 'Create account'), disabled: busy })),
        h('div.welcome-restore', null,
          h('span.dim', { text: 'Have a backup file?' }),
          h('button.btn.small', { type: 'button', text: 'Restore from backup', 'data-fk': 'w-restore', onclick: startRestorePick })),
        !window.AndroidBridge ? h('div.welcome-restore', null,
          h('span.dim', { text: 'Android app & release notes' }),
          h('a.btn.small', { href: './', text: 'Releases & APK' })) : null);

      box.replaceChildren(form);
      WP.glass.refresh();
      var target = focusSel === 'pass' ? passIn : focusSel === 'pass2' ? pass2In : focusSel === 'user' ? userIn : focusSel === 'name' ? nameIn : null;
      if (target) setTimeout(function () { target.focus(); }, 30);
    }

    draw(mode === 'create' ? 'name' : (vals.user ? 'pass' : 'user'));
  };`;

html = replaceExact(html, OLD_WELCOME, NEW_WELCOME, 'WP.lockScreen and WP.welcome auth UI');

fs.mkdirSync(path.dirname(OUT_HTML), { recursive: true });
fs.writeFileSync(OUT_HTML, html, 'utf8');
fs.mkdirSync(path.dirname(OUT_WEB_APP), { recursive: true });
fs.writeFileSync(OUT_WEB_APP, html, 'utf8');

console.log('Built web bundle:', OUT_HTML);
console.log('Built web app copy:', OUT_WEB_APP);
console.log('Size (bytes):', fs.statSync(OUT_HTML).size);
