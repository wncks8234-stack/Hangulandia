/* onb.js — 첫 온보딩 (2026-12-22, 사장님 확정 대본: claude/app-onboarding-script-2026-12-22.md)
   HLOnb.coach(steps, opt)
     step: { t: () => element|null, c: 'ai'|'exp'|'farm'|'lab'|'bar', p: 'hi'|'point'|'talk'|'wow'|'joy'|'think',
             k: koText, e: esText, tap: true (사용자가 조명 안을 눌러야 넘어감, 그 요소를 눌러 줌),
             anim: (layer, rect) => cleanup, pre: fn, wait: ms }
     opt:  { prog: 0..4 (말풍선 아래 '첫 여행' 점 5개), onEnd(skipped) }
   HLOnb.get() / set(v) : 진행 단계 (yoolmi-app-onb)
   HLOnb.lightSeed(plantEl, done) : 빛 알갱이 → 빛줄기 → 씨앗
   HLOnb.walkIn(el, delay) : 마을 토순이가 옆에서 걸어 나옴 */
(function () {
  'use strict';
  var W = window, D = document, K = 'yoolmi-app-onb', COOL = 0, FWD = 0;
  function ls() { try { return W.localStorage; } catch (e) { return null; } }
  function ko() { try { return (W.localStorage.getItem('yoolmi-lang') || 'ko') !== 'es'; } catch (e) { return true; } }
  function get() { var l = ls(); return l ? (l.getItem(K) || '') : 'done'; }
  /* 12/24 사장님: 첫 온보딩은 홈 둘러보기만. 맵·마을·텃밭은 처음 들어갈 때 그곳 안내(장소마다 따로 기록) */
  function pget(pl) { var l = ls(); return l ? (l.getItem('yoolmi-onb-' + pl) || '') : 'done'; }
  function pset(pl, v) { var l = ls(); if (l) l.setItem('yoolmi-onb-' + pl, v); }
  function set(v) { var l = ls(); if (l) l.setItem(K, v); }
  var NAME = { ai: ['HANGULANDIA AI', 'HANGULANDIA IA'], exp: ['탐험 토순이', 'Tosuni exploradora'], farm: ['농부 토순이', 'Tosuni granjera'], lab: ['연구소 토순이', 'Tosuni científica'], bar: ['바리스타 토순이', 'Tosuni barista'] };
  var BARP = { hi: 'wave', point: 'point', talk: 'thumb', wow: 'wow', joy: 'cheer', think: 'think', bow: 'bow', heart: 'heart', tray: 'tray' };
  var SHRINK = { 'farm-rest': .82, 'farm-think': .8, 'farm-wow': .86 };
  function src(c, p) { if (c === 'bar') return 'media/cf-sr-' + (BARP[p] || 'wave') + '.webp'; return 'media/onb-' + c + '-' + (p || 'hi') + '.webp'; }
  ['exp', 'farm', 'lab'].forEach(function (c) { ['hi', 'point', 'talk', 'wow', 'joy', 'think'].forEach(function (p) { var im = new Image(); im.src = src(c, p); }); });
  var PROG = [['씨앗', 'Semilla'], ['물', 'Agua'], ['책', 'Libro'], ['퀴즈', 'Quiz'], ['연구', 'Lab']];
  var AISVG = '<svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z" fill="#F2A65A"/><circle cx="19.5" cy="4.5" r="1.8" fill="#9BD3A8"/></svg>';
  var CSS = '#hl-onb{position:fixed;inset:0;z-index:2147483001;touch-action:none;font-family:"Yoolmi Hand",Fredoka,"Noto Sans KR",sans-serif;color:#3F3129;opacity:0;transition:opacity .3s ease;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}'
    + '#hl-onb .hole{position:absolute;border-radius:20px;box-shadow:0 0 0 200vmax rgba(40,28,22,.58);transition:all .35s ease;pointer-events:none}'
    + '#hl-onb .hole.no{box-shadow:0 0 0 200vmax rgba(40,28,22,.42)}'
    + '#hl-onb .ring{position:absolute;inset:-6px;border-radius:inherit;border:3px solid #FFE58A;animation:hoR 1.6s ease-in-out infinite}@keyframes hoR{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.05);opacity:.7}}'
    + '#hl-onb .sk{position:absolute;right:12px;top:calc(env(safe-area-inset-top,0px) + 12px);z-index:3;background:rgba(40,30,24,.55);border:0;border-radius:999px;color:#fff;font:inherit;font-size:14px;text-decoration:none;opacity:1;padding:7px 14px;cursor:pointer}/* 12/23 시연: 건너뛰기가 하트·탭·책 쪽수 위에 겹쳐 보이던 것 → 맨 위 모서리, 어두운 알약 바탕 */'
    + '#hl-onb .who{position:absolute;left:6px;width:148px;height:172px;display:flex;align-items:flex-end;justify-content:center;transition:top .35s ease,opacity .25s}'
    + '#hl-onb .who img{max-height:172px;max-width:148px;display:block;scale:-1 1}/* 12/24 사장님: 토순이가 오른쪽 말풍선을 마주 보게 */'
    + '#hl-onb .who img.pop{animation:hoP .45s cubic-bezier(.3,1.4,.5,1) both}@keyframes hoP{0%{transform:scale(.7) translateY(12px);opacity:0}70%{transform:scale(1.05)}100%{transform:none;opacity:1}}'
    + '#hl-onb .who .ai{width:76px;height:76px;margin-bottom:24px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFE0B8,#F6B8B0);display:flex;align-items:center;justify-content:center;box-shadow:0 0 22px rgba(255,214,140,.8);animation:hoF 2.4s ease-in-out infinite}@keyframes hoF{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}'
    + '#hl-onb .bub{position:absolute;left:150px;right:12px;max-width:300px;background:#FFFBF3;border:2px solid #8A766B;border-radius:20px;padding:11px 14px 12px;box-sizing:border-box;transition:top .35s ease,opacity .25s}'
    + '#hl-onb .bub .n{font-size:12.5px;font-weight:700;color:#A08B7C;margin-bottom:3px}'
    + '#hl-onb .bub .x{font-size:17px;font-weight:700;line-height:1.4;word-break:keep-all;white-space:pre-line}'
    + '#hl-onb .bub .f{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px 8px;margin-top:6px}'
    + '#hl-onb .bub .h{font-size:13px;color:#A08B7C;font-weight:700;margin-left:auto;text-align:right}'
    + '#hl-onb .pg{display:flex;align-items:center;gap:5px;flex:none}'
    + '#hl-onb .pg i{width:7px;height:7px;border-radius:50%;border:1.5px solid #CDBFB0;background:transparent;box-sizing:border-box}'
    + '#hl-onb .pg i.d{background:#7CC28D;border-color:#7CC28D}'
    + '#hl-onb .pg i.n{width:10px;height:10px;background:#F4C84E;border-color:#C9A13A}'
    + '#hl-onb .pg i.go{animation:hoD .9s ease .35s both}@keyframes hoD{0%{background:transparent;border-color:#CDBFB0;transform:scale(1)}45%{transform:scale(1.9);background:#FFE58A;border-color:#F4C84E;box-shadow:0 0 10px 3px rgba(255,214,120,.9)}100%{background:#7CC28D;border-color:#7CC28D;transform:scale(1)}}'
    + '#hl-onb .pg b{font-size:12px;color:#8A766B;margin-left:2px}'
    + '#hl-onb .who .ai2{width:96px;height:96px;margin-bottom:26px;display:flex;align-items:center;justify-content:center;animation:hoF 2.4s ease-in-out infinite}'
    + '#hl-onb .who .ai.sk-bubble{background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.95) 0 10%,rgba(255,255,255,.2) 30%,transparent 60%),conic-gradient(from 0deg,rgba(255,170,220,.6),rgba(170,220,255,.6),rgba(200,255,220,.6),rgba(255,230,160,.6),rgba(255,170,220,.6))}'
    + '#hl-onb .who .ai.sk-firefly{background:radial-gradient(circle,#4B4380,#1E1B4B)}#hl-onb .who .ai.sk-ink{background:radial-gradient(circle,#5A524C,#2F2A27)}'
    + '#hl-onb .bub.ai-star{background:radial-gradient(120% 70% at 85% 0%,#FFE3BE 0,rgba(255,227,190,0) 60%),#FFF8EC;border-color:#E9B57C}#hl-onb .bub.ai-star .n{color:#C07A2C}'
    + '#hl-onb .bub.ai-bubble{background:linear-gradient(160deg,#F4ECFF 0,#E9F7FB 55%,#FFF4FA 100%);border-color:#A99BD6}#hl-onb .bub.ai-bubble .n{color:#8A5AAE}'
    + '#hl-onb .bub.ai-firefly{background:radial-gradient(90% 60% at 80% 0%,#3B3F78 0,rgba(59,63,120,0) 70%),linear-gradient(180deg,#262A52,#1E2240);border-color:#4B4380;color:#F3EEDC}#hl-onb .bub.ai-firefly .n{color:#E8C24A}#hl-onb .bub.ai-firefly .h,#hl-onb .bub.ai-firefly .pg b{color:#BDB6E6}#hl-onb .bub.ai-firefly .pg i{border-color:rgba(243,238,220,.45)}'
    + '#hl-onb .bub.ai-ink{background:radial-gradient(60% 45% at 100% 0%,rgba(46,39,36,.16) 0,rgba(46,39,36,.06) 45%,rgba(46,39,36,0) 70%),radial-gradient(40% 30% at 0% 100%,rgba(62,156,134,.12) 0,rgba(62,156,134,0) 70%),#FBF7EE;border-color:#5A524C}#hl-onb .bub.ai-ink .n{color:#2F7E6C}#hl-onb .bub.ai-ink:after{content:"";position:absolute;right:12px;top:12px;width:11px;height:11px;border-radius:2px;background:rgba(196,72,58,.65)}'
    + '#hl-onb .fx{position:absolute;inset:0;pointer-events:none;overflow:hidden}';
  function aiSk() { try { var eq = JSON.parse(W.localStorage.getItem('yoolmi-equip') || '{}') || {}, ow = JSON.parse(W.localStorage.getItem('yoolmi-owned') || '[]') || []; var k = eq.ai; return (k && ow.indexOf(k) >= 0 ? k : 'ai_star').replace('ai_', ''); } catch (e) { return 'star'; } }
  function aiIcon() {
    /* 12/22 사장님: 고른 AI 모습 그대로 (홈 AI 아이콘을 그대로 복사) */
    try {
      var src0 = D.querySelector('[data-tsn] .tsn-ai');
      if (src0 && src0.getBoundingClientRect().width > 20 && getComputedStyle(src0).opacity !== '0') {
        var cp = function (a, b) { var cs = getComputedStyle(a), t = ''; for (var q = 0; q < cs.length; q++) { var n = cs[q]; if (/^(transition|will-change|cursor|pointer-events|position|left|top|right|bottom|inset|margin|z-index)/.test(n)) continue; t += n + ':' + cs.getPropertyValue(n) + ';'; } b.setAttribute('style', t); for (var c = 0; c < a.children.length; c++) cp(a.children[c], b.children[c]); };
        var cl = src0.cloneNode(true); cp(src0, cl); cl.removeAttribute('id'); cl.setAttribute('aria-hidden', 'true'); cl.style.position = 'relative'; cl.style.transform = 'scale(1.55)'; cl.style.margin = '0'; cl.removeAttribute('onclick');
        var w = D.createElement('div'); w.className = 'ai2'; w.appendChild(cl); return w;
      }
    } catch (e) {}
    var d = D.createElement('div'); d.className = 'ai sk-' + aiSk(); d.innerHTML = AISVG; return d;
  }
  /* 12/22 사장님: 마을 토순이는 일하다 달려온 듯 등장 → 설명 끝나면 자기 카드 속으로 쏙 */
  function runIn(who, fx, kind) {
    if (!who || !who.animate) return;
    var a = [], n = 8; for (var k = 0; k <= n; k++) { var t = k / n; a.push({ transform: 'translateX(' + (-190 * (1 - t) * (1 - t)) + 'px) translateY(' + (k < n && k % 2 ? -10 : 0) + 'px) rotate(' + (k < n ? (k % 2 ? 4 : -4) : 0) + 'deg)', opacity: k === 0 ? 0 : 1, offset: t }); }
    who.animate(a, { duration: 1100, easing: 'linear' });
    var col = kind === 'lab' ? ['#BFE6F5', '#E8F7FF', '#CDEBD9'] : ['#C9A27A', '#9BD3A8', '#E3C79B'];
    setTimeout(function () { try { var r = who.getBoundingClientRect(), o = fx.getBoundingClientRect(); for (var k = 0; k < 9; k++) { var d = D.createElement('i'); var sz = 6 + Math.random() * 8; d.style.cssText = 'position:absolute;left:' + (r.left - o.left + r.width * (0.3 + Math.random() * 0.4)) + 'px;top:' + (r.bottom - o.top - 12) + 'px;width:' + sz + 'px;height:' + sz + 'px;border-radius:50%;background:' + col[k % 3]; fx.appendChild(d); d.animate([{ transform: 'translate(0,0) scale(1)', opacity: .95 }, { transform: 'translate(' + (Math.random() * 70 - 50) + 'px,' + (-20 - Math.random() * 40) + 'px) scale(.3)', opacity: 0 }], { duration: 700 + Math.random() * 300, easing: 'ease-out', fill: 'forwards' }); } } catch (e) {} }, 950);
  }
  function intoCard(ov, fx, target, key, done) {
    var ok = false;
    var fin = function () { if (ok) return; ok = true; try { if (key) W.localStorage.setItem(key, '1'); } catch (e) {} if (target) { target.classList.remove('vc-hid'); target.style.visibility = ''; try { target.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: 'ease-out' }); } catch (e) {} } if (done) { try { done(); } catch (e) {} } };
    var who = ov && ov.querySelector('.who'), im = who && who.querySelector('img');
    if (!im || !target || !im.animate) { fin(); return null; }
    var go = setTimeout(function () {
      var a = im.getBoundingClientRect(), b = target.getBoundingClientRect(), o = fx.getBoundingClientRect(); var z = (o.width / (fx.offsetWidth || o.width)) || 1;
      if (!(b.width > 0) || !(a.width > 0)) { fin(); return; }
      var c = im.cloneNode(true); c.className = ''; c.style.cssText = 'position:absolute;left:' + ((a.left - o.left) / z) + 'px;top:' + ((a.top - o.top) / z) + 'px;width:' + (a.width / z) + 'px;height:' + (a.height / z) + 'px;object-fit:contain;transform-origin:0 0';
      fx.appendChild(c); who.style.opacity = '0';
      var dx = (b.left - a.left) / z, dy = (b.top - a.top) / z, sc = Math.min(1.4, (b.height / a.height) || 1);
      var an = c.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: 'translate(' + (dx * 0.5) + 'px,' + (dy * 0.5 - 60) + 'px) scale(' + ((1 + sc) / 2) + ')', offset: .5 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sc + ')', opacity: 1, offset: .88 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sc + ')', opacity: 0 }], { duration: 1000, easing: 'ease-in-out', fill: 'forwards' });
      an.onfinish = fin;
    }, 500);
    return function () { clearTimeout(go); fin(); };
  }
  function esc(x) { return String(x || '').replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function rectOf(ov, el) {
    if (!el) return null; var r = el.getBoundingClientRect(); if (!r.width && !r.height) return null;
    var o = ov.getBoundingClientRect(), z = (o.width / (ov.offsetWidth || o.width)) || 1;
    return { left: (r.left - o.left) / z, top: (r.top - o.top) / z, width: r.width / z, height: r.height / z, bottom: (r.bottom - o.top) / z, right: (r.right - o.left) / z, cx: (r.left + r.width / 2 - o.left) / z, cy: (r.top + r.height / 2 - o.top) / z };
  }
  function hiddenFrame() { try { var f = W.frameElement; return !!(f && !(f.offsetWidth > 0)); } catch (e) { return false; } }
  /* 12/22: 숨겨진 화면(캐시된 탭)에서는 안내를 띄우지 않고, 탭을 떠나면 남은 안내를 치움 → 돌아오면 그때 단계에 맞게 다시 */
  setInterval(function () { try { var o = D.getElementById('hl-onb'); if (o && hiddenFrame()) o.remove(); } catch (e) {} }, 1000);
  function coach(ST, opt) {
    opt = opt || {}; var KO = ko(); if (hiddenFrame()) return;
    var old = D.getElementById('hl-onb'); if (old) old.remove();
    var ov = D.createElement('div'); ov.id = 'hl-onb'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    var pg = '';
    if (opt.prog != null) { var P = Math.min(opt.prog, 5), L0 = ls(), PS = +((L0 && L0.getItem('yoolmi-onb-pg')) || 0), NEW = P > PS; if (NEW && L0) L0.setItem('yoolmi-onb-pg', String(P)); pg = '<div class="pg" aria-label="' + (KO ? '한글 나라 첫 여행 ' : 'Primer viaje ') + (Math.min(P, 4) + 1) + '/5">' + PROG.map(function (w, k) { return '<i class="' + (k < P ? 'd' + (k === P - 1 && NEW ? ' go' : '') : k === P ? 'n' : '') + '"></i>'; }).join('') + (P < 5 ? '<b>' + (KO ? PROG[P][0] : PROG[P][1]) + '</b>' : '') + '</div>'; }
    ov.innerHTML = '<style>' + CSS + '</style><div class="hole"><span class="ring"></span></div><div class="fx"></div>' + (opt.noSkip ? '' : '<button type="button" class="sk">' + (KO ? '건너뛰기' : 'Saltar') + '</button>') + '<div class="who"></div><div class="bub"><div class="n"></div><div class="x"></div><div class="f">' + pg + '<div class="h"></div></div></div>';
    D.body.appendChild(ov);
    var hole = ov.querySelector('.hole'), who = ov.querySelector('.who'), bub = ov.querySelector('.bub'), fx = ov.querySelector('.fx');
    ['touchmove', 'wheel'].forEach(function (ev) { ov.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false }); });
    var i = -1, busy = false, clean = null, lastC = '', R = null;
    function place() {
      var s = ST[i]; var vw = ov.offsetWidth, vh = ov.offsetHeight; R = rectOf(ov, s.t ? s.t() : null); var pad = 6;
      if (R) { hole.className = 'hole'; hole.style.left = (R.left - pad) + 'px'; hole.style.top = (R.top - pad) + 'px'; hole.style.width = (R.width + pad * 2) + 'px'; hole.style.height = (R.height + pad * 2) + 'px'; var sq = Math.abs(R.width - R.height) < 16 && R.width < 140; hole.style.borderRadius = sq ? '50%' : '22px'; hole.firstChild.style.display = ''; }
      else { hole.className = 'hole no'; hole.style.left = (vw / 2) + 'px'; hole.style.top = (vh / 2) + 'px'; hole.style.width = '0px'; hole.style.height = '0px'; hole.firstChild.style.display = 'none'; }
      var bh = bub.offsetHeight, top0 = 90, bot = vh - 20, h = Math.max(172, bh + 20), top;
      if (!R) top = Math.round(vh * 0.52);
      else if (R.bottom + 16 + h <= bot) top = R.bottom + 16;
      else if (R.top - 16 - h >= top0) top = R.top - 16 - h;
      else top = (vh - R.bottom > R.top) ? Math.min(R.bottom + 16, bot - h) : Math.max(top0, R.top - 16 - h);
      top = Math.max(top0, Math.min(top, bot - h));
      who.style.top = top + 'px'; bub.style.top = (top + Math.max(0, 172 - bh - 16)) + 'px';
    }
    function show() {
      var s = ST[i];
      bub.querySelector('.n').textContent = (NAME[s.c] || NAME.ai)[KO ? 0 : 1];
      bub.querySelector('.x').textContent = KO ? s.k : (s.e || s.k);
      bub.querySelector('.h').textContent = s.tap ? (KO ? '빛나는 곳을 눌러 봐요' : 'Toca lo que brilla') : (KO ? '화면을 누르면 다음' : 'Toca para seguir');
      bub.className = 'bub' + (s.c === 'ai' ? ' ai-' + aiSk() : '');
      if (s.c === 'ai') { if (lastC !== 'ai') { who.innerHTML = ''; who.appendChild(aiIcon()); } }
      else { var im = who.querySelector('img'); if (!im) { who.innerHTML = '<img alt="">'; im = who.querySelector('img'); } im.classList.remove('pop'); im.src = src(s.c, s.p); /* 12/24 사장님: 토순이 크기를 일정하게 — 쪼그려 앉거나 앉은 그림은 머리가 커 보여서 줄임 */ im.style.maxHeight = Math.round(172 * (SHRINK[s.c + '-' + s.p] || 1)) + 'px'; void im.offsetWidth; im.classList.add('pop'); }
      if (s.enter) { try { runIn(who, fx, s.enter); } catch (e) {} }
      lastC = s.c;
      if (clean) { try { clean(); } catch (e) {} clean = null; } fx.innerHTML = '';
      place(); requestAnimationFrame(place); clearTimeout(ov._pt1); clearTimeout(ov._pt2); ov._pt1 = setTimeout(place, 450); ov._pt2 = setTimeout(place, 1000);
      if (s.anim) { try { clean = s.anim(fx, R, ov) || null; } catch (e) {} }
    }
    function go(k) {
      if (k >= ST.length) { fin(false); return; }
      busy = true; bub.style.opacity = '0'; who.style.opacity = '0';
      var s = ST[k];
      var run = function () { setTimeout(function () { i = k; show(); bub.style.opacity = '1'; who.style.opacity = '1'; busy = false; }, s.wait || 0); };
      if (s.pre) { try { var r = s.pre(); if (r && r.then) { r.then(run, run); return; } } catch (e) {} }
      run();
    }
    function fin(skipped, el) {
      COOL = Date.now() + 3500;
      if (clean) { try { clean(); } catch (e) {} clean = null; }
      W.removeEventListener('resize', place); ov.style.opacity = '0';
      setTimeout(function () { try { ov.remove(); } catch (e) {} if (el) { try { FWD = 1; el.click(); } catch (x) {} FWD = 0; } if (opt.onEnd) { try { opt.onEnd(!!skipped); } catch (e) {} } }, 280);
    }
    var sk = ov.querySelector('.sk'); if (sk) sk.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); fin(true); });
    var lock = Date.now() + 600;
    ov.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation(); var now = Date.now(); if (busy || now < lock) return; lock = now + 400;
      var s = ST[i];
      if (s.tap) {
        var o = ov.getBoundingClientRect(), z = (o.width / (ov.offsetWidth || o.width)) || 1, x = (e.clientX - o.left) / z, y = (e.clientY - o.top) / z;
        if (!R || x < R.left - 8 || x > R.right + 8 || y < R.top - 8 || y > R.bottom + 8) return;
        var el = s.t && s.t(); if (i >= ST.length - 1) { fin(false, el); return; }
        try { if (el) { FWD = 1; el.click(); } } catch (x2) {} FWD = 0; go(i + 1); return;
      }
      go(i + 1);
    });
    W.addEventListener('resize', place);
    go(0); requestAnimationFrame(function () { ov.style.opacity = '1'; });
    return { end: function () { fin(true); } };
  }
  /* 빛의 씨앗: 화면이 어두워지고 빛 알갱이가 모여 한 줄기로 씨앗 자리에 내려옴 */
  function lightSeed(plant, done) {
    var KO = ko();
    var ov = D.createElement('div'); ov.id = 'hl-seed';
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483002;pointer-events:auto;background:rgba(20,22,48,0);transition:background 1s ease;overflow:hidden;font-family:"Yoolmi Hand",Fredoka,"Noto Sans KR",sans-serif';
    D.body.appendChild(ov);
    var o = ov.getBoundingClientRect(), z = (o.width / (ov.offsetWidth || o.width)) || 1, vw = ov.offsetWidth, vh = ov.offsetHeight;
    var r = plant ? plant.getBoundingClientRect() : null;
    var sx = r ? (r.left + r.width / 2 - o.left) / z : vw / 2, sy = r ? (r.top + r.height * 0.62 - o.top) / z : vh * 0.6;
    if (plant) plant.style.opacity = '0';
    var reduce = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var mk = function (css) { var e = D.createElement('i'); e.style.cssText = 'position:absolute;display:block;' + css; ov.appendChild(e); return e; };
    var cap = D.createElement('div');
    cap.style.cssText = 'position:absolute;left:24px;right:24px;top:30%;text-align:center;color:#FFF6DC;font-size:20px;font-weight:700;line-height:1.5;text-shadow:0 1px 6px rgba(0,0,0,.45);opacity:0;transition:opacity .8s ease;word-break:keep-all';
    ov.appendChild(cap);
    var say = function (t) { cap.style.opacity = '0'; setTimeout(function () { cap.textContent = t; cap.style.opacity = '1'; }, 350); };
    setTimeout(function () { ov.style.background = 'rgba(20,22,48,.62)'; }, 30);
    var L1 = KO ? '한글을 아끼고 바르게 쓰는 마음들이 하나둘 모였어요.' : 'Se juntaron los corazones que cuidan el hangul.';
    var L2 = KO ? '그 마음이 빛이 되어, 한글 나라에 작은 씨앗으로 내려왔어요.' : 'Se volvieron luz y bajaron a Hangulandia como una semilla.';
    if (reduce) { say(L1); setTimeout(function () { say(L2); if (plant) plant.style.opacity = '1'; }, 2200); setTimeout(end, 5000); }
    else {
      setTimeout(function () { say(L1); }, 500);
      var cx = sx, cy = Math.max(70, vh * 0.16), N = 22;
      for (var k = 0; k < N; k++) (function (k) {
        var x0 = Math.random() * vw, y0 = vh * (0.25 + Math.random() * 0.55), s = 4 + Math.random() * 6;
        var p = mk('left:0;top:0;width:' + s + 'px;height:' + s + 'px;border-radius:50%;background:#FFF3B8;box-shadow:0 0 10px 3px rgba(255,226,140,.85);opacity:0');
        p.animate([{ transform: 'translate(' + x0 + 'px,' + y0 + 'px) scale(.4)', opacity: 0 }, { transform: 'translate(' + x0 + 'px,' + (y0 - 30) + 'px) scale(1)', opacity: 1, offset: .25 }, { transform: 'translate(' + (x0 + (cx - x0) * 0.5) + 'px,' + (y0 - 60 + (cy - y0) * 0.5) + 'px) scale(1)', opacity: 1, offset: .6 }, { transform: 'translate(' + cx + 'px,' + cy + 'px) scale(.6)', opacity: .9 }], { duration: 2600, delay: 300 + k * 70, easing: 'ease-in-out', fill: 'forwards' });
      })(k);
      var orb = mk('left:' + (cx - 30) + 'px;top:' + (cy - 30) + 'px;width:60px;height:60px;border-radius:50%;background:radial-gradient(circle,#FFFDF0 0,#FFE9A0 35%,rgba(255,226,140,0) 70%);opacity:0');
      orb.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.3)', offset: .6 }, { opacity: 1, transform: 'scale(1)' }], { duration: 900, delay: 3000, fill: 'forwards' });
      var beam = mk('left:' + (cx - 14) + 'px;top:' + cy + 'px;width:28px;height:' + Math.max(10, sy - cy) + 'px;transform-origin:50% 0;background:linear-gradient(180deg,rgba(255,253,235,.95),rgba(255,233,160,.85) 70%,rgba(255,233,160,0));border-radius:14px;filter:blur(1px);opacity:0');
      beam.animate([{ opacity: 0, transform: 'scaleY(0)' }, { opacity: 1, transform: 'scaleY(1)', offset: .5 }, { opacity: .9, transform: 'scaleY(1)' }, { opacity: 0, transform: 'scaleY(1) scaleX(.2)' }], { duration: 2000, delay: 3900, easing: 'ease-out', fill: 'forwards' });
      setTimeout(function () { orb.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' }); }, 4300);
      var flash = mk('left:' + (sx - 90) + 'px;top:' + (sy - 90) + 'px;width:180px;height:180px;border-radius:50%;background:radial-gradient(circle,rgba(255,250,220,.95) 0,rgba(255,232,150,.5) 40%,rgba(255,232,150,0) 70%);opacity:0');
      flash.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.1)', offset: .35 }, { opacity: 0, transform: 'scale(1.5)' }], { duration: 1400, delay: 4700, fill: 'forwards' });
      setTimeout(function () { say(L2); if (plant) { plant.style.transition = 'opacity .6s ease'; plant.style.opacity = '1'; try { plant.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.08)', offset: .6 }, { transform: 'scale(1)' }], { duration: 700, easing: 'ease-out' }); } catch (e) {} } }, 5000);
      setTimeout(function () { ov.style.background = 'rgba(20,22,48,0)'; }, 7600);
      setTimeout(end, 8600);
    }
    function end() { try { ov.remove(); } catch (e) {} if (plant) { plant.style.opacity = ''; plant.style.transition = ''; } if (done) done(); }
  }
  /* 레벨이 오를 때: 새싹 = 봄비, 꽃잎 = 꽃바람 (12/22 사장님 확정) */
  function levelGift(kind, plant, done) {
    var KO = ko();
    var ov = D.createElement('div'); ov.id = 'hl-seed';
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483002;pointer-events:auto;background:rgba(30,40,60,0);transition:background 1s ease;overflow:hidden;font-family:"Yoolmi Hand",Fredoka,"Noto Sans KR",sans-serif';
    D.body.appendChild(ov);
    var o = ov.getBoundingClientRect(), z = (o.width / (ov.offsetWidth || o.width)) || 1, vw = ov.offsetWidth, vh = ov.offsetHeight;
    var r = plant ? plant.getBoundingClientRect() : null, S = r ? r.width / z : vw * .6;
    var sx = r ? (r.left + r.width / 2 - o.left) / z : vw / 2, sy = r ? (r.top + r.height * 0.6 - o.top) / z : vh * 0.6;
    if (plant) plant.style.opacity = '0';
    var mk = function (css) { var e = D.createElement('i'); e.style.cssText = 'position:absolute;display:block;' + css; ov.appendChild(e); return e; };
    var cap = D.createElement('div');
    cap.style.cssText = 'position:absolute;left:24px;right:24px;top:30%;text-align:center;color:#FFF6DC;font-size:20px;font-weight:700;line-height:1.5;text-shadow:0 1px 6px rgba(0,0,0,.45);opacity:0;transition:opacity .8s ease;word-break:keep-all';
    ov.appendChild(cap);
    var say = function (t) { cap.style.opacity = '0'; setTimeout(function () { cap.textContent = t; cap.style.opacity = '1'; }, 350); };
    setTimeout(function () { ov.style.background = kind === 'rain' ? 'rgba(40,52,78,.5)' : 'rgba(70,40,70,.38)'; }, 30);
    var reveal = function () { if (!plant) return; plant.style.transition = 'opacity .6s ease'; plant.style.opacity = '1'; try { plant.animate([{ transform: 'scale(.2) translateY(30px)', filter: 'brightness(1.8)' }, { transform: 'scale(1.1)', filter: 'brightness(1.3)', offset: .6 }, { transform: 'none', filter: 'none' }], { duration: 1100, easing: 'cubic-bezier(.3,1.3,.5,1)' }); } catch (e) {} };
    var flash = function (t) { var f = mk('left:' + (sx - S * .55) + 'px;top:' + (sy - S * .55) + 'px;width:' + (S * 1.1) + 'px;height:' + (S * 1.1) + 'px;border-radius:50%;background:radial-gradient(circle,rgba(255,250,220,.95) 0,rgba(255,232,150,.5) 40%,rgba(255,232,150,0) 70%);opacity:0'); f.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.1)', offset: .35 }, { opacity: 0, transform: 'scale(1.5)' }], { duration: 1500, delay: t, fill: 'forwards' }); };
    if (kind === 'rain') {
      say(KO ? '산 위로 구름이 몰려와요.' : 'Las nubes llegan sobre la montaña.');
      for (var c = 0; c < 4; c++) { var cl = mk('left:' + (sx - S * .5 + c * S * .25) + 'px;top:' + (sy - S * 1.1) + 'px;width:' + (S * .5) + 'px;height:' + (S * .22) + 'px;border-radius:999px;background:#F2F6FB;box-shadow:0 6px 0 rgba(160,180,210,.6);opacity:0'); cl.animate([{ opacity: 0, transform: 'translateX(' + (c < 2 ? -120 : 120) + 'px)' }, { opacity: .95, transform: 'none' }], { duration: 1400, delay: 300 + c * 150, easing: 'ease-out', fill: 'forwards' }); }
      for (var k = 0; k < 26; k++) (function (k) { var x = sx - S * .5 + Math.random() * S, d = mk('left:' + x + 'px;top:' + (sy - S * .95) + 'px;width:3px;height:12px;border-radius:3px;background:rgba(170,210,240,.85);opacity:0'); d.animate([{ opacity: 0, transform: 'translateY(0)' }, { opacity: 1, transform: 'translateY(' + (S * .4) + 'px)', offset: .5 }, { opacity: 0, transform: 'translateY(' + (S * .9) + 'px)' }], { duration: 800, delay: 1700 + (k % 13) * 120, iterations: 2 }); })(k);
      var big = mk('left:' + (sx - 9) + 'px;top:' + (sy - S * .95) + 'px;width:18px;height:26px;border-radius:50% 50% 50% 50% / 62% 62% 40% 40%;background:radial-gradient(circle at 40% 35%,#FFFFFF,#BFE6FF 60%,#8CCBF0);box-shadow:0 0 14px 5px rgba(200,235,255,.9);opacity:0');
      big.animate([{ opacity: 0, transform: 'translateY(0) scale(.5)' }, { opacity: 1, transform: 'translateY(0) scale(1)', offset: .2 }, { opacity: 1, transform: 'translateY(' + (S * .92) + 'px) scale(1)', offset: .9 }, { opacity: 0, transform: 'translateY(' + (S * .95) + 'px) scale(2,.3)' }], { duration: 1600, delay: 3600, easing: 'ease-in', fill: 'forwards' });
      for (var j = 0; j < 8; j++) (function (j) { var a = Math.PI + (j / 7) * Math.PI, sp = mk('left:' + (sx - 4) + 'px;top:' + (sy - 4) + 'px;width:8px;height:8px;border-radius:50%;background:#BFE6FF;opacity:0'); sp.animate([{ opacity: 0, transform: 'translate(0,0)' }, { opacity: 1, transform: 'translate(' + (Math.cos(a) * 30) + 'px,' + (Math.sin(a) * 26) + 'px)', offset: .5 }, { opacity: 0, transform: 'translate(' + (Math.cos(a) * 46) + 'px,' + (Math.sin(a) * 10) + 'px)' }], { duration: 700, delay: 5150, fill: 'forwards' }); })(j);
      flash(5200); setTimeout(function () { say(KO ? '따뜻한 봄비가 씨앗을 깨웠어요. 이제 새싹이 되었어요!' : 'La lluvia de primavera despertó la semilla. ¡Ahora es un brote!'); reveal(); }, 5300);
    } else {
      say(KO ? '하늘에서 꽃바람이 불어와요.' : 'Sopla un viento de flores desde el cielo.');
      var C = ['#F9C9D6', '#FBD9E2', '#FFE3A8', '#F6B8C8', '#FFFFFF'];
      for (var k2 = 0; k2 < 30; k2++) (function (k) { var a0 = Math.random() * 6.28, R0 = S * (1.2 + Math.random() * .6), p = mk('left:' + (sx - 7) + 'px;top:' + (sy - 5) + 'px;width:14px;height:10px;border-radius:70% 0 70% 0;background:' + C[k % C.length] + ';box-shadow:0 0 4px rgba(255,255,255,.7);opacity:0'); var fr = []; for (var t = 0; t <= 6; t++) { var f = t / 6, rr = R0 * (1 - f) + 6, ang = a0 + f * 5.5; fr.push({ transform: 'translate(' + (Math.cos(ang) * rr) + 'px,' + (Math.sin(ang) * rr * .6 - (1 - f) * S * .7) + 'px) rotate(' + (f * 540) + 'deg)', opacity: t === 0 ? 0 : (t === 6 ? 0 : 1) }); } p.animate(fr, { duration: 3200, delay: 400 + k * 70, easing: 'ease-in-out', fill: 'forwards' }); })(k2);
      var bud = mk('left:' + (sx - 18) + 'px;top:' + (sy - 22) + 'px;width:36px;height:44px;border-radius:50% 50% 45% 45%;background:radial-gradient(circle at 45% 35%,#FFF0F4,#F6B8C8 60%,#E98AA6);box-shadow:0 0 18px 6px rgba(255,210,225,.8);opacity:0');
      bud.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1)', offset: .5 }, { opacity: 1, transform: 'scale(1.15,.9)', offset: .8 }, { opacity: 0, transform: 'scale(2.2)' }], { duration: 1800, delay: 3800, fill: 'forwards' });
      flash(5300); setTimeout(function () { say(KO ? '꽃바람이 꽃씨를 데려왔어요. 이제 꽃을 피워 봐요!' : 'El viento de flores trajo una semilla. ¡Ahora hazla florecer!'); reveal(); }, 5400);
    }
    setTimeout(function () { ov.style.background = 'rgba(0,0,0,0)'; }, 7800);
    setTimeout(function () { try { ov.remove(); } catch (e) {} if (plant) { plant.style.opacity = ''; plant.style.transition = ''; } if (done) done(); }, 8800);
  }
  /* 마을 토순이: 카드 옆에서 걸어 나와 제자리에 섬 */
  function walkIn(el, delay, fromRight) {
    if (!el || !el.animate) return; var dx = fromRight ? 90 : -90;
    el.style.opacity = '0';
    setTimeout(function () {
      el.style.opacity = '';
      var a = [], n = 6; for (var k = 0; k <= n; k++) { var t = k / n; a.push({ transform: 'translateX(' + (dx * (1 - t)) + 'px) translateY(' + (k % 2 ? -5 : 0) + 'px) rotate(' + (k === n ? 0 : (k % 2 ? 3 : -3)) + 'deg)', opacity: k === 0 ? 0 : 1, offset: t }); }
      el.animate(a, { duration: 1300, easing: 'linear' });
      setTimeout(function () { try { el.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(0)' }], { duration: 700, easing: 'ease-in-out' }); } catch (e) {} }, 1350);
    }, delay || 0);
  }
  /* 아직 열리지 않은 탭: 한 줄 안내만 하고 들어가지 않음 */
  function toast(t) { var o = D.getElementById('hl-onb-t'); if (o) o.remove(); o = D.createElement('div'); o.id = 'hl-onb-t'; o.setAttribute('role', 'status'); o.style.cssText = 'position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 92px);transform:translateX(-50%);z-index:2147483003;max-width:86vw;background:#FFFBF3;border:2px solid #8A766B;border-radius:999px;padding:10px 18px;font:700 15px "Yoolmi Hand",Fredoka,"Noto Sans KR",sans-serif;color:#3F3129;white-space:nowrap;opacity:0;transition:opacity .25s'; o.textContent = t; D.body.appendChild(o); requestAnimationFrame(function () { o.style.opacity = '1'; }); setTimeout(function () { o.style.opacity = '0'; setTimeout(function () { try { o.remove(); } catch (e) {} }, 300); }, 2300); }
  function cafeOpen() { try { var l = W.localStorage; var R = JSON.parse(l.getItem('yoolmi-cafe-rec') || 'null'); if (R && Object.keys(R).some(function (id) { return R[id] && R[id].m && !/[345]$/.test(id); })) return true; var C = JSON.parse(l.getItem('yoolmi-cafe') || 'null'); return !!(C && (C.day || 0) > 0); } catch (e) { return true; } }
  function gate(href) {
    var st = get(), KO = ko(), early = ['seed', 'home', 'story', 'book'].indexOf(st) >= 0;
    var isW = /Quiz\.dc\.html#words/.test(href), isV = !isW && /Quiz\.dc\.html(\?|$|#(?!words))/.test(href), isC = /Cafe\.dc\.html/.test(href) && !/lab=1/.test(href);
    if (early && (isW || isV || isC)) return st === 'book' ? (KO ? '책 1권을 먼저 읽어 주세요' : 'Primero lee un libro') : (KO ? '한글 이야기를 먼저 봐 주세요' : 'Primero mira la historia del hangul');
    if (isC && !cafeOpen()) return KO ? '레시피를 얻고 메뉴를 만들면 카페 문이 열려요' : 'El café se abre cuando haces tu primera receta';
    return '';
  }
  D.addEventListener('click', function (e) { try { var a = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (!a) return; var m = gate(a.getAttribute('href') || ''); if (!m) return; e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); toast(m); } catch (x) {} }, true);
  /* 12/24 사장님: 첫 온보딩 중에는 토순이·AI가 가리키는 것만 눌림. 안내 말풍선이 잠깐 사라진 사이(화면 넘어갈 때)에도 아래 탭으로 다른 곳에 가지 않게 막음. 같은 자리에서 6번 넘게 누르면(안내가 안 뜨는 버그일 수도) 풀어 줌 */
  var NB = 0, NBT = 0;
  D.addEventListener('click', function (e) { try { var st = get(); if (!st || st === 'done' || FWD) return; if (D.getElementById('hl-onb')) return; var a = e.target && e.target.closest ? e.target.closest('nav a[href], nav button') : null; if (!a) return; if (Date.now() - NBT > 20000) NB = 0; NBT = Date.now(); if (++NB > 6) return; e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); toast(ko() ? '토순이 안내를 먼저 따라가 봐요' : 'Primero sigue a Tosuni'); } catch (x) {} }, true);
  /* 화면이 보일 때 1.5초마다 다시 확인 (iframe 화면은 떠난 뒤에도 남아 있으므로) */
  function blocked() { /* 껍데기(index)의 시작 화면·이야기 영상이 떠 있으면 기다림 */ try { var P = W.parent && W.parent !== W ? W.parent.document : D; if (P.getElementById('hl-sp') || P.getElementById('hl-story') || P.getElementById('hl-aipick')) return true; if (P !== D && get() === 'seed' && ls() && ls().getItem('yoolmi-ai-pick') !== '1') return true; /* 12/22: AI를 먼저 고른 뒤 빛의 씨앗 */ var f = W.frameElement; if (f && !(f.offsetWidth > 0)) return true; } catch (e) {} return false; }
  function tick(fn) { setInterval(function () { try { if (!(W.innerWidth > 0) || D.hidden || blocked() || D.getElementById('hl-onb') || D.getElementById('hl-seed') || Date.now() < COOL) return; var st = get(); if ((!st || st === 'done') && !pend()) return; fn(); } catch (e) {} }, 1500); }
  function pend() { /* 장소 첫 방문 안내가 남아 있음 */ var P = { map: 'story', vil: 'vil|lab', farm: 'farm' }; for (var k in P) { if (new RegExp('^(' + P[k] + ')$').test(pget(k))) return true; } return false; }
  /* 자라면서 열리는 것: 새 온보딩을 마친 사람에게만, 하나씩 한 번 */
  function seen(id) { try { var o = JSON.parse(W.localStorage.getItem('yoolmi-onb-seen') || '{}') || {}; return !!o[id]; } catch (e) { return true; } }
  function mark(id) { try { var o = JSON.parse(W.localStorage.getItem('yoolmi-onb-seen') || '{}') || {}; o[id] = Date.now(); W.localStorage.setItem('yoolmi-onb-seen', JSON.stringify(o)); } catch (e) {} }
  function grown(list) { if (get() !== 'done' || D.getElementById('hl-onb') || D.getElementById('hl-seed') || blocked() || Date.now() < COOL) return false; for (var i = 0; i < list.length; i++) { var it = list[i]; if (seen(it.id)) continue; var ok = false; try { ok = it.when(); } catch (e) {} if (!ok) continue; mark(it.id); coach(typeof it.steps === 'function' ? it.steps() : it.steps, { noSkip: true }); return true; } return false; }
  W.HLOnb = { pget: pget, pset: pset, grown: grown, seen: seen, mark: mark, levelGift: levelGift, blocked: blocked, gate: gate, toast: toast, cafeOpen: cafeOpen, tick: tick, coach: coach, get: get, set: set, lightSeed: lightSeed, walkIn: walkIn, intoCard: intoCard, src: src, ko: ko };
})();
