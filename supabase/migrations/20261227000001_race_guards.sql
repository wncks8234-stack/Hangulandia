-- 2026-12-27 학생 100명 동시 시뮬레이션에서 나온 두 가지 (더하기만, 옛 함수는 그대로)
-- 1) 같은 학생의 결제 알림 두 개가 같은 순간에 오면 두 번째 결제 기간이 이어 붙지 않고 겹쳐서 50일을 잃음 → 학생마다 한 줄로 처리
create or replace function public.pay_events_queue() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.user_id is not null then perform pg_advisory_xact_lock(hashtextextended('pay:' || new.user_id::text, 0)); end if;
  return new;
end $$;
drop trigger if exists pay_events_queue on public.pay_events;
create trigger pay_events_queue before insert on public.pay_events for each row execute function public.pay_events_queue();
revoke all on function public.pay_events_queue() from public, anon, authenticated;

-- 2) 한 학생이 면담 자리 두 개를 같은 순간에 누르면 둘 다 잡힘 → 하나만
create or replace function public.iv_slots_one() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.booked_by is not null and new.booked_by is distinct from old.booked_by then
    perform pg_advisory_xact_lock(hashtextextended('iv:' || new.booked_by::text, 0));
    if exists (select 1 from public.iv_slots where booked_by = new.booked_by and id <> new.id and result is null and starts_at > now()) then
      raise exception 'iv_double' using errcode = 'P0001';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists iv_slots_one on public.iv_slots;
create trigger iv_slots_one before update of booked_by on public.iv_slots for each row execute function public.iv_slots_one();
revoke all on function public.iv_slots_one() from public, anon, authenticated;
