// 영상 · 앱에서 그만둔 순간 기록 시험(브라우저 없이): node tools/qa/watch.js
// 진짜 코드(site/me/src/js/36-watch.js, 22의 hookProgress, src/shell/hl-core.js의 5)를 가짜 시계 · 가짜 재생기 · 가짜 서버로 돌림. 서버 쪽은 watch-log-test.sql
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = path.join(__dirname, '../..'), rd = (f) => fs.readFileSync(path.join(R, f), 'utf8');
let bad = 0; const ok = (n, c, x) => { if (!c) bad++; console.log((c ? 'ok   ' : 'BAD  ') + n + (c ? '' : '  ' + JSON.stringify(x))); };
const flush = async () => { for (let i = 0; i < 12; i++) await Promise.resolve(); };

function world(o) {
  let now = 1e12, id = 0; const T = new Map(), ev = {}, on = (n, f) => (ev[n] = ev[n] || []).push(f), ls = Object.assign({}, o.ls), net = [];
  const C = { console, Math, JSON, Promise, URL, String, RegExp, Date: Object.assign(function () {}, { now: () => now }),
    setTimeout: (f, ms) => { T.set(++id, { f, at: now + (ms || 0) }); return id; }, clearTimeout: (i) => T.delete(i), setInterval: (f, ms) => { T.set(++id, { f, at: now + ms, ev: ms }); return id; }, clearInterval: (i) => T.delete(i),
    localStorage: { getItem: (k) => (k in ls ? ls[k] : null), setItem: (k, v) => { ls[k] = String(v); }, removeItem: (k) => { delete ls[k]; } },
    fetch: (u, q) => { const b = q && q.body ? JSON.parse(q.body) : null; net.push({ u, b, q }); const a = /app_config/.test(u) ? [{ value: o.sw }] : o.ans === undefined ? true : o.ans; return Promise.resolve({ ok: true, json: () => Promise.resolve(a) }); } };
  C.document = { hidden: false, addEventListener: on, body: { classList: { add() {}, remove() {} } }, head: { appendChild() {} }, createElement: () => ({}) };
  C.window = C; C.addEventListener = on; C.matchMedia = () => ({ matches: !!o.touch }); C.location = { hostname: o.host || 'coreanayoolmi.com', search: o.q || '' }; C.navigator = o.nav || {};
  const go = async (ms, each) => { const end = now + ms; for (;;) { let n = null; T.forEach((t, k) => { if (t.at <= end && (!n || t.at < n.t.at)) n = { k, t }; }); if (!n) break; now = Math.max(now, n.t.at); if (n.t.ev) n.t.at += n.t.ev; else T.delete(n.k); n.t.f(); await flush(); } now = end; await flush(); };
  return { C, ls, net, go, fire: (n) => (ev[n] || []).forEach((f) => f({})), sent: () => net.filter((x) => /watch_log_add/.test(x.u)).flatMap((x) => x.b.p_ev), add: (ms) => { now += ms; } };
}

// 학생 공간: 재생기를 흉내 냄(1초마다 timeupdate)
function video(o = {}) {
  const w = world(Object.assign({ sw: true }, o)), C = w.C, H = {}; let t = 0, rate = 1, playing = false;
  Object.assign(C, { FL: { ok: o.ok !== false, t: false }, S: { admin: !!o.admin, lessons: [] }, SB: 'https://sb', KEY: 'k', SEG: null, curPl: null, curPlay: null, saveT: 0, lang: 'ko', DEMO: false,
    flNo: () => !!C.localStorage.getItem('yl-noflow'), store: () => ({ at: 'T', exp: 9e15 }), token: () => Promise.resolve('T'), ptOf: () => ({ parts: [{ no: 1, s: 0, e: 400 }, { no: 2, s: 400, e: 800 }] }),
    crPart() {}, segTick() {}, dtiSet() {}, fsOn: () => false, raiVid() {}, push() {}, segStop() {}, showNext() {} });
  C.playerjs = { Player: function () { return { on: (n, f) => { H[n] = f; }, setCurrentTime: (x) => { t = x; }, play() {}, getDuration: (f) => f(800), getCurrentTime: (f) => f(t) }; } };
  vm.createContext(C); const p = rd('site/me/src/js/22-video-player.js'); vm.runInContext(rd('site/me/src/js/36-watch.js') + p.slice(p.indexOf('function hookProgress'), p.indexOf('function push(')), C);
  const f = { isConnected: true, src: 'https://v' }, L = { id: 'LH-1', duration: 800, seconds: o.at || 0 };
  const V = Object.assign(w, { f, L, open: () => { C.hookProgress(f, L); H.ready(); }, play: () => { playing = true; H.play(); }, pause: () => { playing = false; H.pause(); }, rate: (r) => { rate = r; },
    seek: (x) => { t = x; H.timeupdate({ seconds: t, duration: 800 }); }, run: async (s) => { for (let i = 0; i < s; i++) { await w.go(1000); if (playing) { t += rate; H.timeupdate({ seconds: t, duration: 800 }); } } }, hide: () => { C.document.hidden = true; w.fire('visibilitychange'); }, show: () => { C.document.hidden = false; w.fire('visibilitychange'); } });
  return V;
}
const S = (a) => a.map((e) => e.k + ':' + e.s + (e.e ? '>' + e.e : '')).join(' ');

