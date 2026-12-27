/* 강의 영상 문지기 (Cloudflare Worker). 영상은 비공개 R2(BUCKET)에 있고, 결제를 확인한 표(ticket)가 있어야만 나가요.
   주소: /e/<영상>?t=<표>            재생 화면(iframe). 학생 공간 · 앱이 쓰던 player.js 방식 그대로 말함
        /v/<표>/<영상>/<파일>        화질 목록 · 영상 조각 · 자막
        /_lib/<파일>                 재생기 코드 (표 없이)
   표는 서버 web_play가 만들고 web_video_check가 확인해요. 비밀 키는 어디에도 없어요. */
const VID = /^[a-z0-9][a-z0-9-]{3,60}$/, TKT = /^[0-9a-f]{48}$/, FILE = /^(?:[a-z0-9_-]+\/)?[a-z0-9_.-]+$/i;
const TYPES = { m3u8: 'application/vnd.apple.mpegurl', ts: 'video/mp2t', vtt: 'text/vtt; charset=utf-8', js: 'text/javascript; charset=utf-8', jpg: 'image/jpeg' };
const PARENTS = 'https://coreanayoolmi.com https://www.coreanayoolmi.com https://coreanayoolmi.pages.dev https://wncks8234-stack.github.io';
const SB_URL = 'https://ycjnjjcmnxwsgclllzch.supabase.co', SB_KEY = 'sb_publishable_e3pnBpIximPrgJNMuiTjOg_QTMkgUlM'; // 누구나 봐도 되는 공개 키
const seen = new Map(); // 표 → { exp, ok } (이 기계 안에서만 잠깐 기억)

async function ticketOk(env, t, vid) {
  if (!TKT.test(t) || !VID.test(vid)) return false;
  const k = t + '/' + vid, now = Date.now(), c = seen.get(k);
  if (c && c.until > now) return c.ok;
  const r = await fetch((env.SB_URL || SB_URL) + '/rest/v1/rpc/web_video_check', {
    method: 'POST', headers: { apikey: env.SB_KEY || SB_KEY, 'content-type': 'application/json' }, body: JSON.stringify({ p_ticket: t, p_video: vid }) });
  if (!r.ok) throw new Error('check ' + r.status);
  const left = +(await r.json()) || 0; // 남은 초. 0이면 안 열림
  if (seen.size > 5000) seen.clear();
  seen.set(k, { ok: left > 0, until: now + (left > 0 ? Math.min(left, 300) : 5) * 1000 });
  return left > 0;
}
const no = (s, m) => new Response(m, { status: s, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });

async function file(env, ctx, req, key, pub) {
  const ext = key.split('.').pop().toLowerCase();
  if (!TYPES[ext]) return no(404, 'not found');
  /* 2026-12-27: 화질마다 파일 하나(v.ts). 재생기가 필요한 10초만 잘라 달라고 해요(Range) */
  if (ext === 'ts') {
    const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || ''), a = m ? +m[1] : 0, b = m && m[2] ? +m[2] : 0;
    if (m && m[2] && b < a) return no(416, 'range');
    let o; try { o = await env.BUCKET.get(key, m ? { range: b ? { offset: a, length: b - a + 1 } : { offset: a } } : {}); } catch (e) { return no(416, 'range'); }
    if (!o) return no(404, 'not found');
    const end = m ? Math.min(b || o.size - 1, o.size - 1) : o.size - 1;
    const h = { 'content-type': TYPES.ts, 'accept-ranges': 'bytes', 'content-length': String(end - a + 1), 'cache-control': 'private, max-age=14400', 'x-content-type-options': 'nosniff' };
    if (m) h['content-range'] = `bytes ${a}-${end}/${o.size}`;
    return new Response(req.method === 'HEAD' ? null : o.body, { status: m ? 206 : 200, headers: h });
  }
  const ck = new Request('https://cache.local/' + key), cache = caches.default;
  let hit = await cache.match(ck);
  if (!hit) {
    const o = await env.BUCKET.get(key);
    if (!o) return no(404, 'not found');
    hit = new Response(o.body, { headers: { 'content-type': TYPES[ext], 'content-length': String(o.size), 'cache-control': 'public, max-age=2592000' } });
    ctx.waitUntil(cache.put(ck, hit.clone()));
  }
  const h = new Headers(hit.headers);
  h.set('cache-control', (pub ? 'public' : 'private') + ', max-age=' + (pub ? 86400 : 14400));
  h.set('x-content-type-options', 'nosniff');
  return new Response(req.method === 'HEAD' ? null : hit.body, { headers: h });
}

