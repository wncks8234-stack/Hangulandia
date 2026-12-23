-- 2026-12-23 율미 결정(오후): 시험 문제는 레벨마다 50개를 정해 두고 무작위로 뽑아요. 듣기 · 그림 · 꼬는 문제 없이 핵심 개념만.
--  씨앗 수료(LH_FIN) 12문제 중 8개 · 새싹 → 꽃잎(SS_UP) 15문제 중 10개 · 꽃잎 수료(GE_FIN) 16문제 중 10개
--  씨앗 시험에 합격해야 새싹 결제가 열려요(레벨 테스트 뒤 상담, 새싹 · 꽃잎을 산 적 있음, 운영자는 그대로).
--  지난 문제(v1, 앱 퀴즈에서 가져온 384개)는 지우지 않고 active = false로 꺼 둬요.
alter table public.exam_questions drop constraint if exists exam_questions_level_check;
alter table public.exam_questions add constraint exam_questions_level_check check (level in ('LH','SS','GE'));
alter table public.exam_attempts drop constraint if exists exam_attempts_kind_check;
alter table public.exam_attempts add constraint exam_attempts_kind_check check (kind in ('LH_FIN','SS_UP','GE_FIN'));
alter table public.level_certs drop constraint if exists level_certs_level_check;
alter table public.level_certs add constraint level_certs_level_check check (level in ('LH','SS','GE'));

create or replace function public.exam_conf(p_kind text, out lv text, out total int, out need int)
language sql immutable set search_path = public as $$
  select case p_kind when 'LH_FIN' then 'LH' when 'SS_UP' then 'SS' else 'GE' end,
         case p_kind when 'LH_FIN' then 12 when 'SS_UP' then 15 else 16 end,
         case p_kind when 'LH_FIN' then 8 else 10 end;
$$;
revoke all on function public.exam_conf(text) from public, anon, authenticated;

create or replace function public.levelup_state()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); today date := public.kst_today(); r jsonb := '{}'::jsonb; k text; a record; s record; cf record;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  foreach k in array array['LH_FIN','SS_UP','GE_FIN'] loop
    cf := public.exam_conf(k);
    select * into a from public.exam_attempts where user_id = uid and kind = k order by started_at desc limit 1;
    r := r || jsonb_build_object(k, jsonb_build_object(
      'done', public.web_course_done(uid, cf.lv), 'total', cf.total, 'need', cf.need,
      'last', case when a.id is null then null else jsonb_build_object('score', a.score, 'total', a.total, 'need', a.need, 'passed', a.passed,
                 'at', coalesce(a.submitted_at, a.started_at), 'open', a.submitted_at is null) end,
      'wait', a.id is not null and a.passed is not true and ((coalesce(a.submitted_at, a.started_at) at time zone 'Asia/Seoul')::date >= today) and a.submitted_at is not null,
      'tries', (select count(*) from public.exam_attempts where user_id = uid and kind = k and submitted_at is not null)));
  end loop;
  select * into s from public.iv_slots where booked_by = uid and result is null and starts_at > now() - interval '30 minutes' order by starts_at limit 1;
  r := r || jsonb_build_object(
    'certs', coalesce((select jsonb_object_agg(level, jsonb_build_object('at', at, 'via', via)) from public.level_certs where user_id = uid), '{}'::jsonb),
    'iv', jsonb_build_object('used', public.iv_used(uid), 'max', 2,
      'late', (select count(*) from public.iv_log where user_id = uid and late),
      'booked', case when s.id is null then null else jsonb_build_object('id', s.id, 'at', s.starts_at, 'min', s.minutes,
                 'meet', case when s.starts_at < now() + interval '1 day' then (select meet_url from public.iv_config where id = 1) end) end,
      'results', coalesce((select jsonb_agg(jsonb_build_object('at', starts_at, 'result', result) order by starts_at) from public.iv_slots where booked_by = uid and result is not null), '[]'::jsonb)));
  return r;
end $$;

