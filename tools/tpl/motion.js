/* 2026-12-26 앱 공통 움직임 (사장님: 버튼·뒤로 가기·배경·나타남이 자연스럽게). 다섯 화면(홈·맵·마을/단어·채팅·레벨)이 같이 씀.
   1) 누르는 느낌: 살짝 눌렸다가 부드럽게 돌아옴  2) 아래 메뉴: 누른 칸이 바로 반응  3) 창이 닫힐 때: 뚝 사라지지 않고 나가는 움직임
   4) 나타나는 움직임이 없던 큰 창: 부드럽게 나타남. '움직임 줄이기'를 켠 폰에서는 모두 꺼짐 */
(function () {
  var W = window, D = document; if (W.HLMotion) return;
  var RM = function () { try { return W.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  var OUT = 'cubic-bezier(.4,0,.9,.55)', BACK = 'cubic-bezier(.2,1.5,.45,1)';

  /* 1) 누르는 느낌. scale 속성만 써서 원래 자리(transform)를 건드리지 않음 */
  var SKIP = '.g3sw,.g3kb,.g2-b3,.g3nv,.qb,.bk-tap,.vfp .lm,.vfp .sg,.vfp .eb,.vfp .tsb,.vw-mapo,.vw-bag,.v7-s,.nopress,[data-hl-back],canvas,.cz-w';
  var cur = null, up = function () { var c = cur; cur = null; if (!c) return; var wait = Math.max(0, 90 - (Date.now() - c.t)); setTimeout(function () { try { c.e.animate([{ scale: c.s }, { scale: '1' }], { duration: 300, easing: BACK }); c.a.cancel(); } catch (e) {} }, wait); };
  D.addEventListener('pointerdown', function (ev) { try { if (cur) up(); if (RM() || !ev.target.closest) return; var e = ev.target.closest('button,a,[role=button],[role=tab]'); if (!e || e.disabled || e.getAttribute('aria-disabled') === 'true' || (e.matches(SKIP) || e.closest('#hl-kb')) || !e.animate) return;
    var w = e.offsetWidth, h = e.offsetHeight; if (!w || w * h > 390 * 330) return; var s = w > 230 ? '.98' : w > 110 ? '.965' : '.93'; if (getComputedStyle(e).display === 'inline') return;
    cur = { e: e, s: s, t: Date.now(), a: e.animate([{ scale: '1' }, { scale: s }], { duration: 90, easing: 'ease-out', fill: 'forwards' }) }; } catch (x) {} }, true);
  ['pointerup', 'pointercancel', 'dragstart'].forEach(function (k) { W.addEventListener(k, up, true); });

  /* 2) 아래 메뉴: 화면이 준비되는 0.3~0.5초 동안 누른 칸이 먼저 대답함 */
  D.addEventListener('click', function (ev) { try { if (RM() || !ev.target.closest) return; var a = ev.target.closest('nav a'); if (!a || a.getAttribute('aria-current') === 'page' || !a.getAttribute('href') || a.getAttribute('href') === '#') return; var nav = a.closest('nav'), old = nav.querySelector('a[aria-current="page"]'), ic = a.querySelector('svg,img');
    if (ic) ic.animate([{ translate: '0 0', scale: '1' }, { translate: '0 -5px', scale: '1.14', offset: .4 }, { translate: '0 0', scale: '1' }], { duration: 420, easing: 'cubic-bezier(.3,.9,.4,1)' });
    setTimeout(function () { try { /* 잠긴 칸(안내 말풍선만 뜸)은 칸 색을 바꾸지 않음 */ if (Date.now() - (W.parent.__hlNavT || 0) > 400) return;
    var bg = old ? getComputedStyle(old).backgroundColor : '', no = /rgba\(0, 0, 0, 0\)|transparent/; if (!bg || no.test(bg)) bg = '#CBE9DA'; var br = old ? getComputedStyle(old).borderRadius : ''; if (!br || br === '0px') br = '18px';
    if (getComputedStyle(a).position === 'static') a.style.position = 'relative'; a.style.isolation = 'isolate'; var p = D.createElement('i'); p.setAttribute('aria-hidden', 'true'); p.style.cssText = 'position:absolute;inset:0;z-index:-1;pointer-events:none;border-radius:' + br + ';background:' + bg; a.appendChild(p); p.animate([{ opacity: 0, scale: '.6 .7' }, { opacity: 1, scale: '1' }], { duration: 240, easing: 'cubic-bezier(.25,1.2,.4,1)' });
    var f = old && old !== a && !old.matches('.cz-w') ? old.animate([{ backgroundColor: getComputedStyle(old).backgroundColor }, { backgroundColor: 'rgba(0,0,0,0)' }], { duration: 200, fill: 'forwards' }) : null;
    setTimeout(function () { p.remove(); if (f) f.cancel(); }, 1100); } catch (x) {} }, 20); } catch (x) {} }, true);

  /* 3) 창이 닫힐 때. 화면에서 빠진 창을 잠깐 다시 붙여 나가는 움직임만 보여 주고 지움(누르기·화면 읽기에는 안 잡힘) */
  var WIN = '[role=dialog],[role=alertdialog],[aria-modal="true"],.td-ov,.vfm,[data-exit]', OWN = '[data-ms-bd],.shop-in,.dy-ov,.gdi-ov,#hl-onb,#hl-kb,.grd,[data-noexit]';
  var st = D.createElement('style'); st.textContent = '.hl-bye.hl-bye.hl-bye.hl-bye,.hl-bye.hl-bye.hl-bye.hl-bye *{animation:none!important;transition:none!important;pointer-events:none!important}.hl-bye .td-card{visibility:hidden!important}'; (D.head || D.documentElement).appendChild(st);
  var pick = function (n) { if (n.nodeType !== 1 || n.classList.contains('hl-bye') || n.tagName === 'STYLE' || n.tagName === 'SCRIPT') return null; var w = n.matches(WIN) ? n : n.querySelector ? n.querySelector(WIN) : null; if (!w || w.matches(OWN) || n.matches(OWN) || w.closest(OWN)) return null; return w; };
  var panel = function (n) { /* 바탕 안에서 실제로 보이는 상자 */ var q = [n], k = 0; while (q.length && k++ < 40) { var e = q.shift(), r = e.getBoundingClientRect(); if (r.width > 60 && r.height > 60 && (r.width < W.innerWidth * .97 || r.height < W.innerHeight * .9)) { var c = getComputedStyle(e); if (!/rgba\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor) || c.backgroundImage !== 'none') return e; } for (var i = 0; i < e.children.length; i++) q.push(e.children[i]); } return null; };
  /* 이름(id)으로 꾸민 창은 같은 모양의 클래스를 하나 더 만들어, 이름을 떼도 모양이 그대로 */
  var kept = {}, keep = function (n) { if (!n.id) return; var id = n.id; n.classList.add(id + '-x'); if (kept[id]) return; kept[id] = 1; var t = ''; [].forEach.call(D.querySelectorAll('style'), function (s) { if (s.textContent.indexOf('#' + id) >= 0) t += s.textContent; }); [].forEach.call(n.querySelectorAll('style'), function (s) { if (s.textContent.indexOf('#' + id) >= 0) t += s.textContent; }); if (!t) return; var s2 = D.createElement('style'); s2.textContent = t.split('#' + id).join('.' + id + '-x'); D.head.appendChild(s2); };
  var bye = function (n, par, next, css) {
    var gone = function () { try { n.remove(); } catch (e) {} };
    try { keep(n); [n].concat([].slice.call(n.querySelectorAll('[id],[role],[data-tour],[aria-modal]'))).forEach(function (e) { e.removeAttribute('id'); e.removeAttribute('role'); e.removeAttribute('data-tour'); e.removeAttribute('aria-modal'); }); [].forEach.call(n.querySelectorAll('audio,video,iframe,script'), function (e) { e.remove(); });
      (css || []).forEach(function (s) { var c = D.createElement('style'); c.textContent = s; n.insertBefore(c, n.firstChild); }); n.classList.add('hl-bye'); n.setAttribute('aria-hidden', 'true'); n.inert = true; if (next && next.parentNode === par) par.insertBefore(n, next); else par.appendChild(n);
      var r = n.getBoundingClientRect(); if (r.width < 40 || r.height < 40) { gone(); return; } var p = panel(n), low = p && p.getBoundingClientRect().bottom > W.innerHeight - 100 && p.offsetWidth > W.innerWidth * .8, bag = n.matches('.vfm');
      var T = low || bag ? 240 : 190; if (bag) { var b = n.querySelector('.vfm-b'); if (b) b.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }], { duration: T, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'forwards' }).onfinish = gone; setTimeout(gone, T + 60); return; }
      if (p && p !== n) p.animate(low ? [{ translate: '0 0' }, { translate: '0 46%' }] : [{ scale: '1' }, { scale: '.95' }], { duration: T, easing: OUT, fill: 'forwards' });
      n.animate([{ opacity: getComputedStyle(n).opacity }, { opacity: 0 }], { duration: T, easing: 'ease-in', fill: 'forwards' }).onfinish = gone; setTimeout(gone, T + 60);
    } catch (e) { gone(); } };
  /* 4) 나타남 */
  var hello = function (n) { try { var w = pick(n); if (!w || n.__hi) return; n.__hi = 1; if (n.offsetWidth < W.innerWidth * .85 || n.offsetHeight < W.innerHeight * .8) return;
    if (n.getAnimations && n.getAnimations({ subtree: true }).some(function (a) { var e = a.effect, t = e && e.target, m = e && e.getTiming && e.getTiming(); return m && m.iterations !== Infinity && t && (t === n || t === w || t.parentNode === n || t.parentNode === w); })) { /* 상자만 움직이고 어두운 바탕은 한 번에 덮이던 창: 바탕도 천천히 */ var bgc = getComputedStyle(n).backgroundColor, fade = /rgba\([^)]*, 0?\.\d+\)/.test(bgc) && !n.getAnimations().length; if (fade) n.animate([{ backgroundColor: 'rgba(40,30,24,0)' }, { backgroundColor: bgc }], { duration: 220, easing: 'ease-out' }); return; }
    n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' }); if (w !== n && w.offsetHeight < W.innerHeight * .8) w.animate([{ scale: '.94' }, { scale: '1' }], { duration: 300, easing: BACK }); } catch (e) {} };
  var on = function () { new MutationObserver(function (L) { if (RM() || D.hidden || !W.innerWidth) return; var css = []; L.forEach(function (m) { [].forEach.call(m.removedNodes, function (s) { if (s.tagName === 'STYLE' && s.textContent && !s.isConnected) css.push(s.textContent); }); }); /* 창 옆에 붙어 있던 꾸밈도 같이 빠지면 모양이 풀려서, 나가는 동안만 다시 넣음 */
    for (var i = 0; i < L.length; i++) { var m = L[i], k, n; for (k = 0; k < m.removedNodes.length; k++) { n = m.removedNodes[k]; if (n.isConnected || n.__bye || !m.target.isConnected || !pick(n)) continue; n.__bye = 1; bye(n, m.target, m.nextSibling, css); } for (k = 0; k < m.addedNodes.length; k++) { n = m.addedNodes[k]; if (n.nodeType === 1 && !n.__bye) hello(n); } } }).observe(D.body, { childList: true, subtree: true }); };
  if (D.body) on(); else D.addEventListener('DOMContentLoaded', on);
  W.HLMotion = { v: 1 };
})();
