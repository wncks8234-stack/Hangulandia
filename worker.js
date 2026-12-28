/* 소리와 영상을 조각(Range)으로 줌. 아이폰은 조각으로 받지 못하면 재생하지 않음. 나머지 파일은 이 코드를 거치지 않음(무료) */
export default {
  async fetch(req, env) {
    const r = await env.ASSETS.fetch(new Request(req.url, { headers: { 'If-None-Match': req.headers.get('If-None-Match') || '' } }));
    const h = new Headers(r.headers); h.set('Accept-Ranges', 'bytes');
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('Range') || '');
    if (r.status !== 200 || !m || (!m[1] && !m[2])) return new Response(req.method === 'HEAD' ? null : r.body, { status: r.status, headers: h });
    const b = await r.arrayBuffer(), n = b.byteLength;
    const s = m[1] ? +m[1] : Math.max(0, n - +m[2]), e = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
    if (s >= n || s > e) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${n}` } });
    h.set('Content-Range', `bytes ${s}-${e}/${n}`); h.set('Content-Length', String(e - s + 1)); h.delete('ETag');
    return new Response(req.method === 'HEAD' ? null : b.slice(s, e + 1), { status: 206, headers: h });
  },
};
