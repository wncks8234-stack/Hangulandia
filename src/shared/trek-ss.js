/* 새싹 에피소드 「산꼭대기 샘」 2~8화 (1화와 무대는 trek.js). 시나리오: Docs "새싹 · 꽃잎 에피소드 시나리오"
   배우는 문장 = 비법책에 나온 말. 이야기 말은 반말, 학생이 만드는 문장은 존댓말. 학생용 앱에도 있음(2026-12-27 19:49 사장님) */
(() => {
  'use strict';
  const H = window.HLTrek; if (!H) return;
  const { K, climb, enter } = H;
  /* 한 문장 만들기: 말풍선 빈칸에 카드를 올리면 소리가 나고 닫힘. wrong = 틀린 카드마다의 반응 */
  const make = async (S, parts, cards, say, wrong, ms, y) => { const w = S.line(parts, y || 43, 20); let no = 0; await S.task({ slots: w.slots, pieces: cards.map((c) => K(c)), bad: (p) => { const f = wrong && (wrong[p.key] || wrong._); if (f) { no = 1; f(); return true; } return false; } }); if (no) S.hush(); /* 틀렸을 때 한 말이 남지 않게 */ S.vo(say); S.mean(w, say); await S.rest(Math.max(ms || 0, 2700)); await w.off(); };
  const huh = (S, k, a, b, back) => () => { S.show(k, a, b); if (S.A[k] && S.A[k].__a && S.A[k].__a.has('oh')) { S.act(k, 'oh'); setTimeout(() => S.act(k, back || 'stand'), 1100); } };
  /* 화의 끝: 나팔을 불면 다음 친구의 목소리 */
  const horn = async (S, ko, rom, a, b) => { S.hush(); S.sfx('bell'); await S.act('tos', 'blow'); await S.wait(300); await S.say('', '위에서 누가 대답해요.', 'Alguien responde desde arriba.', [ko, rom]); S.act('tos', 'stand'); await S.say('tos', a, b); };
  const M = (n) => 'media/ep-' + n + '.webp';
  let season = 'leaf';

  const EPS = {
    /* 2화 숲속 · 물건을 잃어버린 다람쥐 */
    async 's2-1'(S) {
      S.put('sq', { act: 'sq', x: 82, y: 17, w: 106, z: 11, sh: 1, pose: 'sad' }); S.put('umb', { img: M('umb'), x: 46, y: 30, w: 60, z: 7, dry: 1, fi: '' }); S.put('bag', { img: M('bag'), x: 62, y: 33, w: 74, z: 6, dry: 1 });
      ['umb', 'bag'].forEach((k) => { S.A[k].style.filter = 'grayscale(1) brightness(.62)'; });
      await enter(S, 21);
      await S.say('sq', '내 물건이 재를 다 뒤집어썼어.<br>뭐가 뭔지 모르겠어.', 'Mis cosas están cubiertas de ceniza.<br>Ya no sé qué es cada una.');
      S.act('sq', 'stand'); S.show('sq', '이것 좀 봐 줘.', 'Mira esto, por favor.', ['이것은 무엇입니까?', 'igeoseun mueosimnikka']); S.vo('이것은 무엇입니까?'); S.put('umb', { w: 74 }); S.A.umb.style.filter = 'grayscale(1) brightness(.62)';
      await make(S, ['이것은 ', { need: '우산', w: 66 }, '입니다.'], ['우산', '사과', '의자'], '이것은 우산입니다', { _: huh(S, 'sq', '음… 비 올 때 쓰는 건데.', 'Mmm… se usa cuando llueve.') });
      S.A.umb.style.filter = ''; S.sfx('chirp'); S.act('sq', 'joy'); await S.wait(900); S.act('sq', 'stand');
      S.show('sq', '우산이다! 그럼 이것은?', '¡Mi paraguas! ¿Y esto?', ['이것은 무엇입니까?', 'igeoseun mueosimnikka']); S.vo('이것은 무엇입니까?');
      await make(S, ['이것은 ', { need: '가방', w: 66 }, '입니다.'], ['가방', '우산', '책'], '이것은 가방입니다', { _: huh(S, 'sq', '물건을 넣는 건데…', 'Sirve para guardar cosas…') });
      S.A.bag.style.filter = ''; S.sfx('chirp'); S.act('sq', 'joy'); S.act('tos', 'joy'); await S.heal(.42); S.act('sq', 'stand');
      await S.say('sq', '고마워! 우산은 너 가져.<br>산 위는 비가 자주 와.', '¡Gracias! Quédate el paraguas.<br>Arriba llueve a menudo.');
      S.hush(); S.put('umb', { x: 24, y: 24, w: 40, op: 0, t: .8 }); S.act('tos', 'jump'); await S.wait(900); S.gone('umb'); S.gone('bag'); await climb(S, 'sq', 'tos');
    },
    async 's2-2'(S) {
      S.put('tree', { img: S.ART.tree, x: 80, y: 35, w: 168, z: 4 }); S.put('bag', { img: M('bag'), x: 79, y: 33.5, w: 50, z: 5, al: S.T('가방', 'Bolso') }); S.put('rk', { img: M('boulder'), x: 15, y: 36, w: 92, z: 4, al: S.T('바위', 'Roca') });
      S.put('sq', { act: 'sq', x: 78, y: 13, w: 106, z: 11, sh: 1, pose: 'look' }); await enter(S, 23, 14);
      await S.say('sq', '내 가방이 또 없어졌어!', '¡Otra vez perdí mi bolso!'); S.act('sq', 'sad');
      await S.say('sq', '아까까지 있었는데…', 'Hace un rato lo tenía…', ['가방은 어디에 있어요?', 'gabangeun eodie isseoyo']);
      S.show('tos', '가방이 보이면 눌러 줘.', 'Toca el bolso cuando lo veas.'); await S.pick(['bag', 'rk'], 'bag'); S.act('sq', 'stand'); S.A.bag.animate([{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }], { duration: 420, easing: 'ease-out' });
      S.show('tos', '찾았다! 어디인지 말해 주자.', '¡Ahí está! Digamos dónde.');
      await make(S, ['나무 ', { need: '아래에', w: 88 }, ' 있어요.'], ['아래에', '위에', '안에'], '나무 아래에 있어요', { 위에: () => { S.show('sq', '나무 위에?', '¿Encima del árbol?'); S.act('sq', 'look'); S.put('bag', { y: 58, t: .5 }); setTimeout(() => { S.put('bag', { y: 33.5 }); S.act('sq', 'stand'); }, 1500); }, _: huh(S, 'sq', '안에는 못 들어가는데…', 'Dentro no se puede entrar…') });
      S.act('sq', 'joy'); S.put('bag', { x: 88, y: 17, w: 44, z: 12, t: .7 }); await S.say('sq', '있다! 이 안에 널빤지가 있어.', '¡Aquí está! Dentro traigo tablas.');
      S.hush(); S.put('pl', { img: M('plank'), x: 52, y: 31, w: 132, z: 6 }); S.act('sq', 'ham'); for (let i = 0; i < 3; i++) { S.sfx('clack'); await S.wait(560); }
      S.act('sq', 'stand'); S.act('tos', 'joy'); await S.heal(.72); await S.say('sq', '끊어진 계단도 고쳤어. 가자!', 'Ya arreglé el escalón roto. ¡Vamos!'); S.gone('bag'); await climb(S, 'sq', 'tos');
    },
    async 's2-3'(S) {
      S.put('sq', { act: 'sq', x: 92, y: 26, w: 84, z: 9, sh: 1 }); await enter(S, 20, 17); S.put('blue', { act: 'blue', x: 122, y: 46, w: 100, z: 12, sh: 1 }); await S.walk('blue', 70, { y: 16 }); S.act('blue', 'sad');
      await S.say('blue', '날개를 다쳤어.', 'Me lastimé el ala.', ['약국은 어디에 있어요?', 'yakgugeun eodie isseoyo']);
      await S.say('sq', '이 아래 우리 동네 지도야.', 'Es el mapa de nuestro barrio.');
      S.act('tos', 'read'); const c = S.card(`<img src="${M('map')}" alt="" style="width:calc(var(--u)*286);height:calc(var(--u)*118);object-fit:cover;object-position:50% 61%;display:block;border-radius:10px">`, 24);
      S.show('tos', '초록 십자가가 약국이야.', 'La cruz verde es la farmacia.'); S.A.tos.__p.z = 12; const b = S.A; void b;
      c.el.style.top = '26%'; await make(S, ['학교 ', { need: '옆에', w: 70 }, ' 있어요.'], ['옆에', '위에', '아래에'], '학교 옆에 있어요', { _: huh(S, 'sq', '지도를 잘 봐. 바로 옆이잖아.', 'Mira bien el mapa. Está al lado.') });
      c.off(); S.act('tos', 'stand'); S.act('blue', 'stand'); await S.say('blue', '학교 옆! 고마워.', '¡Al lado de la escuela! Gracias.');
      S.hush(); await S.walk('blue', 124, { y: 40, keep: 1 }); await S.wait(500); await S.walk('blue', 70, { y: 16 }); S.act('blue', 'band');
      await S.say('blue', '붕대를 감았어. 위에서 또 만나!', 'Ya tengo la venda. ¡Nos vemos arriba!');
      S.act('tos', 'joy'); await S.heal(1.4, 2800); S.act('tos', 'stand'); S.hush(); await S.walk('blue', 60, { y: 84, keep: 1 }); S.gone('blue');
      await horn(S, '지금 몇 시예요?', 'jigeum myeot siyeyo', '시간을 모르는 친구인가 봐.', 'Parece que alguien no sabe la hora.'); await climb(S, 'tos', 'sq');
    },
    /* 3화 시계탑 · 밤에 사는 부엉이 */
    async 's3-1'(S) {
      S.night(.55); S.put('tw', { img: M('tower-0'), x: 62, y: 27, w: 224, z: 5 }); await enter(S, 18, 15);
      const c = S.card(`<div><b style="font-size:calc(var(--u)*20)">10월</b><div style="display:grid;grid-template-columns:repeat(7,calc(var(--u)*21));font-size:calc(var(--u)*13);line-height:calc(var(--u)*20);margin-top:4px">${Array.from({ length: 14 }, (_, i) => `<span${i === 8 ? ' style="border:2.500px solid #E0762E;border-radius:50%;font-weight:700;line-height:calc(var(--u)*17)"' : ''}>${i + 1}</span>`).join('')}</div></div>`, 29);
      await S.say('tos', '문에 달력이 있어.<br>한 날에만 동그라미가 있네.', 'Hay un calendario en la puerta.<br>Solo un día tiene círculo.');
      S.show('', '문에 쓰여 있어요.', 'En la puerta dice:', ['오늘 며칠이에요?', 'oneul myeochirieyo']); S.vo('오늘 며칠이에요?'); c.el.style.top = '33.5%';
      const sneeze = (a, b) => () => { S.show('tos', a, b); S.A.tw.animate([{ rotate: '0deg' }, { rotate: '-3deg' }, { rotate: '4deg' }, { rotate: '0deg' }], { duration: 460 }); };
      await make(S, [{ need: '시월', w: 66 }, ' ', { need: '구 일', w: 70 }, '이에요.'], ['시월', '십월', '구 일', '아홉 일'], '시월 구 일이에요', { 십월: sneeze('10월은 ‘십월’이 아니라<br>‘시월’이야.', 'El mes 10 pierde la «ㅂ»: se dice «siwol».'), '아홉 일': sneeze('날짜는 일, 이, 삼으로 읽어.', 'Los días van con «il, i, sam…».'), _: sneeze('달이 먼저, 날이 그다음이야.', 'Primero el mes y después el día.') }, 0, 49);
      c.off(); S.put('tw', { img: M('tower-1') }); S.sfx('chirp'); S.act('tos', 'joy'); await S.heal(.42); S.act('tos', 'stand');
      await S.say('tos', '10월 9일은 한글날이야.<br>그래서 이 문이 좋아하나 봐.', 'El 9 de octubre es el Día del Hangul.<br>Por eso le gusta a esta puerta.');
      S.put('owl', { act: 'owl', x: 62, y: 27, w: 60, z: 6, op: 0 }); await S.wait(60); S.put('owl', { op: 1 }); await S.say('owl', '누가 왔네? 들어와!', '¿Quién vino? ¡Pasa!'); S.hush(); S.gone('owl'); await S.up('tos', 34, { x: 62, ms: 1700, fade: 1 });
    },
    async 's3-2'(S) {
      S.night(.8); S.put('tw', { img: M('tower-0'), x: 50, y: 40, w: 190, z: 4 }); S.put('owl', { act: 'owl', x: 77, y: 16, w: 106, z: 11, sh: 1 }); await enter(S, 23, 16);
      await S.say('owl', '시계가 멈춰서<br>밤이 끝나지 않아.', 'El reloj se paró<br>y la noche no termina.');
      S.show('tos', '짧은바늘을 7로 돌려 보자.', 'Giremos la aguja corta hasta el 7.');
      await S.clock(7, 3, (x) => S.night(Math.max(0, Math.min(.8, x >= 3 && x <= 8 ? (7 - x) * .2 : .8))));
      S.night(0); S.sfx('chirp'); S.show('owl', '밝아졌다! 그럼…', '¡Se hizo de día! Entonces…', ['지금 몇 시예요?', 'jigeum myeot siyeyo']); S.vo('지금 몇 시예요?');
      await make(S, ['지금 ', { need: '일곱', w: 66 }, ' 시예요.'], ['일곱', '칠', '여섯'], '지금 일곱 시예요', { 여섯: huh(S, 'owl', '짧은바늘을 다시 봐.', 'Mira otra vez la aguja corta.'), 칠: huh(S, 'owl', '시는 하나, 둘, 셋으로 세.', 'Las horas se cuentan: hana, dul, set…') });
      S.act('owl', 'joy'); await S.heal(.72); await S.say('owl', '아침이다! 고마워.', '¡Es de mañana! Gracias.'); S.act('owl', 'yawn');
      await S.say('owl', '하아암… 나는 이제 졸려.', 'Aaah… Ahora tengo sueño.'); S.gone('tw'); await climb(S, 'owl', 'tos');
    },
    async 's3-3'(S) {
      S.put('owl', { act: 'owl', x: 74, y: 19, w: 118, z: 11, sh: 1, pose: 'sleep' }); await enter(S, 22, 18);
      await S.say('tos', '부엉이가 열쇠를 안고 잠들었네.', 'El búho se durmió abrazando la llave.');
      const clk = (h) => `<svg viewBox="0 0 60 60" style="width:calc(var(--u)*46);display:block;margin:0 auto 4px"><circle cx="30" cy="30" r="27" fill="#FFF" stroke="#6E4B33" stroke-width="3"/><path d="M30 30V11" stroke="#6E4B33" stroke-width="3" stroke-linecap="round"/><path d="M30 30V17" stroke="#E0762E" stroke-width="5" stroke-linecap="round" transform="rotate(${h * 30} 30 30)"/></svg>`, day = (t, h, a) => `<div style="width:calc(var(--u)*92)">${clk(h)}<small style="display:block;color:#7A5B3E;font-size:calc(var(--u)*15)">${t}</small>${a}</div>`;
      const c = S.card(day('아침', 7, '자요') + day('저녁', 8, '일어나요') + day('밤', 10, '놀아요'), 27);
      S.show('tos', '부엉이의 하루야. 언제 일어나지?', 'Es el día del búho. ¿Cuándo se levanta?');
      await make(S, ['저녁 ', { need: '여덟 시', w: 92 }, '에 일어나요.'], ['여덟 시', '팔 시', '일곱 시'], '저녁 여덟 시에 일어나요', { 팔시: null, '팔 시': huh(S, 'tos', '여덟 시라고 읽어.', 'Se lee "yeodeol si".'), _: huh(S, 'tos', '일곱 시에는 자고 있어.', 'A las siete está durmiendo.') }, 2300);
      c.off(); await S.say('tos', '그럼 저녁까지 기다리자.', 'Entonces esperemos hasta la noche.'); S.hush(); S.act('tos', 'sit'); S.night(.62); await S.wait(2200);
      S.act('owl', 'up'); await S.wait(500); await S.say('owl', '잘 잤다. 어, 기다렸어?', 'Qué bien dormí. ¿Me esperaste?'); S.act('tos', 'stand');
      S.act('owl', 'joy'); await S.say('owl', '자, 다음 문의 열쇠야.', 'Toma, la llave de la próxima puerta.'); S.hush(); S.night(0); await S.heal(1.4, 2800); S.act('owl', 'stand');
      await horn(S, '오늘 날씨 어때요?', 'oneul nalssi eottaeyo', '이 목소리, 들어 본 것 같은데?', 'Esa voz me suena…'); await climb(S, 'tos', 'owl');
    },
    /* 4화 바위길 · 다시 만난 파랑새 */
    async 's4-1'(S) {
      S.night(.22); S.put('blue', { act: 'blue', x: 122, y: 40, w: 104, z: 11, sh: 1 }); await enter(S, 24, 16); await S.walk('blue', 76, { y: 17 });
      await S.say('blue', '또 만났네! 날개는 다 나았어.', '¡Nos vemos otra vez! Mi ala ya sanó.');
      S.fall('rain'); S.act('blue', 'sad'); await S.wait(700); S.show('blue', '나는 젖으면 못 날아.', 'Si me mojo, no puedo volar.', ['오늘 날씨 어때요?', 'oneul nalssi eottaeyo']); S.vo('오늘 날씨 어때요?');
      await make(S, [{ need: '비', w: 48 }, '가 ', { need: '와요', w: 66 }, '.'], ['비', '해', '와요', '불어요'], '비가 와요', { _: huh(S, 'tos', '하늘에서 뭐가 내려?', '¿Qué cae del cielo?') });
      await S.say('tos', '맞다, 다람쥐가 준 우산!', '¡Claro, el paraguas de la ardilla!'); S.hush(); S.act('tos', 'umb'); S.sfx('pop'); await S.wait(500); await S.walk('blue', 50, { y: 16 }); S.act('blue', 'joy');
      await S.say('blue', '우아, 안 젖어!', '¡Ya no me mojo!'); await S.heal(.42); S.fall(''); S.night(0); await S.wait(900); S.act('blue', 'stand'); S.act('tos', 'stand');
      await S.say('tos', '비가 그쳤다. 가자!', 'Ya no llueve. ¡Vamos!'); await climb(S, 'tos', 'blue');
    },
    async 's4-2'(S) {
      const X = [['봄', 'primavera', '봄에 꽃구경을 가요', 'petal'], ['여름', 'verano', '여름에 팥빙수를 먹어요', 'rain'], ['가을', 'otoño', '가을에 책을 읽어요', 'leaf'], ['겨울', 'invierno', '겨울에 눈사람을 만들어요', 'snow']];
      X.forEach((x, i) => S.put('r' + i, { img: M('rock-' + i), x: 15 + i * 23.4, y: i % 3 ? 42 : 38, w: 84, z: 5, al: S.T(x[0], x[1]) }));
      S.put('blue', { act: 'blue', x: 77, y: 15, w: 100, z: 11, sh: 1 }); await enter(S, 23, 15);
      await S.say('blue', '사계절 바위야.', 'Son las rocas de las cuatro estaciones.'); S.show('blue', '너는 어느 계절이 좋아? 눌러 봐.', '¿Qué estación te gusta? Tócala.');
      const k = +(await S.pick(['r0', 'r1', 'r2', 'r3'])).slice(1); season = X[k][3]; S.A['r' + k].animate([{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], { duration: 500 });
      const w = S.line([X[k][2] + '.'], 28, 40); S.vo(X[k][2]); S.hush(); S.fall(season); S.mean(w, X[k][2]); await S.rest(3200); await w.off();
      S.act('blue', 'joy'); await S.say('blue', X[k][0] + '이구나! 나도 좋아해.', '¡' + X[k][1][0].toUpperCase() + X[k][1].slice(1) + '! A mí también me gusta.'); S.act('tos', 'joy'); await S.heal(.72); S.act('blue', 'stand'); S.act('tos', 'stand');
      await S.say('tos', '바위가 우리를 따라 웃는 것 같아.', 'Parece que las rocas sonríen.'); await climb(S, 'blue', 'tos');
    },
    async 's4-3'(S) {
      S.fall(season); S.put('blue', { act: 'blue', x: 78, y: 17, w: 100, z: 11, sh: 1 }); await enter(S, 26, 17); S.act('tos', 'cold'); S.still = true;
      await S.say('tos', '으으, 바람이 차다.', 'Brrr, qué viento tan frío.'); await S.say('blue', '여기 따뜻한 옷이 있어.<br>입혀 줄까?', 'Aquí hay ropa abrigada.<br>¿Se la ponemos?');
      const BD = { 신어요: ['‘신어요’는 발에 쓰는 말이야!', '¡«Sineoyo» es para los pies!'], 써요: ['‘써요’는 머리에 쓰는 말이야!', '¡«Sseoyo» es para la cabeza!'], 껴요: ['‘껴요’는 손에 쓰는 말이야!', '¡«Kkyeoyo» es para las manos!'] }, oops = (back) => { const o = {}; Object.keys(BD).forEach((k) => { o[k] = () => { S.act('tos', k === '신어요' ? 'oops' : 'oh'); S.show('tos', BD[k][0], BD[k][1]); setTimeout(() => S.act('tos', back), 1900); }; }); return o; };
      S.show('blue', '먼저 장갑!', '¡Primero, los guantes!'); await make(S, ['장갑을 ', { need: '껴요', w: 66 }, '.'], ['껴요', '신어요', '써요'], '장갑을 껴요', oops('cold')); S.act('tos', 'mit'); S.sfx('pop'); await S.wait(500);
      S.show('blue', '이번엔 모자.', 'Ahora, el gorro.'); await make(S, ['모자를 ', { need: '써요', w: 66 }, '.'], ['써요', '신어요', '껴요'], '모자를 써요', oops('mit')); S.act('tos', 'hat'); S.sfx('pop'); await S.wait(500);
      S.show('blue', '마지막은 신발!', '¡Y por último, los zapatos!'); await make(S, ['신발을 ', { need: '신어요', w: 88 }, '.'], ['신어요', '써요', '껴요'], '신발을 신어요', oops('hat')); S.act('tos', 'boot'); S.sfx('chirp');
      S.still = false; S.act('blue', 'joy'); await S.heal(1.4, 2800); await S.say('tos', '하나도 안 추워!', '¡Ya no tengo nada de frío!'); await S.say('blue', '이제 더 높이 갈 수 있겠다.', 'Ahora podemos subir más alto.'); S.act('tos', 'stand'); S.act('blue', 'stand');
      await horn(S, '슬퍼요.', 'seulpeoyo', '누가 울고 있나 봐. 빨리 가 보자.', 'Alguien está llorando. ¡Vamos rápido!'); S.fall(''); await climb(S, 'tos', 'blue');
    },
    /* 5화 곰의 쉼터 · 혼자 남은 곰 */
    async 's5-1'(S) {
      S.put('bear', { act: 'bear', x: 71, y: 19, w: 128, z: 10, sh: 1, pose: 'back0' }); await enter(S, 21, 17);
      await S.say('tos', '곰이 등을 돌리고 앉아 있네.', 'Un oso está sentado de espaldas.'); S.show('tos', '비켜 달라고 하기 전에<br>기분부터 물어보자.', 'Antes de pedirle paso, preguntemos cómo se siente.');
      await make(S, ['오늘 ', { need: '기분', w: 66 }, ' 어때요?'], ['기분', '날씨', '가방'], '오늘 기분 어때요?', { 가방: huh(S, 'tos', '가방 말고, 곰의 마음!', 'No el bolso: ¡cómo se siente el oso!'), 날씨: huh(S, 'tos', '하늘 말고, 곰의 마음!', 'No el cielo: ¡cómo se siente el oso!') });
      S.act('bear', 'peek'); await S.wait(500); await S.say('bear', '…나한테 묻는 거야?', '…¿Me lo preguntas a mí?', ['혼자 있어서 슬퍼요.', 'honja isseoseo seulpeoyo']); S.act('tos', 'think');
      await S.say('tos', '그랬구나. 우리가 옆에 있을게.', 'Ya veo. Nos quedaremos contigo.'); S.act('bear', 'sad'); S.act('tos', 'stand'); await S.heal(.42); await S.say('bear', '물어봐 줘서 고마워.', 'Gracias por preguntar.'); S.hush(); S.act('tos', 'sit'); await S.wait(1500);
    },
    async 's5-2'(S) {
      S.put('bear', { act: 'bear', x: 73, y: 19, w: 128, z: 10, sh: 1, pose: 'sad' }); await enter(S, 21, 17);
      await S.say('bear', '나는 낯을 가려.<br>너는 어떤 사람이야?', 'Soy tímido.<br>¿Y tú cómo eres?'); S.act('tos', 'you'); S.show('tos', '네 성격을 골라 줘.', 'Elige cómo eres.');
      const X = [['활발하고 다정한', 'alegre y amable'], ['차분하고 다정한', 'apacible y amable'], ['차분하고 성실한', 'apacible y responsable'], ['용감하고 긍정적인', 'valiente y optimista']];
      const i = await S.choose(X.map((x) => ({ t: x[0] + '<small>' + x[1] + '</small>' })), 1), a = '저는 ' + X[i][0] + ' 성격이에요', w = S.line([a + '.'], 43, 24); S.vo(a); S.mean(w, a, 'Soy una persona ' + X[i][1] + '.'); S.hush(); await S.rest(3600); await w.off(); S.act('tos', 'stand');
      await S.say('bear', i ? '왠지 마음이 편해진다.' : '나랑 다르네. 그래서 좋아.', i ? 'Contigo me siento tranquilo.' : 'Eres diferente a mí. Me gusta.'); await S.say('bear', '여기 앉을래?', '¿Te sientas aquí?');
      S.hush(); await S.walk('tos', 43); S.act('tos', 'sit'); await S.heal(.72); S.fall('petal'); await S.say('tos', '하늘 예쁘다.', 'Qué bonito está el cielo.'); await S.say('bear', '응. 같이 보니까 더 예뻐.', 'Sí. Juntos se ve más bonito.'); S.hush(); await S.wait(900);
    },
    async 's5-3'(S) {
      S.put('bear', { act: 'bear', x: 71, y: 18, w: 132, z: 10, sh: 1, pose: 'sad' }); await enter(S, 21, 17);
      S.show('tos', '곰아, 왜 안 일어나? 물어보자.', 'Oso, ¿por qué no te levantas? Preguntemos.');
      await make(S, [{ need: '어디가', w: 88 }, ' 아파요?'], ['어디가', '어디에', '무엇을'], '어디가 아파요?', { _: huh(S, 'tos', '‘아파요’ 앞에는 ‘이’나 ‘가’가 와.', 'Con «apayo» va «i» o «ga».') });
      await S.say('bear', '불을 피하다가 넘어졌어.', 'Me caí huyendo del fuego.', ['다리가 아파요.', 'dariga apayo']); S.show('tos', '아픈 곳을 눌러서<br>붕대를 감아 주자.', 'Toca donde le duele para vendarlo.');
      { const b = document.createElement('button'); b.type = 'button'; b.className = 'pk'; b.__ok = 1; b.setAttribute('data-nosfx', ''); b.setAttribute('aria-label', S.T('곰의 다리', 'La pierna del oso')); b.style.cssText = 'left:-8%;top:58%;width:56%;height:46%;inset:auto;left:-8%;bottom:-4%'; S.A.bear.appendChild(b); S.put('bd', { img: M('band'), x: 44, y: 30, w: 56, z: 12 }); await new Promise((r) => { b.onclick = (e) => { e.stopPropagation(); b.remove(); r(); }; }); S.put('bd', { x: 60, y: 20, w: 40, op: 0, t: .6 }); await S.wait(500); S.gone('bd'); S.act('bear', 'sit'); S.sfx('pop'); await S.wait(700); }
      S.show('tos', '이제 뭐라고 해 줄까?', '¿Qué le decimos ahora?'); await make(S, ['다리가 아프면 ', { need: '쉬세요', w: 88 }, '.'], ['쉬세요', '가세요', '먹으세요'], '다리가 아프면 쉬세요', { _: huh(S, 'tos', '다리가 아픈데?', '¡Pero le duele la pierna!') }, 2300);
      S.hush(); S.act('tos', 'sit'); S.night(.5); await S.wait(1700); S.night(0); await S.wait(900); S.act('tos', 'stand'); S.act('bear', 'joy'); await S.wait(300); await S.say('bear', '이제 안 아파! 같이 가도 돼?', '¡Ya no me duele! ¿Puedo ir con ustedes?'); S.act('tos', 'joy'); await S.heal(1.4, 2800); S.act('bear', 'stand'); S.act('tos', 'stand'); await S.say('tos', '그럼! 같이 가자.', '¡Claro! Vamos juntos.');
      await horn(S, '봉투 필요하세요?', 'bongtu pillyohaseyo', '가게가 있나 봐!', '¡Parece que hay una tienda!'); await climb(S, 'tos', 'bear');
    },
    /* 6화 산장 · 가게 주인 너구리 */
    async 's6-1'(S) {
      S.night(.3); S.put('ld', { img: M('lodge-0'), x: 55, y: 33, w: 316, z: 4 }); S.put('neo', { act: 'neo', x: 78, y: 16, w: 106, z: 11, sh: 1 }); await enter(S, 22, 15);
      S.act('neo', 'wel'); await S.say('neo', '산장에 잘 왔어!<br>표를 사면 들어갈 수 있어.', '¡Bienvenidos al refugio!<br>Se entra con boleto.'); S.act('neo', 'stand'); S.show('tos', '값을 물어보자.', 'Preguntemos el precio.');
      await make(S, ['이거 ', { need: '얼마', w: 66 }, '예요?'], ['얼마', '누구', '어디'], '이거 얼마예요?', { _: huh(S, 'neo', '응? 표 값 말이야?', '¿Eh? ¿El precio del boleto?') });
      S.show('neo', '한 장에…', 'Cada uno cuesta…', ['오천 원이에요.', 'ocheon wonieyo']); S.vo('오천 원이에요'); S.payBad = () => { S.show('neo', '표는 오천 원이야.', 'El boleto cuesta ocheon won.', ['오천 원', 'ocheon won']); }; await S.pay(5, ['천 원', '이천 원', '삼천 원', '사천 원', '오천 원', '육천 원', '칠천 원', '팔천 원']); S.payBad = null;
      S.act('neo', 'joy'); S.put('ld', { img: M('lodge-1') }); S.sfx('chirp'); await S.heal(.42); await S.say('neo', '딱 맞아! 어서 들어와.', '¡Justo! Pasen, pasen.'); S.gone('neo'); S.hush(); await S.up('tos', 36, { x: 55, ms: 1700, fade: 1 });
    },
    async 's6-2'(S) {
      S.put('ld', { img: M('lodge-1'), x: 50, y: 52, w: 250, z: 2 });
      [['deer', 13, 43, 68], ['sq', 32, 43.5, 66], ['owl', 50, 43.5, 62], ['blue', 67.5, 43.5, 62], ['bear', 87, 42.5, 76]].forEach((q) => S.put(q[0], { act: q[0], x: q[1], y: q[2], w: q[3], z: 5 })); S.put('tb', { img: M('table'), x: 50, y: 25, w: 372, z: 7 });
      S.put('neo', { act: 'neo', x: 80, y: 13, w: 100, z: 12, sh: 1 }); await enter(S, 20, 13); void [{ act: 'deer' }, { act: 'sq' }, { act: 'owl' }, { act: 'blue' }, { act: 'bear' }];
      await S.say('tos', '다들 와 있었네!', '¡Ya estaban todos aquí!'); S.act('deer', 'joy'); await S.say('deer', '여기 따뜻한 차가 맛있대.', 'Dicen que aquí el té es muy rico.'); S.act('deer', 'stand'); S.show('neo', '몇 명이야? 토순이까지 세어 봐.', '¿Cuántos son? Cuenta también a Tosuni.');
      const cups = (w, n) => { for (let i = 0; i < n; i++) S.put('c' + i, { img: M(w), x: 14 + i * 14.4, y: 42.5, w: 36, z: 9 }); };
      await make(S, ['차 ', { need: '여섯', w: 66 }, ' ', { need: '잔', w: 46 }, ' 주세요.'], ['여섯', '다섯', '잔', '마리'], '차 여섯 잔 주세요', { _: huh(S, 'neo', '몇인지 먼저, ‘잔’은 그다음!', 'Primero el número y después «jan».'), 마리: () => { S.show('neo', '여섯 마리? 찻잔이 걸어간다!', '¿Seis animalitos? ¡Las tazas caminan!'); cups('cup-w', 6); for (let i = 0; i < 6; i++) S.put('c' + i, { x: 14 + i * 14.4 + 12, t: 2.2 }); setTimeout(() => { for (let i = 0; i < 6; i++) S.gone('c' + i); }, 2600); }, 다섯: huh(S, 'neo', '한 명을 빼먹었어!', '¡Te faltó uno!') }, 2100, 32);
      S.act('neo', 'tray'); await S.wait(700); cups('cup', 6); S.sfx('chirp'); await S.heal(.72); S.act('neo', 'stand'); ['deer', 'sq', 'blue', 'bear'].forEach((k) => S.act(k, 'joy')); S.act('tos', 'joy'); await S.say('bear', '혼자 마실 때보다 따뜻해.', 'Sabe mejor que tomarlo a solas.'); S.hush(); await S.wait(1200);
    },
    async 's6-3'(S) {
      S.put('ld', { img: M('lodge-1'), x: 57, y: 35, w: 290, z: 3 }); S.put('tb', { img: M('table'), x: 66, y: 27, w: 190, z: 5 }); [0, 1, 2, 3].forEach((i) => S.put('a' + i, { img: M('apple'), x: 50 + i * 10.5, y: 35.5, w: 34, z: 6 })); S.put('neo', { act: 'neo', x: 82, y: 13, w: 104, z: 11, sh: 1 }); await enter(S, 21, 13);
      await S.say('neo', '꼭대기까지는 가게가 없어.<br>뭐 좀 사 갈래?', 'Hasta la cima no hay tiendas.<br>¿Quieren llevar algo?'); S.show('tos', '사과를 세 개 사자.', 'Compremos tres manzanas.');
      await make(S, ['사과 ', { need: '세 개', w: 70 }, ' 주세요.'], ['세 개', '세 명', '삼 개'], '사과 세 개 주세요', { '세 명': huh(S, 'neo', '사과가 사람이야?', '¿Las manzanas son personas?'), _: huh(S, 'neo', '셋은 뭐라고 세더라?', '¿Cómo se cuentan tres cosas?') });
      S.act('neo', 'bag'); [0, 1, 2].forEach((i) => S.put('a' + i, { x: 74, y: 26, op: 0, t: .5 + i * .18 })); await S.wait(800); S.show('neo', '여기 사과야.', 'Aquí tienes.', ['봉투 필요하세요?', 'bongtu pillyohaseyo']); S.vo('봉투 필요하세요?');
      const i = await S.choose([{ t: '네, 주세요<small>Sí, por favor</small>' }, { t: '아니요<small>No, gracias</small>', cls: 't' }]); S.vo(i ? '아니요' : '네, 주세요'); await S.wait(900); S.act('neo', 'joy'); await S.say('neo', i ? '배낭에 넣어 줄게.' : '봉투에 넣어 줄게. 잘 가!', i ? 'Te las pongo en la mochila.' : 'Te las pongo en la bolsa. ¡Buen viaje!'); S.act('tos', 'joy'); await S.heal(1.4, 2800); S.act('neo', 'stand'); S.act('tos', 'stand');
      await horn(S, '어제 뭐 했어요?', 'eoje mwo haesseoyo', '구름 쪽에서 들려.', 'Viene de las nubes.'); S.hush(); S.act('neo', 'wel'); ['ld', 'tb', 'a3'].forEach((k) => S.gone(k)); await S.wait(400); await S.up('tos', 60, { x: 50, fade: 1 });
    },
    /* 7화 구름 계단 · 산양 할머니 */
    async 's7-1'(S) {
      S.put('bear', { act: 'bear', x: 82, y: 13, w: 104, z: 10, sh: 1 }); await enter(S, 20, 14); await S.say('tos', '계단 돌이 섞였어.', 'Las piedras se mezclaron.');
      const X = [['어제', 'ayer', '갔어요', 53, 33], ['오늘', 'hoy', '가요', 60, 43], ['내일', 'mañana', '갈 거예요', 67, 53]]; X.forEach((x, i) => S.put('k' + i, { img: M('slab'), x: x[3], y: x[4], w: 128, z: 6 }));
      S.put('goat', { act: 'goat', x: 90, y: 58, w: 74, z: 4, pose: 'come' }); await S.say('goat', '지나온 날부터 디뎌야지.', 'Pisa primero el día que ya pasó.'); S.show('goat', '밑에서부터 어제, 오늘, 내일이야.', 'De abajo arriba: ayer, hoy y mañana.');
      const lb = X.map((x, i) => { const e = document.createElement('div'); e.style.cssText = 'position:absolute;left:103%;top:50%;translate:0 -50%;white-space:nowrap;font-size:calc(var(--u)*18);font-weight:700;color:#3F3129;-webkit-text-stroke:calc(var(--u)*4) #FFFBF3;paint-order:stroke fill'; e.textContent = x[0]; S.A['k' + i].appendChild(e); return e; }); void lb;
      const sl = X.map((x, i) => S.slot({ at: 'k' + i, rx: .5, ry: .42, w: 104, h: 38, fs: 23, need: x[2] })); await S.task({ slots: sl, pieces: ['갔어요', '가요', '갈 거예요'].map((c) => K(c)), swap: ['가요', '갈 거예요'], good: (p) => S.vo(p.key), bad: () => { huh(S, 'goat', '그날이 아닌 것 같구나.', 'Creo que no es ese día.')(); return true; } });
      S.hush(); S.act('goat', 'joy'); S.act('tos', 'joy'); await S.heal(.42); await S.say('goat', '옳지. 올라오렴.', 'Muy bien: ayer fui, hoy voy, mañana iré. ¡Sube!'); await climb(S, 'tos', 'bear');
    },
    async 's7-2'(S) {
      const fog = S.put('fog', { html: '<div style="height:calc(var(--u)*330);background:linear-gradient(rgba(244,241,246,0),#F4F1F6 38%,#F4F1F6 66%,rgba(244,241,246,0))"></div>', x: 50, y: 24, w: 460, z: 3 }); void fog;
      S.put('goat', { act: 'goat', x: 73, y: 16, w: 110, z: 11, sh: 1 }); await enter(S, 22, 16); await S.say('tos', '할머니, 이 사과 드세요.', 'Abuela, tome esta manzana.'); S.act('goat', 'apple'); await S.say('goat', '아이고, 고맙다.<br>같이 앉자꾸나.', 'Ay, gracias.<br>Sentémonos juntos.'); S.hush(); S.act('tos', 'sit'); S.act('goat', 'eat'); await S.wait(1500); S.act('goat', 'apple');
      S.show('goat', '여기까지 오느라 고생했지.', 'Seguro fue un camino largo.', ['어제 뭐 했어요?', 'eoje mwo haesseoyo']); S.vo('어제 뭐 했어요?');
      await make(S, ['어제 곰을 ', { need: '만났어요', w: 106 }, '.'], ['만났어요', '만날 거예요', '만나요'], '어제 곰을 만났어요', { _: huh(S, 'goat', '어제 일이잖니?', 'Eso fue ayer, ¿no?') }); S.put('fog', { op: .5, t: 1.2 }); await S.wait(500);
      S.show('goat', '또 뭐 했니?', '¿Y qué más hiciste?'); await make(S, ['차를 ', { need: '마셨어요', w: 106 }, '.'], ['마셨어요', '마실 거예요', '마셔요'], '차를 마셨어요', { _: huh(S, 'goat', '벌써 다 마신 거지?', 'Ya lo terminaste, ¿no?') }); S.put('fog', { op: 0, t: 1.6 }); await S.heal(.72);
      await S.say('goat', '보렴. 네가 살린 숲이<br>다 보이는구나.', 'Mira. Desde aquí se ve<br>el bosque que reviviste.'); S.act('tos', 'joy'); S.hush(); await S.wait(1000); S.act('goat', 'stand'); S.act('tos', 'stand'); await S.wait(400); await S.up('tos', 60, { x: 48, fade: 1 });
    },
    async 's7-3'(S) {
      S.put('goat', { act: 'goat', x: 75, y: 16, w: 110, z: 11, sh: 1 }); await enter(S, 22, 16); await S.say('goat', '산불이 난 날,<br>큰 돌이 굴러와 샘을 막았단다.', 'El día del incendio, una gran roca rodó y tapó el manantial.');
      S.show('goat', '이제 어떻게 할 거니?', '¿Y ahora?', ['내일 뭐 할 거예요?', 'naeil mwo hal geoyeyo']); S.vo('내일 뭐 할 거예요?');
      await make(S, ['물을 ', { need: '찾을 거예요', w: 128 }, '.'], ['찾을 거예요', '찾았어요', '찾으세요'], '물을 찾을 거예요', { 찾으세요: huh(S, 'goat', '나더러 찾으라고?', '¿Que lo haga yo?'), _: huh(S, 'goat', '벌써 찾았다고?', '¿Ya la encontraste?') }); S.act('goat', 'joy'); await S.say('goat', '좋은 눈빛이구나. 나도 가마.', 'Qué mirada tan decidida. Yo también voy.'); S.act('tos', 'joy'); await S.heal(1.4, 2800); S.act('goat', 'up'); S.act('tos', 'stand'); await S.say('goat', '저 위가 꼭대기란다.', 'Allá arriba está la cima.'); S.act('goat', 'stand');
      await horn(S, '누구세요?', 'nuguseyo', '앗, 처음에 들은 그 목소리야!', '¡Es la voz del principio!'); await climb(S, 'tos', 'goat');
    },
    /* 8화 꼭대기 · 모두 */
    async 's8-1'(S) {
      S.put('goat', { act: 'goat', x: 85, y: 16, w: 90, z: 12, sh: 1 }); S.put('sq', { act: 'sq', x: 60, y: 18, w: 78, z: 11, sh: 1 }); await enter(S, 24, 17); await S.say('tos', '꼭대기다! 저 오두막이야.', '¡La cima! Es aquella cabaña.');
      await S.say('', '오두막 안에서 물어요.', 'Preguntan desde la cabaña:', ['누구세요?', 'nuguseyo']); S.show('tos', '우리를 가족처럼 소개하자.<br>먼저 산양!', 'Presentémonos como familia.<br>¡Primero, la cabra!'); S.act('goat', 'joy');
      await make(S, ['우리 ', { need: '할머니예요', w: 128 }, '.'], ['할머니예요', '동생이에요', '할아버지예요'], '우리 할머니예요', { 할아버지예요: huh(S, 'goat', '나는 할머니란다. 호호.', 'Soy abuela, no abuelo. Jojo.'), _: huh(S, 'goat', '내가 동생이라고? 호호.', '¿Yo, tu hermanita? Jojo.') }); S.act('goat', 'stand'); S.show('tos', '그다음은 다람쥐!', '¡Ahora, la ardilla!'); S.act('sq', 'joy');
      await make(S, ['우리 ', { need: '동생이에요', w: 128 }, '.'], ['동생이에요', '할머니예요', '할아버지예요'], '우리 동생이에요', { _: huh(S, 'sq', '나 아직 어려!', '¡Todavía soy pequeña!') }); S.act('sq', 'stand'); S.sfx('clack'); await S.say('', '바람에 문이 열려요.<br>안에는 아무도 없어요.', 'El viento abre la puerta.<br>No hay nadie.');
      S.act('tos', 'hold'); await S.say('tos', '이상하네. 거기 누구세요?', 'Qué raro. ¿Quién está ahí?', ['누구세요?', 'nuguseyo']); await S.say('', '똑같은 말이 돌아와요.', 'Vuelve la misma pregunta.', ['누구세요?', 'nuguseyo']); S.act('tos', 'oh'); await S.wait(500); await S.say('tos', '메아리였어!', '¡Era el eco!');
      S.put('deer', { act: 'deer', x: 122, y: 32, w: 72, z: 9, sh: 1 }); await S.walk('deer', 49, { y: 32 }); await S.say('deer', '…내가 무서울 때마다 한 말이야.<br>그게 산을 돌고 있었구나.', '…Eso decía yo cada vez que tenía miedo. Daba vueltas por la montaña.'); S.act('deer', 'joy'); S.act('tos', 'joy'); await S.heal(.42); await S.say('deer', '이제는 안 무서워.', 'Ya no tengo miedo.'); S.hush(); await S.wait(700);
    },
    async 's8-2'(S) {
      S.put('bd', { img: M('boulder'), x: 32, y: 35, w: 168, z: 6 }); S.put('bear', { act: 'bear', x: 78, y: 33, w: 104, z: 8, sh: 1 }); S.put('deer', { act: 'deer', x: 84, y: 16, w: 84, z: 12, sh: 1 }); await enter(S, 20, 16);
      await S.say('tos', '이 돌이 샘을 막고 있어.', 'Esta roca tapa el manantial.'); S.show('bear', '나한테 맡겨 줘.', 'Déjenmelo a mí.'); await make(S, ['곰은 돌을 ', { need: '밀 수', w: 70 }, ' 있어요.'], ['밀 수', '먹을 수', '입을 수'], '곰은 돌을 밀 수 있어요', { '먹을 수': huh(S, 'bear', '돌은 딱딱해서 못 먹어!', '¡Las piedras no se comen!'), _: huh(S, 'bear', '돌을 입으라고?', '¿Que me ponga una piedra?') }, 2400, 30);
      S.hush(); await S.walk('bear', 62, { y: 35 }); S.act('bear', 'push'); S.sfx('clack'); S.put('bd', { x: 30, t: .8 }); await S.wait(1000); await S.say('bear', '으으, 조금만 더!', '¡Uf, un poco más!'); await S.say('deer', '나도!', '¡Yo también!', ['저도 하고 싶어요.', 'jeodo hago sipeoyo']);
      S.hush(); await S.walk('deer', 70, { y: 18 }); await S.walk('tos', 38); S.act('tos', 'joy'); S.show('tos', '다 같이!', '¡Todos juntos!'); await make(S, ['저도 ', { need: '하고 싶어요', w: 128 }, '.'], ['하고 싶어요', '했어요', '하세요'], '저도 하고 싶어요', { 하세요: huh(S, 'deer', '나한테 시키는 거야?', '¿Me lo pides a mí?'), _: huh(S, 'deer', '아직 안 했어!', '¡Todavía no lo hicimos!') }, 0, 30);
      S.act('bear', 'push'); S.sfx('clack'); const bd = S.A.bd; bd.style.transition = 'left 1.7s cubic-bezier(.5,0,.8,.6),rotate 1.7s cubic-bezier(.5,0,.8,.6),opacity .4s ease 1.4s'; bd.style.rotate = '-320deg'; S.put('bd', { x: -40 }); await S.wait(1500); S.put('sp', { img: M('spring'), x: 30, y: 36, w: 172, z: 5 }); S.sfx('chirp'); S.act('bear', 'joy'); S.act('deer', 'joy'); S.act('tos', 'jump'); await S.heal(.72, 2600); await S.say('deer', '물이다! 우리가 해냈어!', '¡Agua! ¡Lo logramos!'); S.hush(); await S.wait(800);
    },
    async 's8-3'(S) {
      S.put('sp', { img: M('spring'), x: 46, y: 36, w: 176, z: 5 }); S.put('goat', { act: 'goat', x: 82, y: 17, w: 96, z: 11, sh: 1 }); await enter(S, 22, 17); await S.say('goat', '물에게 가고 싶은 곳을 말해 주렴.<br>멀리멀리 흘러갈 거야.', 'Dile al agua adónde quieres ir.<br>Llegará muy, muy lejos.'); S.act('tos', 'you'); S.show('tos', '한국 어디에 가고 싶어?', '¿Adónde quieres ir en Corea?');
      const X = [['서울', 'la capital'], ['부산', 'el mar'], ['경주', 'la historia'], ['제주', 'la isla']], i = await S.choose(X.map((x) => ({ t: x[0] + '<small>' + x[1] + '</small>' })), 1), a = '저는 ' + X[i][0] + '에 가고 싶어요', w = S.line([a + '.'], 43, 24); S.vo(a); S.mean(w, a, 'Quiero ir a ' + ['Seúl', 'Busan', 'Gyeongju', 'Jeju'][i] + '.'); S.hush(); await S.rest(3000); await w.off(); S.act('goat', 'joy'); await S.say('goat', '물이 들었구나.', 'El agua te escuchó.'); S.hush();
      ['sp', 'goat', 'tos'].forEach((k) => S.gone(k)); await S.scene('media/jr-p-r3.webp'); S.show('', '손가락으로 위에서 아래로<br>물길을 그어 주세요.', 'Dibuja con el dedo el camino del agua, de arriba abajo.'); await S.flow('media/jr-p-w3.webp'); S.sfx('chirp'); S.hush(); await S.wait(1500);
      for (const n of ['w2', 'w1']) { await S.scene('media/jr-p-' + n + '.webp'); const f = document.getElementById('hl-trek').shadowRoot.querySelector('.fw'); if (f) f.remove(); await S.wait(1900); }
      S.put('deer', { act: 'deer', x: 80, y: 16, w: 100, z: 11, sh: 1 }); await enter(S, 24); await S.say('deer', '물이 우리 숲까지 왔어!', '¡El agua llegó a nuestro bosque!'); S.show('tos', '마지막으로 불어 볼까?', '¿Tocamos el cuerno una última vez?'); await S.wait(1500); S.hush(); S.sfx('bell'); await S.act('tos', 'blow'); await S.wait(900);
      const E = ['저는 토순이예요', '나무 아래에 있어요', '지금 일곱 시예요', '비가 와요', '다리가 아프면 쉬세요', '사과 세 개 주세요', '어제 곰을 만났어요', '저도 하고 싶어요']; for (let k = 0; k < E.length; k++) { const l = S.line([E[k] + '.'], 24 + (k % 3) * 11, 50); l.classList.add('ec'); S.vo(E[k]); setTimeout(() => l.off(), 2100); await S.rest(1650); }
      await S.wait(700); S.act('tos', 'joy'); S.act('deer', 'joy'); await S.say('tos', '우리가 한 말이 다 돌아왔어.', 'Volvieron todas nuestras palabras.'); await S.say('deer', '산이 전부 기억하고 있었구나.', 'La montaña lo recordaba todo.'); S.hush(); await S.title(S.T('산꼭대기 샘', 'El manantial de la cima'), S.T('끝', 'Fin'));
    },
  };
  const BK = {}; for (let n = 2; n <= 8; n++) ['a', 'b', 'c'].forEach((c, i) => { BK['ss' + n + c] = 's' + n + '-' + (i + 1); });
  /* 완성한 문장과 큰 한국어 말의 뜻 */
  const MEAN = {'이것은 무엇입니까?': '¿Qué es esto?', '이것은 우산입니다': 'Esto es un paraguas.', '이것은 가방입니다': 'Esto es un bolso.', '나무 아래에 있어요': 'Está debajo del árbol.', '약국은 어디에 있어요?': '¿Dónde está la farmacia?', '학교 옆에 있어요': 'Está al lado de la escuela.', '지금 몇 시예요?': '¿Qué hora es?', '오늘 며칠이에요?': '¿Qué fecha es hoy?', '시월 구 일이에요': 'Es 9 de octubre.', '지금 일곱 시예요': 'Son las siete.', '저녁 여덟 시에 일어나요': 'Se levanta a las ocho de la noche.', '오늘 날씨 어때요?': '¿Qué tiempo hace hoy?', '비가 와요': 'Está lloviendo.', '봄에 꽃구경을 가요': 'En primavera voy a ver las flores.', '여름에 팥빙수를 먹어요': 'En verano como patbingsu.', '가을에 책을 읽어요': 'En otoño leo libros.', '겨울에 눈사람을 만들어요': 'En invierno hago muñecos de nieve.', '장갑을 껴요': 'Me pongo los guantes.', '모자를 써요': 'Me pongo el gorro.', '신발을 신어요': 'Me pongo los zapatos.', '슬퍼요': 'Estoy triste.', '오늘 기분 어때요?': '¿Cómo te sientes hoy?', '혼자 있어서 슬퍼요': 'Estoy triste porque estoy solo.', '어디가 아파요?': '¿Qué te duele?', '다리가 아파요': 'Me duele la pierna.', '다리가 아프면 쉬세요': 'Si te duele la pierna, descansa.', '봉투 필요하세요?': '¿Necesita una bolsa?', '이거 얼마예요?': '¿Cuánto cuesta esto?', '오천 원이에요': 'Son cinco mil wones.', '오천 원': 'cinco mil wones', '차 여섯 잔 주세요': 'Seis tazas de té, por favor.', '사과 세 개 주세요': 'Tres manzanas, por favor.', '어제 뭐 했어요?': '¿Qué hiciste ayer?', '어제 곰을 만났어요': 'Ayer conocí al oso.', '차를 마셨어요': 'Tomé té.', '내일 뭐 할 거예요?': '¿Qué vas a hacer mañana?', '물을 찾을 거예요': 'Voy a buscar el agua.', '우리 할머니예요': 'Es mi abuela.', '우리 동생이에요': 'Es mi hermana menor.', '곰은 돌을 밀 수 있어요': 'El oso puede empujar la roca.', '저도 하고 싶어요': 'Yo también quiero hacerlo.'};
  H.add(EPS, BK, MEAN);
})();
