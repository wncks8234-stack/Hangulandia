/* 다시 심기 화면 (사장님 승인 2026-12-27 15:19, 대본: 「50일 학습 흐름 상세 계획」의 '두 번째 씨앗'). 쓰는 곳: Main · Nivel. 기록은 lap.js
   HLReplant.open({ ai: AI가 먼저 권하는 첫 장도 보이기, onDone(심음?) }) : 권하기 → (새싹 · 꽃잎은 어디서부터) → 무엇이 바뀌는지 → 확인
   HLReplant.back({ onDone }) : 전에 키운 정원으로 */
(function () {
  'use strict';
  const W = window, D = document, LS = W.localStorage, LV = ['LH', 'SS', 'GE'];
  const PIC = { LH: '_blob/ac8967e28804e2453ade18d0b4a3519c', SS: '_blob/b42436a7b7c33add3de79dc663624ea7', GE: '_blob/7994f798d76e67ac2a35f4bd1663109b' };
  const TOP = { LH: '_blob/370b8ec310d4bdd602dfea6c7ec75f9a', SS: '_blob/995a3c6baf0345def06ae6315c2b8095', GE: '_blob/1534a6bd7afcaa75f6cc703612f27f53' }; /* 다 자란 모습 */
  const NM = { LH: ['씨앗', 'Semilla'], SS: ['새싹', 'Brote'], GE: ['꽃잎', 'Pétalo'] }, CH = { LH: 4, SS: 8, GE: 8 };
  const AI = { /* 첫 장: 내 AI의 말투로 */
    star: [['{p} 끝까지 키웠어요!', '한 번 더 심으면\n헷갈렸던 문제부터 다시 만나요.'], ['¡{p} del todo!', 'Si la plantas otra vez, empezamos por lo que más te costó.']],
    bubble: [['퐁! {p} 끝까지 키웠어!', '한 번 더 심으면\n헷갈렸던 문제부터 다시 만나!'], ['¡Pop! ¡{p} del todo!', '¡Si la plantas otra vez, empezamos por lo que más te costó!']],
    firefly: [['{p} 끝까지 키웠네요', '한 번 더 심으면\n흐릿해진 말부터 다시 밝혀요.'], ['{p} del todo', 'Si la plantas otra vez, encendemos primero lo más borroso.']],
    ink: [['{p} 끝까지 키웠구려', '한 번 더 심으면\n헷갈렸던 문제부터 다시 만나게 되오.'], ['{p} del todo', 'Si la planta otra vez, empezamos por lo que más le costó.']],
  };
  const GREW = { LH: ['씨앗을', 'Tu semilla creció'], SS: ['새싹을', 'Tu brote creció'], GE: ['정원을', 'Tu jardín creció'] };
  const SAY = { /* AI의 오늘의 미션 창에서 권하는 말 */
    star: [['한 번 더 심어 볼까요?', '헷갈렸던 문제부터 다시 만나요.'], ['¿Plantamos otra vez?', 'Primero, lo que más te costó.']],
    bubble: [['퐁! 한 번 더 심어 볼까?', '헷갈렸던 문제부터 다시 만나자!'], ['¡Pop! ¿Plantamos otra vez?', '¡Primero, lo que más te costó!']],
    firefly: [['한 번 더 심어 볼까요?', '흐릿해진 말부터 다시 밝혀요.'], ['¿Plantamos otra vez?', 'Encendemos primero lo más borroso.']],
    ink: [['한 번 더 심어 보시겠소?', '헷갈렸던 문제부터 다시 만나게 되오.'], ['¿Plantamos otra vez?', 'Primero, lo que más le costó.']],
  };
  const CSS = '#hl-lap{position:fixed;inset:0;z-index:2147482500;box-sizing:border-box;display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top,0px) + 12px) 20px calc(env(safe-area-inset-bottom,0px) + 18px);background:#FDF3DF 50% 100%/cover no-repeat;color:#3F3129;font-family:"Yoolmi Hand",Fredoka,"Noto Sans KR",sans-serif;opacity:0;transition:opacity .3s ease;overflow-y:auto}#hl-lap.on{opacity:1}'
    + '#hl-lap button{font-family:inherit;color:inherit;cursor:pointer;box-shadow:none;-webkit-tap-highlight-color:transparent}#hl-lap .x{flex:none;width:44px;height:44px;margin-left:-10px;border:0;background:none;display:flex;align-items:center;justify-content:center}'
    + '#hl-lap .in{flex:1 0 auto;display:flex;flex-direction:column;width:100%;max-width:420px;margin:0 auto}#hl-lap .in>*{animation:lpIn .45s ease both}#hl-lap .in>:nth-child(2){animation-delay:.1s}@keyframes lpIn{0%{opacity:0;transform:translateY(8px)}}'
    + '#hl-lap .pap{margin:auto 0 0;padding:20px 18px 22px;box-sizing:border-box;background:#FFFBF3;border:1.8px solid #8A766B;border-radius:26px;text-align:center}#hl-lap .pap.wide{margin:auto 0;padding:22px 22px 24px;text-align:left}'
    + '#hl-lap .ic{display:flex;align-items:center;justify-content:center;height:74px;margin-bottom:8px}#hl-lap .ic img{max-width:58px;max-height:58px}'
    + '#hl-lap .pl{flex:0 1 250px;min-height:96px;display:flex;align-items:flex-end;justify-content:center;padding-top:14px;overflow:hidden}#hl-lap .pl img{display:block;height:100%;max-width:100%;object-fit:contain;object-position:50% 100%}#hl-lap .pl.s{flex-basis:170px}'
    + '#hl-lap h2{margin:0;font-size:24px;line-height:1.35;word-break:keep-all;text-wrap:balance}#hl-lap .wide h2{text-align:center}#hl-lap .sub{margin:7px 0 0;text-align:center;font-size:17px;font-weight:700;line-height:1.48;color:#75665A;word-break:keep-all;white-space:pre-line;text-wrap:balance}'
    + '#hl-lap dl{margin:2px 0 0;font-weight:700;word-break:keep-all}#hl-lap dt{font-size:15px;color:#4F7A46;margin-top:15px}#hl-lap dt.k{color:#A8621F}#hl-lap dt.n{color:#75665A}#hl-lap dd{margin:3px 0 0;font-size:17.5px;line-height:1.5}#hl-lap dd+dd{margin-top:4px}'
    + '#hl-lap .ways{margin:16px 0 -10px}#hl-lap .way{position:relative;display:block;width:100%;padding:14px 24px 14px 2px;border:0;border-top:1.4px solid #EADFCF;background:none;text-align:left;font-size:19px;font-weight:700;line-height:1.35}#hl-lap .way small{display:block;margin-top:2px;font-size:15.5px;color:#75665A}'
    + '#hl-lap .way:after{content:"";position:absolute;right:6px;top:50%;width:8px;height:8px;margin-top:-5px;border:solid #8A766B;border-width:2px 2px 0 0;transform:rotate(45deg)}'
    + '#hl-lap .act{flex:none;padding-top:16px}#hl-lap .go{display:block;width:100%;min-height:56px;border:0;border-radius:18px;background:#3F3129;color:#fff!important;font-size:18px;font-weight:700;line-height:1.3}#hl-lap .ln{display:block;border:0;background:none;min-height:44px;margin:4px auto 0;padding:0 16px;font-size:16px;font-weight:700;color:#3F3129!important}'
    + '@media (max-height:700px){#hl-lap h2{font-size:22px}#hl-lap dt{margin-top:10px}#hl-lap dd{font-size:16.5px;line-height:1.42}#hl-lap .pap{padding:14px 16px 16px}#hl-lap .pap.wide{padding:14px 18px 16px}}@media (prefers-reduced-motion:reduce){#hl-lap,#hl-lap *{animation:none!important;transition:none!important}}';
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

  /* 내 정원 배경: 홈이면 그대로, 레벨 화면이면 뒤에 있는 홈에서 */
  function garden() {
    const g = D.querySelector('.gm'); if (g) return g;
    try { return [].slice.call(W.parent.document.querySelectorAll('iframe')).map((f) => { try { return f.contentDocument.querySelector('.gm'); } catch (e) { return null; } }).filter(Boolean)[0] || null; } catch (e) { return null; }
  }
  function sheet(ko, onX) {
    const old = D.getElementById('hl-lap'); if (old) old.remove();
    const el = D.createElement('div'), prev = W.__hlBack; let over = false;
    el.id = 'hl-lap'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', ko ? '다시 심기' : 'Volver a plantar');
    el.innerHTML = '<style>' + CSS + '</style><button type="button" class="x" aria-label="' + (ko ? '닫기' : 'Cerrar') + '"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#3F3129" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button><div class="in" aria-live="polite"></div>';
    const gm = garden(), tip = D.getElementById('hl-aip'); if (tip) tip.remove();
    if (gm) { const c = gm.ownerDocument.defaultView.getComputedStyle(gm); ['Image', 'Size', 'Position', 'Color'].forEach((k) => { el.style['background' + k] = c['background' + k]; }); } /* 지금 내 정원 */
    D.body.appendChild(el); void el.offsetWidth; el.classList.add('on');
    const S = { steps: [], close: (then) => { if (over) return; over = true; W.__hlBack = prev; el.classList.remove('on'); setTimeout(() => el.remove(), 300); if (then) then(); } };
    /* 한 장: html + 큰 버튼 + 작은 글 버튼. 뒤로 가기는 앞 장으로 */
    S.page = (html, main, go, small, go2) => {
      const again = () => S.page(html, main, go, small, go2); S.steps.push(again);
      const b = el.querySelector('.in'); el.scrollTop = 0;
      b.innerHTML = html + '<div class="act">' + (main ? '<button type="button" class="go">' + esc(main) + '</button>' : '') + (small ? '<button type="button" class="ln">' + esc(small) + '</button>' : '') + '</div>';
      const ic = b.querySelector('.ic'); if (ic) ic.appendChild(W.HLOnb.aiIcon());
      const g = b.querySelector('.go'), l = b.querySelector('.ln'); if (g) g.onclick = go; if (l) l.onclick = go2;
      return b;
    };
    W.__hlBack = () => { if (S.steps.length > 1) { S.steps.pop(); S.steps.pop()(); } else S.close(onX); return true; };
    el.querySelector('.x').onclick = () => S.close(onX);
    return S;
  }

  /* 강의 이용이 끝나는 날까지 남은 날. 모르면 -1 */
  function left(c) {
    let e = ''; try { e = (JSON.parse(LS.getItem('hl-ends') || '{}') || {})[c] || ''; } catch (x) {}
    const t = /^\d{4}-\d\d-\d\d$/.test(e) && +e.slice(0, 4) < 2090 ? Date.parse(e + 'T23:59:59+09:00') : NaN;
    return t > Date.now() ? Math.ceil((t - Date.now()) / 864e5) : -1;
  }
  const obj = (w) => w + ((w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? '을' : '를');

  function open(o) {
    const L = W.HLLap; if (!L.can()) return false;
    const ko = W.HLOnb.ko(), t = ko ? 0 : 1, me = L.cls(), i = LV.indexOf(me), days = left(me);
    const S = sheet(ko, () => { if (o.onDone) o.onDone(false); });
    const cnt = (c) => (((L.get().n || {})[c]) || 1) + 1, nm = (c) => L.name(c, ko, cnt(c));
    const dayT = days < 0 ? '' : ko ? ' ' + days + '일 남았어요.' : ' Te queda' + (days > 1 ? 'n ' + days + ' días.' : ' 1 día.');

    const sure = (from) => S.page('<div class="pap"><h2>' + esc(ko ? obj(nm(from)) + ' 심을까요?' : '¿Plantamos tu ' + nm(from) + '?') + '</h2><div class="sub">' + (ko ? '언제든 전에 키운 정원으로 돌아올 수 있어요.\n그때 이번 진도는 사라져요.' : 'Puedes volver a tu jardín anterior cuando quieras, pero perderás el avance de esta vuelta.') + '</div></div><div class="pl s"><img src="' + PIC[from] + '" alt=""></div>',
      ko ? '심기' : 'Plantar', () => { if (L.start(from)) { LS.removeItem('yoolmi-lapno'); S.close(() => { if (o.onDone) o.onDone(true); }); } }, ko ? '다음에 할래요' : 'Mejor luego', () => S.close(() => { if (o.onDone) o.onDone(false); }));

    const what = (from) => {
      const list = LV.slice(LV.indexOf(from), i + 1), who = list.map((c) => NM[c][t]).join(', ').replace(/, ([^,]+)$/, ko ? ', $1' : ' y $1');
      S.page('<div class="pap wide"><h2>' + (ko ? '무엇이 달라지나요?' : '¿Qué cambia?') + '</h2><dl><dt>' + (ko ? '다시 시작해요' : 'Empieza de nuevo') + '</dt><dd>' + (ko ? who + ' 식물, 맵의 책, ' + (from === 'LH' ? '글자 쓰기, ' : '') + '미션' : 'La planta, los libros del mapa' + (from === 'LH' ? ', la escritura' : '') + ' y las misiones de ' + who) + '</dd>' + (list.length > 1 ? '<dd>' + (ko ? list.slice(1).map((c) => NM[c][0]).join(', ') + '은 ' + NM[from][0] + '을 마친 뒤에 시작해요.' : list.slice(1).map((c) => NM[c][1]).join(' y ') + (list.length > 2 ? ' empiezan' : ' empieza') + ' al terminar ' + NM[from][1] + '.') + '</dd>' : '')
        + '<dt class="k">' + (ko ? '그대로 있어요' : 'Se queda igual') + '</dt><dd>' + (ko ? '카페, 당근, 산 물건, 모은 단어' : 'Tu café, zanahorias, compras y palabras') + '</dd><dd>' + (ko ? '홈페이지 강의와 교재도 원래 기한 그대로예요.' : 'Las clases y el material de la web mantienen su plazo.') + dayT + '</dd>'
        + '<dt class="n">' + (ko ? '이번에는 달라요' : 'Esta vez es distinto') + '</dt><dd>' + (ko ? '헷갈렸던 문제가 먼저 나와요.' : 'Primero salen las preguntas que te costaron.') + '</dd><dd>' + (ko ? '이미 받은 당근은 다시 받지 않아요.' : 'Las zanahorias que ya ganaste no se repiten.') + '</dd></dl></div>',
        ko ? '알겠어요' : 'Entendido', () => sure(from));
    };

    /* 산 레벨이 새싹 · 꽃잎이면 어디서부터 할지 고름. 남은 날에 들어가는 가장 앞 레벨을 권함(챕터 하나 = 꼭 필요한 것만 해도 닷새). 어느 것도 안 들어가면 할 수 있는 만큼(12/31 이용 기간 30 · 60일) */
    const where = () => {
      if (!i) { what('LH'); return; }
      const w = (c) => { const n = LV.slice(LV.indexOf(c), i + 1).reduce((a, x) => a + CH[x], 0), ch = ko ? '챕터 ' + n + '개' : n + ' capítulos';
        return '<button type="button" class="way" data-c="' + c + '">' + (ko ? NM[c][0] + '부터' : 'Desde ' + NM[c][1]) + '<small>' + (c === 'LH' ? (ko ? '글자와 소리부터 차근차근' : 'Letras y sonidos, paso a paso') : c === me ? (ko ? NM[c][0] + '만 한 번 더' : 'Solo ' + NM[c][1] + ', una vez más') : (ko ? '새싹과 꽃잎을 다시' : 'Brote y Pétalo otra vez')) + ' · ' + ch + '</small></button>'; };
      const LS2 = LV.slice(W.__noLH && W.__noLH() ? 1 : 0, i + 1), fit = LS2.find((c) => days >= 5 * LV.slice(LV.indexOf(c), i + 1).reduce((a, x) => a + CH[x], 0));
      const tip = days < 0 || fit === LS2[0] ? '' : '\n' + (fit ? (ko ? NM[fit][0] + '부터 하면 알맞아요.' : 'Mejor desde ' + NM[fit][1] + '.') : ko ? NM[me][0] + '부터 할 수 있는 만큼 키워 봐요.' : 'Empieza desde ' + NM[me][1] + ' y llega hasta donde puedas.');
      const b = S.page('<div class="pap wide"><h2>' + (ko ? '어디서부터 다시 심을까요?' : '¿Desde dónde volvemos a plantar?') + '</h2>' + (days < 0 ? '' : '<div class="sub">' + (ko ? '이용 기간이 ' + days + '일 남았어요.' : 'Te queda' + (days > 1 ? 'n ' + days + ' días' : ' 1 día') + ' de acceso.') + tip + '</div>') + '<div class="ways">' + LS2.map(w).join('') + '</div></div>');
      b.querySelectorAll('.way').forEach((x) => { x.onclick = () => what(x.dataset.c); });
    };

    if (!o.ai) { where(); return true; }
    const sk = W.HLOnb.ai(), a = (AI[sk] || AI.star)[t];
    S.page('<div class="pap"><div class="ic"></div><h2>' + esc(a[0].replace('{p}', GREW[me][t])) + '</h2><div class="sub">' + esc(me === 'LH' ? a[1] : a[1].replace('la plantas', 'lo plantas').replace('la planta ', 'lo planta ')) + '</div></div><div class="pl"><img src="' + TOP[me] + '" alt=""></div>',
      i ? (ko ? '다시 심기' : 'Volver a plantar') : ko ? nm(me) + ' 심기' : 'Plantar mi ' + nm(me), where, ko ? '지금처럼 복습할래요' : 'Prefiero seguir repasando', () => { LS.setItem('yoolmi-lapno', String(cnt(me))); S.close(() => { if (o.onDone) o.onDone(false); }); });
    return true;
  }

  function back(o) {
    const L = W.HLLap; if (!L.mid()) return false;
    const ko = W.HLOnb.ko(), me = L.cls(), S = sheet(ko, () => {}), end = (v) => () => S.close(() => { if (v) { L.back(); if (o.onDone) o.onDone(); } });
    S.page('<div class="pap"><h2>' + (ko ? '전에 키운 정원으로 돌아갈까요?' : '¿Volvemos a tu jardín anterior?') + '</h2><div class="sub">' + (ko ? '끝까지 키운 정원이 다시 나와요.\n이번에 새로 키운 진도는 사라져요.' : 'Verás de nuevo el jardín que terminaste. Perderás el avance de esta vuelta.') + '</div></div><div class="pl"><img src="' + TOP[me] + '" alt=""></div>', ko ? '계속 키우기' : 'Seguir con esta', end(false), ko ? '전에 키운 정원으로' : 'Volver a mi jardín anterior', end(true));
    return true;
  }
  /* AI가 권할 때인지: 다 키웠고, 이번에 '지금처럼 복습할래요'를 고르지 않았을 때 */
  const offer = () => { const L = W.HLLap; return L.can() && LS.getItem('yoolmi-lapno') !== String((((L.get().n || {})[L.cls()]) || 1) + 1); };

  const say = (ai, ko) => (SAY[String(ai).replace('ai_', '')] || SAY.star)[ko ? 0 : 1].slice();
  const label = (ko) => { const L = W.HLLap, c = L.cls(), n = L.name(c, ko, (((L.get().n || {})[c]) || 1) + 1); return c === 'LH' ? n.replace(/^./, (x) => x.toUpperCase()) : ko ? '한 번 더 키우기' : 'Cultivar otra vez'; };

  W.HLReplant = { open, back, offer, say, label };
})();
