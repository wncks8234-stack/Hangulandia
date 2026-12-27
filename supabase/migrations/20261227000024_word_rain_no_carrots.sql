-- 2026-12-27 19:05 율미: "당근 주지마 그냥 재미로하는 거야". 웹 단어 비는 점수와 순위만. (서버 적용함)
create or replace function public.rain_finish(p_run uuid, p_lv int, p_points int, p_words int, p_combo int)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); m public.rain_me; wk date := public.rain_week(); secs numeric; mx numeric;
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
  update public.rain_me set best = greatest(m.best, p_points) where user_id = uid;
  if p_points > 0 then
    insert into public.rain_scores (user_id, week, best, words, combo, lv) values (uid, wk, p_points, p_words, p_combo, p_lv)
    on conflict (user_id, week) do update set best = excluded.best, words = excluded.words, combo = excluded.combo, lv = excluded.lv, updated_at = now()
      where excluded.best > public.rain_scores.best;
  end if;
  return jsonb_build_object('ok', true, 'gave', 0, 'best', greatest(m.best, p_points), 'new', p_points > m.best);
end $$;
-- 옛 저장 함수(4칸)는 당근을 주므로 학생이 부를 수 없게 막음. 쓰는 화면 없음.
revoke execute on function public.rain_finish(uuid, int, int, int) from authenticated;
