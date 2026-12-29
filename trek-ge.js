/* 꽃잎 에피소드 「구름 위 편지」 1~8화 (무대는 trek.js). 시나리오: Docs "새싹 · 꽃잎 에피소드 시나리오"
   손동작 = 하늘에 뜬 말 돌에 말을 놓아 문장 만들기. 화가 끝나면 편지에 한 줄 + 꽃잎 하나. 마루는 늘 함께.
   이야기 말은 반말, 학생이 만드는 문장은 존댓말. 학생용 앱에도 있음(2026-12-27 19:49 사장님) */
(() => {
  'use strict';
  const H = window.HLTrek; if (!H) return;
  const { K, enter } = H, M = (n) => 'media/ep-' + n + '.webp';
  /* 말 돌 놓기. '+가' = 앞말에 붙는 돌. wrong = 틀린 말마다의 반응 */
  const lay = async (S, parts, cards, say, wrong, o) => { o = o || {}; const w = S.way(parts, o.y || 33); let no = 0; await S.task({ slots: w.slots, pieces: cards.map((c) => (o.sm ? Object.assign(K(c), { sm: 1 }) : K(c))), bad: (p) => { const f = wrong && (wrong[p.key] || wrong._); if (f) { no = 1; f(); return true; } return false; } }); if (no) S.hush(); /* 틀렸을 때 한 말이 남지 않게 */ S.vo(say); S.mean(w, say, o.es, (o.y || 33) > 45); if ((o.y || 33) > 45) no = 0; await S.rest(Math.max(o.ms || 0, 2700)); await w.off(); };
  const huh = (S, k, a, b, back) => () => { S.show(k, a, b); const e = S.A[k]; if (e && e.__a && e.__a.has('oh')) { S.act(k, 'oh'); setTimeout(() => S.act(k, back || 'stand'), 1200); } };
  /* 편지 받는 사람(1-1에서 고름, 이 휴대폰에만) */
  const TO = [['가족', 'para mi familia'], ['친구', 'para un amigo o amiga'], ['나', 'para mí']];
  const who = () => { try { return TO[+localStorage.getItem('yoolmi-trek-to')] || TO[1]; } catch (e) { return TO[1]; } };
  const LINES = ['공원에서 꽃을 봐요.', '하늘이 맑고 예뻐요.', '천천히 가요.', '저는 한국어를 공부해요.', '날씨가 춥지만 꽃이 피었어요.', '같이 가자.', '꽃이 필 거예요.', '등불이 보여요.'];
  const write = async (S, n, keep) => { S.hush(); const w = await S.letter(who()[0] + '에게', LINES.slice(0, n), keep); if (S.A.maru) { S.act('maru', 'jump'); await S.wait(700); } return w; };
  /* 들어오기 · 나가기: 토순이와 마루가 나란히. 다른 친구는 그 뒤로 */
  const come = async (S, x) => { S.put('maru', { act: 'maru', x: -52, y: 15, w: 94, z: 13, sh: 1 }); setTimeout(() => S.walk('maru', 43), 250); await enter(S, x || 18, 17); await S.wait(420); };
  const leave = async (S, more) => { S.hush(); await S.wait(120); (more || []).forEach((k, i) => setTimeout(() => S.walk(k, 138, { keep: 1 }), i * 160)); S.walk('maru', 135, { keep: 1 }); await S.wait(260); await S.walk('tos', 130, { keep: 1 }); };
  const sprout = '<svg viewBox="0 0 60 60"><path d="M30 56V30" stroke="#5B3A24" stroke-width="8" stroke-linecap="round"/><path d="M30 55V30" stroke="#9CC25B" stroke-width="3.500" stroke-linecap="round"/><path d="M30 32C10 34 6 20 8 10C24 10 32 18 30 32ZM30 32C50 34 54 20 52 10C36 10 28 18 30 32Z" fill="#9CC25B" stroke="#5B3A24" stroke-width="3" stroke-linejoin="round"/></svg>';
  const soil = '<svg viewBox="0 0 90 44"><path d="M5 38C8 16 28 6 45 7C64 6 82 17 85 38Q45 46 5 38Z" fill="#B98A5E" stroke="#5B3A24" stroke-width="3.500" stroke-linejoin="round"/><path d="M28 23Q32 19 37 22M52 27Q57 23 62 26" fill="none" stroke="#5B3A24" stroke-width="3" stroke-linecap="round"/></svg>';

  /* 성문의 문짝: 배경의 둥근 문 자리에 맞춰 그림 */
  const door = (S) => { const f = S.onBg('<svg viewBox="0 0 160 140" preserveAspectRatio="none" style="width:100%;height:100%;overflow:visible"><defs><clipPath id="dr"><path d="M1 140V66C1 22 38 1 80 1C122 1 159 22 159 66V140Z"/></clipPath></defs><g clip-path="url(#dr)">' + [0, 1].map((k) => `<g class="lf${k}" style="transition:transform 1.3s cubic-bezier(.5,0,.3,1);transform-origin:${k ? 160 : 0}px 70px"><rect x="${k * 80}" y="0" width="80" height="140" fill="#BE8658"/><path d="M${k * 80 + 27} 0V140M${k * 80 + 53} 0V140" stroke="#8A5A38" stroke-width="2" fill="none"/><path d="M${k * 80} 48H${k * 80 + 80}M${k * 80} 116H${k * 80 + 80}" stroke="#8A5A38" stroke-width="7"/><path d="M80 0V140" stroke="#6B3F26" stroke-width="3"/><circle cx="${k ? 92 : 68}" cy="86" r="6.500" fill="none" stroke="#F1C56A" stroke-width="3.500"/></g>`).join('') + '</g></svg>', 50.8, 60.7, 18, 10.6); return () => [0, 1].forEach((k) => { f.querySelector('.lf' + k).style.transform = 'scaleX(.1)'; }); };

  const EPS = {
    /* 1화 꽃 마을 · 꽃집 토순이 */
    async 'g1-1'(S) {
      S.put('flo', { act: 'flo', x: 83, y: 18, w: 108, z: 10, sh: 1, pose: 'doze' }); await enter(S, 19, 17);
      await S.say('tos', '산불이 난 뒤로 안개가 내려앉아<br>하늘 마을이 잠들었대.', 'Tras el incendio bajó la niebla y el pueblo del cielo se durmió.');
      const p = S.put('pp', { img: M('paper'), x: 47, y: 24, w: 62, z: 14 }); void p; S.act('tos', 'you'); S.show('tos', '궁전 등불에 편지를 실으면<br>어디든 간대. 누구에게 쓸래?', 'El farol del palacio lleva cartas a cualquier lugar. ¿A quién le escribes?');
      const i = await S.choose(TO.map((x) => ({ t: x[0] + '<small>' + x[1] + '</small>' })), 1); try { localStorage.setItem('yoolmi-trek-to', i); } catch (e) {} S.gone('pp'); S.act('tos', 'stand');
      [0, 1, 2].forEach((k) => S.put('f' + k, { html: S.flower(1, 1), x: 42 + k * 10, y: 17 + (k % 2) * 2.5, w: 44, z: 9 }));
      S.act('flo', 'rub'); await S.say('flo', '하암… 꽃 이름도 잊어버렸어.', 'Aaah… Hasta olvidé cómo se llama.', ['이건 뭐예요?', 'igeon mwoyeyo']); S.act('flo', 'stand');
      await lay(S, ['이건', { need: '꽃' }, '+이에요.'], ['꽃', '돌', '빵'], '이건 꽃이에요', { 돌: huh(S, 'flo', '돌에서 향기가 나?', '¿Una piedra con perfume?'), _: huh(S, 'flo', '먹는 거였어?', '¿Se comía?') });
      S.show('flo', '맞다, 꽃! 몇 송이야?', '¡Eso, una flor! ¿Cuántas hay?');
      await lay(S, [{ need: '세' }, '송이', '있어요.'], ['세', '셋', '삼'], '세 송이 있어요', { 셋: huh(S, 'flo', "'송이' 앞에서는 짧아져.", 'Delante de «songi» se acorta.'), _: huh(S, 'flo', '하나, 둘… 그다음은?', 'Hana, dul… ¿y luego?') });
      S.hush(); for (let k = 0; k < 3; k++) { S.A['f' + k].innerHTML = S.flower(1, 0); S.sfx('pop'); await S.wait(330); } S.act('flo', 'joy'); S.heal(.42);
      S.put('maru', { act: 'maru', x: 128, y: 15, w: 94, z: 13, sh: 1 }); await S.walk('maru', 54, {}); S.act('flo', 'stand'); await S.say('maru', '나는 마루야. 궁전에 살아.<br>같이 가도 돼?', 'Soy Maru. Vivo en el palacio.<br>¿Puedo ir con ustedes?'); S.act('tos', 'joy'); await S.say('tos', '좋아, 같이 가자!', '¡Claro, vamos juntos!');
      S.act('maru', 'joy'); S.act('flo', 'seed'); await S.say('flo', '이 씨앗도 가져가.<br>심을 곳이 있을 거야.', 'Llévense estas semillas.<br>Ya encontrarán dónde plantarlas.'); S.hush(); S.act('tos', 'stand'); await S.wait(700);
    },
    async 'g1-2'(S) {
      S.put('pc', { img: M('pic-0'), x: 50, y: 49, w: 208, z: 6 }); S.put('flo', { act: 'flo', x: 83, y: 18, w: 104, z: 10, sh: 1 }); await come(S);
      await S.say('flo', '그림이 멈춰 버렸어.', 'El cuadro se quedó quieto.'); S.show('maru', '돌에 쓴 말대로 움직일 거야.', 'Hará lo que digan las piedras.');
      let bz = 0; const pic = (n, back) => { S.put('pc', { img: M('pic-' + n) }); if (back) { clearTimeout(bz); bz = setTimeout(() => S.A.pc && S.put('pc', { img: M('pic-0') }), 2600); } };
      await lay(S, ['토순이', { need: '가' }, '사과', { need: '를', glue: 1 }, '먹어요.'].map((x) => (x.need === '가' ? { need: '가', glue: 1 } : x)), ['가', '를', '에서'], '토순이가 사과를 먹어요', { 에서: huh(S, 'maru', '토순이는 장소가 아니야!', '¡Tosuni no es un lugar!'), _: () => { pic(2, 1); S.show('tos', '으악, 사과가 나를 쫓아와!', '¡Ay, la manzana me persigue!'); S.act('tos', 'oh'); setTimeout(() => S.act('tos', 'stand'), 1500); } }, { y: 53 });
      clearTimeout(bz); pic(1); S.act('tos', 'joy'); await S.heal(.72); await S.say('maru', '이번엔 토순이가 먹었네!', '¡Ahora sí se la comió Tosuni!'); S.act('flo', 'joy'); S.hush(); await S.wait(900);
    },
    async 'g1-3'(S) {
      S.put('flo', { act: 'flo', x: 83, y: 18, w: 104, z: 10, sh: 1 }); await come(S);
      await S.say('flo', '공원 끝에서 길이 끊겼어.', 'El camino se corta al final del parque.'); S.show('maru', '문장을 만들면 돌이 놓일 거야.', 'Con cada frase aparece una piedra.');
      await lay(S, ['공원', { need: '에서', glue: 1 }, '꽃을', '봐요.'], ['에서', '에', '이'], '공원에서 꽃을 봐요', { 이: huh(S, 'maru', '공원이 꽃을 본다고?', '¿El parque mira las flores?'), _: huh(S, 'maru', '거기에서 꽃을 보는 거잖아.', 'Es donde haces algo: ver flores.') });
      S.put('s0', { img: M('slab'), x: 58, y: 11, w: 92, z: 3 }); S.sfx('pop'); S.show('flo', '하나 놓였다! 이제 어디에 가?', '¡Ya hay una! ¿Y adónde van?');
      await lay(S, ['연못', { need: '에', glue: 1 }, '가요.'], ['에', '에서', '이'], '연못에 가요', { 이: huh(S, 'maru', '연못이 걸어간다고?', '¿El estanque camina?'), _: huh(S, 'maru', '가는 곳을 말해 줘.', 'Di adónde vamos.') });
      S.put('s1', { img: M('slab'), x: 84, y: 10, w: 92, z: 3 }); S.sfx('pop'); S.act('tos', 'joy'); await S.heal(1.4, 2800); S.act('tos', 'stand'); await S.say('tos', '편지에도 한 줄 쓰자.', 'Escribamos una línea en la carta.'); await write(S, 1); await S.say('maru', '봐, 꽃잎이 하나 피었어!', '¡Mira, salió un pétalo!'); S.act('flo', 'joy'); await leave(S);
    },
    /* 2화 꽃길 · 꽃집 토순이 */
    async 'g2-1'(S) {
      S.put('flo', { act: 'flo', x: 83, y: 18, w: 108, z: 10, sh: 1, pose: 'doze' }); await come(S);
      S.act('flo', 'rub'); await S.say('flo', '으음, 깜빡 졸았네.', 'Mmm, me quedé dormida.', ['뭐 하고 있어요?', 'mwo hago isseoyo']); S.act('flo', 'stand'); S.put('pp', { img: M('paper'), x: 31, y: 24, w: 46, z: 14 });
      await lay(S, ['편지를', { need: '쓰고' }, '있어요.'], ['쓰고', '먹고', '자고'], '편지를 쓰고 있어요', { 먹고: huh(S, 'maru', '편지는 맛없을 텐데.', 'Las cartas no saben rico.'), _: huh(S, 'flo', '그건 나지!', '¡Esa soy yo!') });
      S.act('flo', 'joy'); await S.heal(.42); await S.say('flo', '와, 다 쓰면 나도 보여 줘!', '¡Qué lindo! Cuando la acabes, me la enseñas.'); S.gone('pp'); S.hush(); S.act('tos', 'joy'); await S.wait(900);
    },
    async 'g2-2'(S) {
      await come(S); S.fall('petal'); S.wind(-1); S.act('maru', 'duck'); await S.say('maru', '바람 때문에 못 걷겠어.', 'Con este viento no puedo caminar.'); S.act('maru', 'stand');
      S.show('tos', '바람은 말끝을 듣고 분대.', 'Dicen que el viento escucha el final de las palabras.');
      await lay(S, ['노래를', { need: '들으면서' }, '걸어요.'], ['들으면서', '듣지만', '들어서'], '노래를 들으면서 걸어요', { 듣지만: () => { S.show('maru', '으악, 더 세졌어!', '¡Ay, sopla más fuerte!'); S.act('maru', 'duck'); S.wind(-1); setTimeout(() => S.act('maru', 'stand'), 1500); }, _: huh(S, 'maru', '두 가지를 같이 하는 말이야.', 'Son dos cosas al mismo tiempo.') });
      S.wind(1); S.act('tos', 'joy'); await S.wait(700); await S.say('tos', '바람이 등을 밀어 줘!', '¡El viento nos empuja por detrás!'); S.hush(); S.walk('maru', 78); await S.wait(200); await S.walk('tos', 52); await S.heal(.72); S.wind(0); await S.wait(500);
    },
    async 'g2-3'(S) {
      S.put('flo', { act: 'flo', x: 83, y: 18, w: 104, z: 10, sh: 1 }); await come(S);
      await S.say('flo', '하늘이 어땠는지 생각이 안 나.', 'Ya no recuerdo cómo era el cielo.'); S.show('maru', '안개 사이로 보여. 말해 줘!', 'Se ve entre la niebla. ¡Díselo!');
      await lay(S, ['하늘이', { need: '맑고' }, '예뻐요.'], ['맑고', '맵고', '작고'], '하늘이 맑고 예뻐요', { 맵고: huh(S, 'maru', '하늘을 먹어 봤어?', '¿Probaste el cielo? ¿Pica?'), _: huh(S, 'flo', '하늘은 엄청 큰데?', '¡Pero si el cielo es enorme!') });
      S.act('maru', 'joy'); await S.heal(1.4, 2800); S.fall('petal'); S.act('flo', 'stand'); await S.say('flo', '맞아, 이런 하늘이었어!', '¡Sí, así era el cielo!'); S.act('maru', 'stand'); await write(S, 2); await S.say('maru', '저기 연못 섬이 보여!', '¡Allá se ve la isla del estanque!'); S.act('flo', 'joy'); await S.say('flo', '잘 가! 조심해!', '¡Adiós! ¡Con cuidado!'); await leave(S);
    },
    /* 3화 연못 · 뱃사공 할머니 */
    async 'g3-1'(S) {
      S.put('b1', { img: M('boat-1'), x: 78, y: 28, w: 138, z: 6 }); S.put('b0', { img: M('boat-0'), x: 50, y: 34, w: 108, z: 5 }); await come(S);
      await S.say('maru', '배가 두 척 있네.', 'Hay dos barcas.'); S.show('tos', '어떤 배를 탈까?', '¿En cuál subimos?');
      await lay(S, [{ need: '새' }, '배를', '타요.'], ['새', '헌', '빵'], '새 배를 타요', { 빵: huh(S, 'maru', '빵 배는 젖으면 녹아!', '¡Una barca de pan se deshace!'), _: () => { S.show('tos', '앗, 발이 젖었어!', '¡Ay, me mojé los pies!'); S.act('tos', 'oh'); S.put('b0', { y: 32, t: .8 }); setTimeout(() => { S.act('tos', 'stand'); if (S.A.b0) S.put('b0', { y: 34, t: .8 }); }, 1700); } });
      S.act('maru', 'jump'); S.act('tos', 'joy'); await S.heal(.42); await S.say('maru', '새 배는 물이 안 새!', '¡A la barca nueva no le entra agua!'); S.hush(); await S.wait(700);
    },
    async 'g3-2'(S) {
      S.put('b1', { img: M('boat-1'), x: 76, y: 22.5, w: 176, z: 9 }); S.put('ferry', { act: 'ferry', x: 76, y: 28, w: 104, z: 8, pose: 'sleep' }); await come(S);
      await S.say('tos', '쉿, 사공 할머니가 자고 있어.', 'Shh, la abuela barquera está dormida.'); S.show('maru', '깨우지 않게 타자.', 'Subamos sin despertarla.');
      await lay(S, ['조용', { need: '히', glue: 1 }, '타요.'], ['히', '들', '개'], '조용히 타요', { 들: huh(S, 'maru', "'들'은 여럿일 때 붙여.", '«Deul» es para varios.'), _: huh(S, 'maru', '조용개? 그런 개도 있어?', '¿«Joyong-gae»? ¿Qué perro es ese?') });
      S.hush(); await S.walk('maru', 50, { v: 70 }); await S.wait(300); S.sfx('clack'); S.act('maru', 'oh'); await S.wait(500); S.act('ferry', 'lift'); await S.say('ferry', '오랜만에 손님이구나.', 'Hacía tiempo que no venía nadie.'); S.act('maru', 'stand'); await S.heal(.72); await S.say('ferry', '조용히 타 줘서 고맙다.<br>푹 잤어.', 'Gracias por subir en silencio.<br>Dormí muy bien.'); S.hush(); S.act('tos', 'joy'); await S.wait(900);
    },
    async 'g3-3'(S) {
      const all = (d, t) => ['tos', 'maru', 'ferry', 'bt'].forEach((k) => S.put(k, { x: X[k] += d, t })), X = { tos: 25, maru: 49, ferry: 74, bt: 50 };
      S.put('bt', { img: M('boat-1'), x: 50, y: 21, w: 340, z: 14 }); S.put('tos', { act: 'tos', x: 25, y: 30, w: 104, z: 10 }); S.put('maru', { act: 'maru', x: 49, y: 30, w: 88, z: 11 }); S.put('ferry', { act: 'ferry', x: 74, y: 29, w: 104, z: 10, pose: 'oar' }); S.put('rk', { img: M('boulder'), x: 106, y: 29, w: 96, z: 6 }); await S.wait(900);
      await S.say('ferry', '안개 속에 바위가 있단다.', 'Hay una roca entre la niebla.'); S.show('ferry', '어떻게 갈까?', '¿Cómo vamos?');
      await lay(S, [{ need: '천천히' }, '가요.'], ['천천히', '빨리', '높이'], '천천히 가요', { 높이: huh(S, 'maru', '배는 못 날아!', '¡Las barcas no vuelan!'), _: () => { S.show('maru', '콩! 부딪혔잖아!', '¡Pum! ¡Chocamos!'); S.act('maru', 'duck'); all(7, .35); S.sfx('clack'); setTimeout(() => { all(-7, 1.1); S.act('maru', 'stand'); }, 520); } }, { y: 28 });
      S.hush(); S.put('rk', { x: -30, t: 4.4 }); all(2, 2.2); S.heal(1.4, 4200); await S.wait(2300); all(-2, 2.2); await S.wait(2300); S.act('maru', 'joy'); await S.say('maru', '지나갔다!', '¡Ya pasamos!'); S.act('maru', 'stand'); await write(S, 3); await S.say('ferry', '저기 돌다리에서 내리자.', 'Bajemos allá, en el puente de piedra.'); S.hush(); await S.wait(700);
    },
    /* 4화 돌다리 · 뱃사공 할머니 */
    async 'g4-1'(S) {
      S.put('ferry', { act: 'ferry', x: 80, y: 17, w: 112, z: 10, sh: 1 }); await come(S);
      await S.say('ferry', '말을 순서대로 놓아야<br>건널 수 있는 다리란다.', 'Este puente solo se cruza con las palabras en orden.'); S.show('maru', '토순이가 무엇을, 어떻게 해?', '¿Qué hace Tosuni? ¿Con qué?');
      await lay(S, ['토순이가', { need: '다리를' }, { need: '건너요', end: '.' }], ['다리를', '건너요', '먹어요'], '토순이가 다리를 건너요', { 먹어요: huh(S, 'maru', '다리를 먹는다고? 이 아파!', '¿Comerse el puente? ¡Ay, mis dientes!'), _: huh(S, 'ferry', '하는 일은 맨 끝이란다.', 'La acción va al final.') }, { ms: 2200 });
      S.act('tos', 'joy'); S.act('maru', 'jump'); await S.heal(.42); await S.say('maru', '이제 건널 수 있어!', '¡Ya podemos cruzar!'); S.hush(); await S.wait(700);
    },
    async 'g4-2'(S) {
      S.put('ferry', { act: 'ferry', x: 80, y: 17, w: 112, z: 10, sh: 1 }); await come(S);
      S.act('ferry', 'box'); await S.say('ferry', '배고프지? 도시락 먹자.', '¿Tienen hambre? Traje almuerzo.'); S.show('maru', "'저는 먹어요'? 뭘 먹어?", '¿«Yo como»? ¿Qué comes?');
      await lay(S, ['저는', { need: '밥을' }, '먹어요.'], ['밥을', '밥이', '밥에'], '저는 밥을 먹어요', { 밥에: huh(S, 'maru', '밥은 가는 곳이 아니야!', '¡El arroz no es un lugar!'), _: huh(S, 'maru', '밥이 너를 먹어?', '¿El arroz te come a ti?') }); S.act('tos', 'eat'); S.act('maru', 'joy');
      S.show('ferry', '누가 웃는 거니?', '¿Quién se ríe?'); await S.wait(700); await lay(S, [{ need: '마루가' }, '웃어요.'], ['마루가', '마루를', '마루에'], '마루가 웃어요', { _: huh(S, 'maru', '내가 웃는 건데?', '¡El que se ríe soy yo!', 'joy') });
      S.act('tos', 'stand'); S.act('ferry', 'stand'); S.show('maru', '할머니는 뭐 해?', '¿Y la abuela?'); S.act('ferry', 'joy'); S.notes(80, 36, 60); await lay(S, ['할머니가', '노래를', { need: '불러요', end: '.' }], ['불러요', '예뻐요', '먹어요'], '할머니가 노래를 불러요', { 먹어요: huh(S, 'maru', '노래는 무슨 맛이야?', '¿A qué sabe una canción?'), _: huh(S, 'ferry', '노래를 어떻게 한다고?', '¿Qué hago con la canción?') });
      S.act('ferry', 'joy'); S.sfx('chirp'); S.act('maru', 'jump'); await S.heal(.72); S.notes(); await S.say('ferry', '빈 돌이 하나도 없구나.', 'Ya no falta ninguna piedra.'); S.hush(); await S.wait(700);
    },
    async 'g4-3'(S) {
      S.put('ferry', { act: 'ferry', x: 80, y: 17, w: 112, z: 10, sh: 1 }); await come(S);
      await S.say('', '안개 너머에서 누가 불러요.<br>“저는 공부해요 한국어를!”', 'Alguien llama desde la niebla:<br>“¡Yo estudio coreano!”'); S.act('maru', 'think'); S.show('maru', '우리도 한국어로 대답하자!', '¡Respondamos en coreano!');
      await lay(S, ['저는', { need: '한국어를' }, { need: '공부해요', end: '.' }], ['한국어를', '공부해요', '한국어에'], '저는 한국어를 공부해요', { 한국어에: huh(S, 'maru', '공부하는 것에는 ‘를’!', 'Lo que estudias lleva «reul».'), _: huh(S, 'maru', '하는 일은 맨 끝!', '¡La acción, al final!') }, { ms: 2300 });
      S.act('maru', 'stand'); await S.say('', '“나도! 성문에서 기다릴게!”', '“¡Yo también! ¡Te espero en la puerta!”'); S.act('tos', 'joy'); await S.heal(1.4, 2800); S.act('tos', 'stand'); await write(S, 4); S.act('ferry', 'joy'); await S.say('ferry', '나는 배로 돌아가마. 잘 가렴.', 'Yo vuelvo a mi barca. Buen viaje.'); await leave(S);
    },
    /* 5화 성곽 길 · 목소리의 주인, 어린 토순이 */
    async 'g5-1'(S) {
      S.put('rb', { img: M('rubble'), x: 78, y: 16, w: 176, z: 8 }); await come(S); await S.say('maru', '담이 무너졌어.', 'El muro se cayó.'); S.show('tos', '보이는 것을 짧게 말해 보자.', 'Digamos con pocas palabras lo que vemos.');
      S.put('f0', { html: S.flower(1, 0), x: 62, y: 15, w: 50, z: 14 }); await S.wait(500); await lay(S, ['꽃이', { need: '피어요', end: '.' }], ['피어요', '먹어요', '읽어요'], '꽃이 피어요', { 읽어요: huh(S, 'maru', '꽃이 책을 읽어?', '¿La flor lee libros?'), _: huh(S, 'maru', '꽃이 뭘 먹어?', '¿Qué come la flor?') });
      S.sfx('clack'); S.put('rb', { w: 150 }); S.put('w0', { img: M('wall-0'), x: 82, y: 17, w: 168, z: 7 }); S.show('maru', '담이 생겼다! 하늘에는?', '¡Salió un muro! ¿Y en el cielo?');
      S.put('bird', { act: 'bird', x: 122, y: 62, w: 62, z: 15 }); await S.walk('bird', 70, { y: 52 }); await lay(S, ['새가', { need: '날아요', end: '.' }], ['날아요', '피어요', '읽어요'], '새가 날아요', { 읽어요: huh(S, 'maru', '새가 책을 읽어?', '¿El pájaro lee libros?'), _: huh(S, 'maru', '새는 꽃이 아니야!', '¡Un pájaro no es una flor!') }, { y: 30 });
      S.gone('rb'); S.hush(); S.walk('bird', -25, { y: 66, keep: 1 }); S.act('tos', 'joy'); S.act('maru', 'jump'); await S.heal(.42); await S.say('tos', '새 담이 됐어!', '¡Ya es un muro nuevo!'); S.hush(); await S.wait(500);
    },
    async 'g5-2'(S) {
      S.put('w0', { img: M('wall-0'), x: 78, y: 16, w: 216, z: 7 }); await come(S); await S.say('', '담 너머에서 웃음소리가 나요.', 'Se oyen risas detrás del muro.'); S.act('maru', 'think'); S.show('maru', "'친구가 웃어요'를<br>큰 문장에 넣어 볼까?", '¿Metemos «mi amigo se ríe» en una frase más grande?');
      await lay(S, [{ need: '웃는' }, '친구가', '보여요.'], ['웃는', '웃어요', '웃고'], '웃는 친구가 보여요', { 웃어요: huh(S, 'maru', "'웃어요'는 문장 끝에 와.", '«Useoyo» va al final.'), _: huh(S, 'maru', '친구를 꾸미는 말이야.', 'Es la palabra que describe al amigo.') });
      S.act('maru', 'oh'); S.sfx('clack'); S.put('w0', { img: M('wall-1') }); await S.wait(420); S.put('kid', { act: 'kid', x: 78, y: 17.4, w: 62, z: 8, pose: 'gig' }); S.A.kid.style.clipPath = 'inset(-30% -40% 47% -40%)'; await S.wait(500); S.act('kid', 'stand');
      await S.say('kid', '나야! 아까 그 목소리!', '¡Soy yo! ¡La voz de antes!'); S.act('maru', 'jump'); S.act('tos', 'joy'); await S.heal(.72); await S.say('kid', '기다려, 나도 나갈게!', '¡Esperen, ya salgo!'); S.hush(); await S.wait(600);
    },
    async 'g5-3'(S) {
      S.put('w0', { img: M('wall-0'), x: 34, y: 27, w: 172, z: 4 }); S.put('w1', { img: M('wall-0'), x: 118, y: 27, w: 172, z: 4 }); S.put('kid', { act: 'kid', x: 80, y: 17, w: 88, z: 11, sh: 1 }); await come(S);
      await S.say('kid', '담 두 개를 이으면<br>성문까지 갈 수 있어.', 'Si unes los dos muros, llegamos a la puerta.'); S.show('maru', '추운데 꽃이 피었네. 어떻게 이을까?', 'Hace frío, y aun así hay flores. ¿Cómo lo unimos?');
      await lay(S, ['날씨가', { need: '춥지만' }, '꽃이', '피었어요.'], ['춥지만', '추워서', '추우면'], '날씨가 춥지만 꽃이 피었어요', { 추워서: huh(S, 'kid', '추운 덕분에 피었다고?', '¿Floreció gracias al frío?'), _: huh(S, 'kid', '꽃은 벌써 피었잖아.', 'Pero la flor ya se abrió.') }, { y: 29, ms: 2500 });
      S.hush(); S.put('w1', { x: 77, t: 1.1 }); await S.wait(1050); S.sfx('clack'); S.act('kid', 'joy'); S.act('maru', 'jump'); await S.wait(700); S.gone('w0'); S.gone('w1'); await S.heal(1.4, 2800); S.act('kid', 'stand'); await S.say('kid', '이어졌다! 이제 갈 수 있어!', '¡Unidos! ¡Ya podemos pasar!'); await write(S, 5); await leave(S, ['kid']);
    },
    /* 6화 성문 · 문지기 할아버지와 어린 토순이 */
    async 'g6-1'(S) {
      door(S);
      S.put('gate', { act: 'gate', x: 84, y: 18, w: 112, z: 10, sh: 1, pose: 'hunt' }); S.put('kid', { act: 'kid', x: -46, y: 20, w: 76, z: 9, sh: 1 }); setTimeout(() => S.walk('kid', 60, { v: 210 }), 0); await come(S, 16); await S.wait(500);
      await S.say('kid', '우리 할아버지야.<br>공손하게 부탁해야 들으셔.', 'Es mi abuelo.<br>Solo escucha si se lo pides con cortesía.'); S.show('tos', '문을 열어 달라고 해 보자.', 'Pidámosle que abra la puerta.');
      await lay(S, ['문을', { need: '열어 주세요', end: '.' }], ['열어 주세요', '열어요?', '열자'], '문을 열어 주세요', { '열어요?': huh(S, 'gate', '글쎄, 열까?', 'No sé… ¿la abro?', 'hunt'), _: huh(S, 'gate', '어흠, 나한테 한 말이냐?', 'Ejem, ¿me hablas a mí?', 'hunt') });
      S.act('gate', 'oh'); await S.wait(500); S.act('gate', 'stand'); await S.say('gate', '어이쿠, 손님이구나!', '¡Vaya, tenemos visita!'); await S.heal(.42); S.act('gate', 'hunt'); await S.say('gate', '그런데 안경이 없어서<br>열쇠를 못 찾겠구나.', 'Pero sin mis lentes no encuentro la llave.'); S.hush(); S.act('maru', 'think'); await S.wait(800);
    },
    async 'g6-2'(S) {
      const openDoor = door(S);
      S.put('gate', { act: 'gate', x: 84, y: 18, w: 112, z: 10, sh: 1 }); S.put('kid', { act: 'kid', x: 60, y: 20, w: 76, z: 9, sh: 1 }); await come(S, 16);
      S.put('pc', { img: M('pic-3'), x: 50, y: 50, w: 190, z: 8 }); await S.say('kid', '내 그림일기야. 할아버지께 읽어 줘.', 'Es mi diario de dibujos. Léeselo a mi abuelo.'); S.act('gate', 'hunt'); S.show('gate', '안 보이는구나. 내가 뭘 하고 있니?', 'No veo bien. ¿Qué estoy haciendo?');
      await lay(S, ['할아버지', { need: '께서', glue: 1 }, '신문을', { need: '읽으세요', end: '.' }], ['께서', '에게', '읽으세요', '읽어요'], '할아버지께서 신문을 읽으세요', { 에게: huh(S, 'kid', '할아버지가 하시는 일이야.', 'Es el abuelo quien lo hace.'), _: huh(S, 'kid', '할아버지는 높여 말해!', '¡Al abuelo se le habla con respeto!') }, { y: 51, ms: 2400 });
      S.gone('pc'); S.act('gate', 'joy'); await S.heal(.72); await S.say('gate', '허허, 나를 그렸구나!', '¡Jo, jo, me dibujaste a mí!'); S.act('gate', 'key'); S.sfx('bell'); await S.say('gate', '열쇠도 여기 있었네.', 'Y aquí estaba la llave.'); S.act('kid', 'gig'); S.hush(); S.sfx('clack'); openDoor(); await S.wait(900); await S.wait(900);
    },
    async 'g6-3'(S) {
      S.put('gate', { act: 'gate', x: 82, y: 17, w: 112, z: 10, sh: 1, pose: 'key' }); S.put('kid', { act: 'kid', x: 50, y: 19, w: 80, z: 9, sh: 1 }); S.put('maru', { act: 'maru', x: -54, y: 9, w: 80, z: 13, sh: 1 }); setTimeout(() => S.walk('maru', 32), 250); await enter(S, 14, 17); await S.wait(500);
      S.act('gate', 'stand'); S.show('tos', '두 사람에게 같이 가자고 하자.', 'Invitemos a los dos.'); S.put('k0', { img: M('slab'), x: 44, y: 37, w: 130, z: 8 }); S.put('k1', { img: M('slab'), x: 80, y: 41, w: 130, z: 8 });
      const sl = [S.slot({ at: 'k0', rx: .5, ry: .42, w: 112, h: 38, fs: 22, need: '같이 가자' }), S.slot({ at: 'k1', rx: .5, ry: .42, w: 112, h: 38, fs: 22, need: '같이 가세요' })];
      await S.task({ slots: sl, pieces: ['같이 가자', '같이 가세요'].map((c) => K(c)), good: (p) => S.vo(p.key), bad: (p) => { if (p.key === '같이 가자') huh(S, 'gate', '어흠! 어흠!', '¡Ejem! ¡Ejem!')(); else { S.show('kid', '히히, 나한테 존댓말을 해!', '¡Ji, ji, me hablas de usted!'); S.act('kid', 'gig'); setTimeout(() => S.act('kid', 'stand'), 1300); } return true; } });
      await S.wait(500); S.gone('k0'); S.gone('k1'); S.act('kid', 'joy'); S.act('gate', 'joy'); await S.heal(1.4, 2800); S.act('kid', 'stand'); S.act('gate', 'stand'); await S.say('gate', '좋지! 등불을 챙겨서 가마.', '¡Bien! Voy por los faroles.'); await S.say('kid', '먼저 가! 궁전에서 만나.', '¡Adelántense! Nos vemos en el palacio.'); await write(S, 6); await leave(S);
    },
    /* 7화 궁전 마당 · 마루의 집 */
    async 'g7-1'(S) {
      await come(S, 22); await S.walk('maru', 72); S.act('maru', 'sad'); await S.say('maru', '우리 집이야.<br>내가 불을 못 막았어.', 'Es mi casa.<br>No pude parar el fuego.'); await S.say('tos', '네 탓이 아니야.', 'No fue tu culpa.'); S.show('tos', '옛날 마당은 어땠어?', '¿Cómo era antes el jardín?');
      await lay(S, ['여기에', '꽃이', { need: '많았어요', end: '.' }], ['많았어요', '많아요', '많을 거예요'], '여기에 꽃이 많았어요', { 많아요: huh(S, 'maru', '지금은 하나도 없잖아.', 'Ahora no hay ninguna.', 'sad'), _: huh(S, 'maru', '옛날 이야기인데…', 'Es algo de antes…', 'sad') });
      [[40, 25, 52], [52, 21, 60], [88, 26, 50], [94, 15, 60], [57, 13, 54]].forEach((q, i) => setTimeout(() => S.put('f' + i, { html: S.flower(1, 0), x: q[0], y: q[1], w: q[2], z: 6, op: .45 }), i * 260)); S.sfx('chirp'); await S.wait(1500); S.act('maru', 'stand'); await S.heal(.42); await S.say('maru', '맞아. 꼭 이랬어.', 'Sí. Era justo así.'); await S.say('tos', '다시 피우자.', 'Hagamos que florezca otra vez.'); S.act('maru', 'joy'); S.hush(); await S.wait(800);
    },
    async 'g7-2'(S) {
      await come(S); S.act('tos', 'hold'); await S.say('tos', '꽃집에서 받은 씨앗이야.', 'Son las semillas de la florería.'); S.act('tos', 'stand'); S.show('maru', '씨앗을 어떻게 해?', '¿Qué hacemos con ellas?');
      await lay(S, ['씨앗을', { need: '심어요', end: '.' }], ['심어요', '먹어요', '입어요'], '씨앗을 심어요', { 입어요: huh(S, 'maru', '씨앗을 옷처럼 입어?', '¿Te vistes con semillas?'), _: huh(S, 'maru', '먹으면 꽃이 안 펴!', '¡Si te las comes, no florecen!') });
      const P = [[62, 15], [76, 19], [90, 14]]; P.forEach((q, i) => S.put('m' + i, { html: soil, x: q[0], y: q[1], w: 58, z: 9, al: S.T('흙', 'Tierra') })); await S.wait(500); S.show('tos', '흙을 하나씩 눌러서 심자.', 'Toca cada montón de tierra para plantar.');
      let L = ['m0', 'm1', 'm2']; while (L.length) { const k = await S.pick(L); L = L.filter((x) => x !== k); S.put(k, { html: soil.replace('</svg>', '<path d="M40 5Q45 -1 50 5Q48 12 45 12Q42 12 40 5Z" fill="#7A4E2C" stroke="#5B3A24" stroke-width="2.500"/></svg>') }); await S.wait(200); }
      S.hush(); S.walk('maru', 50).then(() => S.act('maru', 'pat')); await S.wait(1900); S.act('maru', 'stand'); S.show('maru', '이제 어떻게 돼?', '¿Y ahora qué pasará?');
      await lay(S, ['꽃이', { need: '필 거예요', end: '.' }], ['필 거예요', '피었어요', '갈 거예요'], '꽃이 필 거예요', { '갈 거예요': huh(S, 'maru', '꽃이 어디로 가?', '¿Adónde va la flor?'), _: huh(S, 'maru', '아직 안 보이는데?', '¡Todavía no se ve!') });
      S.hush(); P.forEach((q, i) => setTimeout(() => { S.put('p' + i, { html: sprout, x: q[0], y: q[1] + 3.6, w: 40, z: 8 }); S.sfx('pop'); }, i * 350)); await S.wait(1200); S.act('maru', 'joy'); await S.heal(.72); await S.say('maru', '싹이 났어!', '¡Salieron brotes!'); S.hush(); S.act('tos', 'joy'); await S.wait(800);
    },
    async 'g7-3'(S) {
      await come(S); await S.say('maru', '꽃마다 모습이 달라.', 'Cada flor se ve diferente.');
      const X = [['아직', '안 피었어요', 0, 62], ['지금', '피고 있어요', 1, 50.5], ['벌써', '피어 있어요', 2, 39]], half = S.flower(0, 0).replace('viewBox="0 0 80 120"', 'viewBox="0 0 80 120" style="overflow:visible"').replace('</svg>', '<path d="M40 58C22 50 14 30 20 16C34 24 40 40 40 58ZM40 58C58 50 66 30 60 16C46 24 40 40 40 58Z" fill="#F9C6CD" stroke="#5B3A24" stroke-width="3" stroke-linejoin="round"/></svg>');
      X.forEach((x, i) => { S.put('f' + i, { html: i === 1 ? half : S.flower(i === 2 ? 1 : 0, 0), x: 26, y: x[3] + .4, w: 54, z: 9 }); S.put('k' + i, { img: M('slab'), x: 53, y: x[3], w: 264, z: 8 }); }); S.show('tos', '꽃에 맞는 말을 놓아 보자.', 'Pon la frase que va con cada flor.');
      const sl = X.map((x, i) => { const e = document.createElement('div'); e.style.cssText = 'position:absolute;left:26%;top:44%;translate:0 -50%;font-size:calc(var(--u)*22);font-weight:700;color:#4A3021;line-height:1;opacity:0;transition:opacity .5s ease'; e.textContent = x[0]; e.className = 'ad'; S.A['k' + i].appendChild(e); return S.slot({ at: 'k' + i, rx: .67, ry: .44, w: 112, h: 38, fs: 21, need: x[1] }); }); X.forEach((x, i) => { S.A['k' + i].querySelector('img').style.cssText = 'height:calc(var(--u)*70);object-fit:fill'; });
      await S.task({ slots: sl, pieces: X.map((x) => Object.assign(K(x[1]), { sm: 1 })), good: (p) => { const i = X.findIndex((x) => x[1] === p.key); S.A['k' + i].querySelector('.ad').style.opacity = 1; /* 아직 · 지금 · 벌써는 맞힌 뒤에 보임(그림만 보고 고르게) */ S.vo(X[i][0] + ' ' + p.key); }, bad: () => { huh(S, 'maru', '꽃을 다시 봐 봐.', 'Mira otra vez la flor.')(); return true; } });
      await S.rest(1900); [0, 1].forEach((i) => { S.A['f' + i].innerHTML = S.flower(1, 0); }); S.act('maru', 'jump'); S.hush(); await S.heal(1.4, 2800); X.forEach((x, i) => { S.gone('k' + i); S.gone('f' + i); }); S.fall('petal'); await S.say('maru', '연못에 물도 찼어!', '¡El estanque también se llenó!'); await write(S, 7); await S.say('maru', '궁전 안으로 들어가자!', '¡Entremos al palacio!'); await leave(S);
    },
    /* 8화 한글 궁전 · 모두 */
    async 'g8-1'(S) {
      S.put('lamp', { act: 'lamp', x: 87, y: 19, w: 84, z: 9, sh: 1, pose: 'sleep' }); S.put('baby', { act: 'baby', x: 67, y: 15, w: 82, z: 11, sh: 1, pose: 'cry' }); await come(S, 16); await S.say('maru', '아기가 우는데<br>등불지기는 자고 있어.', 'El bebé llora y la farolera duerme.'); S.show('tos', '아기가 배고픈가 봐.', 'Creo que tiene hambre.');
      await lay(S, ['아기에게', '밥을', { need: '먹여요', end: '.' }], ['먹여요', '먹어요', '입혀요'], '아기에게 밥을 먹여요', { 입혀요: huh(S, 'maru', '밥을 옷처럼 입힌다고?', '¿Le ponemos el arroz de ropa?'), _: () => { S.act('tos', 'eat'); S.show('maru', '네가 다 먹으면 어떡해!', '¡No te lo comas tú!'); S.act('maru', 'oh'); setTimeout(() => { S.act('tos', 'stand'); S.act('maru', 'stand'); }, 1700); } });
      S.act('baby', 'open'); await S.wait(500); S.act('baby', 'eat'); S.sfx('pop'); await S.wait(1100); S.act('baby', 'stand'); S.show('maru', '이제 웃게 해 주자!', '¡Ahora, hagámoslo reír!');
      await lay(S, ['아기를', { need: '웃겨요', end: '.' }], ['웃겨요', '웃어요', '울려요'], '아기를 웃겨요', { 울려요: huh(S, 'maru', '더 울리면 안 돼!', '¡No lo hagas llorar más!'), _: () => { S.act('tos', 'joy'); S.show('maru', '너 혼자 웃고 있잖아!', '¡Solo te ríes tú!'); setTimeout(() => S.act('tos', 'stand'), 1700); } });
      S.hush(); S.act('maru', 'jump'); await S.wait(500); S.act('baby', 'joy'); S.sfx('chirp'); await S.wait(900); S.act('lamp', 'wake'); await S.say('lamp', '어머, 웃음소리에 깼어!', '¡Ay, me despertó su risa!'); S.act('lamp', 'stand'); await S.heal(.42); await S.say('lamp', '이제 등불을 켤 수 있겠다.', 'Ya puedo encender los faroles.'); S.hush(); await S.wait(600);
    },
    async 'g8-2'(S) {
      S.night(.42); S.put('lamp', { act: 'lamp', x: 82, y: 18, w: 90, z: 10, sh: 1, pose: 'lift' }); await come(S); await S.say('lamp', '보이는 것을 말하면<br>등이 하나씩 켜져.', 'Di lo que se ve y se encenderá un farol.'); S.show('lamp', '저기 뭐가 보여?', '¿Qué se ve por allá?');
      await lay(S, ['연못이', { need: '보여요', end: '.' }], ['보여요', '봐요', '들려요'], '연못이 보여요', { 들려요: huh(S, 'maru', '연못은 눈으로 보는 거야!', '¡El estanque se ve con los ojos!'), _: huh(S, 'maru', '연못이 뭘 봐?', '¿Qué mira el estanque?') }); S.night(.2); S.put('l0', { img: M('lantern'), x: 12, y: 47, w: 58, z: 7 }); S.sfx('bell'); S.show('lamp', '새들이 노래해. 귀를 기울여 봐.', 'Los pájaros cantan. Escucha.'); [300, 800, 1300].forEach((t) => setTimeout(() => S.sfx('chirp'), t));
      await lay(S, ['노래가', { need: '들려요', end: '.' }], ['들려요', '들어요', '보여요'], '노래가 들려요', { 보여요: huh(S, 'maru', '노래는 귀로 듣는 거야!', '¡Las canciones se oyen!'), _: huh(S, 'maru', '노래가 뭘 들어?', '¿Qué escucha la canción?') }); S.notes(); S.put('l1', { img: M('lantern'), x: 88, y: 49, w: 58, z: 7 }); S.sfx('bell'); S.night(0); await S.heal(.72); S.hush(); await S.wait(500);
      ['lamp', 'l0', 'l1'].forEach((k) => S.gone(k)); await S.scene('media/jr-p-r2.webp'); await S.wait(900); await S.scene('media/jr-s-r3.webp'); await S.say('tos', '봐, 다시 다 피었어.', 'Mira, todo volvió a florecer.'); S.act('maru', 'joy'); await S.say('maru', '응. 내가 본 것 중에 제일 예뻐.', 'Sí. Es lo más bonito que he visto.'); S.hush(); await S.wait(700);
    },
    async 'g8-3'(S) {
      const to = who()[0]; S.put('lamp', { act: 'lamp', x: 84, y: 18, w: 88, z: 10, sh: 1, pose: 'lift' }); await come(S); await S.say('lamp', '편지를 마저 쓰자.', 'Terminemos la carta.'); S.show('maru', '두 말이 닮았네. 잘 골라 봐!', 'Se parecen mucho. ¡Elige bien!');
      await lay(S, ['등불이', { need: '보여요', end: '.' }], ['보여요', '봐요', '보여 줘요'], '등불이 보여요', { 봐요: huh(S, 'maru', '등불이 뭘 봐?', '¿Qué mira el farol?'), _: huh(S, 'maru', '등불이 뭘 보여 줘?', '¿Qué enseña el farol?') }); await lay(S, [to, '+에게', '편지를', { need: '보여 줘요', end: '.' }], ['보여 줘요', '봐요', '가요'], to + '에게 편지를 보여 줘요', { 가요: huh(S, 'maru', '편지를 간다고? 이상해!', '¿Ir una carta? ¡Suena raro!'), _: huh(S, 'maru', '편지를 받는 사람이 보는 거야.', 'La ve quien recibe la carta.') }, { ms: 2300, es: ['Le enseño la carta a mi familia.', 'Le enseño la carta a un amigo.', 'Me enseño la carta a mí.'][TO.indexOf(who())] });
      await S.heal(1.4, 2600); await write(S, 8); S.put('ev', { img: M('env'), x: 50, y: 42, w: 120, z: 16 }); await S.wait(900); S.gone('lamp'); S.night(.3); S.put('ln', { img: M('lantern'), x: 60, y: 36, w: 150, z: 15 }); S.put('ev', { x: 60, y: 36.5, w: 52, z: 16, t: .9 }); await S.wait(900); S.put('ev', { op: 0 }); S.sfx('bell'); S.show('maru', '등불을 위로 밀어 줘!', '¡Empuja el farol hacia arriba!'); S.act('tos', 'you'); await S.lift('ln'); S.hush(); S.act('tos', 'joy'); S.act('maru', 'joy'); await S.wait(500);
      const fly = async (img, L) => { ['tos', 'maru', 'ln', 'ev'].forEach((k) => S.gone(k)); const s = S.scene(img); await S.wait(700); L.forEach((q) => S.put(q[0], { act: q[0], x: q[1], y: q[2], w: q[3], z: 9, sh: 1, pose: q[4] })); S.put('lz', { img: M('lantern'), x: 4, y: 52, w: 92, z: 15 }); await s; S.put('lz', { x: 98, y: 66, t: 4 }); L.forEach((q, i) => setTimeout(() => S.act(q[0], 'joy'), 500 + i * 300)); await S.rest(3200); L.forEach((q) => S.gone(q[0])); S.gone('lz'); };
      await fly('media/jr-p-r2.webp', [['deer', 22, 17, 96], ['bear', 72, 17, 108]]); await fly('media/jr-s-r3.webp', [['fox', 24, 16, 100], ['hen', 70, 16, 84]]);
      S.night(0); const s = S.scene('media/tk-g-r4.webp'); await S.wait(700); S.put('maru', { act: 'maru', x: 50, y: 18, w: 104, z: 13, sh: 1, pose: 'sit' }); S.put('tos', { act: 'tos', x: 18, y: 17, w: 112, z: 12, sh: 1 }); S.put('lamp', { act: 'lamp', x: 84, y: 18, w: 86, z: 10, sh: 1 }); await s; S.fall('petal'); await S.say('maru', '나는 다시 여기를 지킬게.', 'Yo volveré a cuidar este lugar.'); S.act('tos', 'joy'); await S.say('tos', '우리가 다 같이 살렸네.', 'Lo salvamos todos juntos.'); S.hush(); await S.wait(500); await S.title(S.T('구름 위 편지', 'Una carta sobre las nubes'), S.T('끝', 'Fin'));
    },
  };
  const BK = {}; for (let n = 1; n <= 8; n++) ['a', 'b', 'c'].forEach((c, i) => { BK['ge' + n + c] = 'g' + n + '-' + (i + 1); });
  /* 완성한 문장과 큰 한국어 말의 뜻 */
  const MEAN = {'이건 뭐예요?': '¿Qué es esto?', '이건 꽃이에요': 'Esto es una flor.', '세 송이 있어요': 'Hay tres flores.', '토순이가 사과를 먹어요': 'Tosuni come una manzana.', '공원에서 꽃을 봐요': 'Veo flores en el parque.', '연못에 가요': 'Voy al estanque.', '뭐 하고 있어요?': '¿Qué estás haciendo?', '편지를 쓰고 있어요': 'Estoy escribiendo una carta.', '노래를 들으면서 걸어요': 'Camino mientras escucho música.', '하늘이 맑고 예뻐요': 'El cielo está despejado y lindo.', '새 배를 타요': 'Subo a la barca nueva.', '조용히 타요': 'Subo en silencio.', '천천히 가요': 'Voy despacio.', '토순이가 다리를 건너요': 'Tosuni cruza el puente.', '저는 밥을 먹어요': 'Yo como arroz.', '마루가 웃어요': 'Maru se ríe.', '할머니가 노래를 불러요': 'La abuela canta una canción.', '저는 한국어를 공부해요': 'Yo estudio coreano.', '꽃이 피어요': 'La flor se abre.', '새가 날아요': 'El pájaro vuela.', '웃는 친구가 보여요': 'Se ve a un amigo que ríe.', '날씨가 춥지만 꽃이 피었어요': 'Hace frío, pero la flor se abrió.', '문을 열어 주세요': 'Abra la puerta, por favor.', '할아버지께서 신문을 읽으세요': 'El abuelo lee el periódico.', '여기에 꽃이 많았어요': 'Aquí había muchas flores.', '씨앗을 심어요': 'Planto las semillas.', '꽃이 필 거예요': 'Van a salir flores.', '아기에게 밥을 먹여요': 'Le doy de comer al bebé.', '아기를 웃겨요': 'Hago reír al bebé.', '연못이 보여요': 'Se ve el estanque.', '노래가 들려요': 'Se oye una canción.', '등불이 보여요': 'Se ve el farol.'};
  H.add(EPS, BK, MEAN); H.svg = { soil, sprout }; /* 맵 챕터 화면(heroes.js)도 씀 */
})();
