// 가상 학생 30명: 서버 사본에서 날마다 실제 서버 함수를 부름
const { Client } = require('pg'); const fs = require('fs');
const DAY = 86400e3, T0 = Date.UTC(2026, 11, 26, 15, 0, 0); // 12/27 00:00 KST = 0일
const DAYS = +(process.env.DAYS || 160), ONLY = process.env.ONLY ? process.env.ONLY.split(',').map(Number) : null;
let seed = +(process.env.SEED || 7); const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
let q; let clock = 0; const setClock = (t) => { clock = t; fs.writeFileSync('/tmp/pgsim2/offset', String(Math.round((t - Date.now()) / 1000))); };
const sigs = {}; let calls = 0; const bugs = [], notes = []; const bug = (s, d, m) => bugs.push({ s: s && s.id, d, m });
async function call(uid, fn, args = {}) { calls++; const T = sigs[fn]; if (!T) throw new Error('no fn ' + fn); const ks = Object.keys(args);
  const vals = ks.map((k) => { const v = args[k]; return v == null ? null : (T[k] || '').startsWith('json') ? JSON.stringify(v) : v; });
  try { await q.query('begin'); if (uid) { await q.query('set local role authenticated'); await q.query("select set_config('request.jwt.claims',$1,true)", [JSON.stringify({ sub: uid, role: 'authenticated' })]); }
    const r = await q.query(`select public.${fn}(${ks.map((k, i) => `${k} => $${i + 1}::${T[k]}`).join(',')}) v`, vals); await q.query('commit'); return r.rows[0].v; } catch (e) { await q.query('rollback'); throw e; } }
