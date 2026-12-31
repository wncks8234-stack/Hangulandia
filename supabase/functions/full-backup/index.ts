// 서버 전체를 Cloudflare R2(비공개 버킷 yoolmi-backup)에 매일 담아요 (2026-12-31 11:13 사장님).
// 부르는 사람: 서버 자신만(x-recon-secret, Vault 비밀값). 몸: {} = 새로 시작, {"run": 번호} = 이어서.
// 한 번에 조금씩만 하고 스스로 다시 불러요(무료 요금제의 계산 시간 한도). 되살리기는 backup/README.md.
const URL_ = Deno.env.get("SUPABASE_URL")!, SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const GATE = "https://yoolmi-backup.wncks8234.workers.dev"; // 넣기만 되는 문지기(backup/worker.js)
const RAW = 12_000_000, TIME = 60_000; // 한 번에 읽을 글자 수 · 시간
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });
async function rpc(fn: string, args: Record<string, unknown>) {
  const r = await fetch(URL_ + "/rest/v1/rpc/" + fn, { method: "POST", headers: { apikey: SRK, Authorization: "Bearer " + SRK, "Content-Type": "application/json" }, body: JSON.stringify(args) });
  const t = await r.text();
  if (!r.ok) throw new Error(fn + " " + r.status + " " + t.slice(0, 120));
  return t ? JSON.parse(t) : null;
}
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
async function put(ticket: string, key: string, body: Uint8Array) {
  const sha = hex(await crypto.subtle.digest("SHA-256", body));
  const r = await fetch(`${GATE}/put/${ticket}/${key}`, { method: "PUT", body, headers: { "x-sha256": sha } });
  if (!r.ok) throw new Error("gate " + r.status + " " + (await r.text()).slice(0, 80));
  const got = await r.json();
  if (got.size !== body.byteLength || got.sha256 !== sha) throw new Error("넣은 것과 다름 " + key);
  return { name: key.split("/").pop(), bytes: body.byteLength, sha256: sha };
}
Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ ok: false, why: "method" }, 405);
  const secret = req.headers.get("x-recon-secret") ?? "";
  if (!secret || (await rpc("recon_secret_ok", { p: secret }).catch(() => false)) !== true) return json({ ok: false, why: "not_allowed" }, 403);
  let run: number | null = null;
  try { const b = await req.json(); run = Number.isInteger(b?.run) ? b.run : null; } catch { /* 빈 몸 */ }
  try {
    const s = await rpc("backup_begin", { p_run: run });
    if (!s) return json({ ok: false, why: "no_run" }, 409);
    run = s.run;
    let { tbl, off, parts: n } = s, raw = 0, done = false; const t0 = Date.now();
    while (!done && raw < RAW && Date.now() - t0 < TIME) {
      const p = await rpc("backup_page", { p_tbl: tbl, p_off: off });
      n++; raw += p.text.length;
      const gz = new Uint8Array(await new Response(new Blob([p.text]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer());
      const part = await put(s.ticket, `${s.dir}/part-${String(n).padStart(4, "0")}.ndjson.gz`, gz);
      await rpc("backup_part", { p_run: run, p_part: part, p_counts: p.counts, p_tbl: p.tbl, p_off: p.off });
      ({ tbl, off, done } = p);
    }
    if (!done) { await rpc("backup_kick", { p_run: run }); return json({ ok: true, run, more: true, parts: n }); }
    await put(s.ticket, `${s.dir}/manifest.json`, new TextEncoder().encode(JSON.stringify(await rpc("backup_state", { p_run: run }), null, 1)));
    return json({ ok: await rpc("backup_finish", { p_run: run }), run, parts: n });
  } catch (e) {
    const why = String((e as Error)?.message ?? e).slice(0, 200);
    if (run) await rpc("backup_finish", { p_run: run, p_err: why }).catch(() => {});
    return json({ ok: false, run, why }, 500);
  }
});
