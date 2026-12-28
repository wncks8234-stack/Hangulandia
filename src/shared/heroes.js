/* 맵 챕터 화면: 강의를 보면 에피소드 주인공이 깨어나요 (2026-12-28 사장님, 1강부터).
   강의 조각 하나 = 에피소드 하나. 18:36 사장님: 강의 전에는 회색 강의 조각만 + 안 눌리는 에피소드 버튼 →
   90%를 보면 그제서야 주인공이 나오고 '하기' → 에피소드를 마치면 고쳐진 모습. 21:23 사장님: 색은 조금씩 차지 않고 90%가 되면 한 번에.
   다 보고 처음 돌아왔을 때 회색 조각이 딱 색으로 바뀌는 모습을 한 번 보여 줌. 색이 된 조각은 위에 작게 남고(누르면 다시 보기),
   큰 버튼은 늘 같은 자리에 하나만: 큰 버튼은 늘 같은 자리에 하나만: 에피소드 하기 → 마치면 다음 강의(다 마쳤으면 없음).
   21:50 사장님: 한글 쓰기 = 수첩. 수첩은 1-2에서 여우가 건네주므로 여기에 버튼을 두지 않음.
   HLHero.draw(빈 상자, 자료). 자료는 Mapa.dc.html의 hsVals가 만듦. v: 0 강의 전 · 1 에피소드 열림 · 2 에피소드 마침, nw: 방금 바뀐 값 */