const one = async (s, a) => (await q.query(s, a)).rows[0]; const all = async (s, a) => (await q.query(s, a)).rows;
const kd = (t) => new Date(t + 9 * 3600e3).toISOString().slice(0, 10); const addD = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10);
const LD = { LH: 50, SS: 100, GE: 100 }, NW = { LH: 4, SS: 8, GE: 8 }, NEXT = { LH: 'SS', SS: 'GE' };
// 학생: tz(시간), h(접속 시각, 현지), app/web(하루 분), on(d) 접속하는 날, p 정답률
const daily = () => true, wk = (tz) => (d, s) => { const w = new Date(T0 + d * DAY).getUTCDay(); return w; };
const dow = (d) => (new Date(Date.UTC(2026, 11, 27) + d * DAY)).getUTCDay(); // 0일=12/27 일요일
const S = [
 { n: '대학생', c: 'MX', tz: -6, lv: 'LH', app: 20, web: 25, p: .85, on: daily },
 { n: '회사원', c: 'MX', tz: -6, h: 23, lv: 'LH', app: 10, web: 0, webOn: (d) => dow(d) === 6, web2: 50, p: .8, on: (d) => dow(d) % 6 !== 0 || dow(d) === 6 },
 { n: '간호사', c: 'CO', tz: -5, lv: 'LH', app: 30, web: 30, p: .8, on: (d) => dow(d) % 6 === 0 },
 { n: 'K-pop 팬', c: 'PE', tz: -5, lv: 'LH', app: 60, web: 100, p: .8, on: (d) => d < 3 || d % 9 === 0 },
 { n: '엄마', c: 'MX', tz: -6, lv: 'LH', app: 15, web: 15, p: .75, on: (d) => d % 11 < 5 },
 { n: '은퇴자', c: 'AR', tz: -3, h: 9, lv: 'LH', app: 25, web: 15, p: .6, slow: 2, on: daily },
 { n: '디자이너', c: 'CL', tz: -3, lv: 'LH', app: 15, web: 20, p: .8, on: (d) => d < 7 || d === 147 },
 { n: '교사', c: 'MX', tz: -6, lv: 'LH', app: 0, web: 30, p: .9, on: (d) => d % 2 === 0 },
 { n: '게이머', c: 'MX', tz: -6, h: 22, lv: 'LH', app: 45, web: 0, p: .85, cafe: 3, on: daily },
 { n: '환불 3일', c: 'AR', tz: -3, lv: 'LH', app: 15, web: 10, p: .8, on: (d) => d < 6, refund: 3 },
 { n: '환불 13일', c: 'ES', tz: 1, lv: 'LH', app: 10, web: 0, webOn: (d) => d === 2, web2: 49, p: .8, on: (d) => d < 15, refund: 13 },
 { n: '환불 거절', c: 'MX', tz: -6, lv: 'LH', app: 10, web: 0, webOn: (d) => d === 2 , web2: 56, p: .8, on: (d) => d < 20, askRefund: 9 },
 { n: '16세(부모 결제)', c: 'PE', tz: -5, h: 17, lv: 'LH', app: 15, web: 10, p: .85, on: (d) => dow(d) % 6 !== 0 },
 { n: '선물 받음', c: 'US', tz: -5, lv: 'LH', app: 15, web: 15, p: .8, gift: 1, on: (d) => d >= 2 && d % 3 !== 0 },
 { n: '두 기기', c: 'MX', tz: -6, lv: 'LH', app: 20, web: 15, p: .8, two: 1, on: daily },
 { n: '느린 인터넷', c: 'CO', tz: -5, lv: 'LH', app: 15, web: 15, p: .8, lost: .25, on: daily },
 { n: '못 끝냄', c: 'MX', tz: -6, lv: 'LH', app: 8, web: 5, p: .6, on: (d) => d % 5 === 0 || (d > 45 && d < 70), ext: 1, rebuy: 60 },
 { n: '빨리 끝냄', c: 'MX', tz: -6, lv: 'LH', app: 40, web: 50, p: .95, on: daily, up: 1 },
 { n: '매일 25분', c: 'MX', tz: -6, lv: 'SS', app: 25, web: 20, p: .85, on: daily, up: 1 },
 { n: '상담 뒤 새싹', c: 'CL', tz: -3, lv: 'SS', app: 20, web: 20, p: .85, on: (d) => dow(d) % 6 !== 0, unlock: 1 },
 { n: '주 2번', c: 'MX', tz: -6, lv: 'SS', app: 30, web: 25, p: .75, on: (d) => dow(d) === 2 || dow(d) === 6, ext: 1 },
 { n: '밤 12시', c: 'PE', tz: -5, h: 23.9, lv: 'SS', app: 20, web: 15, p: .8, on: daily },
 { n: '시간대 이동', c: 'ES', tz: 1, tz2: (d) => d % 20 < 10 ? 1 : 9, lv: 'SS', app: 20, web: 15, p: .8, on: daily },
 { n: '두 번 결제', c: 'CO', tz: -5, lv: 'SS', app: 20, web: 20, p: .8, on: daily, twice: 1 },
 { n: '면담 변경', c: 'MX', tz: -6, lv: 'SS', app: 30, web: 50, p: .85, on: daily, iv: 1 },
 { n: '시험 탈락', c: 'AR', tz: -3, lv: 'SS', app: 30, web: 50, p: .45, on: daily, up: 1 },
 { n: '꽃잎 매일', c: 'MX', tz: -6, lv: 'GE', app: 30, web: 25, p: .85, on: daily },
 { n: '꽃잎 주말', c: 'US', tz: -5, lv: 'GE', app: 45, web: 50, p: .8, on: (d) => dow(d) % 6 === 0, ext: 1 },
 { n: '꽃잎 수료', c: 'MX', tz: -6, lv: 'GE', app: 40, web: 50, p: .95, on: daily },
 { n: '규칙 피하기', c: 'PE', tz: -5, lv: 'GE', app: 20, web: 10, p: .8, on: (d) => d % 2 === 0, cheat: 1 },
].map((s, i) => Object.assign({ id: i + 1, h: 19, uid: `00000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`, mail: `s${i + 1}@sim.test`, dev: [{ base: null }, { base: null }], st: {}, coins: 0, cafeC: 0, ends: {}, ref: {}, own: {}, seenDone: {}, log: { days: 0, appMin: 0, webMin: 0, idle: 0, firstIdle: null, chDone: {}, lvDone: {}, webDone: {}, exams: [], ends: {}, pay: 0, earn: 0 } }, s));
// 앱 미션(Main msMissions와 같은 값): [종류, 양, 1개당 분]
const MIS = { LH: (n) => [['book', 3, 5], ['quiz', 30, .4], ['vocab', 2, 3], ...(n < 3 ? [['write', 10, .5]] : []), ...(n > 3 ? [['sent', 2, 3]] : [])], SS: (n) => [['book', 3, 5], ['quiz', 40, .4], ['vocab', 4, 3], ['sent', 3, 3], ...(n > 2 ? [['biz', 2, 4]] : [])], GE: () => [['book', 3, 5], ['quiz', 50, .4], ['vocab', 5, 3], ['sent', 3, 3], ['biz', 3, 4]] };
async function pay(s, lv, d, opt = {}) { const txn = `txn_${s.id}_${lv}_${d}_${opt.x || 0}`; const tk = await call(s.uid, 'pay_ticket', { p_level: lv, p_gift_to: opt.gift || null });
  if (!tk.ok) { bug(s, d, `${lv} 결제표 거절: ${tk.why}`); return null; }
  const ck = await call(null, 'pay_ticket_check', { p_env: 'live', p_txn: txn, p_user: s.uid, p_price: 'live_' + lv, p_ticket: tk.ticket, p_gift_to: opt.gift || null }); if (!ck.ok) bug(s, d, '결제표 확인 실패 ' + ck.why);
  const A = { p_event_id: 'evt_' + txn, p_event_type: 'transaction.completed', p_env: 'live', p_txn: txn, p_price: 'live_' + lv, p_amount: lv === 'LH' ? 9.99 : 32.99, p_currency: 'USD', p_country: s.c, p_payload: {} };
  const r = opt.gift ? await call(null, 'pay_gift', { ...A, p_buyer: s.uid, p_to_email: opt.gift }) : await call(null, 'pay_grant', { ...A, p_user: s.uid });
  const again = opt.gift ? await call(null, 'pay_gift', { ...A, p_buyer: s.uid, p_to_email: opt.gift }) : await call(null, 'pay_grant', { ...A, p_user: s.uid }); if (!again.dup) bug(s, d, '같은 결제 알림이 두 번 처리됨');
  if (!opt.gift) { s.log.pay += A.p_amount; const from = s.ends[lv] && s.ends[lv] >= kd(clock) ? s.ends[lv] : kd(clock); s.ends[lv] = addD(from, LD[lv]); s.ref[lv] = txn; s.own[lv] = 1; if (r.ends !== s.ends[lv]) bug(s, d, `${lv} 끝나는 날 ${r.ends}, 맞는 날 ${s.ends[lv]}`); s.log.ends[lv] = s.ends[lv]; }
  return r; }
