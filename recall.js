/* 어제 것 떠올리기 + 하루 한 번 멈춤 + 다시 만나기 (사장님 확정 2026-12-27, 쓰는 곳: Main · Mapa)
   HLRecall.ready()          : 떠올릴 것이 있으면 { n, last } (n = 문제 수, last = 어제가 아니라 더 전에 배운 것)
   HLRecall.say(ai, ko, r)   : AI 창에 넣을 [제목, 아래 줄]
   HLRecall.open(opt)        : 문제 화면. opt = { ko, onGo(할 일로 가기), onEnd() }
   HLRecall.pause(id, opt)   : 새 비법책을 펼치기 전에 부름. 멈춤을 띄웠으면 true (opt = { ko, cls, go(그대로 펼치기), again(책) })
   HLRecall.meet(c, n)       : 그 챕터의 다시 만나기 { need, left, can, wait(며칠 뒤), lock(강의가 남음) }. left가 0이면 물을 줄 수 있음
                               챕터마다 한 번(12/27 12:54 율미), 다 배운 다음 날. 5문제 중 4개. 세 번 이어서 못 넘기면 헷갈린 것만 보고 통과(이용 기간이 엿새 안 남으면 한 번. 12/31 기간이 짧아져 열흘 → 엿새)
                               강의를 사지 않은 레벨과 이용 기간이 엿새 안 남은 학생은 그날 바로, 전부터 배우던 챕터는 없음
   배운 날: yoolmi-lrn {책: 날}, 떠올리기: yoolmi-rcl {d, n, ok, q(최근 문제)}, 틀린 문제: yoolmi-rcq {문제: 날}, 멈춤: yoolmi-pau {d, no, q}
   다시 만나기: yoolmi-mt { LH1: {p, d(통과한 날), t(해 본 날), f(이어서 못 넘긴 횟수), q(만난 문제), m(헷갈린 문제)}, old: [전부터 배우던 챕터] }
   문제는 비법책에서 나온 고르기 문제만(data-recall.js, 필요할 때 받음). 한 번 놓친 문제는 끝에 한 번 더 나온다. */