(() => {
  'use strict';
  const D = document, W = window, M = (n) => `media/${n}.webp`;
  /* 에피소드마다 주인공: img = [강의 전 · 열림, 마침] + 가로/세로, act = 움직이는 친구와 자세 셋 */
  const H = {
    '1-1': { img: ['ms-21-1', 'ms-21-2'], ar: 1.3 },
    '1-2': { act: 'fox', pose: ['sad', 'stand', 'joy'], ar: 1 / 1.332 },
    '1-3': { img: ['ms-13-1', 'ms-13-2'], ar: 2.55 },
    /* 2~4강 (21:33 사장님 "이어서 다"). 그림은 모두 그 에피소드에 나오는 것 */
    '2-1': { img: ['ms-04-1', 'ms-04-4'], ar: [1.206, .838] }, /* 길 한가운데서 자는 코끼리 → 깨어남 */
    '2-2': { img: ['ms-23-1', 'ms-23-5'], ar: [.747, 1.129] }, /* 새 → 날아올라 길을 알려 줌 */
    '2-3': { img: ['ms-02-1', 'ms-02-5'], ar: [.74, 1.216] }, /* 까치 → 가위를 물어 옴 */
    '3-1': { img: ['_blob/d1feafc792a4d765135360d6f840e851'], ar: 1, dim: 1 }, /* 달: 흐림 → 환함 */
    '3-2': { img: ['ms-05-1', 'ms-05-3'], ar: [.8, .882] }, /* 자는 닭 → 아침을 부름 */
    '3-3': { fl: 1, ar: 1.18 }, /* 시든 꽃 → 활짝 */
    '4-1': { img: ['ms-13-5'], ar: 1.533, tx: ['불', '물', 49, 56, .13] }, /* 섞인 이름표가 제자리로 */
    '4-2': { img: ['ms-21-3'], ar: .927, tx: ['모기<br>구이', '고기<br>구이', 48, 58, .15] },
    '4-3': { img: ['ms-13-6'], ar: 1.302, tx: ['', '한글나라', 50, 60, .125] }
  };
  const arOf = (h, v) => Array.isArray(h.ar) ? h.ar[v === 2 ? 1 : 0] : h.ar;
  const CSS = `.hs{position:fixed;inset:0;pointer-events:none;z-index:4;font-family:'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;color:#3F3129}
.mp-sheet.mp-sheet.mp-sheet.mp-sheet .hs .hb.hb{position:absolute!important;display:block!important;margin:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;min-width:0!important;min-height:0!important;font:inherit;color:#3F3129!important;text-shadow:none!important;text-decoration:none;text-align:center;cursor:pointer;pointer-events:auto;-webkit-tap-highlight-color:transparent}
.mp-sheet.mp-sheet.mp-sheet.mp-sheet .hs *{text-shadow:none!important;color:#3F3129!important}
.hs .hb img{display:block;width:100%;height:auto;pointer-events:none;-webkit-user-drag:none}
.hs .fg{position:absolute;inset:0;transform-origin:50% 100%}
.mp-sheet.mp-sheet.mp-sheet.mp-sheet .hs .pz.pz path.bk{fill:#CDC8BF!important}.hs .on .fg{animation:hsB 3s ease-in-out infinite}@keyframes hsB{50%{transform:scale(1.025)}}
.hs .nw .fg{animation:hsP .7s cubic-bezier(.3,1.5,.5,1) 1.75s both}@keyframes hsP{0%{transform:translateY(8%) scale(.12);opacity:0}25%{opacity:1}100%{transform:none;opacity:1}}
.hs .tt{position:absolute;transform:translate(-50%,-50%);font-weight:700;line-height:1.05;white-space:nowrap}
.hs .pz{display:block;width:100%;height:auto;overflow:visible}.hs .gh{position:absolute;transform-origin:0 0;animation:hsQ .5s cubic-bezier(.5,0,.3,1) 1.5s both}@keyframes hsQ{to{transform:translate(var(--dx),var(--dy)) scale(var(--k))}}.hs .gh .cl{animation:hsC .1s linear .7s both}@keyframes hsC{from{opacity:0}to{opacity:1}}
.hs .gh .pz{transform-origin:46% 60%;animation:hsS .55s cubic-bezier(.3,1.6,.5,1) .66s both}@keyframes hsS{0%{transform:none}30%{transform:scale(.93)}60%{transform:scale(1.12)}100%{transform:none}}
.hs .gh i{position:absolute;left:46%;top:60%;width:120%;aspect-ratio:1;margin:-60% 0 0 -60%;border-radius:50%;border:5px solid #FFF6D8;box-sizing:border-box;animation:hsW .6s ease-out .7s both}@keyframes hsW{0%{transform:scale(.55);opacity:0}15%{opacity:.95}100%{transform:scale(1.25);opacity:0}}
.hs .nw2 .fg{animation:hsP2 .7s cubic-bezier(.3,1.5,.5,1) .3s both}@keyframes hsP2{0%{transform:none}35%{transform:scale(1.12,.94)}65%{transform:scale(.97,1.08)}100%{transform:none}}.hs .hd{animation:hsH .01s linear 1.98s both}@keyframes hsH{from{opacity:0}to{opacity:1}}
.hs .pu .pz{animation:hsU .55s ease 2}.hs .tx{display:inline-block;margin-top:6px;padding:5px 16px 6px;border-radius:16px;background:rgba(255,251,243,.93)}.hs .tx .lb{margin:0}.hs .sm{display:block;font-size:16px;line-height:1.25;margin-top:1px;word-break:keep-all}
.mp-sheet.mp-sheet.mp-sheet.mp-sheet .hs .go.go.of{background:#E3DED5!important}.mp-sheet.mp-sheet.mp-sheet.mp-sheet .hs .go.of.of{color:#8C8175!important}
.hs .rc{position:absolute;left:0;right:0;top:0;overflow:hidden;-webkit-mask:linear-gradient(#000 calc(100% - 46px),transparent);mask:linear-gradient(#000 calc(100% - 46px),transparent)}.hs .ry{position:absolute;overflow:visible}.hs .ry g{transform-origin:0 0;animation:hsR 26s linear infinite}@keyframes hsR{to{transform:rotate(360deg)}}
.hs .ry.nw{animation:hsO .8s cubic-bezier(.2,.8,.3,1) 1.65s both}@keyframes hsO{from{transform:scale(.1);opacity:0}to{transform:none;opacity:1}}
.hs .in{animation:hsI .4s ease 2.25s both}@keyframes hsI{from{opacity:0;translate:0 8px}to{opacity:1;translate:0 0}}
@keyframes hsU{45%{transform:scale(1.13)}}
.hs .lb{display:block;margin-top:5px;font-size:19px;font-weight:700;line-height:1.15;word-break:keep-all}
.hs .bb{display:inline-block;margin-top:5px;padding:7px 14px;border:1.6px solid #6E4B33;border-radius:16px;background:#FFFBF3;font-size:18px;font-weight:700;line-height:1.2;word-break:keep-all}
.mp-sheet.mp-sheet.mp-sheet.mp-sheet .hs .go.go{padding:0 22px!important;border-radius:999px!important;background:#F4D36B!important;font-size:25px!important;font-weight:700!important;line-height:1.1;white-space:nowrap}
body:has(.hs) #jr-ui .jrt{scale:.86}@media (max-height:700px){body:has(.hs) #jr-ui .jrt{scale:.62}}
@media (prefers-reduced-motion:reduce){.hs *{animation:none!important}}`;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* 강의 조각: 밝고 얇게(무거운 검은 판 · 자물쇠는 쓰지 않기로 함) */
  const PZ = 'M18 24H36C40 24 40 20 38 17C33 9 39 3 47 3S61 9 56 17C54 20 54 24 58 24H74Q84 24 84 34V50C84 54 88 54 91 52C99 47 105 53 105 61S99 75 91 70C88 68 84 68 84 72V87Q84 97 74 97H18Q8 97 8 87V34Q8 24 18 24Z';
  let uid = 0; /* p: 0 회색 · 1 색 · 2 회색 위에 색을 겹침(딱 칠해지는 모습), big: 1 크게 · 2 위에 작게 */ const piece = (p, big, blank, np) => { const k = 'hz' + (++uid), im = `<image href="${M('hs-yoolmi')}" x="0" y="0" width="108" height="100" preserveAspectRatio="xMidYMid slice"/>`; return `<svg class="pz" viewBox="0 0 110 100" aria-hidden="true"><defs><clipPath id="${k}"><path d="${PZ}"/></clipPath></defs><path d="${PZ}" fill="none" stroke="#8A766B" stroke-width="${big ? 7 : 9}" stroke-linejoin="round"/><path d="${PZ}" fill="#FFFBF3" stroke="#FFFBF3" stroke-width="${big ? 5 : 5.4}" stroke-linejoin="round"/>${blank ? `<path class="bk" d="${PZ}"/>` : `<g clip-path="url(#${k})">${p !== 1 ? `<g style="filter:grayscale(1) contrast(.55) brightness(1.35)">${im}</g>` : ''}${p ? `<g class="cl">${im}</g>` : ''}</g>`}${big && !np ? `<g class="py" transform="translate(80 86) scale(${big === 2 ? 1.45 : 1})"><circle r="13" fill="#FFFBF3" stroke="#6E4B33" stroke-width="1.3"/><path d="M-3.5 -6.500v13l10.500-6.500z" fill="#5B3A24" stroke="#5B3A24" stroke-width="1.400" stroke-linejoin="round"/></g>` : ''}</svg>`; };
  const box = (x, y, w, h) => `left:${x - w / 2}px!important;top:${y}px!important;width:${w}px!important;height:${h}px!important`;
  function geo(el) { /* 제목 아래 ~ 토순이 귀 위. 태블릿은 화면이 커져 있어 비율로 되돌림 */
    const r = el.getBoundingClientRect(), k = r.width / (el.offsetWidth || 1) || 1, sh = el.closest('.mp-sheet'), y = (v) => (v - r.top) / k;
    const t = [...D.querySelectorAll('#jr-ui .jrt')].map((e) => e.getBoundingClientRect()).filter((e) => e.height > 0)[0];
    const ti = sh && sh.children[2] ? y(sh.children[2].getBoundingClientRect().bottom) : 115;
    return { w: Math.min(sh ? sh.offsetWidth : el.offsetWidth, 520), cx: el.offsetWidth / 2, a: ti + 10, b: t ? y(t.top) - 6 : el.offsetHeight * .62 };
  }
  function fig(b, h, v, w) { /* 상자 안에 주인공 넣기 */
    const f = b.querySelector('.fg'); if (h.fl) { const X = W.HLTrek && W.HLTrek.flower, u = X ? 'data:image/svg+xml,' + encodeURIComponent(X(v === 2, v !== 2).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')) : M('hs-yoolmi'); f.innerHTML = `<span style="display:flex;align-items:flex-end;justify-content:center;height:100%">${[.86, 1, .8].map((k) => `<img src="${u}" alt="" style="width:${k * 52}%!important;flex:none;margin:0 ${-9.500 * k}%">`).join('')}</span>`; return null; }
    if (!h.act) { const n = h.img[v === 2 ? 1 : 0] || h.img[0]; f.innerHTML = `<img src="${n[0] === '_' ? n : M(n)}" alt=""${h.dim && v !== 2 ? ' style="filter:saturate(.3) brightness(1.2)"' : ''}>` + (h.tx ? `<span class="tt" style="left:${h.tx[2]}%;top:${h.tx[3]}%;font-size:${w * h.tx[4]}px!important">${h.tx[v === 2 ? 1 : 0]}</span>` : ''); return null; }
    const a = W.HLAct && W.HLAct.make(f, h.act, h.pose[v]); if (a) a.play(h.pose[v]); return a;
  }
  function draw(el, d) {
    if (!D.getElementById('hs-css')) { const s = D.createElement('style'); s.id = 'hs-css'; s.textContent = CSS; D.head.appendChild(s); }
    el.__d = d; el.className = 'hs';
    const G = geo(el); if (!(G.b - G.a > 60)) return;
    const sig = JSON.stringify([d.i, d.tip, d.it.map((x) => [x.v, x.nw, x.t]), d.lec, d.nx && d.nx.t, Object.values(G).map(Math.round)]); if (el.__s === sig) return; el.__s = sig;
    const T = d.it[d.i], h = H[T.id], A = G.b - G.a, fh0 = Math.min(A * (A < 300 ? .45 : .55), 236), ar = arOf(h, T.v), fw = Math.min(fh0 * ar, G.w * (ar < .95 ? .4 : .5)), fh = fw / ar, fy = G.b - fh - (fh0 - fh) * .3;
    const bh = A < 300 ? 42 : 50, th = d.tip ? 50 : 62, ph = Math.max(60, Math.min(A - th - bh - 22, 210)), y0 = G.a + Math.max(0, (A - ph - th - bh - 22) * .45);
    const by = fy - 12 - bh, sp = Math.max(40, Math.min(by - 8 - G.a, 96)), sy = G.a + Math.max(0, (by - 8 - G.a - sp) * .6);
    let s = '';
    if (T.v === 1) { const R = Math.min(G.w * .56, fh0 * 1.15), y = fy + fh / 2; s += `<div class="rc" style="left:${G.cx - G.w / 2}px;right:auto;width:${G.w}px;height:${G.b}px"><svg class="ry ${T.nw ? 'nw' : ''}" style="${box(G.w / 2, y - R, R * 2, R * 2)}" viewBox="-100 -100 200 200" aria-hidden="true"><defs><radialGradient id="hsg" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="100"><stop offset="0" stop-color="#FFF6C9" stop-opacity=".95"/><stop offset="1" stop-color="#FFF0AE" stop-opacity="0"/></radialGradient></defs><circle r="82" fill="url(#hsg)"/><g>${[...Array(12)].map((_, i) => `<path d="M0 0L-9 -100L9 -100Z" fill="url(#hsg)" transform="rotate(${i * 30})"/>`).join('')}</g></svg></div>`; }
    let n = 0; d.it.forEach((x, i) => { if (i === d.i || (d.tip && A < 330)) return; const q = H[x.id], w = x.v ? Math.min(G.w * .2, 84) * (arOf(q, x.v) < .95 ? .72 : 1) : A < 330 ? 46 : 62, hh = x.v ? w / arOf(q, x.v) : w * .909, X = G.cx + (n++ ? 1 : -1) * G.w * .385; s += `<button type="button" class="hb sd" data-i="${i}" aria-label="${esc(x.a)}" style="${box(X, G.b - fh0 * .52 - hh * .5, w, hh)}"><span class="fg"></span></button>`; });
    if (T.v) s += `<button type="button" class="hb mn ${T.nw === 1 ? 'nw' : T.nw ? 'nw2' : T.v === 1 ? 'on' : ''}" data-hero="1" aria-label="${esc(T.a)}" style="${box(G.cx, fy, fw, fh)}"><span class="fg"></span></button>`;
    const L = d.lec, tag = L.href ? `a href="${esc(L.href)}" target="_blank" rel="noopener"` : 'button type="button"', end = L.href ? 'a' : 'button';
    if (T.v === 0) { const w = Math.min(G.w - 24, 330), y = y0;
      s += `<${tag} class="hb hs-lc${d.tip ? ' pu' : ''}" aria-label="${esc(L.a)}" style="${box(G.cx, y, w, ph + th + 6)}"><span style="display:block;width:${ph * 1.1}px;margin:0 auto;padding-left:${ph * .03}px;box-sizing:border-box">${piece(0, 1, 0, !L.href)}</span>${d.tip ? `<span class="bb" role="status">${esc(d.tip)}</span>` : `<span class="tx"><span class="lb">${esc(L.t)}</span><span class="sm">${esc(L.st)}</span></span>`}</${end}><button type="button" class="hb go of" data-hero="1" aria-disabled="true" aria-label="${esc(T.a)}" style="left:50%;transform:translateX(-50%);top:${y + ph + th + 18}px;height:${bh}px!important">${esc(T.t)}</button>`; }
    else { const nw = T.nw === 1, at = `style="left:50%;transform:translateX(-50%);top:${by}px;height:${bh}px!important;line-height:${bh}px"`, w = sp * 1.1;
      s += `<${tag} class="hb hs-lc ${nw ? 'hd' : ''}" aria-label="${esc(L.a + ' · ' + L.g)}" style="${box(G.cx + sp * .05, sy, w, sp)}">${piece(1, 2, 0, !L.href)}</${end}>`;
      if (T.v === 2) { if (d.nx) s += `<button type="button" class="hb go nx" ${at}>${esc(d.nx.t)}</button>`; } else s += `<button type="button" class="hb go ${nw ? 'in' : ''}" data-hero="1" ${at}>${esc(T.t)}${esc(d.go)}</button>`;
      if (nw) s += `<div class="gh" style="${box(G.cx + ph * .015, y0, ph * 1.1, ph)};--dx:${sp * .035 + (ph - sp) * .55}px;--dy:${sy - y0}px;--k:${sp / ph}">${piece(2, 1, 0, !L.href)}<i></i></div>`; }
    el.innerHTML = s;
    el.querySelectorAll('.sd').forEach((b) => { const i = +b.dataset.i; if (d.it[i].v) fig(b, H[d.it[i].id], d.it[i].v, b.offsetWidth); else b.querySelector('.fg').innerHTML = piece(0, 0, 1); b.onclick = () => el.__d.sel(i); });
    const mn = el.querySelector('.mn'), ac = mn && fig(mn, h, T.v, fw);
    if (T.nw) { const a1 = T.nw === 1, sfx = (n) => { try { W.parent.__hlSfx && W.parent.__hlSfx(n); } catch (e) {} }; if (ac && a1) ac.play('stand'); setTimeout(() => { if (mn.isConnected) sfx('pop'); }, a1 ? 700 : 350); if (ac) setTimeout(() => { if (mn.isConnected) ac.play(a1 ? 'jump' : 'joy'); }, a1 ? 2450 : 500); }
    el.querySelectorAll('[data-hero]').forEach((b) => { b.onclick = () => el.__d.hero(); });
    const lc = el.querySelector('.hs-lc'); if (lc) lc.onclick = () => el.__d.lecGo();
    const nx = el.querySelector('.nx'); if (nx) nx.onclick = () => el.__d.sel(el.__d.nx.i);
  }
  W.addEventListener('resize', () => { const e = D.querySelector('.hs'); if (e && e.__d) requestAnimationFrame(() => draw(e, e.__d)); });
  W.HLHero = { draw, has: (id) => !!H[id] };
})();
