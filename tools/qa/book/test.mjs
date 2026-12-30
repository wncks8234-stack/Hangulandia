// 교재 새 길 시험: 진짜 문지기 코드(video/worker.js)와 진짜 학생 화면 함수를 크롬에서. 서버 · R2는 가짜. node tools/qa/book/test.mjs
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url'; import { createRequire } from 'module';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../..'); const { chromium } = createRequire(import.meta.url)('playwright');
fs.writeFileSync('/tmp/yl-worker.mjs', fs.readFileSync(R + '/video/worker.js')); const W = (await import(pathToFileURL('/tmp/yl-worker.mjs'))).default;
const PDF = Buffer.from('%PDF-1.4 ' + 'x'.repeat(300000)), T = 'a'.repeat(48), P1 = 'LH/LH-1-20261230.pdf';
let tickets = { [T]: 'book/' + P1 }, checks = 0;
globalThis.fetch = async (u, o) => { checks++; const b = JSON.parse(o.body); return new Response(tickets[b.p_ticket] === b.p_video ? '800' : '0'); };
const env = { BUCKET: { get: async (k) => (k === 'book/' + P1 ? { size: PDF.length, body: PDF } : null) } };
const w = (u, h = {}, m = 'GET') => W.fetch(new Request('https://yoolmi-video.wncks8234.workers.dev' + u, { headers: h, method: m }), env, { waitUntil() {} });
let bad = 0; const ok = (n, c, x) => { if (!c) bad++; console.log(c ? 'ok  ' : 'BAD ', n, x ?? ''); }; const O = { origin: 'https://coreanayoolmi.com' };
let r = await w(`/b/${T}/${P1}`, O); ok('표가 있으면 열림', r.status === 200 && r.headers.get('access-control-allow-origin') === O.origin && (await r.arrayBuffer()).byteLength === PDF.length);
ok('다른 사이트에는 CORS 없음', !(await w(`/b/${T}/${P1}`, { origin: 'https://evil.example' })).headers.get('access-control-allow-origin'));
ok('표 없음 403', (await w(`/b/${'b'.repeat(48)}/${P1}`, O)).status === 403); ok('다른 교재에 같은 표 403', (await w(`/b/${T}/LH/LH-2-20261230.pdf`, O)).status === 403);
ok('이상한 이름 404', (await w(`/b/${T}/LH/..%2f..%2fmeta.json`, O)).status === 404 && (await w(`/b/${T}/XX/a.pdf`, O)).status === 404);
ok('영상 표로 책 안 열림', (tickets['c'.repeat(48)] = 'lh-1-abc') && (await w(`/b/${'c'.repeat(48)}/${P1}`, O)).status === 403);
ok('책 표로 영상 안 열림', (await w(`/e/lh-1-abc?t=${T}`)).status === 403); ok('영상 길 그대로(버킷에 없으면 404)', (await w(`/e/lh-1-abc?t=${'c'.repeat(48)}`)).status === 404);
const js = fs.readFileSync(R + '/site/me/src/js/11-class-list.js', 'utf8'); const cut = (a, b) => js.slice(js.indexOf(a), js.indexOf(b, js.indexOf(a)));
const code = cut('function bufProg', 'function pdfWait') + cut('var BKC=', 'function mountBook');
const b = await chromium.launch(), c = await b.newContext(), p = await c.newPage(); let hits = { r2: 0, old: 0 }, down = false;
await c.route('**/*', async (rt) => { const u = new URL(rt.request().url()); if (u.host === 'coreanayoolmi.com') return rt.fulfill({ contentType: 'text/html', body: '<p>' });
  if (u.host.startsWith('yoolmi-video')) { hits.r2++; if (down) return rt.abort(); const x = await w(u.pathname, O); return rt.fulfill({ status: x.status, headers: Object.fromEntries(x.headers), body: Buffer.from(await x.arrayBuffer()) }); }
  if (u.host === 'sb.test') { hits.old++; return rt.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'content-length': '5' }, body: 'old!!' }); } return rt.abort(); });
await p.goto('https://coreanayoolmi.com/me'); await p.addScriptTag({ content: "var SB='https://sb.test',LOG=[],MODE='on';function logErr(m){LOG.push(m)}function api(){return Promise.resolve({signedURL:'/x'})}function rpc(n,a){return MODE==='none'?Promise.reject(new Error('404')):Promise.resolve(MODE==='on'?{ok:true,url:'https://yoolmi-video.wncks8234.workers.dev/b/" + T + "/'+a.p_path}:{ok:false,why:MODE})}\n" + code });
const get = (m, f = P1) => p.evaluate(async ([m, f]) => { MODE = m; LOG.length = 0; let n = 0; try { const b = await bookGet(f, () => n++); await new Promise((z) => setTimeout(z, 300)); return { len: b.byteLength, n, log: LOG.slice(), keys: (await (await caches.open('yl-book')).keys()).length }; } catch (e) { return { err: e.message, keys: (await (await caches.open('yl-book')).keys()).length }; } }, [m, f]);
let g = await get('on'); ok('처음: Cloudflare에서 받음', g.len === PDF.length && g.n > 0 && hits.r2 === 1 && g.keys === 1, JSON.stringify(g));
g = await get('on'); ok('두 번째: 폰에 있는 것(다시 안 받음)', g.len === PDF.length && hits.r2 === 1); g = await get('off'); ok('꺼져 있으면 옛 길', g.len === 5 && hits.old === 1);
g = await get('none'); ok('서버에 새 함수가 없어도 옛 길', g.len === 5); g = await get('on', 'LH/LH-2-20261230.pdf'); ok('R2에 파일이 없으면 옛 길', g.len === 5 && g.log.length === 1, g.log[0]);
g = await get('locked'); ok('이용이 끝나면 안 열리고 폰 것도 지움', g.err === 'locked' && g.keys === 0); down = true; g = await get('on'); ok('Cloudflare가 안 되면 옛 길', g.len === 5);
await b.close(); console.log(bad ? 'BOOK FAILED ' + bad : 'book ok'); process.exit(bad ? 1 : 0);
