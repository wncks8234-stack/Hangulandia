-- 2026-12-23 율미 결정
-- 1) 레벨 테스트(25문제): 결과로 새싹·꽃잎 구매가 열려요. 점수는 서버가 매겨요.
--    한글 1~6번 5개 미만 → 씨앗, 생활 표현 7~13번 5개 미만 → 새싹, 그 위 → 꽃잎.
--    새싹은 테스트 새싹 이상이거나 씨앗을 산 적이 있으면, 꽃잎은 테스트 꽃잎이거나 새싹을 산 적이 있으면 열려요.
-- 2) 선물하기: 사는 사람이 자기 카드로 결제하고, 받는 사람 구글 메일 앞으로 레벨을 열어요.
--    받는 사람이 아직 가입 전이면 기다렸다가 첫 로그인 때 열려요.
-- 더하기만 해요: 새 표 2개, 새 함수, my_space/pay_refund 몸체에 내용 추가.

create table if not exists public.level_tests (
  user_id uuid primary key references auth.users(id) on delete cascade,
  level text not null check (level in ('LH','SS','GE')),
  best text not null check (best in ('LH','SS','GE')),
  h int not null, l int not null, g int not null,
  wrong int[] not null default '{}',
  tries int not null default 1,
  taken_at timestamptz not null default now()
);
alter table public.level_tests enable row level security;
drop policy if exists level_tests_own on public.level_tests;
create policy level_tests_own on public.level_tests for select to authenticated using (user_id = auth.uid());

create table if not exists public.pay_gifts (
  id bigint generated always as identity primary key,
  txn_id text not null unique,
  env text not null,
  buyer_id uuid not null references auth.users(id) on delete cascade,
  to_email text not null,
  level text not null check (level in ('LH','SS','GE')),
  months int not null,
  amount numeric, currency text, country text,
  status text not null default 'waiting' check (status in ('waiting','granted','refunded')),
  to_user uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  granted_at timestamptz
);
alter table public.pay_gifts enable row level security;
-- 정책 없음: 함수로만 읽고 써요
create index if not exists pay_gifts_wait on public.pay_gifts (to_email) where status = 'waiting';

