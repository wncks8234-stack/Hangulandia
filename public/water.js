/* 2026-12-26 사장님 확정: 물 주기 미션 '한 바퀴'.
   - scene(root, data): 미션 그림이 둥글게 놓이고 물길이 이어지는 화면. 그림을 누르면 가운데에 내용
   - hold(p) / pour(from, a, b): 홈의 물 주기 버튼 물 높이. 햇빛이 켜질 때마다 물방울이 떨어져 차오름
   물 주기 버튼은 홈에 있는 진짜 버튼을 그대로 써요(물 높이는 --wtm 으로만 잡아 둠). */
(function () {
  var W = window, D = document; if (W.HLWater) return;
  var RM = function () { try { return W.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  var mix = function (a, b, t) { return a + (b - a) * t; }, cl = function (x) { return Math.max(0, Math.min(1, x)); }, seg = function (t, a, d) { return cl((t - a) / d); };
  var eo = function (x) { return 1 - Math.pow(1 - x, 3); }, eio = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var sp = function (x) { return x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(9 * x) * (1 - x); };
  var INK = '#3F3129', SUB = '#75665A', HOT = '#A6590B', DEEP = '#1D5F8A', GREEN = '#2F7D45';
  var FF = '"Yoolmi Hand","Fredoka","Noto Sans KR",sans-serif';

  /* ---------- 물 높이 ---------- */
  var root = D.documentElement, busy = 0, want = null, anim = 0;
  var cnt = function (v) { try { [].forEach.call(D.querySelectorAll('.wt-cnt'), function (e) { if (!e.textContent) return; var n = e.firstChild; while (n && n.nodeType !== 3) n = n.firstChild; if (n) n.nodeValue = Math.round(v) + '%'; }); } catch (e) {} };
  var setLv = function (v) { if (v == null) root.style.removeProperty('--wtm'); else { root.style.setProperty('--wtm', v + '%'); cnt(v); } };
  var real = function () { var f = D.querySelector('.wt-fill'); return f ? parseFloat(f.style.height) || 0 : 0; };
  var hold = function (v) { want = v; if (busy) return; if (v == null) { if (root.style.getPropertyValue('--wtm')) { cnt(real()); setLv(null); } return; } setLv(v); setTimeout(function () { if (!busy && want === v) cnt(v); }, 60); };
  var riseEnd = null, rise = function (a, b, ms, cb) { cancelAnimationFrame(anim); if (riseEnd) riseEnd(); /* 급하게 여닫아 앞 움직임이 끊겨도 마무리는 꼭 함 */ var over = 0, done = riseEnd = function () { if (over) return; over = 1; if (riseEnd === done) riseEnd = null; cb && cb(); }, t0 = performance.now(); if (RM()) { setLv(b); done(); return; } (function f() { var q = cl((performance.now() - t0) / ms); setLv(mix(a, b, eio(q))); if (q < 1) anim = requestAnimationFrame(f); else done(); })(); };
  var slosh = function () { try { var f = D.querySelector('.wt-fill'); if (f && f.animate && !RM()) f.animate([0, -3.2, 2.6, -1.8, 1, 0].map(function (r) { return { transform: 'scaleX(1.12) rotate(' + r + 'deg)' }; }), { duration: 1300, easing: 'ease-in-out' }); } catch (e) {} };
  
  var DROP = '<svg viewBox="0 0 20 25" width="20" height="25" style="display:block"><path d="M10 1C12 6 18 10 18 16a8 8 0 0 1-16 0C2 10 8 6 10 1Z" fill="#BCE1F6" stroke="#5FA6D3" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  /* 햇빛 점 하나에서 물방울이 떨어져 a% → b% */
  var pour = function (dot, a, b) {
    var can = D.querySelector('.cz-w'); if (!can || !dot || b <= a) return; busy++;
    var end = function () { busy = Math.max(0, busy - 1); if (!busy) hold(want); };
    if (RM()) { setLv(b); setTimeout(end, 50); return; }
    setLv(a); var ZM = parseFloat(getComputedStyle(root).zoom) || 1, q0 = function (e) { var b = e.getBoundingClientRect(); return { left: b.left / ZM, top: b.top / ZM, width: b.width / ZM, height: b.height / ZM }; }, r = q0(dot), c = q0(can), /* 햇빛 점은 커지는 중이라 화면 배율로만 나눔 */ x0 = r.left + r.width / 2, y0 = r.top + r.height / 2, x1 = mix(c.left + c.width / 2, x0, .35), y1 = c.top + c.height * (1 - Math.max(.12, Math.min(.8, a / 100)));
    var el = D.createElement('i'); el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'position:fixed;left:0;top:0;width:20px;height:25px;margin:-13px 0 0 -10px;pointer-events:none;z-index:9997;opacity:0'; el.innerHTML = DROP; D.body.appendChild(el);
    var T = function (x, y, s) { return 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')'; };
    var land = function () { el.remove(); slosh(); rise(a, b, 760, end);
      for (var k = 0; k < 5; k++) (function (k) { var an = -Math.PI * (.2 + .15 * k), s = D.createElement('i'); s.style.cssText = 'position:fixed;left:0;top:0;width:5px;height:5px;margin:-2.5px;border-radius:50%;background:#5AAAD7;pointer-events:none;z-index:9997'; D.body.appendChild(s); var X = x1 + Math.cos(an) * 22, Y = y1 + Math.sin(an) * 18; try { s.animate([{ transform: T(x1, y1, 1), opacity: 1 }, { transform: T(X, Y, .8), opacity: .9, offset: .5 }, { transform: T(mix(x1, X, 1.4), y1 + 6, .2), opacity: 0 }], { duration: 560, easing: 'ease-out' }).onfinish = function () { s.remove(); }; } catch (e) { s.remove(); } })(k); };
    try { el.animate([{ transform: T(x0, y0, .2), opacity: 0 }, { transform: T(x0, y0 + 4, 1), opacity: 1, offset: .38 }, { transform: T(x1, y1, .9), opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.5,0,.8,.5)' }).onfinish = land; } catch (e) { land(); }
  };

  /* ---------- 햇빛 알갱이 (2026-12-27) ----------
     AI에서 나온 햇빛 하나가 바람을 타고 물뿌리개 위 자리로 내려옴. 뒤로 가루가 흩날리고, 닿으면 반짝.
     캔버스 한 장에 그리고 끝나면 지움. from · to는 화면 좌표를 zoom으로 나눈 값. */
  var spr = {}, glow = function (rgb) { if (spr[rgb]) return spr[rgb]; var a = D.createElement('canvas'); a.width = a.height = 64; var g = a.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(' + rgb + ',.95)'); r.addColorStop(.28, 'rgba(' + rgb + ',.5)'); r.addColorStop(1, 'rgba(' + rgb + ',0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return spr[rgb] = a; };
  var sun = function (f, to, o, fill, end) {
    var z = o.zoom || 1, w = W.innerWidth / z, h = W.innerHeight / z, q = Math.min(2, W.devicePixelRatio || 1) * z, cv = D.createElement('canvas'), c = cv.getContext('2d');
    cv.setAttribute('aria-hidden', 'true'); cv.width = Math.round(w * q); cv.height = Math.round(h * q); cv.style.cssText = 'position:fixed;left:0;top:0;width:' + w + 'px;height:' + h + 'px;pointer-events:none;z-index:9999'; D.body.appendChild(cv);
    var T = o.t || 1750, A = 620, t0 = performance.now(), last = t0, over = 0, hit = 0, dust = [], acc = 0, G = glow('255,214,92'), H = glow('255,250,222');
    var L = Math.hypot(to.x - f.x, to.y - f.y), dir = to.x >= f.x ? 1 : -1, c1 = { x: f.x + dir * Math.min(150, L * .42), y: f.y - 46 }, c2 = { x: to.x + dir * Math.min(70, L * .2), y: mix(f.y, to.y, .55) };
    var at = function (e) { var a = 1 - e, x = a * a * a * f.x + 3 * a * a * e * c1.x + 3 * a * e * e * c2.x + e * e * e * to.x, y = a * a * a * f.y + 3 * a * a * e * c1.y + 3 * a * e * e * c2.y + e * e * e * to.y; return { x: x + Math.sin(e * 11) * 7 * a * Math.min(1, e * 5), y: y }; };
    var ball = function (x, y, r, k) { var s = r * 5.6 * k; c.drawImage(G, x - s / 2, y - s / 2, s, s); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = o.on; c.fill(); c.lineWidth = 1.5; c.strokeStyle = o.line; c.stroke(); c.beginPath(); c.arc(x - r * .28, y - r * .32, r * .34, 0, 7); c.fillStyle = '#FFFBE6'; c.fill(); };
    var land = function () { if (hit) return; hit = performance.now(); try { fill(1); } catch (e) {} end(); }, stop = function () { if (over) return; over = 1; cv.remove(); if (!hit) land(); };
    setTimeout(stop, T + A + 900);
    var step = function (now) {
      if (over) return; var dt = Math.min(50, now - last); last = now; var p = cl((now - t0) / T), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2, m = at(e);
      c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, w, h);
      if (p < 1) { acc += dt; while (acc > 17) { acc -= 17; dust.push({ x: m.x + (Math.random() - .5) * 9, y: m.y + (Math.random() - .5) * 9, vx: (Math.random() - .35) * .018 * dir, vy: .006 + Math.random() * .02, r: 1.2 + Math.random() * 2.1, a: 0, l: 620 + Math.random() * 620, s: Math.random() * 6 }); } }
      dust = dust.filter(function (d) { d.a += dt; if (d.a > d.l) return false; var k = d.a / d.l, x = d.x + d.vx * d.a + Math.sin(d.a / 190 + d.s) * 4 * k, y = d.y + d.vy * d.a, tw = .65 + .35 * Math.sin(d.a / 70 + d.s), s = d.r * 8; c.globalAlpha = (1 - k) * tw; c.drawImage(G, x - s / 2, y - s / 2, s, s); c.beginPath(); c.arc(x, y, d.r * (1 - k * .5), 0, 7); c.fillStyle = d.s > 3 ? '#FFCF45' : '#FFF0AE'; c.fill(); return true; }); c.globalAlpha = 1;
      if (p < 1) { var born = eo(cl(p * 6)); if (p > .86) fill((p - .86) / .14 * .6); ball(m.x, m.y, mix(10, 6, e) * born, 1 + .12 * Math.sin(now / 90)); }
      else { land(); var k = cl((now - hit) / A), out = eo(k); c.globalAlpha = (1 - k) * .95; var s = mix(26, 74, out); c.drawImage(H, to.x - s / 2, to.y - s / 2, s, s); c.strokeStyle = o.line; c.lineCap = 'round'; c.lineWidth = 2; for (var i = 0; i < 8; i++) { var an = i * Math.PI / 4 + .2, r1 = mix(9, 17, out), r2 = r1 + 5.5 * Math.sin(Math.PI * cl(k * 1.15)); c.beginPath(); c.moveTo(to.x + Math.cos(an) * r1, to.y + Math.sin(an) * r1); c.lineTo(to.x + Math.cos(an) * r2, to.y + Math.sin(an) * r2); c.stroke(); } c.globalAlpha = 1; if (k >= 1 && !dust.length) { stop(); return; } }
      requestAnimationFrame(step);
    }; requestAnimationFrame(step);
  };

  /* ---------- 한 바퀴 화면 ---------- */
  var IM = {}, pic = function (src) { if (!src) return null; if (IM[src]) return IM[src].c; var o = IM[src] = { c: null }, i = new Image(); i.onload = function () { try { /* 그림 둘레의 빈 곳을 잘라 크기를 맞춤 */ var k = 260 / Math.max(i.width, i.height), w = Math.round(i.width * k), h = Math.round(i.height * k), a = D.createElement('canvas'); a.width = w; a.height = h; var g = a.getContext('2d'); g.drawImage(i, 0, 0, w, h); var d = g.getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = 0, y1 = 0; for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } var b = D.createElement('canvas'); b.width = Math.max(1, x1 - x0 + 1); b.height = Math.max(1, y1 - y0 + 1); var bc = b.getContext('2d'); bc.drawImage(a, -x0, -y0); /* 색 없는 그림: 아직 다 안 한 미션 */ var e2 = D.createElement('canvas'); e2.width = b.width; e2.height = b.height; var pd = bc.getImageData(0, 0, b.width, b.height), z = pd.data; for (var j = 0; j < z.length; j += 4) { var lm = z[j] * .3 + z[j + 1] * .59 + z[j + 2] * .11; lm = 96 + lm * .62; z[j] = lm + 3; z[j + 1] = lm; z[j + 2] = lm - 5; } e2.getContext('2d').putImageData(pd, 0, 0); b.gray = e2; o.c = b; } catch (e) { o.c = i; } }; i.src = src; return null; };

  var scene = function (el, data) {
    if (!el) return; var S = el.__ws;
    if (S) { S.set(data); return; }
    S = el.__ws = {}; var d = data, cv = D.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'; el.appendChild(cv);
    var c = cv.getContext('2d'), rm = RM(), t0 = performance.now(), last = t0, p0 = -9e9, pick = -1, old = -1, pt = 9, w = 0, sw = [], N = 0, G = null, B = [], poured = 0, closed = 0;
    var P = function () { return d.rows.map(function (m, i) { var a = -Math.PI / 2 + i * Math.PI * 2 / N; return [G.cx + Math.cos(a) * G.rx, G.cy + Math.sin(a) * G.ry]; }); };
    var go = D.createElement('a'); go.style.cssText = 'position:absolute;width:164px;height:48px;margin:-24px 0 0 -82px;display:none;-webkit-tap-highlight-color:transparent'; el.appendChild(go);
    var live = D.createElement('span'); live.setAttribute('aria-live', 'polite'); live.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)'; el.appendChild(live);
    var sel = function (k) { if (d.fin || (k === pick && k < 0)) return; old = pick; pick = k === pick ? -1 : k; p0 = performance.now(); B.forEach(function (b, i) { b.setAttribute('aria-expanded', i === pick ? 'true' : 'false'); }); place(); live.textContent = pick >= 0 ? [d.rows[pick].name, d.rows[pick].left, d.rows[pick].det].join('. ') : ''; };
    var place = function () { if (!G) return; var ps = P(); B.forEach(function (b, i) { b.style.left = ps[i][0] + 'px'; b.style.top = ps[i][1] + 'px'; }); var r = pick >= 0 ? d.rows[pick] : null; if (r && r.href) { go.style.display = 'block'; go.style.left = G.cx + 'px'; go.style.top = (G.cy + G.k * (61 + det(r).length * 18 - 18 - 7)) + 'px'; go.setAttribute('href', r.href); go.setAttribute('aria-label', r.name + '. ' + r.goT); go.onclick = r.go; } else go.style.display = 'none'; };
    var build = function () { B.forEach(function (b) { b.remove(); }); N = d.rows.length; B = d.rows.map(function (m, i) { var b = D.createElement('button'); b.type = 'button'; b.setAttribute('aria-expanded', 'false'); b.style.cssText = 'position:absolute;width:96px;height:96px;margin:-48px 0 0 -48px;padding:0;border:0;background:none;border-radius:24px;cursor:pointer;-webkit-tap-highlight-color:transparent'; b.onclick = function (e) { e.stopPropagation(); sel(i); }; el.insertBefore(b, go); return b; }); };
    var size = function () { var cw = el.offsetWidth, ch = el.offsetHeight; if (!cw || !ch) return false; if (G && G.w === cw && G.h === ch) return true; var r = cv.getBoundingClientRect(), z = Math.min(2, W.devicePixelRatio || 1) * (r.width / cw || 1); cv.width = Math.round(cw * z); cv.height = Math.round(ch * z);
      var can = D.querySelector('.ws-w'), er = el.getBoundingClientRect(), ke = er.width / cw || 1, cq = can ? can.getBoundingClientRect() : null, eb = { top: 0 }, cb = cq && cq.width ? { top: (cq.top - er.top) / ke, width: cq.width / ke, height: cq.height / ke } : null, /* 폭 320 폰은 버튼 자체가 0.8배라 따로 재야 함 */ ss = can && cb && can.offsetWidth ? Math.min(1, cb.width / can.offsetWidth) : 1, sm = ch < 760, xs = ch < 740, k = xs ? 1.4 : sm ? 1.6 : 1.85, up = xs ? 40 : sm ? 50 : 64, /* 작은 폰: 아래 배낭 그림과 동그라미가 닿지 않게 */ by = (cb && cb.width ? cb.top - eb.top + cb.height / 2 : ch - 59) - up * ss, cr = 42 * k * ss;
      root.style.setProperty('--wk', k); root.style.setProperty('--wy', -up + 'px');
      var ty = Math.max(sm ? 46 : 88, ch * .118 - (sm ? 20 : 4)), tb = ty + 27 + 25 + 6, bt = by - cr - 14, s = Math.min(1, (bt - tb) / (280 + 92)); G = { w: cw, h: ch, z: z, cx: cw / 2, cy: (tb + bt) / 2 - (sm ? 0 : 8), k: Math.max(.86, s), rx: Math.min(134, cw / 2 - (cw < 350 ? 45 : 58)), ry: 140 * s, ty: ty, by: by, cr: cr, gap: 0 }; place(); return true; };
    var tx = function (s, x, y, z, col, a, mw) { if (!(a > 0) || !s) return; c.save(); c.globalAlpha *= a; c.textAlign = 'center'; c.fillStyle = col; c.font = '700 ' + z + 'px ' + FF; if (mw) { var q = c.measureText(s).width; if (q > mw) c.font = '700 ' + Math.max(14, z * mw / q) + 'px ' + FF; } c.fillText(s, x, y); c.restore(); };
    var wrap = function (s, z, mw, max) { c.save(); c.font = '700 ' + z + 'px ' + FF; var L = [''], fit = c.measureText(s).width <= mw; if (fit) { c.restore(); return [s]; } s.split(' ').forEach(function (q) { var u = L[L.length - 1], v = u ? u + ' ' + q : q; if (c.measureText(v).width > mw && u && L.length < max) L.push(q); else L[L.length - 1] = v; }); c.restore(); return L; };
    var det = function (r) { return r.det ? wrap(r.det, 16, 172, 2) : []; };
    var img = function (m, x, y, s, a, r) { if (!m || a <= 0) return; var q = Math.max(m.width, m.height), iw = m.width / q * s, ih = m.height / q * s; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(r); c.drawImage(m, -iw / 2, -ih / 2, iw, ih); c.restore(); };
    var drop = function (x, y, s, st) { var a = s * .4 / Math.sqrt(st), h = s * .5 * st; c.beginPath(); c.moveTo(x, y - h * 1.16); c.bezierCurveTo(x + a * .32, y - h * .55, x + a, y - h * .14, x + a, y + h * .28); c.bezierCurveTo(x + a, y + h * .76, x + a * .55, y + h, x, y + h); c.bezierCurveTo(x - a * .55, y + h, x - a, y + h * .76, x - a, y + h * .28); c.bezierCurveTo(x - a, y - h * .14, x - a * .32, y - h * .55, x, y - h * 1.16); c.closePath(); };
    var detail = function (r, a, dy) { var k = G.k, L = det(r), y = G.cy - (L.length > 1 ? 9 : 0) * k + dy; var mw = N > 5 ? 134 : N === 5 ? Math.min(172, 2 * (G.rx - 50)) : 172; /* 양옆 그림에 글자가 닿지 않게 */ tx(r.name, G.cx, y - 32 * k, 30 * k, INK, a, mw); tx(r.left, G.cx, y - 1 * k, 21 * k, r.ok ? GREEN : HOT, a, mw); L.forEach(function (s, i) { tx(s, G.cx, y + (25 + i * 18) * k, 16 * Math.max(k, .94), '#5F5046', a, 178); }); if (r.href) tx(r.goT, G.cx, y + (61 + (L.length > 1 ? 18 : 0)) * k, 20 * k, '#17597F', a, 176); };
    var draw = function (t) {
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(G.z, 0, 0, G.z, 0, 0);
      var F = !!d.fin, cx = G.cx, cy = G.cy, k = G.k, ps = P(), g = eio(seg(t, .15, .8)), close = F ? eio(seg(t, 1.5, .8)) : 0, sh = F && !rm ? eio(seg(t, 3.5, .75)) : 0;
      { var a = seg(t, .25, .35) * (F ? 1 - seg(t, 3.5, .4) * (rm ? 0 : 1) : 1), dy = (1 - eo(seg(t, .25, .45))) * -8, L = wrap(d.title, 21, G.w - 60, 2), y0 = G.ty + (L.length > 1 ? 0 : 8); tx(d.lab, cx, y0 + dy, 17, '#2F6F98', a); L.forEach(function (s, i) { tx(s, cx, y0 + 27 + i * 25 + dy, 21, INK, a, G.w - 40); }); }
      c.save(); if (sh > 0) { c.translate(cx, mix(cy, G.by - G.cr - 88, sh)); c.scale(1 - sh * .93, 1 - sh * .93); c.translate(-cx, -cy); c.globalAlpha *= 1 - seg(t, 4.1, .15); }
      var gp = (N >= 5 ? .335 : .36) / Math.min(1, G.ry / 140 * .5 + .5), st = Math.PI * 2 / N;
      for (var i = 0; i < N; i++) { var a0 = -Math.PI / 2 + i * st + gp, a1 = a0 + st - gp * 2, ga = cl(g * N - i), wa = d.rows[i].ok ? (F ? (i === N - 1 ? close : 1) : cl((g * N - i) * 1.2 - .2)) : 0; if (ga <= 0) continue; c.save(); c.lineCap = 'round'; c.lineWidth = 7; c.strokeStyle = 'rgba(188,172,150,.42)'; c.beginPath(); c.ellipse(cx, cy, G.rx, G.ry, 0, a0, mix(a0, a1, ga)); c.stroke(); if (wa > 0) { c.strokeStyle = '#7CC4EC'; c.beginPath(); c.ellipse(cx, cy, G.rx, G.ry, 0, a0, mix(a0, a1, Math.min(ga, wa))); c.stroke(); c.setLineDash([10, 34]); c.lineDashOffset = -w * 36; c.lineWidth = 2.6; c.strokeStyle = 'rgba(255,255,255,.9)'; c.stroke(); } c.restore(); }
      if (pick >= 0 && pt < .42 && !rm) { var m = eio(cl(pt / .36)), q = 1 - seg(pt, .3, .12); drop(mix(ps[pick][0], cx, m), mix(ps[pick][1], cy, m), 30 * q + .1, 1.1); c.fillStyle = 'rgba(124,196,236,' + q + ')'; c.fill(); }
      for (i = 0; i < N; i++) { var r = d.rows[i], u = rm ? 1 : sp(seg(t, .2 + i * .08, .65)), f = sw[i] || 0, s = (N >= 5 ? mix(78, G.w < 350 ? 84 : G.k < .97 ? 88 : 98, f) : mix(G.w < 350 ? 80 : 86, G.k < .97 ? 94 : 106, f)) * .84 /* 2026-12-31 사장님: 조금 작게 */ * k * Math.max(0, u), dim = pick >= 0 ? 1 - .5 * (1 - f) * cl(pt / .25) : 1, x = ps[i][0], y = ps[i][1]; if (s > 1) { /* 2026-12-31 사장님: 하는 중에는 색 없이, 그 미션을 다 끝내면 색이 채워짐 */ var pm = pic(r.img), iy = y - f * 4 + Math.sin(w * 1.5 + i * 1.6) * 2.2 * (1 + f * .6), ro = Math.sin(w * 1.1 + i) * .025, cq = r.ok ? (rm ? 1 : cl(seg(t, F && i === N - 1 ? 1.5 : .5 + i * .08, .5))) : 0, al = cl(u * 2) * dim; if (pm && pm.gray && cq < 1) img(pm.gray, x, iy, s, al, ro); if (!pm || !pm.gray || cq > 0) img(pm, x, iy, s, al * (pm && pm.gray ? cq : 1), ro); }
        if (r.ok) { var z = rm ? 1 : sp(seg(t, F && i === N - 1 ? 1.5 : .6 + i * .08, .45)); if (z > 0) { c.save(); c.translate(x + s * (r.k === 'quiz' || r.k === 'biz' ? .25 : .4), y + s * .32); c.scale(z, z); c.globalAlpha *= dim; c.beginPath(); c.moveTo(-10, 0); c.lineTo(-3, 7.5); c.lineTo(11, -9); c.lineCap = c.lineJoin = 'round'; c.lineWidth = 11; c.strokeStyle = '#FFFDF6'; c.stroke(); c.lineWidth = 5.5; c.strokeStyle = '#4FA765'; c.stroke(); c.restore(); } } }
      var A = seg(t, .55, .35), n = pick < 0 ? (old < 0 ? 1 : seg(pt, .12, .25)) : old < 0 ? 1 - seg(pt, 0, .15) : 0, left = d.rows.filter(function (q) { return !q.ok; }).length;
      if (!left) { var v = F ? seg(t, 1.95, .4) : A; tx(d.all[0], cx, cy + 2 + (1 - eo(v)) * 10, 31 * k, DEEP, v * n, N >= 5 ? Math.min(176, 2 * (G.rx - 50)) : 176); tx(d.all[1], cx, cy + 32 + (1 - eo(v)) * 10, 18 * k, INK, v * n, 176); }
      else { tx(left === 1 ? d.to1 : d.to, cx, cy - 42 * k, 19 * k, SUB, A * n, 176); tx(String(left), cx, cy + 24 * k, 74 * k, DEEP, A * n); tx(d.n, cx, cy + 54 * k, 20 * k, INK, A * n, 176); }
      if (pick >= 0) { var a2 = rm ? 1 : seg(pt, old >= 0 ? .12 : .2, .22); detail(d.rows[pick], a2, (1 - eo(a2)) * 9); } if (old >= 0 && pt < .15 && d.rows[old]) detail(d.rows[old], 1 - pt / .15, 0);
      c.restore();
      if (F && !rm) { var e = seg(t, 4.15, .4); if (e > 0 && e < 1) { drop(cx, mix(G.by - G.cr - 88, G.by - G.cr + 14, e * e * e), 34, 1.12); c.fillStyle = '#BCE1F6'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#6BB0DA'; c.stroke(); } var h = seg(t, 4.5, .9); if (h > 0 && h < 1) for (i = 0; i < 9; i++) { var an = -Math.PI * (.12 + .095 * i), vv = 58 + i % 3 * 16; c.beginPath(); c.arc(cx + Math.cos(an) * vv * h, G.by - G.cr + Math.sin(an) * vv * h + 60 * h * h, 4.5 * (1 - h) + .5, 0, 7); c.fillStyle = 'rgba(120,190,230,' + (1 - h) + ')'; c.fill(); } }
    };
    /* 열리면 물이 바닥부터 차오르고 %도 0부터 */
    var enter = function () { busy++; var top = d.fin ? d.from : d.pct, fin = function () { if (d.fin && !rm) return; /* 마지막 방울이 떨어질 때까지 잡아 둠 */ busy = Math.max(0, busy - 1); if (!busy) hold(want); }; if (rm) { if (d.fin) { want = null; setLv(null); } fin(); return; } setLv(0); setTimeout(function () { slosh(); rise(0, top, 1100, fin); }, 260); };
    var tick = function () {
      if (!el.isConnected || !el.__ws) { if (S.off) S.off(); return; }
      requestAnimationFrame(tick); if (D.hidden || !size()) return; var now = performance.now(); /* 다 나온 뒤 가만히 있을 때는 절반만 그림(느린 폰) */ if (!d.fin && now - t0 > 2200 && now - p0 > 700 && (S.odd = !S.odd)) return; var dt = Math.min(.1, (now - last) / 1000), t = rm ? 99 : (now - t0) / 1000; last = now; pt = rm ? 9 : (now - p0) / 1000; w = rm ? 0 : now / 1000;
      for (var i = 0; i < N; i++) { var g = i === pick ? 1 : 0; sw[i] = rm ? g : (sw[i] || 0) + (g - (sw[i] || 0)) * (1 - Math.exp(-dt * 11)); }
      if (d.fin && !rm) { if (!poured && t > 4.45) { poured = 1; slosh(); rise(d.from, 100, 700, function () { busy = Math.max(0, busy - 1); want = null; hold(null); }); } if (!closed && t > 6) { closed = 1; d.close(1); } }
      if (rm && S.sig === (S.sig = [pick, G.w, G.h, d.rows.length, Object.keys(IM).filter(function (q) { return IM[q].c; }).length].join())) return; draw(t);
    };
    S.set = function (x) { var n0 = N; if (d.fin) x = Object.assign({}, x, { fin: 1, from: d.from }); d = x; if (n0 !== d.rows.length) { pick = old = -1; build(); } d.rows.forEach(function (r, i) { B[i].setAttribute('aria-label', r.name + '. ' + r.left); pic(r.img); }); place(); S.sig = 0; };
    S.set(d); S.off = function () { if (d.fin && !rm && !poured) { busy = Math.max(0, busy - 1); hold(null); } root.style.removeProperty('--wk'); root.style.removeProperty('--wy'); };
    el.onclick = function (e) { if (e.target !== el) return; if (pick >= 0) sel(-1); else d.close(); };
    D.body.classList.add('wt-still'); enter(); try { D.fonts.load('700 21px "Yoolmi Hand"', '물'); } catch (e) {} tick();
  };
  /* 홈이 한가할 때 그림을 미리 다듬어 두면 처음 열 때 멈칫하지 않음 */
  var preT = 0, pre = function (L) { if (preT) return; preT = 1; var i = 0, idle = W.requestIdleCallback ? function (f) { W.requestIdleCallback(f, { timeout: 3000 }); } : function (f) { setTimeout(f, 200); }, nx = function () { if (i >= L.length) return; pic(L[i++]); setTimeout(function () { idle(nx); }, 250); }; setTimeout(function () { idle(nx); }, 4000); };
  W.HLWater = { sun: sun, scene: scene, hold: hold, pour: pour, pre: pre };
})();
