// Hotmart 알림 함수 시험(가짜 서버): node --experimental-strip-types tools/qa/hotmart/test.mjs
import fs from 'fs'; import os from 'os'; import path from 'path';
let h; const calls = []; let fail = 0; const T = 'h'.repeat(40), env = { SUPABASE_URL: 'https://sb.test', SUPABASE_SERVICE_ROLE_KEY: 'srk', HOTMART_HOTTOK: T };
globalThis.Deno = { env: { get: k => env[k] }, serve: f => { h = f; } };
let down = 0; globalThis.fetch = async (u, o) => { if (down) return new Response('x', { status: 500 }); calls.push([u, JSON.parse(o.body)]); return new Response('{"ok":true}'); };
const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'hm-')), 'i.ts'); fs.copyFileSync(new URL('../../../supabase/functions/hotmart-webhook/index.ts', import.meta.url), f); await import(f);
const ok = (n, c) => { console.log(c ? 'ok  ' : 'BAD ', n); if (!c) fail++; }, C = 'ab'.repeat(12);
const body = (e = {}, p = {}) => ({ id: 'e1', event: 'PURCHASE_APPROVED', version: '2.0.0', data: { product: { id: 1001, name: 'Semilla' }, buyer: { email: 'ana@example.com', name: 'Ana', checkout_phone: '55' }, purchase: { transaction: 'HP123', status: 'APPROVED', price: { value: 90, currency_value: 'MXN' }, full_price: { value: 100, currency_value: 'MXN' }, checkout_country: { iso: 'MX' }, payment: { type: 'CASH_PAYMENT' }, origin: { sck: C, xcod: '' }, offer: { code: 'abc' }, ...p } }, ...e });
const send = (b, tok = T, m = 'POST') => h(new Request('https://x/', { method: m, headers: tok ? { 'x-hotmart-hottok': tok } : {}, body: m === 'POST' ? (typeof b === 'string' ? b : JSON.stringify(b)) : undefined }));
ok('비밀값 없음 401', (await send(body(), null)).status === 401); ok('틀린 비밀값 401', (await send(body(), 'x'.repeat(40))).status === 401); ok('부르지 않음', !calls.length);
ok('맞으면 200', (await send(body())).status === 200); const a = calls[0][1];
ok('값', a.p_txn === 'HP123' && a.p_product === '1001' && a.p_code === C && a.p_amount === 100 && a.p_currency === 'MXN' && a.p_country === 'MX' && a.p_method === 'CASH PAYMENT');
ok('기록할 내용에 개인 정보 없음', !/ana|Ana|55"/.test(JSON.stringify(a.p_payload)));
await send(body({}, { origin: { xcod: C.toUpperCase() } })); ok('xcod로도 앎', calls.at(-1)[1].p_code === C);
await send(body({}, { origin: { sck: "x' or 1=1" } })); ok('이상한 번호는 버림', calls.at(-1)[1].p_code === null);
const n = calls.length; ok('결제 아닌 알림은 넘김', (await send({ id: 'z', event: 'PURCHASE_OUT_OF_SHOPPING_CART', data: {} })).status === 200 && calls.length === n);
ok('깨진 글 400', (await send('{')).status === 400); ok('GET은 ok', (await send(null, null, 'GET')).status === 200);
down = 1; ok('서버가 안 되면 500(다시 보내게)', (await send(body())).status === 500);
env.HOTMART_HOTTOK = ''; console.log(fail ? 'BAD ' + fail : 'hotmart ok'); process.exit(fail ? 1 : 0);
