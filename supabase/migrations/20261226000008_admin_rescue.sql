-- 2026-12-26 13:48 율미 승인 "응 좋다": 오류가 났을 때 관리자가 하는 일 4가지. 더하기만 해요(기존 함수 · 표는 그대로).
-- 1) 공부 기록 사본 7일 + 되돌리기  2) 앱 오류 보기  3) 공지(app_config 'notice')  4) 이용 기간 한 번에 늘리기

-- 1) 사본 --------------------------------------------------------------------
create table if not exists public.state_backups (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('daily', 'before')),   -- daily: 하루 한 번 / before: 기록이 지워지거나 되돌리기 바로 전
  since date not null,                                       -- 이 내용이 처음 저장된 날
  day date not null,                                         -- 이 내용이 마지막으로 맞았던 날
  at timestamptz not null default now(),
  data jsonb not null, items jsonb, carrots int, cafe_coins int, client_ver text, hash text
);
create unique index if not exists state_backups_daily on public.state_backups (user_id, day) where kind = 'daily';
create index if not exists state_backups_user on public.state_backups (user_id, at desc);
alter table public.state_backups enable row level security;
revoke all on public.state_backups from public, anon, authenticated;

create or replace function public.hl_state_where(d jsonb, m int)
returns jsonb language plpgsql immutable set search_path to 'public' as $$
declare c text; nw int; q int; i int := 0; lv text; ch int; fin text;
begin
  foreach c in array array['LH','SS','GE'] loop
    exit when lv is not null or (i > 0 and i > m);
    nw := case when c = 'LH' then 4 else 8 end; q := 0;
    if d->>('yoolmi-grad-' || c) = '1' then q := nw;
    else while q < nw and d->>('yoolmi-hw-' || c || '-w' || (q + 1)) = '1' loop q := q + 1; end loop; end if;
    if q < nw then lv := c; ch := q + 1; else fin := c; end if;
    i := i + 1;
  end loop;
  return jsonb_build_object('lv', lv, 'ch', ch, 'fin', fin,
    'books', (select count(*) from jsonb_each_text(d) e where e.key like 'yoolmi-book-%' and e.value = '1'));
end $$;
revoke all on function public.hl_state_where(jsonb, int) from public, anon, authenticated;

create or replace function public.hl_backup_daily()
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare td date := public.kst_today(); n1 int; n2 int; n3 int;
begin
  create temp table _s on commit drop as
    select u.user_id, u.data, w.items, w.carrots, w.cafe_coins, u.client_ver,
           md5(u.data::text || coalesce(w.items::text, '') || coalesce(w.carrots, 0) || '/' || coalesce(w.cafe_coins, 0)) h
    from public.user_state u left join public.wallets w on w.user_id = u.user_id
    where u.data is not null and u.data <> '{}'::jsonb;
  -- 바뀐 게 없으면 새로 만들지 않고 마지막 사본의 날짜만 오늘로 (쉬는 학생은 사본 1개)
  update public.state_backups b set day = td, at = now() from _s s
    where b.user_id = s.user_id and b.kind = 'daily' and b.hash = s.h
      and b.id = (select x.id from public.state_backups x where x.user_id = s.user_id and x.kind = 'daily' order by x.day desc, x.id desc limit 1);
  get diagnostics n1 = row_count;
  insert into public.state_backups (user_id, kind, since, day, data, items, carrots, cafe_coins, client_ver, hash)
    select s.user_id, 'daily', td, td, s.data, s.items, s.carrots, s.cafe_coins, s.client_ver, s.h from _s s
    where not exists (select 1 from public.state_backups b where b.user_id = s.user_id and b.kind = 'daily' and b.day = td and b.hash = s.h)
    on conflict (user_id, day) where kind = 'daily' do update
      set data = excluded.data, items = excluded.items, carrots = excluded.carrots, cafe_coins = excluded.cafe_coins, client_ver = excluded.client_ver, hash = excluded.hash, since = excluded.since, at = now();
  get diagnostics n2 = row_count;
  delete from public.state_backups where day < td - 7;
  get diagnostics n3 = row_count;
  return jsonb_build_object('same', n1, 'saved', n2, 'removed', n3);
end $$;
revoke all on function public.hl_backup_daily() from public, anon, authenticated;

