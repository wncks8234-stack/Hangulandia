/* 손글씨 알아보기 (2026-12-31 사장님: 수첩이 글씨를 잘 못 알아봄). 화면을 만지지 않는 계산만. 시험: node tools/qa/write.js
   HLWrite.judge(글자, 획들, 묶음표) : { ok, why }   why = 'few'(너무 작음) · 'shape' · 'part'(빠진 획) · 'more'(남는 획) · 'other'(다른 글자)
     획들 = [[[x, y], …], …] 손가락이 지나간 자리. 묶음표 = 수첩의 wrData()
   방법: 글자마다 획 본이 있음(낱자는 묶음표의 획, 음절은 낱자 획을 자리에 맞춰 넣음). 쓴 글씨를 본의 크기 · 자리 · 기울기에 맞추고, 획이 조금씩
   밀린 것까지 맞춘 뒤 서로 얼마나 가까운지 봄. 그다음 닮은 글자(ㅏ ㅑ, ㄱ ㅋ …)와도 재서 그쪽이 더 가까우면 그 글자로 봄. 획 순서 · 개수 · 굵기는 안 봄 */
(function () {
  'use strict';
  const STEP = 3.4, TAU = 9.5, { hypot, min, max, abs, atan2, PI } = Math;
  const line = (st) => (st.c ? Array.from({ length: 29 }, (x, i) => [st.c[0] + st.c[2] * Math.sin(i * PI / 14), st.c[1] - st.c[2] * Math.cos(i * PI / 14)]) : st);
  const len = (s) => { let n = 0; for (let i = 1; i < s.length; i++) n += hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); return n; };
  const box = (ss) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; ss.forEach((s) => s.forEach((p) => { a = min(a, p[0]); b = min(b, p[1]); c = max(c, p[0]); d = max(d, p[1]); })); return [a, b, c - a, d - b]; };
  /* 같은 간격으로 다시 찍기 → [x, y, 획 번호], 방향은 th에 */
  function dots(ss, step) {
    const P = [], th = [];
    ss.forEach((s, k) => {
      const L = len(s), n = max(2, Math.round(L / step) + 1), Q = []; let i = 1, d = 0;
      for (let j = 0; j < n; j++) { const at = L * j / (n - 1); while (i < s.length - 1 && d + hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]) < at) { d += hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); i++; } const a = s[i - 1], b = s[i] || a, g = hypot(b[0] - a[0], b[1] - a[1]), f = g ? min(1, (at - d) / g) : 0; Q.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, k]); }
      Q.forEach((p, j) => { const a = Q[max(0, j - 1)], b = Q[min(n - 1, j + 1)]; P.push(p); th.push(atan2(b[1] - a[1], b[0] - a[0])); });
    });
    return { P, th };
  }
  const turn = (a, b) => { let d = abs(a - b) % PI; return d > PI / 2 ? PI - d : d; };
  /* 가장 가까운 점(방향이 다르면 멀게 봄) */
  function near(A, B) { return A.P.map((p, i) => { let m = 1e9, k = 0; for (let j = 0; j < B.P.length; j++) { const q = B.P[j], dx = p[0] - q[0], dy = p[1] - q[1], e = dx * dx + dy * dy; if (e >= m) continue; const t = turn(A.th[i], B.th[j]), c = e + 70 * t * t; if (c < m) { m = c; k = j; } } const q = B.P[k]; return [k, hypot(p[0] - q[0], p[1] - q[1]), turn(A.th[i], B.th[k])]; }); }
  /* a·x + b·y + c 를 찾음. 제자리(제 크기)에서 멀어지지 않게 잡아 둠 */
  function solve(S, ax) { const G = 900; let xx = G, xy = 0, yy = G, x1 = 0, y1 = 0, n = 1, xz = ax ? 0 : G, yz = ax ? G : 0, z1 = 0; S.forEach((s) => { const x = s[0] - 50, y = s[1] - 50, z = s[2 + ax] - 50; xx += x * x; xy += x * y; yy += y * y; x1 += x; y1 += y; n++; xz += x * z; yz += y * z; z1 += z; });
    const A = xx - x1 * x1 / n, B = xy - x1 * y1 / n, C = yy - y1 * y1 / n, D = xz - x1 * z1 / n, E = yz - y1 * z1 / n, k = A * C - B * B || 1e-9, a = (D * C - B * E) / k, b = (A * E - B * D) / k; return [a, b, (z1 - a * x1 - b * y1) / n]; }

  /* 쓴 글씨 U를 본 T에 맞춰 잼 */
  function fit(raw, T) {
    const b = box(raw), t = T.b, thin = t[2] < 15 || t[3] < 15; let off = 0 /* 억지로 늘이거나 돌린 만큼 */, A = [1, 0, 0, 1], sx = t[2] / max(1, b[2]), sy = t[3] / max(1, b[3]);
    if (thin) sx = sy = max(t[2], t[3]) / max(b[2], b[3], 1); else { off = 4 * max(0, abs(Math.log(sx / sy)) - .3); const g = Math.sqrt(sx * sy); sx = min(g * 1.75, max(g / 1.75, sx)); sy = min(g * 1.75, max(g / 1.75, sy)); }
    const cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2, tx = t[0] + t[2] / 2, ty = t[1] + t[3] / 2;
    let S = raw.map((s) => s.map((p) => [tx + (p[0] - cx) * sx, ty + (p[1] - cy) * sy]));
    const L = S.reduce((n, s) => n + len(s), 0); if (L > T.len * 3 || L < T.len * .3) return { c: 99, st: 0, run: 99, r: L / T.len };
    let U = dots(S, max(T.step, L / 190)), M = T.d;
    if (thin) { /* 한 줄짜리(ㅡ ㅣ)는 납작하게 누르면 무엇이든 같아 보이므로 기울기만 조금 바로잡음 */ const P = U.P, n = P.length, h = t[2] > t[3], mx = P.reduce((q, p) => q + p[0], 0) / n, my = P.reduce((q, p) => q + p[1], 0) / n; let xx = 0, yy = 0, xy = 0; P.forEach((p) => { xx += (p[0] - mx) ** 2; yy += (p[1] - my) ** 2; xy += (p[0] - mx) * (p[1] - my); }); let g = .5 * atan2(2 * xy, xx - yy); if (!h) g += g < 0 ? PI / 2 : -PI / 2; g = max(-.35, min(.35, g)); const c = Math.cos(g), d = Math.sin(g); S = S.map((s) => s.map((p) => [tx + (p[0] - mx) * c + (p[1] - my) * d, ty - (p[0] - mx) * d + (p[1] - my) * c])); U = dots(S, max(T.step, L / 190)); }
    else for (let i = 0; i < 5; i++) { const a = near(M, U), z = near(U, M), pr = []; a.forEach((q, j) => { if (q[1] < 26) pr.push([U.P[q[0]][0], U.P[q[0]][1], M.P[j][0], M.P[j][1]]); }); z.forEach((q, j) => { if (q[1] < 26) pr.push([U.P[j][0], U.P[j][1], M.P[q[0]][0], M.P[q[0]][1]]); }); if (pr.length < 8) break;
      const X = solve(pr, 0), Y = solve(pr, 1); A = [X[0] * A[0] + X[1] * A[2], X[0] * A[1] + X[1] * A[3], Y[0] * A[0] + Y[1] * A[2], Y[0] * A[1] + Y[1] * A[3]]; S = S.map((s) => s.map((p) => { const x = p[0] - 50, y = p[1] - 50; return [50 + X[0] * x + X[1] * y + X[2], 50 + Y[0] * x + Y[1] * y + Y[2]]; })); U = dots(S, max(T.step, S.reduce((n, s) => n + len(s), 0) / 190)); }
    off += 9 * max(0, abs(A[2]) - .2) + 6 * max(0, abs(A[1]) - .38);
    /* 획이 저마다 조금 밀리거나 길고 짧은 것: 가까운 점끼리 함께 옮김 */
    let bend = 0; for (let i = 0; i < 3; i++) { const a = near(M, U), D = M.P.map((p, j) => { const q = U.P[a[j][0]], w = a[j][1] < 24 ? 1 : 0; return [(q[0] - p[0]) * w, (q[1] - p[1]) * w, w]; });
      const mv = M.P.map((p) => { let x = 0, y = 0, w = .8; for (let j = 0; j < D.length; j++) { const o = M.P[j], e = ((p[0] - o[0]) ** 2 + (p[1] - o[1]) ** 2) / 260, g = (p[2] === o[2] ? 1 : .3) * Math.exp(-e) * D[j][2]; x += D[j][0] * g; y += D[j][1] * g; w += g; } return [x / w, y / w]; });
      bend += mv.reduce((n, v) => n + hypot(v[0], v[1]), 0) / mv.length; M = { P: M.P.map((p, j) => [p[0] + mv[j][0], p[1] + mv[j][1], p[2]]), th: M.th }; M.th = M.P.map((p, j) => { const a = M.P[j - 1] && M.P[j - 1][2] === p[2] ? M.P[j - 1] : p, b = M.P[j + 1] && M.P[j + 1][2] === p[2] ? M.P[j + 1] : p; return atan2(b[1] - a[1], b[0] - a[0]); }); }
    const a = near(M, U), z = near(U, M), f = (q) => min(24, q[1]) + 5 * max(0, q[2] - .35), av = (l) => l.reduce((n, q) => n + f(q), 0) / l.length, good = (q) => q[1] < TAU && q[2] < .68;
    /* 빠진 획이 옆 획에 가서 붙은 자리는 쓴 것으로 안 봄 */
    const O = T.d.P, by = {}, stuck = a.map((q, j) => { const i = z[q[0]][0], w = z[q[0]][1]; return O[i][2] !== O[j][2] && q[1] > w + 1 && hypot(O[j][0] - O[i][0], O[j][1] - O[i][1]) > 9 || O.some((o, i) => o[2] !== O[j][2] && hypot(M.P[j][0] - M.P[i][0], M.P[j][1] - M.P[i][1]) < 4 && hypot(O[j][0] - o[0], O[j][1] - o[1]) > 9.5 && turn(M.th[i], M.th[j]) < .5) ? 1 : 0; });
    a.forEach((q, j) => { const k = M.P[j][2], o = by[k] = by[k] || [0, 0]; o[1]++; if (good(q) && !stuck[j]) o[0]++; });
    let run = 0, r = 0, k0 = -1; z.forEach((q, j) => { if (U.P[j][2] !== k0) { r = 0; k0 = U.P[j][2]; } r = q[1] > TAU ? r + 1 : 0; run = max(run, r); }); const step = max(T.step, S.reduce((n, s) => n + len(s), 0) / 190);
    return { c: (av(a) + av(z)) / 2 + bend * .22 + off, st: min(1, ...Object.keys(by).filter((k) => !T.word || by[k][1] > 2 /* 음절 속 아주 짧은 획은 다른 글자와 견주는 것으로 충분 */).map((k) => by[k][0] / by[k][1])), run: run * step * (thin ? 1.7 : 1), r: S.reduce((n, s) => n + len(s), 0) / T.len, bend, off };
  }

  /* 꺾이는 곳에서 나눔(ㄱ의 가로와 세로를 따로 확인). 동그라미는 네 토막 */
  const cut = (st) => { const s = line(st); if (st.c) return [0, 7, 14, 21].map((i) => s.slice(i, i + 8)); const o = [[s[0]]]; for (let i = 1; i < s.length; i++) { o[o.length - 1].push(s[i]); if (s[i + 1] && turn(atan2(s[i][1] - s[i - 1][1], s[i][0] - s[i - 1][0]), atan2(s[i + 1][1] - s[i][1], s[i + 1][0] - s[i][0])) > .6) o.push([s[i]]); } return o; };
  const tpl = (ss, word) => { const step = word ? 4.8 : STEP; ss = ss.flatMap((s) => (s.c || s.length < 25 ? cut(s) : [0, 7, 14, 21].map((i) => s.slice(i, i + 8)))); return { step, word, d: dots(ss, step), b: box(ss), len: ss.reduce((n, s) => n + len(s), 0) }; };
  /* 손으로 흔히 쓰는 다른 모양 */
  const ALT = {
    'ㄱ': [[[[22, 22], [78, 22], [70, 52], [44, 84]]]], 'ㅋ': [[[[22, 20], [78, 20], [70, 52], [44, 86]], [[24, 52], [70, 48]]]],
    'ㅅ': [[[[50, 16], [18, 82]], [[50, 24], [82, 82]]]], 'ㅈ': [[[[20, 22], [80, 22]], [[50, 22], [44, 52], [18, 82]], [[48, 48], [82, 82]]]],
    'ㅊ': [[[[38, 8], [62, 8]], [[20, 28], [80, 28]], [[50, 28], [44, 56], [18, 86]], [[48, 54], [82, 86]]], [[[40, 6], [58, 14]], [[22, 28], [76, 28], [46, 60], [20, 86]], [[50, 56], [82, 86]]], [[[50, 6], [50, 24]], [[20, 24], [80, 24]], [[50, 24], [44, 56], [18, 88]], [[48, 52], [82, 88]]]],
    'ㅎ': [[[[50, 4], [50, 18]], [[20, 28], [80, 28]], { c: [50, 62, 20] }], [[[34, 10], [66, 10]], [[18, 28], [82, 28]], { c: [50, 62, 22] }]],
    'ㅌ': [[[[24, 20], [78, 20]], [[24, 20], [24, 80], [80, 80]], [[24, 50], [76, 50]]]],
    'ㅍ': [[[[18, 20], [82, 20]], [[34, 20], [42, 78]], [[66, 20], [58, 78]], [[18, 80], [82, 80]]]],
    'ㅉ': [[[[8, 22], [46, 22]], [[27, 22], [8, 82]], [[25, 48], [46, 82]], [[56, 22], [94, 22]], [[75, 22], [56, 82]], [[73, 48], [94, 82]]]],
    'ㄲ': [[[[8, 22], [44, 22], [40, 50], [22, 84]], [[54, 22], [92, 22], [88, 50], [70, 84]]]]
  };
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  /* 서로 헷갈리는 낱자: 음절에서는 한 자리씩 바꿔 본 것도 견줌 */
  const LIKE = { 'ㄱ': 'ㅋㄴㄲ', 'ㄲ': 'ㄱㅋ', 'ㄴ': 'ㄷㄱㄹ', 'ㄷ': 'ㅌㄹㄴㄸ', 'ㄸ': 'ㄷㅌ', 'ㄹ': 'ㄷㅌㅁ', 'ㅁ': 'ㅂㅇㄷ', 'ㅂ': 'ㅁㅍㅃ', 'ㅃ': 'ㅂ', 'ㅅ': 'ㅈㅆㅊ', 'ㅇ': 'ㅎㅁ', 'ㅈ': 'ㅅㅊㅉ', 'ㅊ': 'ㅈㅅㅎ', 'ㅋ': 'ㄱㅌ', 'ㅎ': 'ㅇㅊ', 'ㄺ': 'ㄹㄱ', 'ㅏ': 'ㅑㅓㅣㅐ', 'ㅓ': 'ㅕㅏㅣ', 'ㅐ': 'ㅔㅏㅒ', 'ㅗ': 'ㅛㅜㅡ', 'ㅜ': 'ㅠㅗㅡ', 'ㅣ': 'ㅏㅓ' };
  let ROW = null; const memo = {};
  const base = (c) => ROW[c] || [];
  const put = (ss, x, y, w, h) => { ss = ss.map(line); const b = box(ss); return ss.map((s) => s.map((p) => [b[2] < 1 ? x + w / 2 : x + (p[0] - b[0]) / b[2] * w, b[3] < 1 ? y + h / 2 : y + (p[1] - b[1]) / b[3] * h])); };
  const form = (c, alt) => (alt && ALT[c] ? ALT[c][0] : base(c));
  function syl(a, v, z) {
    const wide = 'ㅗㅛㅜㅠㅡ'.indexOf(v) >= 0, down = 'ㅜㅠ'.indexOf(v) >= 0, out = [];
    (wide ? [0, 1, 2] : [0, 1]).forEach((k) => {
      const C = form(a, wide ? 0 : k || 'ㄱㅋㄲ'.indexOf(a) >= 0), two = a === 'ㄲ' || a === 'ㄸ' || a === 'ㅃ' || a === 'ㅆ' || a === 'ㅉ' || a === 'ㅌ', thin = v === 'ㅣ' ? 1 : v === 'ㅐ' || v === 'ㅔ' ? 24 : 17, o = [];
      if (wide) { o.push(...put(C, two ? 20 : 27, 4, two ? 60 : 46, k === 2 ? 30 : k ? 24 : 28), ...put(base(v), 6, (k === 2 && down ? 45 : k ? 36 : 40), 88, v === 'ㅡ' ? 1 : down ? (k === 2 ? 17 : k ? 20 : 15) : 14)); }
      else o.push(...put(C, 9, k ? 12 : 8, 45, k ? 36 : 42), ...put(base(v), v === 'ㅣ' ? 78 : v === 'ㅓ' || v === 'ㅕ' ? 62 : v === 'ㅐ' ? 66 : 72, 4, thin, z ? 54 : 90));
      if (z) { const y = k === 1 ? 62 : 66, h = k === 1 ? 34 : 30, F = { 'ㄺ': 'ㄹㄱ' }[z]; if (F) o.push(...put(base(F[0]), 16, y, 34, h), ...put(base(F[1]), 60, y, 28, h)); else o.push(...put(form(z, k && 'ㅅㅈㅊㅎ'.indexOf(z) >= 0), 24, y, 58, h)); }
      out.push(tpl(o, 1));
    });
    return out;
  }
  const parts = (w) => { const c = w.charCodeAt(0) - 0xAC00; return c < 0 || c > 11171 ? null : [CHO[Math.floor(c / 588)], JUNG[Math.floor(c % 588 / 28)], JONG[c % 28]]; };
  function forms(w) { if (memo[w]) return memo[w]; const p = parts(w); return (memo[w] = p ? syl(p[0], p[1], p[2]) : [base(w)].concat(ALT[w] || []).map((x) => tpl(x))); }
  function rivals(w, data) {
    const p = parts(w); if (!p) return Object.keys(ROW).filter((c) => c !== w).map((c) => [c, G.add]);
    const o = {}; data.forEach((t) => t[5].forEach((x) => { if (!x[2] && x[0] !== w) o[x[0]] = G.add; }));
    p.forEach((c, i) => (LIKE[c] || '').split('').forEach((d) => { const q = p.slice(); q[i] = d; const a = CHO.indexOf(q[0]), v = JUNG.indexOf(q[1]), z = JONG.indexOf(q[2]); if (a >= 0 && v >= 0 && z >= 0) { const k = String.fromCharCode(0xAC00 + a * 588 + v * 28 + z); if (!o[k]) o[k] = G.far; } })); if (p[2]) { const k = String.fromCharCode(0xAC00 + CHO.indexOf(p[0]) * 588 + JUNG.indexOf(p[1]) * 28); if (!o[k]) o[k] = G.add; }
    return Object.keys(o).map((k) => [k, o[k]]);
  }
  const best = (raw, w) => forms(w).map((T) => fit(raw, T)).sort((a, b) => a.c + (a.st < G.st ? 3 : 0) - b.c - (b.st < G.st ? 3 : 0))[0];
  const G = { c: 5, st: .72, run: 17, lo: .55, hi: 1.75, add: .22, far: .6, bend: 4.6 };

  function judge(w, strokes, data, dbg) {
    if (!ROW) { ROW = {}; data.forEach((t) => t[5].forEach((x) => { if (x[2]) ROW[x[0]] = x[2]; })); ROW.x = [[[20, 20], [80, 80]], [[80, 20], [20, 80]]]; /* 그냥 엑스표 */ }
    let raw = (strokes || []).filter((s) => s && s.length); if (!raw.length) return { ok: false, why: 'few' };
    let b = box(raw), D = max(b[2], b[3]); /* 스친 점은 빼고 봄 */ raw = raw.filter((s) => { const q = box([s]); return max(q[2], q[3]) > D * .05; }); if (!raw.length || D < 60) return { ok: false, why: 'few' };
    const p = parts(w), m = best(raw, w), no = (why, x) => ({ ok: false, why, m, x });
    if (m.r > G.hi) return no('more'); if (m.r < G.lo || m.st < G.st - (p ? .14 : 0)) return no('part'); if (m.run > G.run) return no('more'); if (m.c > G.c || m.bend > G.bend + (p ? 3 : 0)) return no('shape');
    let o = null; for (const [r, add] of rivals(w, data)) { const q = best(raw, r), c = q.c + add; if (!o || c < o.g) { o = q; o.w = r; o.g = c; } if (!dbg && c < m.c) break; }
    if (o && o.g < m.c) return no('other', o);
    return { ok: true, m, x: o };
  }
  const API = { judge, G }; if (typeof window !== 'undefined') window.HLWrite = API; if (typeof module !== 'undefined') module.exports = API;
})();
