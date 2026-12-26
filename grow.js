/* 성장 기록 '시간 되돌리기' (2026-12-27 사장님 확정: 시안 1). 홈에서 식물을 꾹 누르거나 두 번 누르면 열림.
   해를 밀면 그날의 식물로 돌아간다. HLGrow.open({ ko, bg, dark, at, levels: [{ name, steps: [{ img, date, text }], now }] })
   now = 지금까지 자란 칸. 그 뒤 칸은 흰 점이고 해가 넘어가지 않는다. */
(() => {
  const D = document, W = window;
  const X0 = 34, XW = 302, TOP = 53;                       // 해가 다니는 길(그림 폭 370 기준)
  const pos = (t) => [X0 + XW * t, 140 - 348 * t * (1 - t)];
  const calm = () => { try { return W.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const sfx = (k) => { try { W.parent.__hlSfx(k); } catch (e) {} };
  const CSS = `#hl-grow{position:fixed;inset:0;z-index:300;overflow:hidden;color:#3F3129;font-family:'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;opacity:0;transition:opacity .45s ease;user-select:none;-webkit-user-select:none}
#hl-grow.on{opacity:1}
#hl-grow .gb{position:absolute;inset:0}
#hl-grow .gs{position:absolute;inset:0;background:linear-gradient(#FFE9B8 0,rgba(255,233,184,.35) 45%,rgba(255,255,255,0) 70%)}
#hl-grow.dk .gs{background:linear-gradient(rgba(255,205,130,.38) 0,rgba(255,205,130,.12) 40%,rgba(255,205,130,0) 60%)}
#hl-grow.dk .gt,#hl-grow.dk .gh,#hl-grow.dk .gl button[aria-pressed=true]{color:#FFF6E0}
#hl-grow.dk .gl button{color:#D9CFE6}
#hl-grow.dk .gp img.gg{opacity:.2}
#hl-grow .gx{position:absolute;left:14px;top:calc(14px + env(safe-area-inset-top,0px));width:44px;height:44px;border:0;border-radius:50%;background:#FFFBF3;padding:0;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:3}
#hl-grow .gl{position:absolute;left:64px;right:64px;top:calc(14px + env(safe-area-inset-top,0px));height:44px;display:flex;justify-content:center;gap:4px;z-index:2}
#hl-grow .gl button{border:0;background:none;min-width:52px;height:44px;padding:0 8px;font:inherit;font-size:18px;color:#6B5B45;cursor:pointer}
#hl-grow .gl button[aria-pressed=true]{color:#3F3129;font-weight:700;text-decoration:underline;text-decoration-color:#E9A93A;text-decoration-thickness:3px;text-underline-offset:6px}
#hl-grow .ga{position:absolute;left:50%;top:max(66px,9.2%);width:min(100%,430px);transform:translateX(-50%);touch-action:none;cursor:pointer;outline:none}
#hl-grow .ga svg{display:block;width:100%;height:auto;overflow:visible}
#hl-grow .ga:focus-visible .sf{stroke:#3F3129}
#hl-grow .gt{position:absolute;left:0;right:0;text-align:center;top:calc(max(66px,9.2%) + min(46vw,198px) + 10px);padding:0 24px}
#hl-grow .gt b{display:block;font-size:33px;font-weight:400;line-height:1.2}
#hl-grow .gt span{display:block;font-size:22px;line-height:1.3;margin-top:5px;word-break:keep-all}
#hl-grow .gt>div{transition:opacity .22s ease}
#hl-grow .gp{position:absolute;left:50%;bottom:calc(var(--gh)*.24);width:var(--gw);height:var(--gw);margin-left:calc(var(--gw)/-2);pointer-events:none}
#hl-grow .gp img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;transform-origin:50% 94%;transition:opacity .42s ease,transform .6s cubic-bezier(.3,1.3,.5,1);transform:scale(.94)}
#hl-grow .gp img.on{opacity:1;transform:none}
#hl-grow .gp img.gg{opacity:.28;filter:brightness(1.9) saturate(.3);transform:none}
#hl-grow .gh{position:absolute;left:0;right:0;bottom:calc(var(--gh)*.075);text-align:center;font-size:18px;line-height:1.35;padding:0 24px;color:#3F3129;word-break:keep-all}
@media (max-height:720px){#hl-grow .ga{top:60px;width:min(88%,330px)}#hl-grow .gt{top:calc(60px + min(40vw,150px) + 2px)}#hl-grow .gt b{font-size:26px}#hl-grow .gt span{font-size:19px;margin-top:2px}#hl-grow .gp{bottom:calc(var(--gh)*.13)}#hl-grow .gh{bottom:14px;font-size:16px}}
@media (prefers-reduced-motion:reduce){#hl-grow,#hl-grow *{transition:none!important}}`;

  function open(o) {
    if (D.getElementById('hl-grow')) return;
    const T = (a, b) => (o.ko ? a : b), back = W.__hlBack, box = D.createElement('div');
    let lv = o.levels[o.at], n = 0, t = 0, step = -1, raf = 0, drag = false, over = false, hintT = 0;
    box.id = 'hl-grow';
    box.className = 'gdi-ov' + (o.dark ? ' dk' : '');
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', T('성장 기록', 'Diario de crecimiento'));
    box.innerHTML = `<style>${CSS}</style><div class="gb"></div><div class="gs"></div>
      <button type="button" class="gx" aria-label="${T('닫기', 'Cerrar')}"><svg width="14" height="14" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="#3F3129" stroke-width="1.8" stroke-linecap="round"/></svg></button>
      <div class="gl"></div>
      <div class="ga" role="slider" tabindex="0" data-noassist aria-label="${T('날짜', 'Fecha')}" aria-valuemin="0"><svg viewBox="0 0 370 170" aria-hidden="true"><path d="M34 140Q185 -34 336 140" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path class="gy" fill="none" stroke="#FFC44D" stroke-width="5" stroke-linecap="round"/><g class="gd"></g><g class="go"><circle class="sf" r="25" fill="#FFD866" stroke="#E9A93A" stroke-width="3"/><circle cx="-7" cy="-2" r="2.6" fill="#5B3A24"/><circle cx="7" cy="-2" r="2.6" fill="#5B3A24"/><path d="M-5 6Q0 11 5 6" fill="none" stroke="#5B3A24" stroke-width="2.4" stroke-linecap="round"/></g></svg></div>
      <div class="gp"></div><div class="gt" aria-live="polite"><div><b></b><span></span></div></div><div class="gh"></div>`;
    const $ = (s) => box.querySelector(s), arc = $('.ga'), line = $('.gy'), sun = $('.go'), dots = $('.gd'), plant = $('.gp'), words = $('.gt>div'), hint = $('.gh');
    $('.gb').style.background = o.bg;
    const HINT = T('해를 밀면 그날로 돌아가요', 'Desliza el sol para volver a ese día');
    const size = () => { const h = box.offsetHeight, w = box.offsetWidth; box.style.setProperty('--gh', h + 'px'); box.style.setProperty('--gw', Math.round(Math.min(w * .8, h * .39, 400)) + 'px'); };

    const show = (i, first) => { // i번째 날의 식물과 글
      if (i === step) return;
      step = i;
      const s = lv.steps[i];
      [...plant.querySelectorAll('img:not(.gg)')].forEach((m, k) => m.classList.toggle('on', k === i));
      const put = () => { if (step !== i) return; $('.gt b').textContent = s.date; $('.gt span').textContent = s.text; words.style.opacity = 1; };
      if (first) put(); else { words.style.opacity = 0; setTimeout(put, 200); }
      arc.setAttribute('aria-valuenow', i); arc.setAttribute('aria-valuetext', s.date + ' ' + s.text);
    };
    const draw = (first) => {
      const [x, y] = pos(t), mx = X0 + 151 * t, my = 140 - 174 * t; // 길의 앞부분만 노랗게
      line.setAttribute('d', `M34 140Q${mx} ${my} ${x} ${y}`);
      sun.setAttribute('transform', `translate(${x} ${y})`);
      [...dots.children].forEach((c, k) => c.setAttribute('fill', k / n <= t + .001 ? '#FFC44D' : (k <= lv.now ? '#FFE3A3' : '#fff')));
      show(Math.max(0, Math.min(lv.now, Math.round(t * n))), first);
    };
    const roll = (to, ms) => { // 해가 부드럽게 굴러감
      cancelAnimationFrame(raf);
      const from = t, t0 = performance.now();
      if (calm() || !ms) { t = to; draw(); return; }
      const f = (now) => { const k = Math.min(1, Math.max(0, (now - t0) / ms)), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; t = from + (to - from) * e; draw(); if (k < 1 && !over) raf = requestAnimationFrame(f); };
      raf = requestAnimationFrame(f);
    };
    const locked = () => { clearTimeout(hintT); hint.textContent = T('물을 주면 이날이 열려요', 'Este día se abre al regar'); hintT = setTimeout(() => { hint.textContent = HINT; }, 2200); };
    const level = (k) => {
      lv = o.levels[k]; n = lv.steps.length - 1; step = -1; t = 0;
      arc.setAttribute('aria-valuemax', lv.now);
      dots.innerHTML = lv.steps.map((s, i) => { const [x, y] = pos(i / n); return `<circle cx="${x}" cy="${y}" r="${n > 5 ? 7 : 9}" stroke="#fff" stroke-width="3"/>`; }).join('');
      plant.innerHTML = (lv.now < n ? `<img class="gg" src="${lv.steps[n].img}" alt="">` : '') + lv.steps.map((s, i) => `<img src="${i <= lv.now ? s.img : ''}" alt="">`).join('');
      hint.textContent = lv.now ? HINT : T('물을 주면 다음 날이 열려요', 'Riega y se abre el próximo día');
      [...box.querySelectorAll('.gl button')].forEach((b, i) => b.setAttribute('aria-pressed', i === k));
      draw(true);
      if (lv.now) setTimeout(() => { if (!over && !drag) roll(lv.now / n, 700 + 260 * lv.now); }, 550);
    };
    if (o.levels.length > 1) o.levels.forEach((l, k) => { const b = D.createElement('button'); b.type = 'button'; b.textContent = l.name; b.onclick = () => { if (lv !== l) level(k); }; $('.gl').appendChild(b); });

    const at = (e) => { const r = arc.getBoundingClientRect(); return ((e.clientX - r.left) / r.width * 370 - X0) / XW; };
    let x0 = 0, moved = false, off = 0;
    arc.addEventListener('pointerdown', (e) => { cancelAnimationFrame(raf); drag = true; moved = false; x0 = e.clientX; off = Math.abs(at(e) - t) < .12 ? t - at(e) : 0; try { arc.setPointerCapture(e.pointerId); } catch (x) {} });
    arc.addEventListener('pointermove', (e) => {
      if (!drag) return;
      if (Math.abs(e.clientX - x0) > 5) moved = true;
      if (!moved) return;
      const max = lv.now / n, want = Math.max(0, at(e) + off), was = step;
      t = want > max ? Math.min(1, max + Math.min(.05, (want - max) * .2)) : want; // 아직 안 온 날로는 조금만 끌리고 되돌아옴
      draw();
      if (step !== was) { try { navigator.vibrate(8); } catch (x) {} }
    });
    const up = (e) => {
      if (!drag) return;
      drag = false;
      const want = Math.round(Math.max(0, Math.min(1, at(e) + (moved ? off : 0))) * n);
      if (want > lv.now) locked();
      if (!moved) sfx('tap');
      const to = Math.min(lv.now, moved ? step : want);
      roll(to / n, moved ? 260 : 300 + 160 * Math.abs(to - t * n));
    };
    arc.addEventListener('pointerup', up);
    arc.addEventListener('pointercancel', up);
    arc.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); roll(Math.max(0, Math.min(lv.now, step + d)) / n, 300); } });

    const close = () => { if (over) return; over = true; cancelAnimationFrame(raf); clearTimeout(hintT); W.__hlBack = back; W.removeEventListener('resize', size); D.removeEventListener('keydown', key, true); box.classList.remove('on'); box.style.pointerEvents = 'none'; setTimeout(() => box.remove(), 480); };
    const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    D.addEventListener('keydown', key, true);
    W.addEventListener('resize', size);
    $('.gx').onclick = close;
    W.__hlBack = () => { close(); return true; };
    D.body.appendChild(box);
    size(); level(o.at);
    requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('on')));
  }
  W.HLGrow = { open };
})();
