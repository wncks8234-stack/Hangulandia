-- 2026-12-23 율미 결정: 새싹 → 꽃잎 올라가기(면담 또는 시험지), 꽃잎 수료 시험, 면담 예약
-- 시험지
--  - SS_UP(새싹 → 꽃잎): 새싹 강의 8개를 다 들어야 볼 수 있어요. 차시마다 3문제, 24문제 중 20개 이상이면 합격.
--  - GE_FIN(꽃잎 수료): 꽃잎 강의 8개를 다 들어야 볼 수 있어요. 차시마다 4문제, 32문제 중 28개 이상이면 합격.
--  - 떨어지면 다음 날(한국 날짜) 다시. 횟수 제한 없음. 문제는 볼 때마다 서버가 새로 뽑아요(지난번 문제는 되도록 빼요).
--  - 채점은 서버가 해요. 학생에게는 정답을 보내지 않아요.
-- 면담(새싹 → 꽃잎)
--  - 율미가 15분 칸을 올리고, 학생이 선착순으로 예약해요. 기회는 2번.
--  - 24시간 전까지는 몇 번이든 바꾸거나 취소해요. 24시간 안에 바꾸는 건 한 번만 그냥 넘어가요.
--    두 번째부터는 면담 기회 1번이 줄어요. 안 오면(no_show)도 1번이 줄어요.
--  - 기회를 다 쓰면 시험지로만 올라가요.
-- 합격하면 level_unlocks에 꽃잎(exam)을 열고 level_certs에 수료를 남겨요. 학생 공간에만 보여요.
-- 더하기만 해요: 새 표 6개, 새 함수.

create table if not exists public.exam_questions (
  id text primary key,
  level text not null check (level in ('SS','GE')),
  ch int not null check (ch between 1 and 8),
  ask_ko text not null default '', ask_es text not null default '',
  stem text not null default '', hint text not null default '',
  opts text[] not null,            -- opts[1] = 정답
  x_ko text not null default '', x_es text not null default '',
  active boolean not null default true
);
alter table public.exam_questions enable row level security; -- 정책 없음: 정답이 들어 있어 함수로만 읽어요
create index if not exists exam_questions_lc on public.exam_questions (level, ch) where active;

create table if not exists public.exam_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('SS_UP','GE_FIN')),
  qids text[] not null,
  perm jsonb not null,             -- 문제마다 보여 준 보기 순서(원래 번호)
  answers int[],
  score int, total int not null, need int not null,
  passed boolean,
  started_at timestamptz not null default now(),
  submitted_at timestamptz
);
alter table public.exam_attempts enable row level security; -- 정책 없음: 함수로만
create index if not exists exam_attempts_user on public.exam_attempts (user_id, kind, started_at desc);

create table if not exists public.level_certs (
  user_id uuid not null references auth.users(id) on delete cascade,
  level text not null check (level in ('SS','GE')),
  via text not null check (via in ('exam','interview','admin')),
  at timestamptz not null default now(),
  primary key (user_id, level)
);
alter table public.level_certs enable row level security;
create policy level_certs_own on public.level_certs for select to authenticated using (user_id = auth.uid());

create table if not exists public.iv_slots (
  id bigint generated always as identity primary key,
  starts_at timestamptz not null unique,
  minutes int not null default 15,
  booked_by uuid references auth.users(id) on delete set null,
  booked_at timestamptz,
  result text check (result in ('pass','fail','no_show')),
  result_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.iv_slots enable row level security; -- 정책 없음: 함수로만 (다른 학생 예약을 보지 않게)
create index if not exists iv_slots_booked on public.iv_slots (booked_by) where booked_by is not null;

create table if not exists public.iv_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  slot_id bigint,
  action text not null check (action in ('book','change','cancel','result')),
  late boolean not null default false,
  penalty boolean not null default false,
  detail jsonb,
  at timestamptz not null default now()
);
alter table public.iv_log enable row level security; -- 정책 없음
create index if not exists iv_log_user on public.iv_log (user_id, at);