async function refund(s, lv, d, txn) { return call(null, 'pay_refund', { p_event_id: 'ref_' + txn, p_event_type: 'adjustment.updated', p_env: 'live', p_txn: txn, p_payload: {} }); }
async function checkAccess(s, d) { const t = kd(clock); const sp = await call(s.uid, 'my_space'); const g = await call(s.uid, 'get_my_state'); let mx = -1;
  ['LH', 'SS', 'GE'].forEach((l, i) => { const open = !!s.ends[l] && s.ends[l] >= t && !s.closed?.[l]; if (open) mx = i; const a = sp.purchases.some((p) => p.level === l && p.active); if (a !== open) bug(s, d, `${l} 열림 상태 다름: 서버 ${a}, 맞는 값 ${open} (끝 ${s.ends[l]}, 오늘 ${t})`);
    sp.lessons.filter((x) => x.level === l).forEach((x) => { if (x.open !== (open || x.free)) bug(s, d, `${x.id} 강의 열림 ${x.open}`); }); });
  if (g.app_level !== mx) bug(s, d, `앱 레벨 ${g.app_level}, 맞는 값 ${mx}`); if (g.paid !== (mx >= 0)) bug(s, d, 'paid 표시 다름'); return { sp, g, mx }; }
async function save(s, di, set, dc, dk, d) { const D = s.dev[di]; const A = { p_set: set, p_del: [], p_base_at: D.base, p_coins_delta: dc, p_cafe_delta: dk, p_client_ver: 'sim', p_op: 'op' + s.id + '-' + d + '-' + (s.opn = (s.opn || 0) + 1) }; let r = await call(s.uid, 'save_state_v5', A);
  if (s.lost && rnd() < s.lost) { s.log.lost = (s.log.lost || 0) + 1; r = await call(s.uid, 'save_state_v5', A); } // 답이 오다가 끊김 → 앱은 같은 것을 다시 보냄(hl-core push)
  D.base = r.state_at; s.coins += dc; s.cafeC += dk; if (r.carrots !== s.coins) { bug(s, d, `당근 ${r.carrots}, 맞는 값 ${s.coins}`); s.coins = r.carrots; } if (r.cafe_coins !== s.cafeC) { bug(s, d, `카페 코인 ${r.cafe_coins}, 맞는 값 ${s.cafeC}`); s.cafeC = r.cafe_coins; } return r; }
