/* 오늘의 미션을 다 한 날의 표시 (2026-12-27 사장님: 시안 1번 '오늘의 해가 떴다', 너무 과하지 않게 · 식물 얼굴은 그대로)
   - AI는 제자리에서 제 모습 그대로, 둘레에 햇살만 돋고 완료 표시가 붙음. 햇살 한 줄기가 식물에 닿음. 자정까지 남음
   - 햇빛 알갱이 다섯 개가 모두 채워진 뒤에 한 번: 햇살이 켜지고 식물이 통, '오늘의 미션 완료!' 1.6초
   HLDay.set(on, ko, play): 홈이 그릴 때마다 불러도 됨. play = 방금 다섯 개가 다 찼음 */
window.HLDay = (function () {
  var D = document, W = window, on = false, css = 0, tm = 0;
  var RM = function () { try { return W.matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { return false; } };
  var SUN = "url(\"data:image/svg+xml," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80' stroke='#F6BE3B' stroke-width='4.6' stroke-linecap='round'>" + Array.from({ length: 12 }, function (_, i) { var a = i * Math.PI / 6, r = i % 2 ? 36.5 : 38; return "<path d='M" + (40 + Math.cos(a) * 31.5).toFixed(1) + ' ' + (40 + Math.sin(a) * 31.5).toFixed(1) + 'L' + (40 + Math.cos(a) * r).toFixed(1) + ' ' + (40 + Math.sin(a) * r).toFixed(1) + "'/>"; }).join('') + '</svg>') + "\")";
  function style() { if (css) return; css = 1; var s = D.createElement('style'); s.id = 'hl-day-css'; s.textContent =
    '#hl-ray{position:absolute;left:0;top:0;pointer-events:none;z-index:2;opacity:0;transition:opacity .9s ease}body.hl-day #hl-ray{opacity:1}' +
    '.tsn-ai::before{content:"";position:absolute;inset:-12px;background:' + SUN + ' 50%/100% no-repeat;opacity:0;transform:scale(.7);transition:opacity .5s ease,transform .7s cubic-bezier(.3,1.4,.5,1);pointer-events:none}' +
    'body.hl-day .tsn-ai::before{opacity:1;transform:none}body.hl-day .ai-star .tsn-ai{background:linear-gradient(135deg,#FFEDA8,#FFD062)!important}' +
    '#hl-dayt{position:absolute;left:0;right:0;text-align:center;pointer-events:none;z-index:12;font:700 31px/1.2 "Yoolmi Hand",Fredoka,"Noto Sans KR",sans-serif;color:#3F3129;-webkit-text-stroke:6px #FFFDF4;paint-order:stroke fill;white-space:nowrap}' +
    '@media(prefers-reduced-motion:reduce){#hl-ray,.tsn-ai::before{transition:none}}'; D.head.appendChild(s); }
  function geo() { var ai = D.querySelector('[data-tsn] .tsn-ai'), pl = D.querySelector('img.plant-sway'), box = D.querySelector('[data-tour="plant"]'); if (!ai || !pl || !box) return null; var z = parseFloat(getComputedStyle(D.documentElement).zoom) || 1, b = box.getBoundingClientRect(), a = ai.getBoundingClientRect(), p = (pl.closest('button') || pl).getBoundingClientRect(); if (a.width < 8 || p.width < 8) return null; var X = function (v) { return (v - b.left) / z; }, Y = function (v) { return (v - b.top) / z; }; return { box: box, w: b.width / z, h: b.height / z, x: X(a.left + a.width / 2), y: Y(a.top + a.height / 2), px: X(p.left + p.width / 2), pt: Y(p.top), pb: Y(p.bottom), pw: p.width / z }; }
  /* 햇살 한 줄기: AI에서 식물까지. 끝으로 갈수록 옅어짐 */
  function ray() { var g = geo(); if (!g) return; var e = D.getElementById('hl-ray'); if (!e || e.parentNode !== g.box) { if (e) e.remove(); e = D.createElementNS('http://www.w3.org/2000/svg', 'svg'); e.id = 'hl-ray'; e.setAttribute('aria-hidden', 'true'); g.box.insertBefore(e, g.box.firstChild); }
    var k = [g.w, g.h, g.x, g.y, g.px, g.pt, g.pb].map(Math.round).join(); if (e.__k === k) return; e.__k = k; var by = g.pb - 6, dx = g.px - g.x, dy = by - g.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, pt = function (x, y) { return x.toFixed(1) + ' ' + y.toFixed(1); }, r = 17, R = g.pw * .46;
    e.setAttribute('width', g.w); e.setAttribute('height', g.h); e.style.overflow = 'visible';
    e.innerHTML = '<defs><linearGradient id="hlRay" gradientUnits="userSpaceOnUse" x1="' + g.x + '" y1="' + g.y + '" x2="' + g.px + '" y2="' + by + '"><stop offset=".07" stop-color="#FFEFA6" stop-opacity=".7"/><stop offset=".6" stop-color="#FFEFA6" stop-opacity=".34"/><stop offset="1" stop-color="#FFEFA6" stop-opacity="0"/></linearGradient></defs><path fill="url(#hlRay)" d="M' + pt(g.x + nx * r, g.y + ny * r) + 'L' + pt(g.x - nx * r, g.y - ny * r) + 'L' + pt(g.px - nx * R, by - ny * R) + 'L' + pt(g.px + nx * R, by + ny * R) + 'z"/>'; }
  function moment(ko) { var g = geo(); if (!g) return; var img = D.querySelector('img.plant-sway'), sp = img && img.parentElement;
    if (!RM() && sp && sp.animate) { sp.style.transformOrigin = '50% 92%'; sp.animate([{ transform: 'none' }, { transform: 'scale(1.05,.94)', offset: .22 }, { transform: 'scale(.97,1.06)', offset: .5 }, { transform: 'scale(1.01,.99)', offset: .78 }, { transform: 'none' }], { duration: 900, delay: 350, easing: 'ease-in-out' }); }
    var o = D.getElementById('hl-dayt'); if (o) o.remove(); var t = D.createElement('div'); t.id = 'hl-dayt'; t.setAttribute('role', 'status'); t.textContent = ko ? '오늘의 미션 완료!' : '¡Misión de hoy cumplida!'; t.style.top = Math.max(120, g.pt - 34) + 'px'; if (!ko) t.style.fontSize = '24px'; g.box.appendChild(t);
    if (t.animate) t.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: RM() ? 1 : 380, easing: 'ease-out' });
    setTimeout(function () { if (!t.isConnected) return; if (t.animate && !RM()) t.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' }); setTimeout(function () { t.remove(); }, 360); }, 2000); }
  function set(v, ko, play) { v = !!v; if (v || on) style(); if (v) ray(); if (v !== on) { on = v; if (D.body) { if (v) requestAnimationFrame(function () { D.body.classList.toggle('hl-day', on); }); else D.body.classList.remove('hl-day'); } clearInterval(tm); if (v) tm = setInterval(function () { if (!D.hidden) ray(); }, 1200); } if (v && play) moment(ko); }
  return { set: set };
})();
