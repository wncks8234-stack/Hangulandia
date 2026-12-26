// 관리자 복구 버튼 (2026-12-24, 율미 승인 · ChatGPT 검토 반영)
// 사장님은 버튼만 누르고, 판단은 서버가 Paddle에 직접 물어보고 해요.
//  - check : 결제 번호(txn_…)로 Paddle 상태와 우리 기록을 나란히 보여 줘요. 바꾸는 건 없어요.
//  - grant : Paddle에서 결제가 끝난 게 맞으면, 빠진 수강권을 열어요 (pay_grant / pay_gift). 이미 열려 있으면 그대로.
//  - revoke: Paddle에서 환불 · 차지백이 승인된 게 맞으면, 남은 수강권을 닫아요 (pay_refund).
// 같은 버튼을 두 번 눌러도 한 번만 처리돼요 (이벤트 번호 'repair:' + txn).
// Paddle API 키는 Supabase Vault에만 있어요: paddle_api_key (실제), paddle_api_key_sandbox (테스트).
const URL_ = Deno.env.get("SUPABASE_URL")!;
const SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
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
const money = (v: unknown, cur: string) => (ZERO_DEC.has(cur) ? Number(v ?? 0) : Number(v ?? 0) / 100);
const BASE: Record<string, string> = { live: "https://api.paddle.com", sandbox: "https://sandbox-api.paddle.com" };

const isFull = (a: any) => a.type === "full" || ((a.items ?? []).length > 0 && a.items.every((i: any) => i?.type === "full"));
const refunded = (list: any[]) => (list ?? []).find((a: any) => a.status === "approved" &&
  (a.action === "chargeback" || a.action === "chargeback_warning" || (a.action === "refund" && isFull(a))));

async function paddle(env: string, path: string) {
  const key = await rpc("ops_paddle_key", { p_env: env });
  if (!key) return { noKey: true } as const;
  const r = await fetch(BASE[env] + path, { headers: { Authorization: "Bearer " + key } });
  const t = await r.text();
  if (!r.ok) return { err: r.status, body: t.slice(0, 200) } as const;
  return { data: JSON.parse(t).data } as const;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ ok: false, why: "method" }, 405);
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return json({ ok: false, why: "login" }, 401);
  let me: string | null = null;
  try {
    const ok = await rpc("is_admin", {}, token);
    if (ok !== true) return json({ ok: false, why: "admin_only" }, 403);
    const u = await fetch(URL_ + "/auth/v1/user", { headers: { apikey: ANON || SRK, Authorization: "Bearer " + token } });
    me = u.ok ? (await u.json()).id ?? null : null;
  } catch { return json({ ok: false, why: "admin_only" }, 403); }

  let b: any = {};
  try { b = await req.json(); } catch { /* 빈 몸 */ }
  const action = String(b.action ?? "check");
  const txn = String(b.txn ?? "").trim();
  if (!/^txn_[a-z0-9]{10,40}$/i.test(txn)) return json({ ok: false, why: "bad_txn" });

  try {
    const state = await rpc("admin_repair_state", { p_txn: txn });
    const seen = (state?.events ?? []).map((e: any) => e.env).filter(Boolean);
    const envs = [...new Set([...(b.env ? [String(b.env)] : []), ...seen, "live", "sandbox"])].filter((e) => BASE[e]);

    let env = "", tx: any = null, noKey = 0;
    for (const e of envs) {
      const r = await paddle(e, "/transactions/" + encodeURIComponent(txn));
      if ("noKey" in r) { noKey++; continue; }
      if ("data" in r) { env = e; tx = r.data; break; }
    }
    if (!tx) return json({ ok: false, why: noKey === envs.length ? "no_key" : "not_found", state });

    const paid = tx.status === "completed" || tx.status === "paid";
    const cur = tx.currency_code ?? "USD";
    const price = tx.items?.[0]?.price?.id ?? tx.items?.[0]?.price_id ?? null;
    const view = { env, status: tx.status, paid, user: tx.custom_data?.user_id ?? null, level: tx.custom_data?.level ?? null,
      gift: !!tx.custom_data?.gift_to, amount: money(tx.details?.totals?.grand_total, cur), currency: cur };

    if (action === "check") return json({ ok: true, paddle: view, state });

    if (action === "grant") {
      if (!paid) return json({ ok: false, why: "not_paid", paddle: view, state });
      if (state?.purchase?.status === "active" || state?.gift) return json({ ok: true, done: "already", paddle: view, state });
      // 이미 돈을 돌려준 거래는 다시 열지 않아요 (Paddle은 환불 뒤에도 거래 상태가 '완료'예요)
      const ra = await paddle(env, "/adjustments?transaction_id=" + encodeURIComponent(txn));
      if (!("data" in ra)) return json({ ok: false, why: "paddle_error", state });
      if (refunded(ra.data)) return json({ ok: false, why: "refunded", paddle: view, state });
      const common = { p_event_id: "repair:" + txn + ":" + Date.now().toString(36), p_event_type: "transaction.completed", p_env: env, p_txn: txn };
      const out = tx.custom_data?.gift_to
        ? await rpc("pay_gift", { ...common, p_buyer: view.user, p_to_email: String(tx.custom_data.gift_to), p_price: price,
            p_amount: view.amount, p_currency: cur, p_country: tx.address?.country_code ?? null, p_payload: { repair: true, by: me } })
        : await rpc("pay_grant", { ...common, p_user: view.user, p_price: price,
            p_amount: view.amount, p_currency: cur, p_country: tx.address?.country_code ?? null, p_payload: { repair: true, by: me } });
      await rpc("ops_log", { p_admin: me, p_action: "repair_grant", p_detail: { txn, env, out } }).catch(() => {});
      return json({ ok: !!out?.ok, done: "grant", out, paddle: view, state: await rpc("admin_repair_state", { p_txn: txn }) });
    }

    if (action === "revoke") {
      const r = await paddle(env, "/adjustments?transaction_id=" + encodeURIComponent(txn));
      if ("noKey" in r) return json({ ok: false, why: "no_key", state });
      if (!("data" in r)) return json({ ok: false, why: "paddle_error", state });
      const adj = refunded(r.data ?? []);
      if (!adj) return json({ ok: false, why: "no_refund", paddle: view, state });
      const waiting = state?.gift?.status === "waiting"; // 받는 사람이 아직 안 들어온 선물도 닫아요
      if (!waiting && (!state?.purchase || state.purchase.status !== "active")) return json({ ok: true, done: "already", paddle: view, state });
      const out = await rpc("pay_refund", { p_event_id: "repair-refund:" + txn + ":" + Date.now().toString(36), p_event_type: "adjustment.updated", p_env: env, p_txn: txn,
        p_payload: { repair: true, by: me, adjustment: adj.id, action: adj.action } });
      await rpc("ops_log", { p_admin: me, p_action: "repair_revoke", p_detail: { txn, env, out } }).catch(() => {});
      return json({ ok: !!out?.ok, done: "revoke", out, paddle: view, state: await rpc("admin_repair_state", { p_txn: txn }) });
    }
    return json({ ok: false, why: "action" });
  } catch (e) {
    console.error("repair", String(e));
    return json({ ok: false, why: "server" }, 500);
  }
});
