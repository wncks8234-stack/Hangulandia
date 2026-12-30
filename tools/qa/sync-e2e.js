// End-to-end test of hl-core.js (login, pull/push sync, server-owned carrots and paid status, account deletion,
// version guard) against an in-memory mock of the Supabase functions with the same rules as the SQL migration (save_state_v2: changed keys only, two-phone merge).
// usage: HL_FORCE_AUTH=1 python3 tools/build.py --channel test && node tools/qa/sync-e2e.js
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const OUT = path.join(__dirname, '..', '..', '.build', 'out');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png' };
const UID = 'aaaaaaaa-1111-4111-8111-111111111111';
const DB = { state: null, at: null, carrots: 0, grant: 0, cafe: 0, cafeGrant: 0, items: {}, paid: false, deleted: false, errors: [], v2: 0, lastSet: null };
let verOverride = null, tick = 0;
const PROT = ['yoolmi-coins', 'yoolmi-paid', 'yoolmi-pay', 'yoolmi-chat-ban', 'yoolmi-chat-strike'];
const GROW = /^yoolmi-(tg-|v3-|v3g-|v3q-|hw-|qwater-|qc-|qm-|wm-|book-|wr-|tut-|tour|level$|owned$|souvenirs$|postcards$|map-restored$|vw-tools$|dia-words$|grad|planted|map-plant|qok-d)/;
// same rules as supabase/migrations/20261213000001_save_state_v2.sql
function mergeJ(a, b) {
  if (a === undefined || a === null) return b; if (b === undefined || b === null) return a;
  if (typeof a === 'number' && typeof b === 'number') return a >= b ? a : b;
  if (Array.isArray(a) && Array.isArray(b)) { const out = a.slice(); b.forEach((x) => { if (!out.some((y) => JSON.stringify(y) === JSON.stringify(x))) out.push(x); }); return out; }
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) { const r = Object.assign({}, a); Object.keys(b).forEach((k) => { r[k] = mergeJ(a[k], b[k]); }); return r; }
  return b;
}
function mergeV(k, a, b) { if (a == null) return b; if (b == null || a === b) return a; if (!GROW.test(k)) return b; try { return JSON.stringify(mergeJ(JSON.parse(a), JSON.parse(b))); } catch (e) { return b; } }
function stamp() { tick++; return '2026-12-13 07:00:' + String(tick).padStart(2, '0') + '.000001+00'; }
function rpc(name, a) {
  if (DB.deleted) return { error: { message: 'not signed in' } };
  if (name === 'get_my_state') return { data: { state: (DB.state || Object.keys(DB.items).length) ? Object.assign({}, DB.state || {}, DB.items) : null, state_at: DB.at, state_ts: DB.at, carrots: DB.carrots, cafe_coins: DB.cafe, paid: DB.paid, app_level: DB.appLevel == null ? 2 : DB.appLevel, enrollments: [], config: {}, member_code: UID.slice(0, 8).toUpperCase() } };
  if (name === 'save_state_v2') {
    DB.v2++; DB.lastSet = a.p_set || {};
    const cur = DB.state, conflict = !!(DB.at && (!a.p_base_at || DB.at > a.p_base_at));
    const nd = Object.assign({}, cur || {}); (a.p_del || []).forEach((k) => delete nd[k]);
    Object.keys(a.p_set || {}).forEach((k) => { if (PROT.includes(k) || k.indexOf('yoolmi-') !== 0) return; nd[k] = conflict ? mergeV(k, cur && cur[k], a.p_set[k]) : a.p_set[k]; });
    DB.state = nd; DB.at = stamp();
    DB.carrots = Math.max(0, DB.carrots + (a.p_coins_delta || 0) + DB.grant); DB.grant = 0;
    return { data: { carrots: DB.carrots, state_at: DB.at, state: conflict ? nd : null, paid: DB.paid } };
  }
  if (name === 'save_state_v5') { DB.ops = DB.ops || []; const dup = DB.ops.includes(a.p_op); if (!dup) DB.ops.push(a.p_op); return rpc('save_state_v4', dup ? Object.assign({}, a, { p_coins_delta: 0, p_cafe_delta: 0 }) : a); }
  if (name === 'save_state_v4') {
    const WK = ['yoolmi-owned', 'yoolmi-equip', 'yoolmi-hp', 'yoolmi-stamps', 'yoolmi-postcards', 'yoolmi-souvenirs'], GROWW = ['yoolmi-owned', 'yoolmi-stamps', 'yoolmi-postcards', 'yoolmi-souvenirs'];
    const set = Object.assign({}, a.p_set || {}), ws = {}; WK.forEach((k) => { if (k in set) { ws[k] = set[k]; delete set[k]; } });
    const res = rpc('save_state_v3', Object.assign({}, a, { p_set: set, p_del: (a.p_del || []).filter((k) => !WK.includes(k)) }));
    Object.keys(ws).forEach((k) => { let v = ws[k]; if (GROWW.includes(k) && DB.items[k] != null) { try { v = JSON.stringify(mergeJ(JSON.parse(DB.items[k]), JSON.parse(v))); } catch (e) {} } DB.items[k] = v; });
    (a.p_del || []).forEach((k) => { if (WK.includes(k)) delete DB.items[k]; });
    if (res.data.state) res.data.state = Object.assign({}, res.data.state, DB.items);
    res.data.items = DB.items; return res;
  }
  if (name === 'save_state_v3') { const res = rpc('save_state_v2', a); DB.cafe = Math.max(0, DB.cafe + (a.p_cafe_delta || 0) + DB.cafeGrant); DB.cafeGrant = 0; res.data.cafe_coins = DB.cafe; return res; }
  if (name === 'save_state') return { error: { message: 'old save_state must not be used' } };
  if (name === 'reset_or_delete_my_account') { DB.deleted = true; DB.state = null; DB.carrots = 0; return { data: { ok: true, mode: 'deleted' } }; }
  if (name === 'delete_my_account') { DB.deleted = true; DB.state = null; DB.carrots = 0; return { data: null }; }
  if (name === 'log_client_error') { DB.errors.push(a.p_msg); return { data: null }; }
  return { error: { message: 'unknown rpc ' + name } };
}
const MOCK = `window.supabase={createClient:function(){var S=function(){return localStorage.getItem('mock-session')==='1'};return{
 auth:{getSession:function(){return Promise.resolve({data:{session:S()?{user:{id:'${UID}',app_metadata:{provider:'google'}}}:null}})},
  signInWithOAuth:function(){localStorage.setItem('mock-session','1');location.reload();return Promise.resolve({})},
  exchangeCodeForSession:function(){return Promise.resolve({})},
  signOut:function(){localStorage.removeItem('mock-session');return Promise.resolve({})}},
 rpc:function(n,a){return fetch('/mock-rpc/'+n,{method:'POST',body:JSON.stringify(a||{})}).then(function(r){return r.json()})}}}};`;

