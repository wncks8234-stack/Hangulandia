/* 강의 영상 문지기 (Cloudflare Worker). 영상은 비공개 R2(BUCKET)에 있고, 결제를 확인한 표(ticket)가 있어야만 나가요.
   주소: /e/<영상>?t=<표>            재생 화면(iframe). 학생 공간 · 앱이 쓰던 player.js 방식 그대로 말함
        /v/<표>/<영상>/<파일>        화질 목록(master = 전체, p1 · p2… = 조각만) · 영상 조각 · 자막
        /_lib/<파일>                 재생기 코드 (표 없이)
        /b/<표>/<레벨>/<파일>.pdf    교재(2026-12-30). 버킷의 book/ 아래. 표는 서버 web_book이 만듦
   표는 서버 web_play가 만들고 web_video_check_v2가 확인해요. 비밀 키는 어디에도 없어요.
   2026-12-30 사장님: 무료는 첫 조각만. 표에 part가 있으면 그 조각까지의 파일만 내보내요(전체 목록 master도 막음). */
const VID = /^[a-z0-9][a-z0-9-]{3,60}$/, TKT = /^[0-9a-f]{48}$/, FILE = /^(?:[a-z0-9_-]+\/)?[a-z0-9_.-]+$/i;
const TYPES = { m3u8: 'application/vnd.apple.mpegurl', ts: 'video/mp2t', vtt: 'text/vtt; charset=utf-8', js: 'text/javascript; charset=utf-8', jpg: 'image/jpeg' };
const PARENTS = 'https://coreanayoolmi.com https://www.coreanayoolmi.com https://coreanayoolmi.pages.dev https://wncks8234-stack.github.io';
const SB_URL = 'https://ycjnjjcmnxwsgclllzch.supabase.co', SB_KEY = 'sb_publishable_e3pnBpIximPrgJNMuiTjOg_QTMkgUlM'; // 누구나 봐도 되는 공개 키
const seen = new Map(); // 표 → { exp, ok } (이 기계 안에서만 잠깐 기억)

