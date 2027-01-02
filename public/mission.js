/* 물 주기 미션표 (2026-12-28 사장님: 골고루, 글자 쓰기는 씨앗만 여러 번, 단어 복습은 단어 비로, 카페 · 연구소 · 여행은 레벨이 바뀌어도 이어지게)
   쓰는 곳: Main(물 주기 · 오늘의 미션), Quiz(수첩), Cafe. 바쁜 학생에게 줄이는 것은 plan.js(HLPlan.need)
   HLMis.t(c, n)          : { trek 에피소드, rain 단어 비, lab 연구소, biz 카페, trip 여행 }  한 번 열린 것은 그 뒤 챕터 · 레벨에서 빠지지 않음
   HLMis.add(종류)        : 지금 레벨 · 챕터의 횟수 +1 (yoolmi-wm-레벨-w챕터-종류)
   HLMis.biz(c, n, 필요)  : 카페 영업 횟수. 더 한 영업은 다음 챕터 · 다음 레벨로 넘어감(그래도 챕터마다 한 번은 새로 엶)
   글자 쓰기: 글자마다 3번(1챕터 자음 · 모음은 2번, 12/28 12:23 사장님), 같은 글자는 하루에 한 번만 셈. yoolmi-wr-묶음 [쓴 글자], yoolmi-wrn-묶음 {글자: [몇 번, 마지막 날]}
   (한 번 = 수첩에서 그 글자를 세 번 쓴 하루. 12/31)
   HLMis.wn(묶음, i) 몇 번 · today(묶음, i) 오늘 썼는지 · wrote(묶음, i) 한 번 더 씀(yoolmi-wr에 넣기 전에 부름) · R(묶음) 반복 수 */
