-- 적용됨: 2026-12-31 11:25쯤 실제 서버
-- 2026-12-31 11:13 사장님 "지금 다 작업해": 카페 하트를 '하트 하나에 한 줄' → '누가 누구에게 몇 개'로 한 줄.
-- 하루에 한 번 보내는 규칙 · 받은 하트 수 · 단골 점수는 전과 같음(시험: tools/qa/sim1000/7-hearts.sql).
create table if not exists public.cafe_heart_pairs (
  from_id uuid not null references public.profiles(id) on delete cascade,
  to_id uuid not null references public.profiles(id) on delete cascade,
  n integer not null default 1 check (n > 0),
  last_day date not null,
  primary key (from_id, to_id),
  check (from_id <> to_id)
);
create index if not exists cafe_heart_pairs_to_idx on public.cafe_heart_pairs (to_id);
alter table public.cafe_heart_pairs enable row level security;
revoke all on public.cafe_heart_pairs from anon, authenticated;
create policy cafe_heart_pairs_own on public.cafe_heart_pairs for select to authenticated using (from_id = (select auth.uid()));
comment on table public.cafe_heart_pairs is '카페 하트. 누가 누구에게 몇 개(n), 마지막으로 보낸 날(last_day). 하루 한 번';

insert into public.cafe_heart_pairs (from_id, to_id, n, last_day)
  select from_id, to_id, count(*), max(day) from public.cafe_hearts group by 1, 2;

create or replace function public.cafe_heart_pair_tally() returns trigger
 language plpgsql security definer set search_path to 'public' as $f$
begin
  if tg_op = 'DELETE' then
    update public.cafe_heart_count set n = greatest(0, n - old.n) where user_id = old.to_id;
  else
    insert into public.cafe_heart_count as c (user_id, n) values (new.to_id, new.n - case when tg_op = 'UPDATE' then old.n else 0 end)
      on conflict (user_id) do update set n = c.n + excluded.n;
  end if;
  return null;
end $f$;
revoke all on function public.cafe_heart_pair_tally() from public, anon, authenticated;
create trigger cafe_heart_pair_tally after insert or delete or update of n on public.cafe_heart_pairs for each row execute function public.cafe_heart_pair_tally();

-- 옛 표를 읽던 함수를 모두 새 표로
do $do$
declare r record; s text; left_over text;
begin
  for r in select p.oid, p.proname, pg_get_functiondef(p.oid) d from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prosrc ~ 'cafe_hearts' and p.prokind = 'f' loop
    s := r.d;
    s := regexp_replace(s, 'insert into public\.cafe_hearts \(from_id, to_id, day\) values \(uid, p_to, public\.kst_today\(\)\) on conflict do nothing;',
      'insert into public.cafe_heart_pairs as hp (from_id, to_id, n, last_day) values (uid, p_to, 1, public.kst_today()) on conflict (from_id, to_id) do update set n = hp.n + 1, last_day = excluded.last_day where hp.last_day < excluded.last_day;', 'g');
    s := regexp_replace(s, 'public\.cafe_hearts h where h\.from_id = uid and h\.to_id = ([a-z_.]+) and h\.day = public\.kst_today\(\)', 'public.cafe_heart_pairs h where h.from_id = uid and h.to_id = \1 and h.last_day = public.kst_today()', 'g');
    s := regexp_replace(s, '\(select count\(\*\) from public\.cafe_hearts h where h\.from_id = uid and h\.to_id = ([a-z_.]+)\)', 'coalesce((select h.n from public.cafe_heart_pairs h where h.from_id = uid and h.to_id = \1), 0)', 'g');
    s := regexp_replace(s, 'exists\(select 1 from public\.cafe_hearts h where h\.from_id = uid and h\.to_id = ([a-z_.]+)\)', 'exists(select 1 from public.cafe_heart_pairs h where h.from_id = uid and h.to_id = \1)', 'g');
    s := regexp_replace(s, '\(select count\(\*\) from public\.cafe_hearts (?:h )?where (?:h\.)?to_id = ([a-z_.]+)\)', 'coalesce((select h.n from public.cafe_heart_count h where h.user_id = \1), 0)', 'g');
    s := regexp_replace(s, 'delete from public\.cafe_hearts where', 'delete from public.cafe_heart_pairs where', 'g');
    if s <> r.d then execute s; end if;
  end loop;
  select string_agg(proname, ', ') into left_over from pg_proc where pronamespace = 'public'::regnamespace and prosrc ~ 'cafe_hearts';
  if left_over is not null then raise exception '아직 옛 표를 읽는 함수: %', left_over; end if;
end $do$;

-- '관리' 보기 두 개(카페_현황 · 표_안내)
do $do$
declare r record; s text;
begin
  for r in select schemaname, viewname from pg_views where definition ~ 'cafe_hearts' loop
    s := pg_get_viewdef(format('%I.%I', r.schemaname, r.viewname)::regclass);
    s := regexp_replace(s, '\(\s*SELECT count\(\*\) AS count\s+FROM (?:public\.)?cafe_hearts h\s+WHERE \(h\.to_id = p\.id\)\)', 'COALESCE(( SELECT h.n::bigint FROM public.cafe_heart_count h WHERE h.user_id = p.id), 0::bigint)', 'g');
    s := replace(replace(replace(s, 'public.cafe_hearts', 'public.cafe_heart_pairs'), '하트를 줬는지(하루 1번)', '하트를 몇 개 줬는지(하루 1번, 두 사람에 한 줄)'), 'FROM cafe_hearts', 'FROM public.cafe_heart_pairs');
    execute format('create or replace view %I.%I as %s', r.schemaname, r.viewname, s);
  end loop;
end $do$;

drop table public.cafe_hearts;
drop function if exists public.cafe_heart_tally();