create or replace function public.exam_start(p_kind text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); cf record; today date := public.kst_today();
  a record; ids text[] := '{}'; perm jsonb := '[]'::jsonb; q record; p int[]; recent text[];
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  if p_kind not in ('LH_FIN','SS_UP','GE_FIN') then raise exception 'kind'; end if;
  cf := public.exam_conf(p_kind);
  if not exists (select 1 from public.profiles where id = uid and role in ('admin','staff')) then
    if not public.web_course_done(uid, cf.lv) then return jsonb_build_object('ok', false, 'why', 'not_done'); end if;
  end if;
  if exists (select 1 from public.level_certs where user_id = uid and level = cf.lv) then return jsonb_build_object('ok', false, 'why', 'passed'); end if;
  select * into a from public.exam_attempts where user_id = uid and kind = p_kind order by started_at desc limit 1;
  if a.id is not null and a.submitted_at is null and (a.started_at at time zone 'Asia/Seoul')::date = today
     and a.total = cf.total then
    null; -- 오늘 연 시험을 이어서
  else
    if a.id is not null and a.submitted_at is null then
      update public.exam_attempts set submitted_at = a.started_at, score = 0, passed = false where id = a.id; -- 안 낸 시험은 0점으로 닫아요
    end if;
    if exists (select 1 from public.exam_attempts where user_id = uid and kind = p_kind and passed is not true
                 and answers is not null and (submitted_at at time zone 'Asia/Seoul')::date >= today) then
      return jsonb_build_object('ok', false, 'why', 'tomorrow');
    end if;
    select coalesce(array_agg(x), '{}') into recent from (select unnest(t.qids) x from (select qids from public.exam_attempts
      where user_id = uid and kind = p_kind order by started_at desc limit 2) t) u;
    -- 50개 중에서 무작위로, 강마다 고르게(강마다 1번째 → 2번째 … 순서로), 지난 두 번 문제는 되도록 뒤로
    for q in (select z.id, z.n from (
                select e.id, e.ch, cardinality(e.opts) n,
                       row_number() over (partition by e.ch order by (e.id = any(recent)), random()) rk
                from public.exam_questions e where e.level = cf.lv and e.active) z
              order by z.rk, (z.id = any(recent)), random() limit cf.total) loop
      ids := ids || q.id;
      select array_agg(i order by random()) into p from generate_series(1, least(q.n, 4)) i;
      perm := perm || jsonb_build_array(to_jsonb(p));
    end loop;
    insert into public.exam_attempts (user_id, kind, qids, perm, total, need)
    values (uid, p_kind, ids, perm, cardinality(ids), cf.need) returning * into a;
  end if;
  return jsonb_build_object('ok', true, 'id', a.id, 'total', a.total, 'need', a.need,
    'qs', (select jsonb_agg(jsonb_build_object('ch', e.ch, 'ask', jsonb_build_array(e.ask_ko, e.ask_es), 'stem', e.stem, 'hint', e.hint,
              'op', (select jsonb_agg(e.opts[(o.v)::int] order by o.n) from jsonb_array_elements_text(a.perm -> (t.n - 1)::int) with ordinality o(v, n)))
            order by t.n)
           from unnest(a.qids) with ordinality t(id, n) join public.exam_questions e on e.id = t.id));
end $$;

create or replace function public.exam_submit(p_id bigint, p_answers int[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); a record; i int; sc int := 0; ok boolean; cf record; wrong jsonb := '[]'::jsonb; v_pick int;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  select * into a from public.exam_attempts where id = p_id and user_id = uid for update;
  if a.id is null then return jsonb_build_object('ok', false, 'why', 'none'); end if;
  if a.submitted_at is not null then return jsonb_build_object('ok', false, 'why', 'closed'); end if;
  if p_answers is null or cardinality(p_answers) <> a.total then return jsonb_build_object('ok', false, 'why', 'answers'); end if;
  for i in 1..a.total loop
    v_pick := p_answers[i];
    if v_pick is not null and v_pick >= 0 and v_pick < jsonb_array_length(a.perm -> (i - 1)) and ((a.perm -> (i - 1)) ->> v_pick)::int = 1 then
      sc := sc + 1;
    else
      wrong := wrong || to_jsonb(i);
    end if;
  end loop;
  ok := sc >= a.need;
  update public.exam_attempts set answers = p_answers, score = sc, passed = ok, submitted_at = now() where id = a.id;
  cf := public.exam_conf(a.kind);
  if ok then
    insert into public.level_certs (user_id, level, via) values (uid, cf.lv, 'exam') on conflict do nothing;
    if a.kind in ('LH_FIN','SS_UP') then
      insert into public.level_unlocks (user_id, level, source, active, note)
      values (uid, case when a.kind = 'LH_FIN' then 'SS' else 'GE' end, 'exam', true, a.kind || ' exam')
      on conflict (user_id, level) do update set active = true, source = 'exam', at = now();
    end if;
  end if;
  insert into public.admin_log (admin_id, target_id, action, detail)
  values (uid, uid, 'exam_' || lower(a.kind), jsonb_build_object('score', sc, 'total', a.total, 'passed', ok));
  return jsonb_build_object('ok', true, 'score', sc, 'total', a.total, 'need', a.need, 'passed', ok, 'wrong', wrong);
end $$;

-- 살 수 있는 레벨 (2026-12-23 오후)
--  씨앗: 누구나
--  새싹: 운영자 · 씨앗 수료 시험 합격 · 관리자가 열어 줌(레벨 테스트 뒤 상담) · 새싹이나 꽃잎을 산 적 있음
--  꽃잎: 운영자 · 꽃잎을 산 적 있음 · 새싹 → 꽃잎 합격(시험지 · 면담)
create or replace function public.web_can_buy(p_user uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  with b as (select level from public.web_purchases where user_id = p_user and status in ('active','refunded') group by level),
       u as (select level from public.level_unlocks where user_id = p_user and active),
       s as (select role in ('admin','staff') st from public.profiles where id = p_user)
  select jsonb_build_object('LH', true,
    'SS', coalesce((select st from s), false) or exists (select 1 from b where level in ('SS','GE')) or exists (select 1 from u)
          or exists (select 1 from public.level_certs where user_id = p_user and level = 'LH'),
    'GE', coalesce((select st from s), false) or exists (select 1 from b where level = 'GE') or exists (select 1 from u where level = 'GE'));
$$;
revoke all on function public.web_can_buy(uuid) from public, anon, authenticated;
