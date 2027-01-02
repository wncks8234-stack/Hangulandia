/* AI 학습 플래너의 다섯 단계 (사장님 승인 2026-12-28 00:04, 쓰는 곳: Main)
   이용 기간은 씨앗 30일 · 새싹 · 꽃잎 60일(2026-12-31 14:33 사장님). 챕터 하나에 이레(다 하는 날), 끝나기 나흘 전까지 마치게 잡는다. 빠듯하면 뒤 챕터부터 꼭 필요한 것만. 그 사이 빈틈은 미션의 내용과 양으로 메운다.
   단계  1 여유: 다 배우고도 나흘 넘게(남은 챕터마다 하루씩) 남음. 사이에 복습 날  2 제때  3 핵심: 꼭 필요한 연습만  4 강의 먼저: 연습은 아주 조금  5 강의 끝까지: 남은 강의가 올 수 있는 날보다 많음
   필요한 양은 챕터 도중에 늘지 않는다(단계 숫자는 커지기만 함). 새 챕터는 다시 처음부터 정한다. 단계는 하루에 한 번, 그날 처음 열 때만 바뀐다.
   저장: yoolmi-step-레벨 {챕터: 단계(3~5만)}
   HLPlan.calc(o)      : { step, left, L, late, come, spare, D, room(이 챕터에 쓸 수 있는 날) }
   HLPlan.need(c, n)   : 물 주기에 필요한 양 { s, quiz(원래 양), words(원래), trek · rain · lab · biz · trip(횟수), rep · cap(글자 쓰기) }. 원래 양은 mission.js
   HLPlan.max(...)     : 하루에 권하는 가장 많은 양
   HLPlan.say(ai, ko, mode, day) : [제목, 아래 줄] */
