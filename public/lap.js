/* 다시 심기: 두 번째 · 세 번째 씨앗 (사장님 승인 2026-12-27 15:19, 쓰는 곳: 모든 화면 + 카페)
   끝까지 키운 레벨을 처음부터 한 번 더 키운다. 횟수 제한 없음(이용 기간 안). 앱만 — 강의 · 교재 · 기한은 그대로.
   완주 기록(yoolmi-grad-레벨)은 절대 지우지 않는다: 서버의 앱 진도 · 완주 훈장 · 다음 레벨 열림이 이 기록을 본다.
   대신 화면은 __fin(c)로 '지금 다 키운 상태인지'를 묻는다. 다음 레벨이 열렸는지는 yoolmi-grad를 그대로 본다.
   yoolmi-lap  { n: {LH: 2}, on: 지금 다시 키우는 레벨, to: 끝까지 갈 레벨(0~2), lv: 심기 전 yoolmi-level,
                 old: {키: 값}, part: 묶음 기록에서 빼 둔 조각, g: [이번에 복습 퀴즈를 통과한 단어 묶음], q: 퀴즈를 비울 레벨 }
   yoolmi-lapq { 문제: 1 }  전에 맞힌 문제. 이번에 또 맞혀도 당근은 없음
   그대로 두는 것: 카페, 당근, 산 것, AI, 단어, 틀린 문제(약한 것부터 내는 데 씀), 받은 표시(yoolmi-wgift · v3q · wr-bonus · yoolmi-mt의 c) */