const srv = http.createServer((q, r) => {
  if (q.url.startsWith('/mock-rpc/')) { let b = ''; q.on('data', (c) => b += c); q.on('end', () => { r.writeHead(200, { 'content-type': 'application/json' }); r.end(JSON.stringify(rpc(q.url.slice(10), JSON.parse(b || '{}')))); }); return; }
  let u = decodeURIComponent(q.url.split('?')[0]);
  if (!u.startsWith('/Hangulandia/')) { r.writeHead(404); return r.end(); }
  u = u.slice(13) || 'index.html'; const f = path.join(OUT, u);
  if (!f.startsWith(OUT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  let body = fs.readFileSync(f);
  if (verOverride && u === 'Main.dc.html') body = Buffer.from(body.toString().replace(/<meta name="hl-ver" content="[^"]*">/, '<meta name="hl-ver" content="' + verOverride + '">'));
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(body);
}).listen(8791);

const BASE = { 'hl-reset-ep': '20261111a', 'yoolmi-data-v': '6', 'yoolmi-lang': 'es', 'yoolmi-lang-set': '1', 'yoolmi-intro': 'seen', 'yoolmi-story': 'done', 'yoolmi-onb': 'done', 'yoolmi-nick': 'Ana', 'yoolmi-auth': JSON.stringify({ prov: 'google', done: true }), 'yoolmi-tour': 'done', 'yoolmi-tour-main': 'done', 'yoolmi-tour-map': 'done', 'hl-inst-hide': '9999999999999', 'yoolmi-beta1': '1', 'yoolmi-free1': '1', 'yoolmi-level': '{"level":0}' };
const results = []; const ok = (name, cond, info) => { results.push([cond ? 'PASS' : 'FAIL', name, info || '']); };

(async () => {
  const b = await chromium.launch();
  const device = async (ls) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 } });
    await c.route(/fonts\.googleapis|fonts\.gstatic/, (rt) => rt.abort());
    await c.route(/cdn\.jsdelivr\.net\/npm\/@supabase/, (rt) => rt.fulfill({ status: 200, contentType: 'text/javascript', body: MOCK }));
    await c.addInitScript((o) => { if (sessionStorage.getItem('qa')) return; sessionStorage.setItem('qa', '1'); localStorage.clear(); for (const k in o) localStorage.setItem(k, o[k]); }, ls);
    const p = await c.newPage(); p.__errs = []; p.on('pageerror', (e) => p.__errs.push(e.message));
    return { c, p };
  };
  const LS = (p, k) => p.evaluate((k) => localStorage.getItem(k), k);
  const hide = (p) => p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });

  const GO = 'http://localhost:8791/Hangulandia/?next=Main.dc.html';
  const show = (p) => p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); });
  // write from inside the screen (iframe), like the app does; the shell hears it through the 'storage' event
  const put = (p, o) => p.evaluate((o) => { const w = document.getElementById('hl-f').contentWindow; for (const k in o) { if (o[k] === null) w.localStorage.removeItem(k); else w.localStorage.setItem(k, o[k]); } }, o);

  // A: signed-in device with local progress -> first sync uploads it (and its carrots, no cap)
  const A = await device(Object.assign({}, BASE, { 'mock-session': '1', 'yoolmi-coins': '5', 'yoolmi-cafe': JSON.stringify({ coins: 30, cafeName: 'A' }), 'yoolmi-owned': '["hat"]', 'yoolmi-postcards': '["busan"]', 'yoolmi-wr-jaeum': '[0,1,2]', 'yoolmi-vkc-run-20200101': '6', 'yoolmi-tsn-geo': '{"a":1}', 'yoolmi-trek-1-1': '1', 'yoolmi-trek-to': '1-2', 'yoolmi-rt-so1': '1', 'yoolmi-rt-text': '1' }));
  await A.p.goto(GO, { waitUntil: 'commit' }); await A.p.waitForTimeout(7000);
  await hide(A.p); await A.p.waitForTimeout(800);
  ok('first login uploads local progress', DB.state && DB.state['yoolmi-wr-jaeum'] === '[0,1,2]');
  ok('device carrots uploaded once', DB.carrots === 5, 'server=' + DB.carrots);
  ok('device cafe coins uploaded once (wallet)', DB.cafe === 30, 'server=' + DB.cafe);
  ok('owned items and postcards go to the wallet, not the record', DB.items['yoolmi-owned'] === '["hat"]' && DB.items['yoolmi-postcards'] === '["busan"]' && !('yoolmi-owned' in DB.state), JSON.stringify(DB.items));
  ok('old daily counters removed (data cleanup)', (await LS(A.p, 'yoolmi-vkc-run-20200101')) === null && !('yoolmi-vkc-run-20200101' in DB.state));
  ok('screen-position keys stay on the phone', !('yoolmi-tsn-geo' in DB.state) && (await LS(A.p, 'yoolmi-tsn-geo')) !== null);
  /* 2026-12-30: 에피소드를 마친 기록은 계정에, 길 안내 자리(trek-to)는 폰에만 */
  ok('finished episodes go to the account', DB.state['yoolmi-trek-1-1'] === '1' && !('yoolmi-trek-to' in DB.state));
  ok('finished radio talks go to the account, radio settings stay', DB.state['yoolmi-rt-so1'] === '1' && !('yoolmi-rt-text' in DB.state));
  // A: only the changed key is sent; spending/earning carrots travels as a change
  await show(A.p); await A.p.waitForTimeout(4000); await hide(A.p); await A.p.waitForTimeout(800); await show(A.p); await A.p.waitForTimeout(600);  // let the home screen finish its own start-up writes
  await put(A.p, { 'yoolmi-coins': '12', 'yoolmi-paid': '1', 'yoolmi-wr-moeum': '[0]' });
  await hide(A.p); await A.p.waitForTimeout(800);
  ok('only changed keys are sent', DB.lastSet && 'yoolmi-wr-moeum' in DB.lastSet && !('yoolmi-wr-jaeum' in DB.lastSet) && !('yoolmi-lang' in DB.lastSet) && Object.keys(DB.lastSet).length <= 4, Object.keys(DB.lastSet || {}).join());
  ok('carrot change applied on server', DB.carrots === 12, 'server=' + DB.carrots);
  await show(A.p); await A.p.waitForTimeout(600); await put(A.p, { 'yoolmi-cafe': JSON.stringify({ coins: 25, cafeName: 'A' }) }); await hide(A.p); await A.p.waitForTimeout(800);
  ok('cafe coin spend applied on server', DB.cafe === 25, 'server=' + DB.cafe);
  ok('paid flag from device ignored', DB.paid === false && !('yoolmi-paid' in DB.state));
  // A: a screen write is saved within 20 s with no polling timer
  await show(A.p); await A.p.waitForTimeout(600); const n0 = DB.v2;
  await put(A.p, { 'yoolmi-tg-LH': '{"LH1a":["물"]}', 'yoolmi-tg-aff-LH-w1': '20' });
  await A.p.waitForTimeout(3000); const n1 = DB.v2;
  await A.p.waitForTimeout(19000);
  ok('screen write saved after a short wait (storage event)', n1 === n0 && DB.v2 === n0 + 1 && DB.state['yoolmi-tg-LH'] === '{"LH1a":["물"]}', 'calls ' + n0 + '/' + n1 + '/' + DB.v2);
  ok('no save when nothing changed', await (async () => { const m = DB.v2; await hide(A.p); await A.p.waitForTimeout(600); /* 12/29: 회원 표시가 바뀌면 홈이 다시 열려 화면용 표시(인사 · 말풍선)만 남을 수 있음. 공부 기록이 저장되면 실패 */ return DB.v2 === m || (DB.v2 === m + 1 && Object.keys(DB.lastSet).every((k) => /^yoolmi-(ai-hello|tsn-msg)$/.test(k))); })());
  ok('no script errors on device A', A.p.__errs.length === 0, A.p.__errs.join(' | '));

  // B: new phone, same account -> progress restored and kept after screens load
  DB.paid = true;
  const B = await device({ 'hl-reset-ep': '20261111a', 'mock-session': '1', 'yoolmi-lang': 'es', 'yoolmi-lang-set': '1' });
  await B.p.goto(GO, { waitUntil: 'commit' }); await B.p.waitForTimeout(9000);
  ok('new device restores progress', (await LS(B.p, 'yoolmi-wr-moeum')) === '[0]');
  ok('restored data survives screen start (no legacy wipe)', (await LS(B.p, 'yoolmi-wr-jaeum')) === '[0,1,2]');
  /* owner 2026-12-23: talk cards & affinity removed; the home screen deletes these old records on purpose */
  ok('new device: removed talk-card records stay removed', (await LS(B.p, 'yoolmi-tg-LH')) === null && (await LS(B.p, 'yoolmi-tg-aff-LH-w1')) === null);
  ok('new device gets server carrots', (await LS(B.p, 'yoolmi-coins')) === '12');
  ok('new device gets wallet items', (await LS(B.p, 'yoolmi-owned')) === '["hat"]' && (await LS(B.p, 'yoolmi-postcards')) === '["busan"]');
  ok('new device gets wallet cafe coins', JSON.parse((await LS(B.p, 'yoolmi-cafe')) || '{}').coins === 25, await LS(B.p, 'yoolmi-cafe'));
  ok('new device gets finished episodes', (await LS(B.p, 'yoolmi-trek-1-1')) === '1' && (await LS(B.p, 'yoolmi-rt-so1')) === '1');
  ok('paid status comes from server enrollment', (await LS(B.p, 'yoolmi-paid')) === '1');
  ok('onboarding not repeated on new device', JSON.parse((await LS(B.p, 'yoolmi-auth')) || '{}').done === true);

  // A and B both play before syncing -> nothing is lost
  await put(B.p, { 'yoolmi-tg-LH': '{"LH1a":["물","빵"],"LH1b":["우유"]}', 'yoolmi-tg-aff-LH-w1': '60', 'yoolmi-coins': '9', 'yoolmi-nick': 'Bea', 'yoolmi-trek-1-2': '1', 'yoolmi-cafe': JSON.stringify({ coins: 35, cafeName: 'A' }), 'yoolmi-postcards': '["busan","jeju"]' });
  await hide(B.p); await B.p.waitForTimeout(800);
  await put(A.p, { 'yoolmi-trek-1-3': '1', 'yoolmi-tg-LH': '{"LH1a":["물","사과"]}', 'yoolmi-tg-aff-LH-w1': '40', 'yoolmi-coins': '20', 'yoolmi-cafe': JSON.stringify({ coins: 20, cafeName: 'A' }), 'yoolmi-postcards': '["busan","daegu"]' });
  await hide(A.p); await A.p.waitForTimeout(1200);
  let st = DB.state; let tg = JSON.parse(st['yoolmi-tg-LH']);
  ok('two phones: talk cards merged', JSON.stringify(tg) === JSON.stringify({ LH1a: ['물', '빵', '사과'], LH1b: ['우유'] }), st['yoolmi-tg-LH']);
  ok('two phones: affinity keeps the larger', st['yoolmi-tg-aff-LH-w1'] === '60', st['yoolmi-tg-aff-LH-w1']);
  ok('two phones: episodes from both phones kept', ['1-1', '1-2', '1-3'].every((k) => st['yoolmi-trek-' + k] === '1'));
  ok('two phones: carrot changes add up', DB.carrots === 12 - 3 + 8, 'server=' + DB.carrots);
  ok('two phones: other keys keep the newest', st['yoolmi-nick'] === 'Bea');
  ok('two phones: postcards from both phones kept', JSON.stringify(JSON.parse(DB.items['yoolmi-postcards'])) === JSON.stringify(['busan', 'jeju', 'daegu']), DB.items['yoolmi-postcards']);
  ok('phone A gets both phones postcards', JSON.parse((await LS(A.p, 'yoolmi-postcards')) || '[]').length === 3, await LS(A.p, 'yoolmi-postcards'));
  ok('two phones: cafe coin changes add up', DB.cafe === 25 + 10 - 5, 'server=' + DB.cafe);
  ok('phone A shows wallet cafe coins', JSON.parse((await LS(A.p, 'yoolmi-cafe')) || '{}').coins === DB.cafe, await LS(A.p, 'yoolmi-cafe'));
  ok('phone A gets the merged record back', (await LS(A.p, 'yoolmi-coins')) === String(DB.carrots));
  await show(B.p); await B.p.waitForTimeout(1500);
  ok('phone B picks it up when opened again', (await LS(B.p, 'yoolmi-coins')) === String(DB.carrots));
  ok('phone B shows wallet cafe coins', JSON.parse((await LS(B.p, 'yoolmi-cafe')) || '{}').coins === DB.cafe, await LS(B.p, 'yoolmi-cafe'));
  // after growing, the affinity goes back to 0 on purpose (no conflict -> not merged)
  await put(B.p, { 'yoolmi-tg-aff-LH-w1': '0' }); await hide(B.p); await B.p.waitForTimeout(800);
  ok('a deliberate reset is kept', DB.state['yoolmi-tg-aff-LH-w1'] === '0');
  DB.cafeGrant = 7; await show(A.p); await A.p.waitForTimeout(1500); await put(A.p, { 'yoolmi-wr-ssang': '[1]' }); await hide(A.p); await A.p.waitForTimeout(900);
  ok('cafe coin gift (grant) reaches the phone', DB.cafe === 37 && JSON.parse((await LS(A.p, 'yoolmi-cafe')) || '{}').coins === 37, 'server=' + DB.cafe + ' phone=' + (await LS(A.p, 'yoolmi-cafe')));
  await A.c.close();
  // B: delete account from the settings hook
  await B.p.waitForFunction(() => { const f = document.getElementById('hl-f'); return f && f.contentWindow && f.contentWindow.YM; }, null, { timeout: 60000 });   /* 느린 기계에서 화면이 다시 열리는 중일 수 있음 */
  const del = await B.p.evaluate(async () => { const f = document.getElementById('hl-f'); const r = await f.contentWindow.YM.deleteAccount(); return r; }).catch((e) => { /* 지우자마자 화면이 새로 열려 대답을 못 받을 때가 있음. 지워졌는지는 아래 두 줄이 확인 */ if (/context was destroyed/.test(e.message)) return { ok: true }; throw e; });
  await B.p.waitForTimeout(4000);
  ok('delete account succeeds', del && del.ok === true);
  ok('server data gone after delete', DB.deleted && DB.state === null);
  ok('device data cleared after delete', (await LS(B.p, 'yoolmi-wr-jaeum')) === null && (await LS(B.p, 'hl-sync-base')) === null);
  ok('no script errors on device B', B.p.__errs.length === 0, B.p.__errs.join(' | '));
  await B.c.close();

  // D: 산 레벨까지만 (사장님 2026-12-24): 씨앗만 산 학생의 기록에 꽃잎이 있어도 씨앗으로, 새싹을 사면 상한만 올라감(레벨은 스스로 심을 때)
  DB.deleted = false; DB.errors = []; DB.appLevel = 0; DB.state = Object.assign({}, DB.state || {}, { 'yoolmi-data-v': '7', 'yoolmi-level': '{"level":2,"place":2}', 'yoolmi-hw-SS-w1': '1' }); DB.at = new Date().toISOString();
  const D2 = await device(Object.assign({}, BASE, { 'mock-session': '1' }));
  await D2.p.goto('http://localhost:8791/Hangulandia/', { waitUntil: 'commit' }); await D2.p.waitForTimeout(9000);
  const lv = async () => JSON.parse((await LS(D2.p, 'yoolmi-level')) || '{}').level | 0;
  ok('level above what was bought goes back to the bought level', (await lv()) === 0 && (await LS(D2.p, 'yoolmi-app-max')) === '0', (await LS(D2.p, 'yoolmi-level')) + ' max=' + (await LS(D2.p, 'yoolmi-app-max')));
  ok('study record of the closed level is kept', (await LS(D2.p, 'yoolmi-hw-SS-w1')) === '1');
  DB.appLevel = 1; await D2.p.waitForTimeout(4200);
  const got = await D2.p.evaluate(() => window.__hlAuth.recheck());
  ok('buying the next level opens it at once (recheck)', got === 1 && (await LS(D2.p, 'yoolmi-app-max')) === '1' && (await lv()) === 0, 'got=' + got);
  await D2.c.close(); DB.appLevel = null;

  // R: 관리자가 사라진 기록을 되돌림 (2026-12-26): 지워진 기록을 받은 폰이 되돌린 기록을 그대로 받아야 함. 그 사이 폰에서 새로 한 것도 남아야 함
  DB.deleted = false; DB.errors = []; DB.ops = []; DB.items = {}; DB.carrots = 120; DB.cafe = 0;
  const full = Object.assign({}, BASE, { 'yoolmi-hw-LH-w1': '1', 'yoolmi-hw-LH-w2': '1', 'yoolmi-book-lv1': '1', 'yoolmi-book-lv2': '1', 'yoolmi-owned': '["a"]' }); delete full['hl-reset-ep'];
  const wiped = Object.assign({}, BASE); delete wiped['hl-reset-ep'];
  DB.state = Object.assign({}, wiped); DB.at = stamp(); DB.carrots = 0;
  const R = await device(Object.assign({}, BASE, { 'mock-session': '1' }));
  let notice = null; await R.p.route('**/rest/v1/app_config*', (rt) => rt.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(notice && /notice/.test(rt.request().url()) ? [{ value: notice }] : []) }));
  await R.p.goto('http://localhost:8791/Hangulandia/', { waitUntil: 'commit' }); await R.p.waitForTimeout(9000);
  ok('phone starts with the lost record', (await LS(R.p, 'yoolmi-hw-LH-w1')) === null && (await LS(R.p, 'yoolmi-coins')) === '0');
  await put(R.p, { 'yoolmi-wr-ssang': '[2]' });   /* 되돌리기 직전에 폰에서 한 공부(아직 안 올라감) */
  DB.state = Object.assign({}, full); DB.items = { 'yoolmi-owned': '["a"]' }; DB.carrots = 120; DB.at = stamp();   /* admin_backup_restore */
  await show(R.p); await R.p.waitForTimeout(6000);
  ok('restored record reaches the phone', (await LS(R.p, 'yoolmi-hw-LH-w2')) === '1' && (await LS(R.p, 'yoolmi-book-lv2')) === '1' && (await LS(R.p, 'yoolmi-owned')) === '["a"]', 'hw2=' + (await LS(R.p, 'yoolmi-hw-LH-w2')));
  ok('restored carrots reach the phone', (await LS(R.p, 'yoolmi-coins')) === '120', await LS(R.p, 'yoolmi-coins'));
  ok('server keeps the restored record and the new study', DB.state['yoolmi-hw-LH-w2'] === '1' && DB.state['yoolmi-wr-ssang'] === '[2]' && DB.carrots === 120, JSON.stringify({ hw: DB.state['yoolmi-hw-LH-w2'], wr: DB.state['yoolmi-wr-ssang'], c: DB.carrots }));
  const ntc = () => R.p.evaluate(() => { const e = document.getElementById('hl-ntc'); return e ? e.firstChild.textContent : null; });
  ok('no notice when it is off', (await ntc()) === null);
  notice = { on: true, id: 'n1', ko: '공지예요', es: 'Aviso' };
  await R.p.reload({ waitUntil: 'commit' }); await R.p.waitForTimeout(7000);
  ok('notice shows in the app language', (await ntc()) === 'Aviso', String(await ntc()));
  if (process.env.HL_SHOT) await R.p.screenshot({ path: process.env.HL_SHOT });
  await R.p.click('#hl-ntc button'); ok('notice closes and stays closed', (await ntc()) === null && (await LS(R.p, 'hl-notice-x')) === 'n1');
  ok('no script errors on device R', R.p.__errs.length === 0, R.p.__errs.join(' | '));
  await R.c.close();

  // C: shell and screen from different releases -> one reload, then reported
  DB.deleted = false; DB.errors = []; verOverride = 'OLD-RELEASE';
  const C = await device(Object.assign({}, BASE, { 'mock-session': '1' }));
  let navs = 0; C.p.on('load', () => { navs++; });
  await C.p.goto('http://localhost:8791/Hangulandia/?next=Main.dc.html', { waitUntil: 'commit' }); await C.p.waitForTimeout(14000);
  ok('version mismatch triggers exactly one reload', navs === 2, 'page loads=' + navs);
  ok('persisting mismatch is reported to server', DB.errors.some((m) => /version mismatch/.test(m)), DB.errors.join(' | '));
  await C.c.close();

  await b.close(); srv.close();
  results.forEach((r) => console.log(r[0] + '  ' + r[1] + (r[2] ? '  (' + r[2] + ')' : '')));
  const bad = results.filter((r) => r[0] === 'FAIL').length;
  console.log(bad ? '\nSYNC E2E FAILED: ' + bad : '\nsync e2e ok: ' + results.length + ' checks');
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
