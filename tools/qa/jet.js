// 비행기 받는 화면: 첫 실행(로그인 전) → 도착 → 구글 버튼, 로그인 뒤 → 도착 → 눌러서 시작. SHOT=<폴더> W= H= LG=
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, '../../.build/out'), PORT = +(process.env.PORT || 8899), W = +(process.env.W || 390), H = +(process.env.H || 844), LG = process.env.LG || 'ko', SHOT = process.env.SHOT, MS = +(process.env.MS || 260);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]).replace(/^\/Hangulandia\//, '') || 'index.html'; const f = path.join(OUT, u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } const b = fs.readFileSync(f); r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream', 'content-length': b.length }); setTimeout(() => r.end(b), /^packs\//.test(u) ? MS : 0); }).listen(PORT);
const BASE = Object.assign(eval('(' + /const BASE = ({.*});/.exec(fs.readFileSync(path.join(__dirname, 'smoke.js'), 'utf8'))[1] + ')'), {"yoolmi-ai-pick": "1", "yoolmi-ai-from": "app", "hl-met": "1", "yoolmi-tune": "{\"st\":1}", "yoolmi-book-story": "1", "yoolmi-onb-map": "done", "yoolmi-onb-flow": "done", "yoolmi-app-onb": "done", "yoolmi-onb-seen": "{\"lv1\":1,\"lv2\":1}"});
(async () => {
  const b = await chromium.launch(), bad = [], ok = (n, v) => { console.log((v ? 'ok   ' : 'FAIL ') + n); if (!v) bad.push(n); };
  for (const mode of ['first', 'login']) {
    const c = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, locale: LG === 'ko' ? 'ko-KR' : 'es-MX' }), errs = [];
    await c.addInitScript(([m, l, B]) => { if (localStorage.getItem('__t')) return; localStorage.setItem('__t', '1'); localStorage.setItem('yoolmi-lang', l); if (m === 'login') { for (const k in B) localStorage.setItem(k, B[k]); localStorage.setItem('yoolmi-lang', l); localStorage.setItem('yoolmi-level', '{"level":0}'); localStorage.setItem('yoolmi-auth', '{"prov":"google","done":true}'); localStorage.setItem('yoolmi-paid', '1'); localStorage.setItem('yoolmi-story', 'done'); localStorage.setItem('yoolmi-intro', 'seen'); localStorage.setItem('yoolmi-lang-set', '1'); } }, [mode, LG, BASE]);
    await c.route(/fonts\.g|supabase|jsdelivr/, (x) => x.abort()); const p = await c.newPage(); p.on('pageerror', (e) => errs.push(e.message)); await p.goto('http://localhost:' + PORT + '/Hangulandia/', { waitUntil: 'commit' });
    const km = []; let n = 0, jets = 0, was = false, rdy = 0, at = 0, t0 = Date.now(), early = false;
    while (Date.now() - t0 < 150000) { const s = await p.evaluate(() => { const e = document.getElementById('hl-sp'), j = e && e.querySelector('.sp-jet'); return { j: !!j, ar: !!j && j.classList.contains('ar'), km: j ? j.querySelector('.sj-n').textContent : '', h: j ? j.querySelector('.sj-h').textContent : '', r: !!e && e.classList.contains('rdy') }; }).catch(() => ({}));
      if (s.j && !was) { jets++; km.push([]); console.log('     비행 ' + jets + ' "' + s.h + '" ' + ((Date.now() - t0) / 1000).toFixed(1) + '초'); } was = s.j; if (s.j && s.km) km[jets - 1].push(parseInt(s.km.replace(',', '')));
      if (SHOT && s.j && Date.now() - at > 900) { at = Date.now(); await p.screenshot({ path: `${SHOT}/${mode}-${String(n++).padStart(3, '0')}.png` }); }
      if (s.r && s.j && !s.ar) early = true; if (s.r) { if (!rdy) rdy = Date.now(); if (Date.now() - rdy > 1500) break; } await p.waitForTimeout(80); }
    if (SHOT) await p.screenshot({ path: `${SHOT}/${mode}-end.png` });
    ok(mode + ': 비행기가 나옴 ' + jets + '번', jets >= 1); ok(mode + ': 거리는 줄기만 하고 0까지 ' + km.map((k) => k[0] + '→' + k[k.length - 1]).join(' · '), km.every((k) => k.every((v, i) => !i || v <= k[i - 1]) && k[k.length - 1] === 0));
    ok(mode + ': 도착한 뒤에만 시작 버튼', !!rdy && !early); ok(mode + ': 비행기 화면이 치워짐', await p.evaluate(() => !document.querySelector('.sp-jet'))); ok(mode + ': 오류 없음 ' + errs.slice(0, 2), !errs.length); await c.close();
  }
  await b.close(); srv.close(); if (bad.length) { console.log('JET FAILED'); process.exit(1); } console.log('jet ok'); process.exit(0);
})();
