/* 맵의 책장과 무전 (2026-12-27 사장님 확정). 쓰는 곳: Mapa
   HLShelf.open({ ko, at, tabs: [{ c, name, rows: [[{ id, t, on, read, nw, tip }]] }], radio: { t, nw, face, tip, go }, busy, book, sig })
     비법책 서가: 지금 맵의 레벨 책만, 레벨은 색으로만. 맨 위 칸 = 그 레벨 친구 한 사람의 무전(새싹 소피아 · 꽃잎 다니엘), 아래 칸 = 비법책(씨앗은 에피소드를 마치면, 나머지는 영상을 보면 열림). 수첩 · 나팔은 그 레벨 맵의 비법책 버튼 위에 있음
   HLShelf.gift({ ko, c, names, bg }) 이야기를 마치면 비법책을 받는 화면
   HLShelf.ring({ ko, name, onAnswer }) 무전이 토순이 머리 위 약간 오른쪽에서 울림. 안 받으면 책장으로 들어감 → fly() */
(() => {
  'use strict';
  const D = document, W = window;
  const sfx = (k) => { try { W.parent.__hlSfx(k); } catch (e) {} };
  const calm = () => { try { return W.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const F = "'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif";
  /* 한옥 서가 (12/27 09:10 사장님: 우리 그림체 + 한국적인 느낌). 그림 자르기: art/shelf/cut.py */
  const COL = { LH: '#B9770E', SS: '#5E8F3E', GE: '#D9688A' };
  const TOP = (c) => `media/sh-top${{ LH: '-LH', GE: '-GE' }[c] || ''}.webp`; /* 12/30 10:39 사장님: 레벨은 글자 대신 색으로만(단청 판 · 책 표지). 초록 = 새싹 · 노랑 = 씨앗 · 분홍 = 꽃잎, 만들기 art/shelf/level.py */
  const LN = '#6B4427', PM = '#FFF3D9';
  const CSS = `#hl-shelf{position:fixed;inset:0;z-index:110;background:#F6E2C0;color:#3F3129;font-family:${F};opacity:0;transform:translateY(14px);transition:opacity .28s ease,transform .32s cubic-bezier(.2,.8,.3,1)}
#hl-shelf.on{opacity:1;transform:none}
#hl-shelf .sf{position:relative;width:100%;max-width:480px;height:100%;margin:0 auto;display:flex;flex-direction:column;overflow:hidden}
#hl-shelf .hd{flex:none;position:relative;z-index:3;height:calc(var(--w)*(.481 - var(--cut)) + env(safe-area-inset-top,0px));background:linear-gradient(#F6E2C0 0 70%,transparent 70%)}
#hl-shelf .hd img{position:absolute;left:0;bottom:0;width:100%;display:block}
#hl-shelf h2{position:absolute;left:50%;bottom:calc(var(--w)*.036);height:calc(var(--w)*.08);width:36%;margin:0 0 0 -18%;display:flex;align-items:center;justify-content:center;font-size:calc(var(--w)*var(--tf));font-weight:700;line-height:1;color:#5A3A22;white-space:nowrap}
#hl-shelf .x{position:absolute;left:10px;top:calc(10px + env(safe-area-inset-top,0px));width:44px;height:44px;border:0;border-radius:50%;background:#FFFBF3;padding:0;display:flex;align-items:center;justify-content:center;cursor:pointer}
#hl-shelf .tb{position:relative;z-index:2;flex:none;height:calc(var(--w)*.089);background:url(media/sh-bar.webp) 0 0/100% 100%;display:flex;justify-content:center;align-items:stretch;gap:calc(var(--w)*.03)}
#hl-shelf .tb button{position:relative;min-width:calc(var(--w)*.2);border:0;background:none;padding:0 6px;font:inherit;font-size:calc(var(--w)*.05);color:#8A5A2E;cursor:pointer;-webkit-tap-highlight-color:transparent}#hl-shelf .tb button:before{content:'';position:absolute;inset:-6px 0}
#hl-shelf .tb button[aria-selected=true]{color:#3F2A1B;font-weight:700}#hl-shelf .tb button span{display:inline-block;line-height:1.12;padding:0 3px 1px;border-bottom:3.5px solid transparent}#hl-shelf .tb button[aria-selected=true] span{border-color:var(--c)}
#hl-shelf .tb[hidden]{display:none}
#hl-shelf .bd{flex:1;min-height:0;margin-top:calc(var(--w)*-.014);display:flex;flex-direction:column;overflow-y:auto;overscroll-behavior:contain;background:#9C5F42;-webkit-overflow-scrolling:touch;scrollbar-width:none}#hl-shelf .bd::-webkit-scrollbar{display:none}
#hl-shelf .bd:after{content:'';flex:1 0 0px;background:url(media/sh-row.webp) 0 0/100% calc(var(--w)*.386) no-repeat}
#hl-shelf .rw{flex:none;position:relative;height:calc(var(--w)*.386);padding:0 calc(var(--w)*.1);display:flex;justify-content:center;box-sizing:border-box}
#hl-shelf .rw:before{content:'';position:absolute;inset:0;background:url(media/sh-row.webp) 0 0/100% 100%}
#hl-shelf .it{position:relative;z-index:1;width:33.33%;height:100%;border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#hl-shelf .pk{position:absolute;left:50%;bottom:24.5%;transform:translateX(-50%);transition:translate .2s ease}#hl-shelf .it:active .pk{translate:0 -4px}
#hl-shelf .pk img,#hl-shelf .pk svg{display:block;height:calc(var(--w)*.248);width:auto}
#hl-shelf .rd{position:relative;z-index:1;width:100%;height:100%;border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}#hl-shelf .rd .rs{position:absolute;left:50%;bottom:24%;width:calc(var(--w)*.46);transform:translateX(-50%)}#hl-shelf .rd .rs>img{display:block;width:100%}
#hl-shelf .rd em{position:absolute;top:55.8%;left:17.9%;width:27.6%;aspect-ratio:1;translate:-50% -50%;border-radius:50%;overflow:hidden;display:flex;align-items:flex-end;justify-content:center;font:700 calc(var(--w)*.06)/1 ${F};color:#C9A97C}#hl-shelf .rd em img{width:80%;margin-bottom:14%}#hl-shelf .rd em.q{align-items:center}
#hl-shelf .rd .nm{font-size:calc(var(--w)*.043)}#hl-shelf .rd .dt{right:15%;top:10%}
#hl-shelf .nm{position:absolute;left:1.5%;right:1.5%;bottom:2.4%;height:20.5%;display:flex;align-items:center;justify-content:center;font-size:calc(var(--w)*.0375);line-height:1.05;letter-spacing:-.01em;font-weight:700;color:#4A2F1C;text-align:center;word-break:keep-all;text-wrap:balance}
#hl-shelf .it.lk .nm{font-weight:400;color:#7B5330}
#hl-shelf .dt{position:absolute;right:-5px;top:-3px;width:17px;height:17px;border-radius:50%;background:#EE7F4B;border:2.5px solid #FFF3D6;box-sizing:border-box}
#hl-shelf .ck{position:absolute;right:-8px;bottom:-1px;width:25px;height:25px;border-radius:50%;background:#6DB57E;border:2px solid #FFF3D6;box-sizing:border-box;display:flex;align-items:center;justify-content:center}
#hl-shelf .tp{position:fixed;left:50%;bottom:calc(40px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:5;max-width:84%;box-sizing:border-box;background:#FFFBF3;color:#3F3129;border:2px solid ${LN};border-radius:16px;padding:11px 18px;font-size:17px;line-height:1.35;text-align:center;word-break:keep-all;opacity:0;transition:opacity .2s ease;pointer-events:none}#hl-shelf .tp.on{opacity:1}
@media (max-width:350px){#hl-ring span{left:34%;font-size:14px}}
/* 12/29 17:57 사장님: 오른쪽 아이템은 나무 진열장(시안 3). 18:30 코드로 그린 상자는 별로 → 챗GPT 그림(sh-cab1 한 칸 · sh-cab2 두 칸, art/shelf/cabinet.py). 늘 두 칸이고, 도구(수첩 · 나팔)를 아직 안 받았으면 위 칸은 ?(12/30 10:16 사장님) */
.mp-shf,.mp-note.mp-note,.mp-horn.mp-horn{position:absolute;right:6px!important;bottom:80px!important;z-index:31;width:96px;height:70px;box-sizing:border-box;padding:0!important;gap:0!important;border:0;background:none;color:#2B1D14;font-family:${F};cursor:pointer;display:block;transform:scale(.8)!important;transform-origin:100% 100%!important;text-decoration:none;transition:opacity .35s;-webkit-tap-highlight-color:transparent}/* 2026-12-31 사장님: 기와집 전체를 0.8배로. 위 칸(수첩 · 나팔 · ?)도 같은 점을 기준으로 줄어야 칸이 맞음 */
.mp-note.mp-note,.mp-horn.mp-horn,.mp-qm{transform:scale(.8)!important;transform-origin:100% calc(100% + 70px)!important}
.mp-note.mp-note,.mp-horn.mp-horn{bottom:150px!important;height:88px;z-index:32!important}
.mp-shf:before,.mp-shf:after{content:'';position:absolute;left:0;bottom:0;width:96px;height:191px;background:url(media/sh-cab2.webp) 0 0/100% 100%;pointer-events:none;z-index:-1}.mp-shf:after{left:4px;bottom:-4px;width:88px;height:11px;border-radius:50%;background:rgba(70,38,16,.2);z-index:-2}
.mp-qm{position:absolute;right:6px;bottom:150px;z-index:32;width:96px;height:88px;padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:opacity .35s}.mp-qm span{position:absolute;left:0;right:0;bottom:36px;height:43px;display:flex;align-items:center;justify-content:center;font:700 34px/1 ${F};color:#E9C48F}
body.mp-zLH:has(.mp-note:not(.lk)) .mp-qm,body.mp-zSS:has(.mp-horn:not(.lk)) .mp-qm{display:none}.mp-shf.of~.mp-qm,body:has(.mp-sheet) .mp-qm,html[data-lb] .mp-qm{opacity:0!important;pointer-events:none!important}
.mp-shf .fn,.mp-note>span:first-child,.mp-horn>span:first-child{position:absolute!important;left:0;bottom:36px;width:96px!important;height:46px!important;display:flex!important;align-items:flex-end;justify-content:center}
.mp-shf .fn img{height:43px;width:auto;display:none}body.mp-zLH .mp-shf .fn img:nth-child(3),body.mp-zSS .mp-shf .fn img:nth-child(2),body:not(.mp-zLH):not(.mp-zSS) .mp-shf .fn img:nth-child(1){display:block}
.mp-note>span:first-child img{height:40px!important}.mp-horn.mp-horn svg,.mp-horn.mp-horn img{height:43px;width:auto}
.mp-shf b,.mp-note>span:last-child,.mp-horn>span:last-child{position:absolute;left:0;right:0;bottom:17px;text-align:center;font:700 15px/17px ${F}!important;text-shadow:none!important;color:#2B1D14!important;white-space:nowrap}
.mp-horn>span:last-child{font-size:14px!important}
.mp-shf>i{position:absolute;right:14px;bottom:66px;width:16px;height:16px;border-radius:50%;background:#EE7F4B;border:2.5px solid #FFFBF3;box-sizing:border-box;display:none}.mp-shf.nw>i{display:block}.mp-shf.no .fn img{display:none!important}.mp-shf.no .fn:after{content:'?';font:700 26px/43px 'Yoolmi Hand',Fredoka,sans-serif;color:#E8B98E}.mp-shf.no>b{visibility:hidden}
.mp-shf.of~.mp-note,.mp-shf.of~.mp-horn{opacity:0!important;pointer-events:none!important}
.mp-chat{display:none!important}body:has(.mp-sheet) .mp-shf,html[data-lb] .mp-shf,.mp-shf.of{opacity:0!important;pointer-events:none!important}
#hl-gift{position:fixed;inset:0;z-index:420;overflow:hidden;color:#3F3129;font-family:${F};opacity:0;transition:opacity .4s ease;text-align:center}#hl-gift.on{opacity:1}
#hl-gift{--w:min(100vw,480px);--cut:0}#hl-gift .wl{position:absolute;inset:0;background:#F6E2C0;transition:opacity .6s ease}#hl-gift .wl i,#hl-gift .in{left:50%;width:var(--w);margin-left:calc(var(--w)/-2)}#hl-gift .wl i{position:absolute;top:calc(var(--w)*(.481 - var(--cut)) - 1px + env(safe-area-inset-top,0px));bottom:0;background:#965D42;border:0 solid transparent;border-width:0 calc(var(--w)*.09) 0;border-image:url(media/sh-nook.webp) 0 90 98 90 fill/0 calc(var(--w)*.09) 0 calc(var(--w)*.09) stretch;box-sizing:border-box}
#hl-gift .hd{flex:none;position:relative;width:100%;height:calc(var(--w)*(.481 - var(--cut)) + env(safe-area-inset-top,0px));transition:opacity .2s}#hl-gift .hd img{position:absolute;left:0;bottom:0;width:100%;display:block}#hl-gift .hd b{position:absolute;left:32%;width:36%;bottom:calc(var(--w)*.036);height:calc(var(--w)*.08);display:flex;align-items:center;justify-content:center;font-size:calc(var(--w)*var(--tf));line-height:1;color:#5A3A22;white-space:nowrap}
#hl-gift .in{position:absolute;top:0;bottom:0;z-index:2;display:flex;flex-direction:column;align-items:center;box-sizing:border-box;padding-bottom:env(safe-area-inset-bottom,0px);color:#FFF3DC}#hl-gift .up{flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;width:100%;box-sizing:border-box;padding:8px 11% 0}
#hl-gift h2{margin:0 0 auto;padding-top:clamp(4px,2.4vh,24px);font-size:clamp(25px,calc(var(--w)*.08),33px);line-height:1.18;font-weight:700;word-break:keep-all;text-wrap:balance}#hl-gift p{margin:0;font-size:18px;line-height:1.42;word-break:keep-all;text-wrap:balance}
#hl-gift .bs{position:relative;display:flex;justify-content:center;align-items:flex-end;height:min(258px,34vh);margin:10px 0 -3px}#hl-gift .bk{position:relative;height:100%;aspect-ratio:260/354;animation:hgIn .75s cubic-bezier(.3,1.25,.5,1) .25s both}#hl-gift .bs.m .bk{height:min(72%,calc(var(--w)*.36));margin:0 -7px}
#hl-gift .bk img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}#hl-gift .bk .lk{animation:hgKey .7s ease 1.15s,hgOff .4s ease 1.9s forwards}#hl-gift .bk .op{opacity:0;animation:hgOn .4s ease 1.8s forwards}
#hl-gift .nm{position:relative;flex:none;width:100%;height:calc(var(--w)*.108);display:flex;align-items:center;justify-content:center;box-sizing:border-box;padding:0 12%;font-size:clamp(17px,calc(var(--w)*.052),24px);line-height:1.05;font-weight:700;color:#4A2F1C;word-break:keep-all;background:url(media/sh-bar.webp) 0 0/100% 100%}#hl-gift .nm span{opacity:0;animation:hgOn .5s ease 2.1s forwards}#hl-gift .dn{flex:none;width:100%;box-sizing:border-box;padding:clamp(12px,2.6vh,24px) 11% clamp(12px,3vh,30px)}
#hl-gift .tx{opacity:0;animation:hgTx .5s ease 2.1s forwards}#hl-gift .bt{margin-top:clamp(10px,2.4vh,24px);display:flex;flex-direction:column;align-items:center;gap:4px;width:100%}
#hl-gift button{border:0;font:700 19px/1.2 ${F};cursor:pointer;min-height:54px;padding:0 30px;border-radius:18px;background:#FFF3DC;color:#4A2F1C}#hl-gift button.t{min-height:44px;background:none;color:#FFF3DC;font-size:18px}
#hl-gift.go .hd,#hl-gift.go .nm,#hl-gift.go .dn,#hl-gift.go h2{opacity:0!important;transition:opacity .2s;animation:none}#hl-gift.go .bs{transition:translate .7s cubic-bezier(.45,0,.4,1),scale .7s cubic-bezier(.45,0,.4,1),opacity .25s ease .5s;translate:var(--fx) var(--fy);scale:.2;opacity:0}#hl-gift.go .wl{opacity:0}
@media (max-width:350px){#hl-gift .dn{padding:10px 9.5% 8px}#hl-gift p{font-size:16px;line-height:1.35}#hl-gift button{min-height:48px;font-size:18px}#hl-gift h2{font-size:24px;padding-top:0}}
@keyframes hgIn{from{opacity:0;transform:translateY(-46px)}}@keyframes hgKey{0%,100%{rotate:0deg}20%,60%{rotate:-3deg}40%,80%{rotate:3deg}}@keyframes hgOff{to{opacity:0}}@keyframes hgOn{to{opacity:1}}@keyframes hgTx{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
#hl-ring{position:fixed;z-index:60;border:0;background:none;padding:0;width:150px;height:112px;margin:-56px 0 0 -75px;cursor:pointer;-webkit-tap-highlight-color:transparent}
#hl-ring img{position:absolute;left:50%;top:50%;height:88px;width:auto;margin:-44px 0 0 -34px;animation:hrShake 1.5s ease-in-out infinite}
#hl-ring svg{position:absolute;inset:0;width:100%;height:100%}#hl-ring path{animation:hrWave 1.5s ease-in-out infinite}#hl-ring path.b{animation-delay:.18s}
#hl-ring span{position:absolute;left:62%;top:calc(100% - 13px);white-space:nowrap;background:#FFFBF3;border:1.4px solid #8A766B;border-radius:99px;padding:5px 13px;font:700 15px/1.1 ${F};color:#3F3129}
@keyframes hrShake{0%,46%,100%{rotate:6deg}8%,24%{rotate:-5deg}16%,32%{rotate:15deg}40%{rotate:2deg}}@keyframes hrWave{0%,100%{opacity:.25}35%{opacity:1}}
@keyframes hrEar{0%,100%{translate:0 0;scale:1}30%{translate:0 -7px;scale:.99 1.03}60%{translate:0 0;scale:1.01 .985}}.hr-ear{animation:hrEar .55s ease-out 2}
@media (prefers-reduced-motion:reduce){#hl-shelf,.mp-shf,#hl-ring *,#hl-gift .bk,.hr-ear{animation:none!important;transition:none!important}}`;
  const css = () => { if (D.getElementById('hl-shelf-css')) return; const s = D.createElement('style'); s.id = 'hl-shelf-css'; s.textContent = CSS; D.head.appendChild(s); };
  css();

  let cur = null;
  function open(make) { // make() = 지금 상태의 책장. 책을 읽고 돌아오면 다시 물어봄
    if (cur) return;
    const o = make(), box = D.createElement('div'), back = W.__hlBack; let q = o, at = o.at, tipT = 0, sig = o.sig;
    box.id = 'hl-shelf'; box.className = 'gdi-ov'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', o.ko ? '비법책' : 'Libros secretos');
    box.innerHTML = `<div class="sf"><div class="hd"><img src="${TOP(o.tabs[0].c)}" alt=""><h2>${o.ko ? '비법책' : 'Libros secretos'}</h2><button type="button" class="x" aria-label="${o.ko ? '닫기' : 'Cerrar'}"><svg width="14" height="14" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="#3F3129" stroke-width="1.8" stroke-linecap="round"/></svg></button></div><div class="tb" role="tablist"></div><div class="bd"></div></div><div class="tp" role="status"></div>`;
    const fit = () => { const w = box.firstChild.offsetWidth, h = box.offsetHeight; if (w) { box.style.setProperty('--w', w + 'px'); box.style.setProperty('--cut', h / w < 1.9 ? .13 : 0); box.style.setProperty('--tf', o.ko ? .068 : .046); } };
    const $ = (s) => box.querySelector(s), bd = $('.bd'), tb = $('.tb'), tp = $('.tp');
    const tip = (t) => { tp.textContent = t; tp.classList.add('on'); clearTimeout(tipT); tipT = setTimeout(() => tp.classList.remove('on'), 2300); };
    const item = (cls, inner, name, go, label) => { const b = D.createElement('button'); b.type = 'button'; b.className = 'it ' + cls; b.innerHTML = `<span class="pk">${inner}</span><span class="nm"></span>`; b.lastChild.textContent = name.replace(/^(조사 \S+|Partículas \S+?):? .*$/, '$1'); b.setAttribute('aria-label', label || name); b.onclick = go; return b; };
    const row = (list) => { const r = D.createElement('div'); r.className = 'rw'; list.forEach((x) => r.appendChild(x)); return r; };
    const draw = (keep) => {
      const y = bd.scrollTop; tb.innerHTML = ''; bd.innerHTML = '';
      tb.hidden = q.tabs.length === 1; if (!tb.hidden) q.tabs.forEach((t, i) => { const b = D.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', i === at); b.style.setProperty('--c', COL[t.c]); b.innerHTML = '<span></span>'; b.firstChild.textContent = t.name; b.onclick = () => { if (at !== i) { at = i; draw(); } }; tb.appendChild(b); });
      if (q.radio) { const b = D.createElement('button'), r = q.radio; b.type = 'button'; b.className = 'rd'; b.setAttribute('aria-label', r.t); b.innerHTML = `<span class="rs"><img src="media/sh-radio1.webp" alt="">${r.face ? `<em><img src="${r.face}" alt=""></em>` : '<em class="q">?</em>'}${r.nw ? '<i class="dt"></i>' : ''}</span><span class="nm"></span>`; b.lastChild.textContent = r.t; b.onclick = () => { if (r.tip) tip(r.tip); else r.go(); }; bd.appendChild(row([b])); }
      const t = q.tabs[at], pic = (k) => `<img src="media/sh-b-${k}.webp" alt="">`;
      t.rows.forEach((r) => bd.appendChild(row(r.map((b) => item(b.on ? '' : 'lk', pic(b.on ? t.c : 'lock') + (!b.on ? '' : b.nw ? '<i class="dt"></i>' : b.read ? '<i class="ck"><svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5.2 5.2L20 6.6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></i>' : ''), b.t, () => { if (b.on) q.book(b.id, t.c); else tip(b.tip); }, b.t + (b.on ? '' : ' · ' + b.tip))))));
      bd.querySelectorAll('.nm').forEach((e) => { let z = parseFloat(getComputedStyle(e).fontSize); for (let i = 0; i < 5 && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1); i++) e.style.fontSize = (z *= .92) + 'px'; });
      bd.scrollTop = keep ? y : 0;
      if (!keep && t.go > 1) { const r = bd.children[q.radio ? t.go : t.go - 1]; if (r) bd.scrollTop = Math.max(0, r.offsetTop - bd.offsetTop - 30); }
    };
    const iv = setInterval(() => { if (q.busy()) return; const n = make(); if (n.sig !== sig) { sig = n.sig; q = n; draw(true); } else q = n; }, 400);
    const close = () => { if (cur !== box) return; cur = null; clearInterval(iv); clearTimeout(tipT); W.__hlBack = back; D.removeEventListener('keydown', key); W.removeEventListener('resize', fit); box.classList.remove('on'); box.style.pointerEvents = 'none'; setTimeout(() => box.remove(), calm() ? 0 : 320); if (o.onClose) o.onClose(); };
    const key = (e) => { if (e.key === 'Escape' && !q.busy()) close(); };
    D.addEventListener('keydown', key);
    W.__hlBack = () => { if (q.busy()) return back ? back() : false; close(); return true; };
    $('.x').onclick = close; cur = box; D.body.appendChild(box); fit(); W.addEventListener('resize', fit); draw();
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
  /* ---- 비법책 받기 (12/27 10:54 사장님) ---- 자물쇠 책이 내려와 풀리면 그 레벨 책이 됨. 돌려주는 값: 'open' 펼쳐 보기 · 'map' 맵으로(책이 비법책 버튼으로 들어감) */
  function gift(o) {
    return new Promise((done) => {
      const T = (a, b) => (o.ko ? a : b), n = o.names.length, list = o.names.slice(0, 3), g = D.createElement('div'), back = W.__hlBack; let end = false;
      g.id = 'hl-gift'; g.className = 'gdi-ov'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); g.setAttribute('aria-label', T('비법책을 받았어요', 'Recibiste un libro secreto'));
      g.style.setProperty('--tf', o.ko ? .068 : .046);
      const cut = () => { const h = W.innerHeight, w = Math.min(W.innerWidth, 480); g.style.setProperty('--cut', h / w < 1.9 ? .13 : 0); }; cut();
      g.innerHTML = `<div class="wl"><i></i></div><div class="in"><div class="hd"><img src="${TOP(o.c)}" alt=""><b>${T('비법책', 'Libros secretos')}</b></div><div class="up"><h2>${n > 1 ? T(`비법책 ${n}권을 받았어요!`, `¡Recibiste ${n} libros secretos!`) : T('비법책을 받았어요!', '¡Recibiste un libro secreto!')}</h2><div class="bs${n > 1 ? ' m' : ''}" aria-hidden="true">${list.map(() => `<span class="bk"><img class="op" src="media/sh-b-${o.c}.webp" alt=""><img class="lk" src="media/sh-b-lock.webp" alt=""></span>`).join('')}</div></div>
        <div class="nm"><span></span></div><div class="dn"><div class="tx"><p>${T('배운 것이 이 안에 다 있어요.<br>맵의 ‘비법책’에서 언제든 꺼내 보세요.', 'Aquí está todo lo que aprendiste.<br>Búscalo cuando quieras en «Secretos», en el mapa.')}</p></div>
        <div class="tx bt"><button type="button" data-r="open">${T('비법책 보기', 'Ver el libro')}</button><button type="button" class="t" data-r="map">${T('맵으로 가기', 'Ir al mapa')}</button></div></div></div>`;
      g.querySelector('.nm span').textContent = list.join(' · ') + (n > 3 ? ' …' : '');
      const fin = (r) => { if (end) return; end = true; W.__hlBack = back; D.removeEventListener('keydown', key, true); g.style.pointerEvents = 'none'; const fly = r === 'map' && !calm(); if (fly) { const b = g.querySelector('.bs').getBoundingClientRect(); g.style.setProperty('--fx', (W.innerWidth - 51 - b.left - b.width / 2) + 'px'); g.style.setProperty('--fy', (W.innerHeight - 132 - b.top - b.height / 2) + 'px'); g.classList.add('go'); sfx('paper'); } else g.classList.remove('on'); setTimeout(() => g.remove(), fly ? 800 : 450); done(r); };
      const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); fin('map'); } };
      g.addEventListener('click', (e) => { e.stopPropagation(); const b = e.target.closest('button'); if (b) fin(b.getAttribute('data-r')); });
      W.__hlBack = () => { fin('map'); return true; }; D.addEventListener('keydown', key, true); D.body.appendChild(g);
      requestAnimationFrame(() => requestAnimationFrame(() => g.classList.add('on'))); sfx('paper'); setTimeout(() => { if (!end) sfx('tada'); }, 1800);
    });
  }
  W.HLShelf = { open: open, gift: gift, ring: ring, fly: fly, isOpen: () => !!cur, ringing: () => !!ringing };
})();
