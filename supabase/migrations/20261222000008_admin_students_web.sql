-- 2026-12-22 율미 결정: 학생 공간(coreanayoolmi.com/me)에 관리자 화면. 관리자만(profiles.role='admin').
-- 새 함수만 더함. 기존 함수는 그대로.

-- 학생 목록 (검색: 이메일·이름 일부)
create or replace function public.admin_students(p_q text default null)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'auth'
as $$
declare q text := nullif(lower(trim(coalesce(p_q, ''))), '');
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_agg(x order by x->>'last_seen' desc nulls last)
    from (
      select jsonb_build_object(
        'id', u.id,
        'email', u.email,
        'name', coalesce(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', ''),
        'joined', u.created_at,
        'last_seen', coalesce(p.last_seen_at, u.last_sign_in_at),
        'role', p.role,
        'country', p.country_code,
        'staff', exists (select 1 from public.staff_accounts s where lower(s.email) = lower(u.email)),
        'carrots', coalesce(w.carrots, 0),
        'coins', coalesce(w.cafe_coins, 0),
        'levels', (
          select coalesce(jsonb_object_agg(l.code, jsonb_build_object(
            'ends_at', (select max(wp.ends_at) from public.web_purchases wp where wp.user_id = u.id and wp.level = l.code and wp.status = 'active'),
            'app_ends', (select case when e.status = 'active' then coalesce(e.ends_on::text, 'none') end from public.enrollments e where e.user_id = u.id and e.class_code = l.code)
          )), '{}'::jsonb)
          from (values ('LH'), ('SS'), ('GE')) l(code)
        ),
        'lessons_done', (select count(*) from public.web_progress g where g.user_id = u.id and g.done)
      ) x
      from auth.users u
      left join public.profiles p on p.id = u.id
      left join public.wallets w on w.user_id = u.id
      where q is null or lower(u.email) like '%' || q || '%'
         or lower(coalesce(u.raw_user_meta_data->>'full_name', '')) like '%' || q || '%'
      limit 500
    ) t
  ), '[]'::jsonb);
end $$;
revoke all on function public.admin_students(text) from public, anon;
grant execute on function public.admin_students(text) to authenticated;

-- 레벨 이용 기간 정하기: p_ends = 끝나는 날(한국 날짜). null 이거나 오늘보다 앞이면 바로 닫음.
-- 홈페이지(web_purchases)와 앱(enrollments)을 같이 맞춘다.
create or replace function public.admin_set_access(p_user uuid, p_level text, p_ends date, p_note text default null)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'auth'
as $$
declare v_end timestamptz; v_id uuid; v_close boolean;
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  if p_level not in ('LH','SS','GE') then raise exception 'level'; end if;
  if not exists (select 1 from public.profiles where id = p_user) then return jsonb_build_object('ok', false, 'why', 'no_account'); end if;
  v_close := p_ends is null or p_ends < public.kst_today();
  if v_close then
    update public.web_purchases set ends_at = least(ends_at, now()) where user_id = p_user and level = p_level and status = 'active' and ends_at > now();
    update public.enrollments set status = 'ended', ends_on = least(coalesce(ends_on, public.kst_today() - 1), public.kst_today() - 1), updated_at = now()
      where user_id = p_user and class_code = p_level;
  else
    v_end := ((p_ends + 1)::timestamp at time zone 'Asia/Seoul') - interval '1 second';
    select id into v_id from public.web_purchases where user_id = p_user and level = p_level and status = 'active' and ends_at > now() order by ends_at desc limit 1;
    if v_id is null then
      insert into public.web_purchases (user_id, level, starts_at, ends_at, status, source, note, created_by)
      values (p_user, p_level, now(), v_end, 'active', 'manual', p_note, auth.uid());
    else
      update public.web_purchases set ends_at = v_end where id = v_id;
      update public.web_purchases set ends_at = least(ends_at, now()) where user_id = p_user and level = p_level and status = 'active' and ends_at > now() and id <> v_id;
    end if;
    insert into public.enrollments (user_id, class_code, status, starts_on, ends_on, updated_at)
    values (p_user, p_level, 'active', public.kst_today(), p_ends, now())
    on conflict (user_id, class_code) do update set status = 'active', ends_on = p_ends, updated_at = now();
  end if;
  insert into public.admin_log (admin_id, target_id, action, detail)
  values (auth.uid(), p_user, 'set_access', jsonb_build_object('level', p_level, 'ends', p_ends, 'close', v_close, 'note', p_note));
  perform public.staff_sync(p_user);  -- 운영자 계정은 항상 다시 열림
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.admin_set_access(uuid, text, date, text) from public, anon;
grant execute on function public.admin_set_access(uuid, text, date, text) to authenticated;

-- 학생별 변경 기록
create or replace function public.admin_student_log(p_user uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'auth'
as $$
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('at', l.at, 'action', l.action, 'detail', l.detail,
      'by', (select email from auth.users where id = l.admin_id)) order by l.at desc)
    from (select * from public.admin_log where target_id = p_user order by at desc limit 50) l
  ), '[]'::jsonb);
end $$;
revoke all on function public.admin_student_log(uuid) from public, anon;
grant execute on function public.admin_student_log(uuid) to authenticated;
