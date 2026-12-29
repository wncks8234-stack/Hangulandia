/* 맵: 길 위에 선 에피소드 친구들 (2026-12-29 16:20 사장님, 시안 1 '길 위의 친구들'. 16:34 "챕터 표시는 지금처럼, 맵 화면이 1번" → 가운데 챕터 카드는 그대로)
   친구 = 그 챕터의 에피소드. 씨앗은 셋(마치면 고쳐진 모습), 새싹 · 꽃잎은 그 챕터에서 만나는 친구 하나. 나무 팻말 · 돌탑 · 석등에 챕터를 쓰는 판은 바로 앞 커밋에 있음
   HLSign.build(버튼, q, { html 챕터 카드, done: [에피소드 1~3 마쳤는지], sm: 짧은 화면 })
   HLSign.at(q, d, 높이) → { x, y, k 크기, o 진하기, f 친구 진하기 } 발밑 기준 화면 자리. d = 몇 챕터 앞인지(음수 = 지나온 챕터) */
(() => {
  'use strict';
  const D = document, W = window;
  const FR = { SS: ['deer', 'sq', 'owl', 'blue', 'bear', 'neo', 'goat', 'deer'], GE: ['flo', 'maru', 'ferry', 'ferry', 'kid', 'gate', 'maru', 'lamp'] };
  /* 친구 자리 [가운데에서 옆으로, 발밑에서 위로, 폭]. 씨앗은 지금 할 에피소드가 맨 앞(오른쪽). 왼쪽 지도 · 오른쪽 수첩과 겹치지 않는 자리 */
  const P3 = [[84, 0, 100], [-92, 66, 72], [4, 66, 46]], P1 = { SS: [106, 0, 82], GE: [118, 40, 64] };
  const NEAR = 856, FARK = .465; /* 배경 그림(1170) 기준 가까운 땅 높이, 멀리 있는 카드 크기 */
  const CSS = `.jrf{position:absolute;left:50%;bottom:0;opacity:var(--fo,1)}.jrf .fg{position:relative;display:block;width:100%}.jrf .fg>img{display:block;width:100%;height:auto}.jrf .tt{position:absolute;transform:translate(-50%,-50%);font-weight:700;line-height:1.05;white-space:nowrap;color:#3F3129;font-family:'Yoolmi Hand','Noto Sans KR',sans-serif}
.jrf u{position:absolute;left:8%;right:8%;bottom:-4%;height:13%;min-height:7px;border-radius:50%;background:rgba(96,52,28,.3)}.jrs .jrc.jrc-tx{bottom:136px}`;
  function build(e, q, o) {
    if (!D.getElementById('jrp-css')) { const s = D.createElement('style'); s.id = 'jrp-css'; s.textContent = CSS; D.head.appendChild(s); }
    e.innerHTML = o.html; if (q.lock) return;
    const all = o.done.every(Boolean);
    const put = (p, w) => { const f = D.createElement('span'); f.className = 'jrf'; f.style.cssText = `width:${w}px;margin-left:${p[0] - w / 2}px;bottom:${p[1]}px`; f.innerHTML = '<u></u><span class="fg"></span>'; e.appendChild(f); return f; };
    if (q.c === 'LH' && W.HLHero && W.HLHero.has(q.n + '-1')) { const i0 = Math.max(0, o.done.indexOf(false)); [2, 1, 0].forEach((k) => { const i = (i0 + k) % 3, id = q.n + '-' + (i + 1), v = o.done[i] ? 2 : 1, p = P3[k], w = Math.min(p[2] * 1.25, p[2] * Math.sqrt(W.HLHero.ar(id, v))); W.HLHero.mini(put(k === 1 && o.sm ? [-52, 72] : p, w), id, v, w); }); }
    else if (FR[q.c] && W.HLAct) { const p = P1[q.c], a = W.HLAct.make(put(p, p[2]).lastChild, FR[q.c][q.n - 1]); if (a) a.play(q.done || all ? 'joy' : 'stand'); }
  }
  function at(q, d, H) {
    const s = Math.max(.5, H / 1170), k = Math.min(1.08, Math.max(.7, H / 772)), ny = H - (1170 - NEAR) * s;
    if (d < 0) return { x: 195, y: ny - d * H * .5, k: k * (1 - d * .9), o: Math.max(0, 1 + d * 1.8), f: 1 };
    const z = 1 / (1 + (1 / FARK - 1) * d), u = (z - FARK) / (1 - FARK), fy = H * .4; /* 멀리: 카드만 하늘 쪽에 옅게 */
    return { x: 195, y: fy + (ny - fy) * u, k: k * z, o: d <= 1 ? 1 - .55 * d : Math.max(0, .45 - (d - 1) * 1.1), f: Math.max(0, 1 - d * 1.8) };
  }
  W.HLSign = { build, at };
})();