-- 기록이 통째로 지워지거나 절반 넘게 줄면, 지워지기 바로 전 것을 남김(한 시간에 한 번). 사본을 못 만들어도 저장은 막지 않음.
create or replace function public.user_state_guard_copy()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare a int; b int;
begin
  if old.data is null or old.data = '{}'::jsonb or new.data is not distinct from old.data or current_setting('hl.nocopy', true) = '1' then return new; end if;
  begin
    select count(*) into a from jsonb_object_keys(old.data);
    if a < 10 then return new; end if;
    select count(*) into b from jsonb_object_keys(coalesce(new.data, '{}'::jsonb));
    if b * 2 >= a then return new; end if;
    if exists (select 1 from public.state_backups where user_id = old.user_id and kind = 'before' and at > now() - interval '1 hour') then return new; end if;
    insert into public.state_backups (user_id, kind, since, day, data, items, carrots, cafe_coins, client_ver)
      select old.user_id, 'before', public.kst_today(), public.kst_today(), old.data, w.items, w.carrots, w.cafe_coins, old.client_ver
      from (select 1) z left join public.wallets w on w.user_id = old.user_id;
  exception when others then null; end;
  return new;
end $$;
revoke all on function public.user_state_guard_copy() from public, anon, authenticated;
create or replace trigger user_state_guard_copy before update of data on public.user_state for each row execute function public.user_state_guard_copy();

create or replace function public.admin_backup_list(p_user uuid)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare m int;
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  m := public.app_max_level(p_user);
  return jsonb_build_object(
    'now', (select public.hl_state_where(coalesce(u.data, '{}'::jsonb), m) || jsonb_build_object('at', u.updated_at, 'ver', u.client_ver, 'carrots', w.carrots, 'coins', w.cafe_coins)
            from public.user_state u left join public.wallets w on w.user_id = u.user_id where u.user_id = p_user),
    'list', coalesce((select jsonb_agg(public.hl_state_where(b.data, m) || jsonb_build_object('id', b.id, 'kind', b.kind, 'since', b.since, 'day', b.day, 'at', b.at, 'carrots', b.carrots, 'coins', b.cafe_coins) order by b.at desc, b.id desc)
            from public.state_backups b where b.user_id = p_user), '[]'::jsonb));
end $$;
revoke all on function public.admin_backup_list(uuid) from public, anon;
grant execute on function public.admin_backup_list(uuid) to authenticated;

create or replace function public.admin_backup_restore(p_id bigint, p_user uuid)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare b public.state_backups%rowtype; o jsonb;
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  select * into b from public.state_backups where id = p_id and user_id = p_user;
  if not found then return jsonb_build_object('ok', false, 'why', 'gone'); end if;
  insert into public.wallets (user_id) values (p_user) on conflict (user_id) do nothing;
  perform 1 from public.wallets where user_id = p_user for update;
  select data into o from public.user_state where user_id = p_user for update;
  -- 되돌리기 전 지금 기록도 남겨서 다시 취소할 수 있게
  if o is not null and o <> '{}'::jsonb then
    insert into public.state_backups (user_id, kind, since, day, data, items, carrots, cafe_coins, client_ver)
      select p_user, 'before', public.kst_today(), public.kst_today(), o, w.items, w.carrots, w.cafe_coins, u.client_ver
      from public.wallets w join public.user_state u on u.user_id = w.user_id where w.user_id = p_user;
  end if;
  perform set_config('hl.nocopy', '1', true);
  insert into public.user_state (user_id, data, client_ver, updated_at) values (p_user, b.data, b.client_ver, clock_timestamp())
    on conflict (user_id) do update set data = excluded.data, client_ver = coalesce(public.user_state.client_ver, excluded.client_ver), updated_at = clock_timestamp();
  perform set_config('hl.nocopy', '', true);
  update public.wallets set items = coalesce(b.items, items), carrots = coalesce(b.carrots, carrots), cafe_coins = coalesce(b.cafe_coins, cafe_coins), updated_at = now() where user_id = p_user;
  insert into public.admin_log (admin_id, target_id, action, detail)
    values (auth.uid(), p_user, 'state_restore', jsonb_build_object('day', b.day, 'kind', b.kind, 'backup', b.id));
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.admin_backup_restore(bigint, uuid) from public, anon;
grant execute on function public.admin_backup_restore(bigint, uuid) to authenticated;

