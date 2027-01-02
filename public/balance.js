/* 앱 ↔ 강의 · 교재 균형 말 (2026-12-29 15:34 사장님: "ai가 앱과 강의 교재 밸런스를 계속 맞추는 멘트를 하자")
   에피소드가 강의 없이도 열리므로(15:33) 막는 대신 AI가 권한다. 늦었다 · 밀렸다 · 혼내는 말은 쓰지 않음.
   쓰는 곳: 앱 홈 AI(Main balKind), 홈페이지 학생 공간 홈 AI 칸(site/me/build_me.py가 me.html 안에 넣음)
   HLBal.pick(강의, 앱)  : 챕터 수로 견줌 → 'lec' 앱이 앞섬(강의를 권함) · 'app' 강의가 앞섬(앱을 권함) · 'even' · null 아직 시작 전
   HLBal.say(ai, ko, kind, day, 강의 레벨, 앱 레벨) : [제목, 아래 줄]. kind에 'book' 교재를 권함 · 'low' 강의 레벨이 앱보다 높음(앱은 늘 씨앗부터)도 있음 */
(function () {
  'use strict';
  const NM = [['씨앗', '새싹', '꽃잎'], ['Semilla', 'Brote', 'Pétalo']];
  const SAY = {
    ai_star: {
      lec: [['앱에서 많이 해 봤네요!', '이번엔 비법책을 읽으면 더 쉬워져요.', '¡Muy bien en la app!', 'Con el libro será más fácil.'], ['에피소드를 먼저 만났네요!', '비법책에서 그 글자를 다시 만나 봐요.', '¡Ya viviste el episodio!', 'Ahora repásalo en el libro.']],
      book: [['강의를 잘 보고 있어요!', '교재도 한 쪽 펼쳐 볼까요?', '¡Bien con las clases!', '¿Abrimos una página del material?'], ['들은 것을 눈으로 한 번 더!', '교재 한 쪽이면 충분해요.', '¡Repasa lo que escuchaste!', 'Basta una página del material.']],
      app: [['강의를 잘 보고 있어요!', '배운 것을 앱에서 써 볼까요?', '¡Bien con las clases!', '¿Lo practicamos en la app?'], ['이제 놀면서 익힐 차례예요!', '앱에서 하나만 해 봐요.', '¡Toca aprender jugando!', 'Haz una sola cosa en la app.']],
      even: [['강의와 앱을 골고루 하고 있어요!', '지금처럼만 이어 가요.', '¡Buen equilibrio: clases y app!', 'Sigamos así.']],
      low: [['강의는 {L}, 앱은 {A}부터예요', '앱은 할 수 있는 만큼만 해요.', 'Clases: {L}. App: {A}', 'En la app, ve a tu ritmo.']]
    },
    ai_bubble: {
      lec: [['퐁! 앱에서 신나게 놀았네!', '이번엔 비법책을 읽으면 더 쉬워져!', '¡Pop! ¡Cuánto jugaste!', '¡Con el libro será más fácil!'], ['퐁! 에피소드부터 만났네!', '비법책에서 그 글자를 또 만나 보자!', '¡Pop! ¡Ya viste el episodio!', '¡Ahora, al libro!']],
      book: [['퐁! 강의 잘 보고 있네!', '교재도 한 쪽 펼쳐 볼까?', '¡Pop! ¡Bien con las clases!', '¿Abrimos una página del material?'], ['퐁! 눈으로 한 번 더 보자!', '교재 한 쪽이면 충분해!', '¡Pop! ¡Una mirada más!', '¡Basta una página del material!']],
      app: [['퐁! 강의 잘 보고 있네!', '배운 걸 앱에서 써 볼까?', '¡Pop! ¡Bien con las clases!', '¿Lo practicamos en la app?'], ['퐁퐁! 이제 놀 차례야!', '앱에서 하나만 해 보자!', '¡Pop pop! ¡Ahora, a jugar!', '¡Una sola cosa en la app!']],
      even: [['퐁! 강의도 앱도 골고루 했네!', '지금처럼 둥실둥실 가자!', '¡Pop! ¡Clases y app, parejito!', '¡Sigamos flotando así!']],
      low: [['퐁! 강의는 {L}, 앱은 {A}부터야', '앱은 할 수 있는 만큼만 해!', '¡Pop! Clases: {L}. App: {A}', '¡En la app, a tu ritmo!']]
    },
    ai_firefly: {
      lec: [['앱에 불이 환하게 켜졌네요', '비법책에도 작은 불을 켜 봐요.', 'La app ya brilla', 'Encendamos también el libro.'], ['에피소드를 먼저 만났네요', '비법책에서 그 글자를 다시 비춰요.', 'Ya viviste el episodio', 'Ahora ilumínalo con el libro.']],
      book: [['강의를 차분히 보고 있네요', '교재 한 쪽도 조용히 펼쳐 봐요.', 'Sigues bien las clases', 'Abre con calma una página del material.'], ['들은 것을 눈으로 한 번 더', '교재 한 쪽이면 충분해요.', 'Mira otra vez lo que oíste', 'Basta una página del material.']],
      app: [['강의에 불이 켜졌네요', '앱에서도 천천히 비춰 봐요.', 'Las clases ya brillan', 'Llevemos esa luz a la app.'], ['배운 빛을 써 볼 시간이에요', '앱에서 하나만 해 봐요.', 'Es hora de usar esa luz', 'Haz una sola cosa en la app.']],
      even: [['강의와 앱이 나란히 빛나요', '지금 걸음 그대로 좋아요.', 'Clases y app brillan juntas', 'Este paso está muy bien.']],
      low: [['강의는 {L}, 앱은 {A}부터예요', '앱은 할 수 있는 만큼만 비춰요.', 'Clases: {L}. App: {A}', 'En la app, avanza sin prisa.']]
    },
    ai_ink: {
      lec: [['앱에서 많이 익히셨소', '비법책을 읽으시면 더 쉬워지오.', 'Ha practicado mucho en la app', 'Con el libro le será más fácil.'], ['에피소드를 먼저 만나셨소', '비법책에서 그 글자를 다시 보시오.', 'Ya vivió el episodio', 'Ahora repáselo en el libro.']],
      book: [['강의를 잘 보고 계시오', '교재도 한 쪽 펼쳐 보시오.', 'Sigue bien las clases', 'Abra también una página del material.'], ['들은 것을 눈으로 새기시오', '교재 한 쪽이면 충분하오.', 'Repase con la vista lo que oyó', 'Basta una página del material.']],
      app: [['강의를 잘 보고 계시오', '배운 것을 앱에서 써 보시오.', 'Sigue bien las clases', 'Practíquelo en la app.'], ['이제 손으로 익힐 차례요', '앱에서 하나만 해 보시오.', 'Ahora toca practicar', 'Haga una sola cosa en la app.']],
      even: [['강의와 앱을 고루 익히셨소', '지금처럼 이어 가시오.', 'Lleva clases y app en equilibrio', 'Siga así.']],
      low: [['강의는 {L}, 앱은 {A}부터요', '앱은 할 수 있는 만큼만 하시오.', 'Clases: {L}. App: {A}', 'En la app, avance a su ritmo.']]
    }
  };
  const pick = (lec, app) => (!(lec > 0) && !(app > 0) ? null : app - lec >= .3 ? 'lec' : lec - app >= .6 ? 'app' : lec > 0 && app > 0 ? 'even' : null);
  function say(ai, ko, kind, day, L, A) { const S = (SAY[ai] || SAY.ai_star)[kind]; if (!S) return null; const x = S[Math.abs(day | 0) % S.length], f = (t) => t.replace('{L}', NM[ko ? 0 : 1][L | 0]).replace('{A}', NM[ko ? 0 : 1][A | 0]); return ko ? [f(x[0]), f(x[1])] : [f(x[2]), f(x[3])]; }
  window.HLBal = { pick, say, SAY };
})();
