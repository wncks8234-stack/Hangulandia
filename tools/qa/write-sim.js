// 손가락 글씨 흉내 (write.js가 씀): 같은 씨앗이면 늘 같은 글씨
module.exports = (seed) => {
  let s = seed >>> 0 || 1; const R = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const U = (a, b) => a + (b - a) * R(), N = (d) => { let n = 0; for (let i = 0; i < 6; i++) n += R(); return (n - 3) * 1.41 * d; }, len = (p) => p.reduce((n, q, i) => n + (i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);
  const poly = (st) => (st.c ? (() => { const a0 = U(-.5, .5), over = U(-.25, .3), sq = U(.85, 1.15); return Array.from({ length: 33 }, (x, i) => { const a = a0 + i / 32 * (6.283 + over); return [st.c[0] - st.c[2] * sq * Math.sin(a), st.c[1] - st.c[2] / sq * Math.cos(a)]; }); })() : st.map((p) => p.slice()));
  // 모서리 둥글게
  const round = (p, r) => { if (p.length < 3 || p.length > 12) return p; const o = [p[0]]; for (let i = 1; i < p.length - 1; i++) { const a = p[i - 1], b = p[i], c = p[i + 1], f = (q) => { const L = Math.hypot(q[0] - b[0], q[1] - b[1]) || 1, k = Math.min(.45, r / L); return [b[0] + (q[0] - b[0]) * k, b[1] + (q[1] - b[1]) * k]; }, u = f(a), v = f(c); for (let t = 0; t <= 1; t += .25) o.push([(1 - t) ** 2 * u[0] + 2 * t * (1 - t) * b[0] + t * t * v[0], (1 - t) ** 2 * u[1] + 2 * t * (1 - t) * b[1] + t * t * v[1]]); } o.push(p[p.length - 1]); return o; };
  const dense = (p, d) => { const o = [p[0]]; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / d)); for (let k = 1; k <= n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return o; };
  // 획들(100칸 글자) → 화면 점(600 x 480). k = 서투름 (1 보통)
  function hand(strokes, k = 1, opt = {}) {
    let S = strokes.map((st) => { let p = poly(st); const c = p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]), an = N(.05 * k), sc = 1 + N(.07 * k), dx = N(2 * k), dy = N(2 * k); if (!st.c) p = p.map((q) => [q[0] + N(1.4 * k), q[1] + N(1.4 * k)]); p = round(p, U(0, 14)); return p.map((q) => { const x = (q[0] - c[0]) * sc, y = (q[1] - c[1]) * sc; return [c[0] + x * Math.cos(an) - y * Math.sin(an) + dx, c[1] + x * Math.sin(an) + y * Math.cos(an) + dy]; }); });
    S = S.map((p) => { p = dense(p, 2.5); const L = len(p) || 1, a = N(1.1 * k), b = N(.8 * k), f = U(0, 6), g = U(0, 6); let d = 0; return p.map((q, i) => { if (i) d += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]); return [q[0] + a * Math.sin(f + d / L * 5) + N(.35), q[1] + b * Math.sin(g + d / L * 5) + N(.35)]; }); });
    if (R() < .25) { const p = S[Math.floor(R() * S.length)], e = p[p.length - 1]; p.push([e[0] + U(-5, 5), e[1] + U(-6, 2)]); } // 끝 삐침
    if (R() < .3) S = S.map((p) => (R() < .4 ? p.slice().reverse() : p)); if (R() < .4) S.sort(() => R() - .5); // 순서 · 방향
    if (R() < .2 && S.length > 1) { let bi = -1, bd = 26; for (let i = 0; i + 1 < S.length; i++) { const a = S[i][S[i].length - 1], b = S[i + 1][0], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d < bd) { bd = d; bi = i; } } if (bi >= 0) { S[bi] = dense(S[bi].concat(S[bi + 1]), 2.5); S.splice(bi + 1, 1); } } // 이어 쓰기
    if (R() < .2) { const i = Math.floor(R() * S.length), p = S[i]; if (p.length > 10) { const m = Math.floor(p.length * U(.35, .65)); S.splice(i, 1, p.slice(0, m + 1), p.slice(m)); } } // 끊어 쓰기
    if (R() < .12) { const p = S[Math.floor(R() * S.length)], m = Math.floor(p.length * U(.2, .5)); S.push(p.slice(0, m + 3).map((q) => [q[0] + N(1), q[1] + N(1)])); } // 덧그리기
    if (R() < .1) S.push([[U(0, 100), U(0, 100)]]); // 스친 점
    const sl = opt.slant == null ? U(-12, 12) : opt.slant, sh = Math.tan(sl * Math.PI / 180), ro = N(.03 * k), z = opt.scale || U(.6, 1.2), ax = U(.88, 1.13), K = 4.4 * z; let P = S.map((p) => p.map((q) => { const x = (q[0] - 50) * ax - (q[1] - 50) * sh, y = (q[1] - 50) / ax; return [K * (x * Math.cos(ro) - y * Math.sin(ro)), K * (x * Math.sin(ro) + y * Math.cos(ro))]; }));
    const X = P.flat().map((q) => q[0]), Y = P.flat().map((q) => q[1]), rx = [18 - Math.min(...X), 582 - Math.max(...X)], ry = [18 - Math.min(...Y), 462 - Math.max(...Y)], ox = opt.at ? opt.at[0] : rx[0] < rx[1] ? U(rx[0], rx[1]) : 300, oy = opt.at ? opt.at[1] : ry[0] < ry[1] ? U(ry[0], ry[1]) : 240;
    return P.map((p) => p.map((q) => [Math.round(q[0] + ox), Math.round(q[1] + oy)]));
  }
  // 음절: 낱자 획을 사람마다 다른 자리 · 크기로 놓음
  const JA = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', MO = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', BA = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  const into = (S, x0, y0, x1, y1) => { S = S.map(poly); const X = S.flat().map((q) => q[0]), Y = S.flat().map((q) => q[1]), a = Math.min(...X), b = Math.min(...Y), w = Math.max(...X) - a, h = Math.max(...Y) - b; return S.map((p) => p.map((q) => [w < 1 ? (x0 + x1) / 2 : x0 + (q[0] - a) / w * (x1 - x0), h < 1 ? (y0 + y1) / 2 : y0 + (q[1] - b) / h * (y1 - y0)])); };
  const syl = (w, J) => { const c = w.charCodeAt(0) - 0xAC00, a = JA[Math.floor(c / 588)], v = MO[Math.floor(c % 588 / 28)], z = BA[c % 28], o = [], up = 'ㅗㅛㅜㅠㅡ'.includes(v), m = U(55, 64), dbl = 'ㄲㄸㅃㅆㅉ'.includes(a);
    if (up) { const s = U(26, 32), g = U(3, 6), x = dbl ? U(12, 20) : U(20, 30); o.push(...into(J[a], x, U(2, 6), 100 - x, s), ...into(J[v], U(2, 12), s + g, U(88, 98), m)); } else { const n = U(48, 56); o.push(...into(J[a], U(4, 12), U(5, 12), n, m - U(6, 14)), ...into(J[v], n + U(4, 14), U(1, 6), v === 'ㅐ' ? U(88, 98) : U(82, 94), m - U(0, 5))); }
    const f = U(4, 8), x = U(16, 28); if (z === 'ㄺ') o.push(...into(J['ㄹ'], 14, m + f, 48, U(92, 98)), ...into(J['ㄱ'], 56, m + f, 86, U(92, 98))); else if (z) o.push(...into(J[z], x, m + f, U(76, 88), U(92, 99))); return o; };
  const pt = () => [U(60, 540), U(50, 430)];
  const mess = { // 낙서
    zig: () => [dense(Array.from({ length: Math.floor(U(6, 14)) }, pt), 8)], blob: () => { const c = pt(); let a = 0, r = U(40, 90); return [Array.from({ length: 160 }, () => { a += .35; r += N(4); return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; })]; },
    lines: () => Array.from({ length: Math.floor(U(3, 7)) }, () => dense([pt(), pt()], 8)), wave: () => { const y = U(120, 360), h = U(30, 90), n = U(3, 6); return [Array.from({ length: 90 }, (x, i) => [70 + i * 5, y + h * Math.sin(i / 90 * 6.28 * n)])]; }, x: () => [dense([[150 + N(20), 100 + N(20)], [450 + N(20), 390 + N(20)]], 8), dense([[450 + N(20), 100 + N(20)], [150 + N(20), 390 + N(20)]], 8)], fill: () => [dense(Array.from({ length: 24 }, (x, i) => [i % 2 ? 480 : 120, 80 + i * 14]), 8)]
  };
  return { hand, syl, mess, U, R };
};
