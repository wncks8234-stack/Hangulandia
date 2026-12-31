// 미리 받기를 학생 입장에서: 레벨마다 새로 시작해 화면을 다 다니며, 미리 안 받아서 그때 받는 파일이 있는지 · 느린 인터넷 · 끊김 · 껐다 켜기 · 꽉 찬 폰
// usage: node tools/qa/preload-user.js [이름…]   (.build/out)   SHOT=폴더 → 캡처
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const OUT = process.env.OUT || path.join(__dirname, '..', '..', '.build', 'out'), PORT = +(process.env.PORT || 8798);
// 처음 안내와 AI 고르기는 마친 학생 (화면을 가리지 않게)
const BASE = Object.assign(eval('(' + /const BASE = ({.*});/.exec(fs.readFileSync(path.join(__dirname, 'smoke.js'), 'utf8'))[1] + ')'), {"yoolmi-ai-pick": "1", "yoolmi-ai-from": "app", "hl-met": "1", "yoolmi-tune": "{\"st\":1}", "yoolmi-book-story": "1", "yoolmi-onb-map": "done", "yoolmi-onb-flow": "done", "yoolmi-app-onb": "done", "yoolmi-onb-seen": "{\"lv1\":1,\"lv2\":1}"});
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.mp4': 'video/mp4', '.m4a': 'audio/mp4' };
let down = false, bps = 0, free = 0, bytes = 0, log = [];
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]).slice(13) || 'index.html', f = path.join(OUT, u);
  if (down) return q.socket.destroy();
  if (!f.startsWith(OUT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); log.push('404 ' + u); return r.end(); }
  let b = fs.readFileSync(f), st = 200; const h = { 'content-type': T[path.extname(f)] || 'application/octet-stream' }, m = /bytes=(\d+)-(\d+)/.exec(q.headers.range || '');
  log.push(u + (m ? '#' + m[1] : ''));
  if (m) { h['content-range'] = `bytes ${m[1]}-${m[2]}/${b.length}`; b = b.subarray(+m[1], +m[2] + 1); st = 206; }
  bytes += b.length; h['content-length'] = b.length; r.writeHead(st, h);
  if (!bps) return r.end(b);
  let o = 0; const step = () => { if (down) return q.socket.destroy(); if (o >= b.length) return r.end(); const n = 32768, now = Date.now(); free = Math.max(free, now) + (bps ? n * 8000 / bps : 0); r.write(b.subarray(o, o + n)); o += n; setTimeout(step, Math.max(0, free - now)); }; step(); // 모두 합친 빠르기
}).listen(PORT);
const URL0 = 'http://localhost:' + PORT + '/Hangulandia/', bad = [];
const ok = (n, v, x) => { console.log((v ? '  ok   ' : '  FAIL ') + n + (x ? '  · ' + x : '')); if (!v) bad.push(n); };
const LV = ['씨앗', '새싹', '꽃잎'];
async function phone(b, o) {
  const c = await b.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, isMobile: true, hasTouch: true });
  await c.addInitScript((k) => { if (localStorage.getItem('__t')) return; localStorage.clear(); for (const x in k) localStorage.setItem(x, k[x]); localStorage.setItem('__t', '1'); }, Object.assign({}, BASE, { 'yoolmi-paid': '1', 'yoolmi-lang': o.lg || 'ko', 'yoolmi-level': JSON.stringify({ level: o.lv || 0, place: o.lv || 0 }) }, o.ls || {}));
  await c.route(/fonts\.g|supabase|jsdelivr/, (x) => x.abort());
  const p = await c.newPage(); p.errs = []; p.on('pageerror', (e) => { if (!/localStorage.*denied|Transition was aborted/.test(e.message)) p.errs.push((process.env.STK ? e.stack + ' ' : '') + e.message); }); p.c = c; // about:blank에서 나는 것은 시험 탓, Transition = 화면 겹쳐 바꾸기가 빨리 끊긴 것(보이는 것 없음)
  p.st = () => p.evaluate(() => { const s = document.getElementById('hl-sp'); return !s ? 'gone' : s.classList.contains('rdy') ? 'rdy' : s.classList.contains('dl') ? s.querySelector('.sp-dl').textContent : '…'; }).catch(() => '…');
  p.till = async (f, ms) => { const t = Date.now(); while (Date.now() - t < ms) { const v = await f(); if (v) return (Date.now() - t) / 1000 || .001; await p.waitForTimeout(200); } return 0; };
  p.enter = async () => { await p.touchscreen.tap((o.w || 390) / 2, (o.h || 844) * .8); await p.waitForTimeout(6000); };
  p.fr = async () => (await p.$('#hl-f')).contentFrame();
  return p;
}
// 이야기 영상(mp4)은 묶음에 없고 볼 때가 되면 받아요(2026-12-31 사장님, 68f16f84) → '그때 받은 파일'에서 뺌
const media = (a) => [...new Set(a.filter((x) => /^(media|packs)\//.test(x) && !/^packs\/(m|p)-[^#]+$/.test(x) && !/\.json$/.test(x) && !/^media\/[^/]+\.mp4$/.test(x)))];
const shot = async (p, n) => { if (process.env.SHOT) await p.screenshot({ path: path.join(process.env.SHOT, n + '.png') }); };
const CASES = {
  async level(b, lv) {
    console.log(LV[lv] + '부터 시작한 학생'); const p = await phone(b, { lv, lg: lv === 1 ? 'es' : 'ko' }); bytes = 0; log = [];
    await p.goto(URL0); ok('다 받고 시작 버튼이 나옴', await p.till(async () => (await p.st()) === 'rdy', 120000), (bytes / 1e6).toFixed(0) + 'MB');
    await p.enter(); await p.waitForTimeout(3000); log = [];
    const see = async (n, ms) => { await p.waitForTimeout(ms || 5000); const m = media(log); log = []; ok(n + ': 그때 받은 파일 ' + m.length + '개', m.length === 0, m.slice(0, 6).join(' ')); };
    await see('홈', 2000);
    { const f = await p.fr(), n = await f.evaluate(() => [...document.querySelectorAll('nav a')].filter((x) => { const r = x.getBoundingClientRect(); return r.width > 10 && r.bottom <= innerHeight + 5; }).length), top = await p.evaluate(() => { const e = document.elementFromPoint(195, 420); return e && e.tagName; }); ok('화면을 가리는 것이 없음(가려지면 아래 결과를 믿을 수 없음)', n > 2 && top === 'IFRAME', n + ' ' + top); }
    for (const [n, u] of [['맵', 'Mapa.dc.html'], ['단어', 'Quiz.dc.html#words'], ['텃밭', 'Quiz.dc.html'], ['채팅', 'Carta.dc.html?c=to'], ['연구소', 'Cafe.dc.html?lab=1'], ['카페', 'Cafe.dc.html'], ['레벨', 'Nivel.dc.html']]) { const wide = n === '카페'; await p.setViewportSize(wide ? { width: 844, height: 390 } : { width: 390, height: 844 }); await p.evaluate((u) => window.__hlGo(u), u); await p.waitForTimeout(3500); await shot(p, 'lv' + lv + '-' + u.replace(/\W/g, '')); for (let i = 0; i < 14; i++) { await p.touchscreen.tap(60 + (i * 97) % (wide ? 720 : 280), (wide ? 60 : 200) + (i * 173) % (wide ? 300 : 600)); await p.waitForTimeout(450); } await shot(p, 'lv' + lv + '-' + u.replace(/\W/g, '') + '-tap'); await see(n, 1500); } // 여기저기 눌러 보며
    await p.evaluate(() => window.__hlGo('Mapa.dc.html')); await p.waitForTimeout(3000); const f = await p.fr(); log = [];
    for (const id of [['1-1', '4-3'], ['s1-1', 's8-3', 's6-2'], ['g1-1', 'g8-3', 'g6-2']][lv]) { // 이야기 시작 + 그 이야기의 그림을 모두
      await f.evaluate((id) => { window.HLTrek.open(id, { ko: true, next: () => null, onDone() {}, onClose() {} }); }, id); await p.waitForTimeout(3500); await f.evaluate(() => window.__hlBack && window.__hlBack()); await p.waitForTimeout(900); }
    await see('탐험', 500);
    const W = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'data', 'quiz', 'words.json'))), pic = [...new Set(JSON.stringify(W[['LH', 'SS', 'GE'][lv]]).match(/[0-9a-f]{32}/g))]; down = true;
    const miss = await p.evaluate(async (L) => { let n = 0; for (const i of L) { try { const r = await fetch('_blob/' + i); if (!r.ok) n++; } catch (e) { n++; } } return n; }, pic); ok('인터넷을 끊어도 단어 그림 ' + pic.length + '장', !miss, miss ? miss + '장 없음' : ''); down = false;
    ok('오류 없음', !p.errs.length, p.errs.slice(0, 2).join(' | ')); await p.c.close();
  },
  async slow(b) {
    console.log('느린 인터넷(5Mbps), 받다가 끊김, 껐다 켜기'); const p = await phone(b, { w: 320, h: 568, lg: 'es' }); bytes = 0; log = []; bps = 5e6; const t0 = Date.now();
    await p.goto(URL0); let last = 0, back = 0, stuck = 0, at = Date.now(), pc = -1; const seen = [];
    const look = async () => { const s = await p.st(), m = /(\d+)%/.exec(s); if (m) { const n = +m[1]; if (seen[seen.length - 1] !== n) seen.push(n); if (n !== pc) { pc = n; at = Date.now(); } stuck = Math.max(stuck, Date.now() - at); } return s; };
    ok('숫자가 오름', await p.till(async () => { await look(); return bytes > 35e6; }, 120000), seen.join(' ')); await shot(p, 'slow-es-320'); const b1 = bytes;
    down = true; ok('끊기면 인터넷을 확인하라고 알림', await p.till(async () => /Revisa/.test(await p.st()), 40000)); await shot(p, 'slow-net'); down = false;
    ok('다시 이어지면 이어서 받음', await p.till(async () => /%|rdy/.test(await p.st()) && bytes > b1 + 3e6, 40000));
    await p.goto('about:blank'); await p.waitForTimeout(1500); const b2 = bytes; seen.length = 0; pc = -1; at = Date.now(); stuck = 0; await p.goto(URL0); await p.till(async () => { await look(); return seen.length; }, 40000); ok('껐다 켜면 받던 데부터', seen[0] >= 20, seen[0] + '%부터');
    ok('끝까지 받음', await p.till(async () => (await look()) === 'rdy', 260000), '모두 ' + ((Date.now() - t0) / 1000).toFixed(0) + '초, ' + (bytes / 1e6).toFixed(0) + 'MB, 숫자가 가장 오래 멈춘 때 ' + (stuck / 1000).toFixed(0) + '초'); bps = 0;
    ok('숫자가 뒤로 가지 않음', seen.every((x, i) => !i || x >= seen[i - 1])); ok('오류 없음', !p.errs.length, p.errs.slice(0, 2).join(' | ')); await p.c.close();
  },
  async crawl(b) {
    console.log('아주 느린 인터넷(1Mbps): 4분 뒤 들어가지나'); const p = await phone(b, {}); await p.goto(URL0); bps = 0; await p.till(async () => /%/.test(await p.st()) && await p.evaluate(() => !!navigator.serviceWorker.controller), 30000); bps = 1e6; const s = await p.till(async () => (await p.st()) === 'rdy', 300000); ok('들어가짐', s && s < 260, s.toFixed(0) + '초');
    await p.enter(); await p.waitForTimeout(8000); await shot(p, 'crawl-home'); const n = await (await p.fr()).evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth && i.getAttribute('src')).length); ok('홈에 깨진 그림 없음', !n, n + '개'); const b0 = bytes; bps = 0; ok('나머지는 뒤에서 이어 받음', await p.till(async () => bytes > b0 + 5e6, 60000)); ok('오류 없음', !p.errs.length, p.errs.slice(0, 2).join(' | ')); await p.c.close();
  },
  async near(b) {
    console.log('씨앗 마지막 챕터 → 새싹'); const p = await phone(b, { ls: { 'yoolmi-book-sim4': '1' } }); await p.goto(URL0); await p.till(async () => (await p.st()) === 'rdy', 120000); await p.enter(); log = []; const packs = JSON.parse(fs.readFileSync(path.join(OUT, 'packs', 'media.json'))).packs.filter((x) => x.g === 's').length;
    ok('놀고 있는 동안 새싹을 뒤에서 받음', await p.till(async () => new Set(log.filter((x) => /^packs\/m-/.test(x))).size >= packs, 90000)); await p.waitForTimeout(4000);
    await p.evaluate(() => { localStorage.setItem('yoolmi-level', '{"level":1,"place":1}'); window.__hlGo('Mapa.dc.html'); }); let dl = 0; await p.till(async () => { if (/%/.test(await p.st())) dl = 1; return /Mapa/.test((await p.fr()).url()); }, 15000); ok('레벨이 오를 때 기다리지 않음', !dl); ok('오류 없음', !p.errs.length, p.errs.slice(0, 2).join(' | ')); await p.c.close();
  },
  async full(b) {
    console.log('저장 공간이 모자란 폰'); const p = await phone(b, {}); const cdp = await p.c.newCDPSession(p); await cdp.send('Storage.overrideQuotaForOrigin', { origin: 'http://localhost:' + PORT, quotaSize: 45e6 }); await p.goto(URL0); const s = await p.till(async () => (await p.st()) === 'rdy', 120000); ok('막히지 않고 들어가짐', s, s.toFixed(0) + '초'); await p.enter(); await p.evaluate(() => window.__hlGo('Mapa.dc.html')); await p.waitForTimeout(6000); await shot(p, 'full-map'); const n = await (await p.fr()).evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth && i.getAttribute('src')).length); ok('맵에 깨진 그림 없음', !n, n + '개'); ok('오류 없음', !p.errs.length, p.errs.slice(0, 2).join(' | ')); await p.c.close();
  },
};
(async () => {
  const pick = process.argv.slice(2), run = pick.length ? pick : ['0', '1', '2', 'near', 'full', 'slow', 'crawl'], b = await chromium.launch();
  for (const n of run) { down = false; bps = 0; free = 0; try { if (/^\d$/.test(n)) await CASES.level(b, +n); else await CASES[n](b); } catch (e) { ok(n + ' 시험이 멈춤', false, e.message.slice(0, 200)); } }
  await b.close(); if (bad.length) { console.log('USER PRELOAD FAILED (' + bad.length + ')'); process.exit(1); } console.log('user preload ok'); process.exit(0);
})();
