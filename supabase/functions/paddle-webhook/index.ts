// Paddle 결제 알림 받기 (2026-12-23)
// - Paddle-Signature(ts, h1)를 비밀값으로 다시 계산해 맞을 때만 처리해요.
// - 비밀값은 Supabase 설정(Edge Function Secrets)에만 둬요:
//   PADDLE_WEBHOOK_SECRET (실제), PADDLE_WEBHOOK_SECRET_SANDBOX (테스트)
// - 결제 완료(transaction.completed) → pay_grant (선물이면 pay_gift), 환불·차지백 승인(adjustment.*) → pay_refund
// - 2026-12-23: 결제 완료 때 먼저 결제표(ticket)를 확인해요(pay_ticket_check). 맞지 않으면 레벨을 열지 않고 pay_block으로 남겨요.
// - 2026-12-31 11:36 사장님: 실제(live) 결제 · 환불 알림은 서명이 맞아도 Paddle에 직접 다시 물어보고, Paddle이 답한 내용으로만 처리해요.
//   알림 비밀 키가 새어도 가짜 알림으로 레벨을 열거나 닫을 수 없어요. 물어볼 키 = Vault paddle_api_key(거래 · 조정 읽기, 만료 2027-12-31).
//   Paddle이 답을 못 하면 500 → Paddle이 3일 동안 다시 보내요.
const URL_ = Deno.env.get("SUPABASE_URL")!;
const SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SECRETS: [string, string | undefined][] = [
  ["live", Deno.env.get("PADDLE_WEBHOOK_SECRET")],
  ["sandbox", Deno.env.get("PADDLE_WEBHOOK_SECRET_SANDBOX")],
];
const enc = new TextEncoder();