create table if not exists public.iv_config (
  id int primary key default 1 check (id = 1),
  meet_url text,
  note_ko text, note_es text
);
alter table public.iv_config enable row level security; -- 정책 없음
insert into public.iv_config (id) values (1) on conflict do nothing;

-- 강의를 다 들었나 (레벨의 강의 전부 done)
create or replace function public.web_course_done(p_user uuid, p_level text)
returns boolean language sql stable security definer set search_path = public as $$
  select (select count(*) from public.web_lessons where level = p_level) > 0
     and not exists (select 1 from public.web_lessons l where l.level = p_level
       and not exists (select 1 from public.web_progress g where g.user_id = p_user and g.lesson_id = l.id and g.done));
$$;
revoke all on function public.web_course_done(uuid, text) from public, anon, authenticated;

-- 면담 기회 쓴 횟수 = 불합격 + 안 옴 + 24시간 안 변경 중 두 번째부터
create or replace function public.iv_used(p_user uuid)
returns int language sql stable security definer set search_path = public as $$
  select (select count(*) from public.iv_slots where booked_by = p_user and result in ('fail','no_show'))::int
       + (select count(*) from public.iv_log where user_id = p_user and penalty)::int;
$$;
revoke all on function public.iv_used(uuid) from public, anon, authenticated;

