// Hotmart 결제 알림 받기 (2026-12-30, OXXO · 계좌이체). 아직 서버에 안 올림
// - 머리글 X-HOTMART-HOTTOK이 우리 비밀값(HOTMART_HOTTOK, Edge Function Secrets)과 같을 때만 처리해요. 비밀값이 없으면 모두 거절.
// - 누가 샀는지는 결제 주소에 붙인 짧은 번호(sck · xcod)로 알아요. 처리는 모두 서버 함수 pay_hotmart_event.
// - 이메일 · 이름 · 주소 · 전화번호는 저장하지 않아요(메일은 학생을 찾는 데만 쓰고 버림).
const URL_ = Deno.env.get("SUPABASE_URL")!, SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, TOK = Deno.env.get("HOTMART_HOTTOK") ?? "";
const enc = new TextEncoder();
async function same(a: string, b: string) {
  const [x, y] = (await Promise.all([a, b].map((s) => crypto.subtle.digest("SHA-256", enc.encode(s))))).map((d) => new Uint8Array(d));
  let d = 0; for (let i = 0; i < 32; i++) d |= x[i] ^ y[i];
  return d === 0;
}
const str = (v: unknown, n: number) => (v === undefined || v === null || v === "" ? null : String(v).slice(0, n));
Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("ok");
  if (TOK.length < 16 || !(await same(req.headers.get("x-hotmart-hottok") ?? "", TOK))) return new Response("bad token", { status: 401 });
  const raw = await req.text();
  if (raw.length > 200000) return new Response("too big", { status: 413 });
  let b: any; try { b = JSON.parse(raw); } catch { return new Response("bad json", { status: 400 }); }
  const d = b?.data ?? {}, p = d.purchase;
  if (!b?.id || !b?.event || !p?.transaction) return new Response("ignored"); // 결제가 아닌 알림(장바구니 등)
  const o = p.origin ?? {}, code = [o.xcod, o.sck, o.src].map((x) => String(x ?? "").trim().toLowerCase()).find((x) => /^[0-9a-f]{24}$/.test(x)) ?? null;
  // 학생이 실제로 낸 돈(full_price)이 있으면 그것을
  const pr = p.full_price?.value != null ? p.full_price : p.price ?? {};
  const args = {
    p_id: str(b.id, 80), p_event: str(b.event, 40), p_txn: str(p.transaction, 60), p_product: str(d.product?.id, 40), p_code: code, p_email: str(d.buyer?.email, 200),
    p_amount: Number.isFinite(Number(pr.value)) ? Number(pr.value) : null, p_currency: str(pr.currency_value, 3),
    p_country: str(p.checkout_country?.iso, 2), p_method: str(p.payment?.type, 24)?.replace(/_/g, " ") ?? null,
    p_payload: { event: str(b.event, 40), version: str(b.version, 10), status: str(p.status, 40), method: str(p.payment?.type, 24), offer: str(p.offer?.code, 24), product: str(d.product?.id, 40) },
  };
  try {
    const r = await fetch(URL_ + "/rest/v1/rpc/pay_hotmart_event", { method: "POST", headers: { apikey: SRK, Authorization: "Bearer " + SRK, "Content-Type": "application/json" }, body: JSON.stringify(args) });
    const t = await r.text(); if (!r.ok) throw new Error(r.status + " " + t.slice(0, 200));
    return new Response(t, { headers: { "Content-Type": "application/json" } });
  } catch (e) { console.error(String(e)); return new Response("error", { status: 500 }); } // Hotmart가 다시 보내요
});
