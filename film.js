/* 한글의 역사 1 · 2 · 3: 그림 여섯 장이 천천히 움직이는 짧은 영화 (맵 레벨 입구에서 열림, 쓰는 곳: Mapa)
   HLFilm.play('story' | 'storySS' | 'storyGE', { ko, onEnd })
   그림: media/film-<L|S|G><1~6>.webp (요청문 art/story-films). 글자 없는 그림 위에 고른 언어의 자막만 얹는다.
   화면을 누르면 다음 장면, 위 오른쪽 단추로 건너뛰기. */
(function () {
  'use strict';
  const D = document;
  const LAST = ['실제로 있었던 이야기예요.', 'Es una historia real.'];

  /* 장면: [그림, 한국어, 스페인어, 카메라(시작 → 끝: 크기, 가로 %, 세로 %)]. *별표* 사이가 노란 글자 */
  const FILMS = {
    story: {
      title: ['한글의 역사 1', 'Historia del hangul 1'],
      place: ['1443년, 조선', 'Joseon, 1443'],
      scenes: [
        ['L1', '글이 있어도, *읽을 수 없었어요.*', 'Había escritos, pero *pocos podían leerlos.*', [1.04, 0, 0], [1.14, 0, -2]],
        ['L2', '마음이 있어도, *적을 수 없었어요.*', 'Había sentimientos, pero *no cómo escribirlos.*', [1.12, 2, -2], [1.04, 0, 0]],
        ['L3', '한 사람이 *밤마다* 고민했어요.', 'Una persona lo pensaba *cada noche.*', [1.02, 0, 0], [1.2, -4, -5]],
        ['L4', '소리 내는 *입 모양*을 글자에 담았어요.', 'Llevó *la forma de la boca* a las letras.', [1.16, 0, -3], [1.05, 0, 0]],
        ['L5', '1443년, *한글*이 태어났어요.', 'En 1443 nació *el hangul.*', [1.0, 0, 0], [1.08, 1, 0]],
        ['L6', '이제 *누구나* 쓸 수 있어요.', 'Ahora *cualquiera* puede escribir.', [1.12, 0, -2], [1.03, 0, 0]],
      ],
    },
    storySS: {
      title: ['한글의 역사 2', 'Historia del hangul 2'],
      place: ['1940년대, 한국', 'Corea, años 40'],
      scenes: [
        ['S1', '한국말을 *마음껏 쓸 수 없던 때*가 있었어요.', 'Hubo un tiempo en que *no se podía hablar coreano* libremente.', [1.03, 0, 0], [1.14, -2, -3]],
        ['S2', '그래도 사람들은 *낱말을 모았어요.*', 'Aun así, la gente *reunió palabras.*', [1.14, 0, -2], [1.04, 0, 0]],
        ['S3', '할머니의 말, 시장의 말, *바닷가의 말.*', 'Palabras de abuelas, del mercado, *de la costa.*', [1.04, 0, 0], [1.14, 0, -4]],
        ['S4', '그런데 *원고가 사라졌어요.*', 'Pero *el manuscrito desapareció.*', [1.03, 0, 0], [1.18, -3, -5]],
        ['S5', '1945년, *기차역 창고*에서.', 'En 1945, en *el almacén de una estación.*', [1.14, 1, -3], [1.04, 0, 0]],
        ['S6', '1957년, *사전이 완성됐어요.*', 'En 1957 *el diccionario quedó completo.*', [1.03, 0, 0], [1.12, 0, -2]],
      ],
    },
    storyGE: {
      title: ['한글의 역사 3', 'Historia del hangul 3'],
      place: ['지금, 세계', 'Hoy, en el mundo'],
      scenes: [
        ['G1', '*오래된 책* 한 권이 있어요.', 'Hay *un libro muy antiguo.*', [1.04, 0, 0], [1.16, 4, -2]],
        ['G2', '*글자를 만든 까닭*이 적혀 있어요.', 'Cuenta *por qué se crearon las letras.*', [1.12, 0, 0], [1.03, 0, 0]],
        ['G3', '10월 9일은 *글자의 생일*이에요.', 'El 9 de octubre es *el cumpleaños del hangul.*', [1.03, 0, 0], [1.13, 0, 2]],
        ['G4', '이제 글자는 *바다를 건넜어요.*', 'Las letras *cruzaron el mar.*', [1.14, 0, 3], [1.04, 0, 0]],
        ['G5', '누군가는 지금, *처음으로 편지를 써요.*', 'Alguien escribe ahora *su primera carta.*', [1.03, 0, 0], [1.13, 1, -3]],
        ['G6', '그 *마음이 전해져요.*', 'Y *ese sentimiento llega.*', [1.13, 0, -3], [1.03, 0, 0]],
      ],
    },
  };
  const LETTERS = ['ㄱ', 'ㄴ', 'ㅁ', 'ㅅ', 'ㅇ']; // 한글이 태어나는 장면(L5)의 빈 종이 위에 하나씩
  const SCENE_MS = 6200, LAST_MS = 3400, FADE_MS = 900;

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
#hl-film .fs{position:absolute;right:10px;top:calc(env(safe-area-inset-top) + 12px);min-width:64px;min-height:44px;padding:0 14px;border:0;background:none;font:inherit;font-size:16px;font-weight:700;color:#FFFBF3;cursor:pointer}
#hl-film .fl{position:absolute;left:12%;right:22%;top:39%;display:flex;flex-wrap:wrap;justify-content:center;gap:10px 26px;font-size:60px;line-height:1;color:#3F3129;pointer-events:none}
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
      <div class="ft"><div class="fp"></div><div class="fx" aria-live="polite"></div></div>
      <div class="fb" aria-hidden="true">${film.scenes.map(() => '<i></i>').join('')}</div>
      <button type="button" class="fs" data-nosfx>${opt.ko ? '건너뛰기' : 'Saltar'}</button>`;
    D.body.appendChild(box);
    const frames = [...box.querySelectorAll('.fi')], dots = [...box.querySelectorAll('.fb i')], place = box.querySelector('.fp'), text = box.querySelector('.fx');
    frames.forEach((f, i) => { pictures[i].alt = ''; f.appendChild(pictures[i]); });
    let at = -1, timer = 0, over = false;

    const say = (words) => {
      text.classList.remove('on');
      setTimeout(() => { text.innerHTML = mark(words); requestAnimationFrame(() => text.classList.add('on')); }, at <= 0 ? 0 : 450);
    };
    const finish = () => {
      if (over) return;
      over = true;
      clearTimeout(timer);
      removeEventListener('keydown', onKey);
      window.__hlBack = back;
      music(window.__hlWantScene || 'main');
      if (opt.onEnd) opt.onEnd();
      box.classList.remove('on');
      setTimeout(() => box.remove(), 650);
    };
    const show = (i) => {
      if (over) return;
      if (i > film.scenes.length) return finish();
      clearTimeout(timer);
      at = i;
      if (i === film.scenes.length) { // 마지막 그림 위에 한 마디 더
        say(LAST[lang]);
        timer = setTimeout(finish, LAST_MS);
        return;
      }
      const [name, ko, es, from, to] = film.scenes[i];
      frames.forEach((f, k) => f.classList.toggle('on', k === i));
      dots.forEach((d, k) => d.classList.toggle('on', k <= i));
      const move = ([z, x, y]) => `scale(${z}) translate(${x}%,${y}%)`;
      if (!calm()) pictures[i].animate([{ transform: move(from) }, { transform: move(to) }], { duration: SCENE_MS + FADE_MS, easing: 'cubic-bezier(.4,.1,.6,.9)', fill: 'both' });
      place.textContent = i === 0 ? film.title[lang] + ' · ' + film.place[lang] : '';
      say(lang ? es : ko);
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
