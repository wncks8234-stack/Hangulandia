/* 오늘의 미션을 다 한 날 한 번: 식물이 통, '오늘의 미션 완료!' 2초 → AI가 말풍선으로 마무리 인사(nudge.js close)
   2026-12-31 17:34 사장님: AI가 식물에 햇빛을 비추던 것과 AI 둘레 햇살 삭제
   HLDay.set(on, ko, play): 홈이 그릴 때마다 불러도 됨. play = 방금 다섯 개가 다 찼음 */
window.HLDay = (function () {
  var D = document, W = window, css = 0;
  var RM = function () { try { return W.matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { return false; } };
  function style() { if (css) return; css = 1; var s = D.createElement('style'); s.id = 'hl-day-css'; s.textContent = '#hl-dayt{position:absolute;left:0;right:0;text-align:center;pointer-events:none;z-index:12;font:700 31px/1.2 "Yoolmi Hand",Fredoka,"Noto Sans KR",sans-serif;color:#3F3129;-webkit-text-stroke:6px #FFFDF4;paint-order:stroke fill;white-space:nowrap}'; D.head.appendChild(s); }
  function geo() { if (D.querySelector('.tsn.tdo')) return null; /* 미션 창 위에 올라가 있을 때 */ var ai = D.querySelector('[data-tsn] .tsn-ai'), pl = D.querySelector('img.plant-sway'), box = D.querySelector('[data-tour="plant"]'); if (!ai || !pl || !box) return null; var z = parseFloat(getComputedStyle(D.documentElement).zoom) || 1, b = box.getBoundingClientRect(), a = ai.getBoundingClientRect(), p = (pl.closest('button') || pl).getBoundingClientRect(); if (a.width < 8 || p.width < 8) return null; var X = function (v) { return (v - b.left) / z; }, Y = function (v) { return (v - b.top) / z; }; return { box: box, w: b.width / z, h: b.height / z, x: X(a.left + a.width / 2), y: Y(a.top + a.height / 2), px: X(p.left + p.width / 2), pt: Y(p.top), pb: Y(p.bottom), pw: p.width / z }; }
  function moment(ko) { var g = geo(); if (!g) return; var img = D.querySelector('img.plant-sway'), sp = img && img.parentElement;
    if (!RM() && sp && sp.animate) { sp.style.transformOrigin = '50% 92%'; sp.animate([{ transform: 'none' }, { transform: 'scale(1.05,.94)', offset: .22 }, { transform: 'scale(.97,1.06)', offset: .5 }, { transform: 'scale(1.01,.99)', offset: .78 }, { transform: 'none' }], { duration: 900, delay: 350, easing: 'ease-in-out' }); }
    var o = D.getElementById('hl-dayt'); if (o) o.remove(); var t = D.createElement('div'); t.id = 'hl-dayt'; t.setAttribute('role', 'status'); t.textContent = ko ? '오늘의 미션 완료!' : '¡Misión de hoy cumplida!'; t.style.top = Math.max(120, g.pt - 34) + 'px'; if (!ko) t.style.fontSize = (g.w < 380 || W.innerWidth < 340 ? 19 : 24) + 'px'; /* 가장 작은 폰: 가게 이름과 겹치지 않게 */ g.box.appendChild(t);
    if (t.animate) t.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: RM() ? 1 : 380, easing: 'ease-out' });
    setTimeout(function () { if (!t.isConnected) return; if (t.animate && !RM()) t.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' }); setTimeout(function () { t.remove(); }, 360); }, 2000); }
  function set(v, ko, play) { if (!v || !play) return; style(); moment(ko); try { setTimeout(function () { if (W.HLNudge && W.__hlMain) W.HLNudge.close(W.__hlMain); }, 2500); } catch (e) {} }
  return { set: set };
})();
