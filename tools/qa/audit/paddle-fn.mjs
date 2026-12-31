// 결제 서버 함수(웹훅 · 복구 버튼) 공격 시험: 가짜 Paddle · 가짜 서버로 돌려요. 인터넷 · 실제 서버 안 씀.
// 실행: node --experimental-strip-types tools/qa/audit/paddle-fn.mjs
import { createHmac } from 'node:crypto';
const calls = []; let H = null, P = {}, STATE = {}, DOWN = 0;
globalThis.Deno = { env: { get: (k) => ({ SUPABASE_URL: 'http://s', SUPABASE_SERVICE_ROLE_KEY: 'srk', PADDLE_WEBHOOK_SECRET: 'live-s' })[k] }, serve: (h) => { H = h; } };
globalThis.fetch = async (u, o = {}) => {
  u = String(u); const j = (x) => new Response(JSON.stringify(x));
  if (u.startsWith('http://s/rest/v1/rpc/')) { const fn = u.split('/').pop(), a = JSON.parse(o.body || '{}'); calls.push([fn, a]);
    return j(fn === 'pay_ticket_check' ? { ok: true } : fn === 'is_admin' ? o.headers.Authorization === 'Bearer admin' : fn === 'ops_paddle_key' ? 'k' : fn === 'admin_repair_state' ? STATE : { ok: true }); }
  if (u.endsWith('/auth/v1/user')) return j({ id: 'me' });
  if (DOWN) return new Response('x', { status: DOWN }); if (u.includes('/transactions/')) return P.tx ? j({ data: P.tx }) : new Response('{}', { status: 404 }); if (u.includes('/adjustments')) return j({ data: P.adj ?? [] });
  return new Response('x', { status: 404 }); };
let ok = 0, no = 0; const T = (n, a, b) => { const p = JSON.stringify(a) === JSON.stringify(b); p ? ok++ : no++; console.log(p ? '통과' : '실패', n, p ? '' : JSON.stringify(a) + ' ≠ ' + JSON.stringify(b)); };
const did = () => calls.map((c) => c[0]).filter((f) => /^pay_(grant|gift|refund|flag|note|block)$/.test(f));
await import(new URL('../../../supabase/functions/paddle-webhook/index.ts', import.meta.url)); const hook = H;
const send = async (type, data, { secret = 'live-s', ts = Math.floor(Date.now() / 1000), tamper } = {}) => { calls.length = 0; const b = JSON.stringify({ event_id: 'e' + Math.random(), event_type: type, data });
  const h1 = createHmac('sha256', secret).update(ts + ':' + b).digest('hex'); return (await hook(new Request('http://x', { method: 'POST', headers: { 'paddle-signature': `ts=${ts};h1=${h1}` }, body: tamper ? b + ' ' : b }))).status; };
const tx = (cur, total) => ({ id: 'txn_aaaaaaaaaaaa', status: 'completed', currency_code: cur, custom_data: { user_id: 'u', ticket: 't' }, items: [{ price: { id: 'p1' } }], details: { totals: { grand_total: total } } });
const amt = () => calls.find((c) => c[0] === 'pay_grant')?.[1].p_amount;
T('가짜 서명', await send('transaction.completed', tx('USD', '999'), { secret: 'x' }), 401); T('서명 뒤 내용 바꿈', await send('transaction.completed', tx('USD', '999'), { tamper: 1 }), 401);
T('오래된 알림', await send('transaction.completed', tx('USD', '999'), { ts: 1000 }), 401); T('거절된 알림은 아무것도 안 함', did(), []);
for (const [c, t, w] of [['USD', '999', 9.99], ['MXN', '19900', 199], ['COP', '4000000', 40000], ['CLP', '9500', 9500], ['KRW', '14000', 14000], ['HUF', '400000', 4000]]) { P = { tx: tx(c, t) }; await send('transaction.completed', tx(c, t)); T('금액 ' + c, amt(), w); }
const adj = (o) => ({ id: 'adj_aaaaaaaaaaaa', transaction_id: 'txn_aaaaaaaaaaaa', status: 'approved', action: 'refund', ...o });
for (const [n, o, w] of [['전액 환불', { type: 'full' }, 'pay_refund'], ['상품 전부 환불', { type: 'partial', items: [{ type: 'full' }] }, 'pay_refund'], ['일부 환불', { type: 'partial', items: [{ type: 'partial' }] }, 'pay_flag'],
  ['세금만 환불', { type: 'partial', items: [{ type: 'tax' }] }, 'pay_flag'], ['차지백', { action: 'chargeback' }, 'pay_refund'], ['차지백 경고', { action: 'chargeback_warning' }, 'pay_refund'], ['차지백 취소', { action: 'chargeback_reverse' }, 'pay_flag'],
  ['승인 전 환불', { type: 'full', status: 'pending_approval' }, 'pay_note']]) { P = { adj: [adj(o)] }; await send('adjustment.updated', adj(o)); T(n, did(), [w]); }