const cur = (s) => { for (const l of ['LH', 'SS', 'GE']) { if (!s.log.lvDone[l]) return l; } return null; };
async function appDay(s, d, mx, g) { let min = s.app / (s.slow || 1); if (!min) return; const di = s.two && d % 2 ? 1 : 0; const D = s.dev[di];
  for (const k in s.st) { if ((g.state || {})[k] !== s.st[k]) { bug(s, d, `기록이 다름 ${k}: 서버 ${String((g.state || {})[k]).slice(0, 40)} / 맞는 값 ${s.st[k].slice(0, 40)}`); s.st[k] = (g.state || {})[k] ?? s.st[k]; } }
  if (g.carrots !== s.coins) { bug(s, d, `불러온 당근 ${g.carrots} / ${s.coins}`); s.coins = g.carrots; } if (!s.two) D.base = g.state_ts; else if (rnd() < .6) D.base = g.state_ts; // 두 기기: 가끔 새로 안 읽고 이어 씀
  const set = {}; const put = (k, v) => { set[k] = String(v); s.st[k] = String(v); }; let coins = 0, did = 0, max = ['LH', 'SS', 'GE'].slice(0, mx + 1), missDone = false; let qz = 0;
  while (min > 0.3) { const l = max.find((x) => !s.log.lvDone[x]); if (!l) break; let n = 1; while (s.st[`yoolmi-hw-${l}-w${n}`] === '1') n++; if (n > NW[l]) { s.log.lvDone[l] = d; put('yoolmi-grad-' + l, 1); continue; }
    let left = false; for (const [k, t, m] of MIS[l](n)) { const key = { quiz: `yoolmi-qc-${l}-w${n}`, vocab: `yoolmi-simv-${l}-w${n}`, write: `yoolmi-simw-${l}-w${n}`, sent: `yoolmi-wm-${l}-w${n}-lab`, biz: `yoolmi-wm-${l}-w${n}-biz`, book: `yoolmi-simb-${l}-w${n}` }[k]; let c = +(s.st[key] || 0);
      while (c < t && min > 0) { if (k === 'quiz' && qz >= 15) break; min -= m; s.log.appMin += m; if (k === 'quiz') qz++; if (k !== 'quiz' || rnd() < s.p) { c++; did++; if (k === 'vocab') coins += 5; } } put(key, c); if (c < t) left = true; if (min <= 0) break; }
    if (!left && min > 0) { put(`yoolmi-hw-${l}-w${n}`, 1); put(`yoolmi-qwater-${l}-w${n}`, 1); (s.log.chDone[l] = s.log.chDone[l] || []).push(d); } else break; }
  if (did) { s.stamp = (s.stamp || 0) + 1; coins += s.stamp % 7 ? 3 : 15; } const spare = min > 2; if (spare && !did) { s.log.idle++; if (s.log.firstIdle == null) s.log.firstIdle = d; }
  // 카페: 남은 시간이나 카페를 좋아하는 학생
  let cc = 0; const biz = s.cafe || (d % 3 === 0 ? 1 : 0); for (let i = 0; i < biz; i++) { const ok = Math.round(6 * s.p); cc += ok * 4; await call(s.uid, 'cafe_add_correct', { p_n: ok }); } s.log.earn += coins; s.log.cafe = (s.log.cafe || 0) + cc;
  let spend = 0; if (d % 10 === 9) spend = -Math.min(30, s.coins + coins); put('yoolmi-stamp', JSON.stringify({ n: s.stamp || 0, last: d }));
  await save(s, di, set, coins + spend, cc, d); if (d % 4 === 0) { await call(s.uid, 'cafe_profile_save_v2', { p_name: 'Cafe ' + s.id, p_look: { exp: 0, days: d, shop: { open: true }, eq: { room: 'wood' }, stock: { ju: 5 } }, p_hide: false }); const st = await call(s.uid, 'cafe_school_street', { p_q: '', p_sort: 'hearts', p_offset: 0, p_limit: 10 }); if (st.state !== 'ok') bug(s, d, '카페 거리 ' + st.state); else { const o = st.cafes.find((x) => !x.me); if (o) { const h = await call(s.uid, 'cafe_heart_v2', { p_to: o.id }); s.hs = h.state; } } } }
