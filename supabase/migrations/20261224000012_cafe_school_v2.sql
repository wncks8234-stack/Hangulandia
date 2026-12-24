-- 2026-12-24 owner: 카페 거리·순위·하트·알바를 같은 레벨(반)이 아니라 전체 학생으로.
-- 더하기만: 옛 함수(cafe_class_*, cafe_heart, cafe_visit, cafe_help_start/finish, cafe_profile_save)는 그대로 둠.
-- + 운영자(role=admin) 숨김, 이름 거르기, 알바 하루 5번, 코인 상한(손님 수 기준), 주인 메뉴당 하루 재고 5개,
--   순위 50등 + 내 자리 상위 %, 오늘의 추천 3곳, '새로 연 카페' 정렬, 검색 % _ 글자 그대로.

-- 이용 기간 중인 학생인가 (운영자 제외)
create or replace function public.cafe_is_student(p_id uuid)
returns boolean language sql stable security definer set search_path to 'public' as $$
  select p_id is not null
     and exists(select 1 from public.enrollments e where e.user_id = p_id and e.status = 'active'
                  and (e.ends_on is null or e.ends_on >= public.kst_today()))
     and not exists(select 1 from public.profiles p where p.id = p_id and p.role = 'admin')
$$;

-- 나는 카페 거리를 쓸 수 있나 (운영자는 시험용으로 허용, 목록에는 안 나옴)
create or replace function public.cafe_can_use()
returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists(select 1 from public.enrollments e where e.user_id = auth.uid() and e.status = 'active'
                  and (e.ends_on is null or e.ends_on >= public.kst_today()))
$$;

-- 이름 거르기: 욕설·성인 단어가 있으면 false
--  한글은 띄어쓰기·기호를 빼고 찾고, 스페인어·영어는 낱말 앞머리로 찾음 (computadora·conocer 같은 말은 통과)
create or replace function public.cafe_name_ok(p text)
returns boolean language sql immutable set search_path to 'public' as $$
  select coalesce(p, '') = '' or not (
    regexp_replace(coalesce(p, ''), '[[:space:][:punct:][:digit:]·]', '', 'g')
      ~ '(씨발|시발|ㅅㅂ|ㅆㅂ|병신|ㅂㅅ|좆|존나|졸라|개새|ㅅㄲ|지랄|ㅈㄹ|닥쳐|엿먹|느금|니미|니애미|섹스|야동|보지|자지|미친년|미친놈|창녀|걸레)'
    or translate(lower(regexp_replace(coalesce(p, ''), '[[:punct:][:digit:]·]', ' ', 'g')), 'áéíóúüñ', 'aeiouun')
      ~ '\m(puta|puto|mierd|pendej|cabron|verga|joder|culero|chinga|marica|polla|zorra|estupid|idiota|imbecil|sexo|porno|vagina|follar|fuck|shit|bitch|porn|dick|pussy|nigg|cunt|asshole|sex\M)'
  )
$$;

create or replace function public.cafe_nick(p_nick text)
returns text language sql immutable set search_path to 'public' as $$
  select case when coalesce(p_nick, '') <> '' and public.cafe_name_ok(p_nick) then p_nick else '토순이 친구' end
$$;
create or replace function public.cafe_nm(p_name text)
returns text language sql immutable set search_path to 'public' as $$
  select case when coalesce(p_name, '') <> '' and public.cafe_name_ok(p_name) then p_name else '' end
$$;

-- 이름 저장: 나쁜 이름은 비워서 저장하고 name_ok=false
create or replace function public.cafe_profile_save_v2(p_name text, p_look jsonb, p_hide boolean)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); nm text; ok boolean;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  nm := left(regexp_replace(coalesce(p_name, ''), '[[:cntrl:]<>]', '', 'g'), 16);
  ok := public.cafe_name_ok(nm);
  if not ok then nm := ''; end if;
  if p_look is null or jsonb_typeof(p_look) <> 'object' or pg_column_size(p_look) >= 4096 then raise exception 'bad look'; end if;
  insert into public.cafe_profiles (user_id, cafe_name, look, hide_rank, updated_at)
  values (uid, nm, p_look, coalesce(p_hide, false), now())
  on conflict (user_id) do update set cafe_name = excluded.cafe_name, look = excluded.look,
    hide_rank = excluded.hide_rank, updated_at = now();
  return jsonb_build_object('ok', true, 'name_ok', ok);
end $$;