function page(vid, t, meta) {
  const subs = (meta.subs || []).map(l => `<track kind="subtitles" srclang="${l}" label="${l === 'ko' ? '한국어' : 'Español'}" src="/v/${t}/${vid}/${l}.vtt">`).join('');
  return `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Coreana Yoolmi</title>
<style>html,body{margin:0;height:100%;background:#000}video{width:100%;height:100%;display:block;background:#000;object-fit:contain}
#m{position:absolute;inset:0;display:none;place-content:center;justify-items:center;gap:14px;padding:20px;text-align:center;background:#2E2A27;color:#FBF7EF;font:500 16px/1.5 system-ui,sans-serif}
#m button{font:inherit;color:inherit;background:none;border:0;padding:10px;text-decoration:underline;text-underline-offset:4px;cursor:pointer}</style>
<video id="v" controls playsinline preload="metadata" controlslist="nodownload" poster="/v/${t}/${vid}/poster.jpg">${subs}</video><div id="m" role="alert"><span></span><button type="button"></button></div>
<script src="/_lib/player.min.js"></script><script src="/_lib/hls.min.js"></script><script>
(function(){var v=document.getElementById('v'),src='/v/${t}/${vid}/master.m3u8',h=null,ready=false,fix=0;
var ko=/[?&]l=ko/.test(location.search)||(!/[?&]l=/.test(location.search)&&/^ko/.test(navigator.language||''));document.documentElement.lang=ko?'ko':'es';
var ad=new playerjs.HTML5Adapter(v);
v.addEventListener('contextmenu',function(e){e.preventDefault();});
v.addEventListener('loadedmetadata',function(){if(!ready){ready=true;ad.ready();}});
function msg(){var m=document.getElementById('m');m.children[0].textContent=ko?'영상이 잠시 멈췄어요. 인터넷을 확인하고 다시 열어 주세요.':'El video se detuvo. Revisa tu internet y vuelve a abrirlo.';m.children[1].textContent=ko?'다시 열기':'Volver a abrir';m.style.display='grid';}
document.querySelector('#m button').onclick=function(){try{parent.postMessage(JSON.stringify({context:'yoolmi-video',event:'reopen',seconds:v.currentTime}),'*');}catch(e){}document.getElementById('m').style.display='none';if(h){h.startLoad();}else{v.load();}};
if(window.Hls&&Hls.isSupported()){h=new Hls({maxBufferLength:40,maxMaxBufferLength:80,backBufferLength:30,capLevelToPlayerSize:true,abrEwmaDefaultEstimate:400000});
h.on(Hls.Events.ERROR,function(_,d){if(!d.fatal)return;if(d.type===Hls.ErrorTypes.MEDIA_ERROR&&fix++<3)h.recoverMediaError();else msg();});
h.loadSource(src);h.attachMedia(v);}else{v.src=src;v.addEventListener('error',msg);}
})();</script></html>`;
}

export default {
  async fetch(req, env, ctx) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return no(405, 'method');
    const u = new URL(req.url), p = u.pathname.split('/').slice(1);
    try {
      if (p[0] === '_lib' && p.length === 2 && FILE.test(p[1])) return await file(env, ctx, req, '_lib/' + p[1], true);
      if (p[0] === 'e' && p.length === 2) {
        const t = u.searchParams.get('t') || '';
        if (!await ticketOk(env, t, p[1])) return no(403, 'closed');
        const mo = await env.BUCKET.get(p[1] + '/meta.json');
        if (!mo) return no(404, 'not found');
        const meta = await mo.json(); meta.subs = (meta.subs || []).filter(x => /^(ko|es)$/.test(x));
        return new Response(page(p[1], t, meta), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'origin', 'x-content-type-options': 'nosniff',
          'content-security-policy': "default-src 'self' blob: data:; script-src 'self' 'unsafe-inline' blob:; style-src 'unsafe-inline'; worker-src blob:; frame-ancestors " + PARENTS + (env.DEV_PARENTS ? ' ' + env.DEV_PARENTS : '') } });
      }
      if (p[0] === 'v' && (p.length === 4 || p.length === 5)) {
        const f = p.slice(3).join('/');
        if (!FILE.test(f) || f.includes('..')) return no(404, 'not found');
        if (!await ticketOk(env, p[1], p[2])) return no(403, 'closed');
        return await file(env, ctx, req, p[2] + '/' + f, false);
      }
      return no(404, 'not found');
    } catch (e) { console.error(e && e.message); return no(503, 'try again'); }
  }
};
