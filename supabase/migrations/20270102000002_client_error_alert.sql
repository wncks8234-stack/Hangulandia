-- 2027-01-02 사장님 요청(실시간 대응): 학생 화면에서 코드 오류가 나면 폰(ntfy)으로 바로 알림.
-- 밖으로 보내는 것: 화면 이름, 시각. 오류 글 · 이름 · 아이디는 보내지 않아요. 잡음 · 연결 실패 · 관리자 계정은 빼요.
-- 같은 오류는 1시간에 한 번, 모두 합쳐 1시간에 6번까지. 알림이 실패해도 오류 기록에는 영향이 없어요.
-- 끄기: drop trigger client_errors_alert on public.client_errors;
create table if not exists public.client_error_alerts (key text primary key, at timestamptz not null default now());
alter table public.client_error_alerts enable row level security;
revoke all on public.client_error_alerts from public, anon, authenticated;
create or replace function public.client_errors_alert() returns trigger
language plpgsql security definer set search_path to 'public' as $function$
declare v_key text; v_hit text;
begin
  if new.user_id is null
     or coalesce(new.msg, '') ~* '(ResizeObserver|^auth trail:|^mpdiag|ServiceWorker|Failed to fetch|NetworkError|Load failed|getSession hang)'
     or exists (select 1 from public.profiles where id = new.user_id and role = 'admin')
     or exists (select 1 from public.web_flow_skip where uid = new.user_id) then return null; end if;
  delete from public.client_error_alerts where at < now() - interval '1 day';
  if (select count(*) from public.client_error_alerts where at > now() - interval '1 hour') >= 6 then return null; end if;
  v_key := md5(coalesce(new.page, '') || '|' || regexp_replace(left(new.msg, 200), '[0-9]+', '#', 'g'));
  insert into public.client_error_alerts as a (key) values (v_key)
    on conflict (key) do update set at = now() where a.at < now() - interval '1 hour' returning key into v_hit;
  if v_hit is null then return null; end if;
  perform public.pay_alert_send('학생 화면 오류',
    concat_ws(' · ', '화면 ' || left(regexp_replace(coalesce(new.page, '모름'), '[^A-Za-z0-9_-]', '', 'g'), 30),
      to_char(new.at at time zone 'Asia/Seoul', 'FMMM"월" FMDD"일" HH24:MI'), 'Claude가 원인을 확인할 차례예요'), 4);
  return null;
exception when others then
  raise warning 'client_errors_alert: %', sqlerrm;
  return null;
end $function$;
revoke all on function public.client_errors_alert() from public, anon, authenticated;
drop trigger if exists client_errors_alert on public.client_errors;
create trigger client_errors_alert after insert on public.client_errors for each row execute function public.client_errors_alert();
