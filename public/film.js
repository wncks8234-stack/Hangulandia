/* 한글의 역사 1 · 2 · 3: 그림 여섯 장(1편은 여덟 장)이 천천히 움직이는 짧은 영화 (맵 레벨 입구에서 열림, 쓰는 곳: Mapa)
   HLFilm.play('story' | 'storySS' | 'storyGE', { ko, onEnd })
   그림: media/film-<L|S|G><1~6>.webp (요청문 art/story-films). 글자 없는 그림 위에 고른 언어의 자막만 얹는다.
   화면을 누르면 다음 장면, 위 오른쪽 단추로 건너뛰기. */
(function () {
  'use strict';
  const D = document;
  const LAST = ['실제로 있었던 이야기예요.', 'Es una historia real.'];

  /* 장면: [그림, 한국어, 스페인어, 카메라(시작 → 끝: 크기, 가로 %, 세로 %), 아래 설명 한국어, 스페인어]. *별표* 사이가 노란 글자.
     사실은 국가기록원 · 문화체육관광부 · 한국민족문화대백과 자료로 확인(2026-12-27) */
  const FILMS = {
    story: {
      title: ['한글의 역사 1', 'Historia del hangul 1'],
      place: ['1443년, 조선', 'Joseon, 1443'],
      scenes: [
        ['L1', '글이 있어도, *읽을 수 없었어요.*', 'Había escritos, pero *pocos podían leerlos.*', [1.04, 0, 0], [1.14, 0, -2],
          '그때는 한자로 글을 썼어요. 수천 자를 외워야 해서, 보통 사람들은 나라의 알림도 읽지 못했어요.',
          'Entonces se escribía con caracteres chinos. Había que memorizar miles, y la gente común no podía leer ni los avisos del reino.'],
        ['L2', '마음이 있어도, *적을 수 없었어요.*', 'Había sentimientos, pero *no cómo escribirlos.*', [1.12, 2, -2], [1.04, 0, 0],
          '억울한 일이 있어도, 멀리 있는 가족이 보고 싶어도 글로 전할 방법이 없었어요.',
          'Ante una injusticia, o al extrañar a alguien lejano, no tenían cómo ponerlo por escrito.'],
        ['L3', '한 사람이 *밤마다* 고민했어요.', 'Una persona lo pensaba *cada noche.*', [1.02, 0, 0], [1.2, -4, -5],
          '세종대왕이었어요. 백성이 하고 싶은 말을 글로 쓰지 못하는 것을 안타깝게 여겼어요.',
          'Era el rey Sejong. Le dolía que su pueblo no pudiera escribir lo que quería decir.'],
        ['L4', '소리 내는 *입 모양*을 글자에 담았어요.', 'Llevó *la forma de la boca* a las letras.', [1.16, 0, -3], [1.05, 0, 0],
          'ㄱ과 ㄴ은 혀, ㅁ은 입, ㅅ은 이, ㅇ은 목구멍의 모양이에요.',
          'ㄱ y ㄴ imitan la lengua; ㅁ, la boca; ㅅ, los dientes; ㅇ, la garganta.'],
        ['L5', '1443년, *한글*이 태어났어요.', 'En 1443 nació *el hangul.*', [1.0, 0, 0], [1.08, 1, 0],
          '모두 스물여덟 글자. 이름은 훈민정음, ‘백성을 가르치는 바른 소리’라는 뜻이에요.',
          'Eran 28 letras. Su nombre, Hunminjeongeum, significa «los sonidos correctos para enseñar al pueblo».'],
        ['L6', '이제 *누구나* 쓸 수 있어요.', 'Ahora *cualquiera* puede escribir.', [1.12, 0, -2], [1.03, 0, 0],
          '1446년, 책으로 널리 알렸어요. 그 책에는 아무리 느린 사람도 열흘이면 배운다고 적혀 있어요.',
          'En 1446 se dio a conocer en un libro. Allí dice que hasta el más lento la aprende en diez días.'],
        ['L7', '백성들도 *쉽게 읽게 됐어요.*', 'El pueblo pudo *leer con facilidad.*', [1.03, 0, 0], [1.14, 0, -2],
          '한자를 몰라도 괜찮았어요. 1593년에는 임금이 백성에게 알리는 글을 한글로 썼어요.',
          'Ya no hacía falta saber caracteres chinos. En 1593, un rey escribió en hangul su aviso al pueblo.'],
        ['L8', '보고 싶은 마음도 *쓰게 됐어요.*', 'Y pudo *escribir lo que sentía.*', [1.12, 2, -2], [1.03, 0, 0],
          '1490년쯤 한 군인이 아내에게 한글로 쓴 편지가 남아 있어요. 분과 바늘을 사서 보낸다는 다정한 편지예요.',
          'Aún existe la carta en hangul que un soldado escribió a su esposa hacia 1490: le enviaba polvos de tocador y agujas.'],
      ],
      last: false, // 12/29 사장님: 1편은 마지막 한마디 없이 끝남
    },
    storySS: {
      title: ['한글의 역사 2', 'Historia del hangul 2'],
      place: ['1940년대, 한국', 'Corea, años 40'],
      scenes: [
        ['S1', '한국말을 *마음껏 쓸 수 없던 때*가 있었어요.', 'Hubo un tiempo en que *no se podía hablar coreano* libremente.', [1.03, 0, 0], [1.14, -2, -3],
          '1910년부터 35년 동안 한국은 일본의 지배를 받았어요. 나중에는 학교에서 한국어 수업까지 없앴어요.',
          'Japón gobernó Corea 35 años, desde 1910. Al final, hasta quitaron la clase de coreano de las escuelas.'],
        ['S2', '그래도 사람들은 *낱말을 모았어요.*', 'Aun así, la gente *reunió palabras.*', [1.14, 0, -2], [1.04, 0, 0],
          '1929년, 한국어 사전을 만드는 모임이 생겼어요. 원고를 쓰는 데만 13년이 걸렸어요.',
          'En 1929 nació un grupo para hacer un diccionario de coreano. Solo el manuscrito llevó 13 años.'],
        ['S3', '할머니의 말, 시장의 말, *바닷가의 말.*', 'Palabras de abuelas, del mercado, *de la costa.*', [1.04, 0, 0], [1.14, 0, -4],
          '고장마다 말이 달랐어요. 학생과 선생님들이 고향 말을 적어 보내, 낱말이 하나씩 늘어 갔어요.',
          'Cada región hablaba distinto. Estudiantes y maestros enviaban palabras de su tierra, y la lista crecía.'],
        ['S4', '그런데 *원고가 사라졌어요.*', 'Pero *el manuscrito desapareció.*', [1.03, 0, 0], [1.18, -3, -5],
          '1942년, 사전을 만들던 사람 서른세 명이 붙잡히고 원고를 빼앗겼어요. 두 분은 감옥에서 돌아가셨어요.',
          'En 1942 detuvieron a 33 personas del diccionario y confiscaron el manuscrito. Dos murieron en prisión.'],
        ['S5', '1945년, *기차역 창고*에서.', 'En 1945, en *el almacén de una estación.*', [1.14, 1, -3], [1.04, 0, 0],
          '해방되고 한 달이 채 안 된 9월 8일이었어요. 상자 안에 잃어버린 원고 2만 6천여 장이 있었어요.',
          'Fue el 8 de septiembre, semanas después de la liberación. En una caja estaban las más de 26.000 hojas perdidas.'],
        ['S6', '1957년, *사전이 완성됐어요.*', 'En 1957 *el diccionario quedó completo.*', [1.03, 0, 0], [1.12, 0, -2],
          '모임이 생긴 지 28년 만이었어요. 여섯 권에 낱말 16만여 개가 담겼어요.',
          'Habían pasado 28 años. Seis tomos, con más de 160.000 palabras.'],
      ],
    },
    storyGE: {
      title: ['한글의 역사 3', 'Historia del hangul 3'],
      place: ['지금, 세계', 'Hoy, en el mundo'],
      scenes: [
        ['G1', '*오래된 책* 한 권이 있어요.', 'Hay *un libro muy antiguo.*', [1.04, 0, 0], [1.16, 4, -2],
          '1446년에 나온 ‘훈민정음 해례본’이에요. 오백 년 가까이 자취를 감췄다가 1940년 안동에서 나타났어요.',
          'Es el Hunminjeongeum Haerye, de 1446. Estuvo perdido casi 500 años, hasta que apareció en Andong en 1940.'],
        ['G2', '*글자를 만든 까닭*이 적혀 있어요.', 'Cuenta *por qué se crearon las letras.*', [1.12, 0, 0], [1.03, 0, 0],
          '“백성이 말하고 싶어도 글로 펴지 못한다. 그래서 스물여덟 글자를 만든다.” 만든 방법까지 자세히 적혀 있어요.',
          'El pueblo quería hablar y no podía escribirlo; por eso se hicieron 28 letras. También explica cómo se crearon.'],
        ['G3', '10월 9일은 *글자의 생일*이에요.', 'El 9 de octubre es *el cumpleaños del hangul.*', [1.03, 0, 0], [1.13, 0, 2],
          '책에 적힌 날짜로 한글날을 정했어요. 1997년에는 유네스코 세계기록유산이 됐어요.',
          'La fecha sale de ese mismo libro. En 1997 la UNESCO lo inscribió en la Memoria del Mundo.'],
        ['G4', '이제 글자는 *바다를 건넜어요.*', 'Las letras *cruzaron el mar.*', [1.14, 0, 3], [1.04, 0, 0],
          '노래 한 곡, 드라마 한 편에서 시작해 글자까지 읽게 된 사람들이 세계 곳곳에 있어요.',
          'En todo el mundo hay gente que empezó con una canción o una serie, y terminó leyendo las letras.'],
        ['G5', '누군가는 지금, *처음으로 편지를 써요.*', 'Alguien escribe ahora *su primera carta.*', [1.03, 0, 0], [1.13, 1, -3],
          '열흘이면 배운다던 그 글자로 이름을 쓰고, 인사를 쓰고, 하고 싶은 말을 써요.',
          'Con esas letras que se aprenden en diez días escribe su nombre, un saludo y lo que siente.'],
        ['G6', '그 *마음이 전해져요.*', 'Y *ese sentimiento llega.*', [1.13, 0, -3], [1.03, 0, 0],
          '육백 년쯤 전, 한 사람이 바라던 일이에요. 누구나 하고 싶은 말을 글로 전하는 것.',
          'Es lo que alguien soñó hace casi 600 años: que cualquiera pudiera escribir lo que quiere decir.'],
      ],
    },
  };
  const LETTERS = ['ㄱ', 'ㄴ', 'ㅁ', 'ㅅ', 'ㅇ']; // 한글이 태어나는 장면(L5)의 빈 종이 위에 하나씩
  const SCENE_MS = 10500, NOTE_MS = 1500, LAST_MS = 3400, FADE_MS = 900;

  const CSS = `
#hl-film{position:fixed;inset:0;z-index:140;background:#1E1712;overflow:hidden;opacity:0;transition:opacity .6s ease;font-family:'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;color:#FFFBF3;-webkit-user-select:none;user-select:none}
#hl-film.on{opacity:1}
#hl-film .fi{position:absolute;inset:0;opacity:0;transition:opacity ${FADE_MS}ms ease;will-change:opacity}
#hl-film .fi.on{opacity:1}
#hl-film .fi img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;will-change:transform}
#hl-film .ft{position:absolute;left:0;right:0;top:0;padding:calc(env(safe-area-inset-top) + 74px) 26px 70px;text-align:center;background:linear-gradient(rgba(38,27,20,.72),rgba(38,27,20,.5) 55%,rgba(38,27,20,0));pointer-events:none}
#hl-film .fp{font-size:16px;font-weight:700;color:#FFF3D2;height:22px;transition:opacity .5s ease}
#hl-film .fx{margin-top:8px;min-height:68px;font-size:26px;line-height:1.32;font-weight:700;word-break:keep-all;text-wrap:balance;opacity:0;transform:translateY(8px);transition:opacity .6s ease,transform .6s ease}
#hl-film .fx.on{opacity:1;transform:none}
#hl-film .fx b{color:#FFE08A;font-weight:700}
#hl-film .fn{position:absolute;left:0;right:0;bottom:0;padding:90px 28px calc(env(safe-area-inset-bottom) + 48px);text-align:center;font-size:19px;line-height:1.5;font-weight:700;word-break:keep-all;text-wrap:pretty;background:linear-gradient(rgba(38,27,20,0),rgba(38,27,20,.72) 42%,rgba(38,27,20,.86));opacity:0;transition:opacity .7s ease;pointer-events:none}
#hl-film .fn.on{opacity:1}
#hl-film .fs{position:absolute;right:10px;top:calc(env(safe-area-inset-top) + 12px);min-width:64px;min-height:44px;padding:0 14px;border:0;background:none;font:inherit;font-size:16px;font-weight:700;color:#FFFBF3;cursor:pointer}
#hl-film .fl{position:absolute;left:12%;right:22%;top:39%;display:flex;flex-wrap:wrap;justify-content:center;gap:2.5vw 5.5vw;font-size:min(15vw,84px);line-height:1;color:#3F3129;pointer-events:none}
#hl-film .fl i{font-style:normal;opacity:0;animation:filmInk .9s ease forwards}
#hl-film .fb{position:absolute;left:26px;right:26px;bottom:calc(env(safe-area-inset-bottom) + 22px);display:flex;gap:5px;pointer-events:none}
#hl-film .fb i{flex:1;height:4px;border-radius:4px;background:rgba(255,251,243,.35)}
#hl-film .fb i.on{background:#FFFBF3}
@keyframes filmInk{from{opacity:0;clip-path:inset(0 0 100% 0)}to{opacity:.92;clip-path:inset(0)}}
@media (prefers-reduced-motion:reduce){#hl-film .fi,#hl-film .fx{transition:none}#hl-film .fl i{animation-duration:.01s}}`;

  const src = (name) => 'media/film-' + name + '.webp?v=1';
  const mark = (t) => t.replace(/\*([^*]+)\*/g, '<b>$1</b>');
  const calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

  const music = (name) => { try { window.parent.__hlScene(name); } catch (e) {} };

  function play(id, opt) {
    const film = FILMS[id];
    if (!film || D.getElementById('hl-film')) return;
    const lang = opt.ko ? 0 : 1, back = window.__hlBack;
    const pictures = film.scenes.map((s) => { const im = new Image(); im.src = src(s[0]); return im; });
    const box = D.createElement('div');
    box.id = 'hl-film';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', film.title[lang]);
    box.innerHTML = `<style>${CSS}</style>${film.scenes.map(() => '<div class="fi"></div>').join('')}
      <div class="ft"><div class="fp"></div><div class="fx" aria-live="polite"></div></div><div class="fn" aria-live="polite"></div>
      <div class="fb" aria-hidden="true">${film.scenes.map(() => '<i></i>').join('')}</div>
      <button type="button" class="fs" data-nosfx>${opt.ko ? '건너뛰기' : 'Saltar'}</button>`;
    D.body.appendChild(box);
    const frames = [...box.querySelectorAll('.fi')], dots = [...box.querySelectorAll('.fb i')], place = box.querySelector('.fp'), text = box.querySelector('.fx'), note = box.querySelector('.fn');
    frames.forEach((f, i) => { pictures[i].alt = ''; f.appendChild(pictures[i]); });
    let at = -1, timer = 0, noteTimer = 0, over = false;

    const say = (words) => {
      text.classList.remove('on');
      setTimeout(() => { text.innerHTML = mark(words); requestAnimationFrame(() => text.classList.add('on')); }, at <= 0 ? 0 : 450);
    };
    const finish = () => {
      if (over) return;
      over = true;
      clearTimeout(timer);
      clearTimeout(noteTimer);
      removeEventListener('keydown', onKey);
      window.__hlBack = back;
      music(window.__hlWantScene || 'main');
      if (opt.onEnd) opt.onEnd();
      box.classList.remove('on');
      setTimeout(() => box.remove(), 650);
    };
    const show = (i) => {
      if (over) return;
      if (i > film.scenes.length || (i === film.scenes.length && film.last === false)) return finish();
      clearTimeout(timer);
      clearTimeout(noteTimer);
      note.classList.remove('on');
      at = i;
      if (i === film.scenes.length) { // 마지막 그림 위에 한 마디 더
        say(LAST[lang]);
        timer = setTimeout(finish, LAST_MS);
        return;
      }
      const [name, ko, es, from, to, noteKo, noteEs] = film.scenes[i];
      frames.forEach((f, k) => f.classList.toggle('on', k === i));
      dots.forEach((d, k) => d.classList.toggle('on', k <= i));
      const move = ([z, x, y]) => `scale(${z}) translate(${x}%,${y}%)`;
      if (!calm()) pictures[i].animate([{ transform: move(from) }, { transform: move(to) }], { duration: SCENE_MS + FADE_MS, easing: 'cubic-bezier(.4,.1,.6,.9)', fill: 'both' });
      place.textContent = i === 0 ? film.title[lang] + ' · ' + film.place[lang] : '';
      say(lang ? es : ko);
      noteTimer = setTimeout(() => { note.textContent = lang ? noteEs : noteKo; note.classList.add('on'); }, NOTE_MS);
      if (name === 'L5' && !frames[i].querySelector('.fl')) {
        const ink = D.createElement('div');
        ink.className = 'fl';
        ink.innerHTML = LETTERS.map((c, k) => `<i style="animation-delay:${1.1 + k * 0.55}s">${c}</i>`).join('');
        frames[i].appendChild(ink);
      }
      timer = setTimeout(() => show(i + 1), SCENE_MS);
    };
    const onKey = (e) => { if (e.key === 'Escape') finish(); else if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') show(at + 1); };
    addEventListener('keydown', onKey);
    let last = 0;
    box.addEventListener('click', (e) => {
      if (e.target.closest('.fs')) return finish();
      if (Date.now() - last < 600) return; // 빠르게 두 번 눌러 장면을 건너뛰지 않게
      last = Date.now();
      show(at + 1);
    });
    window.__hlBack = () => { finish(); return true; }; // 폰의 뒤로 가기
    music('calm');
    const first = pictures[0].decode ? pictures[0].decode().catch(() => {}) : Promise.resolve();
    Promise.race([first, new Promise((r) => setTimeout(r, 2500))]).then(() => { box.classList.add('on'); show(0); });
  }

  window.HLFilm = { play };
})();
