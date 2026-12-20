-- 2026-12-20 owner: 카페 거리에서는 카페 이름 · 카페 단계 · 영업일 수만 보여 주고,
-- 누르면 그때 그 친구 카페 모습(look)을 받아서 구경한다. (더하기만: 새 함수 2개, 옛 cafe_class_street는 그대로 둠)
-- 영업일 수는 학생 앱이 이미 보내는 look 안의 days 값(작은 숫자)이다. 실명·이메일·나라·당근·결제는 여전히 보내지 않는다.

create or replace function public.cafe_class_street_v2()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); my text := public.cafe_my_class();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if my is null then return jsonb_build_object('state', 'noclass'); end if;
  return jsonb_build_object('state', 'ok', 'cls', my, 'cafes', coalesce((
    select jsonb_agg(x order by x->>'me' desc, (x->>'hearts')::int desc) from (
      select jsonb_build_object(
        'id', e.user_id, 'me', (e.user_id = uid),
        'nick', coalesce(nullif(p.nickname, ''), '토순이 친구'),
        'name', coalesce(nullif(c.cafe_name, ''), ''),
        'lv', least(2, greatest(0, coalesce((c.look->>'exp')::int, 0))),
        'days', greatest(0, coalesce((c.look->>'days')::int, 0)),
        'hearts', (select count(*) from public.cafe_hearts h where h.to_id = e.user_id),
        'gave', exists(select 1 from public.cafe_hearts h where h.from_id = uid and h.to_id = e.user_id and h.day = public.kst_today())
      ) x
      from public.enrollments e
      join public.profiles p on p.id = e.user_id
      left join public.cafe_profiles c on c.user_id = e.user_id
      where e.class_code = my and e.status = 'active'
      limit 60) t), '[]'::jsonb));
end $$;

-- 친구 카페 한 곳 구경: 같은 반(또는 나)일 때만 모습을 돌려준다
create or replace function public.cafe_visit(p_id uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); my text := public.cafe_my_class(); ok boolean;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if my is null then return jsonb_build_object('state', 'noclass'); end if;
  if p_id is null then return jsonb_build_object('state', 'none'); end if;
  select (p_id = uid) or exists(select 1 from public.enrollments where user_id = p_id and status = 'active' and class_code = my) into ok;
  if not ok then return jsonb_build_object('state', 'none'); end if;
  return coalesce((
    select jsonb_build_object('state', 'ok', 'id', p_id,
      'nick', coalesce(nullif(p.nickname, ''), '토순이 친구'),
      'name', coalesce(nullif(c.cafe_name, ''), ''),
      'look', coalesce(c.look, '{}'::jsonb),
      'hearts', (select count(*) from public.cafe_hearts h where h.to_id = p_id))
    from public.profiles p left join public.cafe_profiles c on c.user_id = p.id
    where p.id = p_id), jsonb_build_object('state', 'none'));
end $$;

revoke all on function public.cafe_class_street_v2() from public, anon;
revoke all on function public.cafe_visit(uuid) from public, anon;
grant execute on function public.cafe_class_street_v2() to authenticated;
grant execute on function public.cafe_visit(uuid) to authenticated;