-- 레벨 테스트 채점·저장
create or replace function public.level_test_submit(p_answers int[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
  k int[] := array[1,2,3,1,0,1,3,1,0,0,3,1,2,2,0,2,2,3,2,0,1,1,1,1,2];
  i int; h int := 0; l int := 0; g int := 0; w int[] := '{}'; v text; b text; old text;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  if p_answers is null or array_length(p_answers,1) <> 25 then raise exception 'answers'; end if;
  for i in 1..25 loop
    if p_answers[i] = k[i] then
      if i <= 6 then h := h + 1; elsif i <= 13 then l := l + 1; else g := g + 1; end if;
    else w := w || i; end if;
  end loop;
  v := case when h < 5 then 'LH' when l < 5 then 'SS' else 'GE' end;
  select best into old from public.level_tests where user_id = uid;
  b := case when old = 'GE' or v = 'GE' then 'GE' when old = 'SS' or v = 'SS' then 'SS' else 'LH' end;
  insert into public.level_tests (user_id, level, best, h, l, g, wrong, tries, taken_at)
  values (uid, v, b, h, l, g, w, 1, now())
  on conflict (user_id) do update set level = v, best = b, h = excluded.h, l = excluded.l, g = excluded.g,
    wrong = excluded.wrong, tries = public.level_tests.tries + 1, taken_at = now();
  return jsonb_build_object('level', v, 'best', b, 'h', h, 'l', l, 'g', g, 'wrong', to_jsonb(w));
end $$;
revoke all on function public.level_test_submit(int[]) from public, anon;
grant execute on function public.level_test_submit(int[]) to authenticated;

-- 어떤 레벨을 살 수 있는지 (관리자·운영자는 모두)
create or replace function public.web_can_buy(p_user uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  with t as (select best from public.level_tests where user_id = p_user),
       b as (select level from public.web_purchases where user_id = p_user and status in ('active','refunded') group by level),
       s as (select role in ('admin','staff') st from public.profiles where id = p_user)
  select jsonb_build_object('LH', true,
    'SS', coalesce((select st from s), false) or exists (select 1 from t where best in ('SS','GE')) or exists (select 1 from b where level in ('LH','SS','GE')),
    'GE', coalesce((select st from s), false) or exists (select 1 from t where best = 'GE') or exists (select 1 from b where level in ('SS','GE')));
$$;
revoke all on function public.web_can_buy(uuid) from public, anon, authenticated;

-- 같은 거래로 레벨 열기 (결제·선물 공통). 이미 이용 중이면 끝나는 날 뒤로 이어 붙여요.
create or replace function public.pay_open_level(p_user uuid, p_level text, p_months int, p_txn text,
  p_amount numeric, p_currency text, p_country text, p_env text, p_action text, p_extra jsonb)
returns date language plpgsql security definer set search_path = public as $$
declare v_from timestamptz; v_end timestamptz; v_endd date;
begin
  select greatest(now(), coalesce(max(ends_at), now())) into v_from
    from public.web_purchases where user_id = p_user and level = p_level and status = 'active' and ends_at > now();
  v_endd := ((v_from at time zone 'Asia/Seoul') + make_interval(months => p_months))::date;
  v_end := ((v_endd + 1)::timestamp at time zone 'Asia/Seoul') - interval '1 second';
  insert into public.web_purchases (user_id, level, starts_at, ends_at, status, amount, currency, source, ref, country, note)
  values (p_user, p_level, now(), v_end, 'active', p_amount, p_currency, 'paddle', p_txn, p_country, p_env || case when p_action = 'paddle_gift' then ' gift' else '' end);
  insert into public.enrollments (user_id, class_code, status, starts_on, ends_on, updated_at)
  values (p_user, p_level, 'active', public.kst_today(), v_endd, now())
  on conflict (user_id, class_code) do update set status = 'active',
    ends_on = greatest(coalesce(public.enrollments.ends_on, v_endd), v_endd), updated_at = now();
  insert into public.admin_log (admin_id, target_id, action, detail)
  values (p_user, p_user, p_action, jsonb_build_object('level', p_level, 'ends', v_endd, 'txn', p_txn, 'amount', p_amount, 'currency', p_currency, 'env', p_env) || coalesce(p_extra, '{}'::jsonb));
  return v_endd;
end $$;
revoke all on function public.pay_open_level(uuid,text,int,text,numeric,text,text,text,text,jsonb) from public, anon, authenticated;

-- 선물 결제 완료 (웹훅만 부름)
create or replace function public.pay_gift(p_event_id text, p_event_type text, p_env text, p_txn text,
  p_buyer uuid, p_to_email text, p_price text, p_amount numeric, p_currency text, p_country text, p_payload jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_level text; v_months int; v_to uuid; v_mail text := lower(trim(p_to_email)); v_endd date;
begin
  insert into public.pay_events (event_id, event_type, txn_id, env, user_id, payload)
  values (p_event_id, p_event_type, p_txn, p_env, p_buyer, p_payload)
  on conflict (event_id) do nothing;
  if not found then return jsonb_build_object('ok', true, 'dup', true); end if;
  select level, months into v_level, v_months from public.pay_prices where price_id = p_price and env = p_env;
  if v_level is null then update public.pay_events set result = 'unknown_price' where event_id = p_event_id;
    return jsonb_build_object('ok', false, 'why', 'unknown_price'); end if;
  if p_buyer is null or not exists (select 1 from public.profiles where id = p_buyer) then
    update public.pay_events set result = 'no_user' where event_id = p_event_id;
    return jsonb_build_object('ok', false, 'why', 'no_user'); end if;
  if p_env = 'sandbox' and not exists (select 1 from public.profiles where id = p_buyer and role = 'admin') then
    update public.pay_events set result = 'sandbox_not_admin' where event_id = p_event_id;
    return jsonb_build_object('ok', false, 'why', 'sandbox_not_admin'); end if;
  if v_mail is null or v_mail !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    update public.pay_events set result = 'bad_email' where event_id = p_event_id;
    return jsonb_build_object('ok', false, 'why', 'bad_email'); end if;
  if exists (select 1 from public.pay_gifts where txn_id = p_txn) then
    update public.pay_events set result = 'already' where event_id = p_event_id;
    return jsonb_build_object('ok', true, 'already', true); end if;

  insert into public.pay_gifts (txn_id, env, buyer_id, to_email, level, months, amount, currency, country)
  values (p_txn, p_env, p_buyer, v_mail, v_level, v_months, p_amount, p_currency, p_country);
  select id into v_to from auth.users where lower(email) = v_mail limit 1;
  if v_to is not null then
    v_endd := public.pay_open_level(v_to, v_level, v_months, p_txn, p_amount, p_currency, p_country, p_env, 'paddle_gift', jsonb_build_object('from', p_buyer));
    update public.pay_gifts set status = 'granted', to_user = v_to, granted_at = now() where txn_id = p_txn;
    update public.pay_events set result = 'gift_granted' where event_id = p_event_id;
    return jsonb_build_object('ok', true, 'level', v_level, 'ends', v_endd, 'to', 'user');
  end if;
  update public.pay_events set result = 'gift_waiting' where event_id = p_event_id;
  return jsonb_build_object('ok', true, 'level', v_level, 'to', 'waiting');
end $$;
revoke all on function public.pay_gift(text,text,text,text,uuid,text,text,numeric,text,text,jsonb) from public, anon, authenticated;
grant execute on function public.pay_gift(text,text,text,text,uuid,text,text,numeric,text,text,jsonb) to service_role;

-- 기다리는 선물 받기 (메일이 같은 계정으로 로그인하면)
create or replace function public.gift_claim_for(p_user uuid)
returns int language plpgsql security definer set search_path = public as $$
declare v_mail text; g record; n int := 0;
begin
  select lower(email) into v_mail from auth.users where id = p_user;
  if v_mail is null then return 0; end if;
  for g in select * from public.pay_gifts where to_email = v_mail and status = 'waiting' order by created_at for update skip locked loop
    perform public.pay_open_level(p_user, g.level, g.months, g.txn_id, g.amount, g.currency, g.country, g.env, 'paddle_gift', jsonb_build_object('from', g.buyer_id));
    update public.pay_gifts set status = 'granted', to_user = p_user, granted_at = now() where id = g.id;
    n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public.gift_claim_for(uuid) from public, anon, authenticated;

create or replace function public.gift_claim()
returns int language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return 0; end if;
  return public.gift_claim_for(auth.uid());
end $$;
revoke all on function public.gift_claim() from public, anon;
grant execute on function public.gift_claim() to authenticated;

-- 새로 가입하면 기다리던 선물 열기 (실패해도 가입은 막지 않아요)
create or replace function public.gift_on_signup()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  begin perform public.gift_claim_for(new.id); exception when others then null; end;
  return new;
end $$;
drop trigger if exists on_auth_user_gift on auth.users;
create trigger on_auth_user_gift after insert on auth.users for each row execute function public.gift_on_signup();

-- 환불: 선물이 아직 기다리는 중이면 선물만 닫아요 (몸체에 추가)
create or replace function public.pay_refund(p_event_id text, p_event_type text, p_env text, p_txn text, p_payload jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_row public.web_purchases%rowtype; v_left timestamptz;
begin
  insert into public.pay_events (event_id, event_type, txn_id, env, payload)
  values (p_event_id, p_event_type, p_txn, p_env, p_payload)
  on conflict (event_id) do nothing;
  if not found then return jsonb_build_object('ok', true, 'dup', true); end if;

  update public.pay_gifts set status = 'refunded' where txn_id = p_txn and status = 'waiting';
  if found then
    update public.pay_events set result = 'gift_refunded' where event_id = p_event_id;
    return jsonb_build_object('ok', true, 'gift', 'refunded');
  end if;

  select * into v_row from public.web_purchases where source = 'paddle' and ref = p_txn and status = 'active';
  if v_row.id is null then
    update public.pay_events set result = 'no_purchase' where event_id = p_event_id;
    return jsonb_build_object('ok', false, 'why', 'no_purchase');
  end if;
  update public.web_purchases set status = 'refunded', ends_at = least(ends_at, now()) where id = v_row.id;
  update public.pay_gifts set status = 'refunded' where txn_id = p_txn;
  update public.pay_events set user_id = v_row.user_id, result = 'refunded' where event_id = p_event_id;

  select max(ends_at) into v_left from public.web_purchases
    where user_id = v_row.user_id and level = v_row.level and status = 'active' and ends_at > now();
  if v_left is null then
    update public.enrollments set status = 'ended', ends_on = public.kst_today() - 1, updated_at = now()
      where user_id = v_row.user_id and class_code = v_row.level;
  else
    update public.enrollments set ends_on = (v_left at time zone 'Asia/Seoul')::date, updated_at = now()
      where user_id = v_row.user_id and class_code = v_row.level;
  end if;
  insert into public.admin_log (admin_id, target_id, action, detail)
  values (v_row.user_id, v_row.user_id, 'paddle_refund', jsonb_build_object('level', v_row.level, 'txn', p_txn, 'env', p_env));
  perform public.staff_sync(v_row.user_id);
  return jsonb_build_object('ok', true);
end $$;

-- 학생 화면: 테스트 결과, 살 수 있는 레벨, 보낸 선물 (몸체에 추가)
create or replace function public.my_space()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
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
    'test', (select jsonb_build_object('level', level, 'best', best, 'h', h, 'l', l, 'g', g, 'wrong', to_jsonb(wrong), 'at', taken_at, 'tries', tries) from public.level_tests where user_id = uid),
    'can', public.web_can_buy(uid),
    'gifts', coalesce((select jsonb_agg(jsonb_build_object('to', to_email, 'level', level, 'status', status, 'at', created_at) order by created_at desc)
      from public.pay_gifts where buyer_id = uid), '[]'::jsonb),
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
end $function$;