(function () {
  'use strict';
  const W = window, LS = W.localStorage, LV = ['LH', 'SS', 'GE'], KEY = 'yoolmi-lap';
  const get = (k, d) => { try { const v = JSON.parse(LS.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const put = (k, v) => LS.setItem(k, JSON.stringify(v));
  const lap = () => get(KEY, {}) || {};
  const BK = { LH: ['cons', 'vow', 'make', 'dcons', 'cvow', 'make2', 'bat', 'gyeop', 'brule', 'sim4', 'sign4', 'word4'] };
  ['SS', 'GE'].forEach((c) => { BK[c] = []; for (let n = 1; n <= 8; n++) ['a', 'b', 'c'].forEach((x) => BK[c].push(c.toLowerCase() + n + x)); });
  const cls = () => LV[Math.max(0, Math.min(2, +(get('yoolmi-level', {}) || {}).level || 0))];

  const on = () => lap().on || '';
  const fin = (c) => LS.getItem('yoolmi-grad-' + c) === '1' && on() !== c;

  /* 이 레벨의 진도가 든 키 */
  function keys(c) {
    const re = new RegExp('^yoolmi-(?:(?:hw|hwd|qwater|qc|qh|pv|wfill|wm)-' + c + '-w\\d.*|(?:rnd|step|goal-day|td-okday|td-snap)-' + c + (c === 'LH' ? '|wr-(?!bonus-).+|wrn-.+' : '') + '|(?:book|bkpos)-(?:' + BK[c].join('|') + '))$'), out = [];
    for (let i = 0; i < LS.length; i++) { const k = LS.key(i) || ''; if (re.test(k)) out.push(k); }
    return out;
  }
  /* 여러 레벨이 한 키에 든 기록: 다시 만나기 · 배운 날 · 성장 기록에서 이 레벨 것만 */
  const PARTS = [['yoolmi-mt', (c, k) => k.indexOf(c) === 0 && k !== 'old'], ['yoolmi-lrn', (c, k) => BK[c].indexOf(k) >= 0], ['yoolmi-growlog', (c, k) => k === c]];
  function take(c) {
    const o = { old: {}, part: {} };
    keys(c).forEach((k) => { o.old[k] = LS.getItem(k); LS.removeItem(k); });
    PARTS.forEach((p) => { const v = get(p[0], null); if (!v) return; const a = {}; Object.keys(v).forEach((k) => { if (p[1](c, k)) { a[k] = v[k]; if (v[k].c) v[k] = { c: 1 }; else delete v[k]; } }); /* c = 다시 만나기 당근을 받은 표시. 남겨 두어 또 받지 않게 */
      if (p[0] === 'yoolmi-mt' && Array.isArray(v.old)) { a.old = v.old.filter((x) => x.indexOf(c) === 0); v.old = v.old.filter((x) => x.indexOf(c) !== 0); }
      o.part[p[0]] = a; put(p[0], v); });
    return o;
  }
  function restore(L) {
    Object.keys(L.old || {}).forEach((k) => LS.setItem(k, L.old[k]));
    PARTS.forEach((p) => { const a = (L.part || {})[p[0]]; if (!a) return; const v = get(p[0], {}) || {}; Object.keys(a).forEach((k) => { v[k] = k === 'old' ? (v.old || []).concat(a.old) : v[k] && v[k].c ? Object.assign({}, a[k], { c: 1 }) : a[k]; }); put(p[0], v); });
  }
  /* 전에 맞힌 문제 · 쓴 글자를 지금 기록에 다시 합침(되돌아가거나 끝까지 키웠을 때) */
  function join(L) {
    const q = get('yoolmi-lapq', null);
    if (q) { const s = get('yoolmi-tr2', {}) || {}; s.d = Object.assign({}, q, s.d || {}); put('yoolmi-tr2', s); LS.removeItem('yoolmi-lapq'); }
    Object.keys(L.old || {}).forEach((k) => {
      if (/^yoolmi-qh-/.test(k)) LS.setItem(k, L.old[k]);
      if (!/^yoolmi-wr-/.test(k)) return;
      const a = get(k, []); let b = []; try { b = JSON.parse(L.old[k]) || []; } catch (e) {}
      if (Array.isArray(a) && Array.isArray(b)) put(k, a.concat(b.filter((x) => a.indexOf(x) < 0)));
    });
  }

  function plant(c, L) {
    const t = take(c), v = get('yoolmi-level', {}) || {};
    L.n = L.n || {}; L.n[c] = (L.n[c] || 1) + 1;
    L.on = c; L.old = t.old; L.part = t.part; L.g = []; L.q = c;
    put(KEY, L);
    v.level = v.place = LV.indexOf(c); put('yoolmi-level', v);
    LS.removeItem('yoolmi-map-plant'); LS.setItem('yoolmi-plant-anim', '1');
  }
  /* 지금 레벨을 다 키웠고, 그 위에 산 레벨이 남아 있지 않을 때 */
  function can() {
    const c = cls(), i = LV.indexOf(c);
    return !on() && !(lap().to > i) && LS.getItem('yoolmi-grad-' + c) === '1' && !LS.getItem('yoolmi-map-plant') && (i === W.__apMax() || LS.getItem('yoolmi-grad-' + LV[i + 1]) === '1');
  }
  function start(from) {
    if (!can() || LV.indexOf(from) < 0) return false;
    const L = lap(), i = LV.indexOf(cls());
    plant(from, { n: L.n || {}, to: i, lv: LS.getItem('yoolmi-level') });
    return true;
  }
  /* 두 번째에서도 맵에 다 심었을 때(Mapa plStart) */
  function done(c) {
    const L = lap(); if (L.on !== c) return;
    join(L);
    put(KEY, LV.indexOf(c) < L.to ? { n: L.n, to: L.to, lv: L.lv } : { n: L.n });
  }
  /* 씨앗부터 다시 심은 새싹 · 꽃잎 학생: 다음 레벨도 처음부터 */
  const next = () => { const L = lap(), i = LV.indexOf(cls()); return !L.on && L.to > i ? LV[i + 1] : ''; };
  function goNext() { const c = next(); if (!c) return false; plant(c, lap()); return true; }
  /* 이미 열린 가장 높은 레벨(0~2). 여행 · 연구소처럼 레벨로 여는 것은 다시 심어도 그대로 열려 있음 */
  const top = () => Math.max(LV.indexOf(cls()), mid() ? lap().to : 0);
  const mid = () => !!(on() || next());
  /* 전에 끝까지 키운 정원으로 */
  function back() {
    const L = lap(); if (!L.lv) return false;
    const c = L.on;
    if (c) {
      join(L); const wr = {};
      keys(c).forEach((k) => { if (/^yoolmi-wr-/.test(k)) wr[k] = LS.getItem(k); LS.removeItem(k); });
      drop(c); restore(L); Object.keys(wr).forEach((k) => LS.setItem(k, wr[k]));
      if ((L.n[c] -= 1) < 2) delete L.n[c];
    }
    LS.setItem('yoolmi-level', L.lv); LS.removeItem('yoolmi-map-plant'); LS.removeItem('yoolmi-plant-anim');
    put(KEY, { n: L.n });
    return true;
  }
  /* 이번 진도의 조각은 버림 */
  function drop(c) { PARTS.forEach((p) => { const v = get(p[0], null); if (!v) return; Object.keys(v).forEach((k) => { if (!p[1](c, k)) return; if (v[k].c) v[k] = { c: 1 }; else delete v[k]; }); put(p[0], v); }); }

  /* 퀴즈: 이 레벨에서 맞힌 표시를 비움(문제 목록은 퀴즈 화면에만 있어 처음 열 때). 틀린 횟수는 남아 헷갈렸던 것이 먼저 나온다 */
  function quiz(bank) {
    const L = lap(); if (!L.q) return;
    const s = get('yoolmi-tr2', {}) || {}, d = s.d || {}, q = get('yoolmi-lapq', {}) || {};
    bank.forEach((x) => { if (x.l === L.q && d[x.i]) { q[x.i] = 1; delete d[x.i]; } });
    s.d = d; put('yoolmi-tr2', s); put('yoolmi-lapq', q); L.q = ''; put(KEY, L);
  }
  const got = (id) => !!(get('yoolmi-lapq', {}) || {})[id];
  const wrote = (set, i) => { try { return JSON.parse((lap().old || {})['yoolmi-wr-' + set] || '[]').indexOf(i) >= 0; } catch (e) { return false; } };
  /* 보관해 둔 것까지 본 값(연구소 잠금처럼 다시 잠기면 안 되는 곳) */
  const was = (k) => { const o = lap().old || {}; return o[k] != null ? o[k] : LS.getItem(k); };
  /* 단어: 모은 단어는 그대로라, 이번에는 묶음 복습 퀴즈를 통과한 것을 셈 */
  function word(c, g) { const v = get('hl-vq', {}) || {}, z = W.__hlD(); v[c + g] = Math.round(Date.UTC(z.getUTCFullYear(), z.getUTCMonth(), z.getUTCDate()) / 864e5); put('hl-vq', v); W.HLMis && W.HLMis.add('rain'); /* 단어 비 한 판 */ /* 복습 퀴즈를 통과한 날(이 휴대폰에만): 복습 날에 오래된 묶음부터 */ const L = lap(); if (L.on !== c || (L.g || []).indexOf(+g) >= 0) return; L.g = (L.g || []).concat(+g); put(KEY, L); }
  const words = (c) => (on() === c ? lap().g || [] : null);

  const KO = ['', '', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'], ES = ['', '', 'segund', 'tercer', 'cuart', 'quint', 'sext', 'séptim', 'octav', 'noven', 'décim'];
  const NM = { LH: ['씨앗', 'semilla'], SS: ['새싹', 'brote'], GE: ['꽃잎', 'pétalo'] };
  function name(c, ko, n) {
    n = n || (lap().n || {})[c] || 1; if (n < 2) return '';
    if (ko) return (KO[n] || n) + ' 번째 ' + NM[c][0];
    const f = c === 'LH', s = !ES[n] ? n + (f ? '.ª' : '.º') : ES[n] + (f ? 'a' : n === 3 ? '' : 'o');
    return s + ' ' + NM[c][1];
  }

  /* 다른 휴대폰의 옛 기록과 합쳐지면 레벨이 도로 올라갈 수 있어 맞춤 */
  try { const c = on(); if (c && cls() !== c) { const v = get('yoolmi-level', {}) || {}; v.level = v.place = LV.indexOf(c); put('yoolmi-level', v); } } catch (e) {}

  W.__fin = fin;
  W.HLLap = { on, mid, can, start, done, top, next, goNext, back, quiz, got, wrote, was, word, words, name, cls, get: lap };
})();
