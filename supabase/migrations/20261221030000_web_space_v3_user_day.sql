-- 2026-12-21 v3: 학생의 "오늘"을 앱과 같게 (나라 시간대 기준, 없으면 보고타 시간)
-- 앱(hl-core.js __hlD)과 같은 나라 → 시간대 표. 함수 모양은 그대로, 날짜 기준만 바뀜.
create or replace function public.web_user_today(p_user uuid) returns date
language sql stable security definer set search_path = public as $$
  select (now() at time zone coalesce((
    select case upper(country_code)
      when 'AR' then 'America/Argentina/Buenos_Aires' when 'BO' then 'America/La_Paz' when 'CL' then 'America/Santiago'
      when 'CO' then 'America/Bogota' when 'CR' then 'America/Costa_Rica' when 'CU' then 'America/Havana'
      when 'EC' then 'America/Guayaquil' when 'SV' then 'America/El_Salvador' when 'ES' then 'Europe/Madrid'
      when 'US' then 'America/New_York' when 'GT' then 'America/Guatemala' when 'HN' then 'America/Tegucigalpa'
      when 'MX' then 'America/Mexico_City' when 'NI' then 'America/Managua' when 'PA' then 'America/Panama'
      when 'PY' then 'America/Asuncion' when 'PE' then 'America/Lima' when 'PR' then 'America/Puerto_Rico'
      when 'DO' then 'America/Santo_Domingo' when 'UY' then 'America/Montevideo' when 'VE' then 'America/Caracas'
      when 'KR' then 'Asia/Seoul' end
    from public.profiles where id = p_user), 'America/Bogota'))::date
$$;
revoke all on function public.web_user_today(uuid) from public, anon, authenticated;

create or replace function public.web_plan_set(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); d jsonb; cur jsonb; g date; m int; v text;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  if p is null or jsonb_typeof(p) <> 'object' then raise exception 'bad plan'; end if;
  select data into d from public.user_state where user_id = uid for update;
  begin cur := coalesce((d ->> 'yoolmi-plan')::jsonb, '{}'::jsonb); exception when others then cur := '{}'::jsonb; end;
  if jsonb_typeof(cur) <> 'object' then cur := '{}'::jsonb; end if;
  if p ? 'goal' then
    g := (p ->> 'goal')::date;
    if g < public.web_user_today(uid) or g > public.web_user_today(uid) + 730 then raise exception 'bad goal'; end if;
    cur := jsonb_set(cur, '{goal}', to_jsonb(g::text), true);
  end if;
  if p ? 'min' then
    m := (p ->> 'min')::int;
    if m < 5 or m > 180 then raise exception 'bad min'; end if;
    cur := jsonb_set(cur, '{min}', to_jsonb(m), true);
  end if;
  if p ? 'pick' then
    v := p ->> 'pick';
    if not (v in ('low','mid','high')) then raise exception 'bad pick'; end if;
    cur := jsonb_set(cur, '{pick}', jsonb_build_object('d', to_char(public.web_user_today(uid), 'YYYYMMDD'), 'v', v), true);
  end if;
  insert into public.user_state (user_id, data, updated_at) values (uid, jsonb_build_object('yoolmi-plan', cur::text), now())
  on conflict (user_id) do update set data = coalesce(public.user_state.data, '{}'::jsonb) || jsonb_build_object('yoolmi-plan', cur::text), updated_at = now();
  return cur;
end $$;

create or replace function public.web_save_progress(p_lesson text, p_seconds int, p_duration int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); v_done boolean; v_old int; v_add int;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  if not public.web_lesson_open(uid, p_lesson) then return jsonb_build_object('ok', false); end if;
  p_seconds := greatest(0, least(coalesce(p_seconds,0), 36000));
  p_duration := nullif(greatest(0, least(coalesce(p_duration,0), 36000)), 0);
  v_done := p_duration is not null and p_seconds >= p_duration * 0.9;
  select seconds into v_old from public.web_progress where user_id = uid and lesson_id = p_lesson;
  v_add := greatest(0, least(p_seconds - coalesce(v_old, 0), 60));
  insert into public.web_progress (user_id, lesson_id, seconds, duration, done, updated_at)
  values (uid, p_lesson, p_seconds, p_duration, v_done, now())
  on conflict (user_id, lesson_id) do update set seconds = excluded.seconds,
    duration = coalesce(excluded.duration, web_progress.duration),
    done = web_progress.done or excluded.done, updated_at = now();
  if v_add > 0 then
    insert into public.web_study_days (user_id, day, seconds) values (uid, public.web_user_today(uid), v_add)
    on conflict (user_id, day) do update set seconds = web_study_days.seconds + excluded.seconds;
  end if;
  return jsonb_build_object('ok', true, 'done', v_done);
end $$;

create or replace function public.my_space()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); v_email text; v_name text; v_nick text; v_lang text; v_plan jsonb;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  select lower(email), coalesce(raw_user_meta_data->>'given_name', raw_user_meta_data->>'name', split_part(email,'@',1))
    into v_email, v_name from auth.users where id = uid;
  select nickname, lang into v_nick, v_lang from public.profiles where id = uid;
  begin select (data ->> 'yoolmi-plan')::jsonb into v_plan from public.user_state where user_id = uid; exception when others then v_plan := null; end;
  return jsonb_build_object(
    'name', coalesce(v_nick, v_name), 'email', v_email, 'lang', v_lang, 'now', now(), 'today', public.web_user_today(uid),
    'ai', public.web_ai_state(uid), 'plan', coalesce(v_plan, '{}'::jsonb),
    'days', coalesce((select jsonb_agg(jsonb_build_object('d', day, 's', seconds) order by day)
      from public.web_study_days where user_id = uid and day > public.web_user_today(uid) - 92), '[]'::jsonb),
    'purchases', coalesce((select jsonb_agg(jsonb_build_object('level', level, 'starts_at', starts_at, 'ends_at', ends_at,
        'active', now() >= starts_at and now() < ends_at, 'amount', amount, 'currency', currency) order by starts_at desc)
      from public.web_purchases where user_id = uid and status = 'active'), '[]'::jsonb),
    'lessons', coalesce((select jsonb_agg(jsonb_build_object('id', l.id, 'level', l.level, 'no', l.no,
        'title_ko', l.title_ko, 'title_es', l.title_es, 'minutes', l.minutes, 'free', l.is_free,
        'video', l.bunny_video_id is not null, 'pdf', l.pdf_path,
        'open', l.is_free or public.web_has_level(uid, l.level),
        'seconds', coalesce(p.seconds,0), 'duration', p.duration, 'done', coalesce(p.done,false), 'seen_at', p.updated_at)
        order by l.level = 'GE', l.level = 'SS', l.no)
      from public.web_lessons l left join public.web_progress p on p.lesson_id = l.id and p.user_id = uid), '[]'::jsonb)
  );
end $$;
