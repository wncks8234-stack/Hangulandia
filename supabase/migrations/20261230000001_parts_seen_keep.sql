-- 적용됨: 2026-12-30 실제 서버(사장님 11:13)
-- 2026-12-30 11:13 사장님: 앱 · 학생 화면 데이터 표 점검, 고칠 것은 지금.
-- 1) '본 강의 조각'(web_part_seen)은 조각 번호로만 남아 있어서, 강의를 다시 나누면 옛 번호가 다른 내용을 가리켰음
--    → 조각을 바꿀 때 본 시간대로 새 번호에 옮김(새 조각의 80% 넘게 봤으면 본 것). 조각은 앞으로 web_parts_put으로만 바꿈(SQL로 바꿀 때도)
-- 2) 없는 강의의 '본 조각'이 남지 않게 강의 표와 이음
-- 3) 계정을 처음부터 다시 할 때 영상 진도는 지워지는데 '본 조각'은 남던 것
-- 4) 필기 표의 강의 찾기 색인
-- 시험: tools/qa/parts-seen-keep-test.sql

create or replace function public.web_parts_put(p_lesson text, p_parts jsonb)
 returns integer language plpgsql security definer set search_path to 'public' as $function$
declare n int; old jsonb;
begin
  select coalesce(jsonb_agg(jsonb_build_object('u', s.user_id, 'at', s.seen_at, 's', x.start_s, 'e', x.end_s)), '[]'::jsonb) into old
    from public.web_part_seen s join public.web_lesson_parts x on x.lesson_id = s.lesson_id and x.no = s.no
   where s.lesson_id = p_lesson;
  delete from public.web_lesson_parts where lesson_id = p_lesson;
  insert into public.web_lesson_parts (lesson_id, no, title_ko, title_es, start_s, end_s, book_id, recall)
  select p_lesson, (e.ord)::int, left(trim(e.v->>'ko'), 60), nullif(left(trim(coalesce(e.v->>'es', '')), 80), ''),
         greatest(0, (e.v->>'s')::int), (e.v->>'e')::int, nullif(e.v->>'book', ''),
         case when jsonb_typeof(e.v->'recall') = 'object' then e.v->'recall' end
  from jsonb_array_elements(coalesce(p_parts, '[]'::jsonb)) with ordinality as e(v, ord);
  get diagnostics n = row_count;
  if n > 0 then
    delete from public.web_part_seen where lesson_id = p_lesson;
    insert into public.web_part_seen (user_id, lesson_id, no, seen_at)
    select (o->>'u')::uuid, p_lesson, x.no, max((o->>'at')::timestamptz)
      from jsonb_array_elements(old) o
      join public.web_lesson_parts x on x.lesson_id = p_lesson and x.start_s < (o->>'e')::int and x.end_s > (o->>'s')::int
     group by (o->>'u')::uuid, x.no, x.start_s, x.end_s
    having sum(least(x.end_s, (o->>'e')::int) - greatest(x.start_s, (o->>'s')::int)) >= 0.8 * (x.end_s - x.start_s);
  end if;
  return n;
end $function$;
revoke all on function public.web_parts_put(text, jsonb) from public, anon, authenticated;

create or replace function public.admin_lesson_parts_set(p_lesson text, p_parts jsonb)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare n int;
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  if not exists (select 1 from public.web_lessons where id = p_lesson) then return jsonb_build_object('ok', false, 'why', 'lesson'); end if;
  if jsonb_typeof(coalesce(p_parts, '[]'::jsonb)) <> 'array' or jsonb_array_length(coalesce(p_parts, '[]'::jsonb)) > 40 then
    return jsonb_build_object('ok', false, 'why', 'shape'); end if;
  n := public.web_parts_put(p_lesson, p_parts);
  begin
    insert into public.admin_log (admin_id, action, detail)
    values (auth.uid(), 'lesson_parts', jsonb_build_object('lesson', p_lesson, 'n', n));
  exception when others then null; end;
  return jsonb_build_object('ok', true, 'n', n);
end $function$;

alter table public.web_part_seen add constraint web_part_seen_lesson_id_fkey foreign key (lesson_id) references public.web_lessons(id) on delete cascade;
create index if not exists web_part_seen_lesson_idx on public.web_part_seen (lesson_id);
create index if not exists web_notes_book_idx on public.web_notes (book_id);

create or replace function public.reset_or_delete_my_account()
 returns jsonb language plpgsql security definer set search_path to 'public', 'auth' as $function$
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
  update public.user_state set data = '{}'::jsonb, updated_at = now() where user_id = uid;
  update public.wallets set carrots = 0, carrot_grant = 0, cafe_coins = 0, cafe_coin_grant = 0, items = '{}'::jsonb, updated_at = now() where user_id = uid;
  delete from public.web_progress where user_id = uid;
  delete from public.web_part_seen where user_id = uid;
  delete from public.web_study_days where user_id = uid;
  delete from public.web_notes where user_id = uid;
  delete from public.cafe_profiles where user_id = uid;
  delete from public.cafe_weekly where user_id = uid;
  delete from public.cafe_hearts where from_id = uid or to_id = uid;
  delete from public.cafe_help where host = uid or helper = uid;
  delete from public.rain_scores where user_id = uid;
  delete from public.rain_me where user_id = uid;
  update public.profiles set nickname = null, age_range = null, country_code = null where id = uid;
  insert into public.admin_log (admin_id, target_id, action, detail) values (uid, uid, 'self_reset', '{}'::jsonb);
  perform public.staff_sync(uid);
  return jsonb_build_object('ok', true, 'mode', 'reset');
end $function$;
