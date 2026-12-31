/* onb.js — 첫 온보딩 (2026-12-22, 사장님 확정 대본: claude/app-onboarding-script-2026-12-22.md)
   HLOnb.coach(steps, opt)
     step: { t: () => element|null, c: 'ai'|'exp'|'farm'|'lab'|'bar', p: 'hi'|'point'|'talk'|'wow'|'joy'|'think',
             k: koText, e: esText, tap: true (사용자가 조명 안을 눌러야 넘어감, 그 요소를 눌러 줌),
             anim: (layer, rect) => cleanup, pre: fn, wait: ms }
     opt:  { key: 껐다 켜도 하던 말부터, noSkip, onEnd(skipped) }
   HLOnb.get() / set(v) : 진행 단계 (yoolmi-app-onb)
   HLOnb.lightSeed(plantEl, done) : 별빛 → 별씨 → 씨앗
   HLOnb.walkIn(el, delay) : 마을 토순이가 옆에서 걸어 나옴 */
(function () {
  'use strict';
  var W = window, D = document, K = 'yoolmi-app-onb', COOL = 0, FWD = 0;
  function ls() { try { return W.localStorage; } catch (e) { return null; } }
  function ko() { try { return (W.localStorage.getItem('yoolmi-lang') || 'ko') !== 'es'; } catch (e) { return true; } }
  /* 12/31: 새 첫 안내 = 씨앗(seed) → 홈(home) → 맵(map) → 끝(done). 옛 안내의 단계에 멈춘 학생은 끝난 것으로 옮기고, 다음 한마디는 그 일이 생길 때 */
  var OLD = { words: 1, town: 1, end: 1, wrap: 1, story: 1, book: 1, vil: 1, farm: 1, farm2: 1, lab: 1 };
  function get() { var l = ls(), g = l ? (l.getItem(K) || '') : 'done'; if (OLD[g]) { finish(); return 'done'; } return g; }
  function finish() { var l = ls(); if (!l) return; ['main', 'map', 'quiz', 'tip-water'].forEach(function (k) { l.setItem('yoolmi-tour-' + k, 'done'); }); l.setItem('yoolmi-tour', 'done'); l.removeItem('yoolmi-onb-flow'); l.removeItem('yoolmi-plant-anim'); pset('map', 'home'); if (!pget('vil')) pset('vil', 'vil'); if (!pget('farm')) pset('farm', 'farm'); ['home', 'mp-story', 'mp-ch', 'mp-ss', 'tent', 'vil'].forEach(function (k) { l.removeItem('yoolmi-onb-at-' + k); }); l.setItem(K, 'done'); try { W.parent.__ndgCold = 1; W.parent.__ndgWant = null; } catch (e) {} /* 첫날 이 자리에서는 AI가 한마디씩 직접 말함 */ }
  /* 12/24 사장님: 첫 온보딩은 홈 둘러보기만. 맵·마을·텃밭은 처음 들어갈 때 그곳 안내(장소마다 따로 기록) */
  function pget(pl) { var l = ls(); return l ? (l.getItem('yoolmi-onb-' + pl) || '') : 'done'; }
  function pset(pl, v) { var l = ls(); if (l) l.setItem('yoolmi-onb-' + pl, v); }
  function set(v) { var l = ls(); if (l) l.setItem(K, v); }
  var NAME = { ai: ['HANGULANDIA AI', 'HANGULANDIA IA'], exp: ['탐험 토순이', 'Tosuni exploradora'], farm: ['농부 토순이', 'Tosuni granjera'], lab: ['연구소 토순이', 'Tosuni científica'], bar: ['바리스타 토순이', 'Tosuni barista'] };
  var BARP = { hi: 'wave', point: 'point', talk: 'thumb', wow: 'wow', joy: 'cheer', think: 'think', bow: 'bow', heart: 'heart', tray: 'tray' };
  var SHRINK = { 'farm-rest': .82, 'farm-think': .8, 'farm-wow': .86 };
  function src(c, p) { if (c === 'bar') return 'media/cf-sr-' + (BARP[p] || 'wave') + '.webp'; return 'media/onb-' + c + '-' + (p || 'hi') + '.webp'; }
  ['exp', 'farm', 'lab'].forEach(function (c) { ['hi', 'point', 'talk', 'wow', 'joy', 'think'].forEach(function (p) { var im = new Image(); im.src = src(c, p); }); });
  var AISVG = '<svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z" fill="#F2A65A"/><circle cx="19.5" cy="4.5" r="1.8" fill="#9BD3A8"/></svg>';
  var CSS = '#hl-onb{position:fixed;inset:0;z-index:2147483001;touch-action:none;font-family:"Yoolmi Hand",Fredoka,"Noto Sans KR",sans-serif;color:#3F3129;opacity:0;transition:opacity .3s ease;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}'
    + '#hl-onb .hole{position:absolute;border-radius:20px;box-shadow:0 0 0 200vmax rgba(40,28,22,.58);transition:all .35s ease;pointer-events:none}'
    + '#hl-onb .hole.no{box-shadow:0 0 0 200vmax rgba(40,28,22,.42)}'
    + '#hl-onb .ring{position:absolute;inset:-6px;border-radius:inherit;border:3px solid #FFE58A;animation:hoR 1.6s ease-in-out infinite}@keyframes hoR{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.05);opacity:.7}}'
    + '#hl-onb .sk{position:absolute;right:12px;top:calc(env(safe-area-inset-top,0px) + 12px);z-index:3;background:rgba(40,30,24,.55);border:0;border-radius:999px;color:#fff;font:inherit;font-size:14px;text-decoration:none;opacity:1;padding:7px 14px;cursor:pointer}/* 12/23 시연: 건너뛰기가 하트·탭·책 쪽수 위에 겹쳐 보이던 것 → 맨 위 모서리, 어두운 알약 바탕 */'
    + '#hl-onb .who{position:absolute;left:6px;width:148px;height:172px;display:flex;align-items:flex-end;justify-content:center;transition:top .35s ease,opacity .25s}'
    + '#hl-onb .who img{max-height:172px;max-width:148px;display:block;scale:-1 1}/* 12/24 사장님: 토순이가 오른쪽 말풍선을 마주 보게 */'
    + '#hl-onb .who img.pop{animation:hoP .45s cubic-bezier(.3,1.4,.5,1) both}@keyframes hoP{0%{transform:scale(.7) translateY(12px);opacity:0}70%{transform:scale(1.05)}100%{transform:none;opacity:1}}'
    + '#hl-onb .who .ai2{will-change:transform}' /* 12/30: 동작 줄이기 폰에서 AI 둘레에 검은 네모가 생기던 것 */
    + '#hl-onb .who .ai{width:76px;height:76px;margin-bottom:24px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFE0B8,#F6B8B0);display:flex;align-items:center;justify-content:center;box-shadow:0 0 22px rgba(255,214,140,.8);animation:hoF 2.4s ease-in-out infinite}@keyframes hoF{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}'
    + '#hl-onb .who.me img{max-width:none;max-height:none;width:100%;height:100%;scale:none}#hl-onb .bub.me:before{content:"";position:absolute;left:50%;top:-9px;width:14px;height:14px;margin-left:-7px;background:#FFFBF3;border:2px solid #8A766B;border-right:0;border-bottom:0;transform:rotate(45deg)}#hl-onb .bub.me.up:before{top:auto;bottom:-9px;transform:rotate(225deg)}'
    + '#hl-onb .bub{position:absolute;left:150px;right:12px;max-width:300px;background:#FFFBF3;border:2px solid #8A766B;border-radius:20px;padding:11px 14px 12px;box-sizing:border-box;transition:top .35s ease,opacity .25s}'
    + '#hl-onb .bub[class*=ai-]{left:122px}#hl-onb.es .bub:not(.me){left:140px;right:10px;padding-left:12px;padding-right:12px}#hl-onb.es .bub[class*=ai-]{left:122px}#hl-onb.es .bub .x{font-size:16px}' /* 12/31: 말은 두 줄까지. 스페인어는 길어서 칸을 조금 넓힘 */
    + '#hl-onb .bub .n{font-size:12.5px;font-weight:700;color:#A08B7C;margin-bottom:3px}'
    + '#hl-onb .bub .x{font-size:17px;font-weight:700;line-height:1.4;word-break:keep-all;white-space:pre-line;text-wrap:pretty}'
    + '#hl-onb .bub .f{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px 8px;margin-top:6px}'
    + '#hl-onb .bub .h{font-size:13px;color:#A08B7C;font-weight:700;margin-left:auto;text-align:right}'
    + '#hl-onb .who .ai2{width:96px;height:96px;margin-bottom:26px;display:flex;align-items:center;justify-content:center;animation:hoF 2.4s ease-in-out infinite}'
    + '#hl-onb .who .ai.sk-bubble{background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.95) 0 10%,rgba(255,255,255,.2) 30%,transparent 60%),conic-gradient(from 0deg,rgba(255,170,220,.6),rgba(170,220,255,.6),rgba(200,255,220,.6),rgba(255,230,160,.6),rgba(255,170,220,.6))}'
    + '#hl-onb .who .ai.sk-firefly{background:radial-gradient(circle,#4B4380,#1E1B4B)}#hl-onb .who .ai.sk-ink{background:radial-gradient(circle,#5A524C,#2F2A27)}'
    + '#hl-onb .bub.ai-star{background:radial-gradient(120% 70% at 85% 0%,#FFE3BE 0,rgba(255,227,190,0) 60%),#FFF8EC;border-color:#E9B57C}#hl-onb .bub.ai-star .n{color:#C07A2C}'
    + '#hl-onb .bub.ai-bubble{background:linear-gradient(160deg,#F4ECFF 0,#E9F7FB 55%,#FFF4FA 100%);border-color:#A99BD6}#hl-onb .bub.ai-bubble .n{color:#8A5AAE}'
    + '#hl-onb .bub.ai-firefly{background:radial-gradient(90% 60% at 80% 0%,#3B3F78 0,rgba(59,63,120,0) 70%),linear-gradient(180deg,#262A52,#1E2240);border-color:#4B4380;color:#F3EEDC}#hl-onb .bub.ai-firefly .n{color:#E8C24A}#hl-onb .bub.ai-firefly .h{color:#BDB6E6}'
    + '#hl-onb .bub.ai-ink{background:radial-gradient(60% 45% at 100% 0%,rgba(46,39,36,.16) 0,rgba(46,39,36,.06) 45%,rgba(46,39,36,0) 70%),radial-gradient(40% 30% at 0% 100%,rgba(62,156,134,.12) 0,rgba(62,156,134,0) 70%),#FBF7EE;border-color:#5A524C}#hl-onb .bub.ai-ink .n{color:#2F7E6C}#hl-onb .bub.ai-ink:after{content:"";position:absolute;right:12px;top:12px;width:11px;height:11px;border-radius:2px;background:rgba(196,72,58,.65)}'
    + '#hl-onb .fx{position:absolute;inset:0;pointer-events:none;overflow:hidden}'
    + '@media (orientation:portrait){#hl-onb{left:max(0px,calc(50% - 195px));right:max(0px,calc(50% - 195px))}}/* 12/30 고양이: 세운 태블릿(iPad Mini · Air)에서 토순이 · 건너뛰기가 가운데 폰 화면 밖 검은 곳에 나오던 것 → 안내 판을 390 틀 안으로. 폰(390 이하)은 그대로, 가로(카페)도 그대로 */';
  function aiSk() { try { var eq = JSON.parse(W.localStorage.getItem('yoolmi-equip') || '{}') || {}, ow = JSON.parse(W.localStorage.getItem('yoolmi-owned') || '[]') || []; var k = eq.ai; return (k && ow.indexOf(k) >= 0 ? k : 'ai_star').replace('ai_', ''); } catch (e) { return 'star'; } }
  function aiIcon() {
    /* 12/22 사장님: 고른 AI 모습 그대로 (홈 AI 아이콘을 그대로 복사) */
    try {
      var src0 = D.querySelector('[data-tsn] .tsn-ai');
      if (src0 && parseFloat(getComputedStyle(src0).width) > 20) { /* 12/26: 홈 AI가 접혀 있어도(투명) 고른 AI 모습 그대로 */
        var cp = function (a, b) { var cs = getComputedStyle(a), t = ''; for (var q = 0; q < cs.length; q++) { var n = cs[q]; if (/^(transition|will-change|cursor|pointer-events|position|left|top|right|bottom|inset|margin|z-index|visibility)/.test(n)) continue; t += n + ':' + cs.getPropertyValue(n) + ';'; } b.setAttribute('style', t); for (var c = 0; c < a.children.length; c++) cp(a.children[c], b.children[c]); };
        var cl = src0.cloneNode(true); cp(src0, cl); cl.removeAttribute('id'); cl.setAttribute('aria-hidden', 'true'); cl.style.position = 'relative'; cl.style.transform = 'scale(1.55)'; cl.style.margin = '0'; cl.style.opacity = '1'; cl.style.inset = 'auto'; cl.style.flex = 'none'; cl.removeAttribute('onclick');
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
  
  function rectOf(ov, el) {
    if (!el) return null; var gm = el.closest && el.closest('.gm'), wat = gm && el.matches('.cz-w'); if (gm && el.matches('.plant-sway')) el = el.closest('.pl-btn') || el; /* 그림 둘레 빈 곳은 뺌 */ var r = el.getBoundingClientRect(); if (!r.width && !r.height) return null;
    if (wat) { /* 게임 홈: 물뿌리개 그림과 이름까지 한 칸으로 */ var a = [r.left, r.top, r.right, r.bottom]; [].forEach.call(el.querySelectorAll(':scope>img'), function (e) { var b = e.getBoundingClientRect(); a = [Math.min(a[0], b.left), Math.min(a[1], b.top), Math.max(a[2], b.right), Math.max(a[3], b.bottom + b.height * .72)]; }); r = { left: a[0], top: a[1], right: a[2], bottom: a[3], width: a[2] - a[0], height: a[3] - a[1] }; }
    var o = ov.getBoundingClientRect(), z = (o.width / (ov.offsetWidth || o.width)) || 1;
    return { left: (r.left - o.left) / z, top: (r.top - o.top) / z, width: r.width / z, height: r.height / z, bottom: (r.bottom - o.top) / z, right: (r.right - o.left) / z, cx: (r.left + r.width / 2 - o.left) / z, cy: (r.top + r.height / 2 - o.top) / z };
  }
  function hiddenFrame() { try { var f = W.frameElement; return !!(f && !(f.offsetWidth > 0)); } catch (e) { return false; } }
  /* 12/22: 숨겨진 화면(캐시된 탭)에서는 안내를 띄우지 않고, 탭을 떠나면 남은 안내를 치움 → 돌아오면 그때 단계에 맞게 다시 */
  setInterval(function () { try { var o = D.getElementById('hl-onb'); if (o && hiddenFrame()) o.remove(); } catch (e) {} }, 1000);
  function coach(ST, opt) {
    opt = opt || {}; var KO = ko(); if (hiddenFrame()) return;
    var old = D.getElementById('hl-onb'); if (old) old.remove(); try { W.HLNudge.hide(); } catch (e) {} /* 미션 말풍선과 겹쳐 말하지 않게 */
    var ov = D.createElement('div'); ov.id = 'hl-onb'; if (!KO) ov.className = 'es'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = '<style>' + CSS + '</style><div class="hole"><span class="ring"></span></div><div class="fx"></div>' + (opt.noSkip ? '' : '<button type="button" class="sk">' + (KO ? '건너뛰기' : 'Saltar') + '</button>') + '<div class="who"></div><div class="bub"><div class="n"></div><div class="x"></div><div class="f"><div class="h"></div></div></div>';
    D.body.appendChild(ov);
    var hole = ov.querySelector('.hole'), who = ov.querySelector('.who'), bub = ov.querySelector('.bub'), fx = ov.querySelector('.fx');
    ['touchmove', 'wheel'].forEach(function (ev) { ov.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false }); });
    var i = -1, busy = false, clean = null, lastC = '', R = null;
    /* 2026-12-26 사장님 "AI가 2개 나오는 게 어색해": 말하던 AI가 홈의 자기 자리로 날아가 앉고(s.sit), 그 뒤로는 그 자리에서 말함 → 화면에 AI는 늘 하나 */
    var seat = null, seatEl = function () { return D.querySelector('[data-tsn] .tsn-ai'); };
    function sitOn() { if (ov.querySelector('.sitcss')) return; var c = D.createElement('style'); c.className = 'sitcss'; c.textContent = '[data-tsn] .tsn-ai,[data-tsn] .gm-ail{visibility:hidden!important}'; ov.appendChild(c); }
    function sit(fly) {
      var t = rectOf(ov, seatEl()), ic = who.querySelector('.ai2>*') || who.firstElementChild; if (!t || !t.width || !ic) return false;
      if (!seat) { who.style.transform = 'none'; who.style.transformOrigin = '0 0'; var bb = 0, bo = who.querySelector('.ai2') || ic; try { bb = new DOMMatrix(getComputedStyle(bo).transform).m42 || 0; } catch (x) {} bo.style.animation = 'none'; var a = rectOf(ov, ic), w = rectOf(ov, who); if (!a || !a.width) return false; seat = { x: w.left, y: w.top, cx: a.cx - w.left, cy: a.cy - w.top, w: a.width, b: bb }; }
      var k = t.width / seat.w, dx = t.cx - seat.x - seat.cx * k, dy = t.cy - seat.y - seat.cy * k, to = 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ')';
      if (fly && who.animate && !(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
        /* 12/29 사장님 "뚝뚝 끊김": 꺾인 두 토막 대신 둥근 길 하나로, 떠 있던 높이에서 그대로 출발. 어두운 바탕(무거운 그림자)은 다 앉은 뒤에 움직임 */
        var fr = [], N = 30, cx = dx * .5 + (dx < 0 ? 1 : -1) * Math.min(46, Math.abs(dy) * .22), cy = Math.min(0, dy) * .55 - 24; for (var f = 0; f <= N; f++) { var u = f / N, e = u * u * u * (u * (u * 6 - 15) + 10), v = 1 - e, sc = 1 + (k - 1) * e; fr.push({ transform: 'translate3d(' + (2 * v * e * cx + e * e * dx).toFixed(2) + 'px,' + (v * v * seat.b + 2 * v * e * cy + e * e * dy).toFixed(2) + 'px,0) scale(' + sc.toFixed(4) + ')' }); }
        who.style.willChange = 'transform'; who.animate(fr, { duration: 1050, easing: 'linear' });
      }
      who.style.transform = to;
      return t;
    }
    /* 2026-12-27 21:44 율미: 맵에서 토순이가 둘로 보이던 것. s.me = 화면 속 토순이. 안내 토순이가 그 자리로 폴짝 들어가고, 그 뒤로는 화면 속 토순이가 말함 */
    function meEl(s) { try { return s.me ? s.me() : null; } catch (e) { return null; } }
    function meIn(s, done) {
      var im = who.querySelector('img'), el = meEl(s), a = rectOf(ov, im), b = rectOf(ov, el);
      if (!a || !b || !im.animate || (W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches)) { done(); return; }
      hole.style.opacity = '0'; fx.innerHTML = '';
      var k = b.height / a.height, dx = b.cx - a.cx, dy = b.bottom - a.bottom, mk = function (n) { var e = D.createElement('img'); e.alt = ''; e.src = n; e.style.cssText = 'position:absolute;left:' + b.left + 'px;top:' + b.top + 'px;width:' + b.width + 'px;height:' + b.height + 'px;opacity:0'; fx.appendChild(e); return e; };
      var c = im.cloneNode(true); c.className = ''; c.style.cssText = 'position:absolute;left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width + 'px;height:' + a.height + 'px;transform-origin:50% 100%'; fx.appendChild(c); who.style.transition = 'none'; who.style.opacity = '0';
      var L = [mk('media/tos-turn-1.webp'), mk('media/tos-turn-2.webp'), mk(el.currentSrc || el.src)], show1 = function (n) { L.forEach(function (e, j) { e.style.opacity = j === n ? '1' : '0'; }); };
      var up = Math.min(-70, dy - 70);
      c.animate([{ transform: 'none' }, { transform: 'translate(' + dx * .5 + 'px,' + up + 'px) scale(' + (1 + k) / 2 + ')', offset: .5 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ')' }], { duration: 900, delay: 160, easing: 'ease-in-out', fill: 'both' });
      setTimeout(function () { show1(0); c.style.visibility = 'hidden'; }, 1070); setTimeout(function () { show1(1); }, 1230); setTimeout(function () { show1(2); if (s.land) try { s.land(); } catch (e) {} }, 1390);
      setTimeout(done, 1750);
    }
    function place() {
      var s = ST[i], mr = s.me && rectOf(ov, meEl(s)); if (!mr && who.className === 'who me') { who.className = 'who'; who.removeAttribute('style'); who.style.opacity = '1'; bub.style.maxWidth = ''; bub.style.right = ''; }
      var vw = ov.offsetWidth, vh = ov.offsetHeight; R = rectOf(ov, s.t ? s.t() : null); var pad = 6;
      if (R) { hole.className = 'hole'; hole.style.left = (R.left - pad) + 'px'; hole.style.top = (R.top - pad) + 'px'; hole.style.width = (R.width + pad * 2) + 'px'; hole.style.height = (R.height + pad * 2) + 'px'; var sq = Math.abs(R.width - R.height) < 16 && R.width < 105; hole.style.borderRadius = sq ? '50%' : '22px'; hole.firstChild.style.display = ''; }
      else { hole.className = 'hole no'; hole.style.left = (vw / 2) + 'px'; hole.style.top = (vh / 2) + 'px'; hole.style.width = '0px'; hole.style.height = '0px'; hole.firstChild.style.display = 'none'; }
      var bh = bub.offsetHeight, top0 = 90, bot = vh - 20, h = Math.max(172, bh + 20), top;
      if (!R) top = Math.round(vh * 0.52);
      else if (R.bottom + 16 + h <= bot) top = R.bottom + 16;
      else if (R.top - 16 - h >= top0) top = R.top - 16 - h;
      else top = (vh - R.bottom > R.top) ? Math.min(R.bottom + 16, bot - h) : Math.max(top0, R.top - 16 - h);
      if (mr) { who.className = 'who me'; who.style.cssText = 'transition:none;opacity:1;left:' + mr.left + 'px;top:' + mr.top + 'px;width:' + mr.width + 'px;height:' + mr.height + 'px'; var bw = Math.min(300, vw - 24); bub.style.right = 'auto'; bub.style.width = bw + 'px'; bub.style.left = Math.max(12, Math.min(vw - bw - 12, mr.cx - bw / 2)) + 'px'; var bt = Math.min(vh - bh - 12, Math.round(mr.top + mr.height * .5)), bup = !!R && bt < R.bottom + 6 && bt + bh > R.top - 6 && mr.top - bh - 14 >= 56; /* 12/28: 작은 폰에서 말풍선이 '눌러 봐요' 하는 단추를 덮던 것 → 토순이 머리 위에서 말함 */ if (bup) bt = Math.round(mr.top - bh - 14); bub.classList.toggle('up', bup); bub.style.top = bt + 'px'; return; }
      var st = s.sit && sit(false);
      if (st) { bub.style.left = Math.round(st.right + 24) + 'px'; bub.style.top = Math.max(56, Math.round(st.cy - 34)) + 'px'; return; }
      top = Math.max(top0, Math.min(top, bot - h));
      who.style.top = top + 'px'; bub.style.top = (top + Math.max(0, 172 - bh - 16)) + 'px';
    }
    function show() {
      var s = ST[i];
      bub.querySelector('.n').textContent = (NAME[s.c] || NAME.ai)[KO ? 0 : 1];
      var av = s.c === 'ai' && s.a ? s.a[aiSk()] : null; bub.querySelector('.x').textContent = KO ? (av ? av[0] : s.k) : String(av ? av[1] : (s.e || s.k)).replace(/([^.!?…»:~])\n/g, '$1 '); /* 스페인어는 문장이 끝날 때만 줄을 바꿈 */
      bub.querySelector('.h').textContent = s.tap ? (KO ? '빛나는 곳을 눌러 봐요' : 'Toca lo que brilla') : (KO ? '화면을 누르면 다음' : 'Toca para seguir');
      bub.className = 'bub' + (s.c === 'ai' ? ' ai-' + aiSk() : '');
      if (s.c === 'ai') { if (lastC !== 'ai') { who.innerHTML = ''; who.appendChild(aiIcon()); } }
      else if (s.me && meEl(s)) { var mm = meEl(s); who.innerHTML = '<img alt="">'; mm = mm.currentSrc || mm.src; who.firstChild.src = mm; bub.className = 'bub me'; }
      else { var im = who.querySelector('img'); if (!im) { who.innerHTML = '<img alt="">'; im = who.querySelector('img'); } im.classList.remove('pop'); im.src = src(s.c, s.p); /* 12/24 사장님: 토순이 크기를 일정하게 — 쪼그려 앉거나 앉은 그림은 머리가 커 보여서 줄임 */ im.style.maxHeight = Math.round(172 * (SHRINK[s.c + '-' + s.p] || 1)) + 'px'; void im.offsetWidth; im.classList.add('pop'); }
      if (s.enter) { try { runIn(who, fx, s.enter); } catch (e) {} }
      lastC = s.c;
      if (clean) { try { clean(); } catch (e) {} clean = null; } fx.innerHTML = '';
      place(); requestAnimationFrame(place); clearTimeout(ov._pt1); clearTimeout(ov._pt2); ov._pt1 = setTimeout(place, 450); ov._pt2 = setTimeout(place, 1000); clearInterval(ov._ptI); ov._ptI = setInterval(function () { /* 그림이 늦게 떠 자리가 밀리면 동그라미도 따라감 */ try { if (!ov.isConnected) { clearInterval(ov._ptI); return; } var s1 = ST[i], q = !busy && s1 && s1.t ? rectOf(ov, s1.t()) : null; if (q && (!R || Math.abs(q.top - R.top) > 6 || Math.abs(q.left - R.left) > 6)) place(); } catch (e) {} }, 500);
      if (s.anim) { try { clean = s.anim(fx, R, ov) || null; } catch (e) {} }
    }
    /* 2026-12-26: 안내 중에 앱을 끄면 다음에 하던 말부터 (전에는 늘 첫 말부터) */
    var KEY = opt.key ? 'yoolmi-onb-at-' + opt.key : '';
    function go(k) {
      if (k >= ST.length) { fin(false); return; }
      if (KEY) try { ls().setItem(KEY, String(k)); } catch (e) {}
      var s = ST[k], stay = s.sit && lastC === 'ai', hop = s.me && i >= 0 && !ST[i].me && lastC && lastC !== 'ai' && meEl(s);
      if (s.land && !hop) try { s.land(); } catch (e) {} busy = true; bub.style.opacity = '0'; if (!stay && !hop) who.style.opacity = '0'; if (s.sit) sitOn();
      var run = function () { if (s.wait > 1000) hole.style.opacity = '0'; /* 문이 열리고 층을 옮기는 동안은 화면을 가리지 않음 */ setTimeout(function () { hole.style.opacity = ''; i = k; var fly = stay && !seat && sit(true), on = function () { show(); bub.style.opacity = '1'; who.style.opacity = '1'; busy = false; }; if (fly) setTimeout(on, 1060); else on(); }, s.wait || 0); };
      if (hop) { meIn(s, run); return; }
      if (s.pre) { try { var r = s.pre(); if (r && r.then) { r.then(run, run); return; } } catch (e) {} }
      run();
    }
    function fin(skipped, el) {
      COOL = Date.now() + 3500; if (KEY) try { ls().removeItem(KEY); } catch (e) {}
      if (clean) { try { clean(); } catch (e) {} clean = null; }
      W.removeEventListener('resize', place); clearTimeout(ov._pt1); clearInterval(ov._ptI); clearTimeout(ov._pt2); busy = true;
      /* 2026-12-27: 말을 마친 AI는 홈의 자기 자리로 날아가 앉음 */
      var land = home && !skipped && !el && lastC === 'ai' && !ST[i].sit && !(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
      if (land) { if (sk) sk.style.display = 'none'; bub.style.opacity = '0'; hole.style.opacity = '0'; land = !!sit(true); }
      setTimeout(function () { var sc = ov.querySelector('.sitcss'); if (sc) sc.remove(); ov.style.opacity = '0';
      setTimeout(function () { try { ov.remove(); } catch (e) {} if (el) { try { FWD = 1; el.click(); } catch (x) {} FWD = 0; } if (opt.onEnd) { try { opt.onEnd(!!skipped); } catch (e) {} } }, 280); }, land ? 1060 : 0);
    }
    var sk = ov.querySelector('.sk'); if (sk) sk.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); fin(true); });
    var lock = Date.now() + 600;
    ov.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation(); var now = Date.now(); if (busy || now < lock) return; lock = now + 400;
      var s = ST[i];
      if (s.tap && R) { /* 12/31: 누를 곳이 화면에 없으면(R 없음) 아무 데나 눌러도 넘어감. 전에는 여기서 멈춤 */
        var o = ov.getBoundingClientRect(), z = (o.width / (ov.offsetWidth || o.width)) || 1, x = (e.clientX - o.left) / z, y = (e.clientY - o.top) / z;
        if (x < R.left - 8 || x > R.right + 8 || y < R.top - 8 || y > R.bottom + 8) return;
        var el = s.t && s.t(); if (i >= ST.length - 1) { fin(false, el); return; }
        try { if (el) { FWD = 1; el.click(); } } catch (x2) {} FWD = 0; go(i + 1); return;
      }
      go(i + 1);
    });
    W.addEventListener('resize', place);
    var k0 = 0; if (KEY) try { k0 = Math.min(ST.length - 1, Math.max(0, parseInt(ls().getItem(KEY) || '0', 10) || 0)); } catch (e) {}
    var home = ST.some(function (s) { return s.c === 'ai'; }) && !!rectOf(ov, seatEl()); if (home) sitOn(); /* 화면에 AI는 늘 하나 */
    go(k0); ov.style.opacity = '1'; try { if (!old && ov.animate && !W.matchMedia('(prefers-reduced-motion: reduce)').matches) ov.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' }); } catch (e) {} /* 2026-12-26: 어두운 바탕이 한 번에 덮이던 것 */
    return { end: function () { fin(true); } };
  }
  /* 심기 장면 3개 (사장님 2026-12-24: 점 · 동그라미 대신 진짜 그림으로). 그림 = media/pl-*.webp (art/plant/cut.py)
     씨앗 = 별이 모여 흙에 쏙 → 씨앗이 잠에서 깸 · 새싹 = 비구름이 비를 뿌려 쏙쏙 자람 · 꽃잎 = 꽃바람에 꽃 낙하산을 탄 씨앗 */
  function plantStage(plant, tint, names, run, done) {
    var KO = ko(), T = [], over = false, run0 = run;
    var ov = D.createElement('div'); ov.id = 'hl-seed';
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483002;pointer-events:auto;background:' + tint + ';background-color:transparent;transition:background-color .9s ease;overflow:hidden;font-family:"Yoolmi Hand",Fredoka,"Noto Sans KR",sans-serif';
    D.body.appendChild(ov);
    var o = ov.getBoundingClientRect(), z = (o.width / (ov.offsetWidth || o.width)) || 1, vw = ov.offsetWidth, vh = ov.offsetHeight;
    if (plant) plant.style.animation = 'none';  /* 흔들림을 멈춰야 마지막 그림과 정확히 겹침 */
    var r = plant ? plant.getBoundingClientRect() : null, S = r && r.width ? r.width / z : vw * .7;
    var L = r && r.width ? (r.left - o.left) / z : (vw - S) / 2, Y = r && r.width ? (r.top - o.top) / z : vh * .36;
    if (plant) plant.style.opacity = '0';
    var at = function (ms, f) { T.push(setTimeout(function () { if (!over) f(); }, ms)); };
    var img = function (n, w, x, y, css) { var e = D.createElement('img'); e.alt = ''; e.src = /[\/:]/.test(n) ? n : 'media/pl-' + n + '.webp'; e.style.cssText = 'position:absolute;display:block;width:' + w + 'px;height:auto;left:' + x + 'px;top:' + y + 'px;pointer-events:none;will-change:transform,opacity;' + (css || ''); ov.appendChild(e); return e; };
    var go = function (e, fr, ms, op) { try { return e.animate(fr, Object.assign({ duration: ms, fill: 'both', easing: 'ease-in-out' }, op || {})); } catch (x) { return null; } };
    /* 흙 자리: 원래 식물 그림과 같은 칸에 한 장씩 바꿔 끼움 */
    var cur = null, put = function (n, how) { var e = img(n, S, L, Y, 'transform-origin:50% 94%;z-index:3;'), old = cur; cur = e;
      if (how === 'pop') go(e, [{ transform: 'scale(1.08,.86)' }, { transform: 'scale(.94,1.1)', offset: .4 }, { transform: 'scale(1.03,.97)', offset: .72 }, { transform: 'none' }], 520, { easing: 'ease-out' });
      else if (how === 'rise') go(e, [{ opacity: 0, transform: 'translateY(14px) scale(.9)' }, { opacity: 1, transform: 'none' }], 600, { easing: 'cubic-bezier(.2,.9,.3,1.2)' });
      else if (how === 'hop') go(e, [{ transform: 'scale(1.1,.84)' }, { transform: 'translateY(' + (-S * .07) + 'px) scale(.95,1.08)', offset: .4 }, { transform: 'scale(1.06,.93)', offset: .75 }, { transform: 'none' }], 680, { easing: 'ease-out' });
      if (old) setTimeout(function () { old.remove(); }, 40); return e; };
    var box = D.createElement('div');
    box.style.cssText = 'position:absolute;z-index:6;left:28px;right:28px;top:' + Math.min(vh - 150, Y + S * 1.02) + 'px;min-height:72px;display:flex;align-items:center;justify-content:center;box-sizing:border-box;padding:12px 18px;border-radius:20px;background:#FFFBF3;color:#3F3129;text-align:center;font-size:18px;font-weight:700;line-height:1.45;word-break:keep-all;opacity:0;transform:translateY(8px);transition:opacity .45s ease,transform .45s ease';
    box.setAttribute('role', 'status'); ov.appendChild(box);
    var tx = D.createElement('span'); tx.style.cssText = 'white-space:pre-line;transition:opacity .3s ease'; box.appendChild(tx);
    var say = function (k, e) { tx.style.opacity = '0'; setTimeout(function () { tx.textContent = KO ? k : e; tx.style.opacity = '1'; box.style.opacity = '1'; box.style.transform = 'none'; }, 220); };
    var sfx = function (n) { try { W.parent && W.parent.__hlSfx && W.parent.__hlSfx(n); } catch (e) {} };
    var end = function (ms) { at(ms, function () { box.style.opacity = '0'; ov.style.backgroundColor = 'transparent'; 
      /* 12/29 사장님 "식물이 겹쳐 보임": 장면의 그림과 홈의 그림이 함께 보이던 것 → 장면 그림을 홈 그림 자리로 살짝 맞춘 뒤 한 번에 바꿈 */
      var q = plant && plant.getBoundingClientRect(); if (cur && q && q.width) { cur.style.transition = 'left .5s ease,top .5s ease,width .5s ease'; cur.style.left = (q.left - o.left) / z + 'px'; cur.style.top = (q.top - o.top) / z + 'px'; cur.style.width = q.width / z + 'px'; } }); at(ms + 950, function () { over = true; T.forEach(clearTimeout); try { ov.remove(); } catch (e) {} if (plant) { plant.style.opacity = ''; plant.style.transition = ''; plant.style.animation = ''; } if (done) done(); }); };
    var K = { S: S, L: L, Y: Y, vw: vw, vh: vh, cx: L + S / 2, gy: Y + S * .8, at: at, img: img, go: go, put: put, say: say, sfx: sfx, end: end, last: function (how) { put(plant && plant.src ? plant.src : 'seed2', how || 'hop'); }, wob: function () { if (cur) go(cur, [{ transform: 'none' }, { transform: 'rotate(-1.6deg)' }, { transform: 'rotate(1.6deg)' }, { transform: 'rotate(-1deg)' }, { transform: 'none' }], 480); } };
    /* 2026-12-26: 전화를 받거나 인터넷이 끊긴 사이 이야기가 혼자 지나가던 것 → 돌아오면 이 장면을 처음부터 다시(12초) */
    /* (앱이 가려지면 setInterval은 쉬게 되어 있어 setTimeout으로 확인) */
    var cut = false, look = function () {
      if (!ov.isConnected || (over && !cut)) return; var bad = D.hidden;
      try { bad = bad || !!(W.parent && W.parent.__hlIsOffline && W.parent.__hlIsOffline()); } catch (e) {}
      if (bad && !cut) { cut = true; over = true; started = true; T.forEach(clearTimeout); }
      else if (!bad && cut) { ov.remove(); if (plant) { plant.style.opacity = ''; plant.style.transition = ''; plant.style.animation = ''; } plantStage(plant, tint, names, run0, done); return; }
      setTimeout(look, 300);
    }; setTimeout(look, 300); D.addEventListener('visibilitychange', function f() { if (!ov.isConnected) { D.removeEventListener('visibilitychange', f); return; } if (D.hidden && !over) { cut = true; over = true; started = true; T.forEach(clearTimeout); } });
    var started = false, start = function () { if (started) return; started = true; ov.style.backgroundColor = tint; run(K); };
    if (W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches) { run = function (k) { k.last(''); k.say.apply(null, names.t); k.end(4200); }; start(); return; }
    /* 그림이 다 온 뒤에 시작(늦으면 2.5초 뒤 그냥 시작) */
    var n = names.i.length; names.i.forEach(function (x) { var im = new Image(); im.onload = im.onerror = function () { if (--n <= 0) start(); }; im.src = 'media/pl-' + x + '.webp'; }); setTimeout(start, 2500);
  }
  /* 심기 전에는 홈의 씨앗을 숨김(이야기보다 씨앗이 먼저 비치던 것) */
  function seedHide() { var c = D.getElementById('hl-noseed'); if (get() === 'seed') { if (!c && D.head) { c = D.createElement('style'); c.id = 'hl-noseed'; c.textContent = 'img.plant-sway{opacity:0!important}'; D.head.appendChild(c); } } else if (c) c.remove(); }
  try { seedHide(); setInterval(seedHide, 400); } catch (e) {}
  /* 화면이 다 자리 잡을 때까지(들어오는 움직임이 끝날 때까지) 기다렸다가 심음 */
  function lightSeed(plant, done) { var n = 0, p = ''; (function w() { var r = plant && plant.getBoundingClientRect(), s = r ? [r.left, r.top, r.width].map(Math.round).join() : ''; if (plant) plant.style.animation = 'none'; if (plant && n++ < 14 && (s !== p || n < 4)) { p = s; setTimeout(w, 130); return; } (W.__noLH && W.__noLH() ? function (p1, f) { levelGift('rain', p1, f); } : lightSeed1)(plant, function () { set('home'); seedHide(); if (done) done(); }); })(); }
  function lightSeed1(plant, done) {
    var t2 = ['별이 들판에 내려와\n작은 씨앗이 되었어요.', 'La estrella bajó al campo\ny se hizo semilla.'];
    plantStage(plant, 'rgba(24,26,58,.72)', { i: ['soil', 'star', 'seed1', 'seed2'], t: t2 }, function (k) {
      var S = k.S, cx = k.cx, B = S * .36, ty = Math.max(150, k.Y - S * .22);
      k.at(150, function () { k.put('soil', 'rise'); });
      k.at(500, function () { k.say('고운 말들이 하나둘 모였어요.', 'Las palabras bonitas se fueron juntando.'); });
      for (var q = 0; q < 12; q++) (function (q) { var a = q / 12 * 6.283 + .3, w = 16 + (q % 4) * 6, R = Math.max(k.vw, 320) * (.52 + (q % 3) * .08), x0 = Math.cos(a) * R, y0 = Math.sin(a) * R * .8, e = k.img('star', w, cx - w / 2, ty - w / 2, 'opacity:0;');
        k.go(e, [{ opacity: 0, transform: 'translate(' + x0 + 'px,' + y0 + 'px) rotate(0) scale(.4)' }, { opacity: 1, transform: 'translate(' + (x0 * .82 - y0 * .16) + 'px,' + (y0 * .82 + x0 * .1) + 'px) rotate(80deg) scale(1)', offset: .25 }, { opacity: 1, transform: 'translate(' + (x0 * .38 - y0 * .22) + 'px,' + (y0 * .38 + x0 * .2) + 'px) rotate(220deg) scale(1)', offset: .68 }, { opacity: 0, transform: 'translate(0,0) rotate(360deg) scale(.5)' }], 2300, { delay: 700 + q * 95 }); })(q);
      var g = D.createElement('i'); g.style.cssText = 'position:absolute;left:' + (cx - B * 1.3) + 'px;top:' + (ty - B * 1.3) + 'px;width:' + B * 2.6 + 'px;height:' + B * 2.6 + 'px;border-radius:50%;background:radial-gradient(circle,rgba(255,236,160,.75),rgba(255,226,140,0) 66%);opacity:0;z-index:3'; D.getElementById('hl-seed').appendChild(g);
      var st = k.img('star', B, cx - B / 2, ty - B / 2, 'opacity:0;z-index:4;');
      var dy = k.gy - ty - S * .04;
      k.at(2700, function () { k.sfx('swish'); k.go(st, [{ opacity: 0, transform: 'scale(.1) rotate(-30deg)' }, { opacity: 1, transform: 'scale(1.18) rotate(8deg)', offset: .6 }, { opacity: 1, transform: 'scale(1) rotate(0)' }], 700, { easing: 'ease-out' }); k.go(g, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)' }], 800); });
      k.at(3050, function () { k.say('모인 말이 작은 별이 되었어요.', 'Juntas se hicieron una pequeña estrella.'); });
      k.at(5200, function () { var f = [], m = 10; for (var i = 0; i <= m; i++) { var u = i / m, e = u * u * .55 + u * .45; f.push({ opacity: 1, transform: 'translate(' + Math.sin(u * 6.283) * S * .11 * (1 - u * .6) + 'px,' + dy * e + 'px) rotate(' + Math.sin(u * 6.283) * 14 + 'deg) scale(' + (1 - u * .42) + ')' }); } k.go(st, f, 1900, { easing: 'linear' }); k.go(g, f.map(function (x) { return { opacity: .9, transform: x.transform }; }), 1900, { easing: 'linear' }); });
      k.at(7080, function () { k.sfx('land'); st.remove(); k.go(g, [{ opacity: 1, transform: 'translate(0,' + dy + 'px) scale(.6)' }, { opacity: 0, transform: 'translate(0,' + dy + 'px) scale(1.7)' }], 800); k.put('seed1', 'pop');
        for (var i = 0; i < 8; i++) { var a = Math.PI + (i + .5) / 8 * Math.PI, e = k.img('star', 18, cx - 9, k.gy - 18, 'z-index:4;'); k.go(e, [{ opacity: 1, transform: 'scale(.4)' }, { opacity: 1, transform: 'translate(' + Math.cos(a) * S * .34 + 'px,' + Math.sin(a) * S * .3 + 'px) scale(1) rotate(120deg)', offset: .6 }, { opacity: 0, transform: 'translate(' + Math.cos(a) * S * .42 + 'px,' + Math.sin(a) * S * .16 + 'px) scale(.5) rotate(200deg)' }], 900, { easing: 'ease-out' }); } });
      k.at(7300, function () { k.say(t2[0], t2[1]); });
      k.at(8300, k.wob); k.at(8800, function () { k.put('seed2', 'pop'); }); k.at(9800, function () { k.sfx('chirp'); k.last('hop'); });
      k.end(12400);
    }, done);
  }
  /* 레벨이 오를 때: 새싹 = 봄비, 꽃잎 = 꽃바람 (12/22 사장님 확정, 12/24 그림으로 다시) */
  function levelGift(kind, plant, done) {
    var t2;
    if (kind === 'rain') {
      var nw = W.__noLH && W.__noLH(); /* 12/30: 새싹부터 시작하는 학생은 심은 꽃이 없음 */
      t2 = ['봄비를 마신 땅에서 새싹이 돋았어요.\n이제 이 숲을 함께 되살려요!', 'La tierra bebió la lluvia y salió un brote. ¡Revivamos juntos este bosque!'];
      plantStage(plant, 'rgba(52,70,104,.5)', { i: ['soil-s', 'cloud1', 'cloud2', 'drop', 'splash', 'spr1', 'spr2', 'spr3'], t: t2 }, function (k) {
        var S = k.S, cx = k.cx, w = S * .7, top = Math.max(128, k.Y - S * .28), land = k.Y + S * .84;
        k.at(150, function () { k.put('soil-s', 'rise'); });
        k.at(450, function () { nw ? k.say('불이 지나간 숲이 바싹 말랐어요.', 'El fuego dejó seco el bosque.') : k.say('심어 준 꽃 덕분에 잿빛 들판이 되살아났어요.', 'Gracias a tu flor, el campo de ceniza volvió a la vida.'); });
        k.at(3300, function () { nw ? k.say('숲을 돕고 싶어서\n비구름이 달려왔어요.', 'Una nube quiso ayudar\ny vino corriendo.') : k.say('그 소식을 듣고,\n비구름이 마른 숲으로 달려왔어요.', 'Una nube oyó la noticia y corrió al bosque seco.'); });
        k.at(5600, function () { k.say('“나도 도울래!” 아껴 둔 봄비를 뿌려 줘요.', '«¡Yo también ayudo!» Y regala su lluvia de primavera.'); });
        var sm = k.img('cloud1', w * .5, cx + S * .2, top - w * .16, 'opacity:0;z-index:3;');
        k.go(sm, [{ opacity: 0, transform: 'translateX(' + k.vw * .5 + 'px) scaleX(-1)' }, { opacity: .95, transform: 'translateX(0) scaleX(-1)' }], 1900, { delay: 3500, easing: 'cubic-bezier(.2,.7,.3,1)' });
        var c1 = k.img('cloud1', w, cx - w / 2, top, 'opacity:0;z-index:4;transform-origin:50% 60%;'), c2 = k.img('cloud2', w, cx - w / 2, top, 'opacity:0;z-index:4;transform-origin:50% 60%;');
        k.go(c1, [{ opacity: 0, transform: 'translateX(' + -k.vw * .8 + 'px)' }, { opacity: 1, transform: 'translateX(10px)', offset: .8 }, { opacity: 1, transform: 'none' }], 1700, { delay: 3350, easing: 'cubic-bezier(.2,.7,.3,1)' });
        k.at(5350, function () { c1.style.visibility = 'hidden'; c2.style.opacity = '1'; k.sfx('swish'); k.go(c2, [{ transform: 'none' }, { transform: 'scale(1.09,.86)', offset: .3 }, { transform: 'scale(.96,1.07)', offset: .65 }, { transform: 'none' }], 620, { iterations: 4 }); });
        for (var q = 0; q < 40; q++) (function (q) { var dw = 16 + (q % 4) * 4, x = cx + ((q * 17 % 40) / 39 - .5) * S * .56, y0 = top + w * .6, t0 = 5500 + q * 66, h = land - y0 - dw;
          var e = k.img('drop', dw, x - dw / 2, y0, 'opacity:0;z-index:3;'); k.go(e, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'translateY(' + h * .12 + 'px) scale(1)', offset: .2 }, { opacity: 1, transform: 'translateY(' + h + 'px) scale(.96,1.08)' }], 620, { delay: t0, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'backwards' });
          var sp = k.img('splash', 26, x - 13, land - 24, 'opacity:0;z-index:5;transform-origin:50% 100%;'); k.go(sp, [{ opacity: 0, transform: 'scale(.3,.2)' }, { opacity: 1, transform: 'scale(1)', offset: .45 }, { opacity: 0, transform: 'scale(1.2,.6)' }], 380, { delay: t0 + 600, easing: 'ease-out' }); })(q);
        k.at(7700, k.wob); k.at(8150, k.wob);
        k.at(8000, function () { c2.remove(); c1.style.visibility = ''; });
        k.at(8650, function () { k.sfx('pop'); k.put('spr1', 'pop'); }); k.at(8800, function () { k.say(t2[0], t2[1]); });
        k.at(9550, function () { k.put('spr2', 'pop'); }); k.at(10450, function () { k.sfx('pop'); k.put('spr3', 'hop'); }); k.at(11600, function () { k.last('pop'); });
        k.at(10300, function () { k.go(c1, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(' + -k.vw * .7 + 'px)' }], 1900); k.go(sm, [{ opacity: .95, transform: 'scaleX(-1)' }, { opacity: 0, transform: 'translateX(' + k.vw * .5 + 'px) scaleX(-1)' }], 1700); });
        k.end(13700);
      }, done);
      return;
    }
    t2 = ['이 꽃이 피면 안개가 걷힐 거예요.\n함께 꽃을 피워 봐요!', 'Cuando florezca, la niebla se irá. ¡Hagámosla florecer!'];
    plantStage(plant, 'rgba(96,58,92,.42)', { i: ['soil', 'wind', 'para', 'petal1', 'petal2', 'petal3', 'petal4', 'petal5', 'seed2'], t: t2 }, function (k) {
      var S = k.S, cx = k.cx, w = S * .5, h = w * 337 / 300, top = Math.max(120, k.Y - S * .35), endY = k.gy - h * .86;
      k.at(150, function () { k.put('soil', 'rise'); });
      k.at(450, function () { k.say('심어 준 나무 덕분에 마른 숲이 푸르러졌어요.', 'Gracias a tu árbol, el bosque seco volvió a ser verde.'); });
      k.at(3300, function () { k.say('숲은 고마운 마음을 담아 꽃바람을 보냈어요.', 'El bosque, agradecido, envió un viento de flores.'); });
      k.at(6300, function () { k.say('꽃바람은 안개 속에 숨어 있던 마지막 꽃씨를 찾아 태워 왔어요.', 'El viento halló entre la niebla la última semilla de flor y la trajo volando.'); });
      [[.62, .02, 3300, 1], [.44, .42, 4400, 1], [.5, .2, 5800, .9], [.42, .05, 7600, .9]].forEach(function (v) { var ww = S * v[0], e = k.img('wind', ww, 0, top + S * v[1], 'opacity:0;z-index:2;'); k.go(e, [{ opacity: 0, transform: 'translateX(' + -ww + 'px)' }, { opacity: v[3], transform: 'translate(' + k.vw * .22 + 'px,-10px)', offset: .35 }, { opacity: v[3], transform: 'translate(' + k.vw * .5 + 'px,8px)', offset: .65 }, { opacity: 0, transform: 'translate(' + (k.vw + 20) + 'px,-14px)' }], 2600, { delay: v[2], easing: 'linear' }); });
      for (var q = 0; q < 30; q++) (function (q) { var pw = 13 + (q % 4) * 4, y = top - 20 + (q * 37 % 100) / 100 * S * 1.15, e = k.img('petal' + (q % 5 + 1), pw, 0, y, 'opacity:0;z-index:' + (q % 3 ? 2 : 5) + ';'), f = [], m = 8, am = 14 + q % 5 * 6; for (var i = 0; i <= m; i++) { var u = i / m; f.push({ opacity: i === 0 || i === m ? 0 : 1, transform: 'translate(' + (-30 + u * (k.vw + 60)) + 'px,' + (Math.sin(u * 7 + q) * am + u * 60) + 'px) rotate(' + (q * 40 + u * 420) + 'deg)' }); } k.go(e, f, 2700 + q % 4 * 300, { delay: 3300 + q * 215, easing: 'linear' }); })(q);
      var pa = k.img('para', w, cx - w / 2, 0, 'opacity:0;z-index:4;transform-origin:50% 20%;'), fr = [], m2 = 14; for (var i = 0; i <= m2; i++) { var u = i / m2; fr.push({ opacity: i ? 1 : 0, transform: 'translate(' + ((1 - u) * k.vw * .42 + Math.sin(u * 9) * S * .1 * (1 - u)) + 'px,' + (-h * .4 + (endY + h * .4) * u) + 'px) rotate(' + Math.cos(u * 9) * 13 * (1 - u) + 'deg)' }); }
      k.at(6000, function () { k.go(pa, fr, 3700, { easing: 'cubic-bezier(.3,.3,.5,1)' }); });
      k.at(9750, function () { k.sfx('land'); pa.style.clipPath = 'inset(0 0 40% 0)'; k.go(pa, [{ opacity: 1, transform: 'translateY(' + endY + 'px)' }, { opacity: 1, transform: 'translate(' + S * .12 + 'px,' + (endY - S * .4) + 'px) rotate(10deg)', offset: .55 }, { opacity: 0, transform: 'translate(' + S * .5 + 'px,' + (endY - S * .95) + 'px) rotate(26deg)' }], 1900, { easing: 'ease-in' }); k.put('seed2', 'pop'); });
      k.at(10100, function () { k.say(t2[0], t2[1]); });
      k.at(10750, k.wob); k.at(11500, function () { k.sfx('chirp'); k.last('hop'); });
      k.end(14100);
    }, done);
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
  function toast(t) { var o = D.getElementById('hl-onb-t'); if (o) o.remove(); o = D.createElement('div'); o.id = 'hl-onb-t'; o.setAttribute('role', 'status'); o.style.cssText = 'position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 92px);transform:translateX(-50%);z-index:2147483003;max-width:86vw;background:#FFFBF3;border:2px solid #8A766B;border-radius:22px;padding:10px 18px;font:700 15px/1.3 "Yoolmi Hand",Fredoka,"Noto Sans KR",sans-serif;color:#3F3129;box-sizing:border-box;width:max-content;text-align:center;word-break:keep-all;text-wrap:balance;opacity:0;transition:opacity .25s'; o.textContent = t; D.body.appendChild(o); requestAnimationFrame(function () { o.style.opacity = '1'; }); setTimeout(function () { o.style.opacity = '0'; setTimeout(function () { try { o.remove(); } catch (e) {} }, 300); }, 2300); }
  function cafeOpen() { try { var l = W.localStorage; var R = JSON.parse(l.getItem('yoolmi-cafe-rec') || 'null'); if (R && Object.keys(R).some(function (id) { return R[id] && R[id].m && !/[345]$/.test(id); })) return true; var C = JSON.parse(l.getItem('yoolmi-cafe') || 'null'); return !!(C && (C.day || 0) > 0); } catch (e) { return true; } }
  /* 12/31 사장님(처음 3일): 씨앗 1챕터 연구소는 셋째 날 열림. 강의 1-3을 봤거나, 에피소드 1-3을 했거나, 앱을 쓴 지 셋째 날에 강의를 둘 넘게 봤거나, 챕터 1 밭을 다 거뒀으면(전 조건) */
  function labOpen() { try { var l = W.localStorage, on = function (k) { return l.getItem(k) === '1'; }, was = function (k) { return W.HLLap ? W.HLLap.was(k) : l.getItem(k); };
    if (((JSON.parse(l.getItem('yoolmi-level') || '{}') || {}).level | 0) > 0 || on('yoolmi-grad-LH') || on('yoolmi-book-make') || on('yoolmi-trek-1-3') || was('yoolmi-hw-LH-w1') === '1' || (parseInt(was('yoolmi-qc-LH-w1') || '0', 10) || 0) >= 30) return true;
    var V = JSON.parse(l.getItem('hl-days') || '[]') || []; return V.length >= 3 && ['cons', 'vow'].every(function (b) { return on('yoolmi-book-' + b); }); } catch (e) { return true; } }
  /* 12/31 사장님: 소개하기 전에는 어디에도 연구소 토순이 · 레시피 · 카페 이야기가 나오지 않게. 만난 적 = 소개를 들었거나, 연구를 해 봤거나, 챕터 하나를 끝낸(전부터 하던) 학생 */
  function labMet() { try { var l = W.localStorage; if (l.getItem('yoolmi-onb-in-l') === '1' || cafeOpen()) return true; var R = JSON.parse(l.getItem('yoolmi-cafe-rec') || 'null') || {}; if (Object.keys(R).some(function (id) { return R[id] && (R[id].q || 0) > 0; })) return true;
    for (var i = 0; i < l.length; i++) if (/^yoolmi-(hw|qwater|grad)-(LH|SS|GE)/.test(l.key(i)) && l.getItem(l.key(i)) === '1') return true; return !!(W.HLLap && W.HLLap.was('yoolmi-hw-LH-w1') === '1'); } catch (e) { return true; } }
  function gate(href) {
    var st = get(), KO = ko(), early = st === 'seed' || st === 'home';
    var isW = /Quiz\.dc\.html#words/.test(href), isV = !isW && /Quiz\.dc\.html(\?|$|#(?!words))/.test(href), isC = /Cafe\.dc\.html/.test(href) && !/lab=1/.test(href);
    if (early && (isW || isV || isC)) return KO ? '첫 이야기부터 보고 가요' : 'Primero, tu primera historia';
    if (isC && !cafeOpen()) return !labOpen() ? (KO ? '카페는 강의 1-3을 본 뒤에 열 수 있어요' : 'Podrás abrir el café después de la clase 1-3') : labMet() ? (KO ? '연구소에서 첫 주스를 만들면 카페가 열려요' : 'Haz tu primer jugo en el laboratorio y se abre el café') : (KO ? '마을에 먼저 들러 봐요. 카페를 열 준비가 됐어요' : 'Pasa primero por el pueblo: ya casi abres tu café');
    return '';
  }
  D.addEventListener('click', function (e) { try { var a = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (!a) return; var m = gate(a.getAttribute('href') || ''); if (!m) return; e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); toast(m); } catch (x) {} }, true);
  /* 12/24 사장님: 첫 온보딩 중에는 토순이·AI가 가리키는 것만 눌림. 안내 말풍선이 잠깐 사라진 사이(화면 넘어갈 때)에도 아래 탭으로 다른 곳에 가지 않게 막음. 같은 자리에서 6번 넘게 누르면(안내가 안 뜨는 버그일 수도) 풀어 줌 */
  var NB = 0, NBT = 0;
  D.addEventListener('click', function (e) { try { var st = get(); if (!st || st === 'done' || FWD) return; if (D.getElementById('hl-onb')) return; var a = e.target && e.target.closest ? e.target.closest('nav a[href], nav button') : null; if (!a) return; if (Date.now() - NBT > 20000) NB = 0; NBT = Date.now(); if (++NB > 6) return; e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); toast(ko() ? '반짝이는 곳부터 가 봐요' : 'Primero, donde brilla'); } catch (x) {} }, true);
  /* 화면이 보일 때 1.5초마다 다시 확인 (iframe 화면은 떠난 뒤에도 남아 있으므로) */
  function blocked() { /* 껍데기(index)의 시작 화면·이야기 영상이 떠 있으면 기다림 */ try { var HA = W.parent.__hlAuth; if (HA && HA.enabled && W.localStorage.getItem('yoolmi-paid') !== '1') return true; /* 12/29: 회원이 아니면 안내 화면 위에 아무 안내도 안 띄움 */ } catch (e) {} try { if (D.getElementById('hl-grow') || D.getElementById('hl-lvup') || D.getElementById('hl-trek') || (W.HLFarm && W.HLFarm.on)) return true; /* 12/28: 텃밭에서 문제를 푸는데 '챕터 1 밭 수확 완료' 안내가 문제를 덮던 것 */ /* 성장 기록을 보는 동안에는 안내가 덮지 않음 */ var P = W.parent && W.parent !== W ? W.parent.document : D; if (P.getElementById('hl-sp') || P.getElementById('hl-story') || P.getElementById('hl-aipick')) return true; if (P !== D && get() === 'seed' && ls() && ls().getItem('yoolmi-ai-pick') !== '1') return true; if (P !== D && W.parent.__hlMeetWait && W.parent.__hlMeetWait()) return true; /* 12/27: 홈페이지에서 고른 AI가 맞이한 뒤 */ /* 12/22: AI를 먼저 고른 뒤 빛의 씨앗 */ var f = W.frameElement; if (f && !(f.offsetWidth > 0)) return true; } catch (e) {} return false; }
  function tick(fn) { setInterval(function () { try { if (!(W.innerWidth > 0) || D.hidden || blocked() || D.getElementById('hl-onb') || D.getElementById('hl-seed') || Date.now() < COOL) return; var st = get(); if ((!st || st === 'done') && !pend()) return; fn(); } catch (e) {} }, 1500); }
  function pend() { /* 장소 첫 방문 안내가 남아 있음 */ var P = { map: 'story|ch|pc|write|home', vil: 'vil', farm: 'farm' }; for (var k in P) { if (new RegExp('^(' + P[k] + ')$').test(pget(k))) return true; } return false; }
  /* 첫 안내: 씨앗(seed) → 홈 AI(home) → 맵(map) → done. 건너뛰기 없음. 앱을 껐다 켜거나 다른 화면으로 가도 지금 단계의 화면으로 데려가 이어서 함 */
  var PAGE = { seed: 'Main.dc.html', home: 'Main.dc.html', map: 'Mapa.dc.html' }, RT = 0;
  function here() { var n = location.pathname.split('/').pop(); return n + (n === 'Quiz.dc.html' && location.hash === '#words' ? '#words' : ''); }
  function route() { try { var p = PAGE[get()], P = W.parent; if (!p || P === W || !P.__hlGo || p === here() || D.hidden || hiddenFrame() || Date.now() - RT < 2500 || W.frameElement.id !== 'hl-f') return; var A = P.__hlAuth; if (A && A.enabled && W.localStorage.getItem('yoolmi-paid') !== '1') return; var q = P.document, sp = q.getElementById('hl-sp'); if ((sp && !sp.classList.contains('out')) || q.getElementById('hl-story') || q.getElementById('hl-aipick') || q.getElementById('hl-off')) return; if (D.getElementById('hl-onb') || D.getElementById('hl-seed') || D.getElementById('hl-film')) return; RT = Date.now(); P.__hlGo(p); } catch (e) {} }
  setInterval(route, 700);
  function next(st) { set(st); RT = 0; setTimeout(route, 60); }
  function touring() { return !!PAGE[get()]; }
  /* 자라면서 열리는 것: 새 온보딩을 마친 사람에게만, 하나씩 한 번 */
  function seen(id) { try { var o = JSON.parse(W.localStorage.getItem('yoolmi-onb-seen') || '{}') || {}; return !!o[id]; } catch (e) { return true; } }
  function mark(id) { try { var o = JSON.parse(W.localStorage.getItem('yoolmi-onb-seen') || '{}') || {}; o[id] = Date.now(); W.localStorage.setItem('yoolmi-onb-seen', JSON.stringify(o)); } catch (e) {} }
  function grown(list) { if (get() !== 'done' || D.getElementById('hl-onb') || D.getElementById('hl-seed') || blocked() || Date.now() < COOL) return false; for (var i = 0; i < list.length; i++) { var it = list[i]; if (seen(it.id)) continue; var ok = false; try { ok = it.when(); } catch (e) {} if (!ok) continue; (function (t) { coach(typeof t.steps === 'function' ? t.steps() : t.steps, { noSkip: !t.skip, key: 'g-' + t.id, onEnd: function (sk) { mark(t.id); /* 12/28: 시작할 때 적어서, 말하는 도중 앱을 끄면 다시는 안 나오던 것 → 다 들은 뒤에 적음 */ if (t.end) t.end(sk); } }); })(it); return true; } return false; }
  /* 12/31 17:46 사장님 '모순이 생기면 안 돼': 아직 만나지 않았거나 받지 않은 것은 안 보임. 여행 = 공항이 열린 뒤, 가게 = 첫 당근이 생긴 뒤 */
  function hideNew() { try { var l = ls(), p = here(), h = D.documentElement.classList; if (!l) return; if (!D.getElementById('hl-new-css')) { var c = D.createElement('style'); c.id = 'hl-new-css'; c.textContent = '.n-trip [data-tour="trip"],.n-shop [data-tour="shop"]{display:none!important}'; (D.head || D.documentElement).appendChild(c); }
    if (p === 'Main.dc.html') { h.toggle('n-trip', !(W.__hlTripOpen && W.__hlTripOpen()) || (W.__noLH && W.__noLH() && l.getItem('yoolmi-qwater-SS-w1') !== '1' && !l.getItem('yoolmi-trip')) /* 새싹부터 시작한 학생: 첫 물을 준 뒤 여행 이야기를 들음 */); if (+(l.getItem('yoolmi-coins') || 0) > 0 && !seen('shop')) mark('shop'); h.toggle('n-shop', !(seen('shop') || (JSON.parse(l.getItem('yoolmi-owned') || '[]') || []).length > 1 || l.getItem('yoolmi-hw-LH-w1') === '1')); } } catch (e) {} }
  hideNew(); setInterval(hideNew, 600);
  W.HLOnb = { finish: finish, next: next, touring: touring, pget: pget, pset: pset, grown: grown, seen: seen, mark: mark, levelGift: levelGift, blocked: blocked, gate: gate, toast: toast, labOpen: labOpen, labMet: labMet, cafeOpen: cafeOpen, tick: tick, coach: coach, get: get, set: set, lightSeed: lightSeed, walkIn: walkIn, intoCard: intoCard, src: src, ko: ko, ai: aiSk, aiIcon: aiIcon };
})();