const BOOK = /^book(?:put)?\/(LH|SS|GE)\/[A-Za-z0-9-]{1,60}\.pdf$/;
async function ticketOk(env, t, vid) {
  if (!TKT.test(t) || !(VID.test(vid) || BOOK.test(vid))) return null;
  const k = t + '/' + vid, now = Date.now(), c = seen.get(k);
  if (c && c.until > now) return c.ok;
  const ask = fn => fetch((env.SB_URL || SB_URL) + '/rest/v1/rpc/' + fn, {
    method: 'POST', headers: { apikey: env.SB_KEY || SB_KEY, 'content-type': 'application/json' }, body: JSON.stringify({ p_ticket: t, p_video: vid }) });
  let r = await ask('web_video_check_v2');
  if (r.status === 404) r = await ask('web_video_check'); // 서버에 새 함수가 아직 없으면 전처럼(전체)
  if (!r.ok) throw new Error('check ' + r.status);
  const j = await r.json(), left = (typeof j === 'number' ? j : +(j || {}).left) || 0, ok = left > 0 ? { part: +(j || {}).part || 0 } : null; // left = 남은 초(0이면 안 열림), part = 볼 수 있는 조각 수(0 = 전체)
  if (seen.size > 5000) seen.clear();
  seen.set(k, { ok, until: now + (left > 0 ? Math.min(left, 300) : 5) * 1000 });
  return ok;
}
/* 조각까지만 되는 표로 이 파일을 봐도 되는지. 조각 파일은 pieces.py가 p1 · p2…로 이름 붙임 */
function partOk(n, f) {
  if (!n || /^(poster\.jpg|(ko|es)\.vtt)$/.test(f)) return true;
  const m = /^p(\d+)(?:\.m3u8$|-q\d+\/)/.exec(f);
  return !!m && +m[1] >= 1 && +m[1] <= n;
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
<style>html,body{margin:0;height:100%;background:#FBF9F5}:fullscreen,:fullscreen body{background:#000}video{width:100%;height:100%;display:block;background:none;object-fit:contain}video:fullscreen{background:#000}
#m{position:absolute;inset:0;display:none;place-content:center;justify-items:center;gap:14px;padding:20px;text-align:center;background:#2E2A27;color:#FBF7EF;font:500 16px/1.5 system-ui,sans-serif}
#m button{font:inherit;color:inherit;background:none;border:0;padding:10px;text-decoration:underline;text-underline-offset:4px;cursor:pointer}
#c{position:absolute;left:0;right:0;bottom:0;display:none;align-items:center;gap:4px;padding:34px 10px 8px;color:#fff;background:linear-gradient(transparent,rgba(30,22,18,.78));font:500 14px/1 system-ui,sans-serif;transition:opacity .25s;touch-action:manipulation}
.pt #c{display:flex}.pt.hide #c{opacity:0;pointer-events:none}.pt.hide{cursor:none}
@media (max-width:160px){#c{display:none!important}video::-webkit-media-controls{display:none!important}}
#c button{flex:none;min-width:40px;height:40px;padding:0 6px;border:0;background:none;color:inherit;font:inherit;cursor:pointer;display:grid;place-items:center}#c svg{width:22px;height:22px;fill:currentColor}
#c span{flex:none;font-variant-numeric:tabular-nums;padding:0 6px 0 2px}#c input{flex:1;min-width:40px;height:28px;margin:0 6px;accent-color:#F4D36B;cursor:pointer}
@media(max-width:420px){#c{padding:26px 4px 3px;font-size:13px}#c button{min-width:36px}}</style>
<video id="v" controls playsinline preload="metadata" controlslist="nodownload" poster="/v/${t}/${vid}/poster.jpg">${subs}</video><div id="c"><button id="cp" type="button"></button><span id="ct"></span><input id="cr" type="range" min="0" max="1000" value="0" step="1"><button id="cs" type="button">1×</button><button id="cm" type="button"></button><button id="cf" type="button"><svg viewBox="0 0 24 24"><path d="M4 9V4h5v2H6v3zM15 4h5v5h-2V6h-3zM18 15h2v5h-5v-2h3zM6 15v3h3v2H4v-5z"/></svg></button></div><div id="m" role="alert"><span></span><button type="button"></button></div>
<script src="/_lib/player.min.js"></script><script src="/_lib/hls.min.js"></script><script>
(function(){var v=document.getElementById('v'),base='/v/${t}/${vid}/',h=null,ready=false,fix=0;
/* 2026-12-29 사장님: 조각은 시간만 옮기지 않고 그 조각만 따로 된 영상으로. M = 조각 영상 목록(meta.json parts), cur = 지금 영상(0 = 전체), off = 전체에서 이 영상이 시작하는 초. 바깥 화면에는 늘 전체 기준 시각으로 알려서 진도 · 환불 셈은 그대로 */
var M=${JSON.stringify((meta.parts || []).map(x => ({ s: +x.s, e: +x.e, p: x.p | 0 })))},FULL=${+meta.full || 0},cur=-1,off=0,pend=null,live=false,want=false;
function abs(){return pend!==null?pend:v.currentTime+off;}
function go(x){x=+x||0;if(!live){pend=x;return;}v.currentTime=Math.max(0,x-off);}
var V={play:function(){want=true;if(cur<0)return;var q=v.play();if(q&&q.catch)q.catch(function(){});return q;},pause:function(){want=false;v.pause();},addEventListener:function(n,f){v.addEventListener(n,function(e){if(n==='timeupdate'&&!live)return;if(n==='ended'&&cur>0)return;f(e);});}};
Object.defineProperties(V,{currentTime:{get:abs,set:go},duration:{get:function(){return FULL||(M.length?M[M.length-1].e:v.duration);}},paused:{get:function(){return v.paused;}},buffered:{get:function(){return v.buffered;}}});
['volume','muted','loop'].forEach(function(k){Object.defineProperty(V,k,{get:function(){return v[k];},set:function(x){v[k]=x;}});});
var ko=/[?&]l=ko/.test(location.search)||(!/[?&]l=/.test(location.search)&&/^ko/.test(navigator.language||''));document.documentElement.lang=ko?'ko':'es';
var ad=new playerjs.HTML5Adapter(V);
v.addEventListener('contextmenu',function(e){e.preventDefault();});
v.addEventListener('loadedmetadata',function(){live=true;if(pend!==null){var x=pend;pend=null;if(x-off>.5)v.currentTime=x-off;}if(!ready){ready=true;ad.ready();}draw();});
function msg(){var m=document.getElementById('m');m.children[0].textContent=ko?'영상이 잠시 멈췄어요. 인터넷을 확인하고 다시 열어 주세요.':'El video se detuvo. Revisa tu internet y vuelve a abrirlo.';m.children[1].textContent=ko?'다시 열기':'Volver a abrir';m.style.display='grid';}
document.querySelector('#m button').onclick=function(){try{parent.postMessage(JSON.stringify({context:'yoolmi-video',event:'reopen',seconds:abs()}),'*');}catch(e){}document.getElementById('m').style.display='none';if(h){h.startLoad();}else{v.load();}};
if(window.Hls&&Hls.isSupported()){h=new Hls({maxBufferLength:40,maxMaxBufferLength:80,backBufferLength:30,capLevelToPlayerSize:true,abrEwmaDefaultEstimate:400000});
h.on(Hls.Events.ERROR,function(_,d){if(!d.fatal)return;if(d.type===Hls.ErrorTypes.MEDIA_ERROR&&fix++<3)h.recoverMediaError();else msg();});
h.attachMedia(v);}else v.addEventListener('error',msg);
function load(k){if(FULL&&!k)k=1;/* 무료 표: 전체 대신 첫 조각 */if(k===cur)return;var at=cur<0?pend:abs(),m=k?M[k-1]:null;live=false;cur=k;off=m?m.s:0;pend=at===null?null:(m?Math.min(Math.max(at,m.s),m.e-1):at);v.pause();var u=base+(m?'p'+m.p:'master')+'.m3u8';if(h)h.loadSource(u);else{v.src=u;v.load();}if(want)V.play();}
/* 조각 영상이 있으면 바깥 화면이 무엇을 볼지 알려 준 다음에 불러와요(헛되이 두 번 받지 않게). 1.5초 동안 말이 없으면 전체 */
if(M.length){ready=true;setTimeout(function(){ad.ready();},0);setTimeout(function(){if(cur<0)load(0);},1500);}else load(0);
/* 2026-12-28 율미: 조각을 볼 때는 그 조각만 하나의 영상처럼(시간 · 막대가 0부터 조각 길이까지). 부모 화면이 {method:'part',s,e}로 알려 줌. e가 0이면 원래 재생기 */
var P=null,D=document.documentElement,$=function(i){return document.getElementById(i);},drag=false,hd=0,I={p:'<svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.500z"/></svg>',s:'<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>',v:'<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9zM15 8.500a4.500 4.500 0 0 1 0 7v-2a2.500 2.500 0 0 0 0-3z"/></svg>',m:'<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9zM15 9.400 16.400 8 18.500 10.100 20.600 8 22 9.400 19.900 11.500 22 13.600 20.600 15 18.500 12.900 16.400 15 15 13.600 17.100 11.500z"/></svg>'};
function f(x){x=Math.max(0,Math.floor(x));return Math.floor(x/60)+':'+('0'+x%60).slice(-2);}
function show(){D.classList.remove('hide');clearTimeout(hd);hd=setTimeout(function(){if(P&&!v.paused&&!drag)D.classList.add('hide');},2800);}
function draw(){if(!P)return;var L=P.e-P.s,t=Math.min(L,Math.max(0,abs()-P.s));$('ct').textContent=f(t)+' / '+f(L);if(!drag)$('cr').value=Math.round(t/L*1000);$('cp').innerHTML=v.paused?I.p:I.s;$('cp').setAttribute('aria-label',v.paused?(ko?'재생':'Reproducir'):(ko?'멈춤':'Pausa'));$('cm').innerHTML=v.muted?I.m:I.v;$('cs').textContent=v.playbackRate+'×';}
function tog(){if(v.paused){if(P&&abs()>=P.e-.6)go(P.s);V.play();}else V.pause();}
window.addEventListener('message',function(e){if(e.source!==parent)return;var d;try{d=JSON.parse(e.data);}catch(x){return;}if(!d||d.context!=='yoolmi-video'||d.method!=='part')return;
P=d.e>d.s?{s:+d.s,e:+d.e}:null;var k=0;if(P)M.forEach(function(m,i){if(Math.abs(m.s-P.s)<1.6&&Math.abs(m.e-P.e)<1.6)k=i+1;});if(k)P={s:M[k-1].s,e:M[k-1].e};load(k);D.classList.toggle('pt',!!P);D.classList.remove('hide');v.controls=!P;draw();show();});
v.addEventListener('timeupdate',function(){if(P&&live&&abs()>=P.e-.1&&!v.paused)V.pause();draw();});['play','pause','volumechange','ratechange','seeked'].forEach(function(n){v.addEventListener(n,function(){draw();show();});});
v.addEventListener('click',function(e){if(!P)return;if(D.classList.contains('hide')&&matchMedia('(pointer:coarse)').matches){show();return;}tog();show();});document.addEventListener('mousemove',show);
$('cp').onclick=tog;$('cm').onclick=function(){v.muted=!v.muted;};$('cs').onclick=function(){var a=[1,1.25,1.5,.75];v.playbackRate=a[(a.indexOf(v.playbackRate)+1)%4];};
$('cr').setAttribute('aria-label',ko?'재생 위치':'Posición');$('cs').setAttribute('aria-label',ko?'빠르기':'Velocidad');$('cm').setAttribute('aria-label',ko?'소리':'Sonido');$('cf').setAttribute('aria-label',ko?'전체 화면':'Pantalla completa');
$('cr').oninput=function(){drag=true;show();if(P)$('ct').textContent=f(this.value/1000*(P.e-P.s))+' / '+f(P.e-P.s);};$('cr').onchange=function(){drag=false;if(P)go(P.s+Math.min(this.value/1000*(P.e-P.s),P.e-P.s-1));};
$('cf').onclick=function(){if(document.fullscreenElement){document.exitFullscreen();return;}var q=D.requestFullscreen||D.webkitRequestFullscreen;if(q)q.call(D);else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();};
document.addEventListener('keydown',function(e){if(!P||e.target.id==='cr')return;if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();tog();}else if(e.key==='ArrowRight')go(Math.min(P.e-1,abs()+5));else if(e.key==='ArrowLeft')go(Math.max(P.s,abs()-5));});
})();</script></html>`;
}

/* 교재: 학생 화면(다른 주소)이 fetch로 받으므로 우리 주소에만 CORS를 엶. 폰에 두고 다시 쓰는 일은 학생 화면이 함 */
async function book(env, req, t, key) {
  const o = req.headers.get('origin') || '', okO = (PARENTS + (env.DEV_PARENTS ? ' ' + env.DEV_PARENTS : '')).split(' ').includes(o);
  const wrap = r => { if (okO) r.headers.set('access-control-allow-origin', o); r.headers.set('vary', 'origin'); return r; };
  if (!BOOK.test(key)) return wrap(no(404, 'not found'));
  /* 넣기: 서버 함수 book-sync만(넣기 표 'bookput/…'는 서버만 만들 수 있음) */
  if (req.method === 'PUT') {
    if (!await ticketOk(env, t, key.replace(/^book\//, 'bookput/'))) return no(403, 'closed');
    const b = await req.arrayBuffer();
    if (b.byteLength > 40e6 || new TextDecoder().decode(b.slice(0, 5)) !== '%PDF-') return no(415, 'pdf only');
    const o = await env.BUCKET.put(key, b, { httpMetadata: { contentType: 'application/pdf' } });
    return new Response(JSON.stringify({ size: o.size }), { headers: { 'content-type': 'application/json' } });
  }
  if (!await ticketOk(env, t, key)) return wrap(no(403, 'closed'));
  const f = await env.BUCKET.get(key);
  if (!f) return wrap(no(404, 'not found'));
  return wrap(new Response(req.method === 'HEAD' ? null : f.body, { headers: { 'content-type': 'application/pdf', 'content-length': String(f.size), 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex' } }));
}

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url), p = u.pathname.split('/').slice(1);
    if (req.method !== 'GET' && req.method !== 'HEAD' && !(req.method === 'PUT' && p[0] === 'b')) return no(405, 'method');
    try {
      if (p[0] === '_lib' && p.length === 2 && FILE.test(p[1])) return await file(env, ctx, req, '_lib/' + p[1], true);
      if (p[0] === 'e' && p.length === 2) {
        const t = u.searchParams.get('t') || '';
        const tk = await ticketOk(env, t, p[1]);
        if (!tk) return no(403, 'closed');
        const mo = await env.BUCKET.get(p[1] + '/meta.json');
        if (!mo) return no(404, 'not found');
        const meta = await mo.json(); meta.subs = (meta.subs || []).filter(x => /^(ko|es)$/.test(x));
        if (tk.part) { meta.full = Math.max(+meta.duration || 0, ...(meta.parts || []).map(x => +x.e)); meta.parts = (meta.parts || []).filter(x => (x.p | 0) >= 1 && (x.p | 0) <= tk.part); if (!meta.parts.length) return no(403, 'closed'); }
        return new Response(page(p[1], t, meta), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'origin', 'x-content-type-options': 'nosniff',
          'content-security-policy': "default-src 'self' blob: data:; script-src 'self' 'unsafe-inline' blob:; style-src 'unsafe-inline'; worker-src blob:; frame-ancestors " + PARENTS + (env.DEV_PARENTS ? ' ' + env.DEV_PARENTS : '') } });
      }
      if (p[0] === 'b' && p.length === 4) return await book(env, req, p[1], 'book/' + p[2] + '/' + p[3]);
      if (p[0] === 'v' && (p.length === 4 || p.length === 5)) {
        const f = p.slice(3).join('/');
        if (!FILE.test(f) || f.includes('..')) return no(404, 'not found');
        const tk = await ticketOk(env, p[1], p[2]);
        if (!tk || !partOk(tk.part, f)) return no(403, 'closed');
        return await file(env, ctx, req, p[2] + '/' + f, false);
      }
      return no(404, 'not found');
    } catch (e) { console.error(e && e.message); return no(503, 'try again'); }
  }
};