(function () {
  'use strict';
  const W = window, LS = W.localStorage, LV = ['LH', 'SS', 'GE'], R = (s) => (s === 'jaeum' || s === 'moeum' ? 2 : 3);
  const get = (k, d) => { try { const v = JSON.parse(LS.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const day = () => { const z = W.__hlD(); return Math.round(Date.UTC(z.getUTCFullYear(), z.getUTCMonth(), z.getUTCDate()) / 864e5); };
  const NW = (c) => (c === 'LH' ? 4 : 8), I = (k) => parseInt(LS.getItem(k) || '0', 10) || 0;
  /* 씨앗: 연구소와 카페는 1챕터 셋째 날부터(12/31 사장님, 여는 조건은 onb.js labOpen · cafeOpen), 여행은 3챕터부터. 새싹 · 꽃잎은 모두 */
  const t = (c, n) => (c === 'LH' ? { trek: 3, rain: 3, lab: [1, 1, 2, 2][n - 1], biz: [1, 1, 1, 2][n - 1], trip: n >= 3 ? 1 : 0 } : { trek: 3, rain: c === 'SS' ? 5 : 6, lab: 3, biz: 2, trip: 1 });
  const cur = () => { const c = LV[Math.max(0, Math.min(2, +(get('yoolmi-level', {}) || {}).level || 0))]; let n = 1; while (n < NW(c) && LS.getItem('yoolmi-hw-' + c + '-w' + n) === '1') n++; return [c, n]; };
  const key = (c, n, k) => 'yoolmi-wm-' + c + '-w' + n + '-' + k;
  const add = (k) => { try { const q = cur(), x = key(q[0], q[1], k); LS.setItem(x, String(I(x) + 1)); } catch (e) {} };
  function biz(c, n, need) { let over = 0; for (const l of LV) for (let i = 1; i <= NW(l); i++) { const own = I(key(l, i, 'biz')); if (l === c && i === n) return own + Math.max(0, Math.min(need - 1, over)); over = Math.max(0, over + own - t(l, i).biz); } return 0; }
  const rec = (s) => { const o = get('yoolmi-wrn-' + s, {}); return o && typeof o === 'object' ? o : {}; }, got = (s) => { const a = get('yoolmi-wr-' + s, []); return Array.isArray(a) ? a : []; };
  const wn = (s, i) => Math.max(got(s).indexOf(i) >= 0 ? 1 : 0, (rec(s)[i] || [0])[0]), today = (s, i) => (rec(s)[i] || [0, 0])[1] === day();
  function wrote(s, i) { if (today(s, i)) return; const o = rec(s); o[i] = [Math.max((o[i] || [0])[0], got(s).indexOf(i) >= 0 && !o[i] ? 1 : 0) + 1, day()]; LS.setItem('yoolmi-wrn-' + s, JSON.stringify(o)); }
  /* 수첩을 받았는지: 에피소드 1-2에서 여우가 줌(전에 받은 학생 · 챕터 1을 마친 학생 · 새싹부터는 있음). 맵 진열장과 같은 규칙 */
  const note = () => (+(get('yoolmi-level', {}) || {}).level || 0) > 0 || ['yoolmi-trek-1-2', 'yoolmi-note-ob', 'yoolmi-hw-LH-w1'].some((k) => LS.getItem(k) === '1');
  /* 2027-01-02: 끝까지 읽었는데 예전 규칙 때문에 체크되지 않은 비법책을 읽은 것으로. 읽던 쪽(yoolmi-bkpos-책)은 마지막 쪽에서는 안 적히므로 '마지막 바로 앞'이 남아 있으면 끝까지 간 것. 숫자는 책마다 쪽수(Mapa의 bookData) */
  const PG = {"cons":17,"vow":13,"make":4,"dcons":10,"cvow":16,"make2":4,"bat":10,"gyeop":6,"brule":6,"sim4":7,"sign4":3,"word4":6,"ss1a":9,"ss1b":9,"ss1c":10,"ss2a":7,"ss2b":7,"ss2c":5,"ss3a":11,"ss3b":6,"ss3c":7,"ss4a":8,"ss4b":8,"ss4c":12,"ss5a":6,"ss5b":6,"ss5c":9,"ss6a":7,"ss6b":8,"ss6c":5,"ge1a":11,"ge1b":7,"ge1c":8,"ge2a":6,"ge2b":11,"ge2c":10,"ge3a":10,"ge3b":7,"ge3c":9,"ge4a":6,"ge4b":8,"ge4c":7,"ge5a":5,"ge5b":6,"ge5c":7,"ge6a":7,"ge6b":9,"ge6c":7,"ge7a":12,"ge7b":13,"ge7c":11,"ge8a":10,"ge8b":10,"ge8c":6,"ss7a":4,"ss7b":6,"ss7c":10,"ss8a":7,"ss8b":10,"ss8c":5};
  function heal() { let n = 0; try { for (const k in PG) { const p = 'yoolmi-bkpos-' + k; if (PG[k] > 2 && I(p) >= PG[k] - 2) { if (LS.getItem('yoolmi-book-' + k) !== '1') { LS.setItem('yoolmi-book-' + k, '1'); n++; } LS.removeItem(p); } } } catch (e) {} return n; }
  heal();
  /* 다음에 읽을 비법책: 에피소드를 마쳐 받은 책 가운데 안 읽은 첫 권. L = 챕터마다 책 셋 [[a,b,c], ...], n = 이 챕터부터. own = 받고 아직 안 읽은 책, ep = 챕터 n에서 에피소드를 마치면 받을 책 수 */
  const trk = (c, n, i) => LS.getItem('yoolmi-trek-' + { LH: '', SS: 's', GE: 'g' }[c] + n + '-' + (i + 1)) === '1';
  function books(c, L, n) { const got = (LS.getItem('yoolmi-bkgot') || '').split(','), out = []; let ep = 0; for (let j = n; j <= L.length; j++) (L[j - 1] || []).forEach((b, i) => { if (LS.getItem('yoolmi-book-' + b) === '1') return; if (trk(c, j, i) || got.indexOf(b) >= 0) out.push(b); else if (j === n) ep++; }); return { own: out, ep: ep }; }
  W.HLMis = { heal, books, note, t, cur, add, biz, wn, today, wrote, R };
})();