-- 올라가기 · 수료 상태 (학생 공간에서 부름)
create or replace function public.levelup_state()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); today date := public.kst_today(); r jsonb := '{}'::jsonb; k text; a record; s record;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  foreach k in array array['SS_UP','GE_FIN'] loop
    select * into a from public.exam_attempts where user_id = uid and kind = k order by started_at desc limit 1;
    r := r || jsonb_build_object(k, jsonb_build_object(
      'done', public.web_course_done(uid, case when k = 'SS_UP' then 'SS' else 'GE' end),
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
revoke all on function public.levelup_state() from public, anon;
grant execute on function public.levelup_state() to authenticated;

-- 시험 시작: 문제를 뽑아 보기를 섞어서 줘요(정답 없이). 오늘 열어 둔 시험이 있으면 같은 문제를 다시 줘요.
create or replace function public.exam_start(p_kind text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); lv text; per int; need int; today date := public.kst_today();
  a record; c int; ids text[] := '{}'; perm jsonb := '[]'::jsonb; q record; p int[]; recent text[];
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  if p_kind not in ('SS_UP','GE_FIN') then raise exception 'kind'; end if;
  lv := case when p_kind = 'SS_UP' then 'SS' else 'GE' end;
  per := case when p_kind = 'SS_UP' then 3 else 4 end;
  need := case when p_kind = 'SS_UP' then 20 else 28 end;
  if not exists (select 1 from public.profiles where id = uid and role in ('admin','staff')) then
    if not public.web_course_done(uid, lv) then return jsonb_build_object('ok', false, 'why', 'not_done'); end if;
  end if;
  if exists (select 1 from public.level_certs where user_id = uid and level = lv) then return jsonb_build_object('ok', false, 'why', 'passed'); end if;
  select * into a from public.exam_attempts where user_id = uid and kind = p_kind order by started_at desc limit 1;
  if a.id is not null and a.submitted_at is null and (a.started_at at time zone 'Asia/Seoul')::date = today then
    null; -- 오늘 연 시험을 이어서
  else
    if a.id is not null and a.submitted_at is null then
      update public.exam_attempts set submitted_at = a.started_at, score = 0, passed = false where id = a.id; -- 전날 열고 안 낸 시험은 그날 0점으로 닫아요
    end if;
    if exists (select 1 from public.exam_attempts where user_id = uid and kind = p_kind and passed is not true
                 and (submitted_at at time zone 'Asia/Seoul')::date >= today) then
      return jsonb_build_object('ok', false, 'why', 'tomorrow');
    end if;
    select coalesce(array_agg(x), '{}') into recent from (select unnest(t.qids) x from (select qids from public.exam_attempts
      where user_id = uid and kind = p_kind order by started_at desc limit 3) t) u;
    for c in 1..8 loop
      for q in (select id, cardinality(opts) n from public.exam_questions where level = lv and ch = c and active
                 order by (id = any(recent)), random() limit per) loop
        ids := ids || q.id;
        select array_agg(i order by random()) into p from generate_series(1, least(q.n, 4)) i;
        perm := perm || jsonb_build_array(to_jsonb(p));
      end loop;
    end loop;
    insert into public.exam_attempts (user_id, kind, qids, perm, total, need)
    values (uid, p_kind, ids, perm, cardinality(ids), need) returning * into a;
  end if;
  return jsonb_build_object('ok', true, 'id', a.id, 'total', a.total, 'need', a.need,
    'qs', (select jsonb_agg(jsonb_build_object('ch', e.ch, 'ask', jsonb_build_array(e.ask_ko, e.ask_es), 'stem', e.stem, 'hint', e.hint,
              'op', (select jsonb_agg(e.opts[(o.v)::int] order by o.n) from jsonb_array_elements_text(a.perm -> (t.n - 1)::int) with ordinality o(v, n)))
            order by t.n)
           from unnest(a.qids) with ordinality t(id, n) join public.exam_questions e on e.id = t.id));
end $$;
revoke all on function public.exam_start(text) from public, anon;
grant execute on function public.exam_start(text) to authenticated;

-- 시험 내기: 서버가 채점. 합격이면 수료 · 꽃잎 열기
create or replace function public.exam_submit(p_id bigint, p_answers int[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); a record; i int; sc int := 0; ok boolean; lv text; wrong jsonb := '[]'::jsonb; v_pick int;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  select * into a from public.exam_attempts where id = p_id and user_id = uid for update;
  if a.id is null then return jsonb_build_object('ok', false, 'why', 'none'); end if;
  if a.submitted_at is not null then return jsonb_build_object('ok', false, 'why', 'closed'); end if;
  if p_answers is null or cardinality(p_answers) <> a.total then return jsonb_build_object('ok', false, 'why', 'answers'); end if;
  for i in 1..a.total loop
    v_pick := p_answers[i];
    -- 고른 보기(0부터)가 원래 1번(정답)이면 맞음
    if v_pick is not null and v_pick >= 0 and v_pick < jsonb_array_length(a.perm -> (i - 1)) and ((a.perm -> (i - 1)) ->> v_pick)::int = 1 then
      sc := sc + 1;
    else
      wrong := wrong || to_jsonb(i);
    end if;
  end loop;
  ok := sc >= a.need;
  update public.exam_attempts set answers = p_answers, score = sc, passed = ok, submitted_at = now() where id = a.id;
  lv := case when a.kind = 'SS_UP' then 'SS' else 'GE' end;
  if ok then
    insert into public.level_certs (user_id, level, via) values (uid, lv, 'exam') on conflict do nothing;
    if a.kind = 'SS_UP' then
      insert into public.level_unlocks (user_id, level, source, active, note) values (uid, 'GE', 'exam', true, 'SS_UP exam')
      on conflict (user_id, level) do update set active = true, source = 'exam', at = now();
    end if;
  end if;
  insert into public.admin_log (admin_id, target_id, action, detail)
  values (uid, uid, 'exam_' || lower(a.kind), jsonb_build_object('score', sc, 'total', a.total, 'passed', ok));
  return jsonb_build_object('ok', true, 'score', sc, 'total', a.total, 'need', a.need, 'passed', ok, 'wrong', wrong);
end $$;
revoke all on function public.exam_submit(bigint, int[]) from public, anon;
grant execute on function public.exam_submit(bigint, int[]) to authenticated;

-- 학생: 예약할 수 있는 칸 (지금부터 1시간 뒤 ~ 30일)
create or replace function public.iv_open_slots()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'at', starts_at, 'min', minutes) order by starts_at), '[]'::jsonb)
  from public.iv_slots where booked_by is null and starts_at > now() + interval '1 hour' and starts_at < now() + interval '30 days';
