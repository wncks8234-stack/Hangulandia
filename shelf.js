/* 맵의 책장과 무전 (2026-12-27 사장님 확정). 쓰는 곳: Mapa
   HLShelf.open({ ko, at, tabs: [{ c, name, rows: [[{ id, t, on, read, nw, tip }]] }], tools: [{ k, t, img | html, nw, go }], busy, book, sig })
     책장: 맨 위 칸 = 미션으로 받은 도구(무전 기록 · 나팔 · 수첩, 받기 전에는 안 보임), 아래 칸 = 비법책(영상을 보면 열림)
   HLShelf.ring({ ko, name, onAnswer }) 무전이 토순이 머리 위 약간 오른쪽에서 울림. 안 받으면 책장으로 들어감 → fly() */
(() => {
  'use strict';
  const D = document, W = window;
  const sfx = (k) => { try { W.parent.__hlSfx(k); } catch (e) {} };
  const calm = () => { try { return W.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const F = "'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif";
  const COL = { LH: '#F0B93A', SS: '#7CBF8C', GE: '#EE9DB4' };
  /* 고대 비밀 서고 (12/27 08:35 사장님: "고대 어떤 그런 느낌? 비법 느낌?"). 새긴 글자는 지금 안 쓰는 옛 한글 ㅿ ㆁ ㆆ ㆍ */
  const W1 = '#9A6A3E', W2 = '#7A4F2D', LN = '#43291A', PM = '#F3E0B5';
  const plank = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='132' height='420' viewBox='0 0 132 420'%3E%3Cpath fill='%23523626' d='M0 0h132v420H0z'/%3E%3Cpath d='M0 0v420M66 0v420' stroke='%23412A1D' stroke-width='3'/%3E%3Cpath d='M18 40q8 60 0 130M46 210q-7 70 2 150M88 20q7 80-1 170M112 230q8 60 0 140' fill='none' stroke='%23483021' stroke-width='2.500' stroke-linecap='round'/%3E%3Cellipse cx='32' cy='196' rx='5' ry='11' fill='none' stroke='%23412A1D' stroke-width='2.500'/%3E%3Cellipse cx='100' cy='300' rx='5' ry='12' fill='none' stroke='%23412A1D' stroke-width='2.500'/%3E%3C/svg%3E\")";
  const CROWN = `<svg class="cr" viewBox="0 0 390 132" preserveAspectRatio="none" aria-hidden="true"><path d="M-6 -6H396V126H372Q352 62 195 62Q38 62 18 126H-6Z" fill="${W2}" stroke="${LN}" stroke-width="4" stroke-linejoin="round"/><path d="M30 126Q56 76 195 76Q334 76 360 126" fill="none" stroke="${W1}" stroke-width="8" stroke-linecap="round"/><path d="M30 126Q56 76 195 76Q334 76 360 126" fill="none" stroke="${LN}" stroke-width="2" stroke-dasharray="2 11" stroke-linecap="round"/></svg>`;
  const OLD = (n) => `<svg viewBox="0 0 30 30" aria-hidden="true"><g fill="none" stroke="#4E3220" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round">${['<path d="M15 6L25 24H5Z"/>', '<circle cx="15" cy="19" r="7"/><path d="M15 4v8"/>', '<circle cx="15" cy="15" r="2" fill="#4E3220"/>', '<circle cx="15" cy="20" r="6.500"/><path d="M7 5h16M9 10h12"/>'][n]}</g></svg>`;
  const LEAF = `<svg class="lf" viewBox="0 0 90 120" aria-hidden="true"><path d="M4 0Q12 34 34 52T62 112" fill="none" stroke="#5E7A3A" stroke-width="4" stroke-linecap="round"/>${[[10, 20, 40], [26, 42, -40], [36, 56, 62], [47, 74, -24], [55, 92, 70], [62, 110, 20]].map((q) => `<path d="M0 0C8-13 24-14 34-3 24 9 9 10 0 0Z" transform="translate(${q[0]} ${q[1]}) rotate(${q[2]})" fill="#93AE58" stroke="${LN}" stroke-width="2.600" stroke-linejoin="round"/>`).join('')}</svg>`;
  const CSS = `#hl-shelf{position:fixed;inset:0;z-index:110;background:#523626 ${plank} 50% 0/132px 420px;color:#FBEFD4;font-family:${F};display:flex;flex-direction:column;opacity:0;transform:translateY(14px);transition:opacity .28s ease,transform .32s cubic-bezier(.2,.8,.3,1)}
#hl-shelf.on{opacity:1;transform:none}
#hl-shelf .hd{flex:none;position:relative;height:calc(132px + env(safe-area-inset-top,0px));padding-top:env(safe-area-inset-top,0px);z-index:3;pointer-events:none}
#hl-shelf .cr{position:absolute;left:0;top:env(safe-area-inset-top,0px);width:100%;height:132px}#hl-shelf .hd:before{content:'';position:absolute;left:0;right:0;top:0;height:env(safe-area-inset-top,0px);background:${W2}}
#hl-shelf h2{position:absolute;left:50%;top:calc(12px + env(safe-area-inset-top,0px));transform:translateX(-50%);margin:0;min-width:136px;box-sizing:border-box;padding:0 24px;height:44px;line-height:41px;text-align:center;font-size:25px;font-weight:700;color:#4A2F1C;background:${PM};border:2.5px solid ${LN};border-radius:5px;white-space:nowrap}
#hl-shelf h2:before,#hl-shelf h2:after{content:'';position:absolute;top:-6px;bottom:-6px;width:11px;background:${W1};border:2.5px solid ${LN};border-radius:7px;box-sizing:border-box}#hl-shelf h2:before{left:-7px}#hl-shelf h2:after{right:-7px}
#hl-shelf .og{position:absolute;top:calc(21px + env(safe-area-inset-top,0px));display:flex;gap:4px}#hl-shelf .og svg{width:25px;height:25px}#hl-shelf .og.l{left:62px}#hl-shelf .og.r{right:26px}
#hl-shelf .lt{position:absolute;top:calc(70px + env(safe-area-inset-top,0px));width:50px;height:auto}#hl-shelf .lt.r{right:8px;transform:scaleX(-1)}
#hl-shelf .lf{position:absolute;left:-4px;top:calc(56px + env(safe-area-inset-top,0px));width:66px;height:88px}
#hl-shelf .x{position:absolute;left:10px;top:calc(12px + env(safe-area-inset-top,0px));width:44px;height:44px;border:0;border-radius:50%;background:#FFFBF3;padding:0;display:flex;align-items:center;justify-content:center;cursor:pointer;pointer-events:auto}
#hl-shelf .tb{position:relative;z-index:4;flex:none;display:flex;justify-content:center;gap:8px;margin:-36px 0 4px}
#hl-shelf .tb button{min-width:66px;min-height:44px;border:0;background:none;padding:0 8px;font:inherit;font-size:19px;color:#D9BE93;cursor:pointer}
#hl-shelf .tb button[aria-selected=true]{color:#FFF3D6;font-weight:700}#hl-shelf .tb button span{display:inline-block;padding-bottom:3px;border-bottom:4px solid transparent}#hl-shelf .tb button[aria-selected=true] span{border-color:var(--c)}
#hl-shelf .bd{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:6px 0 calc(30px + env(safe-area-inset-bottom,0px));-webkit-overflow-scrolling:touch}
#hl-shelf .rw{position:relative;max-width:430px;margin:0 auto 12px;padding:14px 22px 0;display:flex;justify-content:space-around;align-items:flex-start;box-sizing:border-box}
#hl-shelf .rw:before{content:'';position:absolute;left:12px;right:12px;top:0;height:118px;background:#37231A;border:3px solid ${LN};border-bottom:0;border-radius:16px 16px 0 0;box-sizing:border-box}
#hl-shelf .rw:after{content:'';position:absolute;left:6px;right:6px;top:115px;height:52px;box-sizing:border-box;background:linear-gradient(#B98450 0 9px,${LN} 9px 11.5px,${W1} 11.5px);border:3px solid ${LN};border-radius:7px}
#hl-shelf .it{position:relative;z-index:1;width:33.3%;border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center;-webkit-tap-highlight-color:transparent}
#hl-shelf .pk{position:relative;height:106px;display:flex;align-items:flex-end;justify-content:center;transition:translate .2s ease}#hl-shelf .it:active .pk{translate:0 -4px}
#hl-shelf .pk img{display:block;height:98px;width:auto}#hl-shelf .tl .pk img,#hl-shelf .tl .pk svg{height:84px;width:auto;display:block}
#hl-shelf .it.lk .pk img{filter:grayscale(.72) sepia(.3) brightness(.6)}#hl-shelf .it.lk .pk b{position:absolute;left:0;right:0;top:37%;text-align:center;font-size:31px;line-height:1;color:#F2D48C}
#hl-shelf .nm{margin-top:7px;min-width:54%;max-width:96%;min-height:28px;display:flex;align-items:center;justify-content:center;box-sizing:border-box;padding:2px 9px;background:${PM};border:2px solid ${LN};border-radius:4px;color:#4A2F1C;font-size:15px;line-height:1.1;text-align:center;word-break:keep-all;text-wrap:balance}
#hl-shelf .it.lk .nm{background:#C9B189;color:#5F452F}
#hl-shelf .dt{position:absolute;right:-6px;top:0;width:17px;height:17px;border-radius:50%;background:#EE7F4B;border:2.5px solid #FFF3D6;box-sizing:border-box}#hl-shelf .tl .dt{right:7px;top:12px}
#hl-shelf .ck{position:absolute;right:-7px;bottom:6px;width:25px;height:25px;border-radius:50%;background:#6DB57E;border:2px solid #FFF3D6;box-sizing:border-box;display:flex;align-items:center;justify-content:center}
#hl-shelf .tp{position:fixed;left:50%;bottom:calc(40px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:5;max-width:84%;box-sizing:border-box;background:#FFFBF3;color:#3F3129;border:2px solid ${LN};border-radius:16px;padding:11px 18px;font-size:17px;line-height:1.35;text-align:center;word-break:keep-all;opacity:0;transition:opacity .2s ease;pointer-events:none}#hl-shelf .tp.on{opacity:1}
@media (max-width:350px){#hl-shelf .lt{width:38px;top:calc(60px + env(safe-area-inset-top,0px))}#hl-shelf .lt.r{right:2px}#hl-shelf .tb{gap:0;margin-right:22px}#hl-ring span{left:34%;font-size:14px}#hl-shelf .og.l{display:none}#hl-shelf .og.r{display:none}#hl-shelf .nm{font-size:13.5px;padding:2px 5px}#hl-shelf .rw{padding:14px 14px 0}}
.mp-shf{position:absolute;right:12px;bottom:88px;z-index:31;width:78px;border:0;background:none;padding:0;color:#3F3129;font-family:${F};cursor:pointer;display:flex;flex-direction:column;align-items:center;transition:opacity .35s;-webkit-tap-highlight-color:transparent}
.mp-shf .fn{position:relative;width:78px;height:62px}.mp-shf .fn img{position:absolute;height:54px;width:auto;left:19px;top:5px;transform-origin:50% 100%}.mp-shf .fn img:nth-child(1){transform:rotate(-16deg) translateX(-9px)}.mp-shf .fn img:nth-child(3){transform:rotate(14deg) translateX(9px)}
.mp-shf b{font-size:14px;line-height:1;background:#FFFBF3;border:1.4px solid #8A766B;border-radius:99px;padding:4px 10px}
.mp-shf>i{position:absolute;right:0;top:-2px;width:17px;height:17px;border-radius:50%;background:#EE7F4B;border:2.5px solid #FFFBF3;box-sizing:border-box;display:none}.mp-shf.nw>i{display:block}
.mp-chat,.mp-note,.mp-horn{display:none!important}body:has(.mp-sheet) .mp-shf,html[data-lb] .mp-shf,.mp-shf.of{opacity:0!important;pointer-events:none!important}
#hl-ring{position:fixed;z-index:60;border:0;background:none;padding:0;width:150px;height:112px;margin:-56px 0 0 -75px;cursor:pointer;-webkit-tap-highlight-color:transparent}
#hl-ring img{position:absolute;left:50%;top:50%;height:88px;width:auto;margin:-44px 0 0 -34px;animation:hrShake 1.5s ease-in-out infinite}
#hl-ring svg{position:absolute;inset:0;width:100%;height:100%}#hl-ring path{animation:hrWave 1.5s ease-in-out infinite}#hl-ring path.b{animation-delay:.18s}
#hl-ring span{position:absolute;left:62%;top:calc(100% - 13px);white-space:nowrap;background:#FFFBF3;border:1.4px solid #8A766B;border-radius:99px;padding:5px 13px;font:700 15px/1.1 ${F};color:#3F3129}
@keyframes hrShake{0%,46%,100%{rotate:6deg}8%,24%{rotate:-5deg}16%,32%{rotate:15deg}40%{rotate:2deg}}@keyframes hrWave{0%,100%{opacity:.25}35%{opacity:1}}
@keyframes hrEar{0%,100%{translate:0 0;scale:1}30%{translate:0 -7px;scale:.99 1.03}60%{translate:0 0;scale:1.01 .985}}.hr-ear{animation:hrEar .55s ease-out 2}
@media (prefers-reduced-motion:reduce){#hl-shelf,.mp-shf,#hl-ring *,.hr-ear{animation:none!important;transition:none!important}}`;
  const css = () => { if (D.getElementById('hl-shelf-css')) return; const s = D.createElement('style'); s.id = 'hl-shelf-css'; s.textContent = CSS; D.head.appendChild(s); };
  css();

  let cur = null;
  function open(make) { // make() = 지금 상태의 책장. 책을 읽고 돌아오면 다시 물어봄
    if (cur) return;
    const o = make(), box = D.createElement('div'), back = W.__hlBack; let q = o, at = o.at, tipT = 0, sig = o.sig;
    box.id = 'hl-shelf'; box.className = 'gdi-ov'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', o.ko ? '비법책' : 'Libros secretos');
    box.innerHTML = `<div class="hd">${CROWN}${LEAF}<img class="lt r" src="media/ms-17-4.webp" alt=""><span class="og l">${OLD(0)}${OLD(2)}</span><span class="og r">${OLD(1)}${OLD(3)}</span><h2>${o.ko ? '비법책' : 'Libros secretos'}</h2><button type="button" class="x" aria-label="${o.ko ? '닫기' : 'Cerrar'}"><svg width="14" height="14" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="#3F3129" stroke-width="1.8" stroke-linecap="round"/></svg></button></div><div class="tb" role="tablist"></div><div class="bd"></div><div class="tp" role="status"></div>`;
    const $ = (s) => box.querySelector(s), bd = $('.bd'), tb = $('.tb'), tp = $('.tp');
    const tip = (t) => { tp.textContent = t; tp.classList.add('on'); clearTimeout(tipT); tipT = setTimeout(() => tp.classList.remove('on'), 2300); };
    const item = (cls, inner, name, go, label) => { const b = D.createElement('button'); b.type = 'button'; b.className = 'it ' + cls; b.innerHTML = `<span class="pk">${inner}</span><span class="nm"></span>`; b.lastChild.textContent = name; b.setAttribute('aria-label', label || name); b.onclick = go; return b; };
    const row = (list) => { const r = D.createElement('div'); r.className = 'rw'; list.forEach((x) => r.appendChild(x)); return r; };
    const draw = (keep) => {
      const y = bd.scrollTop; tb.innerHTML = ''; bd.innerHTML = '';
      q.tabs.forEach((t, i) => { const b = D.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', i === at); b.style.setProperty('--c', COL[t.c]); b.innerHTML = '<span></span>'; b.firstChild.textContent = t.name; b.onclick = () => { if (at !== i) { at = i; draw(); } }; tb.appendChild(b); });
      if (q.tools.length) bd.appendChild(row(q.tools.map((t) => item('tl', (t.img ? `<img src="${t.img}" alt="">` : t.html) + (t.nw ? '<i class="dt"></i>' : ''), t.t, () => t.go(close)))));
      const t = q.tabs[at], cov = `<img src="media/bk-cover-${t.c}.webp?v=2" alt="">`;
      t.rows.forEach((r) => bd.appendChild(row(r.map((b) => item(b.on ? '' : 'lk', cov + (!b.on ? '<b>?</b>' : b.nw ? '<i class="dt"></i>' : b.read ? '<i class="ck"><svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5.2 5.2L20 6.6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></i>' : ''), b.t, () => { if (b.on) q.book(b.id, t.c); else tip(b.tip); }, b.t + (b.on ? '' : ' · ' + b.tip))))));
      bd.scrollTop = keep ? y : 0;
      if (!keep && t.go > 1) { const r = bd.children[q.tools.length ? t.go : t.go - 1]; if (r) bd.scrollTop = Math.max(0, r.offsetTop - bd.offsetTop - 60); }
    };
    const iv = setInterval(() => { if (q.busy()) return; const n = make(); if (n.sig !== sig) { sig = n.sig; q = n; draw(true); } else q = n; }, 400);
    const close = () => { if (cur !== box) return; cur = null; clearInterval(iv); clearTimeout(tipT); W.__hlBack = back; D.removeEventListener('keydown', key); box.classList.remove('on'); box.style.pointerEvents = 'none'; setTimeout(() => box.remove(), calm() ? 0 : 320); if (o.onClose) o.onClose(); };
    const key = (e) => { if (e.key === 'Escape' && !q.busy()) close(); };
    D.addEventListener('keydown', key);
    W.__hlBack = () => { if (q.busy()) return back ? back() : false; close(); return true; };
    $('.x').onclick = close; cur = box; D.body.appendChild(box); draw();
    requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('on')));
  }

  /* ---- 무전 ---- */
  const zoom = (e) => (e.offsetWidth ? e.getBoundingClientRect().width / e.offsetWidth : 1);
  const spot = () => { const t = [].slice.call(D.querySelectorAll('.jrt')).filter((e) => { const r = e.getBoundingClientRect(); return r.width > 20 && +getComputedStyle(e).opacity > .5; })[0]; if (!t) return null; const r = t.getBoundingClientRect(); return { t: t, x: r.left + r.width * (innerHeight < 640 ? 1.02 : .88), y: r.top - (innerHeight < 640 ? 12 : 34) * zoom(t) }; };
  let ringing = null;
  function put(e, p) { D.body.appendChild(e); const z = zoom(e); e.style.left = p.x / z + 'px'; e.style.top = p.y / z + 'px'; }
  function away(e, done) { const s = D.querySelector('.mp-shf'), a = e.getBoundingClientRect(), z = zoom(e); e.style.pointerEvents = 'none'; const l = e.querySelector('span'), w = e.querySelector('svg'); if (l) l.remove(); if (w) w.remove();
    const end = () => { e.remove(); if (s) { sfx('pop'); s.animate([{ scale: 1 }, { scale: 1.14 }, { scale: 1 }], { duration: 320, easing: 'ease-out' }); } if (done) done(); };
    if (!s || calm()) return end();
    const b = s.getBoundingClientRect(), dx = (b.left + b.width / 2 - a.left - a.width / 2) / z, dy = (b.top + b.height * .36 - a.top - a.height / 2) / z;
    e.animate([{ translate: '0 0', scale: 1, opacity: 1 }, { translate: dx * .45 + 'px ' + (dy * .1 - 26) + 'px', scale: .86, opacity: 1, offset: .4 }, { translate: dx + 'px ' + dy + 'px', scale: .3, opacity: .25 }], { duration: 760, easing: 'cubic-bezier(.45,.05,.55,.95)', fill: 'forwards' }).onfinish = end; }
  const make = (label, waves) => { const e = D.createElement('button'); e.type = 'button'; e.id = 'hl-ring'; e.setAttribute('data-nosfx', ''); e.innerHTML = (waves ? '<svg viewBox="-75 -56 150 112" fill="none" stroke="#FFFBF3" stroke-width="6" stroke-linecap="round" aria-hidden="true"><path d="M-48 -20Q-58 0 -48 20M48 -20Q58 0 48 20"/><path class="b" d="M-62 -30Q-76 0 -62 30M62 -30Q76 0 62 30"/></svg>' : '') + '<img src="media/radio-icon-call.webp" alt="">' + (label ? '<span></span>' : ''); if (label) e.querySelector('span').textContent = label; return e; };
  function ring(o) {
    if (ringing || cur) return false; const p = spot(); if (!p) return false;
    const e = make(o.label, true); e.setAttribute('aria-label', o.label); ringing = e; put(e, p);
    p.t.classList.add('hr-ear'); setTimeout(() => p.t.classList.remove('hr-ear'), 1200);
    if (!calm()) e.animate([{ scale: .3, opacity: 0 }, { scale: 1.08, opacity: 1, offset: .7 }, { scale: 1, opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.3,1.2,.5,1)' });
    sfx('bell'); const b2 = setTimeout(() => { if (ringing === e) sfx('bell'); }, 3000);
    const miss = () => { if (ringing !== e) return; clearTimeout(b2); clearInterval(w); ringing = null; away(e, o.onMiss); };
    const T = setTimeout(miss, o.ms || 9000);
    const w = setInterval(() => { if (D.querySelector('.mp-sheet,.pf-wrap,#hl-trek,#hl-shelf') || D.hidden) { clearTimeout(T); miss(); } }, 300); // 다른 것을 열면 바로 책장으로
    e.onclick = (ev) => { ev.stopPropagation(); clearTimeout(T); clearTimeout(b2); clearInterval(w); ringing = null; sfx('tap'); e.remove(); o.onAnswer(); };
    return true;
  }
  /* 무전을 마친 뒤: 머리 위에서 책장으로 들어가는 모습만 */
  function fly() { const p = spot(); if (!p) return; const e = make('', false); put(e, p); setTimeout(() => away(e), 350); }
  W.HLShelf = { open: open, ring: ring, fly: fly, isOpen: () => !!cur, ringing: () => !!ringing };
})();