-- 2) 앱 오류 ------------------------------------------------------------------
-- 오류가 아닌 기록(로그인 순서 메모, 화면 크기 알림, 새 버전 갈아타기)은 뺌
create or replace function public.hl_err_noise(m text) returns boolean language sql immutable set search_path to 'public' as $$
  select m ~ '^(auth trail|mpdiag|ResizeObserver|version mismatch)' or m like '%update a ServiceWorker%' $$;
revoke all on function public.hl_err_noise(text) from public, anon, authenticated;

create or replace function public.admin_student_errors(p_user uuid)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(x) from (
    select jsonb_build_object('msg', left(msg, 160), 'n', count(*), 'last', max(at), 'web', bool_or(page like 'me:%'), 'ver', (array_agg(ver order by at desc))[1], 'page', (array_agg(page order by at desc))[1]) x
    from public.client_errors where user_id = p_user and at > now() - interval '30 days' and not public.hl_err_noise(msg)
    group by left(msg, 160) order by max(at) desc limit 12) t), '[]'::jsonb);
end $$;
revoke all on function public.admin_student_errors(uuid) from public, anon;
grant execute on function public.admin_student_errors(uuid) to authenticated;

create or replace function public.admin_ops_status_v2()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare r jsonb := public.admin_ops_status(); v jsonb; n int; u int; mx int; rows jsonb; nt jsonb; c int;
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  v := coalesce(r->'lights', '[]'::jsonb);
  select count(*), count(distinct user_id) into n, u from public.client_errors where page not like 'me:%' and at > now() - interval '24 hours' and not public.hl_err_noise(msg);
  if n > 0 then
    select jsonb_agg(x order by (x->>'u')::int desc, (x->>'n')::int desc), max((x->>'u')::int) into rows, mx from (
      select jsonb_build_object('msg', left(msg, 120), 'n', count(*), 'u', count(distinct user_id), 'last', max(at)) x
      from public.client_errors where page not like 'me:%' and at > now() - interval '24 hours' and not public.hl_err_noise(msg)
      group by left(msg, 120) order by count(distinct user_id) desc, count(*) desc limit 8) t;
    v := v || jsonb_build_object('lv', case when mx >= 5 then 'red' else 'yellow' end, 'key', 'app_errors', 'n', n, 'items', rows,
      'text', '앱에서 최근 24시간 오류가 ' || n || '번 났어요 (학생 ' || u || '명)',
      'todo', case when mx >= 5 then '같은 오류를 여러 학생이 겪고 있어요. 이 화면을 Claude에게 보여 주고, 아래에서 공지를 띄워요' else '한두 명이면 인터넷 끊김일 수 있어요. 같은 오류가 늘어나면 Claude에게 보여 줘요' end);
  end if;
  select value into nt from public.app_config where key = 'notice';
  if (nt->>'on')::boolean and (nt->>'at')::timestamptz < now() - interval '2 days' then
    v := v || jsonb_build_object('lv', 'yellow', 'key', 'notice_old', 'n', 1, 'text', '공지가 이틀 넘게 켜져 있어요', 'todo', '문제가 끝났으면 아래에서 공지를 꺼요');
  end if;
  select count(*) into c from public.state_backups where kind = 'daily' and at > now() - interval '30 hours';
  if c = 0 and exists (select 1 from public.user_state where data <> '{}'::jsonb) then
    v := v || jsonb_build_object('lv', 'grey', 'key', 'backup_stale', 'n', 1, 'text', '공부 기록 사본이 하루 넘게 안 만들어졌어요', 'todo', 'Claude에게 알려요');
  end if;
  return r || jsonb_build_object('lights', v, 'notice', nt, 'backups', c,
    'level', case when v @> '[{"lv":"red"}]' then 'red' when v @> '[{"lv":"grey"}]' then 'grey' when v @> '[{"lv":"yellow"}]' then 'yellow' else 'green' end);
end $$;
revoke all on function public.admin_ops_status_v2() from public, anon;
grant execute on function public.admin_ops_status_v2() to authenticated;

