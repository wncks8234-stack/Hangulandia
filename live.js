/* 맵 배경 위에서 따로 움직이는 그림 (2026-12-27). 배경은 가만히 있고, 떼어 낸 그림만 움직인다. 그림을 휘게 하는 방식은 쓰지 않음(사장님: "화면 휘는 식으로는 절대 안 돼").
   불탄 맵은 구름 한 점 없이 불꽃과 연기만, 되살아나면 구름이 나타남(사장님 12/27 10:28).
   HLLive.add(장면 상자, 's-b2') · HLLive.enter(#jr-stg) 되살아나는 순간 구름이 흘러 들어옴. 자리는 배경 그림(2:3)을 100으로 본 값.
   f 불꽃 [가운데 x, 바닥 y, 폭] 여덟 장이 한 장씩 바뀜 · s 연기 [x, 바닥 y, 크기, 오르는 높이] · c 구름 [그림, 처음 x, 위 y, 폭, 가로지르는 초]
   l 떨어지는 것 leaf | petal | seed · w 물결 [물 모양 그림, fall | river] · m 안개 [위 y, 크기, 초]
   그림 만들기: art/live/cut.py */
(() => {
  'use strict';
  const D = document, W = window, T = {};
  const S3 = (k) => [[k + '1', 3, 12.4, 38, 230], [k + '2', 72, 19.8, 28, 290], [k + '3', 19, 28, 20, 360]];
  const SKY = (k) => [[k + '1', 66, 2.5, 26, 260], [k + '2', 4, 5.5, 19, 340], [k + '3', 38, 11.5, 13, 420]];
  const SKYL = (k) => [[k + '1', 70, 1.2, 20, 300], [k + '2', 6, 2.4, 15, 380]];
  for (let i = 1; i <= 4; i++) {
    T['s-b' + i] = { f: [[14.9, 69.5, 13.2], [34.6, 54.1, 7.6], [82.4, 56.4, 7.2]], s: [[15, 61, 9, 26], [34.8, 49.5, 5.4, 19], [82.6, 52, 5.2, 18]] };
    T['s-r' + i] = { c: S3('s' + i + '-c'), l: 'seed' }; T['s-w' + i] = { c: S3('s' + i + '-c'), l: 'seed', w: ['s', 'river'] };
    T['g-b' + i] = { m: [[70, 70, 46], [80, 90, 60], [88, 80, 52]] };
    T['g-r' + i] = { c: i === 4 ? SKYL('cp-') : SKY('cp-'), l: 'petal', w: ['g' + i, 'fall'] };
  }
  T['p-b1'] = { f: [[27.5, 33, 7], [77.7, 45.7, 8.6], [9, 75.7, 7.8]], s: [[27.7, 28.5, 5, 21], [78, 40, 6, 21], [9.2, 70.4, 6, 17]] };
  T['p-b2'] = { f: [[28, 29.4, 6.6], [18, 44.7, 8.4], [81.5, 24.2, 6.4]], s: [[28.2, 25, 5, 18], [18.2, 39, 6, 20], [81.8, 20, 5, 17]] };
  T['p-b3'] = { s: [[14, 41, 6, 20], [87, 47, 7, 23], [80, 33, 4, 13]] };
  for (let i = 1; i <= 3; i++) { T['p-r' + i] = { c: SKY('cw-'), l: 'leaf' }; T['p-w' + i] = { c: SKY('cw-'), l: 'leaf', w: ['p' + i, 'fall'] }; T['p-d' + i] = { c: SKYL('cw-'), l: 'leaf' }; }
  T['p-top'] = { c: SKY('cp-'), l: 'petal' };
  const svg = (w, h, b) => "url(\"data:image/svg+xml," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${b}</svg>`).replace(/'/g, '%27') + "\")";
  const ln = (x, y, l, o, k) => `<path d='M${x} ${y}v${l}' stroke='#fff' stroke-opacity='${o}' stroke-width='${k}' stroke-linecap='round'/>`;
  const wv = (x, y, w, o, k) => `<path d='M${x} ${y}q${w / 4} ${-w / 9} ${w / 2} 0t${w / 2} 0' fill='none' stroke='#fff' stroke-opacity='${o}' stroke-width='${k}' stroke-linecap='round'/>`;
  const FALL = svg(48, 120, ln(6, 10, 26, .75, 2.4) + ln(15, 58, 34, .6, 2) + ln(24, 22, 18, .8, 2.6) + ln(33, 78, 28, .65, 2.2) + ln(42, 40, 24, .7, 2) + ln(10, 92, 14, .5, 1.8) + ln(38, 6, 14, .5, 1.8));
  const RIV = svg(260, 240, wv(14, 30, 54, .75, 3) + wv(120, 62, 72, .7, 3.2) + wv(200, 22, 40, .55, 2.6) + wv(36, 112, 80, .7, 3.4) + wv(168, 138, 62, .7, 3) + wv(84, 176, 46, .5, 2.6) + wv(8, 214, 58, .65, 3) + wv(176, 218, 66, .7, 3.2));
  const DROP = {
    leaf: ['#8CC152', '#C9DB5E', "M2 12C4 3 15 1 22 4 20 13 11 18 4 14Z"], seed: ['#F4D27A', '#FFF3CF', "M2 11C6 4 14 3 21 6 17 13 9 15 3 13Z"], petal: ['#F9B9CC', '#FFD9E3', "M3 11C3 3 12 1 21 5 22 13 12 18 6 15Z"]
  };
  /* 구름 · 잎은 infinite 대신 9999: 앱(head.html)이 화면 밖의 끝없는 움직임을 쉬게 해서, 한 번 나간 구름과 잎이 돌아오지 못함 */
  const CSS = `.lv{position:absolute;left:50%;bottom:0;transform:translateX(-50%);overflow:hidden;pointer-events:none}
.lv *{position:absolute;display:block}.lv .f{transform:translate(-50%,-97%);aspect-ratio:2/3;overflow:hidden}.lv .f img{left:0;top:0;height:100%;width:800%;max-width:none;animation:lvF .88s steps(8) infinite}
.lv .s{width:0;height:0}.lv .s img{left:0;top:0;width:var(--lvz);margin:calc(var(--lvz)*-.5) 0 0 calc(var(--lvz)*-.5);opacity:0;animation:lvS var(--lvd) linear infinite}
.lv .cs{inset:0}.lv .c{left:0;animation:lvC var(--lvd) linear 9999}.lv.in .cs{animation:lvIn 4.5s cubic-bezier(.2,.7,.25,1) both}
.lv .m{left:-60%;width:220%;opacity:.26;filter:blur(6px);animation:lvM var(--lvd) ease-in-out infinite alternate}
.lv .w{inset:0;-webkit-mask-size:100% 100%;mask-size:100% 100%}.lv .w i{left:0;right:0;top:calc(var(--lvh)*-1);bottom:0;background-size:var(--lvw2) var(--lvh);animation:lvW var(--lvd) linear infinite}
.lv .l{top:0;height:100%;width:0;animation:lvL var(--lvd) linear 9999}.lv .l i{animation:lvX var(--lve) ease-in-out infinite alternate}.lv .l svg{width:calc(var(--lvu)*var(--lvk));height:auto;animation:lvR var(--lvg) ease-in-out infinite alternate}
@keyframes lvF{to{transform:translateX(-100%)}}
@keyframes lvS{0%{opacity:0;transform:translate(0,0) scale(.3) rotate(0deg)}14%{opacity:.62}55%{opacity:.42;transform:translate(calc(var(--lvh)*.1),calc(var(--lvh)*-.56)) scale(.78) rotate(var(--lvr))}100%{opacity:0;transform:translate(calc(var(--lvh)*.34),calc(var(--lvh)*-1)) scale(1.25) rotate(var(--lvq))}}
@keyframes lvC{from{transform:translateX(calc(var(--lvw)*-.45))}to{transform:translateX(calc(var(--lvw)*1.05))}}
@keyframes lvIn{from{transform:translateX(-46%);opacity:0}45%{opacity:1}to{transform:none;opacity:1}}
@keyframes lvM{from{transform:translateX(-9%)}to{transform:translateX(9%)}}
@keyframes lvW{to{transform:translateY(var(--lvh))}}
@keyframes lvL{from{transform:translateY(-8%)}to{transform:translateY(106%)}}
@keyframes lvX{from{transform:translateX(calc(var(--lvu)*-5))}to{transform:translateX(calc(var(--lvu)*6))}}
@keyframes lvR{from{transform:rotate(-35deg)}to{transform:rotate(70deg)}}
@media (prefers-reduced-motion:reduce){.lv .s,.lv .l,.lv .w{display:none}.lv .f img,.lv .c,.lv .m{animation-play-state:paused}}`;
  const fit = (b) => { const p = b.parentNode, w = p && p.clientWidth, h = p && p.clientHeight; if (!w) return; const X = Math.max(w, h * 2 / 3); b.style.width = X + 'px'; b.style.height = X * 1.5 + 'px'; b.style.setProperty('--lvw', X + 'px'); b.style.setProperty('--lvu', X / 100 + 'px'); };
  function add(box, k) {
    const R = T[k]; if (!R || box.querySelector('.lv')) return;
    { const r = box.getRootNode(), g = r.host ? r : D; if (!g.getElementById('lv-css')) { const s = D.createElement('style'); s.id = 'lv-css'; s.textContent = CSS; (g.head || g).appendChild(s); } }
    const b = D.createElement('div'); b.className = 'lv'; b.setAttribute('aria-hidden', 'true'); let h = '';
    if (R.w) { const r = R.w[1] === 'river', u = `url(media/lv-w-${R.w[0]}.webp)`; h += `<div class="w" style="-webkit-mask-image:${u};mask-image:${u};--lvw2:calc(var(--lvu)*${r ? 58 : 9});--lvh:calc(var(--lvu)*${r ? 53.5 : 22.5});--lvd:${r ? 11 : 1.9}s;opacity:${r ? .7 : .9}"><i style='background-image:${r ? RIV : FALL}'></i></div>`; }
    if (R.c) h += '<div class="cs">' + R.c.map((c) => `<img class="c" src="media/lv-${c[0]}.webp" alt="" style="top:${c[2]}%;width:${c[3]}%;--lvd:${c[4]}s;animation-delay:${(-(c[1] / 100 + .45) / 1.5 * c[4]).toFixed(1)}s">`).join('') + '</div>';
    (R.m || []).forEach((m, i) => { h += `<img class="m" src="media/lv-puff-${2 + i % 3}.webp" alt="" style="top:${m[0]}%;height:${m[1] / 4}%;--lvd:${m[2]}s;animation-delay:${-i * 17}s">`; });
    (R.s || []).forEach((s, i) => { h += `<div class="s" style="left:${s[0]}%;top:${s[1]}%;--lvz:calc(var(--lvu)*${s[2]});--lvh:calc(var(--lvu)*${s[3]})">` + [0, 1, 2, 3, 4].map((n) => { const r = (n % 2 ? -1 : 1) * (8 + n * 3); return `<img src="media/lv-puff-${1 + (n + i) % 4}.webp" alt="" style="--lvd:6.5s;--lvr:${r}deg;--lvq:${r * 2}deg;animation-delay:${(-n * 1.3 - i * .7).toFixed(1)}s">`; }).join('') + '</div>'; });
    (R.f || []).forEach((f, i) => { h += `<div class="f" style="left:${f[0]}%;top:${f[1]}%;width:${f[2]}%"><img src="media/lv-fire.webp" alt="" style="animation-delay:${(-i * .33).toFixed(2)}s;animation-duration:${(.88 + i * .07).toFixed(2)}s"></div>`; });
    if (R.l) { const d = DROP[R.l]; [12, 31, 47, 66, 84, 94].forEach((x, i) => { const t = 15 + (i * 5) % 9; h += `<div class="l" style="left:${x}%;--lvd:${t}s;--lve:${(2.6 + i * .37).toFixed(2)}s;--lvg:${(2.1 + i * .29).toFixed(2)}s;--lvk:${(3 + (i * 7 % 5) * .38).toFixed(2)};animation-delay:${(-t * (i * .37 % 1)).toFixed(1)}s"><i><svg viewBox="0 0 24 20"><path d="${d[2]}" fill="${i % 2 ? d[1] : d[0]}" stroke="#A87B58" stroke-opacity=".55" stroke-width="1.1"/></svg></i></div>`; }); }
    b.innerHTML = h; const im = box.querySelector('img'); if (im) im.after(b); else box.appendChild(b); fit(b);
    if (W.ResizeObserver) new ResizeObserver(() => fit(b)).observe(box); else W.addEventListener('resize', () => fit(b));
  }
  function enter(st) { st.querySelectorAll('.lv').forEach((b) => { if (b.querySelector('.cs') && b.parentNode.style.visibility !== 'hidden') { b.classList.remove('in'); void b.offsetWidth; b.classList.add('in'); setTimeout(() => b.classList.remove('in'), 4700); } }); }
  /* 2026-12-27: 탐험이 화면을 덮는 동안 뒤의 맵 움직임을 쉬게 함(느린 폰에서 끊기던 것). cover(true) · cover(false)
     배경 전체를 캔버스로 바꿔 보니 화면 처리 장치가 없는 시험에서는 더 느렸음(4배 느리게: 54 → 36장/초) → 지금 방식 유지 */
  function cover(on) { if (!D.getElementById('lv-cov')) { const s = D.createElement('style'); s.id = 'lv-cov'; s.textContent = '.lv-cov #jr-stg,.lv-cov #jr-stg *,.lv-cov #jr-ui *{animation-play-state:paused!important}.lv-cov #jr-stg .lv{display:none}'; D.head.appendChild(s); } D.documentElement.classList.toggle('lv-cov', !!on); }
  W.HLLive = { add: add, enter: enter, cover: cover };
})();