(async () => {
  let v = video(); v.open(); v.play(); await v.run(60); v.pause(); await v.run(5); v.play(); await v.run(30); v.pause(); await v.run(1); v.play(); await v.run(20); await v.go(6000);
  ok('3초 넘게 멈춘 것만 적음', S(v.sent()) === 'pause:60', v.sent()); ok('강의 번호와 숫자만 보냄', v.sent().every((e) => Object.keys(e).sort().join() === 'k,s,v,w' && e.v === 'LH-1'), v.sent());
  v.seek(200); v.seek(260); await v.run(10); ok('막대를 두 번 끌면 건너뛴 것 하나', S(v.sent()).endsWith('skip:110>260'), v.sent());
  v.seek(120); await v.run(10); ok('뒤로 가기는 안 적음', v.sent().length === 2, v.sent()); v.rate(2); await v.run(60); ok('2배속은 건너뛴 것이 아님', v.sent().length === 2, v.sent());
  v.f.isConnected = false; await v.go(5000); ok('다른 화면으로 가면 나간 순간', S(v.sent()).endsWith('out:250'), v.sent()); const n = v.sent().length; v.fire('pagehide'); await v.go(9000); ok('나간 것은 한 번만', v.sent().length === n);

  v = video({ touch: true }); v.open(); v.play(); await v.run(33); v.hide(); v.pause(); await v.go(8000); ok('휴대폰에서 가려지면 나감', S(v.sent()) === 'out:33', v.sent());
  v.show(); v.play(); await v.run(40); v.fire('pagehide'); await v.go(10); ok('돌아와 이어 본 초를 같이 보냄', S(v.sent()) === 'out:33 out:73' && v.sent()[1].w === 40, v.sent());
  v = video(); v.open(); v.play(); await v.run(20); v.hide(); await v.run(20); ok('컴퓨터에서 다른 탭을 보며 듣기는 나간 것이 아님', !v.sent().length, v.sent()); v.show(); v.pause(); v.hide(); await v.go(10); ok('멈춘 채 가리면 나감', S(v.sent()) === 'out:40', v.sent());

  v = video({ at: 390 }); v.open(); v.play(); v.seek(390); await v.run(10); v.pause(); await v.run(30); v.seek(0); await v.run(2); v.fire('pagehide'); await v.go(10); ok('조각 끝에서 멈추고 나가면 end', S(v.sent()) === 'end:400', v.sent());
  v = video({ at: 300 }); v.open(); v.seek(0); v.play(); v.seek(300); await v.run(8); ok('보던 곳부터 이어 여는 것은 건너뛴 것이 아님', !v.sent().length, v.sent());
  v = video(); v.open(); await v.run(3); v.f.isConnected = false; await v.go(9000); ok('재생하지 않고 나가면 안 적음', !v.sent().length);

  for (const [nm, o] of [['스위치가 꺼져 있으면 안 보냄', { sw: false }], ['추적 거부 · 다른 주소면 안 보냄', { ok: false }], ['관리자는 안 보냄', { admin: true }], ['빼 둔 기기는 안 보냄', { ls: { 'yl-noflow': '1' } }]]) {
    v = video(o); v.open(); v.play(); await v.run(30); v.pause(); await v.run(6); v.fire('pagehide'); await v.go(9000); ok(nm, !v.sent().length, v.sent()); if (!('sw' in o)) ok('  스위치도 안 물음', !v.net.length, v.net.map((x) => x.u)); }
  v = video({ ans: false }); v.open(); v.play(); await v.run(30); v.pause(); await v.run(10); v.play(); await v.run(20); v.pause(); await v.run(10); ok('서버가 세지 않는 사람이라고 하면 그 뒤로 안 보냄', v.sent().length === 1 && v.ls['yl-noflow'] === '1', v.sent());

  // 앱
  const core = rd('src/shell/hl-core.js'), cut = core.slice(core.indexOf('/* ---------- 5)'), core.indexOf('  try { migrate(); }'));
  const app = (o = {}) => { const w = world(Object.assign({ sw: true, host: 'app.coreanayoolmi.com' }, o)), C = w.C; const fr = { at: o.at || ['quiz-LH-2', 4], ids: {}, page: 'Quiz.dc.html' }, top = {};
    Object.assign(C, { W: C, LS: C.localStorage, AUTH: { enabled: true }, user: o.user === undefined ? { id: 'u' } : o.user, sb: { auth: { getSession: () => Promise.resolve({ data: { session: { access_token: 'T' } } }) } },
      HL: { cfg: { supabaseUrl: 'https://sb', anonKey: 'k' }, config: () => Promise.resolve(o.sw === undefined ? true : o.sw) } }); w.ls['yoolmi-paid'] = '1';
    fr.win = { get location() { return { pathname: '/app/' + fr.page }; }, __hlAt: () => fr.at }; C.document.getElementById = (i) => i === 'hl-f' ? { contentWindow: fr.win, contentDocument: { getElementById: (k) => fr.ids[k] || null } } : top[i] || null;
    vm.createContext(C); vm.runInContext(cut, C); return Object.assign(w, { fr, top, hide: () => { C.document.hidden = true; w.fire('visibilitychange'); }, show: () => { C.document.hidden = false; w.fire('visibilitychange'); } }); };
  let a = app(); await a.go(60000); a.hide(); a.fire('pagehide'); await a.go(10); ok('앱을 떠난 화면과 번째', JSON.stringify(a.sent()) === '[{"k":"app","v":"quiz-LH-2","w":60,"s":4}]', a.sent());
  a.show(); a.fr.page = 'Mapa.dc.html'; a.fr.at = ['book-cons', 3, 9]; await a.go(5000); a.hide(); await a.go(10); ok('돌아왔다 다시 나감', JSON.stringify(a.sent()[1]) === '{"k":"app","v":"book-cons","w":5,"s":3,"e":9}', a.sent());
  a.show(); await a.go(1000); a.hide(); await a.go(10); ok('3초도 안 본 것은 안 적음', a.sent().length === 2); a.show(); await a.go(9000); a.C.__hlOut = a.C.Date.now(); a.hide(); await a.go(10); ok('강의 보러 홈페이지로 간 것은 안 적음', a.sent().length === 2);
  const at = a.C.HL.at; a.fr.ids['hl-trek'] = { getAttribute: () => 's1-2' }; ok('에피소드 번호', at()[0] === 'trek-s1-2', at()); a.fr.ids = { 'hl-onb': {} }; ok('안내 중', at()[0] === 'guide-map', at()); a.top['hl-rain'] = {}; ok('단어 비', at()[0] === 'rain'); a.top = {};
  for (const [nm, o] of [['앱: 시험 주소에서는 안 보냄', { host: 'wncks8234-stack.github.io' }], ['앱: 비슷한 주소', { host: 'evilcoreanayoolmi.com' }], ['앱: 추적 거부', { nav: { globalPrivacyControl: true } }], ['앱: 로그인 전', { user: null }], ['앱: 꺼져 있음', { sw: false }], ['앱: 빼 둔 기기', { q: '?nocount=1' }]]) { a = app(o); await a.go(60000); a.hide(); await a.go(10); ok(nm, !a.sent().length, a.sent()); }
  a = app({ ans: false }); await a.go(60000); a.hide(); await a.go(10); a.show(); await a.go(60000); a.hide(); await a.go(10); ok('앱: 관리자라고 하면 그 뒤로 안 보냄', a.sent().length === 1 && a.ls['yl-noflow'] === '1', a.sent());
  console.log(bad ? 'BAD ' + bad : 'watch ok'); process.exit(bad ? 1 : 0);
})();
