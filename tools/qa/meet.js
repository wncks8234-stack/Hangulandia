// 다시 만나기 규칙 검사(화면 없이). usage: python3 tools/build.py 뒤에 node tools/qa/meet.js
const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '../..');
let day = 21000, bad = 0; const T0 = 21000;
const eq = (t, a, b) => { const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) bad++; console.log(ok ? 'ok  ' : 'BAD ', t, ok ? '' : JSON.stringify(a) + ' != ' + JSON.stringify(b)); };
function app(init) {
  const m = new Map(Object.entries(init || {}));
  const LS = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } };
  const w = { localStorage: LS, __hlD: () => new Date(day * 864e5 + 36e5) }; w.window = w;
  const c = vm.createContext({ window: w, document: { addEventListener() {}, dispatchEvent() {} }, Date, Math, JSON, Object, Array, String, setTimeout });
  vm.runInContext(fs.readFileSync(R + '/.build/out/data-recall.js', 'utf8'), c); const load = () => vm.runInContext(fs.readFileSync(R + '/src/shared/recall.js', 'utf8'), c); load();
  const J = (k) => JSON.parse(LS.getItem(k) || 'null'), H = () => w.HLRecall;
  const read = (...b) => { b.forEach((k) => LS.setItem('yoolmi-book-' + k, '1')); H().ready(); };
  const mt = (k, p) => { const M = J('yoolmi-mt') || {}; M[k] = Object.assign(M[k] || {}, p); LS.setItem('yoolmi-mt', JSON.stringify(M)); };
  return { LS, J, H, read, mt, load, s: (c1, n) => { const x = H().meet(c1, n); return [x.need, x.left, x.can, x.wait]; } };
}
let a = app(); a.read('cons', 'vow'); eq('강의가 남으면 못 만남', a.s('LH', 1), [2, 2, false, 0]); a.read('make'); eq('다 본 날은 내일', a.s('LH', 1), [2, 2, false, 1]);
day++; eq('다음 날', a.s('LH', 1), [2, 2, true, 0]); eq('다섯 문제', a.H().ready('LH').n, 5); a.mt('LH1', { p: 1, d: day, t: day }); eq('통과한 날', a.s('LH', 1), [2, 1, false, 2]);
day += 2; eq('이틀 뒤', a.s('LH', 1), [2, 1, true, 0]); a.mt('LH1', { t: day, f: 1 }); eq('못 넘긴 날은 내일', a.s('LH', 1), [2, 1, false, 1]);
day++; a.mt('LH1', { f: 3, m: ['LH1qcnㄱ', 'LH1qcnㄴ'] }); const e = a.H().ready('LH'); eq('세 번 못 넘기면 헷갈린 것만', [e.easy, e.n], [true, 2]); a.mt('LH1', { p: 2, d: day, t: day }); eq('두 번 만나면 물', a.s('LH', 1), [2, 0, false, 2].map((x, i) => (i === 3 ? a.s('LH', 1)[3] : x)));
day = T0; a = app({ 'yoolmi-book-cons': '1', 'yoolmi-book-story': '1' }); eq('전부터 배우던 챕터는 없음', a.s('LH', 1), [0, 0, false, 0]); eq('다음 챕터부터', a.s('LH', 2)[0], 2);
const end = (d) => new Date((day + d) * 864e5).toISOString().slice(0, 10);
a = app({ 'hl-ends': JSON.stringify({ SS: end(90) }) }); a.read('cons', 'vow', 'make'); eq('강의를 안 산 레벨은 그날 한 번', a.s('LH', 1), [1, 1, true, 0]);
a = app({ 'hl-ends': JSON.stringify({ LH: end(10) }) }); eq('열흘 남으면 한 번', a.s('LH', 1)[0], 1); a = app({ 'hl-ends': JSON.stringify({ LH: end(11) }) }); eq('열하루 남으면 두 번', a.s('LH', 1)[0], 2);
for (const [c, N] of [['LH', 4], ['SS', 8], ['GE', 8]]) for (let n = 1; n <= N; n++) {
  day = T0; a = app(); const B = c === 'LH' ? [['cons', 'vow', 'make'], ['dcons', 'cvow', 'make2'], ['bat', 'gyeop', 'brule'], ['sim4', 'sign4', 'word4']][n - 1] : ['a', 'b', 'c'].map((x) => c.toLowerCase() + n + x);
  a.read(...B); day++; const q1 = a.H().ready(c), ids = q1.q.map((q) => q.i); a.mt(c + n, { p: 1, d: day, t: day, q: ids }); day += 2; const q2 = a.H().ready(c); eq(c + n + ' 문제 다섯 개씩, 두 번째는 다른 문제', [q1.n, q2.n, q2.q.filter((q) => ids.includes(q.i)).length], [5, 5, 0]);
}
console.log(bad ? bad + '개 틀림' : 'meet ok'); process.exit(bad ? 1 : 0);
