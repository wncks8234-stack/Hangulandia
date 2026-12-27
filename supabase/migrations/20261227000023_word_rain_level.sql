-- 2026-12-27: 단어 비 점수 저장(난이도) - 20261226000006에서 더하기만 하는 부분. 옛 rain_finish(4칸)는 그대로 둠.
alter table public.rain_scores add column if not exists lv smallint not null default 0;

create or replace function public.rain_finish(p_run uuid, p_lv int, p_points int, p_words int, p_combo int)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); m public.rain_me; wk date := public.rain_week(); secs numeric; gave int; mx numeric;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  select * into m from public.rain_me where user_id = uid for update;
  if not found or p_run is null or m.run is distinct from p_run then return jsonb_build_object('ok', false, 'why', 'run'); end if;
  update public.rain_me set run = null where user_id = uid;
  secs := extract(epoch from now() - m.run_at);
  if not public.cafe_can_use() then return jsonb_build_object('ok', false, 'why', 'noclass'); end if;
  mx := case p_lv when 0 then 1 when 1 then 1.5 when 2 then 2 when 3 then 3 end;
  if mx is null or p_points is null or p_words is null or p_combo is null or p_points < 0 or p_words < 0 or p_combo < 0 or p_combo > p_words
     or secs > 3600 or p_words > secs * 1.8 + 5
     or p_points > (p_words * 100 + (p_words / 7 + 1) * 400) * mx + p_words then
    return jsonb_build_object('ok', false, 'why', 'score'); end if;
  gave := least(50, p_words / 3);
  if gave > 0 then
    insert into public.wallets (user_id) values (uid) on conflict (user_id) do nothing;
    update public.wallets set carrot_grant = coalesce(carrot_grant, 0) + gave where user_id = uid;
  end if;
  update public.rain_me set best = greatest(m.best, p_points) where user_id = uid;
  if p_points > 0 then
    insert into public.rain_scores (user_id, week, best, words, combo, lv) values (uid, wk, p_points, p_words, p_combo, p_lv)
    on conflict (user_id, week) do update set best = excluded.best, words = excluded.words, combo = excluded.combo, lv = excluded.lv, updated_at = now()
      where excluded.best > public.rain_scores.best;
  end if;
  return jsonb_build_object('ok', true, 'gave', gave, 'best', greatest(m.best, p_points), 'new', p_points > m.best);
end $$;
revoke all on function public.rain_finish(uuid, int, int, int, int) from public, anon;
grant execute on function public.rain_finish(uuid, int, int, int, int) to authenticated;

create or replace function public.rain_board()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); wk date := public.rain_week(); top jsonb; me jsonb; cnt int; mb int;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.cafe_can_use() then return jsonb_build_object('state', 'noclass'); end if;
  select best into mb from public.rain_me where user_id = uid;
  with r as (
    select s.user_id, public.cafe_nick(p.nickname) nick, s.best n, s.lv, s.updated_at at,
           rank() over (order by s.best desc) rk
      from public.rain_scores s
      join public.profiles p on p.id = s.user_id
      left join public.cafe_profiles c on c.user_id = s.user_id
     where s.week = wk and s.best > 0
       and (s.user_id = uid or (public.cafe_is_student(s.user_id) and coalesce(c.hide_rank, false) = false))
  )
  select count(*)::int,
         jsonb_agg(jsonb_build_object('nick', nick, 'n', n, 'lv', lv, 'rank', rk, 'me', user_id = uid) order by rk, at) filter (where rk <= 60),
         (select jsonb_build_object('rank', rk, 'n', n, 'lv', lv) from r where user_id = uid)
    into cnt, top, me from r;
  return jsonb_build_object('state', 'ok', 'players', coalesce(cnt, 0),
    'top', coalesce(top, '[]'::jsonb), 'me', me, 'best', coalesce(mb, 0),
    'reset', ((wk + 7)::timestamp + interval '6 hours') at time zone 'UTC');
end $$;

