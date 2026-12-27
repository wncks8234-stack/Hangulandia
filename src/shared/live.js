/* 맵 배경 위에서 따로 움직이는 그림 (2026-12-27). 배경은 가만히 있고, 떼어 낸 그림만 움직인다. 그림을 휘게 하는 방식은 쓰지 않음(사장님: "화면 휘는 식으로는 절대 안 돼").
   HLLive.add(장면 상자, 's-b2'). 자리는 배경 그림(2:3)을 100으로 본 값.
   f 불꽃 [가운데 x, 바닥 y, 폭] · 여덟 장이 한 장씩 바뀜   s 연기 [x, 바닥 y, 크기, 오르는 높이]   c 구름 [그림, 왼쪽 x, 위 y, 폭, 가로지르는 초]
   그림 만들기: art/live/cut.py */
(() => {
  'use strict';
  const D = document, W = window;
  const T = {
    's-b2': { f: [[14.9, 69.5, 13.2], [34.6, 54.1, 7.6], [82.4, 56.4, 7.2]], s: [[15, 61, 9, 26], [34.8, 49.5, 5.4, 19], [82.6, 52, 5.2, 18]], c: [[1, 3, 12.5, 38, 230], [2, 72, 20, 28, 290], [3, 19, 28, 20, 360]] }
  };
  const CSS = `.lv{position:absolute;left:50%;bottom:0;transform:translateX(-50%);overflow:hidden;pointer-events:none}
.lv *{position:absolute;display:block}.lv .f{transform:translate(-50%,-97%);aspect-ratio:2/3;overflow:hidden}.lv .f img{left:0;top:0;height:100%;width:800%;max-width:none;animation:lvF .88s steps(8) infinite}
.lv .s{width:0;height:0}.lv .s img{left:0;top:0;width:var(--z);margin:calc(var(--z)*-.5) 0 0 calc(var(--z)*-.5);opacity:0;animation:lvS var(--d) linear infinite}
.lv .c{animation:lvC var(--d) linear infinite}
@keyframes lvF{to{transform:translateX(-100%)}}
@keyframes lvS{0%{opacity:0;transform:translate(0,0) scale(.3)}14%{opacity:.62}55%{opacity:.42;transform:translate(calc(var(--h)*.1),calc(var(--h)*-.56)) scale(.78) rotate(var(--lvr))}100%{opacity:0;transform:translate(calc(var(--h)*.34),calc(var(--h)*-1)) scale(1.25) rotate(calc(var(--lvr)*2))}}
@keyframes lvC{from{transform:translateX(calc(var(--w)*-.45))}to{transform:translateX(calc(var(--w)*1.05))}}
@media (prefers-reduced-motion:reduce){.lv .s{display:none}.lv .f img,.lv .c{animation-play-state:paused}}`;
  const all = [];
  const fit = (b) => { const p = b.parentNode, w = p.clientWidth, h = p.clientHeight; if (!w) return; const W2 = Math.max(w, h * 2 / 3); b.style.width = W2 + 'px'; b.style.height = W2 * 1.5 + 'px'; b.style.setProperty('--w', W2 + 'px'); b.style.setProperty('--u', W2 / 100 + 'px'); };
  function add(box, k) {
    const R = T[k]; if (!R || box.querySelector('.lv')) return;
    if (!D.getElementById('lv-css')) { const s = D.createElement('style'); s.id = 'lv-css'; s.textContent = CSS; D.head.appendChild(s); }
    const b = D.createElement('div'); b.className = 'lv'; b.setAttribute('aria-hidden', 'true');
    b.innerHTML = (R.c || []).map((c) => `<img class="c" src="media/lv-${k}-c${c[0]}.webp" alt="" style="left:0;top:${c[2]}%;width:${c[3]}%;--d:${c[4]}s;animation-delay:${(-(c[1] / 100 + .45) / 1.5 * c[4]).toFixed(1)}s">`).join('')
      + (R.s || []).map((s, i) => `<div class="s" style="left:${s[0]}%;top:${s[1]}%;--z:calc(var(--u)*${s[2]});--h:calc(var(--u)*${s[3]})">${[0, 1, 2, 3, 4].map((n) => `<img src="media/lv-puff-${1 + (n + i) % 4}.webp" alt="" style="--d:6.5s;--lvr:${(n % 2 ? -1 : 1) * (8 + n * 3)}deg;animation-delay:${(-n * 1.3 - i * .7).toFixed(1)}s">`).join('')}</div>`).join('')
      + (R.f || []).map((f, i) => `<div class="f" style="left:${f[0]}%;top:${f[1]}%;width:${f[2]}%"><img src="media/lv-fire.webp" alt="" style="animation-delay:${(-i * .33).toFixed(2)}s;animation-duration:${(.88 + i * .07).toFixed(2)}s"></div>`).join('');
    const im = box.querySelector('img'); if (im) im.after(b); else box.appendChild(b); fit(b); all.push(b);
    if (W.ResizeObserver) new ResizeObserver(() => fit(b)).observe(box);
  }
  W.HLLive = { add: add };
})();