$$;
revoke all on function public.iv_open_slots() from public, anon;
grant execute on function public.iv_open_slots() to authenticated;

-- 학생: 예약 · 바꾸기 (이미 예약이 있으면 바꾸기)
create or replace function public.iv_book(p_slot bigint)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); cur record; s record; v_late boolean := false; v_pen boolean := false; nlate int;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  if not exists (select 1 from public.profiles where id = uid and role in ('admin','staff')) and not public.web_course_done(uid, 'SS') then
    return jsonb_build_object('ok', false, 'why', 'not_done'); end if;
  if exists (select 1 from public.level_certs where user_id = uid and level = 'SS') then return jsonb_build_object('ok', false, 'why', 'passed'); end if;
  select * into cur from public.iv_slots where booked_by = uid and result is null and starts_at > now() for update;
  if cur.id = p_slot then return jsonb_build_object('ok', true, 'same', true); end if;
  if cur.id is not null then
    v_late := cur.starts_at < now() + interval '24 hours';
    if v_late then
      select count(*) into nlate from public.iv_log where user_id = uid and iv_log.late;
      v_pen := nlate >= 1;
    end if;
  end if;
  if public.iv_used(uid) + (case when v_pen then 1 else 0 end) >= 2 then return jsonb_build_object('ok', false, 'why', 'no_chance'); end if;
  select * into s from public.iv_slots where id = p_slot for update;
  if s.id is null or s.booked_by is not null or s.starts_at <= now() + interval '1 hour' then return jsonb_build_object('ok', false, 'why', 'taken'); end if;
  if cur.id is not null then
    update public.iv_slots set booked_by = null, booked_at = null where id = cur.id;
  end if;
  update public.iv_slots set booked_by = uid, booked_at = now() where id = p_slot;
  insert into public.iv_log (user_id, slot_id, action, late, penalty, detail)
  values (uid, p_slot, case when cur.id is null then 'book' else 'change' end, v_late, v_pen, jsonb_build_object('from', cur.starts_at, 'to', s.starts_at));
  return jsonb_build_object('ok', true, 'at', s.starts_at, 'late', v_late, 'penalty', v_pen, 'used', public.iv_used(uid));
end $$;
revoke all on function public.iv_book(bigint) from public, anon;
grant execute on function public.iv_book(bigint) to authenticated;

-- 학생: 예약 취소
create or replace function public.iv_cancel()
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); cur record; v_late boolean := false; v_pen boolean := false; nlate int;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  select * into cur from public.iv_slots where booked_by = uid and result is null and starts_at > now() for update;
  if cur.id is null then return jsonb_build_object('ok', false, 'why', 'none'); end if;
  v_late := cur.starts_at < now() + interval '24 hours';
  if v_late then select count(*) into nlate from public.iv_log where user_id = uid and iv_log.late; v_pen := nlate >= 1; end if;
  update public.iv_slots set booked_by = null, booked_at = null where id = cur.id;
  insert into public.iv_log (user_id, slot_id, action, late, penalty, detail) values (uid, cur.id, 'cancel', v_late, v_pen, jsonb_build_object('at', cur.starts_at));
  return jsonb_build_object('ok', true, 'late', v_late, 'penalty', v_pen, 'used', public.iv_used(uid));
end $$;
revoke all on function public.iv_cancel() from public, anon;
grant execute on function public.iv_cancel() to authenticated;

-- 관리자: 칸 올리기 (한국 날짜 · 시작 시각 · 칸 수, 15분씩 이어서)
create or replace function public.admin_iv_add(p_day date, p_start time, p_count int, p_minutes int default 15)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare i int; t timestamptz; n int := 0;
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  if p_count < 1 or p_count > 40 then raise exception 'count'; end if;
  for i in 0..p_count - 1 loop
    t := ((p_day + p_start) at time zone 'Asia/Seoul') + make_interval(mins => i * p_minutes);
    if t > now() then
      insert into public.iv_slots (starts_at, minutes) values (t, p_minutes) on conflict (starts_at) do nothing;
      if found then n := n + 1; end if;
    end if;
  end loop;
  return jsonb_build_object('ok', true, 'added', n);
