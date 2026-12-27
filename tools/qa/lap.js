// 다시 심기 기록 검사(화면 없이). usage: node tools/qa/lap.js
const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '../..');
let bad = 0; const sort = (o) => JSON.stringify(Object.keys(o).sort().map((k) => [k, o[k]]));
const eq = (t, a, b) => { const x = JSON.stringify(a), y = JSON.stringify(b), ok = x === y; if (!ok) bad++; console.log(ok ? 'ok  ' : 'BAD ', t, ok ? '' : x + ' != ' + y); };
const BK = { LH: ['cons', 'vow', 'make', 'dcons', 'cvow', 'make2', 'bat', 'gyeop', 'brule', 'sim4', 'sign4', 'word4'] };
['SS', 'GE'].forEach((c) => { BK[c] = []; for (let n = 1; n <= 8; n++) for (const x of 'abc') BK[c].push(c.toLowerCase() + n + x); });
const BANK = []; ['LH', 'SS', 'GE'].forEach((l) => { for (let i = 0; i < 5; i++) BANK.push({ i: l + i, l: l }); });
/* 레벨 lv까지 끝까지 키운 학생 */
function student(lv, max) {
  const m = new Map(), S = (k, v) => m.set(k, typeof v === 'string' ? v : JSON.stringify(v)), lrn = {}, d = {}, log = {}, mt = { old: ['LH1'] };
  ['LH', 'SS', 'GE'].slice(0, lv + 1).forEach((c) => { for (let n = 1; n <= (c === 'LH' ? 4 : 8); n++) { ['hw', 'qwater', 'qh', 'wgift'].forEach((k) => S('yoolmi-' + k + '-' + c + '-w' + n, '1')); S('yoolmi-qc-' + c + '-w' + n, '30'); S('yoolmi-wm-' + c + '-w' + n + '-lab', '2'); mt[c + n] = { p: 1 }; } BK[c].forEach((b) => { S('yoolmi-book-' + b, '1'); lrn[b] = 100; }); S('yoolmi-grad-' + c, '1'); log[c] = { 1: '2026-11-01' }; S('yoolmi-v3-' + c, { '0-0': 1 }); S('yoolmi-v3q-' + c, { 0: 9 }); });
  BANK.forEach((q) => { if (['LH', 'SS', 'GE'].indexOf(q.l) <= lv) d[q.i] = 1; });
  S('yoolmi-tr2', { d: d, w: { LH2: 3 }, t: {} }); S('yoolmi-wr-jaeum', [0, 1, 2, 3, 4, 5]); S('yoolmi-wr-bonus-jaeum', '1'); S('yoolmi-lrn', lrn); S('yoolmi-growlog', log); S('yoolmi-mt', mt); S('yoolmi-book-story', '1');
  S('yoolmi-level', { level: lv, place: lv }); S('yoolmi-coins', '77'); S('yoolmi-cafe', { coins: 5 }); S('yoolmi-owned', ['x']);
  const LS = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } };
  const w = { localStorage: LS, __apMax: () => max }; w.window = w;
  w.__hlD = () => new Date(0); const load = () => vm.runInContext(fs.readFileSync(R + '/src/shared/lap.js', 'utf8'), vm.createContext({ window: w, JSON, Object, Array, Math, RegExp, Date }));
  load(); return { w, L: w.HLLap, LS, load, g: (k) => LS.getItem(k), J: (k) => JSON.parse(LS.getItem(k) || 'null'), S: (k, v) => LS.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)), all: () => Object.fromEntries(m) };
}
/* 심은 뒤 다시 끝까지 */
function grow(a, c) { for (let n = 1; n <= (c === 'LH' ? 4 : 8); n++) { a.S('yoolmi-hw-' + c + '-w' + n, '1'); a.S('yoolmi-qwater-' + c + '-w' + n, '1'); } BK[c].forEach((b) => a.S('yoolmi-book-' + b, '1')); a.L.quiz(BANK); a.L.done(c); }
const KEEP = ['yoolmi-coins', 'yoolmi-cafe', 'yoolmi-owned', 'yoolmi-v3-LH', 'yoolmi-v3q-LH', 'yoolmi-wgift-LH-w1', 'yoolmi-wr-bonus-jaeum', 'yoolmi-book-story', 'yoolmi-grad-LH'];

