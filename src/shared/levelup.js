/* 물을 준 뒤 식물이 자라는 화면 (2026-12-31 사장님: 레벨업한 느낌이 팍 오게. 가운데서 퍼지는 햇살 줄무늬는 쓰지 않음)
   움찔움찔 → 화면이 다가가며 "쑥!" → 잎 폭죽 → 새 이름 → '계속' → 새로 생긴 것과 이제 할 일
   HLLevelUp.open({ ko, bg, dark, from: 그림, to: 그림, name, gift, last, news: [{ ic, t, s }], todo: [{ ic, t, s }], go: { t, f }, onClose }) */
(() => {
  const D = document, W = window;
  const calm = () => { try { return W.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const sfx = (k) => { try { W.parent.__hlSfx(k); } catch (e) {} };
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const COL = ['#8CCB6E', '#5DB257', '#F6D564', '#F7A8B8', '#FFF6D6', '#F59A4A'], FLAG = ['#F6D564', '#F7A8B8', '#8CCB6E', '#9ED2F2', '#F59A4A'];
  const CSS = `#hl-lvup{position:fixed;inset:0;z-index:300;overflow:hidden;color:#234A22;font-family:'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;opacity:0;transition:opacity .3s ease;user-select:none;-webkit-user-select:none;text-align:center}
#hl-lvup.on{opacity:1}#hl-lvup *{box-sizing:border-box}
#hl-lvup .bg{position:absolute;inset:0;transform-origin:50% 66%;transition:transform .5s cubic-bezier(.2,.9,.3,1)}#hl-lvup.big .bg{transform:scale(1.45)}#hl-lvup.two .bg{transform:none;transition-duration:.7s}
#hl-lvup .vl{position:absolute;inset:0;background:rgba(255,251,243,.78);opacity:0;transition:opacity .5s ease}#hl-lvup.two .vl{opacity:1}
#hl-lvup .pl{position:absolute;left:50%;top:calc(var(--u)*218);width:calc(var(--u)*400);height:calc(var(--u)*400);margin-left:calc(var(--u)*-200);transition:transform .6s cubic-bezier(.3,.9,.3,1);transform-origin:50% 0}#hl-lvup.two .pl{transform:translateY(calc(var(--u)*-185)) scale(.5)}
#hl-lvup .pl img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;transform-origin:50% 88%}#hl-lvup .pl .b{opacity:0}
#hl-lvup .lf{position:absolute;left:50%;top:calc(var(--u)*430);border-radius:100% 0 100% 0;opacity:0;pointer-events:none}
#hl-lvup .o{position:absolute;left:0;right:0;line-height:1.15;white-space:nowrap;paint-order:stroke fill;-webkit-text-stroke-color:#4E8A46;-webkit-text-stroke-style:solid;-webkit-text-stroke-linejoin:round;stroke-linejoin:round;opacity:0;transition:opacity .3s ease}
#hl-lvup .o span{display:inline-block}
#hl-lvup .z{top:calc(var(--u)*92);font-size:calc(var(--u)*124);color:#FFF6D6;-webkit-text-stroke-width:calc(var(--u)*20)}
#hl-lvup .t{top:calc(var(--u)*112);font-size:calc(var(--u)*62);color:#FFF6D6;-webkit-text-stroke-width:calc(var(--u)*14)}
#hl-lvup .n{top:calc(var(--u)*606);font-size:calc(var(--u)*38);color:#fff;-webkit-text-stroke-width:calc(var(--u)*10)}
#hl-lvup .g{position:absolute;left:0;right:0;top:calc(var(--u)*666);font-size:calc(var(--u)*20);line-height:1.3;display:flex;align-items:center;justify-content:center;gap:6px;opacity:0;transition:opacity .3s ease}#hl-lvup .g img{height:calc(var(--u)*24)}
#hl-lvup .s1 .show{opacity:1}#hl-lvup.two .s1 .show{opacity:0}
#hl-lvup .s2{position:absolute;left:calc(var(--u)*34);right:calc(var(--u)*34);top:calc(var(--u)*236);bottom:calc(var(--u)*150);display:flex;flex-direction:column;justify-content:center;text-align:left;opacity:0;visibility:hidden;transition:opacity .45s ease .25s}#hl-lvup.two .s2{opacity:1;visibility:visible}
#hl-lvup .s2 h3{margin:0 0 calc(var(--u)*8);font-weight:400;font-size:calc(var(--u)*28);line-height:1.2;color:#3F7A38}#hl-lvup .s2 h3:not(:first-child){margin-top:calc(var(--u)*26)}
#hl-lvup .r{display:flex;align-items:center;gap:calc(var(--u)*16);padding:calc(var(--u)*7) 0}#hl-lvup .r img{flex:none;width:calc(var(--u)*54);height:calc(var(--u)*54);object-fit:contain}
#hl-lvup .r b{display:block;font-weight:400;font-size:calc(var(--u)*23);line-height:1.2;color:#3F3129}#hl-lvup .r i{display:block;font-style:normal;font-size:max(14px,calc(var(--u)*17));line-height:1.3;color:#5B4A3C;word-break:keep-all;margin-top:2px}
#hl-lvup .bt{position:absolute;left:0;right:0;bottom:calc(var(--u)*34 + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*4);opacity:0;visibility:hidden;transition:opacity .3s ease}#hl-lvup .bt.on{opacity:1;visibility:visible}
#hl-lvup .bt button{font:inherit;color:#3F3129;cursor:pointer;-webkit-tap-highlight-color:transparent}#hl-lvup .go{min-width:calc(var(--u)*190);min-height:max(48px,calc(var(--u)*56));padding:0 26px;border-radius:99px;border:2px solid #8A766B;background:#F4D36B;font-size:calc(var(--u)*22)!important;box-shadow:none}
#hl-lvup .no{min-height:44px;border:0;background:none;padding:0 20px;font-size:calc(var(--u)*18)!important;color:#5B4A3C!important}
#hl-lvup .fl{position:absolute;left:0;top:0;width:100%;height:auto;opacity:0;transition:opacity .4s ease}#hl-lvup .fl.on{opacity:1}#hl-lvup .to{position:absolute;top:calc(var(--u)*478);width:calc(var(--u)*118);opacity:0}`;
  function open(o) {
    if (D.getElementById('hl-lvup')) return;
    if (!D.getElementById('hl-lvup-css')) { const s = D.createElement('style'); s.id = 'hl-lvup-css'; s.textContent = CSS; D.head.appendChild(s); }
    const K = (a, b) => (o.ko ? a : b), q = calm(), box = D.createElement('div'), T = [], news = o.news || [], todo = o.todo || [], two = news.length + todo.length > 0;
    box.id = 'hl-lvup'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', (o.last ? K('다 자랐어요!', '¡Creció por completo!') : K('쑥 자랐어요!', '¡Tu planta creció!')) + ' ' + o.name);
    const row = (r) => `<div class="r"><img src="${esc(r.ic)}" alt=""><span><b>${esc(r.t)}</b>${r.s ? `<i>${esc(r.s)}</i>` : ''}</span></div>`;
    let flags = ''; if (o.last) { flags = '<svg class="fl" viewBox="0 0 390 150" aria-hidden="true"><path d="M-5 20Q195 130 395 20" fill="none" stroke="#8A5A33" stroke-width="3"/>'; for (let k = 0; k < 9; k++) { const t = (k + .5) / 9, x = -5 + 400 * t, y = 20 * (1 - t) ** 2 + 260 * t * (1 - t) + 20 * t * t; flags += `<path d="M${(x - 16).toFixed(0)} ${(y - 1).toFixed(0)}h32l-16 34z" fill="${FLAG[k % 5]}" stroke="#8A5A33" stroke-width="2" stroke-linejoin="round"/>`; } flags += '</svg>'; }
    box.innerHTML = `<div class="bg"></div><div class="vl"></div><div class="lvs" aria-hidden="true"></div><div class="pl" aria-hidden="true"><img class="a" src="${esc(o.from)}" alt=""><img class="b" src="${esc(o.to)}" alt=""></div><div class="lvs2" aria-hidden="true"></div>${flags}<div class="s1"><div class="o z" aria-hidden="true"><span>${K('쑥!', '¡Zas!')}</span></div><div class="o t"><span>${o.last ? K('다 자랐어요!', '¡Ya creció!') : K('쑥 자랐어요!', '¡Tu planta creció!')}</span></div><div class="o n"><span>${esc(o.name)}</span></div><div class="g">${o.gift ? `<img src="${esc(o.giftIc)}" alt="">${K('당근 ' + o.gift + '개를 받았어요', 'Recibiste ' + o.gift + ' zanahorias')}` : ''}</div></div>${o.last ? '<img class="to" data-x="1" src="media/tos-gardener.webp?v=1" alt="" style="left:1%"><img class="to" data-x="2" src="media/cf-sr-clap.webp" alt="" style="right:1%;width:calc(var(--u)*108)">' : ''}<div class="s2">${news.length ? `<h3>${K('새로 생겼어요!', '¡Novedades!')}</h3>${news.map(row).join('')}` : ''}${todo.length ? `<h3>${K('이제 이걸 해요', 'Lo que sigue')}</h3>${todo.map(row).join('')}` : ''}</div><div class="bt"><button type="button" class="go"></button><button type="button" class="no" style="display:none"></button></div>`;
    const $ = (s) => box.querySelector(s), bg = $('.bg'); bg.style.background = o.bg || 'linear-gradient(#9ED9FF,#CDEBB4 55%,#B6DE62)';
    let u = 1; const size = () => { u = Math.min(box.offsetWidth / 390, box.offsetHeight / 844); box.style.setProperty('--u', u + 'px'); box.querySelectorAll('.o span').forEach((s) => { s.style.fontSize = ''; const w = s.offsetWidth, m = box.offsetWidth - 40 * u; if (w > m) s.style.fontSize = Math.floor(m / w * 100) + '%'; }); };
    D.body.appendChild(box); size(); W.addEventListener('resize', size); try { D.fonts.ready.then(size); } catch (e) {}
    const at = (ms, f) => T.push(setTimeout(() => { if (box.isConnected) f(); }, q ? 0 : ms)), an = (e, k, d, x) => (q ? null : e.animate(k, Object.assign({ duration: d, fill: 'both', easing: 'ease-out' }, x || {})));
    const leaf = (host, x0, y0) => { const e = D.createElement('i'), s = [11, 14, 18, 24][Math.floor(Math.random() * 4)] * u; e.className = 'lf'; e.style.width = s + 'px'; e.style.height = s * .6 + 'px'; e.style.background = COL[Math.floor(Math.random() * COL.length)]; host.appendChild(e); return e; };
    /* 잎 폭죽: 땅에서 위로 솟았다가 흩어지며 내려옴 */
    const burst = (n) => { if (q) return; for (let i = 0; i < n; i++) { const e = leaf(i % 4 ? $('.lvs') : $('.lvs2')), vx = (Math.random() - .5) * 420 * u, up = (260 + Math.random() * 330) * u, r = (Math.random() - .5) * 900, f = []; for (let k = 0; k <= 8; k++) { const t = k / 8, y = -up * 4 * t * (1 - t) * .9 + 260 * u * t * t; f.push({ transform: `translate(${vx * (1 - (1 - t) * (1 - t))}px,${y}px) rotate(${r * t}deg)`, opacity: t < .82 ? 1 : (1 - t) / .18 }); } f[0].opacity = 0; e.animate(f, { duration: 2300 + Math.random() * 1100, delay: Math.random() * 160, easing: 'cubic-bezier(.15,.6,.5,1)', fill: 'both' }).onfinish = () => e.remove(); } };
    const bt = $('.bt'), go = $('.go'), no = $('.no'); let step = 1, done = false;
    const close = (f) => { if (done) return; done = true; T.forEach(clearTimeout); W.removeEventListener('resize', size); box.classList.remove('on'); setTimeout(() => { box.remove(); if (o.onClose) o.onClose(); if (f) f(); }, q ? 0 : 280); };
    const sec = () => { step = 2; box.classList.add('two'); if (o.go) { go.textContent = o.go.t; no.textContent = K('나중에 할게요', 'Más tarde'); no.style.display = ''; } else go.textContent = K('좋아요', '¡Listo!'); sfx('swish'); box.querySelectorAll('.s2 .r').forEach((e, i) => an(e, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], 360, { delay: 420 + i * 130 })); };
    go.onclick = () => { if (step === 1 && two) { sec(); return; } sfx('tap'); close(step === 2 && o.go ? o.go.f : null); }; no.onclick = () => { sfx('tap'); close(); };
    go.textContent = two ? K('계속', 'Seguir') : K('좋아요', '¡Listo!');
    const a = $('.pl .a'), b = $('.pl .b'); W.requestAnimationFrame(() => box.classList.add('on'));
    a.style.transform = 'scale(.62)'; if (q) { a.style.opacity = 0; b.style.opacity = 1; box.classList.add('big'); }
    /* 1 움찔움찔 */ at(450, () => { sfx('pop'); an(a, [{ transform: 'scale(.62)' }, { transform: 'scale(.68,.56)', offset: .5 }, { transform: 'scale(.62)' }], 260); }); at(850, () => { sfx('pop'); an(a, [{ transform: 'scale(.62)' }, { transform: 'scale(.71,.54)', offset: .5 }, { transform: 'scale(.64)' }], 260); });
    at(1220, () => an(a, [{ transform: 'scale(.64)' }, { transform: 'scale(.78,.44)' }], 280, { easing: 'ease-in' }));
    /* 2 쑥! */ at(1500, () => { a.style.opacity = 0; if (!q) { a.getAnimations().forEach((x) => x.cancel()); a.style.opacity = 0; } b.style.opacity = 1; box.classList.add('big'); sfx('tada'); try { if (navigator.vibrate) navigator.vibrate([30, 40, 60]); } catch (e) {}
      an(b, [{ transform: 'scale(.5,.36)' }, { transform: 'scale(.94,1.26)', offset: .34 }, { transform: 'scale(1.1,.9)', offset: .56 }, { transform: 'scale(.97,1.05)', offset: .77 }, { transform: 'none' }], 820); if (!q) { $('.z').classList.add('show'); an($('.z span'), [{ transform: 'scale(.2) rotate(-14deg)' }, { transform: 'scale(1.22) rotate(4deg)', offset: .5 }, { transform: 'scale(1) rotate(-3deg)' }], 460); } burst(64); });
    /* 3 이름 */ at(2700, () => { $('.z').classList.remove('show'); $('.t').classList.add('show'); an($('.t span'), [{ transform: 'scale(.6)' }, { transform: 'scale(1.08)', offset: .6 }, { transform: 'none' }], 380); if (o.last) { $('.fl').classList.add('on'); box.querySelectorAll('.to').forEach((e) => { e.style.opacity = 1; an(e, [{ transform: 'translateY(60px)', opacity: 0 }, { transform: 'translateY(-12px)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], 520); }); burst(40); } });
    at(3150, () => { sfx('ding'); $('.n').classList.add('show'); $('.g').classList.add('show'); an($('.n span'), [{ transform: 'translateY(16px) scale(.8)' }, { transform: 'none' }], 320); });
    at(3650, () => { bt.classList.add('on'); try { go.focus({ preventScroll: true }); } catch (e) {} });
  }
  W.HLLevelUp = { open };
})();
