/* 맵 카드의 에피소드 친구 배지 60장(마친 모습)을 heroes.js에서 그려 assets/media/jr-f-번호.webp로. heroes.js의 H를 바꾸면 다시 돌리기.
   python3 tools/build.py && NODE_PATH=$(npm root -g) node tools/map_badges.js [번호,번호]  (cwebp 대신 python3 Pillow를 씀) */
const { chromium } = require('playwright'), fs = require('fs'), http = require('http'), path = require('path'), { execFileSync } = require('child_process');
const R = path.join(__dirname, '..'), OUT = path.join(R, '.build/out'), TMP = fs.mkdtempSync('/tmp/badge-'), only = (process.argv[2] || '').split(',').filter(Boolean);
const T = { html: 'text/html', js: 'text/javascript', webp: 'image/webp', css: 'text/css', woff: 'font/woff', png: 'image/png' };
const srv = http.createServer((q, r) => { const f = path.join(OUT, decodeURIComponent(q.url.split('?')[0])); if (q.url === '/x') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<!doctype html><meta charset="utf-8"><body style="margin:0;background:transparent;font-family:sans-serif"><script src="/act.js"></script><script src="/trek.js"></script><script src="/trek-ss.js"></script><script src="/trek-ge.js"></script><script src="/heroes.js"></script><style>.hla .br{animation:none!important}.hs .tt{position:absolute;transform:translate(-50%,-50%);font-weight:700;line-height:1.05;white-space:nowrap}</style><div id="b" class="hs" style="position:absolute;left:120px;top:120px"><span class="fg" style="position:absolute;inset:0"></span></div>'); } fs.readFile(q.url.startsWith('/_blob/') ? path.join(R, 'assets/opt', q.url.slice(7)) : f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || (b.slice(8, 12).toString() === 'WEBP' ? 'image/webp' : 'application/octet-stream') }); r.end(b); }); }).listen(8895);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 560, height: 560 } }); p.on('pageerror', (e) => console.log('ERR', e.message)); await p.route(/^https:/, (r) => r.abort());
  await p.goto('http://localhost:8895/x'); await p.addScriptTag({ content: '1' });
  const ids = (await p.evaluate(() => Object.keys(window.HLHero.H))).filter((x) => !only.length || only.includes(x));
  for (const id of ids) {
    await p.evaluate(async (id) => { const h = HLHero.H[id], ar = HLHero.arOf(h, 2), w = ar > 1 ? 260 : 260 * ar, e = document.getElementById('b'); e.style.width = w + 'px'; e.style.height = w / ar + 'px'; e.innerHTML = '<span class="fg" style="position:absolute;inset:0"></span>'; if (h.act) await HLAct.load(h.act); HLHero.fig(e, h, 2, w); e.querySelectorAll('img').forEach((i) => { if (!h.fl) i.style.cssText += ';width:100%;height:auto;display:block'; }); }, id);
    await p.waitForTimeout(700); await p.screenshot({ path: path.join(TMP, id + '.png'), omitBackground: true });
  }
  await b.close(); srv.close();
  execFileSync('python3', ['-c', `import sys,glob,os
from PIL import Image
for f in glob.glob(sys.argv[1]+'/*.png'):
    m=Image.open(f).convert('RGBA');m=m.crop(m.getbbox());m.thumbnail((112,112),Image.LANCZOS);[m.save(q+os.path.basename(f)[:-4]+'.webp',quality=88,method=6) for q in sys.argv[2:]]`, TMP, path.join(R, 'assets/media/jr-f-'), path.join(R, 'site/me/img/ep/')]); /* 학생 화면 퍼즐도 같은 그림(12/30) */
  console.log(ids.length + '장');
})();