end $$;
revoke all on function public.admin_iv_add(date, time, int, int) from public, anon;
grant execute on function public.admin_iv_add(date, time, int, int) to authenticated;

-- 관리자: 빈 칸 지우기 (예약된 칸은 못 지워요)
create or replace function public.admin_iv_del(p_slot bigint)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  delete from public.iv_slots where id = p_slot and booked_by is null;
  if not found then return jsonb_build_object('ok', false, 'why', 'booked'); end if;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.admin_iv_del(bigint) from public, anon;
grant execute on function public.admin_iv_del(bigint) to authenticated;

-- 관리자: 칸 목록 (어제부터 30일)
create or replace function public.admin_iv_list()
returns jsonb language plpgsql stable security definer set search_path = public, auth as $$
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  return jsonb_build_object(
    'meet', (select meet_url from public.iv_config where id = 1),
    'slots', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'at', s.starts_at, 'min', s.minutes, 'result', s.result,
        'user', s.booked_by, 'email', u.email, 'name', coalesce(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', ''),
        'used', case when s.booked_by is null then null else public.iv_used(s.booked_by) end,
        'late', case when s.booked_by is null then null else (select count(*) from public.iv_log l where l.user_id = s.booked_by and l.late) end)
      order by s.starts_at)
      from public.iv_slots s left join auth.users u on u.id = s.booked_by
      where s.starts_at > now() - interval '1 day' and s.starts_at < now() + interval '31 days'), '[]'::jsonb));
end $$;
revoke all on function public.admin_iv_list() from public, anon;
grant execute on function public.admin_iv_list() to authenticated;

-- 관리자: 면담 결과 (합격 · 불합격 · 안 옴)
create or replace function public.admin_iv_result(p_slot bigint, p_result text)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare s record;
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  if p_result not in ('pass','fail','no_show') then raise exception 'result'; end if;
  select * into s from public.iv_slots where id = p_slot for update;
  if s.id is null or s.booked_by is null then return jsonb_build_object('ok', false, 'why', 'empty'); end if;
  update public.iv_slots set result = p_result, result_at = now() where id = p_slot;
  insert into public.iv_log (user_id, slot_id, action, detail) values (s.booked_by, p_slot, 'result', jsonb_build_object('result', p_result, 'by', auth.uid()));
  if p_result = 'pass' then
    insert into public.level_certs (user_id, level, via) values (s.booked_by, 'SS', 'interview') on conflict do nothing;
    insert into public.level_unlocks (user_id, level, source, active, by_admin, note) values (s.booked_by, 'GE', 'exam', true, auth.uid(), 'interview')
    on conflict (user_id, level) do update set active = true, source = 'exam', by_admin = auth.uid(), at = now();
  end if;
  insert into public.admin_log (admin_id, target_id, action, detail)
  values (auth.uid(), s.booked_by, 'iv_result', jsonb_build_object('result', p_result, 'at', s.starts_at));
  return jsonb_build_object('ok', true, 'used', public.iv_used(s.booked_by));
end $$;
revoke all on function public.admin_iv_result(bigint, text) from public, anon;
grant execute on function public.admin_iv_result(bigint, text) to authenticated;

-- 관리자: 구글 미트 주소 (면담 하루 전부터 예약한 학생에게 보여요)
create or replace function public.admin_iv_meet(p_url text)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  if p_url is not null and p_url !~ '^https://meet\.google\.com/' then return jsonb_build_object('ok', false, 'why', 'url'); end if;
  update public.iv_config set meet_url = p_url where id = 1;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.admin_iv_meet(text) from public, anon;
grant execute on function public.admin_iv_meet(text) to authenticated;
