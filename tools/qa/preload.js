// 미리 받기 검사: 로그인한 학생의 시작 화면에서 레벨 것만 받고, 인터넷 없이도 그림 · 소리가 나오고, 레벨이 오르면 새 레벨 것을 받는지
// usage: node tools/qa/preload.js   (.build/out)
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const OUT = path.join(__dirname, '..', '..', '.build', 'out'), PORT = 8796;
// 처음 안내와 AI 고르기는 마친 학생 (화면을 가리지 않게)
const BASE = Object.assign(eval('(' + /const BASE = ({.*});/.exec(fs.readFileSync(path.join(__dirname, 'smoke.js'), 'utf8'))[1] + ')'), {"yoolmi-ai-pick": "1", "yoolmi-ai-from": "app", "hl-met": "1", "yoolmi-tune": "{\"st\":1}", "yoolmi-book-story": "1", "yoolmi-onb-map": "done", "yoolmi-onb-flow": "done", "yoolmi-app-onb": "done", "yoolmi-onb-seen": "{\"lv1\":1,\"lv2\":1}"});
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.mp4': 'video/mp4', '.m4a': 'audio/mp4' };
let down = false, slow = 0, bytes = 0, drop = 0; const hits = {};
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]).slice(13) || 'index.html', f = path.join(OUT, u);
  if (down) return q.socket.destroy();
  if (!f.startsWith(OUT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  const b = fs.readFileSync(f); hits[u] = (hits[u] || 0) + 1;
  if (/^packs\/m-/.test(u)) { bytes += b.length; if (drop > 0 && hits[u] === 1) { drop--; r.writeHead(200, { 'content-length': b.length }); r.write(b.subarray(0, b.length >> 1)); return setTimeout(() => q.socket.destroy(), 60); } }
  r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream', 'content-length': b.length }); setTimeout(() => r.end(b), /^packs\/m-/.test(u) ? slow : 0);
}).listen(PORT);
const packs = JSON.parse(fs.readFileSync(path.join(OUT, 'packs', 'media.json'))).packs, sum = (gs) => packs.filter((p) => gs.includes(p.g)).reduce((a, p) => a + p.n, 0), one = (g, re) => { for (const p of packs) if (p.g === g) for (let i = 0; i < p.i.length; i += 2) if (re.test(p.i[i])) return p.i[i]; };
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), errs = [], bad = [];
  await c.addInitScript((o) => { if (localStorage.getItem('__t')) return; localStorage.clear(); for (const k in o) localStorage.setItem(k, o[k]); localStorage.setItem('__t', '1'); }, Object.assign({}, BASE, { 'yoolmi-lang': process.env.LG || 'ko', 'yoolmi-level': '{"level":0}' }));
  await c.route(/fonts\.g|supabase|jsdelivr/, (x) => x.abort());
  const p = await c.newPage(); p.on('pageerror', (e) => errs.push(e.message)); const ok = (n, v) => { console.log((v ? 'ok   ' : 'FAIL ') + n); if (!v) bad.push(n); };
  const url = 'http://localhost:' + PORT + '/Hangulandia/', txt = () => p.evaluate(() => { const s = document.getElementById('hl-sp'); return !s ? 'gone' : s.classList.contains('rdy') ? 'rdy' : s.classList.contains('dl') ? s.querySelector('.sp-dl').textContent : '…'; });
  const wait = async (f, ms) => { const t = Date.now(); while (Date.now() - t < ms) { const v = await f(); if (v) return v; await p.waitForTimeout(150); } return null; };
  drop = 3; await p.goto(url); const seen = new Set(); let shot = 0;
  const rdy = await wait(async () => { const t = await txt(); seen.add(t); if (/[3-9]\d%/.test(t) && bytes > 1e7 && !shot) { shot = 1; if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT }); } return t === 'rdy'; }, 200000);
  ok('시작 화면에서 받은 만큼 보임 (' + [...seen].filter((x) => /%/.test(x)).length + '번 바뀜)', rdy && [...seen].filter((x) => /%/.test(x)).length > 3);
  ok('씨앗 학생은 공통 + 씨앗만: ' + (bytes / 1e6).toFixed(1) + 'MB (끊긴 3개는 다시 받음)', Math.abs(bytes - sum('c')) < 9e6);
  ok('새싹 · 꽃잎 묶음은 안 받음', !packs.some((q) => q.g !== 'c' && hits['packs/' + q.f]));
  await p.touchscreen.tap(195, 670); await p.waitForTimeout(7000);
  const get = (n, rg) => p.evaluate(async ([n, rg]) => { try { const r = await fetch('media/' + n, rg ? { headers: { range: rg } } : {}); return { st: r.status, n: (await r.arrayBuffer()).byteLength, t: r.headers.get('content-type'), cr: r.headers.get('content-range') }; } catch (e) { return { st: 0 }; } }, [n, rg]);
  const size = (n) => fs.statSync(path.join(OUT, 'media', n)).size; down = true;
  for (const n of [one('c', /^cf-.*webp/), one('c', /^ss-/), one('c', /^vs-/), one('c', /^act-/), 'bgm-calm.m4a', 'intro4.mp4']) { const r = await get(n); ok('인터넷 없이 ' + n, r.st === 200 && r.n === size(n)); }
  const rg = await get('bgm-calm.m4a', 'bytes=100-299'); ok('소리 가운데부터 읽기', rg.st === 206 && rg.n === 200 && rg.cr === 'bytes 100-299/' + size('bgm-calm.m4a'));
  /* 배포 서버의 크로미움은 m4a를 못 풀어서 mp3로 */ ok('인터넷 없이 소리 재생', await p.evaluate(() => new Promise((r) => { const a = new Audio('media/ss-0001.mp3'); a.oncanplaythrough = () => r(true); a.onerror = () => r(false); a.load(); setTimeout(() => r('안 됨'), 5000); })) === true);
  ok('받지 않은 새싹 소리는 인터넷이 없으면 없음', (await get(one('s', /^ss-/))).st === 0); down = false; ok('인터넷이 있으면 하나씩 받음', (await get(one('s', /^ss-/))).st === 200);
  /* 레벨이 오름 → 다음 화면으로 갈 때 같은 시작 화면 */
  const b0 = bytes; slow = 500; await p.evaluate(() => { localStorage.setItem('yoolmi-level', '{"level":1,"place":1}'); window.__hlGo('Mapa.dc.html'); });
  const up = await wait(async () => { const t = await txt(); if (/%/.test(t) && process.env.SHOT) { await p.waitForTimeout(900); await p.screenshot({ path: process.env.SHOT.replace('.png', '-up.png') }); } return /%/.test(t); }, 8000); ok('레벨이 오르면 받는 화면', up);
  ok('다 받으면 닫히고 화면이 넘어감', await wait(async () => (await txt()) === 'gone' && /Mapa/.test(await p.evaluate(() => { const f = document.getElementById('hl-f'); return f.contentWindow.location.pathname; })), 60000));
  ok('새싹 묶음만 더 받음: ' + ((bytes - b0) / 1e6).toFixed(1) + 'MB', Math.abs(bytes - b0 - sum('s')) < 1e6 && !packs.some((q) => q.g === 'g' && hits['packs/' + q.f]));
  /* 다시 켜면 바로 */
  const b1 = bytes; await p.goto(url); const t0 = Date.now(); await wait(async () => (await txt()) === 'rdy', 30000); ok('다시 켜면 아무것도 안 받음 (' + ((Date.now() - t0) / 1000).toFixed(1) + '초)', bytes === b1);
  ok('오류 없음 ' + errs.slice(0, 3).join(' | '), !errs.length); await b.close(); srv.close(); if (bad.length) { console.log('PRELOAD FAILED'); process.exit(1); } console.log('preload ok'); process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
