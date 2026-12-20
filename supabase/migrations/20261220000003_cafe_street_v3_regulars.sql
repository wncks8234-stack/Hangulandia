-- 2026-12-20 owner: 카페 거리 = 전체 카페를 10개씩(더 보기), 이름 검색, 정렬(하트 · 영업일 · 알바 받는 중).
-- "이번 주" 칸 이름을 "내 단골"로 바꾸고, 내가 하트를 준 · 내가 도와준 · 나를 도와준 친구 카페를 보여 준다.
-- 더하기만 (새 함수 2개). 보내는 정보는 cafe_class_street_v2와 같음(별명, 카페 이름, 단계, 영업일 수, 하트, 알바 받는지).

create or replace function public.cafe_class_street_v3(p_q text, p_sort text, p_offset int, p_limit int)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); my text := public.cafe_my_class();
        q text := left(coalesce(p_q, ''), 20); lim int := greatest(1, least(coalesce(p_limit, 10), 20)); off int := greatest(0, coalesce(p_offset, 0));
        tot int; res jsonb;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if my is null then return jsonb_build_object('state', 'noclass'); end if;
  with base as (
    select e.user_id id, (e.user_id = uid) me,
           coalesce(nullif(p.nickname, ''), '토순이 친구') nick,
           coalesce(nullif(c.cafe_name, ''), '') nm,
           least(2, greatest(0, coalesce((c.look->>'exp')::int, 0))) lv,
           greatest(0, coalesce((c.look->>'days')::int, 0)) days,
           coalesce((c.look->'shop'->>'open')::boolean, false) is_open,
           (select count(*) from public.cafe_hearts h where h.to_id = e.user_id) hearts,
           exists(select 1 from public.cafe_hearts h where h.from_id = uid and h.to_id = e.user_id and h.day = public.kst_today()) gave
      from public.enrollments e
      join public.profiles p on p.id = e.user_id
      left join public.cafe_profiles c on c.user_id = e.user_id
     where e.class_code = my and e.status = 'active'
       and (q = '' or c.cafe_name ilike '%' || q || '%' or p.nickname ilike '%' || q || '%')
  ), ord as (
    select *, row_number() over (order by me desc,
        case when p_sort = 'days' then days else 0 end desc,
        case when p_sort = 'open' then (case when is_open then 1 else 0 end) else 0 end desc,
        hearts desc, days desc, id) rn
      from base
  )
  select (select count(*) from base),
         coalesce(jsonb_agg(jsonb_build_object('id', id, 'me', me, 'nick', nick, 'name', nm, 'lv', lv, 'days', days,
           'open', is_open, 'hearts', hearts, 'gave', gave) order by rn) filter (where rn > off and rn <= off + lim), '[]'::jsonb)
    into tot, res from ord;
  return jsonb_build_object('state', 'ok', 'total', tot, 'cafes', res);
end $$;

create or replace function public.cafe_class_regulars()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); my text := public.cafe_my_class();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if my is null then return jsonb_build_object('state', 'noclass'); end if;
  return jsonb_build_object('state', 'ok', 'cafes', coalesce((
    select jsonb_agg(x order by (x->>'score')::int desc) from (
      select jsonb_build_object(
        'id', e.user_id,
        'nick', coalesce(nullif(p.nickname, ''), '토순이 친구'),
        'name', coalesce(nullif(c.cafe_name, ''), ''),
        'lv', least(2, greatest(0, coalesce((c.look->>'exp')::int, 0))),
        'days', greatest(0, coalesce((c.look->>'days')::int, 0)),
        'open', coalesce((c.look->'shop'->>'open')::boolean, false),
        'hearts', (select count(*) from public.cafe_hearts h where h.to_id = e.user_id),
        'gave', exists(select 1 from public.cafe_hearts h where h.from_id = uid and h.to_id = e.user_id and h.day = public.kst_today()),
        'my_hearts', (select count(*) from public.cafe_hearts h where h.from_id = uid and h.to_id = e.user_id),
        'i_helped', (select count(*) from public.cafe_help w where w.helper = uid and w.host = e.user_id),
        'helped_me', (select count(*) from public.cafe_help w where w.host = uid and w.helper = e.user_id),
        'score', (select count(*) from public.cafe_hearts h where h.from_id = uid and h.to_id = e.user_id)
               + 2 * (select count(*) from public.cafe_help w where (w.helper = uid and w.host = e.user_id) or (w.host = uid and w.helper = e.user_id))
      ) x
      from public.enrollments e
      join public.profiles p on p.id = e.user_id
      left join public.cafe_profiles c on c.user_id = e.user_id
      where e.class_code = my and e.status = 'active' and e.user_id <> uid
        and (exists(select 1 from public.cafe_hearts h where h.from_id = uid and h.to_id = e.user_id)
          or exists(select 1 from public.cafe_help w where (w.helper = uid and w.host = e.user_id) or (w.host = uid and w.helper = e.user_id)))
      limit 30) t), '[]'::jsonb));
end $$;

revoke all on function public.cafe_class_street_v3(text, text, int, int) from public, anon;
revoke all on function public.cafe_class_regulars() from public, anon;
grant execute on function public.cafe_class_street_v3(text, text, int, int) to authenticated;
grant execute on function public.cafe_class_regulars() to authenticated;
