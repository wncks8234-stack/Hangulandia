// 매일 Paddle 대조 (2026-12-25, 율미 승인)
// Paddle에 직접 물어서 최근 결제 · 환불 목록을 받아 오고, 우리 서버 기록(pay_recon_apply)과 맞춰 봐요. 고치지는 않고 표시만 해요.
//  - 누가 부르나: 매일 새벽 pg_cron(x-recon-secret, Vault 비밀값) 또는 관리자(로그인 토큰)
//  - 받아 오는 것: 최근 10일 거래(transactions), 최근 승인 환불 · 차지백(adjustments)
//  - 학생 이메일 · 주소는 저장하지 않아요. 금액 · 세금 · 수수료 · 율미 몫 · 나라 코드만.
// Paddle API 키는 Vault에만 있어요: paddle_api_key (실제), paddle_api_key_sandbox (테스트).
const URL_ = Deno.env.get("SUPABASE_URL")!;
const SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-recon-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });

async function rpc(fn: string, args: Record<string, unknown>, token = SRK) {
  const r = await fetch(URL_ + "/rest/v1/rpc/" + fn, {
    method: "POST",
    headers: { apikey: token === SRK ? SRK : (ANON || SRK), Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(fn + " " + r.status + " " + t.slice(0, 200));
  return t ? JSON.parse(t) : null;
}
// 소수점 없는 돈만 (Paddle 지원 통화 표, 2026-12-27 확인). COP · HUF는 소수 두 자리라 넣으면 금액이 100배로 적혀요.
const ZERO_DEC = new Set(["JPY", "KRW", "CLP", "VND", "ISK"]);
const money = (v: unknown, cur: string) => (v == null ? null : ZERO_DEC.has(cur) ? Number(v) : Number(v) / 100);
const BASE: Record<string, string> = { live: "https://api.paddle.com", sandbox: "https://sandbox-api.paddle.com" };

// 여러 쪽으로 나뉜 목록을 끝까지 (최대 10쪽 = 2,000건)
async function list(env: string, key: string, path: string) {
  const out: any[] = [];
  let url: string | null = BASE[env] + path;
  for (let i = 0; url && i < 10; i++) {
    const r = await fetch(url, { headers: { Authorization: "Bearer " + key } });
    const t = await r.text();
    if (!r.ok) throw new Error("paddle " + r.status + " " + t.slice(0, 160));
    const j = JSON.parse(t);
    out.push(...(j.data ?? []));
    url = j.meta?.pagination?.has_more ? j.meta.pagination.next : null;
  }
  return out;
}

async function runEnv(env: string) {
  const key = await rpc("ops_paddle_key", { p_env: env });
  if (!key) return { env, skipped: "no_key" };
  try {
    const from = new Date(Date.now() - 10 * 86400e3).toISOString();
    const txs = await list(env, key, "/transactions?status=completed,paid,billed&per_page=200&order_by=billed_at[DESC]&billed_at[GTE]=" + encodeURIComponent(from));
    const rows = txs.map((tx: any) => {
      const cur = tx.currency_code ?? "USD";
      const pt = tx.details?.payout_totals ?? {};
      const pcur = pt.currency_code ?? cur;
      return {
        txn: tx.id, status: tx.status,
        user: tx.custom_data?.user_id ?? null, level: tx.custom_data?.level ?? null,
        price: tx.items?.[0]?.price?.id ?? tx.items?.[0]?.price_id ?? null,
        currency: cur, grand_total: money(tx.details?.totals?.grand_total, cur),
        pcur, p_total: money(pt.total, pcur), p_tax: money(pt.tax, pcur), p_fee: money(pt.fee, pcur), p_earnings: money(pt.earnings, pcur),
        country: tx.address?.country_code ?? null, billed_at: tx.billed_at ?? tx.created_at ?? null,
      };
    });
    const adjs = (await list(env, key, "/adjustments?status=approved&per_page=200&order_by=id[DESC]"))
      .filter((a: any) => ["refund", "chargeback", "chargeback_warning"].includes(a.action))
      .slice(0, 400)
      .map((a: any) => {
        const full = a.action !== "refund" || a.type === "full" || ((a.items ?? []).length > 0 && a.items.every((i: any) => i?.type === "full"));
        return { txn: a.transaction_id, action: a.action === "chargeback_warning" ? "chargeback" : full ? a.action : "partial_refund",
          amount: money(a.totals?.total, a.currency_code ?? "USD") };
      });
    const out = await rpc("pay_recon_apply", { p_env: env, p_txns: rows, p_adjs: adjs, p_err: null });
    return { env, ...out };
  } catch (e) {
    await rpc("pay_recon_apply", { p_env: env, p_txns: [], p_adjs: [], p_err: String(e) }).catch(() => {});
    return { env, ok: false, why: "paddle_error" };
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ ok: false, why: "method" }, 405);
  // 누가 불렀는지: 자동 실행(비밀값) 또는 관리자
  const secret = req.headers.get("x-recon-secret") ?? "";
  let allowed = false;
  if (secret) allowed = (await rpc("recon_secret_ok", { p: secret }).catch(() => false)) === true;
  if (!allowed) {
    const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
    if (token && token !== ANON) allowed = (await rpc("is_admin", {}, token).catch(() => false)) === true;
  }
  if (!allowed) return json({ ok: false, why: "not_allowed" }, 403);

  const results = [];
  for (const env of ["live", "sandbox"]) results.push(await runEnv(env));
  return json({ ok: true, results });
});