async function webDay(s, d, sp) { let min = s.webOn ? (s.webOn(d) || d < 0 ? s.web2 : 0) : s.web; if (!min && !s.webOn) return; const ls = sp.lessons; for (const l of ['LH', 'SS', 'GE']) if (s.log.webDone[l] == null && s.own[l] && ls.filter((x) => x.level === l).every((x) => x.done)) s.log.webDone[l] = d; if (!min) return; let L = ls.find((x) => x.open && !x.done && s.own[x.level] && !(s.askRefund || s.refund === 13 ? x.free : false)); if (!L) return; let sec = L.seconds; const dur = 3000;
  const pl = await call(s.uid, 'web_play_v2', { p_lesson: L.id, p_device: 'dev' + s.id }); if (pl.ok === false && pl.why !== 'not_ready') bug(s, d, '재생 ' + pl.why);
  for (let i = 0; i < min * 2; i++) { sec += 30; setClock(clock + 30e3); const r = await call(s.uid, 'web_save_progress', { p_lesson: L.id, p_seconds: Math.min(sec, dur), p_duration: dur }); s.log.webMin += .5; if (r.ok === false) { bug(s, d, L.id + ' 진도 저장 거절'); break; }
    if (sec >= dur) { L.done = true; const N = ls.find((x) => x.open && !x.done && s.own[x.level] && !(s.askRefund && x.free)); if (!N) break; L = N; sec = N.seconds; } }
  for (const l of ['LH', 'SS', 'GE']) if (s.log.webDone[l] == null && s.own[l] && ls.filter((x) => x.level === l).every((x) => x.done)) s.log.webDone[l] = d; }
async function exam(s, d, l) { const kind = { LH: 'LH_FIN', SS: 'SS_UP', GE: 'GE_FIN' }[l]; const e = await call(s.uid, 'exam_start', { p_kind: kind }); if (!e.ok) { if (e.why !== 'tomorrow') bug(s, d, `시험 시작 ${kind} ${e.why}`); return e.why; }
  const a = await one('select qids,perm from exam_attempts where id=$1', [e.id]); const prev = s.lastQ || []; const rep = a.qids.filter((x) => prev.includes(x)).length; s.lastQ = a.qids;
  const ans = a.perm.map((p) => rnd() < s.p ? p.indexOf(1) : (p.indexOf(1) + 1) % p.length); const r = await call(s.uid, 'exam_submit', { p_id: e.id, p_answers: ans }); s.log.exams.push(`${d}일 ${kind} ${r.score}/${r.total} ${r.passed ? '합격' : '탈락'}${prev.length ? ' 겹침 ' + rep : ''}`);
  if (!r.passed) { const b = await call(s.uid, 'exam_start', { p_kind: kind }); if (b.why !== 'tomorrow') bug(s, d, '떨어진 날 다시 시험이 열림'); } return r.passed; }