async function hmacHex(secret: string, msg: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(msg));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
async function which(header: string, body: string): Promise<string | null> {
  const parts = Object.fromEntries(header.split(";").map((p) => p.split("=", 2) as [string, string]));
  const ts = parts["ts"], h1s = header.split(";").filter((p) => p.startsWith("h1=")).map((p) => p.slice(3));
  if (!ts || !h1s.length) return null;
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 3600) return null; // 1시간 넘은 알림은 거절
  for (const [env, s] of SECRETS) {
    if (!s) continue;
    const want = await hmacHex(s, ts + ":" + body);
    if (h1s.some((h) => same(h, want))) return env;
  }
  return null;
}
async function rpc(fn: string, args: Record<string, unknown>) {
  const r = await fetch(URL_ + "/rest/v1/rpc/" + fn, {
    method: "POST",
    headers: { apikey: SRK, Authorization: "Bearer " + SRK, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(fn + " " + r.status + " " + t);
  return t;
}
// 돈 금액: Paddle은 가장 작은 단위 문자열("2900")로 보내요
// 소수점 없는 돈만 (Paddle 지원 통화 표, 2026-12-27 확인). COP · HUF는 소수 두 자리라 넣으면 금액이 100배로 적혀요.
const ZERO_DEC = new Set(["JPY", "KRW", "CLP", "VND", "ISK"]);
function money(v: unknown, cur: string) {
  const n = Number(v ?? 0);
  return ZERO_DEC.has(cur) ? n : n / 100;
}
// Paddle에 직접 물어보기. 없는 거래면 null, 답을 못 받으면 오류(→ 500, 다시 보냄)
const API = "https://api.paddle.com";
async function askPaddle(path: string) {
  const key = JSON.parse((await rpc("ops_paddle_key", { p_env: "live" })) || "null");
  if (!key) throw new Error("paddle_api_key 없음");
  const r = await fetch(API + path, { headers: { Authorization: "Bearer " + key }, signal: AbortSignal.timeout(8000) });
  if (r.status === 404 || r.status === 400) return null;
  if (!r.ok) throw new Error("paddle " + r.status);
  return (await r.json()).data ?? null;
}
async function realTxn(d: any) {
  if (!/^txn_[a-z0-9]{8,40}$/.test(String(d.id ?? ""))) return null;
  const t = await askPaddle("/transactions/" + d.id);
  return t && t.id === d.id && t.status === "completed" ? { ...t, address: t.address ?? d.address } : null;
}
async function realAdj(d: any) {
  if (!/^adj_[a-z0-9]{8,40}$/.test(String(d.id ?? ""))) return null;
  const l = await askPaddle("/adjustments?id=" + d.id);
  const a = Array.isArray(l) ? l.find((x: any) => x.id === d.id) : null;
  return a && a.status === "approved" ? a : null;
}
// 저장은 필요한 것만 (이메일·주소·카드 정보는 저장하지 않아요)
// 2026-12-24 율미 승인: 결제 관리 창에 보일 카드 종류와 끝 4자리만 짧게 만들어요 ("Visa ···4242", "PayPal").
// 카드 번호 전체, 유효기간, 이름은 쓰지 않아요.
function cardLabel(d: any): string | null {
  const pays = Array.isArray(d.payments) ? d.payments : [];
  const p = pays.find((x: any) => x?.status === "captured") ?? pays[0];
  const m = p?.method_details;
  if (!m?.type) return null;
  const NAMES: Record<string, string> = { paypal: "PayPal", apple_pay: "Apple Pay", google_pay: "Google Pay", alipay: "Alipay", ideal: "iDEAL", bancontact: "Bancontact" };
  if (m.type === "card" && m.card) {
    const b = String(m.card.type ?? "").replace(/_/g, " ");
    const brand = b === "american express" ? "Amex" : b ? b.charAt(0).toUpperCase() + b.slice(1) : "Card";
    const l4 = /^\d{4}$/.test(String(m.card.last4 ?? "")) ? " ···" + m.card.last4 : "";
    return (brand + l4).slice(0, 40);
  }
  return NAMES[m.type] ?? null;
}
async function saveCard(d: any) {
  const c = cardLabel(d);
  if (c && d.id) { try { await rpc("pay_set_card", { p_txn: d.id, p_card: c }); } catch (e) { console.error("card", String(e)); } }
}

// 전액 환불인지: 부가세 돌려받기나 일부 금액만 돌려준 것은 수강권을 닫지 않아요 (우리 주문은 상품이 늘 하나)
function isFull(d: any) {
  if (d.type === "full") return true;
  const it = Array.isArray(d.items) ? d.items : [];
  return it.length > 0 && it.every((i: any) => i?.type === "full");
}
const REVOKE = new Set(["refund", "chargeback", "chargeback_warning"]); // 경고 단계에서도 돈은 이미 돌아가요
const LOOK = new Set(["chargeback_reverse", "chargeback_warning_reverse"]); // 돈이 다시 들어옴 → 사람이 보고 다시 열어요

function slim(ev: any) {
  const d = ev.data ?? {};
  return {
    event_type: ev.event_type, occurred_at: ev.occurred_at, id: d.id, status: d.status, action: d.action, adj_type: d.type,
    transaction_id: d.transaction_id, origin: d.origin, currency_code: d.currency_code,
    totals: d.details?.totals ? { grand_total: d.details.totals.grand_total, tax: d.details.totals.tax } : undefined,
    items: (d.items ?? []).map((i: any) => ({ price_id: i.price?.id ?? i.price_id, quantity: i.quantity })),
    custom_data: d.custom_data ? { level: d.custom_data.level, gift: !!d.custom_data.gift_to } : undefined,
  };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("ok");
  const body = await req.text();
  const env = await which(req.headers.get("paddle-signature") ?? "", body);
  if (!env) return new Response("bad signature", { status: 401 });
  let ev: any;
  try { ev = JSON.parse(body); } catch { return new Response("bad json", { status: 400 }); }
  const type: string = ev.event_type ?? "";
  const id: string = ev.event_id ?? ev.notification_id ?? crypto.randomUUID();
  let d = ev.data ?? {};
  try {
    const isAdj = (type === "adjustment.created" || type === "adjustment.updated") && d.status === "approved";
    if (env === "live" && (type === "transaction.completed" || isAdj)) {
      const real = isAdj ? await realAdj(d) : await realTxn(d);
      if (!real) { console.error("Paddle에 없는 알림", type, String(d.id).slice(0, 40)); return new Response("not confirmed", { status: 409 }); }
      d = real; ev = { ...ev, data: real };
    }
    if (type === "transaction.completed") {
      const cur = d.currency_code ?? "USD";
      const price = d.items?.[0]?.price?.id ?? d.items?.[0]?.price_id ?? null;
      const chk = JSON.parse(await rpc("pay_ticket_check", {
        p_env: env, p_txn: d.id, p_user: d.custom_data?.user_id ?? null, p_price: price,
        p_ticket: d.custom_data?.ticket ?? null, p_gift_to: d.custom_data?.gift_to ?? null,
      }));
      if (!chk?.ok) {
        const out = await rpc("pay_block", {
          p_event_id: id, p_event_type: type, p_env: env, p_txn: d.id,
          p_user: d.custom_data?.user_id ?? null, p_why: String(chk?.why ?? "no_ticket"), p_payload: slim(ev),
        });
        return new Response(out, { headers: { "Content-Type": "application/json" } });
      }
      if (d.custom_data?.gift_to) {
        // 선물: 사는 사람(user_id)이 결제하고, 받는 사람 메일(gift_to) 앞으로 열어요
        const out = await rpc("pay_gift", {
          p_event_id: id, p_event_type: type, p_env: env, p_txn: d.id,
          p_buyer: d.custom_data?.user_id ?? null, p_to_email: String(d.custom_data.gift_to),
          p_price: d.items?.[0]?.price?.id ?? d.items?.[0]?.price_id ?? null,
          p_amount: money(d.details?.totals?.grand_total, cur), p_currency: cur,
          p_country: d.address?.country_code ?? null, p_payload: slim(ev),
        });
        await saveCard(d);
        return new Response(out, { headers: { "Content-Type": "application/json" } });
      }
      const out = await rpc("pay_grant", {
        p_event_id: id, p_event_type: type, p_env: env, p_txn: d.id,
        p_user: d.custom_data?.user_id ?? null,
        p_price: d.items?.[0]?.price?.id ?? d.items?.[0]?.price_id ?? null,
        p_amount: money(d.details?.totals?.grand_total, cur), p_currency: cur,
        p_country: d.address?.country_code ?? null, p_payload: slim(ev),
      });
      await saveCard(d);
      return new Response(out, { headers: { "Content-Type": "application/json" } });
    }
    if (isAdj && (REVOKE.has(d.action) || LOOK.has(d.action))) {
      const args = { p_event_id: id, p_event_type: type, p_env: env, p_txn: d.transaction_id, p_payload: slim(ev) };
      if (LOOK.has(d.action) || (d.action === "refund" && !isFull(d))) {
        await rpc("pay_flag", args);
        return new Response("flagged");
      }
      const out = await rpc("pay_refund", args);
      return new Response(out, { headers: { "Content-Type": "application/json" } });
    }
    await rpc("pay_note", { p_event_id: id, p_event_type: type, p_env: env, p_txn: d.id ?? d.transaction_id ?? null, p_payload: slim(ev) });
    return new Response("noted");
  } catch (e) {
    console.error(String(e));
    return new Response("error", { status: 500 }); // Paddle이 다시 보내요
  }
});
