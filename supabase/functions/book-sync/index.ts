// 교재를 Supabase 보관함(textbooks) → Cloudflare R2(book/)로 옮겨요 (2026-12-30 사장님). 원본은 지우지 않아요.
// 부르는 사람: 관리자(로그인 토큰) 또는 서버 자신(x-recon-secret, Vault 비밀값). 몸: {"paths":["LH/…pdf"]}, 비우면 지금 강의에 연결된 교재 모두.
const URL_ = Deno.env.get("SUPABASE_URL")!, SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });
const H = { apikey: SRK, Authorization: "Bearer " + SRK };
async function rpc(fn: string, args: Record<string, unknown>, token = SRK) {
  const r = await fetch(URL_ + "/rest/v1/rpc/" + fn, { method: "POST", headers: { apikey: token === SRK ? SRK : (ANON || SRK), Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: JSON.stringify(args) });
  const t = await r.text();
  if (!r.ok) throw new Error(fn + " " + r.status);
  return t ? JSON.parse(t) : null;
}
Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ ok: false, why: "method" }, 405);
  const secret = req.headers.get("x-recon-secret") ?? "", token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  let allowed = false;
  if (secret) allowed = (await rpc("recon_secret_ok", { p: secret }).catch(() => false)) === true;
  if (!allowed && token && token !== ANON) allowed = (await rpc("is_admin", {}, token).catch(() => false)) === true;
  if (!allowed) return json({ ok: false, why: "not_allowed" }, 403);
  let b: any = {}; try { b = await req.json(); } catch { /* 빈 몸 */ }
  let paths: string[] = Array.isArray(b.paths) ? b.paths.map(String) : [];
  if (!paths.length) {
    const r = await fetch(URL_ + "/rest/v1/web_lessons?select=pdf_path&pdf_path=not.is.null", { headers: H });
    paths = (await r.json()).map((x: any) => x.pdf_path);
  }
  const out: Record<string, unknown> = {};
  for (const p of paths.slice(0, 24)) {
    try {
      if (!/^(LH|SS|GE)\/[A-Za-z0-9-]{1,60}\.pdf$/.test(p)) { out[p] = "bad_name"; continue; }
      const f = await fetch(URL_ + "/storage/v1/object/textbooks/" + p, { headers: H });
      if (!f.ok) { out[p] = "storage " + f.status; continue; }
      const buf = await f.arrayBuffer(), u = await rpc("web_book_put", { p_path: p });
      if (!u) { out[p] = "setup"; continue; }
      const r = await fetch(u, { method: "PUT", body: buf, headers: { "content-type": "application/pdf" } });
      out[p] = r.ok ? { bytes: buf.byteLength, r2: (await r.json()).size } : "r2 " + r.status;
    } catch (e) { out[p] = String(e).slice(0, 80); }
  }
  return json({ ok: Object.values(out).every((x: any) => x && x.bytes && x.bytes === x.r2), files: out });
});
