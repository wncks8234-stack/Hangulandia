// 고치기 전과 후의 앱이 똑같이 움직이는지 비교한다. 코드 정리처럼 "겉모습이 그대로여야 하는" 작업에 쓴다.
//
//   python3 tools/build.py && cp -a .build/out /tmp/before      # 고치기 전
//   (고친 뒤) python3 tools/build.py
//   node tools/qa/compare.js /tmp/before .build/out             # 다르면 어디가 다른지 보여 주고 1로 끝남
//
// 화면마다 정해진 순서로 단추를 눌러 보며 글 · 태그 짜임 · 꾸밈 값 · 오류를 적어 두고 견준다.
// 바꾸고 싶을 때: SCREENS=Main,Quiz WALKS=8 STEPS=12 JOBS=3
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const [before, after] = process.argv.slice(2).map((p) => path.resolve(p));
if (!after) { console.error('usage: node tools/qa/compare.js <before> <after>'); process.exit(2); }
const SCREENS = (process.env.SCREENS || 'Main,Mapa,Quiz,Carta,Nivel,Cafe').split(',');
const WALKS = +(process.env.WALKS || 8), STEPS = +(process.env.STEPS || 12), JOBS = +(process.env.JOBS || 3);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.svg': 'image/svg+xml' };

const student = (lang, level) => ({
  'hl-reset-ep': '20261111a', 'yoolmi-data-v': '6', 'yoolmi-lang': lang, 'yoolmi-lang-set': '1', 'yoolmi-intro': 'seen', 'yoolmi-story': 'done', 'yoolmi-onb': 'done',
  'yoolmi-nick': 'Ana', 'yoolmi-auth': JSON.stringify({ prov: 'google', done: true }), 'yoolmi-tour': 'done', 'yoolmi-tour-main': 'done', 'yoolmi-tour-map': 'done',
  'hl-inst-hide': '9999999999999', 'yoolmi-beta1': '1', 'yoolmi-free1': '1', 'yoolmi-paid': '1', 'yoolmi-app-max': '2', 'yoolmi-level': JSON.stringify({ level }),
  'yoolmi-coins': '5000', 'yoolmi-tut-quiz': '1', 'yoolmi-tut-sent': '1', 'yoolmi-tut-vocab': '1', 'yoolmi-tut-write': '1', 'yoolmi-plant-name': 'Rosita',
});