// 2026-12-31 비밀 키가 샌 경우: 서명은 맞지만 Paddle에는 없거나 다른 것
const fake = tx('USD', '999'); P = {}; T('샌 키 · 없는 거래', await send('transaction.completed', fake), 409); T('안 열림', did(), []);
P = { tx: { ...tx('USD', '999'), status: 'ready' } }; T('샌 키 · 돈 안 낸 거래', await send('transaction.completed', fake), 409); T('안 열림', did(), []);
P = { tx: tx('USD', '500') }; await send('transaction.completed', { ...fake, custom_data: { user_id: '도둑', ticket: 't' }, items: [{ price: { id: '비싼 것' } }] });
{ const g = calls.find((c) => c[0] === 'pay_grant')[1]; T('남의 거래로 바꿔치기 → Paddle이 답한 사람 · 상품 · 금액', [g.p_user, g.p_price, g.p_amount], ['u', 'p1', 5]); }
P = { tx: tx('USD', '999') }; T('이상한 번호', await send('transaction.completed', { ...fake, id: '../adjustments' }), 409);
P = { adj: [] }; T('샌 키 · 가짜 환불', await send('adjustment.updated', adj({ type: 'full' })), 409); T('안 닫힘', did(), []);
P = { adj: [adj({ type: 'full', status: 'rejected' })] }; T('거절된 환불을 승인으로 속임', await send('adjustment.updated', adj({ type: 'full' })), 409); T('안 닫힘', did(), []);
P = { tx: tx('USD', '999') }; DOWN = 503; T('Paddle이 답을 못 함 → 다시 보내게', await send('transaction.completed', fake), 500); T('아직 안 열림', did(), []); DOWN = 0;
T('다시 오면 열림', await send('transaction.completed', fake), 200); T('열림', did(), ['pay_grant']);
await import(new URL('../../../supabase/functions/admin-repair/index.ts', import.meta.url)); const fix = H;
const rep = async (action, tok = 'admin') => { calls.length = 0; const r = await fix(new Request('http://x', { method: 'POST', headers: { authorization: 'Bearer ' + tok }, body: JSON.stringify({ action, txn: 'txn_aaaaaaaaaaaa' }) })); return r.json(); };
P = { tx: { ...tx('USD', '999'), status: 'completed' }, adj: [] }; STATE = {};
T('학생이 복구 버튼', (await rep('grant', 'student')).why, 'admin_only'); T('정상 복구', (await rep('grant')).ok, true); T('열림', did(), ['pay_grant']);
P.adj = [{ action: 'refund', type: 'full', status: 'approved' }]; T('환불된 결제 복구', (await rep('grant')).why, 'refunded'); T('안 열림', did(), []);
STATE = { gift: { status: 'waiting' } }; await rep('revoke'); T('대기 선물 회수', did(), ['pay_refund']);
P.adj = [{ action: 'refund', type: 'partial', status: 'approved', items: [{ type: 'partial' }] }]; STATE = { purchase: { status: 'active' } }; T('일부 환불로 회수 안 함', (await rep('revoke')).why, 'no_refund');
console.log(ok, '통과', no, '실패'); process.exit(no ? 1 : 0);
