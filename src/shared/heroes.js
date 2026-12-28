/* 맵 챕터 화면: 강의를 보면 탐험 주인공이 깨어나요 (2026-12-28 사장님, 1강부터).
   강의 조각 하나 = 탐험 하나. 주인공이 회색 → 강의를 다 보면 색을 되찾고 탐험이 열림 → 탐험을 마치면 고쳐진 모습.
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
.hs .fg{position:absolute;inset:0;transition:filter .9s ease .5s;transform-origin:50% 100%}.hs .g .fg{filter:grayscale(1) brightness(1.12) contrast(.8)}
.hs .sd{opacity:.95}.hs .on .fg{animation:hsB 3s ease-in-out infinite}@keyframes hsB{50%{transform:scale(1.025)}}
.hs .nw .fg{animation:hsP 1s cubic-bezier(.3,1.5,.5,1) .55s both}@keyframes hsP{0%{transform:scale(1)}35%{transform:scale(1.14,.96)}60%{transform:scale(.98,1.1)}100%{transform:none}}
.hs .no .fg{animation:hsN .42s ease}@keyframes hsN{25%{transform:rotate(-4deg)}60%{transform:rotate(3.4deg)}}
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
    let n = 0; d.it.forEach((x, i) => { if (i === d.i) return; const q = H[x.id], w = Math.min(G.w * .2, 84) * (q.act ? .72 : 1), hh = w / q.ar, X = G.cx + (n++ ? 1 : -1) * G.w * .385; s += `<button type="button" class="hb sd ${x.v ? '' : 'g'}" data-i="${i}" aria-label="${esc(x.a)}" style="${box(X, G.b - fh0 * .52 - hh * .5, Math.max(w, 44), hh)}"><span class="fg"></span></button>`; });
    s += `<button type="button" class="hb mn ${T.v ? (T.nw ? 'nw' : T.v === 1 ? 'on' : '') : 'g'}${d.tip ? ' no' : ''}" data-hero="1" aria-label="${esc(T.a)}" style="${box(G.cx, fy, fw, fh)}"><span class="fg"></span></button>`;
    const L = d.lec, tag = L.href ? `a href="${esc(L.href)}" target="_blank" rel="noopener"` : 'button type="button"', end = L.href ? 'a' : 'button';
    if (T.v === 0) { const w = Math.min(G.w - 24, 330), th = cd + (d.tip ? 46 : 28); s += `<${tag} class="hb hs-lc${d.tip ? ' pu' : ''}" aria-label="${esc(L.a)}" style="${box(G.cx, G.a + Math.max(0, (up - th) / 2), w, th)}">${face(L.p).replace('class="yc"', `class="yc" style="width:${cd}px;height:${cd}px"`)}<span class="${d.tip ? 'bb' : 'lb'}" ${d.tip ? 'role="status"' : ''}>${esc(d.tip || L.t)}</span></${end}>`; }
    else if (T.v === 1) { const bh = Math.min(54, up); s += `<button type="button" class="hb go ${T.nw ? 'in' : ''}" data-hero="1" style="left:50%;transform:translateX(-50%);top:${fy - 14 - bh}px;height:${bh}px!important">${esc(T.t)}</button>`; }
    else { const y = G.a + Math.max(0, (up - cd - 24) / 2); s += `<${tag} class="hb hs-lc" aria-label="${esc(L.a)}" style="${box(G.cx - (d.wr ? 74 : 0), y, 110, cd + 24)}">${face(1).replace('class="yc"', `class="yc" style="width:${cd}px;height:${cd}px"`)}<span class="lb" style="font-size:16px;margin-top:2px">${esc(L.g)}</span></${end}>`; if (d.wr) s += `<a class="hb go wr" data-wr="1" href="${esc(d.wr.href)}" style="left:${G.cx - 4}px;top:${y + cd / 2 - 23}px;height:46px!important;line-height:46px">${esc(d.wr.t)}</a>`; }
    el.innerHTML = s;
    el.querySelectorAll('.sd').forEach((b) => { const i = +b.dataset.i; fig(b, H[d.it[i].id], d.it[i].v); b.onclick = () => el.__d.sel(i); });
    const mn = el.querySelector('.mn'), ac = fig(mn, h, T.nw === 1 ? 0 : T.v);
    if (T.nw) { if (T.nw === 1) mn.classList.add('g'); setTimeout(() => { if (!mn.isConnected) return; mn.classList.remove('g'); if (ac) { ac.play('oh'); setTimeout(() => ac.play(T.v === 2 ? 'joy' : 'jump'), 620); } try { W.parent.__hlSfx && W.parent.__hlSfx('pop'); } catch (e) {} }, 420); }
    el.querySelectorAll('[data-hero]').forEach((b) => { b.onclick = () => el.__d.hero(); });
    const lc = el.querySelector('.hs-lc'); if (lc) lc.onclick = () => el.__d.lecGo();
    const wr = el.querySelector('.wr'); if (wr) wr.onclick = () => el.__d.wr.go();
  }
  W.addEventListener('resize', () => { const e = D.querySelector('.hs'); if (e && e.__d) requestAnimationFrame(() => draw(e, e.__d)); });
  W.HLHero = { draw, has: (id) => !!H[id] };
})();