function serve(root) {
  return new Promise((done) => {
    const server = http.createServer((q, r) => {
      const u = decodeURIComponent(q.url.split('?')[0]).replace(/^\/Hangulandia\//, '') || 'index.html';
      const f = path.join(root, u);
      if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(r);
    }).listen(0, () => done('http://localhost:' + server.address().port + '/Hangulandia/'));
  });
}

// 같은 씨앗이면 언제나 같은 차례로 누름
const seeded = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// 화면 안에서 돌아가는 코드: 지금 모습을 적거나(i 없음), i번째 단추를 누름
const inPage = (i) => {
  const seen = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && s.visibility !== 'hidden' && s.pointerEvents !== 'none' && !e.disabled; };
  const buttons = [...document.body.querySelectorAll('button,a,[role=button]')].filter(seen);
  if (i !== undefined) { const b = buttons[i]; if (b && !/^https?:\/\/(?!localhost)/.test(b.href || '')) b.click(); return null; }
  const all = [...document.body.querySelectorAll('*')].filter((e) => !/^(SCRIPT|STYLE)$/.test(e.tagName));
  return {
    page: location.pathname.split('/').pop(),
    text: document.body.innerText.replace(/\s+/g, ' ').replace(/\d\d:\d\d(:\d\d)?/g, '시각').slice(0, 6000),
    tree: all.map((e) => e.tagName + '.' + String(e.getAttribute('class') || '').trim().split(/\s+/).sort().join('.')).join(' '),
    style: all.map((e) => (e.getAttribute('src') || e.getAttribute('href') || '').replace(/^.*\//, '') + '|' + (e.getAttribute('fill') || '') + '|' + (e.getAttribute('style') || '').replace(/\s+/g, '')),
    buttons: buttons.map((e) => ({ name: (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').replace(/\d+/g, '#').slice(0, 40), nav: !!e.closest('nav') })),
  };
};

async function walk(browser, base, screen, w) {
  const lang = w % 2 ? 'ko' : 'es', level = [0, 2, 1][w % 3], steps = [], errors = new Set();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await context.addInitScript((o) => {
    let s = 12345; Math.random = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
    if (sessionStorage.getItem('qa')) return;
    sessionStorage.setItem('qa', '1'); localStorage.clear(); for (const k in o) localStorage.setItem(k, o[k]);
  }, student(lang, level));
  await context.route(/googleapis|gstatic|supabase|jsdelivr/, (r) => r.abort());
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.add(e.message.slice(0, 200)));
  page.on('response', (r) => { if (r.status() >= 400 && r.url().includes('/Hangulandia/')) errors.add(r.status() + ' ' + r.url().replace(/^.*Hangulandia\/|\?.*$/g, '')); });
  const frame = () => page.frames().find((f) => /\.dc\.html$/.test(f.url().split(/[?#]/)[0])) || page.mainFrame();
  try {
    await page.goto(base + '?next=' + screen + '.dc.html', { waitUntil: 'commit' });
    for (let i = 0; i < 120; i++) { await page.waitForTimeout(500); if (frame() !== page.mainFrame() && await frame().evaluate(() => document.body && document.body.innerText.trim().length > 20).catch(() => 0)) break; }
    await page.waitForTimeout(3500);
    const random = seeded(w * 977 + screen.length * 31 + screen.charCodeAt(0)), used = new Set();
    for (let k = 0; k <= STEPS; k++) {
      let now = await frame().evaluate(inPage);
      if (!now.buttons.length || now.text.includes('@keyframes')) { await page.waitForTimeout(3000); now = await frame().evaluate(inPage); }
      let pool = now.buttons.map((b, i) => i).filter((i) => !now.buttons[i].nav && !used.has(now.buttons[i].name));
      if (!pool.length || random() < 0.08) pool = now.buttons.map((b, i) => i);
      const pick = pool.length ? pool[Math.floor(random() * pool.length)] : -1;
      const name = pick < 0 ? '' : now.buttons[pick].name;
      used.add(name); steps.push(Object.assign(now, { pick: name }));
      if (pick < 0) break;
      await frame().evaluate(inPage, pick).catch(() => {});
      await page.waitForTimeout(2200);
    }
  } catch (e) { errors.add('멈춤: ' + e.message.slice(0, 160)); }
  await context.close();
  return { steps, errors: [...errors] };
}

function diff(a, b) {
  const out = b.errors.filter((e) => !a.errors.includes(e)).map((e) => '새 오류: ' + e);
  for (let k = 0; k < Math.max(a.steps.length, b.steps.length); k++) {
    const x = a.steps[k], y = b.steps[k], at = `${k}번째 (${(x || y).page}) `;
    if (!x || !y) { out.push(at + '걸음 수가 다름'); break; }
    if (x.text !== y.text) { const i = [...x.text].findIndex((c, j) => c !== y.text[j]); out.push(at + '글: …' + x.text.slice(Math.max(0, i - 20), i + 40) + ' → …' + y.text.slice(Math.max(0, i - 20), i + 40)); break; }
    if (x.tree !== y.tree) { out.push(at + '짜임이 다름'); break; }
    x.style.some((s, i) => s !== y.style[i] && out.push(at + '꾸밈(움직이는 중이면 괜찮음): ' + s.slice(0, 110) + ' → ' + y.style[i].slice(0, 110)));
    if (x.pick !== y.pick) { out.push(at + '누를 단추가 다름'); break; }
  }
  return out;
}

(async () => {
  const [A, B] = [await serve(before), await serve(after)], browser = await chromium.launch({ args: ['--mute-audio'] });
  const jobs = []; let bad = 0;
  for (const s of SCREENS) for (let w = 0; w < WALKS; w++) jobs.push([s, w]);
  await Promise.all(Array.from({ length: JOBS }, async () => {
    while (jobs.length) {
      const [s, w] = jobs.shift(), a = await walk(browser, A, s, w), b = await walk(browser, B, s, w), d = diff(a, b);
      if (d.length) bad++;
      console.log((d.length ? '다름 ' : '같음 ') + s + ' ' + w + ' (' + b.steps.length + '걸음)' + d.slice(0, 4).map((x) => '\n    ' + x).join(''));
    }
  }));
  await browser.close();
  console.log(bad ? `다른 곳 ${bad}군데` : '모두 같음');
  process.exit(bad ? 1 : 0);
})();