(function () {
  'use strict';
  const W = window, LS = W.localStorage;
  const get = (c) => { try { return JSON.parse(LS.getItem('yoolmi-step-' + c)) || {}; } catch (e) { return {}; } };
  const step = (c, n) => +get(c)[n] || 0;
  function set(c, n, s) { if (s < 3 || s <= step(c, n)) return false; const o = get(c); o[n] = s; LS.setItem('yoolmi-step-' + c, JSON.stringify(o)); return true; }

  /* 다 채운 챕터 하나에 정말 드는 날(가상 학생, 12/31). 남는 날은 이것으로 셈. 방법마다 다른 B는 하루 몫을 앞당겨 나누는 목표라 이보다 짧음 */
  const FULL = 7, KEEP = 6; /* KEEP: 뒤 챕터마다 남겨 둘 날 */
  /* c 몇째 챕터 · c1 이 챕터에서 며칠째 온 날 · dl 남은 기간(오늘 포함, 모르면 null) · rate 요즘 오는 비율 · lec 레벨에 남은 강의 */
  function calc(o) {
    const B = { slow: 6.5, mix: 6, first: 5.7 }[o.st] || 6, rest = o.NW - o.n + 1; let D = B, come = 999, spare = 0;
    if (o.dl != null) { come = Math.max(1, (o.dl - (o.dl > 14 ? 4 : o.dl > 7 ? 2 : 0)) * o.rate); D = Math.min(B, (come + o.c1 - 1) / rest); spare = come - (FULL * rest - o.c1 + 1); }
    let left = Math.max(1, D < B - .5 ? Math.floor(D - o.c1 + 1.1) : Math.round(D - o.c1 + 1)), room = 99; /* 빠듯하면 하루 여유를 두고 */
    /* room = 이 챕터에 쓸 수 있는 날. 마지막 챕터는 나흘을 남기고 끝내고, 가끔 오는 학생은 못 올 날까지 뺌 */
    if (o.dl != null) { if (rest > 1) room = Math.max(left, Math.floor(come - KEEP * (rest - 1))); else { room = Math.max(1, o.rate > .9 ? o.dl - 4 : Math.floor(come * .8) - 1); left = Math.min(left, room); } }
    return { step: o.lec > come - (rest - 1) /* 뒤 챕터로 넘어가는 날까지 */ ? 5 : D < 4.3 ? 4 : D < 5.6 ? 3 : spare >= Math.max(4, rest) ? 1 : 2, left: left, L: Math.max(1, o.c1 - 1 + left), late: D < B - .5 || o.c1 > FULL + 1, come: come, spare: spare, D: D, room: room };
  }

  const need = (c, n, ov) => { const s = ov == null ? step(c, n) : ov, i = s - 3, T = window.HLMis.t(c, n), cut = (x, a) => (s < 3 ? x : Math.min(x, a[i])); return { s: s,
    trek: cut(T.trek, [0, 0, 0]), rain: cut(T.rain, [2, 1, 0]), trip: cut(T.trip, [0, 0, 0]), lab: cut(T.lab, [1, 0, 0]), biz: cut(T.biz, [1, 1, 0]), /* 카페는 바빠도 한 번은 */
    quiz: (h) => (s < 3 ? h : Math.round(h * [.6, .35, .17][i])),
    words: (v) => (s < 3 ? v : [c === 'LH' ? 1 : 2, 1, 0][i]),
    /* 글자 쓰기: rep = 글자마다 몇 번, cap = 묶음마다 몇 자까지 */ rep: s < 3 ? window.HLMis.R(c === 'LH' && n === 1 ? 'jaeum' : '') : 1, cap: s < 4 ? 99 : s === 4 ? 5 : 3 }; };

  /* 하루 최대. n = 가짓수(강의까지) */
  const max = (c, s, lec) => (lec ? { n: 3, book: s === 5 ? 3 : 1, trek: 1, write: s >= 3 ? 5 : 4, vocab: 1, rain: 1, quiz: 2, sent: 1, biz: 1, trip: 1 } : { n: 3, trek: 2, write: 12, vocab: 2, rain: 2, quiz: c === 'GE' ? 4 : 3, sent: 1, biz: 1, trip: 1 });

  /* 말: 왜 오늘 이만큼인지. 늦었다 · 밀렸다는 말은 쓰지 않음. 별빛 해요 · 비눗방울 반말 · 반딧불 조용한 해요 · 먹물 하오체 */
  const SAY = {
    ai_star: {
      core: [['이번 챕터는 꼭 필요한 것만 골랐어요', '중요한 것부터 하나씩 해 봐요.', 'Elegí solo lo esencial', 'Vamos primero con lo más importante.'], ['이번 챕터는 가볍게 준비했어요', '골라 둔 것만 하면 물을 줄 수 있어요.', 'Este capítulo es más ligero', 'Con lo que elegí ya podrás regar.']],
      lec: [['이번에는 비법책이 먼저예요', '연습은 조금만 넣었어요.', 'Esta vez, primero los libros', 'Puse solo un poco de práctica.'], ['비법책을 먼저 챙겨 봐요', '연습은 짧게 해도 충분해요.', 'Demos prioridad a los libros', 'Con una práctica corta basta.']],
      only: [['비법책을 끝까지 읽는 게 목표예요', '연습은 짧게 해도 충분해요.', 'La meta: leer todos los libros', 'Con practicar un poquito basta.'], ['오늘은 비법책에 집중해요', '남은 비법책을 다 만나 봐요.', 'Hoy, atención a los libros', 'Leamos todos los que quedan.']],
      normal: [['요즘 자주 만나서 좋아요!', '이번 챕터는 골고루 준비했어요.', '¡Qué bueno verte seguido!', 'Este capítulo trae un poco de todo.']],
      review: [['오늘은 복습하는 날이에요', '새 비법책 없이 가볍게 해요.', 'Hoy toca repasar', 'Sin libro nuevo, con calma.'], ['배운 것을 단단히 다져 봐요', '새 비법책은 다음에 만나요.', 'Afirmemos lo aprendido', 'El libro nuevo viene después.']],
      back: [['다시 만나서 반가워요!', '오늘은 이것 하나면 충분해요.', '¡Qué bueno verte de nuevo!', 'Hoy basta con una sola cosa.'], ['어서 와요, 기다렸어요!', '가볍게 하나만 해 봐요.', '¡Hola otra vez!', 'Empecemos con algo ligero.']],
      hard: [['퀴즈가 조금 어려웠죠?', '비법책을 먼저 보면 쉬워져요.', '¿Costó un poco el quiz?', 'Mira antes el libro y será más fácil.']]
    },
    ai_bubble: {
      core: [['퐁! 꼭 필요한 것만 골랐어', '중요한 것부터 톡톡 하자!', '¡Pop! Solo lo esencial', '¡Primero lo más importante!'], ['퐁! 이번 챕터는 가벼워', '골라 둔 것만 하면 물 줄 수 있어!', '¡Pop! Un capítulo ligerito', '¡Con esto ya podrás regar!']],
      lec: [['퐁! 이번엔 비법책이 먼저야', '연습은 조금만 넣었어.', '¡Pop! Primero los libros', 'Puse solo un poquito de práctica.'], ['퐁퐁! 비법책부터 챙기자', '연습은 짧게 해도 돼!', '¡Pop pop! Vamos con los libros', '¡Con practicar poquito basta!']],
      only: [['퐁! 비법책을 끝까지 읽자', '연습은 조금만 해도 돼!', '¡Pop! A leer todos los libros', '¡Con practicar poquito basta!'], ['퐁! 오늘은 비법책에 집중!', '남은 비법책을 다 만나 보자.', '¡Pop! Hoy, atención a los libros', 'Leamos todos los que quedan.']],
      normal: [['퐁퐁! 자주 와서 신나!', '이번 챕터는 골고루 담았어.', '¡Pop pop! ¡Vienes seguido!', 'Este capítulo trae de todo un poco.']],
      review: [['퐁! 오늘은 복습 날이야', '새 비법책 없이 가볍게 하자!', '¡Pop! Hoy toca repasar', '¡Sin libro nuevo, tranqui!'], ['퐁! 배운 걸 꾹꾹 다지자', '새 비법책은 다음에 만나.', '¡Pop! Afirmemos lo aprendido', 'El libro nuevo viene después.']],
      back: [['퐁! 다시 와 줬네!', '오늘은 이거 하나면 충분해.', '¡Pop! ¡Volviste!', 'Hoy basta con una sola cosa.'], ['퐁퐁! 기다렸어!', '가볍게 하나만 해 보자.', '¡Pop pop! ¡Te esperaba!', 'Empecemos con algo ligerito.']],
      hard: [['퐁! 퀴즈가 좀 어려웠지?', '비법책을 먼저 보면 쉬워져!', '¡Pop! ¿Costó el quiz?', '¡Mira antes el libro y será más fácil!']]
    },
    ai_firefly: {
      core: [['꼭 필요한 것에만 불을 켰어요', '하나씩 천천히 밝혀 봐요.', 'Iluminé solo lo esencial', 'Vamos poco a poco.'], ['이번 길은 조금 짧아요', '골라 둔 것만 밝히면 돼요.', 'Este camino es más corto', 'Basta con lo que iluminé.']],
      lec: [['이번에는 비법책 먼저 비출게요', '연습은 작은 빛 하나면 돼요.', 'Primero ilumino los libros', 'Para practicar basta una lucecita.'], ['비법책을 따라 걸어 봐요', '연습은 조금만 해도 괜찮아요.', 'Sigamos la luz de los libros', 'Un poco de práctica es suficiente.']],
      only: [['비법책 끝까지 길을 밝힐게요', '연습은 짧게 해도 충분해요.', 'Ilumino hasta el último libro', 'Con una práctica breve basta.'], ['오늘은 비법책만 바라봐요', '남은 비법책을 모두 만나 봐요.', 'Hoy miremos los libros', 'Leamos todos los que quedan.']],
      normal: [['자주 와 줘서 길이 환해요', '이번 챕터는 골고루 비춰요.', 'Vienes seguido y todo brilla', 'Este capítulo trae un poco de todo.']],
      review: [['오늘은 배운 것을 비추는 날', '새 비법책 없이 조용히 걸어요.', 'Hoy iluminamos lo aprendido', 'Sin libro nuevo, con calma.'], ['어제의 빛을 다시 모아요', '새 비법책은 다음에 만나요.', 'Reunimos la luz de antes', 'El libro nuevo viene después.']],
      back: [['다시 와 줘서 고마워요', '오늘은 작은 빛 하나면 돼요.', 'Gracias por volver', 'Hoy basta con una lucecita.'], ['불을 켜 두고 기다렸어요', '하나만 천천히 해 봐요.', 'Dejé una luz encendida', 'Hagamos una sola cosa, sin prisa.']],
      hard: [['퀴즈가 조금 어두웠나요?', '비법책을 먼저 보면 밝아져요.', '¿El quiz estuvo oscuro?', 'Mira antes el libro y se aclara.']]
    },
    ai_ink: {
      core: [['꼭 필요한 것만 골라 적었소', '중한 것부터 익혀 보시오.', 'Anoté solo lo esencial', 'Empiece por lo más importante.'], ['이번 챕터는 간결하게 적었소', '적은 것만 하시면 물을 줄 수 있소.', 'Este capítulo es breve', 'Con lo anotado ya podrá regar.']],
      lec: [['이번에는 비법책이 먼저요', '연습은 조금만 적어 두었소.', 'Esta vez, primero los libros', 'Anoté solo un poco de práctica.'], ['비법책을 먼저 챙겨 보시오', '연습은 짧아도 충분하오.', 'Dé prioridad a los libros', 'Con una práctica breve basta.']],
      only: [['비법책을 끝까지 읽는 것이 뜻이오', '연습은 짧아도 충분하오.', 'La meta: leer todos los libros', 'Con una práctica breve basta.'], ['오늘은 비법책에 마음을 모으시오', '남은 비법책을 모두 만나 보시오.', 'Hoy, atención a los libros', 'Lea todos los que quedan.']],
      normal: [['자주 뵈니 참으로 기쁘오', '이번 챕터는 골고루 적었소.', 'Qué alegría verle seguido', 'Este capítulo trae un poco de todo.']],
      review: [['오늘은 되새기는 날이오', '새 비법책 없이 차분히 하시오.', 'Hoy toca repasar', 'Sin libro nuevo, con calma.'], ['배운 것을 깊이 새겨 보시오', '새 비법책은 다음에 만나시오.', 'Afirme lo aprendido', 'El libro nuevo viene después.']],
      back: [['다시 와 주었구려', '오늘은 하나면 충분하오.', 'Qué gusto verle de nuevo', 'Hoy basta con una sola cosa.'], ['먹을 갈아 두고 기다렸소', '가볍게 하나만 해 보시오.', 'Le esperaba con la tinta lista', 'Empiece con algo ligero.']],
      hard: [['퀴즈가 조금 어려웠소?', '비법책을 먼저 보시면 쉬워지오.', '¿Le costó un poco el quiz?', 'Mire antes el libro y será más fácil.']]
    }
  };
  function say(ai, ko, mode, day) { const L = (SAY[ai] || SAY.ai_star)[mode]; if (!L) return null; const x = L[day % L.length]; return ko ? [x[0], x[1]] : [x[2], x[3]]; }

  W.HLPlan = { step, set, calc, need, max, say, SAY };
})();
