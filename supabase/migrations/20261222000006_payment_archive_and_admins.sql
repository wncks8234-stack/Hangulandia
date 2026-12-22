-- owner 2026-12-22: 학생이 계정을 지워도 결제 기록은 전자상거래법(시행령 제6조: 대금결제·공급 기록 5년)에 따라 5년 따로 보관 후 삭제.
-- 학생 앱·홈페이지에서는 볼 수 없음(RLS 켜고 정책 없음). 사장님은 관리.결제_보관함 보기로 봄.
create table if not exists public.payment_archive (
  id uuid primary key,
  email text,
  level text not null,
  starts_at timestamptz, ends_at timestamptz,
  status text, amount numeric, currency text, source text, ref text, note text,
  paid_at timestamptz not null,
  archived_at timestamptz not null default now(),
  keep_until date not null
);
alter table public.payment_archive enable row level security;
revoke all on public.payment_archive from anon, authenticated;

create or replace function public.archive_purchase()
 returns trigger language plpgsql security definer set search_path to 'public', 'auth' as $function$
begin
  insert into public.payment_archive (id, email, level, starts_at, ends_at, status, amount, currency, source, ref, note, paid_at, keep_until)
  values (old.id, (select email from auth.users where id = old.user_id), old.level, old.starts_at, old.ends_at, old.status, old.amount, old.currency,
          old.source, old.ref, old.note, old.created_at, ((old.created_at at time zone 'Asia/Seoul') + interval '5 years')::date)
  on conflict (id) do nothing;
  return old;
end $function$;
revoke all on function public.archive_purchase() from public, anon, authenticated;
drop trigger if exists web_purchases_archive on public.web_purchases;
create trigger web_purchases_archive before delete on public.web_purchases for each row execute function public.archive_purchase();

create or replace function public.purge_payment_archive()
 returns integer language sql security definer set search_path to 'public' as $function$
  with d as (delete from public.payment_archive where keep_until < public.kst_today() returning 1) select count(*)::int from d;
$function$;
revoke all on function public.purge_payment_archive() from public, anon, authenticated;

create or replace function public.delete_my_account()
 returns void language plpgsql security definer set search_path to 'public', 'auth' as $function$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  delete from public.web_purchases where user_id = uid;
  perform public.purge_payment_archive();
  delete from auth.users where id = uid;
end $function$;

create or replace view "관리"."결제_보관함" as
  select email as "이메일", level as "반", amount as "금액", currency as "통화", status as "상태",
         paid_at as "결제한_때", starts_at as "시작", ends_at as "끝", archived_at as "계정_지운_때", keep_until as "지울_날", ref as "거래번호", note as "메모"
    from public.payment_archive order by paid_at desc;
revoke all on "관리"."결제_보관함" from anon, authenticated;

update public.profiles set role = 'admin'
 where id in (select id from auth.users where lower(email) in ('wncks8234@gmail.com', 'cheayoolmi0926@gmail.com'));