-- 주인 카페에서 오늘 알바생들이 쓴 메뉴별 재고
create or replace function public.cafe_host_used_today(p_host uuid)
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_object_agg(k, n), '{}'::jsonb) from (
    select u.key k, sum(greatest(0, least(coalesce((u.value #>> '{}')::numeric, 0), 99)))::int n
      from public.cafe_help h, jsonb_each(h.used) u
     where h.host = p_host and h.day = public.kst_today() and jsonb_typeof(u.value) = 'number'
     group by u.key) t
$$;

-- 카페 거리 (전체 학생)
create or replace function public.cafe_school_street(p_q text, p_sort text, p_offset integer, p_limit integer)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare uid uuid := auth.uid();
        q text := left(coalesce(p_q, ''), 20); qe text; lim int := greatest(1, least(coalesce(p_limit, 10), 20)); off int := greatest(0, coalesce(p_offset, 0));
        tot int; res jsonb; picks jsonb;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.cafe_can_use() then return jsonb_build_object('state', 'noclass'); end if;
  qe := replace(replace(replace(q, '\', '\\'), '%', '\%'), '_', '\_');
  with base as (
    select p.id, (p.id = uid) me, public.cafe_nick(p.nickname) nick, public.cafe_nm(c.cafe_name) nm,
           least(2, greatest(0, coalesce((c.look->>'exp')::int, 0))) lv,
           greatest(0, coalesce((c.look->>'days')::int, 0)) days,
           coalesce((c.look->'shop'->>'open')::boolean, false) is_open,
           left(coalesce(c.look->'eq'->>'room', 'wood'), 16) room,
           left(coalesce(c.look->'eq'->>'cloth', ''), 16) cloth,
           (select count(*) from public.cafe_hearts h where h.to_id = p.id) hearts,
           exists(select 1 from public.cafe_hearts h where h.from_id = uid and h.to_id = p.id and h.day = public.kst_today()) gave,
           p.created_at
      from public.profiles p
      left join public.cafe_profiles c on c.user_id = p.id
     where (p.id = uid or public.cafe_is_student(p.id))
       and (q = '' or p.id = uid or public.cafe_nm(c.cafe_name) ilike '%' || qe || '%' or public.cafe_nick(p.nickname) ilike '%' || qe || '%')
  ), ord as (
    select *, row_number() over (order by me desc,
        case when p_sort = 'days' then days else 0 end desc,
        case when p_sort = 'open' then (case when is_open then 1 else 0 end) else 0 end desc,
        case when p_sort = 'new' then created_at end desc nulls last,
        hearts desc, days desc, id) rn
      from base
  )
  select (select count(*) from base),
         coalesce(jsonb_agg(jsonb_build_object('id', id, 'me', me, 'nick', nick, 'name', nm, 'lv', lv, 'days', days,
           'open', is_open, 'room', room, 'cloth', cloth, 'hearts', hearts, 'gave', gave) order by rn) filter (where rn > off and rn <= off + lim), '[]'::jsonb)
    into tot, res from ord;
  -- 오늘의 추천 3곳: 날마다 섞임, 도움 받는 카페 먼저 (첫 쪽·검색 없을 때만)
  if off = 0 and q = '' then
    select coalesce(jsonb_agg(x), '[]'::jsonb) into picks from (
      select jsonb_build_object('id', p.id, 'nick', public.cafe_nick(p.nickname), 'name', public.cafe_nm(c.cafe_name),
               'lv', least(2, greatest(0, coalesce((c.look->>'exp')::int, 0))),
               'days', greatest(0, coalesce((c.look->>'days')::int, 0)),
               'open', coalesce((c.look->'shop'->>'open')::boolean, false),
               'room', left(coalesce(c.look->'eq'->>'room', 'wood'), 16),
               'cloth', left(coalesce(c.look->'eq'->>'cloth', ''), 16),
               'hearts', (select count(*) from public.cafe_hearts h where h.to_id = p.id),
               'gave', exists(select 1 from public.cafe_hearts h where h.from_id = uid and h.to_id = p.id and h.day = public.kst_today())) x
        from public.profiles p left join public.cafe_profiles c on c.user_id = p.id
       where p.id <> uid and public.cafe_is_student(p.id)
       order by coalesce((c.look->'shop'->>'open')::boolean, false) desc, md5(p.id::text || public.kst_today()::text)
       limit 3) t;
  end if;
  return jsonb_build_object('state', 'ok', 'total', tot, 'cafes', res, 'picks', coalesce(picks, '[]'::jsonb));
end $$;

-- 이번 주 순위 (전체 학생): 50등까지 + 내 자리·상위 %
create or replace function public.cafe_school_week()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); wk date := public.cafe_week_start();
        total int; members int; ranked jsonb; me jsonb; above jsonb; myn int;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.cafe_can_use() then return jsonb_build_object('state', 'noclass'); end if;
  select count(*) into members from public.profiles p where p.id = uid or public.cafe_is_student(p.id);
  select coalesce(sum(w.correct), 0) into total from public.cafe_weekly w where w.week = wk and (w.user_id = uid or public.cafe_is_student(w.user_id));
  select coalesce(correct, 0) into myn from public.cafe_weekly where user_id = uid and week = wk;
  myn := coalesce(myn, 0);
  if members <= 3 then
    return jsonb_build_object('state', 'ok', 'total', total, 'members', members, 'mine', myn, 'rank', null);
  end if;
  with r as (
    select p.id user_id, public.cafe_nick(p.nickname) nick, coalesce(w.correct, 0) n,
           rank() over (order by coalesce(w.correct, 0) desc) rk
      from public.profiles p
      left join public.cafe_profiles c on c.user_id = p.id
      left join public.cafe_weekly w on w.user_id = p.id and w.week = wk
     where (p.id = uid or public.cafe_is_student(p.id)) and (coalesce(c.hide_rank, false) = false or p.id = uid)
  ), cnt as (select count(*) c from r)
  select jsonb_agg(jsonb_build_object('nick', nick, 'n', n, 'rank', rk, 'me', user_id = uid) order by rk, nick) filter (where rk <= 50),
         (select jsonb_build_object('rank', rk, 'n', n, 'of', (select c from cnt),
                   'pct', greatest(1, ceil(rk * 100.0 / greatest(1, (select c from cnt))))::int) from r where user_id = uid),
         (select jsonb_build_object('nick', nick, 'n', n, 'rank', rk) from r where n > myn order by n asc limit 1)
    into ranked, me, above from r;
  return jsonb_build_object('state', 'ok', 'total', total, 'members', members, 'mine', myn,
    'top', coalesce(ranked, '[]'::jsonb), 'me', me, 'above', above);
end $$;

-- 나와 친한 이웃 (전체 학생)
create or replace function public.cafe_school_regulars()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.cafe_can_use() then return jsonb_build_object('state', 'noclass'); end if;
  return jsonb_build_object('state', 'ok', 'cafes', coalesce((
    select jsonb_agg(x order by (x->>'score')::int desc) from (
      select jsonb_build_object(
        'id', p.id, 'nick', public.cafe_nick(p.nickname), 'name', public.cafe_nm(c.cafe_name),
        'lv', least(2, greatest(0, coalesce((c.look->>'exp')::int, 0))),
        'days', greatest(0, coalesce((c.look->>'days')::int, 0)),
        'open', coalesce((c.look->'shop'->>'open')::boolean, false),
        'room', left(coalesce(c.look->'eq'->>'room', 'wood'), 16),
        'cloth', left(coalesce(c.look->'eq'->>'cloth', ''), 16),
        'hearts', (select count(*) from public.cafe_hearts h where h.to_id = p.id),
        'gave', exists(select 1 from public.cafe_hearts h where h.from_id = uid and h.to_id = p.id and h.day = public.kst_today()),
        'my_hearts', (select count(*) from public.cafe_hearts h where h.from_id = uid and h.to_id = p.id),
        'i_helped', (select count(*) from public.cafe_help w where w.helper = uid and w.host = p.id),
        'helped_me', (select count(*) from public.cafe_help w where w.host = uid and w.helper = p.id),
        'score', (select count(*) from public.cafe_hearts h where h.from_id = uid and h.to_id = p.id)
               + 2 * (select count(*) from public.cafe_help w where (w.helper = uid and w.host = p.id) or (w.host = uid and w.helper = p.id))
      ) x
      from public.profiles p
      left join public.cafe_profiles c on c.user_id = p.id
      where p.id <> uid and public.cafe_is_student(p.id)
        and (exists(select 1 from public.cafe_hearts h where h.from_id = uid and h.to_id = p.id)
          or exists(select 1 from public.cafe_help w where (w.helper = uid and w.host = p.id) or (w.host = uid and w.helper = p.id)))
      limit 30) t), '[]'::jsonb));
end $$;

create or replace function public.cafe_heart_v2(p_to uuid)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if p_to is null or p_to = uid or not public.cafe_can_use() or not public.cafe_is_student(p_to) then return jsonb_build_object('ok', false); end if;
  insert into public.cafe_hearts (from_id, to_id, day) values (uid, p_to, public.kst_today()) on conflict do nothing;
  return jsonb_build_object('ok', true, 'hearts', (select count(*) from public.cafe_hearts where to_id = p_to));
end $$;

create or replace function public.cafe_visit_v2(p_id uuid)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.cafe_can_use() then return jsonb_build_object('state', 'noclass'); end if;
  if p_id is null or not (p_id = uid or public.cafe_is_student(p_id)) then return jsonb_build_object('state', 'none'); end if;
  return coalesce((
    select jsonb_build_object('state', 'ok', 'id', p_id,
      'nick', public.cafe_nick(p.nickname), 'name', public.cafe_nm(c.cafe_name),
      'look', coalesce(c.look, '{}'::jsonb),
      'hearts', (select count(*) from public.cafe_hearts h where h.to_id = p_id))
    from public.profiles p left join public.cafe_profiles c on c.user_id = p.id
    where p.id = p_id), jsonb_build_object('state', 'none'));
end $$;

-- 알바 시작: 하루 5번, 같은 친구 하루 1번, 메뉴마다 주인 재고와 '오늘 남은 5개' 중 작은 쪽
create or replace function public.cafe_help_start_v2(p_host uuid)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); lk jsonb; ut jsonb; m jsonb := '{}'::jsonb; k text; v jsonb; n int; today_n int;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.cafe_can_use() then return jsonb_build_object('state', 'noclass'); end if;
  if p_host is null or p_host = uid or not public.cafe_is_student(p_host) then return jsonb_build_object('state', 'none'); end if;
  select coalesce(look, '{}'::jsonb) into lk from public.cafe_profiles where user_id = p_host;
  if lk is null or coalesce((lk->'shop'->>'open')::boolean, false) = false then return jsonb_build_object('state', 'closed'); end if;
  if exists(select 1 from public.cafe_help where host = p_host and helper = uid and day = public.kst_today()) then
    return jsonb_build_object('state', 'done'); end if;
  select count(*) into today_n from public.cafe_help where helper = uid and day = public.kst_today();
  if today_n >= 5 then return jsonb_build_object('state', 'limit', 'max', 5); end if;
  ut := public.cafe_host_used_today(p_host);
  for k, v in select * from jsonb_each(coalesce(lk->'shop'->'m', '{}'::jsonb)) loop
    if jsonb_typeof(v) = 'number' and length(k) <= 8 then
      n := least(greatest(0, floor((v #>> '{}')::numeric)::int), 5 - coalesce((ut->>k)::int, 0));
      if n > 0 then m := m || jsonb_build_object(k, n); end if;
    end if;
  end loop;
  return jsonb_build_object('state', 'ok', 'menus', m, 'left', 5 - today_n);
end $$;

-- 알바 끝: 손님 3명까지, 친구 몫 코인은 손님 1명당 60까지, 재고는 오늘 남은 만큼만
create or replace function public.cafe_help_finish_v2(p_host uuid, p_served integer, p_coins integer, p_used jsonb)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); sv int; cn int; ut jsonb; u jsonb := '{}'::jsonb; k text; v jsonb; n int;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if p_host is null or p_host = uid or not public.cafe_can_use() or not public.cafe_is_student(p_host) then return jsonb_build_object('ok', false); end if;
  if (select count(*) from public.cafe_help where helper = uid and day = public.kst_today()) >= 5 then return jsonb_build_object('ok', false, 'why', 'limit'); end if;
  -- 같은 주인에게 동시에 끝내는 알바생끼리 재고를 겹쳐 쓰지 않게
  perform pg_advisory_xact_lock(hashtext('cafe_help:' || p_host::text));
  sv := greatest(0, least(coalesce(p_served, 0), 3));
  cn := greatest(0, least(coalesce(p_coins, 0), sv * 60));
  ut := public.cafe_host_used_today(p_host);
  if p_used is not null and jsonb_typeof(p_used) = 'object' and pg_column_size(p_used) < 1024 then
    for k, v in select * from jsonb_each(p_used) loop
      if jsonb_typeof(v) = 'number' and length(k) <= 8 then
        n := least(greatest(0, floor((v #>> '{}')::numeric)::int), 5 - coalesce((ut->>k)::int, 0), sv * 2);
        if n > 0 then u := u || jsonb_build_object(k, n); end if;
      end if;
    end loop;
  end if;
  insert into public.cafe_help (host, helper, day, served, coins, used)
  values (p_host, uid, public.kst_today(), sv, cn, u)
  on conflict (host, helper, day) do nothing;
  return jsonb_build_object('ok', found, 'coins', cn);
end $$;

revoke all on function public.cafe_is_student(uuid), public.cafe_can_use(), public.cafe_host_used_today(uuid) from public, anon, authenticated;
revoke all on function public.cafe_profile_save_v2(text, jsonb, boolean), public.cafe_school_street(text, text, integer, integer),
  public.cafe_school_week(), public.cafe_school_regulars(), public.cafe_heart_v2(uuid), public.cafe_visit_v2(uuid),
  public.cafe_help_start_v2(uuid), public.cafe_help_finish_v2(uuid, integer, integer, jsonb) from public, anon;
grant execute on function public.cafe_profile_save_v2(text, jsonb, boolean), public.cafe_school_street(text, text, integer, integer),
  public.cafe_school_week(), public.cafe_school_regulars(), public.cafe_heart_v2(uuid), public.cafe_visit_v2(uuid),
  public.cafe_help_start_v2(uuid), public.cafe_help_finish_v2(uuid, integer, integer, jsonb) to authenticated;
grant execute on function public.cafe_name_ok(text), public.cafe_nick(text), public.cafe_nm(text) to authenticated;
