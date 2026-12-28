/* 맵 챕터 화면: 강의를 보면 탐험 주인공이 깨어나요 (2026-12-28 사장님, 1강부터).
   강의 조각 하나 = 탐험 하나. 18:36 사장님: 강의 전에는 회색 강의 조각만(보는 만큼 아래부터 색이 참) + 안 눌리는 탐험 버튼 →
   90%를 보면 조각이 열리며 그제서야 주인공이 나오고 '하기' → 탐험을 마치면 고쳐진 모습.
   HLHero.draw(빈 상자, 자료). 자료는 Mapa.dc.html의 hsVals가 만듦. v: 0 강의 전 · 1 탐험 열림 · 2 탐험 마침, nw: 방금 바뀐 값 */
(() => {
  'use strict';
  const D = document, W = window, M = (n) => `media/${n}.webp`;
  /* 탐험마다 주인공: img = [강의 전 · 열림, 마침] + 가로/세로, act = 움직이는 친구와 자세 셋 */
  const H = {
    '1-1': { img: ['ms-21-1', 'ms-21-2'], ar: 1.3 },
    '1-2': { act: 'fox', pose: ['sad', 'stand', 'joy'], ar: 1 / 1.332 },
    '1-3': { img: ['ms-13-1', 'ms-13-2'], ar: 2.55 }
  };
  const CSS = `.hs{position:fixed;inset:0;pointer-events:none;z-index:4;font-family:'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;color:#3F3129}
.mp-sheet.mp-sheet.mp-sheet.mp-sheet .hs .hb.hb{position:absolute!important;display:block!important;margin:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;min-width:0!important;min-height:0!important;font:inherit;color:#3F3129!important;text-shadow:none!important;text-decoration:none;text-align:center;cursor:pointer;pointer-events:auto;-webkit-tap-highlight-color:transparent}
.mp-sheet.mp-sheet.mp-sheet.mp-sheet .hs *{text-shadow:none!important;color:#3F3129!important}
.hs .hb img{display:block;width:100%;height:auto;pointer-events:none;-webkit-user-drag:none}
.hs .fg{position:absolute;inset:0;transform-origin:50% 100%}
.mp-sheet.mp-sheet.mp-sheet.mp-sheet .hs .pz.pz path.bk{fill:#CDC8BF!important}.hs .on .fg{animation:hsB 3s ease-in-out infinite}@keyframes hsB{50%{transform:scale(1.025)}}
.hs .nw .fg{animation:hsP .8s cubic-bezier(.3,1.5,.5,1) .75s both}@keyframes hsP{0%{transform:translateY(8%) scale(.12);opacity:0}25%{opacity:1}100%{transform:none;opacity:1}}
.hs .pz{display:block;width:100%;height:auto;overflow:visible}.hs .gh{position:absolute;transform-origin:50% 60%;animation:hsQ .95s ease both}@keyframes hsQ{0%{transform:none;opacity:1}45%{transform:scale(1.1) rotate(-3deg);opacity:1}100%{transform:scale(1.5) rotate(5deg);opacity:0}}
.hs .pu .pz{animation:hsU .55s ease 2}.hs .tx{display:inline-block;margin-top:6px;padding:5px 16px 6px;border-radius:16px;background:rgba(255,251,243,.93)}.hs .tx .lb{margin:0}.hs .sm{display:block;font-size:16px;line-height:1.25;margin-top:1px;word-break:keep-all}
.mp-sheet.mp-sheet.mp-sheet.mp-sheet .hs .go.go.of{background:#E3DED5!important}.mp-sheet.mp-sheet.mp-sheet.mp-sheet .hs .go.of.of{color:#8C8175!important}
.hs .rc{position:absolute;left:0;right:0;top:0;overflow:hidden;-webkit-mask:linear-gradient(#000 calc(100% - 46px),transparent);mask:linear-gradient(#000 calc(100% - 46px),transparent)}.hs .ry{position:absolute;overflow:visible}.hs .ry g{transform-origin:0 0;animation:hsR 26s linear infinite}@keyframes hsR{to{transform:rotate(360deg)}}
.hs .ry.nw{animation:hsO .9s cubic-bezier(.2,.8,.3,1) .5s both}@keyframes hsO{from{transform:scale(.1);opacity:0}to{transform:none;opacity:1}}
.hs .in{animation:hsI .45s ease 1.15s both}@keyframes hsI{from{opacity:0;translate:0 8px}to{opacity:1;translate:0 0}}
.hs .yc{position:relative;display:block;margin:0 auto}.hs .yc>img{position:absolute;inset:7%;width:86%!important;height:86%!important;border-radius:50%}.hs .yc>svg{position:absolute;inset:0;width:100%;height:100%}
.hs .yc>i{position:absolute;right:0;bottom:2%;width:36%;height:36%;border-radius:50%;background:#FFFBF3;border:1.6px solid #6E4B33;box-sizing:border-box;display:flex;align-items:center;justify-content:center}.hs .yc>i svg{width:52%;margin-left:6%}
.hs .pu .yc{animation:hsU .55s ease 2}@keyframes hsU{45%{transform:scale(1.13)}}
.hs .lb{display:block;margin-top:5px;font-size:19px;font-weight:700;line-height:1.15;word-break:keep-all}
.hs .bb{display:inline-block;margin-top:5px;padding:7px 14px;border:1.6px solid #6E4B33;border-radius:16px;background:#FFFBF3;font-size:18px;font-weight:700;line-height:1.2;word-break:keep-all}
.mp-sheet.mp-sheet.mp-sheet.mp-sheet .hs .go.go{padding:0 22px!important;border-radius:999px!important;background:#F4D36B!important;font-size:25px!important;font-weight:700!important;line-height:1.1;white-space:nowrap}
.mp-sheet.mp-sheet.mp-sheet.mp-sheet .hs .wr.wr{font-size:19px!important}
body:has(.hs) #jr-ui .jrt{scale:.86}@media (max-height:700px){body:has(.hs) #jr-ui .jrt{scale:.62}}
@media (prefers-reduced-motion:reduce){.hs *{animation:none!important}}`;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const face = (p) => `<span class="yc"><img src="${M('hs-yoolmi')}" alt=""><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="none" stroke="#6E4B33" stroke-opacity=".35" stroke-width="6"/>${p > 0 ? `<circle cx="50" cy="50" r="46" fill="none" stroke="#FFC93C" stroke-width="6" stroke-linecap="round" pathLength="100" stroke-dasharray="${Math.max(3, p * 100)} 200" transform="rotate(-90 50 50)"/>` : ''}</svg><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4v16l14-8z" fill="#5B3A24" stroke="#5B3A24" stroke-width="2" stroke-linejoin="round"/></svg></i></span>`;
  /* 강의 조각: 밝고 얇게(무거운 검은 판 · 자물쇠는 쓰지 않기로 함) */
  const PZ = 'M18 24H36C40 24 40 20 38 17C33 9 39 3 47 3S61 9 56 17C54 20 54 24 58 24H74Q84 24 84 34V50C84 54 88 54 91 52C99 47 105 53 105 61S99 75 91 70C88 68 84 68 84 72V87Q84 97 74 97H18Q8 97 8 87V34Q8 24 18 24Z';
  let uid = 0; const piece = (p, big, blank) => { const k = 'hz' + (++uid), im = `<image href="${M('hs-yoolmi')}" x="0" y="0" width="108" height="100" preserveAspectRatio="xMidYMid slice"/>`; return `<svg class="pz" viewBox="0 0 110 100" aria-hidden="true"><defs><clipPath id="${k}"><path d="${PZ}"/></clipPath><clipPath id="${k}f"><rect x="0" y="${100 - 98 * p}" width="110" height="100"/></clipPath></defs><path d="${PZ}" fill="none" stroke="#8A766B" stroke-width="${big ? 7 : 9}" stroke-linejoin="round"/><path d="${PZ}" fill="#FFFBF3" stroke="#FFFBF3" stroke-width="${big ? 5 : 5.4}" stroke-linejoin="round"/>${blank ? `<path class="bk" d="${PZ}"/>` : `<g clip-path="url(#${k})"><g style="filter:grayscale(1) contrast(.55) brightness(1.35)">${im}</g>${p > 0 ? `<g clip-path="url(#${k}f)">${im}</g>` : ''}</g>`}${big ? '<circle cx="80" cy="86" r="13" fill="#FFFBF3" stroke="#6E4B33" stroke-width="1.3"/><path d="M76.500 79.500v13l10.500-6.500z" fill="#5B3A24" stroke="#5B3A24" stroke-width="1.400" stroke-linejoin="round"/>' : ''}</svg>`; };
  const box = (x, y, w, h) => `left:${x - w / 2}px!important;top:${y}px!important;width:${w}px!important;height:${h}px!important`;
  function geo(el) { /* 제목 아래 ~ 토순이 귀 위. 태블릿은 화면이 커져 있어 비율로 되돌림 */
    const r = el.getBoundingClientRect(), k = r.width / (el.offsetWidth || 1) || 1, sh = el.closest('.mp-sheet'), y = (v) => (v - r.top) / k;
    const t = [...D.querySelectorAll('#jr-ui .jrt')].map((e) => e.getBoundingClientRect()).filter((e) => e.height > 0)[0];
    const ti = sh && sh.children[2] ? y(sh.children[2].getBoundingClientRect().bottom) : 115;
    return { w: Math.min(sh ? sh.offsetWidth : el.offsetWidth, 520), cx: el.offsetWidth / 2, a: ti + 10, b: t ? y(t.top) - 6 : el.offsetHeight * .62 };
  }
  function fig(b, h, v, w) { /* 상자 안에 주인공 넣기 */
    const f = b.querySelector('.fg'); if (!h.act) { f.innerHTML = `<img src="${M(h.img[v === 2 ? 1 : 0])}" alt="">`; return null; }
    const a = W.HLAct && W.HLAct.make(f, h.act, h.pose[v]); if (a) a.play(h.pose[v]); return a;
  }
  function draw(el, d) {
    if (!D.getElementById('hs-css')) { const s = D.createElement('style'); s.id = 'hs-css'; s.textContent = CSS; D.head.appendChild(s); }
    el.__d = d; el.className = 'hs';
    const G = geo(el); if (!(G.b - G.a > 60)) return;
    const sig = JSON.stringify([d.i, d.tip, d.it.map((x) => [x.v, x.nw, x.t]), d.lec, d.wr && d.wr.t, Object.values(G).map(Math.round)]); if (el.__s === sig) return; el.__s = sig;
    const T = d.it[d.i], h = H[T.id], A = G.b - G.a, fh0 = Math.min(A * .55, 236), fw = Math.min(fh0 * h.ar, G.w * (h.act ? .38 : .5)), fh = fw / h.ar, fy = G.b - fh - (fh0 - fh) * .3;
    const up = fy - 8 - G.a, cd = Math.max(48, Math.min(up - (d.tip ? 48 : 30), T.v === 2 ? 74 : 112));
    let s = '';
    if (T.v === 1) { const R = Math.min(G.w * .56, fh0 * 1.15), y = fy + fh / 2; s += `<div class="rc" style="left:${G.cx - G.w / 2}px;right:auto;width:${G.w}px;height:${G.b}px"><svg class="ry ${T.nw ? 'nw' : ''}" style="${box(G.w / 2, y - R, R * 2, R * 2)}" viewBox="-100 -100 200 200" aria-hidden="true"><defs><radialGradient id="hsg" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="100"><stop offset="0" stop-color="#FFF6C9" stop-opacity=".95"/><stop offset="1" stop-color="#FFF0AE" stop-opacity="0"/></radialGradient></defs><circle r="82" fill="url(#hsg)"/><g>${[...Array(12)].map((_, i) => `<path d="M0 0L-9 -100L9 -100Z" fill="url(#hsg)" transform="rotate(${i * 30})"/>`).join('')}</g></svg></div>`; }
    let n = 0; d.it.forEach((x, i) => { if (i === d.i || (d.tip && A < 330)) return; const q = H[x.id], w = x.v ? Math.min(G.w * .2, 84) * (q.act ? .72 : 1) : A < 330 ? 46 : 62, hh = x.v ? w / q.ar : w * .909, X = G.cx + (n++ ? 1 : -1) * G.w * .385; s += `<button type="button" class="hb sd" data-i="${i}" aria-label="${esc(x.a)}" style="${box(X, G.b - fh0 * .52 - hh * .5, w, hh)}"><span class="fg"></span></button>`; });
    if (T.v) s += `<button type="button" class="hb mn ${T.nw ? 'nw' : T.v === 1 ? 'on' : ''}" data-hero="1" aria-label="${esc(T.a)}" style="${box(G.cx, fy, fw, fh)}"><span class="fg"></span></button>`;
    if (T.nw === 1) { const w = Math.min(G.w * .5, 200); s += `<div class="gh" style="${box(G.cx, fy + fh / 2 - w * .5, w, w * .909)}">${piece(1, 0)}</div>`; }
    const L = d.lec, tag = L.href ? `a href="${esc(L.href)}" target="_blank" rel="noopener"` : 'button type="button"', end = L.href ? 'a' : 'button';
    if (T.v === 0) { const bh = A < 300 ? 42 : 50, th = d.tip ? 50 : 62, ph = Math.max(60, Math.min(A - th - bh - 22, 210)), w = Math.min(G.w - 24, 330), y = G.a + Math.max(0, (A - ph - th - bh - 22) * .45);
      s += `<${tag} class="hb hs-lc${d.tip ? ' pu' : ''}" aria-label="${esc(L.a)}" style="${box(G.cx, y, w, ph + th + 6)}"><span style="display:block;width:${ph * 1.1}px;margin:0 auto;padding-left:${ph * .03}px;box-sizing:border-box">${piece(L.p, 1)}</span>${d.tip ? `<span class="bb" role="status">${esc(d.tip)}</span>` : `<span class="tx"><span class="lb">${esc(L.t)}</span><span class="sm">${esc(L.st)}</span></span>`}</${end}><button type="button" class="hb go of" data-hero="1" aria-disabled="true" aria-label="${esc(T.a)}" style="left:50%;transform:translateX(-50%);top:${y + ph + th + 18}px;height:${bh}px!important">${esc(T.t)}</button>`; }
    else if (T.v === 1) { const bh = Math.min(54, up); s += `<button type="button" class="hb go ${T.nw ? 'in' : ''}" data-hero="1" style="left:50%;transform:translateX(-50%);top:${fy - 14 - bh}px;height:${bh}px!important">${esc(T.t)}${esc(d.go)}</button>`; }
    else { const y = G.a + Math.max(0, (up - cd - 24) / 2); s += `<${tag} class="hb hs-lc" aria-label="${esc(L.a)}" style="${box(G.cx - (d.wr ? 74 : 0), y, 110, cd + 24)}">${face(1).replace('class="yc"', `class="yc" style="width:${cd}px;height:${cd}px"`)}<span class="lb" style="font-size:16px;margin-top:2px">${esc(L.g)}</span></${end}>`; if (d.wr) s += `<a class="hb go wr" data-wr="1" href="${esc(d.wr.href)}" style="left:${G.cx - 4}px;top:${y + cd / 2 - 23}px;height:46px!important;line-height:46px">${esc(d.wr.t)}</a>`; }
    el.innerHTML = s;
    el.querySelectorAll('.sd').forEach((b) => { const i = +b.dataset.i; if (d.it[i].v) fig(b, H[d.it[i].id], d.it[i].v); else b.querySelector('.fg').innerHTML = piece(0, 0, 1); b.onclick = () => el.__d.sel(i); });
    const mn = el.querySelector('.mn'), ac = mn && fig(mn, h, T.v);
    if (T.nw) setTimeout(() => { if (!mn.isConnected) return; if (ac) setTimeout(() => ac.play(T.v === 2 ? 'joy' : 'jump'), 760); try { W.parent.__hlSfx && W.parent.__hlSfx('pop'); } catch (e) {} }, 420);
    el.querySelectorAll('[data-hero]').forEach((b) => { b.onclick = () => el.__d.hero(); });
    const lc = el.querySelector('.hs-lc'); if (lc) lc.onclick = () => el.__d.lecGo();
    const wr = el.querySelector('.wr'); if (wr) wr.onclick = () => el.__d.wr.go();
  }
  W.addEventListener('resize', () => { const e = D.querySelector('.hs'); if (e && e.__d) requestAnimationFrame(() => draw(e, e.__d)); });
  W.HLHero = { draw, has: (id) => !!H[id] };
})();
