/* 어제 것 떠올리기 + 하루 한 번 멈춤 (사장님 확정 2026-12-27, 쓰는 곳: Main · Mapa)
   HLRecall.ready()          : 떠올릴 것이 있으면 { n, last } (n = 문제 수, last = 어제가 아니라 더 전에 배운 것)
   HLRecall.say(ai, ko, r)   : AI 창에 넣을 [제목, 아래 줄]
   HLRecall.open(opt)        : 문제 화면. opt = { ko, onGo(할 일로 가기), onEnd() }
   HLRecall.pause(id, opt)   : 새 비법책을 펼치기 전에 부름. 멈춤을 띄웠으면 true (opt = { ko, cls, go(그대로 펼치기), again(책) })
   배운 날: yoolmi-lrn {책: 날}, 떠올리기: yoolmi-rcl {d, n, ok}, 틀린 문제: yoolmi-rcq {문제: 날}, 멈춤: yoolmi-pau {d, no, q}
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
  function learned() {
    const old = get('yoolmi-lrn', null), L = old || {}, day = today(); let ch = !old;
    for (let i = 0; i < LS.length; i++) {
      const m = /^yoolmi-book-([a-z0-9]+)$/.exec(LS.key(i) || '');
      if (m && m[1] !== 'story' && !L[m[1]] && LS.getItem(m[0]) === '1') { L[m[1]] = old ? day : day - 1; ch = true; }
    }
    if (ch) put('yoolmi-lrn', L);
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

  /* 책 차례대로 문제 n개: 놓쳤던 것 → 처음 보는 것, 묻는 말이 겹치지 않게 */
  function pick(books, n) {
    const Q = W.HL_RECALL || [], miss = get('yoolmi-rcq', {}), out = [], ask = {};
    books.forEach((g) => {
      const c = mix(Q.filter((q) => g.indexOf(q.b) >= 0)).sort((a, b) => (miss[b.i] ? 1 : 0) - (miss[a.i] ? 1 : 0));
      [1, 0].forEach((fresh) => c.forEach((q) => {
        if (out.length >= n || out.indexOf(q) >= 0 || (fresh && ask[q.a[0]] && !miss[q.i])) return;
        ask[q.a[0]] = 1; out.push(q);
      }));
    });
    return out;
  }

  function ready() {
    const L = learned(), day = today(), R = get('yoolmi-rcl', {});
    const past = Object.keys(L).filter((k) => L[k] < day);
    if (!past.length || R.d === day) return null;
    if (!W.HL_RECALL) { load(); return null; }
    const last = Math.max(...past.map((k) => L[k])), slow = (get('yoolmi-tune', {}) || {}).st === 0;
    const books = [past.filter((k) => L[k] === last), past.filter((k) => L[k] !== last)];
    const q = pick(books, slow ? 5 : 3);
    return q.length ? { n: q.length, q: q, last: last < day - 1 } : null;
  }

  const SAY = {
    ai_star: [['{w} 배운 것, 아직 있나요?', '{n}문제로 가볍게 깨워 봐요.'], ['¿Recuerdas lo {w}?', 'Despiértalo con {n} preguntas.']],
    ai_bubble: [['퐁! {w} 배운 거 기억나?', '{n}문제만 톡톡 깨워 보자!'], ['¡Pop! ¿Te acuerdas de lo {w}?', '¡{n} preguntas y listo!']],
    ai_firefly: [['{w}의 빛이 아직 있나요?', '{n}문제로 다시 밝혀요.'], ['¿Aún brilla lo {w}?', 'Enciéndelo con {n} preguntas.']],
    ai_ink: [['{w} 익힌 것이 남아 있소?', '{n}문제로 되새겨 보시오.'], ['¿Recuerda lo {w}?', 'Repáselo con {n} preguntas.']],
  };
  function say(ai, ko, r) {
    const w = ko ? (r.last ? '지난번' : '어제') : (r.last ? 'de la última vez' : 'de ayer');
    return (SAY[ai] || SAY.ai_star)[ko ? 0 : 1].map((s) => s.replace('{w}', w).replace('{n}', r.n));
  }
  const label = (ko, r) => (ko ? (r.last ? '지난번 것' : '어제 것') + ' 떠올리기 ' + r.n + '문제' : 'Recordar: ' + r.n + ' preguntas');

  /* ---------- 화면 ----------
     홈에서는 지금 내 정원과 내 식물이 묻고(해요), 맵에서는 탐험 토순이가 묻는다(반말). */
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
    + '#hl-rcl h2{margin:0;font-size:24px;line-height:1.35;word-break:keep-all}#hl-rcl .sub{margin-top:6px;font-size:16.5px;font-weight:700;line-height:1.45;color:#75665A;word-break:keep-all}'
    + '#hl-rcl .act{flex:none;min-height:186px;display:flex;flex-direction:column;justify-content:flex-end}#hl-rcl .me{flex:0 1 236px;min-height:92px;display:flex;align-items:flex-end;justify-content:center;padding:14px 0 12px;overflow:hidden}#hl-rcl .me span{display:block;height:100%;max-height:236px;aspect-ratio:1;transform-origin:50% 90%}#hl-rcl .me img{display:block;width:100%;height:100%;object-fit:contain}#hl-rcl .me.pl img{transform:scale(1.22);transform-origin:50% 66%}'
    + '#hl-rcl .me.hop span{animation:rcHop .6s cubic-bezier(.3,.9,.4,1)}@keyframes rcHop{0%,100%{transform:none}25%{transform:scale(1.05,.93)}55%{transform:translateY(-16px) scale(.98,1.03)}80%{transform:scale(1.03,.97)}}#hl-rcl .me.tilt span{animation:rcTi .7s ease}@keyframes rcTi{0%,100%{transform:none}40%{transform:rotate(-6deg)}}'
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
    return { bub: el.querySelector('.bub'), act: el.querySelector('.act'), dots: el.querySelector('.dots'), close: close, face: face, yes: pl ? '맞아요!' : '맞아!',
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
      S.bub.innerHTML = '<div class="ask">' + esc(q.a[L]) + '</div>' + (q.p ? '<div class="p ' + (pl > 14 ? 's' : pl > 6 ? 'm' : '') + '" lang="ko">' + esc(q.p) + '</div>' : '');
      S.act.innerHTML = '<div class="ops' + (two ? ' two' : '') + '">' + ops.map((o) => '<button type="button" class="op" lang="ko">' + esc(o) + '</button>').join('') + '</div><div class="foot"></div>';
      const bs = [].slice.call(S.act.querySelectorAll('.op')), say1 = S.bub.querySelector('.ask'); let hit = false;
      bs.forEach((b, i) => { b.onclick = () => {
        if (hit) return; hit = true; const ok = ops[i] === q.o[0];
        if (first[q.i] == null) first[q.i] = ok;
        bs.forEach((x, j) => { x.classList.add(ops[j] === q.o[0] ? 'ok' : j === i ? 'no' : 'dim'); });
        if (ok) { lit[q.i] = 1; dots(q.i); S.face('joy'); S.move('hop'); say1.textContent = ko ? S.yes : '¡Eso es!'; setTimeout(next, 1100); return; }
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
    const r = ready(); if (!r) return false;
    const ko = o.ko, end = o.onEnd || (() => {}), S = shell(ko, end);
    run(S, ko, r.q, (d) => {
      const all = !d.miss.length;
      put('yoolmi-rcl', { d: today(), n: d.n, ok: d.ok });
      page(S, 'joy', all ? (ko ? '그대로 남아 있네요!' : '¡Sigue todo ahí!') : (ko ? '흐릿했던 것까지 깨웠어요' : 'Despertaste hasta lo borroso'),
        all ? (ko ? '이제 새것을 얹어도 되겠어요.' : 'Ya puedes sumar algo nuevo.') : (ko ? '떠올려 볼수록 오래 남아요.' : 'Cuanto más lo recuerdas, más dura.'),
        o.onGo ? (ko ? '오늘 것 배우러 가기' : 'Aprender lo de hoy') : (ko ? '좋아요' : 'Listo'), bye(S, () => { end(); if (o.onGo) o.onGo(); }), o.onGo ? (ko ? '조금 있다 할래요' : 'Más tarde') : '', bye(S, end));
    });
    return true;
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
        else page(S, 'point', ko ? '한 번만 더 보면 딱이야' : 'Un repaso y lo tienes', ko ? '다음 것은 그 위에 얹으면 돼.' : 'Lo siguiente se apoya en esto.', ko ? '한 번 더 보기' : 'Verlo otra vez', bye(S, () => o.again(d.miss[0].b)), ko ? '그래도 더 볼래요' : 'Aun así, quiero seguir', bye(S, o.go));
      }); }, ko ? '그냥 더 배울래요' : 'Prefiero seguir', () => { save((P.no || 0) + 1); S.close(o.go); });
    return true;
  }

  try { learned(); } catch (e) {}
  W.HLRecall = { ready: ready, say: say, label: label, open: open, pause: pause };
})();
