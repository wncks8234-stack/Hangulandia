/* hl-core.js — runs once in the shell (index.html) before any screen.
   1) data migrations  2) release version guard  3) error reporting  4) login + server sync
   Screens keep reading/writing localStorage; this file is the only place that talks to the server. */
(function(){var W=window;if(W.__hlD)return;var TZ={"AR": "America/Argentina/Buenos_Aires", "BO": "America/La_Paz", "CL": "America/Santiago", "CO": "America/Bogota", "CR": "America/Costa_Rica", "CU": "America/Havana", "EC": "America/Guayaquil", "SV": "America/El_Salvador", "ES": "Europe/Madrid", "US": "America/New_York", "GT": "America/Guatemala", "HN": "America/Tegucigalpa", "MX": "America/Mexico_City", "NI": "America/Managua", "PA": "America/Panama", "PY": "America/Asuncion", "PE": "America/Lima", "PR": "America/Puerto_Rico", "DO": "America/Santo_Domingo", "UY": "America/Montevideo", "VE": "America/Caracas", "KR": "Asia/Seoul"};var C={k:-1,v:0};W.__hlD=function(ts){var t=ts||Date.now(),mk=ts?-2:Math.floor(t/60000);if(mk===C.k)return new Date(C.v);var y=0,m=0,d=0;try{var c=JSON.parse(localStorage.getItem('yoolmi-country')||'null'),tz=c&&TZ[c];if(tz){var P={};new Intl.DateTimeFormat('en-US',{timeZone:tz,year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date(t)).forEach(function(x){P[x.type]=x.value});y=+P.year;m=+P.month;d=+P.day}}catch(e){}if(!y){var o=new Date(t);y=o.getFullYear();m=o.getMonth()+1;d=o.getDate()}var v=Date.UTC(y,m-1,d,12);if(mk>=0){C.k=mk;C.v=v}return new Date(v)};W.__hlDk=function(){var z=W.__hlD();return z.getUTCFullYear()*10000+(z.getUTCMonth()+1)*100+z.getUTCDate()};/* owner 2026-12-20: 퀴즈 하트 저절로 채우기 — 처음 양보다 적을 때만, iv마다 1개, 하루 mx개까지 */W.__hlHpCfg={iv:3*3600000,mx:2};W.__hlHpTick=function(H,q,now){now=now||Date.now();var G=W.__hlHpCfg,a=H.a||0,L=H.b+q+(H.r||0)-H.u+a,ch=false;if(L>=H.b||a>=G.mx){if(H.t){H.t=0;ch=true}return ch}if(!H.t||H.t>now){H.t=now;return true}var k=Math.floor((now-H.t)/G.iv);if(k>0){var ad=Math.min(k,G.mx-a,H.b-L);H.a=a+ad;H.t+=ad*G.iv;L+=ad;if(L>=H.b||H.a>=G.mx)H.t=0;ch=true}return ch};W.__hlHpNext=function(H){if(!H||!H.t)return 0;return Math.max(0,H.t+W.__hlHpCfg.iv-Date.now())};})();
(function () {
  'use strict';
  var W = window, LS, SS;
  try { LS = W.localStorage; SS = W.sessionStorage; } catch (e) { return; }
  var HL = W.HL = { ver: '20270102.0603-752b597', channel: 'test', cfg: {"supabaseUrl": "https://ycjnjjcmnxwsgclllzch.supabase.co", "anonKey": "sb_publishable_e3pnBpIximPrgJNMuiTjOg_QTMkgUlM", "authEnabled": true} };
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

  /* ---------- 공지 (2026-12-26 율미): 관리자 화면에서 켜면 맨 위에 한 줄. 로그인 없이 읽음. x로 닫으면 그 공지는 이 기기에서 다시 안 보임 ---------- */
  (function () {
    var N = null, t0 = 0;
    var ko = function () { return (LS.getItem('yoolmi-lang') || '') === 'ko'; };
    function draw() {
      try {
        var el = document.getElementById('hl-ntc'), f = document.getElementById('hl-f'), src = (f && f.getAttribute('src')) || '';
        var on = N && N.on === true && N.id && LS.getItem('hl-notice-x') !== N.id && !/Cafe/.test(src), tx = on ? (ko() ? N.ko : N.es) : '';   /* 카페는 화면을 가로로 돌려 쓰므로 나온 뒤에 */
        if (!tx) { if (el) el.remove(); return; }
        if (!el) {
          el = document.createElement('div'); el.id = 'hl-ntc'; el.setAttribute('role', 'status');
          el.style.cssText = "position:fixed;left:0;right:0;top:0;z-index:2147483000;display:flex;align-items:center;background:#FFF1C9;color:#4A3626;padding:calc(6px + env(safe-area-inset-top)) 4px 6px 18px;font:15px/1.4 'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;word-break:keep-all";
          var p = document.createElement('p'); p.style.cssText = 'margin:0;flex:1;text-align:center'; el.appendChild(p);
          var b = document.createElement('button'); b.textContent = '\u00d7'; b.style.cssText = 'flex:none;width:44px;height:44px;border:0;background:none;color:inherit;font:22px/1 sans-serif;cursor:pointer';
          b.addEventListener('click', function () { try { LS.setItem('hl-notice-x', N && N.id || ''); } catch (e) {} draw(); }); el.appendChild(b);
          (document.body || document.documentElement).appendChild(el);
        }
        el.lang = ko() ? 'ko' : 'es'; el.lastChild.setAttribute('aria-label', ko() ? '닫기' : 'Cerrar'); if (el.firstChild.textContent !== tx) el.firstChild.textContent = tx;
      } catch (e) {}
    }
    function load() {
      draw();
      var c = HL.cfg; if (!c || !c.supabaseUrl || !c.anonKey || !W.fetch || document.hidden || Date.now() - t0 < 290000) return;
      t0 = Date.now();
      W.fetch(c.supabaseUrl + '/rest/v1/app_config?select=value&key=eq.notice', { headers: { apikey: c.anonKey }, cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; }).then(function (a) { if (a) { N = a[0] ? a[0].value : null; draw(); } }).catch(function () { t0 = 0; });
    }
    HL.notice = load;
    setTimeout(load, 1500); setInterval(load, 15000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) load(); });
  })();

  /* ---------- 1) data migrations ----------
     Baseline is yoolmi-data-v=6. Add a step here whenever a stored value changes shape.
     Never delete user data in a step; rename/convert instead. Each step must be idempotent. */
  var LATEST = 7;
  /* 7 (2026-12-22): four words renamed (spacing/spelling). Records keep working: every stored value that holds the old word as a whole JSON string
     gets the new one. Word ids like "ckE-vw다음날" are not whole strings and stay as they are (the quiz keeps those ids). Safe to run twice. */
  var WREN = { '안되다': '안 되다', '다음날': '다음 날', '큰소리': '큰 소리', '가디건': '카디건' };
  function renameWords(ls) {
    var ks = [];
    for (var i = 0; i < ls.length; i++) { var k = ls.key(i) || ''; if (k.indexOf('yoolmi-') === 0) ks.push(k); }
    ks.forEach(function (k) {
      var v = ls.getItem(k); if (v == null) return; var nv = v;
      Object.keys(WREN).forEach(function (o) { if (nv.indexOf(o) >= 0) nv = nv.split('"' + o + '"').join('"' + WREN[o] + '"'); });
      if (nv !== v) ls.setItem(k, nv);
    });
  }
  var STEPS = {
    7: renameWords,
  };
  function migrate() {
    var hasData = false;
    for (var i = 0; i < LS.length; i++) { if ((LS.key(i) || '').indexOf('yoolmi-') === 0) { hasData = true; break; } }
    var cur = Number(LS.getItem('yoolmi-data-v')) || 0;
    if (!hasData) { LS.setItem('yoolmi-data-v', String(LATEST)); return; }  // fresh install: mark as current so the screens' legacy guard never wipes a sign-in that arrives first (QA 2026-12-22)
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
    if (!msg || errN >= 10 || /ResizeObserver loop/.test(msg)) return;
    errN++; errQ.push({ msg: msg, page: page || '' });
    flushErr();
  }
  /* owner 2026-12-15: tablet sign-in failed with nothing on the server -> keep each sign-in step on the device, send it after a sign-in works */
  function trail(step) {
    try { var a = JSON.parse(LS.getItem('hl-auth-trail') || '[]'); a.push(new Date().toISOString().slice(5, 19) + ' ' + step); LS.setItem('hl-auth-trail', JSON.stringify(a.slice(-12))); } catch (e) {}
    /* the step also goes out as a plain request (shows only in the server's request log, nothing is stored) so a failed sign-in can be followed */
    try { var c = HL.cfg; if (c && c.supabaseUrl && c.anonKey) fetch(c.supabaseUrl + '/auth/v1/health?apikey=' + encodeURIComponent(c.anonKey) + '&hl=' + encodeURIComponent((HL.ver + ' ' + step).slice(0, 160)), { mode: 'no-cors', cache: 'no-store', keepalive: true }).catch(function () {}); } catch (e) {}
  }
  function flushTrail() {
    try { var a = LS.getItem('hl-auth-trail'); if (a && a.length > 2) { report('auth trail: ' + a, 'auth'); LS.removeItem('hl-auth-trail'); } } catch (e) {}
  }
  function authFail(why) {
    trail('fail ' + why);
    try {
      var d = document, b = d.getElementById('hl-auth-msg'); if (b) b.remove();
      var es = LS.getItem('yoolmi-lang') === 'es';
      b = d.createElement('div'); b.id = 'hl-auth-msg'; b.setAttribute('role', 'alert');
      b.style.cssText = 'position:fixed;left:50%;top:max(14px,env(safe-area-inset-top));transform:translateX(-50%);z-index:99;background:#5E4A3A;color:#fff;font:700 14px/1.4 Noto Sans KR,sans-serif;padding:11px 18px;border-radius:14px;max-width:86vw;text-align:center';
      b.textContent = es ? 'No se pudo iniciar sesión. Inténtalo otra vez.' : '로그인이 끝나지 않았어요. 한 번 더 눌러 주세요.';
      b.onclick = function () { b.remove(); };
      (d.body || d.documentElement).appendChild(b); setTimeout(function () { try { b.remove(); } catch (e) {} }, 7000);
    } catch (e) {}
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
          var done = function () { if (W.__hlAuthBusy || (W.__hlLeaving && Date.now() - W.__hlLeaving < 120000)) { setTimeout(done, 500); return; } try { /* owner 2026-12-24: 앱을 새로 켰을 때 업데이트로 다시 읽어도 시작 화면은 그대로 보여 줌(전엔 시작 화면이 건너뛰어졌음) */ var sp = document.getElementById('hl-sp'); if (W.__hlTP && !(sp && (sp.classList.contains('in') || sp.classList.contains('out')))) SS.setItem('hl-sp-tap', '1'); else if (sp && !sp.classList.contains('in') && !sp.classList.contains('out') && !W.__hlQK) SS.setItem('hl-sp-left', String(Math.round(Math.max(0, 5300 - performance.now())))); else SS.setItem('hl-quick', '1'); } catch (e) {} location.reload(); };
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
            resetApp: function () { return AUTH.resetApp().then(function () { return { ok: true }; }, function (e) { report('app reset: ' + (e && e.message), name); return { ok: false }; }); },
            recheck: function () { return AUTH.recheck(); },
            deleteAccount: function () { return AUTH.deleteAccount().then(function () { return { ok: true }; }, function (e) { report('delete: ' + (e && e.message), name); return { ok: false }; }); },
            logout: function () { AUTH.signOut(); },
            memberCode: function () { return AUTH.memberCode(); },
            account: function () { var u = AUTH.user(); if (!u) return null; var m = u.user_metadata || {}; return { email: u.email || '', name: m.full_name || m.name || '', pic: m.avatar_url || m.picture || '' }; },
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

  /* ---------- 4) login + server sync ----------
     2026-12-13 v2: only the keys that changed since the last sync are sent (save_state_v2).
     If another phone saved in between, the server merges (progress keys grow, other keys: newest wins)
     and sends the merged state back. Carrots travel as "how much this phone changed them".
     No polling timer: a screen's localStorage write fires a 'storage' event here, and we save
     at most once per 20 s, plus when the app is hidden or closed (battery). */
  var sb = null, user = null, pendingReload = false, pushing = null, dirtyT = 0;
  var DEVICE = /^(yoolmi-(app-max|bgm|sfx|plant-anim|open-|platform|intro-try|rm-last|data-v|reco-pos|reco-hide|tw-pos|tw-dur|tw-hide|last-seen|g3in|vk-run|ic-say|report-now|goal-u-|tsn-geo|tsn-y|lparts|devid|horn-|trek-to$|rt-(?!(?:so|da)\d+$)|trip-rcv|onb-at-|store))/;  /* per-device keys: never uploaded, never wiped by a server state */
  /* 2026-12-30 사장님: 에피소드를 마친 기록(yoolmi-trek-…)은 계정에 저장(전에는 폰에만 남아 폰을 바꾸면 사라짐). trek-to(길 안내 자리)만 이 폰에. 무전을 마친 표시(yoolmi-rt-so1 …)도 계정에(11:28 사장님), 글자로 보기 · 울린 목록(rt-text · rt-rung)은 이 폰에만 */
  var PROT = { 'yoolmi-coins': 1, 'yoolmi-paid': 1, 'yoolmi-pay': 1, 'yoolmi-chat-ban': 1, 'yoolmi-chat-strike': 1 };  /* the server decides these */
  function snapshot() {
    var o = {};
    for (var i = 0; i < LS.length; i++) {
      var k = LS.key(i) || '';
      if (k.indexOf('yoolmi-') !== 0 || DEVICE.test(k)) continue;
      o[k] = LS.getItem(k);
    }
    return o;
  }
  function strip(st) { var o = {}; Object.keys(st || {}).forEach(function (k) { if (k.indexOf('yoolmi-') === 0 && !PROT[k] && typeof st[k] === 'string') o[k] = st[k]; }); return o; }
  function getBase() { try { return JSON.parse(LS.getItem('hl-sync-base') || 'null'); } catch (e) { return null; } }
  function setBase(o) { try { LS.setItem('hl-sync-base', JSON.stringify(o || {})); } catch (e) {} }
  function coinsNow() { return parseInt(LS.getItem('yoolmi-coins') || '0', 10) || 0; }
  function coinsBase() { var v = LS.getItem('hl-sync-coins'); return v == null ? null : (parseInt(v, 10) || 0); }
  function setCoins(server, extra) { LS.setItem('yoolmi-coins', String(Math.max(0, server + (extra || 0)))); LS.setItem('hl-sync-coins', String(server)); }
  /* 2026-12-21: 당근 코인(카페 코인)도 지갑(wallets.cafe_coins)에서. 앱의 값은 'yoolmi-cafe' 안 coins, 서버에는 바뀐 양만 보냄 */
  function cafeObj() { try { var o = JSON.parse(LS.getItem('yoolmi-cafe') || 'null'); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } }
  function cafeNow() { var o = cafeObj(); return o ? (parseInt(o.coins, 10) || 0) : null; }
  function cafeBase() { var v = LS.getItem('hl-sync-cafe'); return v == null ? null : (parseInt(v, 10) || 0); }
  function cafeDelta() { var n = cafeNow(), b = cafeBase(); return (n == null || b == null) ? 0 : n - b; }
  function setCafe(server, extra) {
    if (typeof server !== 'number') return false;
    LS.setItem('hl-sync-cafe', String(server));
    var o = cafeObj(); if (!o) return false;
    var v = Math.max(0, server + (extra || 0)); if ((parseInt(o.coins, 10) || 0) === v) return false;
    o.coins = v; LS.setItem('yoolmi-cafe', JSON.stringify(o)); return true;
  }
  function diff() {
    var snap = snapshot(), base = getBase() || {}, set = {}, del = [], n = 0;
    Object.keys(snap).forEach(function (k) { if (!PROT[k] && base[k] !== snap[k]) { set[k] = snap[k]; n++; } });
    Object.keys(base).forEach(function (k) { if (!(k in snap) && !PROT[k]) { del.push(k); n++; } });
    return { snap: snap, set: set, del: del, n: n };
  }
  /* keepProt: a server state never carries carrots/paid, so keep this phone's copy until the server values arrive */
  function applyState(state, keepProt) {
    var keep = {};
    for (var i = 0; i < LS.length; i++) { var k = LS.key(i) || ''; if (k.indexOf('yoolmi-') === 0 && !DEVICE.test(k) && !(keepProt && PROT[k])) keep[k] = 1; }
    Object.keys(keep).forEach(function (k) { LS.removeItem(k); });
    /* 12/29 사장님: 기록을 지웠는데 챕터 1이 읽은 것으로 되살아남 → 처음부터 하거나 다른 계정이면 이 폰에 남은 '본 강의 조각' 목록도 지움(맵에서 다시 받음) */
    if (!keepProt || !Object.keys(state || {}).some(function (k) { return k.indexOf('yoolmi-') === 0; })) LS.removeItem('yoolmi-lparts');
    Object.keys(state || {}).forEach(function (k) { if (k.indexOf('yoolmi-') === 0 && !DEVICE.test(k) && !(keepProt && PROT[k]) && typeof state[k] === 'string') LS.setItem(k, state[k]); });
    try { renameWords(LS); } catch (e) {}  /* a server copy saved by an older app still has the old words */
    LS.setItem('yoolmi-data-v', String(LATEST));
  }
  /* class from the student's enrollment (LH/SS/GE): only remembered (yoolmi-enr-cls). The app level is NOT raised (owner 2026-12-24) */
  function applyClass(r) {
    var ch = false;
    try {
      var LV = { LH: 0, SS: 1, GE: 2 }, best = -1, today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
      (r.enrollments || []).forEach(function (e) { if (e && e.status === 'active' && (!e.ends_on || e.ends_on >= today) && LV[e['class']] != null) best = Math.max(best, LV[e['class']]); });
      if (best >= 0) LS.setItem('yoolmi-enr-cls', ['LH', 'SS', 'GE'][best]);
      /* 2026-12-27: 레벨마다 이용이 끝나는 날(이 휴대폰에만). 홈의 챕터 날짜 나누기가 씀 */
      var EN = {}; (r.enrollments || []).forEach(function (e) { if (e && e.status === 'active' && e.ends_on && LV[e['class']] != null && (!EN[e['class']] || e.ends_on > EN[e['class']])) EN[e['class']] = e.ends_on; });
      LS.setItem('hl-ends', JSON.stringify(EN));
      /* 사장님 2026-12-24 규칙: 앱은 누구나 씨앗 1-1부터, 산 레벨까지만. 레벨을 올리지는 않고, 산 레벨보다 높으면 낮춤(공부 기록은 그대로 — 다시 사면 이어서) */
      if (typeof r.app_level === 'number') {
        if (r.app_level >= 0) {
          var m = Math.min(2, r.app_level);
          if (LS.getItem('yoolmi-app-max') !== String(m)) { LS.setItem('yoolmi-app-max', String(m)); ch = true; }
          var v = null; try { v = JSON.parse(LS.getItem('yoolmi-level') || 'null'); } catch (e) {}
          if (v && ((+v.level || 0) > m || (+v.place || 0) > m)) { v.level = Math.min(+v.level || 0, m); v.place = Math.min(+v.place || 0, m); LS.setItem('yoolmi-level', JSON.stringify(v)); ch = true; }
        } else LS.setItem('yoolmi-app-max', '0');
      }
      /* 12/31 사장님: 관리자 화면의 '앱 챕터 모두 열기'. 산 레벨 안의 챕터를 강의 · 미션 없이 엶(Mapa의 __openCh). 기록은 만들지 않음 */
      var oc = r.open_ch ? '1' : '0'; if ((LS.getItem('hl-opench') || '0') !== oc) { LS.setItem('hl-opench', oc); ch = true; }
      if (startClass(r)) ch = true;
    } catch (e) {}
    return ch;
  }
  /* 2026-12-30 09:51 사장님: 새싹부터 산 학생은 묻지 않고 새싹에서 시작. 씨앗은 에피소드만 보고 비법책은 안 받음.
     판단은 여기 한 곳: 산 레벨 목록(enrollments, 끝난 것도 남아 있음)에 씨앗(LH)이 없으면 hl-nolh = 1. 화면은 window.__noLH()로 물음.
     서버로 올라가지 않는 값이고, '씨앗을 마쳤음'(yoolmi-grad-LH) 같은 가짜 기록은 만들지 않음. 이미 씨앗을 하던 학생은 그대로 둠 */
  function startClass(r) {
    var LV = { LH: 0, SS: 1, GE: 2 }, low = 9, was = LS.getItem('hl-nolh') || '0', now = '0', ch = false;
    (r.enrollments || []).forEach(function (e) { var i = e ? LV[e['class']] : null; if (i != null) low = Math.min(low, i); });
    if (low > 0 && low < 9 && r.app_level >= low) {
      var v = null, used = false; try { v = JSON.parse(LS.getItem('yoolmi-level') || 'null'); } catch (e) {}
      if (!v || !(+v.level > 0)) {
        for (var i = 0; i < LS.length; i++) if (/^yoolmi-(book-(?!story)|hw-LH|qwater-LH|qh-LH|trek-\d|wr-)/.test(LS.key(i) || '')) { used = true; break; }
        if (!used) { v = v || {}; v.level = low; v.place = Math.max(+v.place || 0, low); LS.setItem('yoolmi-level', JSON.stringify(v)); ch = true; }
      }
      if (!used) now = '1';
    }
    if (was !== now) { LS.setItem('hl-nolh', now); ch = true; }
    return ch;
  }
  function frameShown() { var f = document.getElementById('hl-f'); return !!(f && f.getAttribute('src')); }
  function onMain() { try { return /Main\.dc/.test(document.getElementById('hl-f').contentWindow.location.href); } catch (e) { return true; } }
  /* 이용 기간이 끝났는데 다른 화면이면 새로 읽지 않고 홈의 끝난 화면으로 */
  function shut() { if (LS.getItem('yoolmi-paid') !== '0' || onMain() || !window.__hlGo) return false; try { window.__hlDropCache && window.__hlDropCache(); window.__hlGo('Main.dc.html'); return true; } catch (e) { return false; } }
  function reloadFrame() { try { window.__hlDropCache && window.__hlDropCache(); } catch (e) {} var f = document.getElementById('hl-f'); try { if (f && f.contentWindow) f.contentWindow.location.reload(); } catch (e) {} }
  function prune() {
    /* daily counters ('…-d20261213') are only read for today: drop the ones older than yesterday (owner 2026-12-13 데이터 정리). 'qok-d' days stay: the report counts study days. */
    var y = new Date(window.__hlD().getTime() - 86400000), cut = y.getUTCFullYear() * 10000 + (y.getUTCMonth() + 1) * 100 + y.getUTCDate(), rm = [];
    for (var i = 0; i < LS.length; i++) { var k = LS.key(i) || '', m = /^yoolmi-(?:coins-d|life-ad-d|life-d|sent-d|sent-g|qd-|vkc-[a-z]+-)(\d{8})$/.exec(k); if (m && +m[1] < cut) rm.push(k); }
    rm.forEach(function (k) { LS.removeItem(k); });
  }

  function pull() {
    var su = LS.getItem('hl-sync-uid'); if (su && su !== user.id) LS.removeItem('yoolmi-paid');   /* 12/29: 다른 계정으로 들어오면 앞 사람의 회원 표시를 쓰지 않음 */
    return sb.rpc('get_my_state').then(function (res) {
      if (res.error) throw res.error;
      var r = res.data || {};
      var mine = LS.getItem('hl-sync-uid') === user.id;
      var ts = LS.getItem('hl-sync-ts') || '', sts = r.state_ts || '';
      var changed = false;
      if (!mine) { LS.removeItem('hl-sync-op');
        var st0 = r.state;
        /* 12/27: 홈페이지에서 AI · 목표만 고른 학생은 서버에 공부 기록이 없음 → 이 휴대폰에서 고른 것(언어 등)을 지우지 않고 합침 */
        if (st0 && !Object.keys(st0).some(function (k) { return /^yoolmi-(onb$|story$|level$|nick$|v3-|qc-|book-|hw-)/.test(k); })) st0 = Object.assign(snapshot(), st0);
        if (r.state) { applyState(st0); setBase(strip(r.state)); LS.setItem('hl-sync-ts', sts); setCoins(r.carrots || 0, 0); setCafe(typeof r.cafe_coins === 'number' ? r.cafe_coins : (cafeNow() || 0), 0); changed = true; }
        else { setBase({}); LS.removeItem('hl-sync-ts'); LS.setItem('hl-sync-coins', '0'); LS.setItem('hl-sync-cafe', '0'); }   /* first sign-in: this phone's record (and carrots) go up once */
        LS.setItem('hl-sync-uid', user.id);
      } else {
        /* old builds kept only 'hl-sync-at': start with an empty base, so the first v2 save sends everything once and the server merges */
        if (coinsBase() == null) setCoins(typeof r.carrots === 'number' ? r.carrots : coinsNow(), 0);
        if (cafeBase() == null) LS.setItem('hl-sync-cafe', String(typeof r.cafe_coins === 'number' ? r.cafe_coins : (cafeNow() || 0)));   /* first time: this phone's coins minus the server's go up once */
        if (getBase() == null) setBase({});
        if (sts && sts !== ts) {
          var d = diff();
          if (d.n || coinsNow() !== coinsBase() || cafeDelta() || getOp()) return push(true).then(function () { return afterPull(r, false); });   /* both phones changed: let the server merge */
          applyState(r.state || {}, true); setBase(strip(r.state || {})); LS.setItem('hl-sync-ts', sts); changed = true; LS.setItem('hl-sync-cafe', String(cafeNow() || 0));
        }
        if (!getOp() && coinsNow() === coinsBase() && typeof r.carrots === 'number' && r.carrots !== coinsNow()) { setCoins(r.carrots, 0); changed = true; }
        if (!getOp() && !cafeDelta() && typeof r.cafe_coins === 'number' && r.cafe_coins !== cafeNow()) { if (setCafe(r.cafe_coins, 0)) { setBase(Object.assign(getBase() || {}, { 'yoolmi-cafe': LS.getItem('yoolmi-cafe') })); changed = true; } }
      }
      return afterPull(r, changed);
    });
  }
  /* owner 2026-12-22: no account deletion. 3 months after every class/subscription has ended, the study record, carrots and cafe coins reset (the server checks the dates again) */
  function expiredLong(r) {
    var E = r.enrollments || [], last = '', today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
    if (!E.length) return false;
    for (var i = 0; i < E.length; i++) { var e = E[i] || {}; if (e.status === 'active' && (!e.ends_on || e.ends_on >= today)) return false; if (e.ends_on && e.ends_on > last) last = e.ends_on; }
    if (!last) return false;
    if (LS.getItem('hl-exp-done') === last) return false;   /* 12/27: 같은 종료일로는 한 번만(그 뒤 새로 공부한 기록을 또 지우지 않게) */
    var d = new Date(last + 'T00:00:00Z'); d.setUTCMonth(d.getUTCMonth() + 3);
    return today >= d.toISOString().slice(0, 10) ? last : false;
  }
  function afterPull(r, changed) {
    var xl = expiredLong(r);
    if (xl && ((r.state && Object.keys(r.state).length) || r.carrots > 0 || r.cafe_coins > 0)) {
      return sb.rpc('expire_my_progress').then(function (res) {
        var x = (res && res.data) || {};
        if (x.ok) { LS.setItem('hl-exp-done', xl); applyState({}); setBase({}); LS.removeItem('hl-sync-ts'); LS.removeItem('hl-sync-op'); setCoins(0, 0); setCafe(0, 0); LS.setItem('yoolmi-acct-expired', '1'); r = Object.assign({}, r, { state: {}, carrots: 0, cafe_coins: 0 }); changed = true; }
        return afterPull2(r, changed);
      }, function () { return afterPull2(r, changed); });
    }
    return afterPull2(r, changed);
  }
  function afterPull2(r, changed) {
    if (!LS.getItem('yoolmi-auth')) {  /* owner 2026-12-11: 로그인돼 있는데 서버 기록에 로그인 표시가 없으면(초기화 등) 다시 로그인 버튼이 뜨지 않게 */
      LS.setItem('yoolmi-auth', JSON.stringify({ prov: (user.app_metadata && user.app_metadata.provider) || 'google', at: Date.now(), done: false }));
      changed = true;
    }
    var nl = LS.getItem('hl-lang-new'); if (nl) { LS.removeItem('hl-lang-new'); if (LS.getItem('yoolmi-lang') !== nl) { LS.setItem('yoolmi-lang', nl); changed = true; } LS.setItem('yoolmi-lang-set', '1'); }   /* 12/29: 로그인 전에 고른 언어가 이김 */
    window.__hlPulled = 1;
    if (typeof r.paid === 'boolean') { if (LS.getItem('yoolmi-paid') !== (r.paid ? '1' : '0')) changed = true; LS.setItem('yoolmi-paid', r.paid ? '1' : '0'); }   /* 12/29: 회원 여부가 바뀌면 화면도 바로 바뀌게 */
    /* 2026-12-25: 기간이 끝난 학생에게 끝난 날을 보여 줌(이 기기에만, 서버로 안 올라감) */
    try { var el = ''; if (r.paid === false) (r.enrollments || []).forEach(function (e) { if (e && e.ends_on && e.ends_on > el) el = e.ends_on; }); if (el !== (LS.getItem('hl-acct-end') || '')) { if (el) LS.setItem('hl-acct-end', el); else LS.removeItem('hl-acct-end'); changed = true; } } catch (e) {}
    /* 12/31: 무료 연장은 강의 · 교재만. 앱이 끝난 화면에서 '강의는 언제까지'를 말할 때 씀 */
    try { var we = r.web_ends_on || ''; if (we !== (LS.getItem('hl-web-end') || '')) { if (we) LS.setItem('hl-web-end', we); else LS.removeItem('hl-web-end'); if (r.paid === false) changed = true; } } catch (e) {}
    if (applyClass(r)) changed = true;
    if (changed && frameShown() && !shut()) reloadFrame();
    flushErr();
  }
  /* 2026-12-25: 저장은 됐는데 답이 끊기면 같은 저장을 다시 보냄 → 당근 · 코인이 두 번 계산되던 것. 답을 받을 때까지 번호와 바뀐 양을 기억했다가 똑같이 다시 보냄(save_state_v5가 같은 번호는 한 번만 셈) */
  function getOp() { try { var o = JSON.parse(LS.getItem('hl-sync-op') || 'null'); return o && user && o.u === user.id ? o : null; } catch (e) { return null; } }
  function push(force) {
    if (!sb || !user) return Promise.resolve();
    if (pushing) return pushing;
    if (LS.getItem('hl-sync-uid') !== user.id) return Promise.resolve();
    var d = diff(), cn = coinsNow(), cb = coinsBase(); if (cb == null) cb = cn; var cfn = cafeNow(), cfd = cafeDelta();
    if (!d.n && cn === cb && !cfd && !force && !getOp()) return Promise.resolve();
    clearTimeout(dirtyT); dirtyT = 0;
    var op = getOp(); if (!op) { op = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 10), dc: cn - cb, dk: cfd, u: user.id }; try { LS.setItem('hl-sync-op', JSON.stringify(op)); } catch (e) {} }
    var sentC = cb + op.dc, sentK = cafeBase() == null ? cfn : cafeBase() + op.dk;
    pushing = sb.rpc('save_state_v5', { p_set: d.set, p_del: d.del, p_base_at: LS.getItem('hl-sync-ts') || null, p_coins_delta: op.dc, p_cafe_delta: op.dk, p_client_ver: HL.ver, p_op: op.id }).then(function (res) {
      pushing = null;
      if (res.error) { report('save_state_v5: ' + res.error.message, 'core'); retryLater(res.error); return; }
      retryN = 0;
      var r = res.data || {};
      var cafeDuring = (cafeNow() == null || sentK == null) ? 0 : cafeNow() - sentK;   /* coins this phone earned/spent while we were saving */
      var base = getBase() || {};
      Object.keys(d.set).forEach(function (k) { base[k] = d.set[k]; });
      d.del.forEach(function (k) { delete base[k]; });
      if (r.state && typeof r.state === 'object') {
        /* another phone saved too: take the merged record, but keep what this phone changed while we were waiting */
        var now = snapshot(), during = {};
        Object.keys(now).forEach(function (k) { if (now[k] !== d.snap[k]) during[k] = now[k]; });
        var st = strip(r.state), next = Object.assign({}, st, during), vis = false;
        Object.keys(next).forEach(function (k) { if (next[k] !== now[k]) vis = true; });
        Object.keys(now).forEach(function (k) { if (!PROT[k] && !(k in next)) vis = true; });
        applyState(next, true); base = st;
        if (vis && frameShown()) reloadFrame();
      }
      setBase(base);
      if (r.state_at) LS.setItem('hl-sync-ts', r.state_at);
      if (typeof r.carrots === 'number') setCoins(r.carrots, coinsNow() - sentC);
      if (typeof r.cafe_coins === 'number' && setCafe(r.cafe_coins, cafeDuring)) { if (!cafeDuring) { var b2 = getBase() || {}; b2['yoolmi-cafe'] = LS.getItem('yoolmi-cafe'); setBase(b2); } }
      if (typeof r.paid === 'boolean') { var pd = LS.getItem('yoolmi-paid'); LS.setItem('yoolmi-paid', r.paid ? '1' : '0'); if (pd === '1' && !r.paid && frameShown()) { if (onMain()) reloadFrame(); else { try { window.__hlDropCache && window.__hlDropCache(); } catch (e) {} } } /* 12/31: 퀴즈 · 쓰기 도중에 기간이 끝나면 하던 것은 마치게 두고, 다른 화면으로 갈 때 끝난 화면으로(shell의 barred) */ }
      LS.removeItem('hl-sync-op');   /* 맨 끝에: 폰 저장 공간이 꽉 차 중간에 멈춰도 같은 번호로 다시 보내 당근이 두 번 더해지지 않게(2026-12-30) */
      if (coinsNow() !== coinsBase() || cafeDelta()) soon();
    }).then(null, function (e) { pushing = null; retryLater(e); });
    return pushing;
  }
  /* owner 2026-12-24: 서버 연결이 끊겼다가 다시 이어지면 제대로 이어서 — 저장 실패는 다시 시도(15초 → 30초 → 1분 → 2분), 로그인 표가 만료됐으면 새로 받고, 다시 연결되면 바로 받아 오고 올려요 */
  var retryN = 0, retryT = 0, syncOn = false;
  function authErr(e) { var m = String((e && (e.message || e.code || e.status)) || ''); return /jwt|token|401|PGRST301|expired|not authenticated/i.test(m); }
  function retryLater(e) {
    if (retryT) return;
    var go = function () { retryT = 0; if (!navigator.onLine) { retryLater(e); return; } (authErr(e) && sb ? sb.auth.refreshSession().catch(function () {}) : Promise.resolve()).then(function () { push(true); }); };
    var ms = Math.min(120000, 15000 * Math.pow(2, retryN)); retryN++;
    retryT = setTimeout(go, ms);
  }
  var resyncing = false, lastResync = 0;
  function resync(why) {
    if (!sb || resyncing || !navigator.onLine) return;
    if (Date.now() - lastResync < 4000) return; lastResync = Date.now();
    resyncing = true;
    var done = function () { resyncing = false; };
    trail('resync ' + why);
    sb.auth.getSession().then(function (r) {
      var s = r.data && r.data.session;
      if (!s) { done(); return; }
      var first = !user; user = s.user;
      var p = first ? pull().then(function () { if (!syncOn) startSync(); }) : push(false).then(function () { return pull(); });
      p.then(function () { retryN = 0; if (retryT) { clearTimeout(retryT); retryT = 0; } if (diff().n) push(false); done(); }, function (e) {
        if (authErr(e)) { sb.auth.refreshSession().then(function () { resyncing = false; lastResync = 0; resync('refreshed'); }, done); return; }
        done(); retryLater(e);
      });
    }, done);
  }
  W.__hlResync = resync;
  W.addEventListener('online', function () { setTimeout(function () { resync('online'); }, 1200); });
  document.addEventListener('visibilitychange', function () { if (!sb) return; try { if (document.hidden) sb.auth.stopAutoRefresh && sb.auth.stopAutoRefresh(); else { sb.auth.startAutoRefresh && sb.auth.startAutoRefresh(); setTimeout(function () { resync('front'); }, 600); } } catch (e) {} });
  function soon() { if (!dirtyT) dirtyT = setTimeout(function () { dirtyT = 0; push(false); }, 20000); }
  function startSync() {
    if (syncOn) return; syncOn = true;
    W.addEventListener('storage', function (e) { if (!e.key || (e.key.indexOf('yoolmi-') === 0 && !DEVICE.test(e.key))) soon(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) push(false); });   /* coming back to the front: resync() (above) refreshes the login and pulls */
    W.addEventListener('pagehide', function () { push(false); });
    if (diff().n) soon();
  }

  var AUTH = W.__hlAuth = {
    enabled: false,
    user: function () { return user; },
    memberCode: function () { return user ? user.id.slice(0, 8).toUpperCase() : ''; },
    signIn: function (provider) {
      if (!sb) return Promise.reject(new Error('auth off'));
      var back = location.origin + location.pathname;
      try { if (W.matchMedia && matchMedia('(display-mode: standalone)').matches) LS.setItem('hl-auth-from-app', '1'); else LS.removeItem('hl-auth-from-app'); } catch (e) {}
      trail('go google ' + (W.matchMedia && matchMedia('(display-mode: standalone)').matches ? 'app' : 'web'));
      /* 2026-12-24: 구글로 나가는 동안 새 버전 · 화면 버전 맞추기로 다시 읽으면 로그인이 끊겼음(Samsung 앱: go google 뒤 곧바로 boot, callback 없음). 2분 동안은 다시 읽지 않음 */
      W.__hlLeaving = Date.now(); try { SS.setItem('hl-leaving', String(W.__hlLeaving)); } catch (e) {}
      return sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: back } });
    },
    signOut: function () {
      var fin = function () { var kl = LS.getItem('yoolmi-lang'); applyState({}); if (kl) { LS.setItem('yoolmi-lang', kl); LS.setItem('yoolmi-lang-set', '1'); } /* 12/29: 로그아웃해도 고른 언어는 남김 */ ['hl-sync-uid', 'hl-sync-at', 'hl-sync-ts', 'hl-sync-base', 'hl-sync-op', 'hl-sync-coins'].forEach(function (k) { LS.removeItem(k); }); location.replace(location.pathname); };
      if (!sb) { fin(); return Promise.resolve(); }
      /* 12/27: 저장이 끝난 것을 보고 나가요. 못 올린 기록이 있으면 알려 주고, 1분 안에 한 번 더 누르면 그대로 나감 */
      var left = function () { return LS.getItem('hl-sync-uid') === user.id && (diff().n || coinsNow() !== coinsBase() || cafeDelta() || getOp()); };
      var tm = new Promise(function (ok) { setTimeout(ok, 6000); }), out = function () { return sb.auth.signOut({ scope: 'local' }).then(fin, fin); };   /* 12/29: 이 기기만. 전에는 한 곳에서 나가면 다른 기기까지 풀렸음 */
      if (!user || (AUTH.outAt && Date.now() - AUTH.outAt < 60000)) return out();
      return Promise.race([Promise.resolve(push(true)).then(function () { return left() ? push(true) : null; }), tm]).catch(function () {}).then(function () {
        if (!left()) return out();
        AUTH.outAt = Date.now(); var es = LS.getItem('yoolmi-lang') === 'es', b = document.createElement('div');
        b.setAttribute('role', 'status'); b.style.cssText = 'position:fixed;left:50%;bottom:max(96px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483000;background:#3d2b22;color:#fff6e0;font:17px/1.45 "Yoolmi Hand",Fredoka,"Noto Sans KR",sans-serif;padding:12px 20px;border-radius:18px;width:max-content;max-width:86vw;text-align:center;word-break:keep-all';
        b.textContent = es ? 'Hay progreso sin guardar. Sal cuando tengas internet, o toca otra vez para salir.' : '아직 저장 못 한 기록이 있어요. 인터넷을 켜고 나가거나, 한 번 더 누르면 그냥 나가요.';
        document.body.appendChild(b); setTimeout(function () { b.remove(); }, 6000);
      });
    },
    /* 우리 반 (cafe): only these server functions, only for a signed-in student */
    cafe: function (fn, args) {
      var OK = { cafe_profile_save: 1, cafe_add_correct: 1, cafe_heart: 1, cafe_class_street: 1, cafe_class_week: 1, cafe_class_street_v2: 1, cafe_visit: 1, cafe_help_start: 1, cafe_help_finish: 1, cafe_help_claim: 1, cafe_help_pending: 1, cafe_class_street_v3: 1, cafe_class_regulars: 1, cafe_school_street: 1, cafe_school_week: 1, cafe_school_regulars: 1, cafe_heart_v2: 1, cafe_visit_v2: 1, cafe_help_start_v2: 1, cafe_help_finish_v2: 1, cafe_profile_save_v2: 1, cafe_friend_list: 1, cafe_friend_add: 1, cafe_friend_remove: 1, cafe_friend_answer: 1, cafe_name_set: 1 };
      if (!OK[fn]) return Promise.resolve({ state: 'error' });
      if (!sb || !user) return Promise.resolve({ state: 'login' });
      return sb.rpc(fn, args || {}).then(function (res) { return res.error ? { state: 'error' } : (res.data || { state: 'error' }); }, function () { return { state: 'error' }; });
    },
    /* 2026-12-26 율미: 맵 챕터 안 강의 조각 — 이 세 서버 함수만 (조각 목록 · 재생 주소 · 진도 저장) */
    lesson: function (fn, args) {
      var OK = { web_parts: 1, web_play_v2: 1, web_save_progress_v2: 1, web_part_seen_mark: 1 };
      if (!OK[fn] || !sb) return Promise.resolve(null);
      if (!user && fn !== 'web_parts') return Promise.resolve({ ok: false, why: 'login' });
      return sb.rpc(fn, args || {}).then(function (res) { return res.error ? null : res.data; }, function () { return null; });
    },
    /* 2026-12-24 사장님: 앱 안에서는 계정 탈퇴 없이 앱 기록만 처음으로(reset_my_app_data). 로그인은 그대로 */
    resetApp: function () {
      if (!sb || !user) return Promise.reject(new Error('not signed in'));
      return sb.rpc('reset_my_app_data').then(function (res) {
        if (res.error) throw res.error;
        var kp = {}; ['yoolmi-auth', 'yoolmi-paid', 'yoolmi-lang'].forEach(function (k) { kp[k] = LS.getItem(k); });  /* 로그인 · 이용권 표시는 남김(전엔 지워져 다시 로그인 화면이 나올 수 있었음) */
        applyState({}); ['hl-sync-at', 'hl-sync-ts', 'hl-sync-base', 'hl-sync-op', 'hl-sync-coins'].forEach(function (k) { LS.removeItem(k); });
        Object.keys(kp).forEach(function (k) { if (kp[k] != null) LS.setItem(k, kp[k]); });
        return res.data;
      });
    },
    /* 사장님 2026-12-24: 홈페이지에서 레벨을 산 뒤 '다시 확인' — 서버에 바로 물어봄 */
    recheck: function () {
      if (!sb || !user) return Promise.reject(new Error('not signed in'));
      return push(false).then(function () { return pull(); }).then(function () { return +(LS.getItem('yoolmi-app-max') || 0); });
    },
    deleteAccount: function () {
      if (!sb || !user) return Promise.reject(new Error('not signed in'));
      /* 2026-12-22: 구독 중이면 계정·회원권은 두고 기록만 처음으로 (reset_or_delete_my_account). 함수가 없으면 예전 삭제 */
      return sb.rpc('reset_or_delete_my_account').then(function (res) {
        if (res.error && /reset_or_delete_my_account|PGRST202/.test(String(res.error.message || '') + String(res.error.code || ''))) return sb.rpc('delete_my_account');
        return res;
      }).then(function (res) {
        if (res.error) throw res.error;
        return sb.auth.signOut().catch(function () {}).then(function () {
          applyState({}); ['hl-sync-uid', 'hl-sync-at', 'hl-sync-ts', 'hl-sync-base', 'hl-sync-op', 'hl-sync-coins', 'yoolmi-auth'].forEach(function (k) { LS.removeItem(k); });
          location.replace(location.pathname);
        });
      });
    }
  };

  /* 2026-12-30 앱 점검: 인터넷이 끊긴 채 켜면 이 부품을 못 받고, 다시 연결돼도 앱을 껐다 켤 때까지 저장 · 강의가 안 됐음 → 연결되면(또는 잠시 뒤에) 다시 받음 */
  var sdkN = 0;
  function loadSdk(cb) {
    var again = 0, retry = function () { if (!again) return; clearTimeout(again); again = 0; W.removeEventListener('online', retry); loadSdk(cb); };
    var s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
    s.integrity = HL.cfg.sdkIntegrity || '';
    if (!s.integrity) s.removeAttribute('integrity');
    s.crossOrigin = 'anonymous';
    s.onload = cb; s.onerror = function () { s.remove(); if (!sdkN) report('supabase sdk load failed', 'core'); again = setTimeout(retry, Math.min(120000, 8000 * Math.pow(2, sdkN++))); W.addEventListener('online', retry); if (W.__hlAuthBusy) { W.__hlAuthBusy = false; authFail('sdk'); } };
    document.head.appendChild(s);
  }
  function initAuth() {
    var c = HL.cfg;
    if (!c || !c.supabaseUrl || !c.anonKey || !c.authEnabled) return;
    AUTH.enabled = true;
    var resumed = false, qs = new URLSearchParams(location.search), code = qs.get('code');
    /* owner 2026-12-15: on the tablet app the page loads a second time about 0.4s after coming back from Google, which cut the sign-in.
       Keep the code on the device; the next load finishes the sign-in with it. */
    try {
      if (code) LS.setItem('hl-auth-pending', JSON.stringify({ c: code, t: Date.now() }));
      else { var pd = JSON.parse(LS.getItem('hl-auth-pending') || 'null'); if (pd && pd.c && Date.now() - pd.t < 120000 && !LS.getItem('hl-auth')) { code = pd.c; resumed = true; } else if (pd) LS.removeItem('hl-auth-pending'); }
    } catch (e) {}
    var oerr = qs.get('error_description') || (/error_description=([^&]+)/.exec(location.hash) || [])[1];
    if (oerr) { authFail('provider ' + decodeURIComponent(String(oerr).replace(/\+/g, ' ')).slice(0, 120)); qs.delete('error'); qs.delete('error_code'); qs.delete('error_description'); history.replaceState(null, '', location.pathname + (qs.toString() ? '?' + qs : '')); }
    if (code) {
      if (resumed) { trail('resume code'); try { SS.setItem('hl-sp-tap', '1'); } catch (e) {} }
      qs.delete('code'); history.replaceState(null, '', location.pathname + (qs.toString() ? '?' + qs : '') + location.hash);
      try { SS.setItem('hl-sp-tap', '1'); } catch (e) {}
      W.__hlAuthBusy = true; trail('back code ' + (LS.getItem('hl-auth-code-verifier') ? 'v' : 'nov'));
      setTimeout(function () { if (W.__hlAuthBusy) { W.__hlAuthBusy = false; authFail('slow'); } }, 20000);
    }
    try { if (LS.getItem('hl-auth-trail') || code) trail('boot ' + (W.matchMedia && matchMedia('(display-mode: standalone)').matches ? 'app' : 'web') + ' code=' + !!code + ' sess=' + !!LS.getItem('hl-auth') + ' ' + innerWidth + 'x' + innerHeight); } catch (e) {}
    if (code) trail('sdk loading');
    loadSdk(function () {
      if (code) trail('sdk ok');
      sb = W.supabase.createClient(c.supabaseUrl, c.anonKey, { auth: { flowType: 'pkce', detectSessionInUrl: false, persistSession: true, storageKey: 'hl-auth' } });
      var go = function () {
        var gs = setTimeout(function () { trail('getSession hang'); noSess = true; }, 8000);
        sb.auth.getSession().then(function (r) {
          clearTimeout(gs);
          var s = r.data && r.data.session;
          if (!s) { noSess = true; if (code) { W.__hlAuthBusy = false; authFail('nosession'); } return; }
          user = s.user;
          if (code) trail('session ok');
          if (code && LS.getItem('hl-auth-from-app') === '1' && !(W.matchMedia && matchMedia('(display-mode: standalone)').matches)) {
            LS.removeItem('hl-auth-from-app');
            setTimeout(function () { try { var es = LS.getItem('yoolmi-lang') === 'es', b = document.createElement('div'); b.style.cssText = 'position:fixed;left:50%;top:max(14px,env(safe-area-inset-top));transform:translateX(-50%);z-index:99;background:#3F7D4E;color:#fff;font:700 14px/1.4 Noto Sans KR,sans-serif;padding:11px 18px;border-radius:14px;max-width:86vw;text-align:center'; b.textContent = es ? '¡Listo! Vuelve a la app de Hangulandia.' : '로그인됐어요! 한글란디아 앱으로 돌아가면 이어져요.'; (document.body || document.documentElement).appendChild(b); setTimeout(function () { try { b.remove(); } catch (e) {} }, 8000); } catch (e) {} }, 300);
          }
          if (code) setTimeout(function () { if (W.__hlAuthBusy) trail('pull slow'); }, 8000);
          var end = function () { if (code) trail('pull done'); if (resumed) { W.__hlAuthBusy = false; flushTrail(); try { SS.setItem('hl-sp-tap', '1'); } catch (e) {} setTimeout(function () { location.reload(); }, 300); return; } W.__hlAuthBusy = false; flushTrail(); startSync(); };
          pull().then(end, function (e) { trail('pull fail ' + (e && e.message)); report('pull: ' + (e && e.message), 'core'); end(); setTimeout(function () { lastResync = 0; resync('pull-retry'); }, 8000); });
        }, function (e) { clearTimeout(gs); noSess = true; W.__hlAuthBusy = false; if (code) authFail('getSession ' + (e && e.message)); else setTimeout(function () { resync('boot-retry'); }, 5000); });
      };
      /* owner 2026-12-15: installed app on a tablet - Google sends the sign-in back to a browser tab, not to the app window.
         The tab finishes the sign-in (same storage), so the app window picks it up when it comes back to the front. */
      var adopting = false, noSess = false, adopt = function (why) {
        if (user || !noSess || adopting || W.__hlAuthBusy || !LS.getItem('hl-auth')) return;
        adopting = true;
        sb.auth.getSession().then(function (r) {
          var s = r.data && r.data.session; adopting = false;
          if (!s || user) return;
          try { var la = +(SS.getItem('hl-adopt') || 0); if (Date.now() - la < 30000) return; SS.setItem('hl-adopt', String(Date.now())); } catch (e) {}   /* 12/27: 30초에 한 번만 */
          trail('adopt ' + why);
          try { SS.setItem('hl-sp-tap', '1'); } catch (e) {}
          location.reload();
        }, function () { adopting = false; });
      };
      W.addEventListener('storage', function (e) { if (e.key === 'hl-auth' && e.newValue) adopt('storage'); });
      document.addEventListener('visibilitychange', function () { if (!document.hidden) adopt('front'); });
      W.addEventListener('focus', function () { adopt('focus'); });
      W.addEventListener('pageshow', function () { adopt('show'); });
      /* owner 2026-12-15: tablet app - the first window that gets the code is often closed about 0.4s later (the request dies).
         So wait 1s before using the code; if this window is closed, the app window that opens next finishes it.
         Only one window uses the code (lock), and a window that finds a session already made just goes on. */
      var exchange = function () {
        var job = function () {
          var pd = null; try { pd = JSON.parse(LS.getItem('hl-auth-pending') || 'null'); } catch (e) {}
          if (LS.getItem('hl-auth') || !pd || pd.c !== code) { trail('code taken'); go(); return Promise.resolve(); }
          return sb.auth.exchangeCodeForSession(code).then(function (r) {
            var netErr = r && r.error && /fetch|network|load/i.test(r.error.message || '');
            try { if (!netErr) LS.removeItem('hl-auth-pending'); } catch (e) {}
            trail(r && r.error ? 'exchange ' + r.error.message : 'exchange ok ' + !!(r && r.data && r.data.session)); go();
          }, function (e) { trail('exchange ' + (e && e.message)); report('oauth: ' + e.message, 'core'); go(); });
        };
        try { if (navigator.locks && navigator.locks.request) { navigator.locks.request('hl-code', job).catch(function () { job(); }); return; } } catch (e) {}
        job();
      };
      if (code) { if (resumed) exchange(); else setTimeout(exchange, 1000); }
      else go();
    });
  }

  /* ---------- 5) 앱을 떠난 화면 (2027-01-02 사장님: 어디서 멈추고 지루해하는지) ----------
     앱이 가려지거나 닫힐 때 '지금 화면 이름 · 몇 번째 · 이번에 쓴 초'만 서버 watch_log로. 고른 답 · 쓴 글 · 이름 · IP는 안 남김.
     홈페이지 흐름 기록과 같은 규칙: 실제 주소에서 로그인한 학생만, 추적 거부(GPC) · 관리자 · 시험 계정 기기(yl-noflow)는 안 남김. 90일 뒤 지움.
     서버 스위치(app_config의 watch_log)가 켜진 때만 보냄. 10분 안에 돌아온 것은 서버가 합계에서 뺌(watch_daily) */
  var ROOM = { Main: 'home', Mapa: 'map', Quiz: 'train', Carta: 'radio', Nivel: 'settings', Cafe: 'cafe' };
  HL.at = function () {
    try {
      var D = document, sp = D.getElementById('hl-sp'), i, f = D.getElementById('hl-f'), w = f && f.contentWindow, d = f && f.contentDocument, n, k, x;
      if (D.getElementById('hl-rain')) return ['rain'];
      if (D.getElementById('hl-story')) return ['story'];
      if (D.getElementById('hl-films')) return ['films'];
      if (sp && !sp.classList.contains('out')) return ['start'];
      n = w && ROOM[w.location.pathname.split('/').pop().split('.')[0]];
      if (!n) return null;
      if (n === 'home' && AUTH.enabled && LS.getItem('yoolmi-paid') !== '1') return ['closed'];   /* 이용권이 없거나 끝난 학생의 안내 화면 */
      k = d.getElementById('hl-trek'); if (k) return ['trek-' + (k.getAttribute('data-at') || '')];
      var OV = [['hl-rcl', 'recall'], ['hl-grow', 'grow'], ['hl-lap', 'replant'], ['hl-film', 'film'], ['hl-onb', 'guide-' + n], ['hl-tour', 'tour-' + n]];
      for (i = 0; i < OV.length; i++) if (d.getElementById(OV[i][0])) return [OV[i][1]];
      x = w.__hlAt && w.__hlAt();
      return x && x[0] ? x : [n];
    } catch (e) { return null; }
  };
  (function () {
    try { var nc = /[?&]nocount=([01])/.exec(location.search); if (nc) { if (nc[1] === '1') LS.setItem('yl-noflow', '1'); else LS.removeItem('yl-noflow'); } } catch (e) {}
    if (navigator.globalPrivacyControl || navigator.webdriver || !/(^|\.)coreanayoolmi\.com$/.test(location.hostname)) return;
    var on = 0, vis = document.hidden ? 0 : Date.now();   /* on: 0 아직 안 물음 · 1 묻는 중 · 2 켜짐 · 3 꺼짐 */
    function no() { return !sb || !user || !!LS.getItem('yl-noflow'); }
    function ask() { if (on || no()) return; on = 1; HL.config('watch_log').then(function (v) { on = v === true ? 2 : v === null ? 0 : 3; }); }
    function leave() {
      var t = vis, now = Date.now(); vis = 0;
      if (on !== 2 || !t || no() || now - t < 3000) return;
      if (now - (W.__hlOut || 0) < 5000 || now - (W.__hlLeaving || 0) < 120000) return;   /* 강의를 보러 홈페이지로 · 구글 로그인하러 나감 */
      var x = HL.at(); if (!x) return;
      var e = { k: 'app', v: String(x[0]).replace(/[^A-Za-z0-9-]/g, '').slice(0, 32), w: Math.min(86400, Math.round((now - t) / 1000)) };
      if (x[1] > 0) { e.s = x[1]; if (x[2] > 0) e.e = x[2]; }
      var c = HL.cfg;
      sb.auth.getSession().then(function (r) {
        var s = r.data && r.data.session; if (!s) return;
        return W.fetch(c.supabaseUrl + '/rest/v1/rpc/watch_log_add', { method: 'POST', keepalive: true, headers: { apikey: c.anonKey, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_ev: [e] }) })
          .then(function (q) { return q.ok ? q.json() : undefined; }).then(function (a) { if (a === false) LS.setItem('yl-noflow', '1'); else if (a === null) on = 3; });
      }).catch(function () {});
    }
    setTimeout(ask, 9000);
    document.addEventListener('visibilitychange', function () { if (document.hidden) leave(); else { vis = Date.now(); ask(); } });
    W.addEventListener('pagehide', leave);
    W.addEventListener('pageshow', function () { if (!document.hidden && !vis) vis = Date.now(); });
  })();

  try { migrate(); } catch (e) {}
  try { prune(); } catch (e) {}
  watchFrame();
  try { initAuth(); } catch (e) { report('init: ' + e.message, 'core'); }

  /* look for a new version whenever the app comes back to the screen (and every 10 minutes while open) */
  try { var upd = function () { try { navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.update(); }).catch(function () {}); } catch (e) {} }; document.addEventListener('visibilitychange', function () { if (!document.hidden) upd(); }); setInterval(upd, 600000); } catch (e) {}
})();
