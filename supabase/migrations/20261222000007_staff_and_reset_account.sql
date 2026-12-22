-- 2026-12-22 율미 결정
-- 1) 운영자 계정(staff_accounts)은 항상 관리자 + 모든 레벨 회원. 다시 가입해도 자동으로 다시 열림.
-- 2) 앱의 '계정 삭제': 구독 기간이 남았거나 운영자면 계정·회원권은 두고 공부 기록만 처음으로 (reset_or_delete_my_account).
--    구독이 없으면 예전처럼 계정까지 삭제(delete_my_account 그대로 사용). 기존 함수는 지우지 않음.

create table if not exists public.staff_accounts (
  email text primary key,
  note text,
  created_at timestamptz not null default now()
);
alter table public.staff_accounts enable row level security;
revoke all on public.staff_accounts from anon, authenticated;

insert into public.staff_accounts (email, note) values ('cheayoolmi0926@gmail.com', '율미 운영 계정 (2026-12-22)')
on conflict (email) do nothing;

-- 운영자 계정을 관리자 + 전 레벨 회원(끝 없음)으로 맞춘다
create or replace function public.staff_sync(p_user uuid)
returns void
language plpgsql
security definer
set search_path to 'public', 'auth'
as $$
declare v_email text; l text;
begin
  select lower(email) into v_email from auth.users where id = p_user;
  if v_email is null or not exists (select 1 from public.staff_accounts where lower(email) = v_email) then return; end if;
  update public.profiles set role = 'admin' where id = p_user and role is distinct from 'admin';
  foreach l in array array['LH','SS','GE'] loop
    insert into public.enrollments (user_id, class_code, status, starts_on, ends_on, updated_at)
    values (p_user, l, 'active', public.kst_today(), null, now())
    on conflict (user_id, class_code) do update set status = 'active', ends_on = null, updated_at = now();
    if not exists (select 1 from public.web_purchases where user_id = p_user and level = l and status = 'active' and ends_at > now() + interval '50 years') then
      insert into public.web_purchases (user_id, level, starts_at, ends_at, status, amount, currency, source, note)
      values (p_user, l, now(), timestamptz '2099-12-31 23:59:59+09', 'active', 0, 'USD', 'gift', '운영자 계정 (staff)');
    end if;
  end loop;
end $$;
revoke all on function public.staff_sync(uuid) from public, anon, authenticated;

create or replace function public.staff_on_signup()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  perform public.staff_sync(new.id);
  return new;
end $$;
revoke all on function public.staff_on_signup() from public, anon, authenticated;

-- handle_new_user(on_auth_user_created) 뒤에 실행 (트리거 이름 순서)
drop trigger if exists on_auth_user_staff on auth.users;
create trigger on_auth_user_staff after insert on auth.users
  for each row execute function public.staff_on_signup();

-- 지금 있는 운영자 계정에 바로 적용
do $$ declare r record; begin
  for r in select u.id from auth.users u join public.staff_accounts s on lower(s.email) = lower(u.email) loop
    perform public.staff_sync(r.id);
  end loop;
end $$;

-- 앱의 '계정 삭제' 버튼이 부르는 새 함수
create or replace function public.reset_or_delete_my_account()
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'auth'
as $$
declare uid uuid := auth.uid(); keep boolean;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  keep := exists (select 1 from public.enrollments where user_id = uid and status = 'active' and (ends_on is null or ends_on >= public.kst_today()))
       or exists (select 1 from public.web_purchases where user_id = uid and status = 'active' and ends_at > now())
       or exists (select 1 from public.staff_accounts s join auth.users u on lower(u.email) = lower(s.email) where u.id = uid);
  if not keep then
    perform public.delete_my_account();
    return jsonb_build_object('ok', true, 'mode', 'deleted');
  end if;
  -- 공부 기록만 처음으로 (계정 · 회원권 · 결제 기록은 그대로)
  update public.user_state set data = '{}'::jsonb, updated_at = now() where user_id = uid;
  update public.wallets set carrots = 0, carrot_grant = 0, cafe_coins = 0, cafe_coin_grant = 0, items = '{}'::jsonb, updated_at = now() where user_id = uid;
  delete from public.web_progress where user_id = uid;
  delete from public.web_study_days where user_id = uid;
  delete from public.cafe_profiles where user_id = uid;
  delete from public.cafe_weekly where user_id = uid;
  delete from public.cafe_hearts where from_id = uid or to_id = uid;
  delete from public.cafe_help where host = uid or helper = uid;
  update public.profiles set nickname = null, age_range = null, country_code = null where id = uid;
  insert into public.admin_log (admin_id, target_id, action, detail) values (uid, uid, 'self_reset', '{}'::jsonb);
  perform public.staff_sync(uid);
  return jsonb_build_object('ok', true, 'mode', 'reset');
end $$;
revoke all on function public.reset_or_delete_my_account() from public, anon;
grant execute on function public.reset_or_delete_my_account() to authenticated;