-- 3) 공지 ---------------------------------------------------------------------
create or replace function public.admin_notice_set(p_on boolean, p_ko text default null, p_es text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare v jsonb; k text := btrim(coalesce(p_ko, '')); e text := btrim(coalesce(p_es, ''));
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  if p_on then
    if k = '' or e = '' then return jsonb_build_object('ok', false, 'why', 'empty'); end if;
    if length(k) > 120 or length(e) > 160 then return jsonb_build_object('ok', false, 'why', 'long'); end if;
    v := jsonb_build_object('on', true, 'id', to_char(clock_timestamp(), 'YYMMDDHH24MISS'), 'ko', k, 'es', e, 'at', now());
  else
    v := coalesce((select value from public.app_config where key = 'notice'), '{}'::jsonb) || jsonb_build_object('on', false);
  end if;
  insert into public.app_config (key, value) values ('notice', v) on conflict (key) do update set value = excluded.value;
  insert into public.admin_log (admin_id, target_id, action, detail) values (auth.uid(), auth.uid(), 'notice', jsonb_build_object('on', p_on, 'ko', k));
  return jsonb_build_object('ok', true, 'notice', v);
end $$;
revoke all on function public.admin_notice_set(boolean, text, text) from public, anon;
grant execute on function public.admin_notice_set(boolean, text, text) to authenticated;

-- 4) 이용 기간 한 번에 -----------------------------------------------------------
-- p_apply=false 면 몇 명인지 세기만. p_batch는 화면이 만든 번호: 두 번 눌러도 한 번만.
create or replace function public.admin_extend_all(p_days int, p_level text, p_note text, p_batch text, p_apply boolean)
returns jsonb language plpgsql security definer set search_path to 'public', 'auth' as $$
declare r record; n int := 0; us uuid[] := '{}'; ve timestamptz; vd date;
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  if p_days is null or p_days < 1 or p_days > 14 then return jsonb_build_object('ok', false, 'why', 'days'); end if;
  if p_level is not null and p_level not in ('LH','SS','GE') then return jsonb_build_object('ok', false, 'why', 'level'); end if;
  if p_apply then
    if btrim(coalesce(p_note, '')) = '' then return jsonb_build_object('ok', false, 'why', 'note'); end if;
    if coalesce(p_batch, '') = '' then return jsonb_build_object('ok', false, 'why', 'batch'); end if;
    perform pg_advisory_xact_lock(hashtext('admin_extend_all'));
    if exists (select 1 from public.admin_log where action = 'bulk_extend' and detail->>'batch' = p_batch) then return jsonb_build_object('ok', false, 'why', 'already'); end if;
  end if;
  for r in select distinct on (w.user_id, w.level) w.id, w.user_id, w.level, w.ends_at
      from public.web_purchases w join auth.users u on u.id = w.user_id
      where w.status = 'active' and w.ends_at > now() and w.ends_at < now() + interval '5 years' and (p_level is null or w.level = p_level)
        and not exists (select 1 from public.staff_accounts s where lower(s.email) = lower(u.email))
        and not exists (select 1 from public.profiles p where p.id = w.user_id and p.role = 'admin')
      order by w.user_id, w.level, w.ends_at desc loop
    n := n + 1; if not (r.user_id = any(us)) then us := us || r.user_id; end if;
    if p_apply then
      ve := r.ends_at + make_interval(days => p_days); vd := (ve at time zone 'Asia/Seoul')::date;
      update public.web_purchases set ends_at = ve where id = r.id;
      update public.enrollments set ends_on = greatest(ends_on, vd), status = 'active', updated_at = now() where user_id = r.user_id and class_code = r.level and ends_on is not null;
      insert into public.admin_log (admin_id, target_id, action, detail)
        values (auth.uid(), r.user_id, 'bulk_extend', jsonb_build_object('level', r.level, 'days', p_days, 'ends', vd, 'note', left(p_note, 120), 'batch', left(p_batch, 40)));
    end if;
  end loop;
  return jsonb_build_object('ok', true, 'students', coalesce(array_length(us, 1), 0), 'n', n, 'applied', p_apply);
end $$;
revoke all on function public.admin_extend_all(int, text, text, text, boolean) from public, anon;
grant execute on function public.admin_extend_all(int, text, text, text, boolean) to authenticated;

-- 매일 한국 새벽 4:10 사본
select cron.schedule('state-backup-daily', '10 19 * * *', 'select public.hl_backup_daily()');
select public.hl_backup_daily();