let a = student(0, 0), b0 = a.all();
eq('다 키우면 심을 수 있음', a.L.can(), true); eq('새싹을 샀으면 새싹이 먼저', student(0, 1).L.can(), false); { const z = student(0, 0); z.LS.removeItem('yoolmi-grad-LH'); eq('덜 키웠으면 못 심음', [z.L.can(), z.L.start('LH')], [false, false]); }
const keep = KEEP.map(a.g); a.L.start('LH'); a.L.quiz(BANK);
eq('카페 · 당근 · 단어 · 받은 선물은 그대로', KEEP.map(a.g), keep); eq('다 키운 상태가 아님', a.w.__fin('LH'), false); eq('이름', [a.L.name('LH', true), a.L.name('LH', false)], ['두 번째 씨앗', 'segunda semilla']);
eq('진도는 비움', ['yoolmi-hw-LH-w1', 'yoolmi-qwater-LH-w4', 'yoolmi-book-cons', 'yoolmi-qc-LH-w1', 'yoolmi-qh-LH-w1', 'yoolmi-wm-LH-w4-lab', 'yoolmi-wr-jaeum'].map(a.g), [null, null, null, null, null, null, null]);
eq('배운 날 · 다시 만나기 · 성장 기록도', [a.J('yoolmi-lrn'), a.J('yoolmi-mt'), a.J('yoolmi-growlog')], [{}, { old: [] }, {}]);
eq('퀴즈는 다시, 틀린 횟수는 남음', [a.J('yoolmi-tr2').d, a.J('yoolmi-tr2').w], [{}, { LH2: 3 }]); eq('전에 맞힌 문제 · 쓴 글자는 당근 없음', [a.L.got('LH1'), a.L.wrote('jaeum', 3), a.L.wrote('jaeum', 9)], [true, true, false]);
eq('연구소 잠금은 그대로', a.L.was('yoolmi-qc-LH-w1'), '30'); a.L.word('LH', 0); a.L.word('LH', 0); a.L.word('LH', 29); eq('복습한 묶음', a.L.words('LH'), [0, 29]); eq('심는 중에는 또 못 심음', a.L.can(), false);
a.S('yoolmi-hw-LH-w1', '1'); a.S('yoolmi-book-cons', '1'); a.S('yoolmi-wr-jaeum', [7]); a.S('yoolmi-tr2', { d: { LH0: 1 }, w: { LH2: 3 }, t: {} }); a.L.back();
{ const x = a.all(); eq('되돌아가면 새로 쓴 글자만 더해짐', JSON.parse(x['yoolmi-wr-jaeum']).sort(), [0, 1, 2, 3, 4, 5, 7]); delete x['hl-vq']; x['yoolmi-wr-jaeum'] = b0['yoolmi-wr-jaeum']; x['yoolmi-tr2'] = JSON.stringify({ d: Object.fromEntries(Object.entries(JSON.parse(x['yoolmi-tr2']).d).sort()), w: { LH2: 3 }, t: {} }); delete x['yoolmi-lap']; eq('나머지는 심기 전과 똑같음', sort(x), sort(b0)); eq('횟수도 되돌림', a.L.name('LH', true), ''); }
a.L.start('LH'); grow(a, 'LH'); eq('두 번째도 다 키우면 끝', [a.w.__fin('LH'), a.L.can(), a.L.mid(), a.L.name('LH', true)], [true, true, false, '두 번째 씨앗']); eq('쓴 글자와 맞힌 문제가 다시 모임', [a.J('yoolmi-wr-jaeum').length, Object.keys(a.J('yoolmi-tr2').d).length, a.g('yoolmi-lapq')], [7, 5, null]); eq('받은 수확 표시도', a.g('yoolmi-qh-LH-w3'), '1');
a.L.start('LH'); eq('세 번째', a.L.name('LH', true), '세 번째 씨앗'); a.L.quiz(BANK); eq('세 번째에도 당근은 없음', [a.L.got('LH4'), a.L.wrote('jaeum', 7)], [true, true]);

a = student(0, 0); a.S('yoolmi-mt', { old: [], LH1: { p: 1, c: 1 }, LH2: { p: 1 } }); a.L.start('LH'); eq('다시 만나기 당근을 받은 표시는 남음', a.J('yoolmi-mt'), { old: [], LH1: { c: 1 } }); a.S('yoolmi-mt', { old: [], LH1: { c: 1, p: 1 }, LH2: { p: 1, c: 1 } }); a.L.back(); { const M = a.J('yoolmi-mt'); eq('되돌아가도 남음', [M.LH1, M.LH2], [{ p: 1, c: 1 }, { p: 1, c: 1 }]); }
a = student(1, 1); a.L.start('SS'); eq('새싹만: 씨앗은 그대로', [a.g('yoolmi-hw-LH-w1'), a.g('yoolmi-hw-SS-w1'), a.w.__fin('LH'), a.w.__fin('SS'), a.J('yoolmi-level').level], ['1', null, true, false, 1]);
a = student(1, 1); a.L.start('LH'); eq('여행 · 연구소는 안 잠김', a.L.top(), 1); eq('씨앗부터: 새싹은 씨앗을 마칠 때까지 그대로', [a.J('yoolmi-level').level, a.w.__fin('LH'), a.w.__fin('SS'), a.g('yoolmi-hw-SS-w1')], [0, false, true, '1']);
a.S('yoolmi-level', { level: 1, place: 1 }); a.load(); a.L = a.w.HLLap; eq('다른 휴대폰 때문에 레벨이 올라가도 맞춤', a.J('yoolmi-level').level, 0);
grow(a, 'LH'); eq('씨앗을 마치면 새싹 차례', [a.L.next(), a.L.can(), a.L.mid()], ['SS', false, true]); a.L.goNext(); eq('새싹도 처음부터', [a.J('yoolmi-level').level, a.g('yoolmi-hw-SS-w1'), a.w.__fin('SS'), a.L.name('SS', true)], [1, null, false, '두 번째 새싹']);
a.L.back(); eq('새싹에서 되돌아감', [a.g('yoolmi-hw-SS-w8'), a.w.__fin('SS'), a.L.mid(), a.J('yoolmi-level').level, a.L.can()], ['1', true, false, 1, true]);
a.L.start('LH'); grow(a, 'LH'); a.L.back(); eq('사이에서 되돌아감', [a.J('yoolmi-level').level, a.L.mid(), a.L.can(), a.L.name('LH', true)], [1, false, true, '세 번째 씨앗']);
a = student(2, 2); a.L.start('LH'); grow(a, 'LH'); a.L.goNext(); grow(a, 'SS'); eq('꽃잎까지 이어짐', a.L.next(), 'GE'); a.L.goNext(); grow(a, 'GE'); eq('셋 다 마침', [a.L.mid(), a.L.can(), a.L.name('GE', false)], [false, true, 'segundo pétalo']);
console.log(bad ? bad + '개 틀림' : 'lap ok'); process.exit(bad ? 1 : 0);
