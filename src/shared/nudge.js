/* 나갔다 들어오면 AI가 오늘의 미션을 한마디로 알려 줌 (2026-12-31 15:28 사장님). 쓰는 곳: Main
   미션 창은 저절로 열지 않고(12/27 사장님) AI 옆에 작은 말풍선만. 누르면 미션 창. 8초 뒤 사라짐
   나오는 때: 앱을 켤 때 한 번 · 1분 넘게 나갔다 올 때 · 날이 바뀌었을 때. 다른 창(여행 도착 · 안내 · 물 주기)이 떠 있거나 다른 화면이면 끝나고 홈이 보일 때까지 기다림
   HLNudge.want(main, 'cold' | 'back') */
(() => {
  'use strict';
  const D = document, W = window, P = (() => { try { return W.parent.document ? W.parent : W; } catch (e) { return W; } })();
  const CSS = `#hl-ndg{position:absolute;z-index:29;max-width:calc(100% - 158px);border:0;background:#FFFBF3;color:#3F3129;border-radius:16px;padding:9px 13px 10px;text-align:left;font-family:'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;cursor:pointer;opacity:0;transform:translateX(-8px) scale(.96);transform-origin:0 26px;transition:opacity .3s ease,transform .35s cubic-bezier(.2,.8,.3,1);-webkit-tap-highlight-color:transparent;pointer-events:none}
#hl-ndg.on{opacity:1;transform:none;pointer-events:auto}#hl-ndg:before{content:'';position:absolute;left:-7px;top:19px;width:0;height:0;border:7px solid transparent;border-left:0;border-right-color:#FFFBF3}
#hl-ndg b{display:block;font-size:18px;line-height:1.25;font-weight:700;word-break:keep-all;text-wrap:balance}#hl-ndg span{display:flex;flex-wrap:wrap;gap:3px 11px;margin-top:5px}#hl-ndg i{font-style:normal;font-size:16px;line-height:26px;display:inline-flex;align-items:center;gap:4px;white-space:nowrap;color:#6B5D52}#hl-ndg i img{width:25px;height:25px;object-fit:contain}
@media (prefers-reduced-motion:reduce){#hl-ndg{transition:opacity .3s ease;transform:none}}`;
  /* [남았을 때 새 날, 다 했을 때] 네 AI의 말투. 돌아온 인사는 wbLines */
  const SAY = { ai_star: [['오늘의 미션이에요!', '¡Tu misión de hoy!'], ['오늘 미션을 다 했어요!', '¡Misión de hoy lista!']], ai_bubble: [['퐁! 오늘의 미션이야!', '¡Pop! ¡Tu misión de hoy!'], ['퐁! 오늘 미션 끝!', '¡Pop! ¡Misión lista!']], ai_firefly: [['오늘의 미션을 비춰요', 'Ilumino tu misión de hoy'], ['오늘 미션을 다 밝혔어요', 'Hoy ya brilló toda tu misión']], ai_ink: [['오늘의 미션이오', 'Su misión de hoy'], ['오늘 미션을 다 마쳤소', 'Completó la misión de hoy']] };
  const NM = { book: ['강의', 'Clase'], trek: ['에피소드', 'Episodio'], write: ['쓰기', 'Escribir'], vocab: ['단어', 'Palabras'], rain: ['단어 비', 'Lluvia'], quiz: ['퀴즈', 'Quiz'], sent: ['연구소', 'Laboratorio'], biz: ['카페', 'Café'], trip: ['여행', 'Viaje'] };
  let T = 0, H = 0;
  const seen = (e) => e && e.getClientRects().length > 0;
  const busy = (M) => { const S = M.state || {}; if (!W.innerWidth || D.hidden) return true; if (S.tdOn || S.tg || S.tripOn || S.msOn || S.rpOn || S.tsOn || S.shopOn || S.dyOn || S.s7On || S.aiPh === 0 && !D.querySelector('[data-tsn]')) return true;
    if (D.querySelector('#hl-tour,#hl-onb,#hl-lvup') || [...D.querySelectorAll('[role="dialog"][aria-modal="true"]')].some(seen)) return true; const o = W.HLOnb ? W.HLOnb.get() : ''; if (o && o !== 'done') return true; try { if (W.__sunPend && W.__sunPend()) return true; const sp = P.document.getElementById('hl-sp'); if (sp && !sp.classList.contains('out') || P.document.querySelector('.td-done.on')) return true; } catch (e) {} return false; };
  function hide() { clearTimeout(H); const e = D.getElementById('hl-ndg'); if (!e) return; e.classList.remove('on'); setTimeout(() => e.remove(), 350); }
  function show(M, kind) {
    const orb = D.querySelector('[data-tsn] .tsn-h'), w = orb && orb.closest('[data-tsn]'); if (!seen(orb)) return false; const ko = M.getLang() !== 'es', L = ko ? 0 : 1, ai = SAY[M.aiKey()] ? M.aiKey() : 'ai_star';
    M._gdC = null; const cls = M.myCls(), td = M.gdToday(cls); if (!td || td.all && !(td.items || []).length) return true; /* 다 키운 학생 등 할 일이 없으면 말하지 않음 */ if (M._rcGo === 'water' || M._rcGo === 'plant' || M._rcGo === 'tdset') { M.forceUpdate(); return true; }
    const rows = (M.tsnVals().tdRows || []).filter((r) => +r.c0 < +r.t0).slice(0, 3), V = M.aiVisit() || {}, DK = 'hl-ndg-day', fresh = W.localStorage.getItem(DK) !== String(V.d); try { W.localStorage.setItem(DK, String(V.d)); } catch (x) {} /* 그날 처음이면 '오늘의 미션', 아니면 '다시 왔네요' */ if (!rows.length && !td.ok) return true;
    const t = !rows.length ? SAY[ai][1][L] : fresh && !(V.gap > 1) ? SAY[ai][0][L] : M.wbLines(ko, 0)[(V.d || 0) % 3]; const old = D.getElementById('hl-ndg'); if (old) old.remove(); if (!D.getElementById('hl-ndg-css')) { const s = D.createElement('style'); s.id = 'hl-ndg-css'; s.textContent = CSS; D.head.appendChild(s); }
    const e = D.createElement('button'); e.type = 'button'; e.id = 'hl-ndg'; e.innerHTML = '<b></b>' + (rows.length ? '<span>' + rows.map((r) => `<i><img src="${r.ic2}" alt="">${(NM[r.k] || [r.t, r.t])[L]} ${+r.t0 - +r.c0}</i>`).join('') + '</span>' : ''); e.querySelector('b').textContent = t; e.setAttribute('aria-live', 'polite');
    const box = w.offsetParent || D.body; box.appendChild(e); const z = parseFloat(D.documentElement.style.zoom) || 1, a = orb.getBoundingClientRect(), b = box.getBoundingClientRect(), k = box.offsetWidth ? b.width / box.offsetWidth : 1; e.style.left = Math.round((a.right - b.left) / k + 10) + 'px'; e.style.top = Math.round((a.top + a.height / 2 - b.top) / k - 26) + 'px'; void z;
    e.onclick = () => { hide(); setTimeout(() => { const h = D.querySelector('[data-tsn] .tsn-h'); if (h && !(M.state || {}).tdOn) h.click(); }, 60); }; requestAnimationFrame(() => requestAnimationFrame(() => e.classList.add('on'))); try { P.__hlSfx && P.__hlSfx('tap'); } catch (x) {}
    clearTimeout(H); H = setTimeout(hide, 8000); return true;
  }
  function want(M, kind) { if (kind === 'cold') { if (P.__ndgCold) return; P.__ndgCold = 1; } P.__ndgWant = { k: kind, t: Date.now() }; tick(M); }
  function tick(M) { clearInterval(T); let ok = 0; T = setInterval(() => { try { const q = P.__ndgWant; if (!q) { clearInterval(T); return; } if (busy(M)) { ok = 0; return; } if (++ok < 3) return; /* 1.5초 동안 아무 창도 없을 때 */ if (show(M, q.k)) { P.__ndgWant = null; clearInterval(T); } } catch (e) { P.__ndgWant = null; clearInterval(T); } }, 500); }
  /* 말풍선이 떠 있는데 다른 창이 열리거나 화면을 옮기면 바로 비켜 줌 */
  D.addEventListener('pointerdown', (e) => { const n = D.getElementById('hl-ndg'); if (n && !(e.target.closest && e.target.closest('#hl-ndg'))) hide(); }, true);
  W.HLNudge = { want, resume: (M) => { if (P.__ndgWant) tick(M); }, hide };
})();
