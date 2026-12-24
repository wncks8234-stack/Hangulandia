-- 2026-12-25 가상 학생 30명 점검: 주인이 도움을 받은(claim) 뒤 카페 모습(look)을 아직 안 올리면,
-- 서버가 보는 주인 재고가 그대로라 알바생이 이미 쓴 재고를 또 쓸 수 있었음.
-- → 받은 시각(claimed_at)을 남기고, 주인 카페 모습이 그 뒤에 저장되기 전까지는 '아직 반영 안 된 사용분'으로 계속 뺌.
alter table public.cafe_help add column if not exists claimed_at timestamptz;

create or replace function public.cafe_help_set_claimed_at()
returns trigger language plpgsql set search_path to 'public' as $$
begin
  if new.claimed and not coalesce(old.claimed, false) then new.claimed_at := now(); end if;
  return new;
end $$;
drop trigger if exists cafe_help_claimed_at on public.cafe_help;
create trigger cafe_help_claimed_at before update of claimed on public.cafe_help
  for each row execute function public.cafe_help_set_claimed_at();

create or replace function public.cafe_host_pending_used(p_host uuid)
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_object_agg(k, n), '{}'::jsonb) from (
    select u.key k, sum(greatest(0, least(coalesce((u.value #>> '{}')::numeric, 0), 99)))::int n
      from public.cafe_help h
      cross join jsonb_each(h.used) u
      left join public.cafe_profiles c on c.user_id = h.host
     where h.host = p_host and jsonb_typeof(u.value) = 'number'
       and (h.claimed = false or (h.claimed_at is not null and (c.updated_at is null or h.claimed_at >= c.updated_at)))
     group by u.key) t
$$;
revoke all on function public.cafe_host_pending_used(uuid) from public, anon, authenticated;
revoke all on function public.cafe_help_set_claimed_at() from public, anon, authenticated;
