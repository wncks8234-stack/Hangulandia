/* 이어지는 동작 그림으로 움직이는 친구들 (2026-12-27 사장님: "딱딱 끊어지지 않게, 진짜 자연스럽게"). 쓰는 곳: trek.js
   HLAct.make(상자, 'tos') → { play(동작), talk(ms), stop() }   그림 만들기: art/act/cut.py (한 줄 8칸, assets/media/act-*.webp)
   상자는 서 있는 몸의 크기. 그림은 상자보다 넓게 그려져 팔 · 날개가 잘리지 않음.
   자세가 바뀔 때는 앞 그림이 0.13초 동안 옅어지며 겹쳐짐(딱 바뀌지 않게). 눈 깜빡임 · 말할 때 입은 바로 바뀜 */
(() => {
  'use strict';
  const D = document, W = window;
  const ATLAS = {"tos": [1.5061, 1.9224, 0.2531, 0.0122, 1.8163, 3, 4], "fox": [1.1953, 1.4688, 0.1016, 0.0117, 1.332, 4], "el": [1.2981, 1.3509, 0.0642, 0.0113, 1.2566, 5], "bird": [1.3594, 1.3274, 0.1851, 0.0107, 1.2989, 1], "mag": [1.6185, 1.4498, 0.245, 0.012, 1.261, 1], "hen": [1.2572, 1.4348, 0.2246, 0.0109, 1.3841, 3], "ex": [1.1559, 1.6046, 0.1445, 0.0114, 1.5817, 1], "deer": [1.2073, 1.5491, 0.1309, 0.0109, 1.4836, 4], "sq": [1.2508, 1.3158, 0.1796, 0.0093, 1.2755, 4], "owl": [1.359, 1.5018, 0.2051, 0.011, 1.4322, 4], "blue": [1.3867, 1.5781, 0.1836, 0.0195, 1.5469, 2], "bear": [1.3672, 1.4, 0.1934, 0.0098, 1.3705, 4], "neo": [1.0801, 1.273, 0.0653, 0.0089, 1.2552, 2], "goat": [1.2413, 1.4444, 0.2063, 0.0095, 1.381, 4], "maru": [1.2778, 1.4537, 0.1049, 0.0093, 1.3117, 3], "flo": [1.0307, 1.7778, 0.0115, 0.0115, 1.751, 1], "ferry": [1.0757, 1.5822, 0.0362, 0.0099, 1.5362, 1], "kid": [1.1862, 1.8826, 0.0972, 0.0121, 1.8219, 2], "gate": [1.0789, 1.7097, 0.0502, 0.0108, 1.6846, 2], "lamp": [1.5965, 2.1316, 0.5044, 0.0132, 2.0833, 1], "baby": [1.0532, 1.103, 0.0133, 0.01, 1.0532, 1]};
  /* 자세: 칸 번호. t = 말할 때 입 모양, b = 깜빡일 때, seq = [칸, ms] 차례로(끝나면 then 자세로), hard = 칸 사이가 촘촘해 겹치지 않고 바로, loop = 되풀이, zz = 자는 숨, turn = 왼쪽 → 오른쪽으로 돌아서기 */
  const TALK = { t: [2, 3, 2, 0], b: 1 };
  const P = {
    tos: { stand: { f: 0, ...TALK }, point: { seq: [[20, 110], [4, 0]] }, half: { f: 20 }, think: { f: 5 }, oh: { f: 6 }, joy: { f: 7 }, map: { f: 21 }, eat: { f: 22 }, wave: { loop: [[23, 300], [20, 260]] }, jump: { seq: [[16, 170], [17, 120], [18, 230], [19, 150]], up: 1, then: 'stand' }, walk: [8, 9, 10, 11, 12, 13, 14, 15],
      /* 새싹부터: 둘째 그림(24칸부터) */ climb: [24, 25, 26, 27, 28, 29, 30, 31], back: [40, 41, 42, 43, 44, 45, 46], hold: { f: 32 }, blow: { seq: [[32, 260], [33, 200], [34, 420], [35, 1100], [34, 260], [33, 180]], then: 'hold' }, hear: { f: 36 }, you: { f: 37 }, count: { f: 38 }, push: { f: 39 }, up: { f: 47 }, cold: { f: 48 }, mit: { f: 49 }, hat: { f: 50 }, boot: { f: 51 }, oops: { f: 52 }, umb: { f: 53 }, sit: { f: 54 }, read: { f: 55 } },
    deer: { stand: { f: 0, ...TALK }, shy: { f: 4 }, oh: { f: 5 }, give: { f: 6 }, joy: { f: 7 }, you: { f: 31 }, walk: [8, 9, 10, 11, 12, 13, 14, 15], climb: [16, 17, 18, 19, 20, 21, 22, 23], back: [24, 25, 26, 27, 28, 29, 30] },
    sq: { stand: { f: 0, ...TALK }, sad: { f: 4 }, look: { f: 5 }, ham: { loop: [[6, 300], [7, 260]] }, joy: { f: 31 }, walk: [8, 9, 10, 11, 12, 13, 14, 15], climb: [16, 17, 18, 19, 20, 21, 22, 23], back: [24, 25, 26, 27, 28, 29, 30] },
    owl: { stand: { f: 0, t: [3, 0], b: 1 }, doze: { f: 4 }, sleep: { f: 5, zz: 1 }, up: { f: 6 }, joy: { f: 7 }, yawn: { f: 31 }, walk: [8, 9, 10, 11, 12, 13, 14, 15], climb: [16, 17, 18, 19, 20, 21, 22, 23], back: [24, 25, 26, 27, 28, 29, 30] },
    blue: { stand: { f: 0, t: [2, 0], b: 1 }, sad: { f: 3 }, band: { f: 4 }, joy: { f: 5 }, fly: [8, 9, 10, 11], climb: [12, 13, 14, 15] },
    bear: { stand: { f: 0, t: [2, 0], b: 1 }, joy: { f: 3 }, back0: { f: 4 }, peek: { f: 5 }, sad: { f: 6 }, sit: { f: 7 }, push: { f: 31 }, walk: [8, 9, 10, 11, 12, 13, 14, 15], climb: [16, 17, 18, 19, 20, 21, 22, 23], back: [24, 25, 26, 27, 28, 29, 30] },
    neo: { stand: { f: 0, ...TALK }, wel: { f: 4 }, tray: { f: 5 }, bag: { f: 6 }, joy: { f: 7 }, walk: [8, 9, 10, 11, 12, 13, 14, 15] },
    goat: { stand: { f: 0, ...TALK }, come: { f: 4 }, apple: { f: 5 }, eat: { f: 6 }, joy: { f: 7 }, up: { f: 31 }, walk: [8, 9, 10, 11, 12, 13, 14, 15], climb: [16, 17, 18, 19, 20, 21, 22, 23], back: [24, 25, 26, 27, 28, 29, 30] },
    /* 꽃잎 */
    maru: { stand: { f: 0, ...TALK }, think: { f: 4 }, oh: { f: 5 }, sad: { f: 6 }, joy: { f: 7 }, duck: { f: 20 }, jump: { seq: [[20, 170], [21, 420], [20, 140]], up: 1, then: 'stand' }, pat: { loop: [[22, 420], [20, 380]] }, sit: { f: 23 }, turn: [16, 17, 18, 19], walk: [8, 9, 10, 11, 12, 13, 14, 15] },
    flo: { stand: { f: 0, ...TALK }, doze: { f: 4, zz: 1 }, rub: { f: 5 }, seed: { f: 6 }, joy: { f: 7 } },
    ferry: { stand: { f: 0, ...TALK }, sleep: { f: 4, zz: 1 }, lift: { f: 5 }, oar: { f: 6 }, box: { f: 7 }, joy: { f: 1 } },
    kid: { stand: { f: 0, ...TALK }, call: { f: 4 }, gig: { f: 5 }, peek: { f: 6 }, joy: { f: 7 }, walk: [8, 9, 10, 11, 12, 13, 14, 15] },
    gate: { stand: { f: 0, ...TALK }, hunt: { f: 4 }, oh: { f: 5 }, key: { f: 6 }, joy: { f: 7 }, walk: [8, 9, 10, 11, 12, 13, 14, 15] },
    lamp: { stand: { f: 0, ...TALK }, sleep: { f: 4, zz: 1 }, wake: { f: 5 }, lift: { f: 6 }, joy: { f: 7 } },
    baby: { stand: { f: 0, b: 1 }, cry: { loop: [[2, 460], [3, 420]] }, open: { f: 4 }, eat: { f: 5 }, joy: { loop: [[6, 380], [7, 420]] } },
    fox: { turn: [24, 25, 26, 27, 28, 29], stand: { f: 0, ...TALK }, sad: { f: 4 }, oh: { f: 5 }, point: { f: 6 }, joy: { f: 7 }, bowl: { f: 20 }, drink: { loop: [[21, 1500], [20, 1300]] }, note: { f: 23, t: [22, 23] }, jump: { seq: [[16, 170], [17, 120], [18, 230], [19, 150]], up: 1, then: 'stand' }, walk: [8, 9, 10, 11, 12, 13, 14, 15] },
    el: { stand: { f: 0, t: [2, 0], b: 1 }, joy: { f: 3 }, sleep: { f: 18, zz: 1 }, wake: { seq: [[18, 260], [19, 320], [20, 200], [21, 420], [22, 180], [23, 180], [24, 200], [25, 950], [26, 180], [27, 180], [28, 150], [29, 150], [30, 130], [31, 130], [32, 140], [33, 160]], hard: 1, then: 'stand' }, turn: [4, 5, 6, 7, 8, 9], walk: [10, 11, 12, 13, 14, 15, 16, 17] },
    bird: { stand: { f: 0, t: [1, 2, 1, 0], b: 3 }, fly: [4, 5, 6, 7] },
    mag: { stand: { f: 0, t: [1, 0], b: 2 }, joy: { f: 3 }, fly: [4, 5, 6, 7] },
    hen: { turn: [16, 17, 18, 19, 20, 21], stand: { f: 0, t: [1, 0] }, joy: { f: 2 }, sleep: { f: 3 }, crow: { seq: [[4, 420], [5, 220], [6, 1000], [7, 380]], then: 'joy' }, walk: [8, 9, 10, 11, 12, 13, 14, 15] },
    ex: { stand: { f: 0, ...TALK }, up: { seq: [[4, 130], [5, 420], [6, 260], [5, 380], [6, 700], [4, 130]], then: 'stand' }, invite: { seq: [[4, 130], [7, 0]] } }
  };
  const CSS = `.hla{position:relative;width:100%}.hla .bd{position:absolute;inset:0}.hla .v{position:absolute;background-repeat:no-repeat}.hla .v.o{transition:opacity .13s linear}
.hla .br{position:absolute;inset:0;transform-origin:50% 100%;animation:hlaB 3.2s ease-in-out infinite}.hla.mv .br{animation:none}.hla.zz .br{animation:hlaZ 3.8s ease-in-out infinite}@keyframes hlaZ{0%,100%{transform:none}45%{transform:scale(1.006,1.035)}}@keyframes hlaB{50%{transform:scaleY(1.014)}}
@media (prefers-reduced-motion:reduce){.hla .br{animation:none}}`;
  const calm = () => { try { return W.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const pre = {}; const has2 = (n) => ATLAS[n] && ATLAS[n][6]; const load = (n) => pre[n] || (pre[n] = new Promise((r) => { const m = new Image(); m.onload = m.onerror = () => { const f = () => r(m); if (m.decode) m.decode().then(f, f); else f(); }; m.src = `media/act-${n}.webp`; }));
  function make(box, name, first) { /* first = 처음 자세(서 있는 모습이 먼저 비치지 않게) */
    { const r = box.getRootNode(), h = r === D || !r.host ? D : r; if (!h.getElementById('hla-css')) { const s = D.createElement('style'); s.id = 'hla-css'; s.textContent = CSS; (h.head || h).appendChild(s); } }
    const [cw, ch, px, pb, h, rows, rows2] = ATLAS[name], N = P[name], e = D.createElement('div'); load(name);
    const v = () => `<div class="v" style="left:${-px * 100}%;width:${cw * 100}%;transform-origin:${(px + .5) / cw * 100}% 50%;bottom:${-pb / h * 100}%;height:${ch / h * 100}%;background-image:url(media/act-${name}.webp);background-size:800% ${rows * 100}%"></div>`;
    e.className = 'hla'; e.style.paddingBottom = h * 100 + '%'; e.innerHTML = `<div class="br"><div class="bd">${v()}${v()}</div></div>`; box.insertBefore(e, box.firstChild);
    const [A, B] = e.querySelectorAll('.v'), bd = e.querySelector('.bd'); let cur = -1, T = 0, bT = 0, tT = 0, fx = false, curX = false, pose = '', dead = false, talkEnd = 0;
    B.classList.add('o'); B.style.opacity = 0;
    const at = (el, i, x) => { el.style.transform = x ? 'scaleX(-1)' : ''; let r = Math.floor(i / 8), n = rows; const two = r >= rows; if (two) { r -= rows; n = rows2; } if (el.__2 !== two) { el.__2 = two; el.style.backgroundImage = `url(media/act-${name}${two ? '-2' : ''}.webp)`; el.style.backgroundSize = `800% ${n * 100}%`; } el.style.backgroundPosition = `${(i % 8) / 7 * 100}% ${n > 1 ? r / (n - 1) * 100 : 0}%`; };
    const show = (i, soft) => { if (i === cur && fx === curX) return; if (soft && cur >= 0 && !calm()) { B.classList.remove('o'); at(B, cur, curX); B.style.opacity = 1; void B.offsetWidth; B.classList.add('o'); B.style.opacity = 0; } else B.style.opacity = 0; at(A, i, fx); cur = i; curX = fx; };
    const off = () => { clearTimeout(T); clearTimeout(tT); talkEnd = 0; };
    const alive = () => !dead && (box.isConnected || !(dead = true));
    const rest = () => { const p = N[pose]; return p && p.f != null ? p.f : cur; };
    const blink = () => { clearTimeout(bT); bT = setTimeout(() => { if (!alive()) return; const p = N[pose]; if (p && p.b != null && cur === p.f && !talkEnd) { show(p.b); setTimeout(() => { if (cur === p.b) show(rest()); }, 130); } blink(); }, 2200 + Math.random() * 2800); };
    const R = {
      has: (k) => !!N[k], pose: () => pose, flip: (f) => { fx = !!f; },
      play(k) { const p = N[k]; if (!p) return Promise.resolve(); if (k === pose && p.f != null) return Promise.resolve(); off(); pose = k; e.classList.remove('mv'); if (!p.zz && e.classList.contains('zz') && !calm()) { const b = e.firstChild, t = getComputedStyle(b).transform; e.classList.remove('zz'); b.animate([{ transform: t }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); } else e.classList.toggle('zz', !!p.zz);
        if (p.f != null) { show(p.f, true); return Promise.resolve(); }
        const L = p.seq || p.loop; return new Promise((done) => { let i = 0; const step = () => { if (!alive()) return; if (i >= L.length) { if (p.loop) i = 0; else { if (p.then) { pose = p.then; const q = N[p.then]; show(q.f, !(p.up || p.hard)); } return done(); } } const [f, ms] = L[i++]; show(f, !(p.up || p.hard) || i === 1);
            if (p.up && i === 2 && !calm()) bd.animate([{ translate: '0 0' }, { translate: '0 -11%', offset: .5, easing: 'cubic-bezier(.4,0,.8,.5)' }, { translate: '0 0' }], { duration: 400, easing: 'cubic-bezier(.2,.6,.6,1)' });
            if (!ms && !p.loop) return done(); T = setTimeout(step, calm() ? Math.min(ms, 300) : ms); }; step(); if (p.loop) done(); }); },
      /* 말하기: 지금 자세에 입 모양이 있으면 입이 움직임 */
      talk(ms) { const p = N[pose]; if (!p || !p.t) return; clearTimeout(tT); talkEnd = Date.now() + ms; let i = 0; const m = () => { if (!alive() || !talkEnd) return; if (Date.now() > talkEnd) { talkEnd = 0; show(rest()); return; } show(p.t[i++ % p.t.length]); tT = setTimeout(m, 105 + Math.random() * 70); }; m(); },
      /* 걷기 · 날기: 움직인 거리만큼 다음 칸으로(발이 미끄러지지 않게) */
      step(t) { const L = N.walk || N.fly; if (pose !== 'go') { const tn = pose === 'turn'; off(); pose = 'go'; e.classList.add('mv'); show(L[Math.floor(t) % L.length], !tn); } else show(L[Math.floor(t) % L.length]); },
      /* 왼쪽을 보고 서 있다가 오른쪽으로 걷기 전에 몸을 돌림 */
      turn() { const L = N.turn; if (!L || calm() || pose === 'go') return Promise.resolve(); off(); pose = 'turn'; e.classList.remove('zz'); return new Promise((r) => { let i = 0; const m = () => { if (!alive()) return; if (i >= L.length) return r(); show(L[i++]); T = setTimeout(m, 72); }; m(); }); },
      /* 뒤로 돌아서기 · 앞으로 돌아오기 · 계단 오르기(뒷모습) */
      back(rev) { const L = (N.back || []).slice(); if (rev) L.reverse(); if (!L.length || calm()) { return Promise.resolve(); } off(); pose = 'back'; e.classList.remove('zz'); return new Promise((r) => { let i = 0; const m = () => { if (!alive()) return; if (i >= L.length) { if (rev) R.play('stand'); return r(); } show(L[i++]); T = setTimeout(m, 85); }; m(); }); },
      climb(t) { const L = N.climb; if (!L) return; if (pose !== 'climb') { off(); pose = 'climb'; e.classList.add('mv'); } show(L[Math.floor(t) % 8]); },
      flies: () => !N.walk, off() { dead = true; off(); clearTimeout(bT); }
    };
    R.play(first || 'stand'); blink(); return R;
  }
  W.HLAct = { make: make, load: load, two: has2, has: (n) => !!ATLAS[n], ar: (n) => 1 / ATLAS[n][4] /* 가로 / 세로 */ };
})();
