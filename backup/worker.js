/* 전체 백업 문지기 (Cloudflare Worker yoolmi-backup). 비공개 R2 버킷 yoolmi-backup에 넣기만 해요. 읽기 · 목록 · 지우기 길은 없어요.
   PUT /put/<표>/full/<날짜>/r<번호>/<파일>   표는 서버(backup_begin)가 10분짜리로 만들고 backup_ticket_ok가 확인. 비밀 키는 어디에도 없음.
   30일 지난 파일은 버킷의 수명 규칙이 지움. */
const PATH = /^\/put\/([0-9a-f]{48})\/(full\/\d{4}-\d\d-\d\d\/r\d{1,9}\/(?:part-\d{4}\.ndjson\.gz|manifest\.json))$/;
const SB_URL = 'https://ycjnjjcmnxwsgclllzch.supabase.co', SB_KEY = 'sb_publishable_e3pnBpIximPrgJNMuiTjOg_QTMkgUlM'; // 누구나 봐도 되는 공개 키
const no = (s, m) => new Response(m, { status: s, headers: { 'cache-control': 'no-store' } });
export default {
  async fetch(req, env) {
    const m = PATH.exec(new URL(req.url).pathname);
    if (!m || req.method !== 'PUT') return no(404, 'not found');
    if (+(req.headers.get('content-length') || 0) > 30e6) return no(413, 'too big');
    const r = await fetch(SB_URL + '/rest/v1/rpc/backup_ticket_ok', { method: 'POST', headers: { apikey: SB_KEY, 'content-type': 'application/json' }, body: JSON.stringify({ p_ticket: m[1], p_key: m[2] }) });
    if (!r.ok) return no(503, 'check ' + r.status);
    if ((await r.json()) !== true) return no(403, 'ticket');
    const sha = req.headers.get('x-sha256') || '';
    if (!/^[0-9a-f]{64}$/.test(sha)) return no(400, 'sha');
    const body = await req.arrayBuffer();
    if (body.byteLength > 30e6) return no(413, 'too big');
    let o; try { o = await env.BUCKET.put(m[2], body, { sha256: sha, onlyIf: { etagDoesNotMatch: '*' } }); } catch (e) { return no(400, 'put ' + String(e && e.message).slice(0, 60)); } // 내용이 sha와 다르면 R2가 거절
    if (!o) return no(409, 'exists');
    const h = await env.BUCKET.head(m[2]), got = h && h.checksums && h.checksums.sha256;
    return Response.json({ size: h ? h.size : 0, sha256: got ? [...new Uint8Array(got)].map(x => x.toString(16).padStart(2, '0')).join('') : '' });
  }
};
