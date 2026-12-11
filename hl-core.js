/* hl-core.js — runs once in the shell (index.html) before any screen.
   1) data migrations  2) release version guard  3) error reporting  4) login + server sync
   Screens keep reading/writing localStorage; this file is the only place that talks to the server. */
(function () {
  'use strict';
  var W = window, LS, SS;
  try { LS = W.localStorage; SS = W.sessionStorage; } catch (e) { return; }
  var HL = W.HL = { ver: '20261211.0149-3ee0f3e', channel: 'test', cfg: {"supabaseUrl": "https://ycjnjjcmnxwsgclllzch.supabase.co", "anonKey": "sb_publishable_e3pnBpIximPrgJNMuiTjOg_QTMkgUlM", "authEnabled": true} };
  /* store build: the app inside Google Play (TWA) or the App Store (Capacitor) hides class sales and outside-payment links */
  try { var st = new URLSearchParams(W.location.search).get('store'); if (st === 'android' || st === 'ios') LS.setItem('yoolmi-store', st); else if (st === 'web') LS.removeItem('yoolmi-store'); else if (/^android-app:\/\//.test(document.referrer || '')) LS.setItem('yoolmi-store', 'android'); else if (W.Capacitor && W.Capacitor.isNativePlatform && W.Capacitor.isNativePlatform()) LS.setItem('yoolmi-store', (W.Capacitor.getPlatform && W.Capacitor.getPlatform()) || 'ios'); } catch (e) {}
  try { HL.store = LS.getItem('yoolmi-store') || ''; } catch (e) { HL.store = ''; }
  /* public app settings (app_config, readable without sign-in), cached for an hour */
  HL.config = function (key) {
    var c = HL.cfg; if (!c || !c.supabaseUrl || !c.anonKey || !W.fetch) return Promise.resolve(null);
    var ck = 'hl-cfg-' + key;
    try { var v0 = JSON.parse(W.sessionStorage.getItem(ck) || 'null'); if (v0 && Date.now() - v0.t < 3600000) return Promise.resolve(v0.v); } catch (e) {}
    return W.fetch(c.supabaseUrl + '/rest/v1/app_config?select=value&key=eq.' + encodeURIComponent(key), { headers: { apikey: c.anonKey } })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (a) { var v = a && a[0] ? a[0].value : null; try { W.sessionStorage.setItem(ck, JSON.stringify({ t: Date.now(), v: v })); } catch (e) {} return v; })
      .catch(function () { return null; });
  };

  /* ---------- 1) data migrations ----------
     Baseline is yoolmi-data-v=6. Add a step here whenever a stored value changes shape.
     Never delete user data in a step; rename/convert instead. Each step must be idempotent. */
  var LATEST = 6;
  var STEPS = {
    // 7: function (ls) { /* example: ls.setItem('new-key', convert(ls.getItem('old-key'))); */ },
  };
  function migrate() {
    var hasData = false;
    for (var i = 0; i < LS.length; i++) { if ((LS.key(i) || '').indexOf('yoolmi-') === 0) { hasData = true; break; } }
    var cur = Number(LS.getItem('yoolmi-data-v')) || 0;
    if (!hasData) return;                    // fresh install: screens set up their own defaults
    if (cur < 6) return;                     // pre-6 data is reset by the screens' legacy guard
    for (var v = cur + 1; v <= LATEST; v++) {
      if (STEPS[v]) { try { STEPS[v](LS); } catch (e) { report('migrate ' + v + ': ' + e.message, 'core'); return; } }
      LS.setItem('yoolmi-data-v', String(v));
    }
  }

  /* ---------- 3) error reporting (only for signed-in users, max 10 per session) ---------- */
  var errQ = [], errN = 0;
  function report(msg, page) {
    msg = String(msg || '').slice(0, 500);
    if (!msg || errN >= 10) return;
    errN++; errQ.push({ msg: msg, page: page || '' });
    flushErr();
  }
  function flushErr() {
    if (!sb || !user || !errQ.length) return;
    var q = errQ.splice(0);
    q.forEach(function (x) { sb.rpc('log_client_error', { p_ver: HL.ver, p_page: x.page, p_msg: x.msg }).then(function () {}, function () {}); });
  }
  W.addEventListener('error', function (e) { report((e && e.message) || 'error', 'shell'); });
  W.addEventListener('unhandledrejection', function (e) { report('rejection: ' + ((e && e.reason && e.reason.message) || e.reason), 'shell'); });
  HL.report = report;

  /* ---------- 2) release version guard: shell and screens must come from the same build ---------- */
  var seenDocs = [];
  function watchFrame() {
    var f0 = document.getElementById('hl-f');
    if (!f0) { setTimeout(watchFrame, 200); return; }
    window.__hlOnNewFrame = function (fr) { attachFrame(fr); };
    attachFrame(f0);
  }
  function attachFrame(f) {
    var onFrame = function () {
      var d, cw, name = '';
      try { d = f.contentDocument; cw = f.contentWindow; name = cw.location.pathname.split('/').pop(); } catch (e) { return; }
      if (seenDocs.indexOf(d) >= 0) return; seenDocs.push(d); if (seenDocs.length > 12) seenDocs.shift();
      if (!/\.dc\.html$/.test(name)) return;
      var m = d && d.querySelector('meta[name="hl-ver"]'), v = m ? m.getAttribute('content') : '';
      if (v && v !== HL.ver) {
        var k = 'hl-vfix-' + HL.ver + '-' + v;
        if (!SS.getItem(k)) {
          SS.setItem(k, '1');
          var done = function () { try { SS.setItem('hl-quick', '1'); } catch (e) {} location.reload(); };
          try { navigator.serviceWorker.getRegistration().then(function (r) { return r && r.update(); }).then(done, done); } catch (e) { done(); }
          return;
        }
        report('version mismatch shell ' + HL.ver + ' screen ' + v, name);
      }
      try {
        cw.addEventListener('error', function (e) { report((e && e.message) || 'error', name); });
        var ce = cw.console.error;
        cw.console.error = function () {
          try { var s = Array.prototype.join.call(arguments, ' '); if (/FAILED|TypeError|ReferenceError|SyntaxError/.test(s)) report(s, name); } catch (x) {}
          return ce.apply(this, arguments);
        };
      } catch (e) {}
      if (AUTH.enabled) {
        try {
          cw.YM = {
            deleteAccount: function () { return AUTH.deleteAccount().then(function () { return { ok: true }; }, function (e) { report('delete: ' + (e && e.message), name); return { ok: false }; }); },
            logout: function () { AUTH.signOut(); },
            memberCode: function () { return AUTH.memberCode(); },
            account: function () { var u = AUTH.user(); if (!u) return null; var m = u.user_metadata || {}; return { email: u.email || '', name: m.full_name || m.name || '', pic: m.avatar_url || m.picture || '' }; },
            meet: function (cls) { return AUTH.meet(cls); },
            cafe: function (fn, args) { return AUTH.cafe(fn, args); }
          };
        } catch (e) {}
      }
      if (pendingReload) { pendingReload = false; }
    };
    f.addEventListener('load', onFrame);
    /* the frame may already have loaded before this ran (fast cached start) */
    try { var d0 = f.contentDocument; if (d0 && d0.readyState === 'complete' && /\.dc\.html$/.test(f.contentWindow.location.pathname)) onFrame(); } catch (e) {}
  }

  /* ---------- 4) login + server sync ---------- */
  var sb = null, user = null, pendingReload = false, lastSent = '', pushing = false, timer = 0;
  var DEVICE = /^(yoolmi-(bgm|sfx|plant-anim|open-|platform|intro-try|rm-last|data-v|reco-pos|reco-hide|tw-pos|tw-dur|tw-hide|last-seen|g3in|vk-run|ic-say|report-now|goal-u-))/;  /* per-device keys: never uploaded, never wiped by a server state */
  function snapshot() {
    var o = {};
    for (var i = 0; i < LS.length; i++) {
      var k = LS.key(i) || '';
      if (k.indexOf('yoolmi-') !== 0 || DEVICE.test(k)) continue;
      o[k] = LS.getItem(k);
    }
    return o;
  }
  function applyState(state) {
    var keep = {};
    for (var i = 0; i < LS.length; i++) { var k = LS.key(i) || ''; if (k.indexOf('yoolmi-') === 0 && !DEVICE.test(k)) keep[k] = 1; }
    Object.keys(keep).forEach(function (k) { LS.removeItem(k); });
    Object.keys(state || {}).forEach(function (k) { if (k.indexOf('yoolmi-') === 0 && !DEVICE.test(k) && typeof state[k] === 'string') LS.setItem(k, state[k]); });
    LS.setItem('yoolmi-data-v', String(LATEST));
  }
  /* class from the student's enrollment (LH/SS/GE): the app opens at that level by itself (owner 2026-12-05) */
  function applyClass(r) {
    try {
      var LV = { LH: 0, SS: 1, GE: 2 }, best = -1;
      (r.enrollments || []).forEach(function (e) { if (e && e.status === 'active' && LV[e['class']] != null) best = Math.max(best, LV[e['class']]); });
      if (best < 0) return;
      var cur = null; try { cur = JSON.parse(LS.getItem('yoolmi-level') || 'null'); } catch (x) {}
      if (!cur || !(cur.level >= best)) LS.setItem('yoolmi-level', JSON.stringify({ level: best, place: Math.max(best, (cur && cur.place) || 0) }));
      LS.setItem('yoolmi-enr-cls', ['LH', 'SS', 'GE'][best]);
    } catch (e) {}
  }
  function applyAuthority(r) {
    if (typeof r.carrots === 'number') LS.setItem('yoolmi-coins', String(r.carrots));
    if (typeof r.paid === 'boolean') LS.setItem('yoolmi-paid', r.paid ? '1' : '0');
    applyClass(r);
  }
  function frameShown() { var f = document.getElementById('hl-f'); return !!(f && f.getAttribute('src')); }
  function reloadFrame() { try { window.__hlDropCache && window.__hlDropCache(); } catch (e) {} var f = document.getElementById('hl-f'); try { if (f && f.contentWindow) f.contentWindow.location.reload(); } catch (e) {} }

  function pull() {
    return sb.rpc('get_my_state').then(function (res) {
      if (res.error) throw res.error;
      var r = res.data || {};
      var mine = LS.getItem('hl-sync-uid') === user.id;
      var localAt = Number(LS.getItem('hl-sync-at')) || 0;
      var serverAt = r.state_at ? Date.parse(r.state_at) : 0;
      var changed = false;
      if (r.state && (!mine || serverAt > localAt)) { applyState(r.state); changed = true; }
      if (!LS.getItem('yoolmi-auth')) {  /* owner 2026-12-11: 로그인돼 있는데 서버 기록에 로그인 표시가 없으면(초기화 등) 다시 로그인 버튼이 뜨지 않게 */
        LS.setItem('yoolmi-auth', JSON.stringify({ prov: (user.app_metadata && user.app_metadata.provider) || 'google', at: Date.now(), done: false }));
        changed = true;
      }
      if (r.state) applyAuthority(r);
      else { if (typeof r.paid === 'boolean') LS.setItem('yoolmi-paid', r.paid ? '1' : '0'); applyClass(r); }  // first sync: upload this device's carrots, server decides
      LS.setItem('hl-sync-uid', user.id);
      if (serverAt) LS.setItem('hl-sync-at', String(serverAt));
      lastSent = r.state ? JSON.stringify(snapshot()) : '';
      if (changed && frameShown()) reloadFrame();
      flushErr();
    });
  }
  function push(force) {
    if (!sb || !user || pushing) return;
    if (LS.getItem('hl-sync-uid') !== user.id) return;
    var snap = snapshot(), js = JSON.stringify(snap);
    if (!force && js === lastSent) return;
    pushing = true;
    sb.rpc('save_state', { p_data: snap, p_client_ver: HL.ver }).then(function (res) {
      pushing = false;
      if (res.error) { report('save_state: ' + res.error.message, 'core'); return; }
      var r = res.data || {};
      lastSent = js;
      if (r.state_at) LS.setItem('hl-sync-at', String(Date.parse(r.state_at)));
      var before = LS.getItem('yoolmi-coins');
      applyAuthority(r);
      if (before !== LS.getItem('yoolmi-coins')) lastSent = '';
    }, function (e) { pushing = false; });
  }
  function startSync() {
    clearInterval(timer);
    timer = setInterval(function () { push(false); }, 15000);
    document.addEventListener('visibilitychange', function () { if (document.hidden) push(false); else if (user) pull().catch(function () {}); });
    W.addEventListener('pagehide', function () { push(false); });
  }

  var AUTH = W.__hlAuth = {
    enabled: false,
    user: function () { return user; },
    memberCode: function () { return user ? user.id.slice(0, 8).toUpperCase() : ''; },
    signIn: function (provider) {
      if (!sb) return Promise.reject(new Error('auth off'));
      var back = location.origin + location.pathname;
      return sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: back } });
    },
    signOut: function () {
      var fin = function () { applyState({}); LS.removeItem('hl-sync-uid'); LS.removeItem('hl-sync-at'); location.replace(location.pathname); };
      if (!sb) { fin(); return Promise.resolve(); }
      push(true);
      return sb.auth.signOut().then(fin, fin);
    },
    /* class Meet link: the server hands it out only to an enrolled student, from 5 minutes before class */
    meet: function (cls) {
      if (!sb || !user) return Promise.resolve({ state: 'login' });
      return sb.rpc('my_meet_link', { p_class: cls }).then(function (res) { return res.error ? { state: 'error' } : (res.data || { state: 'error' }); }, function () { return { state: 'error' }; });
    },
    /* 우리 반 (cafe): only these server functions, only for a signed-in student */
    cafe: function (fn, args) {
      var OK = { cafe_profile_save: 1, cafe_add_correct: 1, cafe_heart: 1, cafe_class_street: 1, cafe_class_week: 1 };
      if (!OK[fn]) return Promise.resolve({ state: 'error' });
      if (!sb || !user) return Promise.resolve({ state: 'login' });
      return sb.rpc(fn, args || {}).then(function (res) { return res.error ? { state: 'error' } : (res.data || { state: 'error' }); }, function () { return { state: 'error' }; });
    },
    deleteAccount: function () {
      if (!sb || !user) return Promise.reject(new Error('not signed in'));
      return sb.rpc('delete_my_account').then(function (res) {
        if (res.error) throw res.error;
        return sb.auth.signOut().catch(function () {}).then(function () {
          applyState({}); LS.removeItem('hl-sync-uid'); LS.removeItem('hl-sync-at'); LS.removeItem('yoolmi-auth');
          location.replace(location.pathname);
        });
      });
    }
  };

  function loadSdk(cb) {
    var s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
    s.integrity = HL.cfg.sdkIntegrity || '';
    if (!s.integrity) s.removeAttribute('integrity');
    s.crossOrigin = 'anonymous';
    s.onload = cb; s.onerror = function () { report('supabase sdk load failed', 'core'); };
    document.head.appendChild(s);
  }
  function initAuth() {
    var c = HL.cfg;
    if (!c || !c.supabaseUrl || !c.anonKey || !c.authEnabled) return;
    AUTH.enabled = true;
    var qs = new URLSearchParams(location.search), code = qs.get('code');
    if (code) { qs.delete('code'); history.replaceState(null, '', location.pathname + (qs.toString() ? '?' + qs : '') + location.hash); }
    loadSdk(function () {
      sb = W.supabase.createClient(c.supabaseUrl, c.anonKey, { auth: { flowType: 'pkce', detectSessionInUrl: false, persistSession: true, storageKey: 'hl-auth' } });
      var go = function () {
        sb.auth.getSession().then(function (r) {
          var s = r.data && r.data.session;
          if (!s) return;
          user = s.user;
          pull().then(startSync, function (e) { report('pull: ' + (e && e.message), 'core'); startSync(); });
        });
      };
      if (code) sb.auth.exchangeCodeForSession(code).then(go, function (e) { report('oauth: ' + e.message, 'core'); go(); });
      else go();
    });
  }

  try { migrate(); } catch (e) {}
  watchFrame();
  try { initAuth(); } catch (e) { report('init: ' + e.message, 'core'); }

  /* look for a new version whenever the app comes back to the screen (and every 10 minutes while open) */
  try { var upd = function () { try { navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.update(); }).catch(function () {}); } catch (e) {} }; document.addEventListener('visibilitychange', function () { if (!document.hidden) upd(); }); setInterval(upd, 600000); } catch (e) {}
})();
