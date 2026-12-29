/* 맵: 길 위에 선 표지판과 에피소드 친구들 (2026-12-29 16:20 사장님, 시안 1 '길 위의 친구들')
   반투명 카드 · 번지는 빛 · 화살표 대신, 그 레벨의 표지판이 땅에 서 있음. 씨앗 = 나무 팻말, 새싹 = 돌탑, 꽃잎 = 석등(다 하면 꽃 · 깃발 · 불빛).
   옆에 선 친구 = 그 챕터의 에피소드. 씨앗은 셋(마치면 고쳐진 모습), 새싹 · 꽃잎은 그 챕터에서 만나는 친구 하나.
   HLSign.build(버튼, q, { ko, title, done: [에피소드 1~3 마쳤는지], sm: 짧은 화면 })   HLSign.at(q, d, 높이) → { x, y, k, o } 화면 자리(발밑 기준) · 크기 · 진하기. d = 몇 챕터 앞인지 */
(() => {
  'use strict';
  const D = document, W = window;
  /* w 폭, h 높이, b 글 쓰는 판 [위, 아래](그림 높이에 대한 비율). 자리는 배경 그림(780 × 1170) 기준: 가까이 n, 멀리 f = [가운데에서 옆으로, 위에서, 크기] */
  const L = {
    LH: { im: 'seed', w: 236, h: 293, b: [.1, .445], n: [-24, 852], f: [206, 632, .32] },
    SS: { im: 'sprout', w: 232, h: 327, b: [.34, .64], n: [0, 862], f: [0, 396, .27] },
    GE: { im: 'petal', w: 206, h: 363, b: [.398, .645], n: [0, 868], f: [0, 760, .5], solo: 1 /* 떠 있는 섬이라 다음 표지판이 설 땅이 없음: 가까이 올 때만 보임 */ }
  };
  /* 새싹 · 꽃잎: 챕터마다 만나는 친구 */
  const FR = { SS: ['deer', 'sq', 'owl', 'blue', 'bear', 'neo', 'goat', 'deer'], GE: ['flo', 'maru', 'ferry', 'ferry', 'kid', 'gate', 'maru', 'lamp'] };
  /* 친구 자리 [표지판에서 옆으로, 발밑에서 위로, 폭]. 씨앗은 지금 할 에피소드가 맨 앞(오른쪽), 왼쪽 지도와 겹치지 않게 나머지는 뒤에 */
  const P3 = [[98, 0, 86], [-90, 74, 66], [46, 84, 42]], P1 = { SS: [146, 4, 66], GE: [146, 70, 58] };
  const CSS = `.jrp{position:absolute;left:50%;bottom:0;transform:translateX(-50%);pointer-events:none}.jrp img{display:block;width:100%;height:auto}
.jrp .bx{position:absolute;left:7%;right:7%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-family:'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;color:#4A2E1C;word-break:keep-all}
.jrp small{font-size:15px;font-weight:700;line-height:1.15;white-space:nowrap}.jrp b{font-size:26px;font-weight:700;line-height:1.08;white-space:pre-line}
.jrp em{position:absolute;inset:0;display:none;align-items:center;justify-content:center;font:700 74px/1 'Yoolmi Hand','Fredoka',sans-serif;color:#4A2E1C}
.jrs.fa .jrp small,.jrs.fa .jrp b,.jrs.fa .jrf{visibility:hidden}.jrs.fa .jrp em{display:flex}.jrs.lk .jrp{filter:saturate(.45) brightness(1.04)}
.jrf{position:absolute;left:50%;bottom:0;pointer-events:none}.jrf .fg{position:relative;display:block;width:100%}.jrf .fg>img{display:block;width:100%;height:auto}.jrf .tt{position:absolute;transform:translate(-50%,-50%);font-weight:700;line-height:1.05;white-space:nowrap;color:#3F3129;font-family:'Yoolmi Hand','Noto Sans KR',sans-serif}
.jrf u{position:absolute;left:8%;right:8%;bottom:-4%;height:13%;min-height:7px;border-radius:50%;background:rgba(96,52,28,.3)}`;
  function build(e, q, o) {
    if (!D.getElementById('jrp-css')) { const s = D.createElement('style'); s.id = 'jrp-css'; s.textContent = CSS; D.head.appendChild(s); }
    const S = L[q.c], bh = S.h * (S.b[1] - S.b[0]), n = o.done.filter(Boolean).length;
    e.classList.toggle('lk', !!q.lock); e.innerHTML = ''; e.style.height = S.h + 'px';
    const el = (t, c, p) => { const x = D.createElement(t); if (c) x.className = c; p.appendChild(x); return x; };
    if (!q.lock) {
      const put = (p, w) => { const f = el('span', 'jrf', e); f.style.cssText = `width:${w}px;margin-left:${p[0] - w / 2}px;bottom:${p[1]}px`; el('u', '', f); return el('span', 'fg', f); };
      if (q.c === 'LH' && W.HLHero && W.HLHero.has(q.n + '-1')) { const i0 = Math.max(0, o.done.indexOf(false)); [2, 1, 0].forEach((k) => { const i = (i0 + k) % 3, id = q.n + '-' + (i + 1), v = o.done[i] ? 2 : 1, w = Math.min(P3[k][2] * 1.25, P3[k][2] * Math.sqrt(W.HLHero.ar(id, v))); W.HLHero.mini(put(k === 1 && o.sm ? [-58, 78] : P3[k], w).parentNode, id, v, w); }); }
      else if (FR[q.c] && W.HLAct) { const p = P1[q.c], a = W.HLAct.make(put(p, p[2]), FR[q.c][q.n - 1]); if (a) a.play(q.done || n === 3 ? 'joy' : 'stand'); }
    }
    const s = el('span', 'jrp', e); s.style.width = S.w + 'px'; const im = el('img', '', s); im.alt = ''; im.src = `media/jr-m-${S.im}-${q.done ? 'b' : 'a'}.webp`;
    const b = el('span', 'bx', s); b.style.cssText = `bottom:${S.h * (1 - S.b[1])}px;height:${bh}px`;
    const t = el('small', '', b), h = el('b', '', b); t.textContent = (o.ko ? '챕터 ' : 'Capítulo ') + q.n + (q.done ? '' : ` · ${n}/3`); h.textContent = o.title; el('em', '', b).textContent = q.n;
    /* 긴 제목은 판 안에 들어올 때까지 작게 */
    const mw = S.w * .86; let fs = 26; while (fs > 15 && (h.scrollWidth > mw + 1 || h.offsetWidth > mw + 1 || t.offsetHeight + h.offsetHeight > bh - 4)) h.style.fontSize = --fs + 'px';
  }
  function at(q, d, H) {
    const S = L[q.c], s = Math.max(.5, H / 1170), k = Math.min(1.08, Math.max(.7, H / 772)), X = (v) => 195 + v * s, Y = (v) => H - (1170 - v) * s, nx = X(S.n[0]), ny = Y(S.n[1]);
    if (d < 0) return { x: nx, y: ny - d * H * .5, k: k * (1 - d * .9), o: Math.max(0, 1 + d * 1.8) };
    const F = S.f, z = 1 / (1 + (1 / F[2] - 1) * d), u = Math.max(-.2, (z - F[2]) / (1 - F[2]));
    return { x: X(F[0]) + (nx - X(F[0])) * u, y: Y(F[1]) + (ny - Y(F[1])) * u, k: k * z, o: S.solo ? Math.max(0, 1 - d * 1.5) : d <= 1 ? 1 : Math.max(0, 1 - (d - 1) * 2.5) };
  }
  W.HLSign = { build, at, h: (c) => L[c].h };
})();