(function () {
  'use strict';
  const W = window, D = document, LS = W.localStorage;
  const get = (k, d) => { try { const v = JSON.parse(LS.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const put = (k, v) => { try { LS.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const today = () => { const z = W.__hlD(); return Math.round(Date.UTC(z.getUTCFullYear(), z.getUTCMonth(), z.getUTCDate()) / 86400000); };
  const mix = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const late = () => { const z = W.__hlD(); return LS.getItem('yoolmi-hp-late') === String(z.getUTCFullYear() * 10000 + (z.getUTCMonth() + 1) * 100 + z.getUTCDate()); };

  /* 배운 날: 새로 다 읽은 비법책을 오늘로 적음. 이 기능이 생기기 전에 읽은 책은 어제로 */
  const BK = { LH: [['cons', 'vow', 'make'], ['dcons', 'cvow', 'make2'], ['bat', 'gyeop', 'brule'], ['sim4', 'sign4', 'word4']], SS: [], GE: [] };
  ['SS', 'GE'].forEach((c) => { for (let n = 1; n <= 8; n++) BK[c].push(['a', 'b', 'c'].map((x) => c.toLowerCase() + n + x)); });
  let fresh = false; /* 처음 온 학생(읽은 책 없음). 로그인 전 새 휴대폰이 빈 기록으로 서버 기록을 덮지 않게, 저장은 동기화 뒤나 첫 책부터 */
  function learned() {
    const old = get('yoolmi-lrn', null), L = old || {}, day = today(); let ch = false;
    for (let i = 0; i < LS.length; i++) {
      const m = /^yoolmi-book-([a-z0-9]+)$/.exec(LS.key(i) || '');
      if (m && !/^story/.test(m[1]) && !L[m[1]] && LS.getItem(m[0]) === '1') { L[m[1]] = old || fresh ? day : day - 1; ch = true; }
    }
    if (!old && !fresh) {
      if (ch) put('yoolmi-mt', { old: [].concat(...Object.keys(BK).map((c) => BK[c].map((b, i) => (b.some((k) => L[k]) ? c + (i + 1) : '')).filter(Boolean))) });
      else fresh = true;
    }
    if (ch || (!old && LS.getItem('hl-sync-ts'))) put('yoolmi-lrn', L);
    return L;
  }

  /* 문제를 받음. 받은 뒤(못 받아도) cb를 부르고, 받았으면 화면에 알림(hl-recall) */
  let wait = null;
  function load(cb) {
    if (W.HL_RECALL) { if (cb) cb(); return; }
    if (wait) { if (cb) wait.push(cb); return; } wait = cb ? [cb] : [];
    const s = D.createElement('script'), end = () => { const w = wait; wait = null; w.forEach((f) => f()); };
    s.src = 'data-recall.js'; s.onerror = () => { s.remove(); end(); };
    s.onload = () => { end(); D.dispatchEvent(new Event('hl-recall')); };
    D.head.appendChild(s);
  }

  /* 책 차례대로 문제 n개: 놓쳤던 것 → 처음 보는 것 → 떠올린 지 오래된 것, 묻는 말이 겹치지 않게. old = 최근에 떠올린 문제 */
  function pick(books, n, old) {
    const Q = W.HL_RECALL || [], miss = get('yoolmi-rcq', {}), out = [], ask = {}, O = old || [], rank = (q) => { const k = O.lastIndexOf(q.i); return miss[q.i] && k < O.length - n ? 0 : k < 0 ? 1 : 2 + k; };
    books.forEach((g) => {
      const c = mix(Q.filter((q) => g.indexOf(q.b) >= 0)).sort((a, b) => rank(a) - rank(b));
      [1, 0].forEach((fresh) => c.forEach((q) => {
        if (out.length >= n || out.indexOf(q) >= 0 || (fresh && (rank(q) > 1 || ask[q.a[0]] && !miss[q.i]))) return;
        ask[q.a[0]] = 1; out.push(q);
      }));
    });
    return out;
  }

  const NEED = 5, ends = () => get('hl-ends', {}) || {};
  function meet(c, n) {
    const b = (BK[c] || [])[n - 1] || [], M = get('yoolmi-mt', {}) || {}, r = M[c + n] || {}, day = today(), L = learned(), E = ends();
    const own = !Object.keys(E).length || !!E[c], end = E[c] ? Math.round((Date.parse(E[c] + 'T00:00:00Z')) / 86400000) - day : 99;
    const need = LS.getItem('yoolmi-qwater-' + c + '-w' + n) === '1' || W.__fin(c) || (M.old || []).indexOf(c + n) >= 0 ? 0 : 1;
    const left = need && !r.p ? 1 : 0, lock = !b.every((k) => LS.getItem('yoolmi-book-' + k) === '1');
    let at = lock ? 0 : Math.max(...b.map((k) => L[k] || 0)) + (own && end > 6 ? 1 : 0);
    if (r.t && r.t >= at) at = r.t + (end > 3 ? 1 : 0); /* 끝나기 사흘 안에는 그날 바로 다시 */
    return { c: c, n: n, need: need, left: left, lock: lock, wait: Math.max(0, at - day), soon: end <= 3, can: left > 0 && !lock && at <= day, easy: (r.f || 0) >= (end <= 6 ? 1 : 3) && (r.m || []).length > 0 };
  }
  /* 오늘 홈에서 권할 것 하나: 다시 만나기가 있으면 그것, 없으면 어제 것 떠올리기 */
  function ready(c) {
    if (c) for (let n = 1; n <= (BK[c] || []).length; n++) { const m = meet(c, n); if (!m.can) continue; if (!W.HL_RECALL) { load(); return null; } const q = meetQ(m); if (q.length) return Object.assign(m, { meet: true, q: q, n: q.length, ch: n }); }
    const L = learned(), day = today(), R = get('yoolmi-rcl', {});
    const past = Object.keys(L).filter((k) => L[k] < day);
    if (!past.length || R.d === day) return null;
    if (!W.HL_RECALL) { load(); return null; }
    const last = Math.max(...past.map((k) => L[k])), slow = (get('yoolmi-tune', {}) || {}).st === 0;
    /* 어제 배웠으면 어제 것부터(하나는 전에 배운 것), 새로 배운 것이 없는 날은 지금까지 배운 책에서 골고루 */
    const N = slow ? 5 : 3, old = R.q || [], was = past.filter((k) => L[k] !== last), lately = last === day - 1;
    const q = lately ? pick([past.filter((k) => L[k] === last)], was.length ? N - 1 : N, old) : [];
    mix(lately && was.length ? was : past).concat(mix(past), mix(past)).forEach((k) => { if (q.length < N) { const z = pick([[k]], 9, old).filter((x) => q.indexOf(x) < 0 && old.slice(-N * 2).indexOf(x.i) < 0)[0]; if (z) q.push(z); } });
    if (q.length < N) pick([past], N * 3, old).forEach((x) => { if (q.length < N && q.indexOf(x) < 0) q.push(x); });
    return q.length ? { n: q.length, q: q, last: last < day - 1 } : null;
  }
  /* 헷갈렸던 것 셋까지 + 세 책에서 골고루. 못 넘긴 다음 날에는 다른 문제 */
  function meetQ(m) {
    const Q = W.HL_RECALL, b = BK[m.c][m.n - 1], r = (get('yoolmi-mt', {}) || {})[m.c + m.n] || {}, miss = get('yoolmi-rcq', {});
    if (m.easy) { const e = Q.filter((q) => r.m.indexOf(q.i) >= 0).slice(0, NEED); if (e.length) return e; }
    const all = mix(Q.filter((q) => b.indexOf(q.b) >= 0)), seen = r.q || [], out = all.filter((q) => miss[q.i]).slice(0, 3);
    const add = (L) => L.forEach((q) => { if (out.length < NEED && out.indexOf(q) < 0) out.push(q); });
    [0, 1].forEach((again) => { const L = b.map((k) => all.filter((q) => q.b === k && (seen.indexOf(q.i) >= 0) === !!again)); for (let i = 0; i < 9; i++) add(L.map((x) => x[i]).filter(Boolean)); });
    return mix(out);
  }

  const SAY = {
    ai_star: [['{w} 배운 것, 아직 기억나요?', '{n}문제로 가볍게 떠올려 봐요.'], ['¿Recuerdas lo {w}?', 'Lo repasamos con {n} preguntas.']],
    ai_bubble: [['퐁! {w} 배운 거 기억나?', '{n}문제만 톡톡 떠올려 보자!'], ['¡Pop! ¿Recuerdas lo {w}?', '¡{n} preguntas y listo!']],
    ai_firefly: [['{w} 배운 것, 아직 빛나나요?', '{n}문제로 조용히 밝혀 봐요.'], ['¿Aún brilla lo {w}?', 'Enciéndelo con {n} preguntas.']],
    ai_ink: [['{w} 익힌 것을 기억하시오?', '{n}문제로 되새겨 보시오.'], ['¿Recuerda lo {w}?', 'Repáselo con {n} preguntas.']],
  };
  const SAYM = {
    ai_star: [['챕터 {c}, 다시 만나는 날이에요!', '{n}문제로 얼마나 기억나는지 봐요.'], ['¡Hoy vuelve el capítulo {c}!', 'Veamos qué recuerdas: {n} preguntas.']],
    ai_bubble: [['퐁! 챕터 {c}, 다시 만나는 날!', '{n}문제만 톡톡 풀어 보자!'], ['¡Pop! ¡Vuelve el capítulo {c}!', '¡{n} preguntas y listo!']],
    ai_firefly: [['챕터 {c}, 다시 반짝여요', '{n}문제로 천천히 떠올려 봐요.'], ['El capítulo {c} vuelve a brillar', 'Recuérdalo con calma: {n} preguntas.']],
    ai_ink: [['챕터 {c}, 다시 만날 때가 되었소', '{n}문제로 되새겨 보시오.'], ['Hoy vuelve el capítulo {c}', 'Repáselo con {n} preguntas.']],
  };
  const one = (s, n) => (n === 1 ? s.replace('1 preguntas', '1 pregunta') : s);
  function say(ai, ko, r) {
    if (r.meet) return (SAYM[ai] || SAYM.ai_star)[ko ? 0 : 1].map((s) => one(s.replace('{n}', r.n).replace('{c}', r.ch), r.n));
    const w = ko ? (r.last ? '지난번' : '어제') : (r.last ? 'de la última vez' : 'de ayer');
    return (SAY[ai] || SAY.ai_star)[ko ? 0 : 1].map((s) => one(s.replace('{w}', w).replace('{n}', r.n), r.n));
  }
  const label = (ko, r) => (r.meet ? (ko ? '다시 만나기 ' + r.n + '문제' : one('Reencuentro: ' + r.n + ' preguntas', r.n)) : ko ? (r.last ? '지난번 것' : '어제 것') + ' 떠올리기 ' + r.n + '문제' : one('Recordar: ' + r.n + ' preguntas', r.n));

  /* ---------- 화면 ----------
     홈에서는 지금 내 정원과 내 식물이, 맵에서는 탐험 토순이가 묻는다. 둘 다 반말. */
  const CSS = '#hl-rcl{position:fixed;inset:0;z-index:2147482500;box-sizing:border-box;display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top,0px) + 12px) 20px calc(env(safe-area-inset-bottom,0px) + 20px);background:#FDF3DF 50% 100%/cover no-repeat;color:#3F3129;font-family:"Yoolmi Hand",Fredoka,"Noto Sans KR",sans-serif;opacity:0;transition:opacity .3s ease;overflow-y:auto}'
    + '#hl-rcl.on{opacity:1}#hl-rcl button{font-family:inherit;color:inherit;cursor:pointer;box-shadow:none;-webkit-tap-highlight-color:transparent}'
    + '#hl-rcl .top{display:flex;align-items:center;justify-content:space-between;height:44px;flex:none}'
    + '#hl-rcl .x{width:44px;height:44px;margin-left:-10px;border:0;background:none;display:flex;align-items:center;justify-content:center}'
    + '#hl-rcl .dots{display:flex;gap:8px}#hl-rcl .dots i{width:14px;height:14px;border-radius:50%;box-sizing:border-box;border:1.6px solid #8A766B;background:rgba(255,251,243,.7)}'
    + '#hl-rcl .dots i.ok{border-color:#D99A1E;background:#FFD35C}#hl-rcl .dots i.pop{animation:rcPop .45s cubic-bezier(.3,1.6,.5,1)}@keyframes rcPop{0%{transform:scale(.4)}100%{transform:none}}'
    + '#hl-rcl .body{flex:1;display:flex;flex-direction:column;min-height:0}'
    + '#hl-rcl .bub{position:relative;flex:none;margin:auto auto 0;width:100%;max-width:420px;box-sizing:border-box;min-height:152px;padding:18px 18px 20px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:#FFFBF3;border:1.8px solid #8A766B;border-radius:26px}'
    + '#hl-rcl .bub:after{content:"";position:absolute;left:50%;bottom:-9px;width:15px;height:15px;margin-left:-8px;background:#FFFBF3;border:solid #8A766B;border-width:0 1.8px 1.8px 0;transform:rotate(45deg)}'
    + '#hl-rcl .ask{font-size:17px;font-weight:700;line-height:1.4;color:#75665A;word-break:keep-all}#hl-rcl .ask.why{color:#8A4F1D}'
    + '#hl-rcl .p{font-size:46px;font-weight:700;line-height:1.25;margin-top:6px;word-break:keep-all}#hl-rcl .p.m{font-size:30px}#hl-rcl .p.s{font-size:22px}'
    + '#hl-rcl .h{margin-top:4px;font-size:15.5px;font-weight:700;line-height:1.35;color:#75665A}#hl-rcl h2{margin:0;font-size:24px;line-height:1.35;word-break:keep-all}#hl-rcl .sub{white-space:pre-line;margin-top:6px;font-size:16.5px;font-weight:700;line-height:1.45;color:#75665A;word-break:keep-all}'
    + '#hl-rcl .act{flex:none;min-height:186px;display:flex;flex-direction:column;justify-content:flex-end}#hl-rcl .me{flex:0 1 236px;min-height:92px;display:flex;align-items:flex-end;justify-content:center;padding:14px 0 12px;overflow:hidden}#hl-rcl .me span{display:block;height:100%;max-height:236px;aspect-ratio:1;transform-origin:50% 90%}#hl-rcl .me img{display:block;width:100%;height:100%;object-fit:contain}#hl-rcl .me.pl img{transform:scale(1.22);transform-origin:50% 66%}'
    + '#hl-rcl .me{position:relative}#hl-rcl .dr{position:absolute;left:50%;top:0;width:52px!important;height:auto!important;margin-left:-26px;transform:none!important;animation:rcDr 1.25s cubic-bezier(.5,0,.8,.6) both}@keyframes rcDr{0%{opacity:0;translate:0 -60px;scale:.6}30%{opacity:1;translate:0 -46px;scale:1}80%{opacity:1;translate:0 96px;scale:1}100%{opacity:0;translate:0 120px;scale:1.5 .4}}#hl-rcl .me.hop span{animation:rcHop .6s cubic-bezier(.3,.9,.4,1)}@keyframes rcHop{0%,100%{transform:none}25%{transform:scale(1.05,.93)}55%{transform:translateY(-16px) scale(.98,1.03)}80%{transform:scale(1.03,.97)}}#hl-rcl .me.tilt span{animation:rcTi .7s ease}@keyframes rcTi{0%,100%{transform:none}40%{transform:rotate(-6deg)}}'
    + '#hl-rcl .ops{display:grid;gap:9px;flex:none;width:100%;max-width:420px;margin:0 auto}#hl-rcl .ops.two{grid-template-columns:1fr 1fr}'
    + '#hl-rcl .op{min-height:56px;padding:7px 14px;border:1.6px solid #8A766B;border-radius:18px;background:#FFFBF3;font-size:19px;font-weight:700;line-height:1.3;word-break:keep-all;transition:background .2s,border-color .2s}#hl-rcl .two .op{font-size:26px}'
    + '#hl-rcl .op.ok{background:#DDF2CF;border-color:#4F9A5E}#hl-rcl .op.no{background:#F8E0CC;border-color:#C98B62}#hl-rcl .op.dim{color:#A08F82}'
    + '#hl-rcl .foot{flex:none;width:100%;max-width:420px;min-height:52px;margin:9px auto 0}'
    + '#hl-rcl .go{display:block;width:100%;max-width:420px;min-height:56px;margin:0 auto;border:0;border-radius:18px;background:#3F3129;color:#fff!important;font-size:18px;font-weight:700}#hl-rcl .foot .go{min-height:52px}'
    + '#hl-rcl .ln{border:0;background:none;min-height:44px;margin:4px auto 0;padding:0 16px;font-size:16px;font-weight:700;color:#4E4036!important}'
    + '@media (prefers-reduced-motion:reduce){#hl-rcl,#hl-rcl *{animation:none!important;transition:none!important}}';

  function shell(ko, onX) {
    const old = D.getElementById('hl-rcl'); if (old) old.remove();
    const el = D.createElement('div'), back = W.__hlBack, gm = D.querySelector('.gm'), mp = [].slice.call(D.images).filter((x) => /\/jr-/.test(x.src) && x.offsetWidth > 300 && x.offsetHeight > 400 && x.getBoundingClientRect().top < 40)[0], pl = D.querySelector('.plant-sway'); let over = false;
    el.id = 'hl-rcl'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', ko ? '떠올리기' : 'Recordar');
    if (gm) { const c = getComputedStyle(gm); el.style.backgroundImage = c.backgroundImage; el.style.backgroundSize = c.backgroundSize; el.style.backgroundPosition = c.backgroundPosition; el.style.backgroundColor = c.backgroundColor; } else if (mp) el.style.backgroundImage = 'url(' + mp.src + ')';
    el.insertAdjacentHTML('beforeend', '<style>' + CSS + '</style><div class="top"><button type="button" class="x" aria-label="' + (ko ? '닫기' : 'Cerrar') + '"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#3F3129" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button><div class="dots" aria-hidden="true"></div></div><div class="body"><div class="bub" aria-live="polite"></div><div class="me' + (pl ? ' pl' : '') + '" aria-hidden="true"><span><img alt=""></span></div><div class="act"></div></div>');
    const me = el.querySelector('.me'), img = me.querySelector('img'), face = (p) => { if (!pl) img.src = W.HLOnb.src('exp', p); };
    if (pl) img.src = pl.currentSrc || pl.src; face('hi');
    D.body.appendChild(el); void el.offsetWidth; el.classList.add('on');
    const close = (then) => { if (over) return; over = true; W.__hlBack = back; el.classList.remove('on'); setTimeout(() => el.remove(), 300); if (then) then(); };
    W.__hlBack = () => { close(onX); return true; };
    el.querySelector('.x').onclick = () => close(onX);
    return { bub: el.querySelector('.bub'), act: el.querySelector('.act'), dots: el.querySelector('.dots'), close: close, face: face, drop: () => { const i = D.createElement('img'); i.src = 'media/pl-drop.webp'; i.alt = ''; i.className = 'dr'; me.appendChild(i); setTimeout(() => i.remove(), 1500); },
      move: (c) => { me.classList.remove('hop', 'tilt'); void me.offsetWidth; me.classList.add(c); } };
  }
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

  /* 문제를 차례로 풀고 done({ n, ok, miss }) */
  function run(S, ko, list, done) {
    const line = list.slice(), first = {}, lit = {}; let at = 0;
    const dots = (pop) => { S.dots.innerHTML = list.map((q, i) => '<i class="' + (lit[q.i] ? 'ok' + (pop === q.i ? ' pop' : '') : '') + '"></i>').join(''); };
    const next = () => { at++; if (at < line.length) ask(); else { const miss = list.filter((q) => !first[q.i]); const M = get('yoolmi-rcq', {}); list.forEach((q) => { if (first[q.i]) delete M[q.i]; else M[q.i] = today(); }); const ks = Object.keys(M); ks.sort((a, b) => M[a] - M[b]).slice(0, Math.max(0, ks.length - 120)).forEach((k) => delete M[k]); put('yoolmi-rcq', M); done({ n: list.length, ok: list.length - miss.length, miss: miss }); } };
    function ask() {
      const q = line[at], L = ko ? 0 : 1, ops = mix(q.o), two = ops.length === 4 && ops.every((o) => o.length <= 4), pl = (q.p || '').length;
      dots(); S.face('think');
      S.bub.innerHTML = '<div class="ask">' + esc(q.a[L]) + '</div>' + (q.p ? '<div class="p ' + (pl > 14 ? 's' : pl > 6 ? 'm' : '') + '" lang="ko">' + esc(q.p) + '</div>' : '') + (q.h ? '<div class="h">' + esc(Array.isArray(q.h) ? q.h[L] : q.h) + '</div>' : '');
      S.act.innerHTML = '<div class="ops' + (two ? ' two' : '') + '">' + ops.map((o) => '<button type="button" class="op" lang="ko">' + esc(o) + '</button>').join('') + '</div><div class="foot"></div>';
      const bs = [].slice.call(S.act.querySelectorAll('.op')), say1 = S.bub.querySelector('.ask'); let hit = false;
      bs.forEach((b, i) => { b.onclick = () => {
        if (hit) return; hit = true; const ok = ops[i] === q.o[0];
        if (first[q.i] == null) first[q.i] = ok;
        bs.forEach((x, j) => { x.classList.add(ops[j] === q.o[0] ? 'ok' : j === i ? 'no' : 'dim'); });
        if (ok) { lit[q.i] = 1; dots(q.i); S.face('joy'); S.move('hop'); say1.textContent = ko ? '맞아!' : '¡Eso es!'; setTimeout(next, 1100); return; }
        if (line.filter((z) => z === q).length < 2) line.push(q); else { lit[q.i] = 1; dots(q.i); }
        S.face('talk'); S.move('tilt'); say1.textContent = q.x[L]; say1.classList.add('why');
        const f = S.act.querySelector('.foot'); f.innerHTML = '<button type="button" class="go">' + (ko ? '알겠어요' : 'Entendido') + '</button>'; f.firstChild.onclick = next;
      }; });
    }
    ask();
  }
  function page(S, f, t, sub, main, go, small, go2) {
    S.face(f); S.move('hop');
    S.bub.innerHTML = '<h2>' + esc(t) + '</h2><div class="sub">' + esc(sub) + '</div>';
    S.act.innerHTML = '<button type="button" class="go">' + esc(main) + '</button>' + (small ? '<button type="button" class="ln" style="display:block">' + esc(small) + '</button>' : '');
    S.act.querySelector('.go').onclick = go; const b = S.act.querySelector('.ln'); if (b) b.onclick = go2;
  }
  const bye = (S, f) => () => S.close(f);

  function open(o) {
    const r = ready(o.cls); if (!r) return false;
    if (r.meet) { again(r, o); return true; }
    const ko = o.ko, end = o.onEnd || (() => {}), S = shell(ko, end);
    run(S, ko, r.q, (d) => {
      const all = !d.miss.length;
      put('yoolmi-rcl', { d: today(), n: d.n, ok: d.ok, q: ((get('yoolmi-rcl', {}) || {}).q || []).concat(r.q.map((q) => q.i)).slice(-60) });
      page(S, 'joy', all ? (ko ? '하나도 안 잊었네!' : '¡No olvidaste nada!') : (ko ? '헷갈린 것까지 다 떠올렸어!' : '¡Recordaste hasta lo que dudabas!'),
        all ? (ko ? '이제 새로운 걸 배워도 되겠어.' : 'Ya puedes aprender algo nuevo.') : (ko ? '떠올려 볼수록 오래 남아.' : 'Cuanto más lo recuerdas, más dura.'),
        o.onGo ? (ko ? '오늘 것 배우러 가기' : 'Aprender lo de hoy') : (ko ? '좋아요' : 'Listo'), bye(S, () => { end(); if (o.onGo) o.onGo(); }), o.onGo ? (ko ? '조금 있다 할래요' : 'Más tarde') : '', bye(S, end));
    });
    return true;
  }

  /* 다시 만나기. 통과하면 물방울 하나가 내 식물에게 떨어진다 */
  function again(m, o) {
    const ko = o.ko, key = m.c + m.ch, end = o.onEnd || (() => {}), S = shell(ko, end), day = today();
    const go = () => run(S, ko, m.q, (d) => {
      const M = get('yoolmi-mt', {}) || {}, r = M[key] || {}, ok = m.easy || d.ok >= Math.min(4, d.n);
      r.t = day; r.q = (r.q || []).concat(m.q.map((q) => q.i)).slice(-20); r.m = d.miss.map((q) => q.i);
      if (ok) { r.p = (r.p || 0) + 1; r.d = day; r.f = 0; } else r.f = (r.f || 0) + 1;
      M[key] = r; put('yoolmi-mt', M); put('yoolmi-rcl', { d: day, n: d.n, ok: d.ok, q: (get('yoolmi-rcl', {}) || {}).q || [] }); /* 이날은 떠올리기를 따로 하지 않음 */
      const water = ok && LS.getItem('yoolmi-hw-' + m.c + '-w' + m.ch) === '1';
      /* 다시 만나기를 처음 통과하면 당근 3개, 챕터마다 한 번(2026-12-27 당근 점검) */ const car = ok && !r.c ? 3 : 0;
      if (car) { r.c = 1; put('yoolmi-mt', M); try { LS.setItem('yoolmi-coins', String((parseInt(LS.getItem('yoolmi-coins') || '0', 10) || 0) + car)); } catch (e) {} }
      const plus = car ? (ko ? '당근 ' + car + '개를 받았어!\n' : '¡+' + car + ' zanahorias!\n') : '';
      if (ok) S.drop();
      if (!ok) page(S, 'point', ko ? '거의 다 왔어' : 'Casi lo tienes', ko ? '헷갈린 것만 다시 보고\n' + (m.soon ? '바로' : '내일') + ' 한 번 더 해 보자.' : 'Repasa lo que dudaste y ' + (m.soon ? 'lo intentamos otra vez.' : 'mañana lo intentamos otra vez.'), ko ? '비법책 다시 보기' : 'Volver al libro', bye(S, () => { end(); o.onBook(d.miss[0].b); }), ko ? (m.soon ? '조금 있다 볼게요' : '내일 볼게요') : (m.soon ? 'Más tarde' : 'Mejor mañana'), bye(S, end));
      else page(S, 'joy', ko ? '이제 정말 네 것이 됐어!' : '¡Ahora sí es tuyo!', plus + (water ? (ko ? '이제 나한테 물을 줄 수 있어.' : 'Ya puedes regar.') : (ko ? '남은 미션을 채우면 물을 줄 수 있어.' : 'Completa la misión y podrás regar.')), water ? (ko ? '물 주러 가기' : 'Regar') : (ko ? '좋아요' : 'Listo'), bye(S, () => { end(); if (water) o.onWater(); }));
    });
    if (m.easy) page(S, 'talk', ko ? '이번에는 헷갈린 것만 볼까?' : '¿Vemos solo lo que dudaste?', ko ? m.q.length + '문제야. 천천히 해도 돼.' : 'Sin prisa: ' + m.q.length + (m.q.length > 1 ? ' preguntas.' : ' pregunta.'), ko ? '좋아요' : 'Vale', go);
    else page(S, 'talk', ko ? '배운 거, 아직 기억나?' : '¿Te acuerdas de lo que viste?', ko ? '5문제만 같이 떠올려 보자. 틀려도 괜찮아!' : 'Solo 5 preguntas. ¡No pasa nada si fallas!', ko ? '좋아요' : 'Vale', go, ko ? '나중에 할래요' : 'Más tarde', bye(S, end));
  }

  /* 하루 한 번 멈춤: 오늘 몫을 배우고 새 비법책을 또 펼칠 때. 배운 첫날 · 늦은 학생 · 세 번 넘긴 학생(3일)은 묻지 않음 */
  function pause(id, o) {
    const L = learned(), day = today(), P = get('yoolmi-pau', {}), ids = Object.keys(L);
    const now = ids.filter((k) => L[k] === day), snap = get('yoolmi-td-snap-' + o.cls, {}) || {};
    if (!now.length || L[id] || P.d === day || (P.q || 0) > day || late() || !ids.some((k) => L[k] < day)) return false;
    if (now.length < Math.max(1, (snap.day === day && snap.it && snap.it.book && snap.it.book.t) || 1)) return false;
    if (!W.HL_RECALL) { load(() => { if (!W.HL_RECALL || !pause(id, o)) o.go(); }); return true; }
    const list = pick([now], 3); if (!list.length) return false;
    const ko = o.ko, S = shell(ko, () => {}), save = (no) => put('yoolmi-pau', { d: day, no: no >= 3 ? 0 : no, q: no >= 3 ? day + 4 : 0 });
    save(P.no || 0);
    page(S, 'talk', ko ? '오늘 배운 것부터 볼까?' : '¿Vemos primero lo de hoy?', ko ? list.length + '문제만 풀고 가자!' : 'Son solo ' + list.length + (list.length > 1 ? ' preguntas' : ' pregunta'),
      ko ? '좋아요' : 'Vale', () => { save(0); run(S, ko, list, (d) => {
        if (!d.miss.length) page(S, 'joy', ko ? '오늘 것, 다 기억하네!' : '¡Recuerdas todo lo de hoy!', ko ? '여기서 쉬면 내일 더 잘 떠올라.' : 'Si descansas ahora, mañana lo recordarás mejor.', ko ? '오늘은 여기까지' : 'Hasta aquí por hoy', bye(S, o.stop), ko ? '더 볼래요' : 'Quiero ver más', bye(S, o.go));
        else page(S, 'point', ko ? '한 번만 더 보면 되겠어' : 'Un repaso y lo tienes', ko ? '새 책은 그다음에 봐도 늦지 않아.' : 'El libro nuevo puede esperar un poquito.', ko ? '한 번 더 보기' : 'Verlo otra vez', bye(S, () => o.again(d.miss[0].b)), ko ? '그래도 더 볼래요' : 'Aun así, quiero seguir', bye(S, o.go));
      }); }, ko ? '그냥 더 배울래요' : 'Prefiero seguir', () => { save((P.no || 0) + 1); S.close(o.go); });
    return true;
  }

  try { learned(); } catch (e) {}
  W.HLRecall = { ready: ready, say: say, label: label, open: open, pause: pause, meet: meet };
})();
