/* 맵 챕터 화면: 에피소드 주인공 (2026-12-28 사장님). 에피소드를 마치면 고쳐진 모습.
   12/29 15:33 사장님: 강의를 봐야 열리던 것을 없앰. 에피소드는 처음부터 열려 있고, 강의는 위의 작은 조각으로 권함
   (아직이면 회색 조각 + 이름 · 시간, 다 보면 색. 새로 다 보고 돌아오면 색이 되는 모습을 한 번).
   큰 버튼은 늘 같은 자리에 하나만: 에피소드 하기 → 마치면 다음 에피소드(다 마쳤으면 없음).
   21:50 사장님: 한글 쓰기 = 수첩. 수첩은 1-2에서 여우가 건네주므로 여기에 버튼을 두지 않음.
   HLHero.draw(빈 상자, 자료). 자료는 Mapa.dc.html의 hsVals가 만듦. v: 1 아직 · 2 마침, nw: 1 강의를 막 다 봄 · 2 에피소드를 막 마침 */
(() => {
  'use strict';
  const D = document, W = window, M = (n) => `media/${n}.webp`;
  /* 에피소드마다 주인공: img = [열림, 마침] + 가로/세로, act = 움직이는 친구와 자세 셋 */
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
    '4-3': { img: ['ms-13-6'], ar: 1.302, tx: ['', '한글나라', 50, 60, .125] },
    /* 새싹 · 꽃잎 (12/29 16:54 사장님 "응 다 바꾸고"). act = [_, 하기 전, 마침] 자세 */
    's1-1': { img: ['ep-s1-horn'], ar: 1.17, dim: 1 }, /* 메아리 나팔 */
    's1-2': { img: ['ep-s1-stump-0', 'ep-s1-stump-1'], ar: [1.621, 1.123] }, /* 새순 */
    's1-3': { act: 'deer', pose: ['you', 'you', 'joy'] }, /* 사슴 */
    's2-1': { img: ['ep-umb', 'ep-umb-o'], ar: [0.593, 1.091] }, /* 우산을 찾음 */
    's2-2': { act: 'sq', pose: ['look', 'look', 'joy'] }, /* 다람쥐 */
    's2-3': { act: 'blue', pose: ['sad', 'sad', 'band'] }, /* 날개에 붕대 */
    's3-1': { img: ['ep-tower-0', 'ep-tower-1'], ar: [0.848, 0.839] }, /* 시계탑 문 */
    's3-2': { act: 'owl', pose: ['doze', 'doze', 'joy'] }, /* 멈춘 시계 앞 부엉이 */
    's3-3': { act: 'owl', pose: ['sleep', 'sleep', 'up'] }, /* 열쇠를 안고 잠든 부엉이 */
    's4-1': { act: 'blue', pose: ['stand', 'stand', 'joy'] }, /* 파랑새 */
    's4-2': { img: ['ep-rock-0'], ar: 0.961, dim: 1 }, /* 사계절 바위 */
    's4-3': { act: 'tos', pose: ['cold', 'cold', 'boot'] }, /* 추운 토순이 → 따뜻한 옷 */
    's5-1': { act: 'bear', pose: ['back0', 'back0', 'peek'] }, /* 등 돌린 곰 */
    's5-2': { act: 'bear', pose: ['sad', 'sad', 'sit'] }, /* 같이 앉음 */
    's5-3': { img: ['ep-band'], ar: 1.208, dim: 1 }, /* 붕대 */
    's6-1': { img: ['ep-lodge-0', 'ep-lodge-1'], ar: [1.494, 1.505] }, /* 산장 */
    's6-2': { img: ['ep-cup-w', 'ep-cup'], ar: [1.143, 1.417] }, /* 걸어가는 찻잔 */
    's6-3': { act: 'neo', pose: ['stand', 'stand', 'bag'] }, /* 너구리 가게 */
    's7-1': { img: ['ep-slab'], ar: 2.402, dim: 1 }, /* 계단 돌 */
    's7-2': { act: 'goat', pose: ['apple', 'apple', 'eat'] }, /* 사과 */
    's7-3': { act: 'goat', pose: ['come', 'come', 'joy'] }, /* 산양 할머니 */
    's8-1': { act: 'deer', pose: ['shy', 'shy', 'joy'] }, /* 메아리의 주인 */
    's8-2': { img: ['ep-boulder', 'ep-spring'], ar: [1.138, 1.599] }, /* 바위 → 샘 */
    's8-3': { act: 'goat', pose: ['up', 'up', 'joy'] }, /* 산꼭대기 */
    'g1-1': { act: 'flo', pose: ['doze', 'doze', 'joy'] }, /* 꽃집 토순이 */
    'g1-2': { img: ['ep-pic-0', 'ep-pic-2'], ar: [1.32, 1.326] }, /* 멈춘 그림 */
    'g1-3': { fl: 1, ar: 1.18 }, /* 꽃 */
    'g2-1': { img: ['ep-paper'], ar: 0.847, dim: 1 }, /* 편지 */
    'g2-2': { act: 'maru', pose: ['duck', 'duck', 'joy'] }, /* 바람 */
    'g2-3': { act: 'flo', pose: ['rub', 'rub', 'joy'] }, /* 하늘이 생각난 꽃집 토순이 */
    'g3-1': { img: ['ep-boat-0', 'ep-boat-1'], ar: [2.077, 2.557] }, /* 배 */
    'g3-2': { act: 'ferry', pose: ['sleep', 'sleep', 'joy'] }, /* 사공 할머니 */
    'g3-3': { act: 'ferry', pose: ['oar', 'oar', 'joy'] }, /* 안개 속 뱃길 */
    'g4-1': { img: ['ep-slab'], ar: 2.402, dim: 1 }, /* 돌다리 */
    'g4-2': { act: 'ferry', pose: ['box', 'box', 'joy'] }, /* 도시락 */
    'g4-3': { act: 'maru', pose: ['think', 'think', 'joy'] }, /* 마루의 대답 */
    'g5-1': { img: ['ep-rubble', 'ep-wall-0'], ar: [1.612, 1.086] }, /* 무너진 담 */
    'g5-2': { img: ['ep-wall-0', 'ep-wall-1'], ar: [1.086, 1.083] }, /* 담 너머 목소리 */
    'g5-3': { act: 'kid', pose: ['stand', 'stand', 'joy'] }, /* 동네 아이 */
    'g6-1': { act: 'gate', pose: ['hunt', 'hunt', 'key'] }, /* 문지기 할아버지 */
    'g6-2': { img: ['ep-pic-3'], ar: 1.326, dim: 1 }, /* 그림일기 */
    'g6-3': { act: 'kid', pose: ['call', 'call', 'joy'] }, /* 같이 가자 */
    'g7-1': { act: 'maru', pose: ['sad', 'sad', 'joy'] }, /* 마루의 집 */
    'g7-2': { svg: ['soil', 'sprout'], ar: [2, 1] }, /* 씨앗 → 새싹 */
    'g7-3': { fl: 1, ar: 1.18 }, /* 궁전 꽃밭 */
    'g8-1': { act: 'baby', pose: ['cry', 'cry', 'joy'] }, /* 아기 */
    'g8-2': { act: 'lamp', pose: ['sleep', 'sleep', 'lift'] }, /* 등불지기 */
    'g8-3': { img: ['ep-env', 'ep-lantern'], ar: [1.446, 1.021] } /* 편지 → 하늘 등불 */
  };
  const arOf = (h, v) => !h.ar ? W.HLAct.ar(h.act) : Array.isArray(h.ar) ? h.ar[v === 2 ? 1 : 0] : h.ar;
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
.hs .tx{display:inline-block;margin-top:6px;padding:5px 16px 6px;border-radius:16px;background:rgba(255,251,243,.93)}.hs .tx .lb{margin:0}.hs .sm{display:block;font-size:16px;line-height:1.25;margin-top:1px;word-break:keep-all}
.mp-sheet.mp-sheet.mp-sheet.mp-sheet .hs .hb.hb.wt{display:flex!important;align-items:center;gap:6px;transform:translateX(-50%);width:max-content!important;text-align:left}.hs .wt .wp{flex:none}.hs .wt .tx{margin:0;flex:0 1 auto;min-width:0}.hs .wt .sm{white-space:nowrap}
.hs .rc{position:absolute;left:0;right:0;top:0;overflow:hidden;-webkit-mask:linear-gradient(#000 calc(100% - 46px),transparent);mask:linear-gradient(#000 calc(100% - 46px),transparent)}.hs .ry{position:absolute;overflow:visible}.hs .ry g{transform-origin:0 0;animation:hsR 26s linear infinite}@keyframes hsR{to{transform:rotate(360deg)}}
.hs .ry.nw{animation:hsO .8s cubic-bezier(.2,.8,.3,1) 1.65s both}@keyframes hsO{from{transform:scale(.1);opacity:0}to{transform:none;opacity:1}}
.hs .in{animation:hsI .4s ease 2.25s both}
.hs.en .mn .fg{animation:hsP .6s cubic-bezier(.3,1.5,.5,1) 1.15s both}.hs.en .sd .fg{animation:hsP .5s cubic-bezier(.3,1.5,.5,1) 1.45s both}.hs.en .sd~.sd .fg{animation-delay:1.65s}.hs.en .rc{animation:hsH .4s ease 1.5s both}@keyframes hsI{from{opacity:0;translate:0 8px}to{opacity:1;translate:0 0}}
.hs .lb{display:block;margin-top:5px;font-size:19px;font-weight:700;line-height:1.15;word-break:keep-all}
.hs .bb{display:inline-block;margin-top:5px;padding:7px 14px;border:1.6px solid #6E4B33;border-radius:16px;background:#FFFBF3;font-size:18px;font-weight:700;line-height:1.2;word-break:keep-all}
.mp-sheet.mp-sheet.mp-sheet.mp-sheet .hs .go.go{padding:0 22px!important;border-radius:999px!important;background:#F4D36B!important;font-size:25px!important;font-weight:700!important;line-height:1.1;white-space:nowrap}
body:has(.hs) #jr-ui .jrt{scale:.86}@media (max-height:700px){body:has(.hs) #jr-ui .jrt{scale:.62}}
@media (prefers-reduced-motion:reduce){.hs *{animation:none!important}}`;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* 강의 조각: 밝고 얇게(무거운 검은 판 · 자물쇠는 쓰지 않기로 함) */
  const PZ = 'M18 24H36C40 24 40 20 38 17C33 9 39 3 47 3S61 9 56 17C54 20 54 24 58 24H74Q84 24 84 34V50C84 54 88 54 91 52C99 47 105 53 105 61S99 75 91 70C88 68 84 68 84 72V87Q84 97 74 97H18Q8 97 8 87V34Q8 24 18 24Z';
  /* 12/29 17:28 사장님: 조각 모양이 다 다르게 + 학생 화면 퍼즐과 비슷하게. 강마다 이음매 둘의 [방향(1 오른쪽으로 볼록 · -1 왼쪽으로 볼록), 높이].
     학생 공간 site/me/src/js/19-class-enter.js의 CRJ와 같은 값으로 두기. 그림 jr-l-강-조각.webp는 학생 화면의 hero-LH-강.webp에서 자름(tools/map_pieces.py). 새 강의가 나오면 둘 다 더하기 */
  const JN = { '1': [[1, .42], [1, .34], [-1, .4]], '2': [[-1, .36], [1, .44], [1, .34]], '3': [[1, .34], [-1, .42], [1, .42]], '4': [[-1, .44], [-1, .34], [-1, .34]] };
  /* 조각 1 = 오른쪽 0 · 아래 1, 조각 2 = 왼쪽 0 · 오른쪽 1 · 아래 2, 조각 3 = 왼쪽 1 · 위 2 → 열두 조각의 들고 나는 곳이 모두 다름(컴퓨터 퍼즐의 옆 이음매 + 휴대폰 퍼즐의 위아래 이음매) */
  const cut = (id) => { const [c, n] = String(id || '').split('-'), J = JN[c]; if (!J) return null; const w = 84, h = 76, R = 8.5, r = 7, S = { 1: [0, J[0], J[1], 0], 2: [0, J[1], J[2], J[0]], 3: [J[2], 0, 0, J[1]] }[n];
    const e = (k, L, back) => { const t = S[k]; if (!t) return ''; const q = back ? -R : R, D = R * t[0], P = (a, b) => { const x = (k % 2 ? (k === 1 ? w : 0) : 0) + (k % 2 ? D * a : L * t[1] + q * b), y = k % 2 ? L * t[1] + q * b : (k === 2 ? h : 0) + D * a; return x.toFixed(1) + ' ' + y.toFixed(1); }; return `L${P(0, -.9)}C${P(.1, -.45)} ${P(.45, -.95)} ${P(.95, -.85)}C${P(1.75, -.6)} ${P(1.75, .6)} ${P(.95, .85)}C${P(.45, .95)} ${P(.1, .45)} ${P(0, .9)}`; };
    const o = (k, s) => S[k] && S[k][0] === s ? 15 : 0, a = -o(3, -1), t = -o(0, -1), b = w + o(1, 1), d = h + o(2, 1);
    return { d: `M${r} 0${e(0, w)}H${w - r}Q${w} 0 ${w} ${r}${e(1, h)}V${h - r}Q${w} ${h} ${w - r} ${h}${e(2, w, 1)}H${r}Q0 ${h} 0 ${h - r}${e(3, h, 1)}V${r}Q0 0 ${r} 0Z`, vb: `${a - 5} ${t - 5} ${b - a + 10} ${d - t + 10}` }; };
  let uid = 0; /* p: 0 회색 · 1 색 · 2 회색 위에 색을 겹침(딱 칠해지는 모습), big: 1 크게 · 2 위에 작게, id: 에피소드 번호(그 강의 조각 모양 · 그림. 아직 안 만든 강은 율미 얼굴 조각), fx: 몸통 크기를 맞추고 볼록한 곳은 밖으로(맵 카드) */ const piece = (p, big, blank, np, id, fx) => { const k = 'hz' + (++uid), C = cut(id), Z = C ? C.d : PZ, vb = !C ? '0 0 110 100' : fx ? '-5 -5 94 86' : C.vb, im = C ? `<image href="${M('jr-l-' + id)}" x="-18" y="-18" width="120" height="112" preserveAspectRatio="xMidYMid slice"/>` : `<image href="${M('hs-yoolmi')}" x="0" y="0" width="108" height="100" preserveAspectRatio="xMidYMid slice"/>`; return `<svg class="pz" viewBox="${vb}" aria-hidden="true"><defs><clipPath id="${k}"><path d="${Z}"/></clipPath></defs><path d="${Z}" fill="none" stroke="#8A766B" stroke-width="${big ? 7 : 9}" stroke-linejoin="round"/><path d="${Z}" fill="#FFFBF3" stroke="#FFFBF3" stroke-width="${big ? 5 : 5.4}" stroke-linejoin="round"/>${blank ? `<path class="bk" d="${Z}"/>` : `<g clip-path="url(#${k})">${p !== 1 ? `<g style="filter:grayscale(1) contrast(.55) brightness(1.35)">${im}</g>` : ''}${p ? `<g class="cl">${im}</g>` : ''}</g>`}${big && !np ? `<g class="py" transform="translate(${C ? '72 66' : '80 86'}) scale(${big === 2 ? 1.45 : 1})"><circle r="13" fill="#FFFBF3" stroke="#6E4B33" stroke-width="1.3"/><path d="M-3.5 -6.500v13l10.500-6.500z" fill="#5B3A24" stroke="#5B3A24" stroke-width="1.400" stroke-linejoin="round"/></g>` : ''}</svg>`; };
  const box = (x, y, w, h) => `left:${x - w / 2}px!important;top:${y}px!important;width:${w}px!important;height:${h}px!important`;
  function geo(el) { /* 제목 아래 ~ 토순이 귀 위. 태블릿은 화면이 커져 있어 비율로 되돌림 */
    const r = el.getBoundingClientRect(), k = r.width / (el.offsetWidth || 1) || 1, sh = el.closest('.mp-sheet'), y = (v) => (v - r.top) / k;
    const t = [...D.querySelectorAll('#jr-ui .jrt')].map((e) => e.getBoundingClientRect()).filter((e) => e.height > 0)[0];
    const ti = sh && sh.children[2] ? y(sh.children[2].getBoundingClientRect().bottom) : 115;
    return { w: Math.min(sh ? sh.offsetWidth : el.offsetWidth, 520), cx: el.offsetWidth / 2, a: ti + 10, b: t ? y(t.top) - 6 : el.offsetHeight * .62 };
  }
  function fig(b, h, v, w) { /* 상자 안에 주인공 넣기 */
    const f = b.querySelector('.fg'); if (h.fl) { const X = W.HLTrek && W.HLTrek.flower, u = X ? 'data:image/svg+xml,' + encodeURIComponent(X(v === 2, v !== 2).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')) : M('hs-yoolmi'); f.innerHTML = `<span style="display:flex;align-items:flex-end;justify-content:center;height:100%">${[.86, 1, .8].map((k) => `<img src="${u}" alt="" style="width:${k * 52}%!important;flex:none;margin:0 ${-9.500 * k}%">`).join('')}</span>`; return null; }
    if (h.svg) { const u = ((W.HLTrek || {}).svg || {})[h.svg[v === 2 ? 1 : 0]] || ''; f.innerHTML = `<img src="data:image/svg+xml,${encodeURIComponent(u.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'))}" alt="">`; return null; }
    if (!h.act) { const n = h.img[v === 2 ? 1 : 0] || h.img[0]; f.innerHTML = `<img src="${n[0] === '_' ? n : M(n)}" alt=""${h.dim && v !== 2 ? ' style="filter:saturate(.3) brightness(1.2)"' : ''}>` + (h.tx ? `<span class="tt" style="left:${h.tx[2]}%;top:${h.tx[3]}%;font-size:${w * h.tx[4]}px!important">${h.tx[v === 2 ? 1 : 0]}</span>` : ''); return null; }
    const a = W.HLAct && W.HLAct.make(f, h.act, h.pose[v]); if (a) a.play(h.pose[v]); return a;
  }
  function draw(el, d) {
    if (!D.getElementById('hs-css')) { const s = D.createElement('style'); s.id = 'hs-css'; s.textContent = CSS; D.head.appendChild(s); }
    el.__d = d; el.classList.add('hs');
    const G = geo(el); if (!(G.b - G.a > 60)) return;
    const sig = JSON.stringify([d.i, d.it.map((x) => [x.v, x.nw, x.t]), d.lec, d.nx && d.nx.t, Object.values(G).map(Math.round)]); if (el.__s === sig) return; el.__s = sig;
    /* 챕터를 누르면 강의 · 버튼 다음에 친구들이 하나씩 튀어나옴(12/29 16:54 사장님). 강의를 막 보고 온 때는 그 모션이 먼저 */
    if (!el.__en) { el.__en = Date.now(); if (!d.it.some((x) => x.nw)) { el.classList.add('en'); setTimeout(() => el.classList.remove('en'), 2600); } }
    const T = d.it[d.i], h = H[T.key], A = G.b - G.a, fh0 = Math.min(A * (A < 300 ? .45 : .55), 236), ar = arOf(h, T.v), fw = Math.min(fh0 * ar, G.w * (ar < .95 ? .4 : .5)), fh = fw / ar, fy = G.b - fh - (fh0 - fh) * .3;
    const bh = A < 300 ? 42 : 50, ph = Math.max(60, Math.min(A - bh - 84, 210)), y0 = G.a + Math.max(0, (A - ph - bh - 84) * .45);
    const by = fy - 12 - bh, sp = Math.max(40, Math.min(by - 8 - G.a, 96)), sy = G.a + Math.max(0, (by - 8 - G.a - sp) * .6);
    let s = '';
    if (T.v === 1) { const R = Math.min(G.w * .56, fh0 * 1.15), y = fy + fh / 2; s += `<div class="rc" style="left:${G.cx - G.w / 2}px;right:auto;width:${G.w}px;height:${G.b}px"><svg class="ry ${T.nw ? 'nw' : ''}" style="${box(G.w / 2, y - R, R * 2, R * 2)}" viewBox="-100 -100 200 200" aria-hidden="true"><defs><radialGradient id="hsg" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="100"><stop offset="0" stop-color="#FFF6C9" stop-opacity=".95"/><stop offset="1" stop-color="#FFF0AE" stop-opacity="0"/></radialGradient></defs><circle r="82" fill="url(#hsg)"/><g>${[...Array(12)].map((_, i) => `<path d="M0 0L-9 -100L9 -100Z" fill="url(#hsg)" transform="rotate(${i * 30})"/>`).join('')}</g></svg></div>`; }
    let n = 0; d.it.forEach((x, i) => { if (i === d.i) return; const w = Math.min(G.w * .2, 84) * (arOf(H[x.key], x.v) < .95 ? .72 : 1), hh = w / arOf(H[x.key], x.v), X = G.cx + (n++ ? 1 : -1) * G.w * .385; s += `<button type="button" class="hb sd" data-i="${i}" aria-label="${esc(x.a)}" style="${box(X, G.b - fh0 * .52 - hh * .5, w, hh)}"><span class="fg"></span></button>`; });
    s += `<button type="button" class="hb mn ${T.nw === 1 ? 'nw' : T.nw ? 'nw2' : T.v === 1 ? 'on' : ''}" data-hero="1" aria-label="${esc(T.a)}" style="${box(G.cx, fy, fw, fh)}"><span class="fg"></span></button>`;
    const L = d.lec || {}, tag = L.href ? `a href="${esc(L.href)}" target="_blank" rel="noopener"` : 'button type="button"', end = L.href ? 'a' : 'button';
    const nw = T.nw === 1, at = `style="left:50%;transform:translateX(-50%);top:${by}px;height:${bh}px!important;line-height:${bh}px"`, wk = cut(T.key) ? 1.22 : 1.1, w = sp * wk;
    /* 강의: 다 봤으면 색이 된 조각만, 아직이면 회색 조각 옆에 이름과 시간 */
    if (d.lec) /* 12/30: 씨앗 강의가 없는 학생(새싹부터 시작)에게는 강의 조각을 안 보임 */ s += L.dn ? `<${tag} class="hb hs-lc ${nw ? 'hd' : ''}" aria-label="${esc(L.a)}" style="${box(G.cx + sp * .05, sy, w, sp)}">${piece(1, 2, 0, !L.href, T.key)}</${end}>`
      : `<${tag} class="hb hs-lc wt" aria-label="${esc(L.a)}" style="left:${G.cx}px!important;top:${sy}px!important;height:${sp}px!important;max-width:${G.w - 28}px"><span class="wp" style="width:${w}px">${piece(0, 2, 0, !L.href, T.key)}</span><span class="tx"><span class="lb">${esc(L.t)}</span><span class="sm">${esc(L.st)}</span></span></${end}>`;
    if (T.v === 2) { if (d.nx) s += `<button type="button" class="hb go nx" ${at}>${esc(d.nx.t)}</button>`; } else s += `<button type="button" class="hb go ${nw ? 'in' : ''}" data-hero="1" ${at}>${esc(T.t)}${esc(d.go)}</button>`;
    if (nw) s += `<div class="gh" style="${box(G.cx + ph * .015, y0, ph * wk, ph)};--dx:${sp * .035 + (ph - sp) * wk / 2}px;--dy:${sy - y0}px;--k:${sp / ph}">${piece(2, 1, 0, !L.href, T.key)}<i></i></div>`;
    el.innerHTML = s;
    el.querySelectorAll('.sd').forEach((b) => { const i = +b.dataset.i; fig(b, H[d.it[i].key], d.it[i].v, b.offsetWidth); b.onclick = () => el.__d.sel(i); });
    const mn = el.querySelector('.mn'), ac = mn && fig(mn, h, T.v, fw);
    if (T.nw) { const a1 = T.nw === 1, sfx = (n) => { try { W.parent.__hlSfx && W.parent.__hlSfx(n); } catch (e) {} }; if (ac && a1) ac.play('stand'); setTimeout(() => { if (mn.isConnected) sfx('pop'); }, a1 ? 700 : 350); if (ac) setTimeout(() => { if (mn.isConnected) ac.play(a1 ? 'jump' : 'joy'); }, a1 ? 2450 : 500); }
    el.querySelectorAll('[data-hero]').forEach((b) => { b.onclick = () => el.__d.hero(); });
    const lc = el.querySelector('.hs-lc'); if (lc) lc.onclick = () => el.__d.lecGo();
    const nx = el.querySelector('.nx'); if (nx) nx.onclick = () => el.__d.sel(el.__d.nx.i);
  }
  W.addEventListener('resize', () => { const e = D.querySelector('.hs'); if (e && e.__d) requestAnimationFrame(() => draw(e, e.__d)); });
  W.HLHero = { draw, has: (id) => !!H[id], H, fig, arOf,
    /* 맵의 챕터 카드(12/29 17:23 사장님, 시안 1 '카드에 조각 셋'): 강의 조각(안 봤으면 회색) + 에피소드 친구 배지(안 했으면 그림자). 배지 그림 jr-f-번호.webp는 tools/map_badges.js가 만듦 */
    pair: (id, seen, done) => `<span class="lp1${done ? ' ok' : ''}">${piece(seen ? 1 : 0, 0, 0, 1, id, 1)}<em style="--b:url(${M('jr-f-' + id)})"></em></span>` };
})();