(async () => {
  q = new Client({ host: '/tmp/pgsim2', port: 5545, user: 'postgres', database: 'sim' }); await q.connect();
  for (const r of await all(`select p.proname n, p.proargnames a, array(select format_type(t,null) from unnest(coalesce(p.proallargtypes,p.proargtypes::oid[])) with ordinality x(t,o) order by o) t from pg_proc p join pg_namespace n on n.oid=p.pronamespace where nspname='public'`)) { const o = {}; (r.a || []).forEach((k, i) => o[k] = r.t[i]); sigs[r.n] = o; }
  await q.query(`truncate auth.users cascade`); await q.query(`truncate pay_events, pay_gifts, pay_tickets, admin_log, iv_slots, iv_log cascade`).catch((e) => console.log(e.message));
  const L = ONLY ? S.filter((s) => ONLY.includes(s.id)) : S; const adm = '00000000-0000-4000-9000-000000000001'; setClock(T0 - DAY);
  await q.query("insert into auth.users(id,email) values($1,'admin@sim.test')", [adm]); await q.query("update profiles set role='admin' where id=$1", [adm]); const t00 = Date.now();
  for (let d = 0; d < DAYS; d++) {
    const today = L.map((s) => ({ s, t: T0 + d * DAY + ((((s.h - (s.tz2 ? s.tz2(d) : s.tz)) + 9) % 24 + 24) % 24) * 3600e3 })).sort((a, b) => a.t - b.t);
    for (const { s, t } of today) { if (t > clock) setClock(t); else setClock(clock + 60e3);
      try {
      if (d === 0 || (s.gift && d === 1)) {
        if (s.gift && d === 0) { const buyer = L.find((x) => x.id === 1) || L[0]; if (!buyer.made) { buyer.made = 1; await q.query('insert into auth.users(id,email) values($1,$2)', [buyer.uid, buyer.mail]); } const r = await pay(buyer, 'LH', d, { gift: s.mail, x: 'g' }); if (r.to !== 'waiting') bug(s, d, '선물 대기 아님'); continue; }
        if (!s.made) { s.made = 1; await q.query('insert into auth.users(id,email) values($1,$2)', [s.uid, s.mail]); }
        if (s.gift) { s.ends.LH = addD(kd(clock), 50); s.own.LH = 1; s.log.ends.LH = s.ends.LH; }
        else { const cb = (await call(s.uid, 'my_space')).can; if (s.lv !== 'LH' && cb[s.lv]) bug(s, d, `처음 온 학생이 ${s.lv}를 바로 살 수 있음`);
          if (s.lv === 'GE' && s.cheat) { const r = await call(s.uid, 'pay_ticket', { p_level: 'GE' }); if (r.ok) bug(s, d, '꽃잎 결제표가 그냥 나감'); }
          if (s.lv !== 'LH') await call(adm, 'admin_unlock_level', { p_user: s.uid, p_level: s.lv, p_on: true, p_note: 'sim' }); await pay(s, s.lv, d);
          if (s.lv !== 'LH') { /* 앱은 씨앗부터: 앞 레벨은 한 것으로 */ ['LH', 'SS'].slice(0, s.lv === 'SS' ? 1 : 2).forEach((l) => { s.log.lvDone[l] = -1; }); }
          if (s.twice) { await pay(s, s.lv, d, { x: 1 }); } } }
      if (s.twice && d === 1) { const first = `txn_${s.id}_${s.lv}_0_0`; await refund(s, s.lv, d, first); const e = await one("select max(ends_at) e from web_purchases where user_id=$1 and status='active'", [s.uid]); const got = kd(+new Date(e.e)); const want = addD(kd(T0 + 3600e3), LD[s.lv]); if (got > addD(want, 1)) bug(s, d, `두 번 결제 뒤 첫 결제를 환불했는데 ${got}까지 열림(한 번 값이면 ${want}쯤)`); s.ends[s.lv] = got; s.log.ends[s.lv] = got; }
      if (s.refund === d) { const ri = await call(s.uid, 'my_refund_info'); s.log.ref = `${ri[0].watched_min}분 봄, 가능 ${ri[0].ok}`; if (!ri[0].ok) bug(s, d, '환불 기준 안쪽인데 안 됨: ' + JSON.stringify(ri[0])); await refund(s, 'LH', d, s.ref.LH); s.closed = { LH: 1 }; }
      if (s.askRefund === d) { const ri = await call(s.uid, 'my_refund_info'); s.log.ref = `${ri[0].watched_min}분 봄, 가능 ${ri[0].ok}`; if (ri[0].ok) bug(s, d, '50분 넘게 봤는데 환불 가능으로 나옴 ' + JSON.stringify(ri[0])); }
      const on = s.on(d, s) || (s.gift && d === 1); const cl = Object.keys(s.ends).find((l) => s.ends[l] && !s.closed?.[l] && [0, 1].some((x) => kd(clock) === addD(s.ends[l], x)));
      if (!on && !cl && d !== 0) continue; const { sp, g, mx } = await checkAccess(s, d);
      if (s.ext) for (const l in s.ends) { const n = l === 'LH' ? 3 : 5; const left = (Date.parse(s.ends[l]) - Date.parse(kd(clock))) / DAY; if (left > 8 && !s.exTry) { s.exTry = 1; const r = await call(s.uid, 'extend_my_access', { p_level: l }); if (r.ok || r.why !== 'early') bug(s, d, '너무 이른 연장 ' + JSON.stringify(r)); }
        if (left >= 0 && left <= 6 && !s.exd) { const r = await call(s.uid, 'extend_my_access', { p_level: l }); if (!r.ok) bug(s, d, '연장 실패 ' + r.why); else { s.exd = d; s.ends[l] = addD(s.ends[l], n); s.log.ext = `${d}일에 +${n}일 → ${s.ends[l]}`; if (kd(+new Date(r.ends_at)) !== s.ends[l]) bug(s, d, '연장 날짜 틀림'); const r2 = await call(s.uid, 'extend_my_access', { p_level: l }); if (r2.ok) bug(s, d, '연장이 두 번 됨'); } } }
      if (s.rebuy === d) { await pay(s, 'LH', d); }
      if (!on) continue; s.log.days++;
      if (mx < 0) { if (s.id === 7 && d >= 140) { const r = await call(s.uid, 'expire_my_progress'); s.log.expire = JSON.stringify(r); } continue; }
      if (s.cheat && d === 4) { const before = (await one('select carrots c from wallets where user_id=$1', [s.uid])).c; for (const f of ['pay_grant', 'admin_set_access', 'pay_open_level', 'admin_unlock_level', 'admin_adjust_carrots']) { try { await call(s.uid, f, f === 'pay_grant' ? { p_event_id: 'x', p_event_type: 'x', p_env: 'live', p_txn: 'x', p_user: s.uid, p_price: 'live_GE', p_amount: 0, p_currency: 'USD', p_country: 'PE', p_payload: {} } : f === 'admin_set_access' ? { p_user: s.uid, p_level: 'GE', p_ends: '2099-01-01' } : f === 'pay_open_level' ? { p_user: s.uid, p_level: 'GE', p_months: 9, p_txn: 'x', p_amount: 0, p_currency: 'USD', p_country: 'PE', p_env: 'live', p_action: 'x', p_extra: {} } : f === 'admin_unlock_level' ? { p_user: s.uid, p_level: 'GE', p_on: true, p_note: 'x' } : { p_user: s.uid, p_delta: 9999, p_note: 'x' }); bug(s, d, '학생이 ' + f + '를 부를 수 있음'); } catch (e) { s.log.block = (s.log.block || 0) + 1; } }
        const r = await call(s.uid, 'save_state_v4', { p_set: { 'yoolmi-coins': '99999', 'yoolmi-paid': '1' }, p_del: [], p_base_at: s.dev[0].base, p_coins_delta: 100000, p_cafe_delta: 100000, p_client_ver: 'hack' }); s.log.hack = `당근 +100000 → 서버 ${r.carrots}, 코인 ${r.cafe_coins}`; await q.query('update wallets set carrots=$2,cafe_coins=$3 where user_id=$1', [s.uid, s.coins, s.cafeC]); s.dev[0].base = r.state_at; }
      const g2 = s.cheat && d === 4 ? await call(s.uid, 'get_my_state') : g; await appDay(s, d, mx, g2); await webDay(s, d, sp);
      if (s.iv && s.log.webDone.SS != null && !s.ivst) { s.ivst = 1; await call(adm, 'admin_iv_add', { p_day: addD(kd(clock), 3), p_start: '10:00', p_count: 4, p_minutes: 15 }); await call(adm, 'admin_iv_add', { p_day: addD(kd(clock), 1), p_start: '09:00', p_count: 2, p_minutes: 15 }); const sl = await call(s.uid, 'iv_open_slots'); const id = (x) => sl[x].id; const r = []; r.push(await call(s.uid, 'iv_book', { p_slot: id(sl.length - 1) })); r.push(await call(s.uid, 'iv_book', { p_slot: id(0) })); r.push(await call(s.uid, 'iv_book', { p_slot: id(1) })); r.push(await call(s.uid, 'iv_book', { p_slot: id(sl.length - 1) })); s.log.iv = r.map((x) => x.ok ? (x.penalty ? '−1' : x.late ? '늦음(봐줌)' : 'ok') : x.why).join(' → '); s.ivId = (await call(s.uid, 'levelup_state')).iv; }
      if (s.iv && s.ivst === 1 && s.ivId?.booked && clock > Date.parse(s.ivId.booked.at)) { await call(adm, 'admin_iv_result', { p_slot: s.ivId.booked.id, p_result: 'pass' }); s.ivst = 2; const c = (await call(s.uid, 'my_space')).can; s.log.iv += ` → 합격, 꽃잎 구매 ${c.GE}`; if (!c.GE) bug(s, d, '면담 합격인데 꽃잎을 못 삼'); }
      for (const l of ['LH', 'SS', 'GE']) if (s.log.webDone[l] != null && !s.iv && !s.cert?.[l]) { const r = await exam(s, d, l); if (r === true) { (s.cert = s.cert || {})[l] = d; const nx = NEXT[l]; if (nx && s.up && s.log.lvDone[l] != null || nx && s.up) { const c = (await call(s.uid, 'my_space')).can; if (!c[nx]) bug(s, d, '합격했는데 다음 레벨을 못 삼'); else if (!s.own[nx]) await pay(s, nx, d); } } }
      } catch (e) { bug(s, d, '오류: ' + e.message.slice(0, 160)); }
    } }
  const sz = await all('select user_id u, pg_column_size(data) b from user_state'); const szm = Object.fromEntries(sz.map((x) => [x.u, x.b]));
  const tot = await one("select pg_size_pretty(pg_database_size('sim')) d, (select count(*) from web_purchases) p, (select sum(amount) from web_purchases where status='active') m, (select count(*) from admin_log) l");
  const out = { calls, sec: (Date.now() - t00) / 1000, tot, bugs, students: L.map((s) => ({ id: s.id, n: s.n, lv: s.lv, coins: s.coins, cafe: s.cafeC, bytes: szm[s.uid], cert: s.cert, ...s.log })) }; fs.writeFileSync('/tmp/sim/out3.json', JSON.stringify(out, null, 1));
  console.log(calls, 'calls', out.sec + 's', JSON.stringify(tot)); const g = {}; bugs.forEach((b) => { const k = b.s + '|' + b.m.replace(/\d+/g, '#').slice(0, 90); (g[k] = g[k] || { n: 0, ex: `${b.d}일 ${b.m}` }).n++; }); Object.entries(g).forEach(([k, v]) => console.log('BUG', k.split('|')[0], 'x' + v.n, v.ex));
  out.students.forEach((s) => console.log(s.id, s.n, s.lv, '접속', s.days, '앱분', Math.round(s.appMin), '강의분', Math.round(s.webMin), '앱완주', JSON.stringify(s.lvDone), '강의완주', JSON.stringify(s.webDone), '첫 빈날', s.firstIdle, '빈날', s.idle, '당근', s.coins, '코인', s.cafe, '끝', JSON.stringify(s.ends), s.ext || '', s.ref || '', s.iv || '', s.expire || '', s.hack || '', s.exams.slice(0, 4).join('; ') + (s.exams.length > 4 ? ` …(${s.exams.length}번)` : '')));
  await q.end(); fs.writeFileSync('/tmp/pgsim2/offset', '0'); process.exit(0);
})();
