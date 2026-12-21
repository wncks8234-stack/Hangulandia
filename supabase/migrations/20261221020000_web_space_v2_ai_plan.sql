-- 학생 공간 v2 (2026-12-21): 앱과 같은 AI 고르기 · 나의 목표 · 오늘의 목표 · 날짜별 공부량
-- 더하기만 함. AI는 앱과 같은 기록(wallets.items 'yoolmi-equip' · 'yoolmi-owned')을 쓴다.

create table if not exists public.web_study_days (
  user_id uuid not null references public.profiles(id) on delete cascade,
  day date not null,
  seconds int not null default 0,
  primary key (user_id, day)
);
alter table public.web_study_days enable row level security;
create policy web_study_days_own on public.web_study_days for select to authenticated using (user_id = (select auth.uid()));
revoke insert, update, delete on public.web_study_days from anon, authenticated;

create or replace function public.web_ai_ids() returns text[] language sql immutable set search_path = public as $$
  select array['ai_star','ai_bubble','ai_firefly','ai_ink']::text[]
$$;

-- 지금 AI · 가진 AI · 처음 고르기를 했는지 (앱과 같은 규칙: 가진 AI만 쓸 수 있고, 아니면 주황 별빛)
create or replace function public.web_ai_state(p_user uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare it jsonb; d jsonb; r jsonb; eq text; ow jsonb := '[]'::jsonb;
begin
  select coalesce(items, '{}'::jsonb) into it from public.wallets where user_id = p_user;
  select data into d from public.user_state where user_id = p_user;
  r := public.hl_wallet_absorb(coalesce(it, '{}'::jsonb), d);
  begin ow := coalesce((r ->> 'yoolmi-owned')::jsonb, '[]'::jsonb); exception when others then ow := '[]'::jsonb; end;
  if jsonb_typeof(ow) <> 'array' then ow := '[]'::jsonb; end if;
  begin eq := (r ->> 'yoolmi-equip')::jsonb ->> 'ai'; exception when others then eq := null; end;
  if eq is null or not (eq = any(public.web_ai_ids())) or (eq <> 'ai_star' and not ow ? eq) then eq := 'ai_star'; end if;
  return jsonb_build_object('ai', eq,
    'owned', (select coalesce(jsonb_agg(x), '[]'::jsonb) from unnest(public.web_ai_ids()) x where x = 'ai_star' or ow ? x),
    'picked', coalesce(d ->> 'yoolmi-ai-pick', '') = '1');
end $$;

-- AI 바꾸기. 처음 한 번은 아무 AI나 무료로(가진 AI에 들어감), 그 뒤에는 가진 AI만.
create or replace function public.web_set_ai(p_ai text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); it jsonb; d jsonb; ow jsonb; eq jsonb; picked boolean; wk text[] := public.hl_wallet_keys();
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  if not (p_ai = any(public.web_ai_ids())) then raise exception 'bad ai'; end if;
  insert into public.wallets (user_id) values (uid) on conflict (user_id) do nothing;
  select coalesce(items, '{}'::jsonb) into it from public.wallets where user_id = uid for update;
  select data into d from public.user_state where user_id = uid for update;
  if d is not null and d ?| wk then
    it := public.hl_wallet_absorb(it, d);
    update public.user_state set data = data - wk where user_id = uid;
  end if;
  begin ow := coalesce((it ->> 'yoolmi-owned')::jsonb, '[]'::jsonb); exception when others then ow := '[]'::jsonb; end;
  if jsonb_typeof(ow) <> 'array' then ow := '[]'::jsonb; end if;
  picked := coalesce(d ->> 'yoolmi-ai-pick', '') = '1';
  if p_ai <> 'ai_star' and not ow ? p_ai then
    if picked then return jsonb_build_object('ok', false, 'why', 'locked'); end if;
    ow := ow || to_jsonb(p_ai);
  end if;
  begin eq := coalesce((it ->> 'yoolmi-equip')::jsonb, '{}'::jsonb); exception when others then eq := '{}'::jsonb; end;
  if jsonb_typeof(eq) <> 'object' then eq := '{}'::jsonb; end if;
  eq := jsonb_set(eq, '{ai}', to_jsonb(p_ai), true);
  it := jsonb_set(jsonb_set(it, '{yoolmi-owned}', to_jsonb(ow::text), true), '{yoolmi-equip}', to_jsonb(eq::text), true);
  update public.wallets set items = it, updated_at = now() where user_id = uid;
  insert into public.user_state (user_id, data, updated_at) values (uid, jsonb_build_object('yoolmi-ai-pick', '1'), now())
  on conflict (user_id) do update set data = coalesce(public.user_state.data, '{}'::jsonb) || jsonb_build_object('yoolmi-ai-pick', '1'), updated_at = now();
  return jsonb_build_object('ok', true) || public.web_ai_state(uid);
end $$;

-- 나의 목표 · 오늘의 목표. 앱과 같은 기록 'yoolmi-plan' = {"goal":"2027-01-18","min":30,"pick":{"d":"20261221","v":"mid"}}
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
    if g < public.kst_today() or g > public.kst_today() + 730 then raise exception 'bad goal'; end if;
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
    cur := jsonb_set(cur, '{pick}', jsonb_build_object('d', to_char(public.kst_today(), 'YYYYMMDD'), 'v', v), true);
  end if;
  insert into public.user_state (user_id, data, updated_at) values (uid, jsonb_build_object('yoolmi-plan', cur::text), now())
  on conflict (user_id) do update set data = coalesce(public.user_state.data, '{}'::jsonb) || jsonb_build_object('yoolmi-plan', cur::text), updated_at = now();
  return cur;
end $$;

-- 진도 저장 + 날짜별 공부 시간(한 번에 최대 60초까지 더함: 건너뛰기로 부풀지 않게)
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
    insert into public.web_study_days (user_id, day, seconds) values (uid, public.kst_today(), v_add)
    on conflict (user_id, day) do update set seconds = web_study_days.seconds + excluded.seconds;
  end if;
  return jsonb_build_object('ok', true, 'done', v_done);
end $$;

-- 학생 공간 한 번에 불러오기 (+ AI · 목표 · 최근 90일 공부량 · 오늘)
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
    'name', coalesce(v_nick, v_name), 'email', v_email, 'lang', v_lang, 'now', now(), 'today', public.kst_today(),
    'ai', public.web_ai_state(uid), 'plan', coalesce(v_plan, '{}'::jsonb),
    'days', coalesce((select jsonb_agg(jsonb_build_object('d', day, 's', seconds) order by day)
      from public.web_study_days where user_id = uid and day > public.kst_today() - 92), '[]'::jsonb),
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

revoke all on function public.web_ai_state(uuid) from public, anon, authenticated;
revoke all on function public.web_set_ai(text) from public, anon;
revoke all on function public.web_plan_set(jsonb) from public, anon;
grant execute on function public.web_set_ai(text) to authenticated;
grant execute on function public.web_plan_set(jsonb) to authenticated;
