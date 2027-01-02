-- 2027-01-02 사장님 요청: 어디서 멈추고 어디서 지루해하는지 날마다 쌓아서 알리기.
-- 합계 숫자만 쌓아요(이름 · 아이디 · 방문 번호 없음). 관리자와 시험 계정은 빼요. 하루는 한국 시간이에요.
-- last: 그날 방문자가 마지막으로 본 화면(n=명). dwell: 화면에 머문 초의 가운데값(n=초, users=명, 30분 넘게 비면 빼요).
-- video: 그날 본 강의에서 멈춰 있는 파트(n=명, 90% 넘게 본 강의는 빼요). part: 끝까지 본 파트(n=명). gone: 3일째 안 온 학생의 마지막 화면(n=명).
create table if not exists public.stuck_daily (
  d date not null, area text not null, item text not null, n int not null, users int not null, primary key (d, area, item));
alter table public.stuck_daily enable row level security;
revoke all on public.stuck_daily from public, anon, authenticated;
create or replace function public.stuck_snapshot(p_d date) returns int
language plpgsql security definer set search_path to 'public' as $function$
declare t0 timestamptz := p_d::timestamp at time zone 'Asia/Seoul'; t1 timestamptz := (p_d + 1)::timestamp at time zone 'Asia/Seoul'; c int;
begin
  delete from stuck_daily where d = p_d;
  insert into stuck_daily
  with adm as (select id from profiles where role = 'admin' union select uid from web_flow_skip),
  bad as (select distinct vid from web_flow w join adm on adm.id = w.uid),
  f as (select w.*, case when k = 'sec' then 'land:' || v else k || ':' || v end s from web_flow w where at >= t0 and at < t1 and vid not in (select vid from bad)),
  la as (select distinct on (vid) vid, s from f order by vid, at desc, id desc),
  g as (select vid, s, extract(epoch from lead(at) over (partition by vid order by at, id) - at) sec from f where k in ('me','ob','pay')),
  pr as (select p.user_id, p.lesson_id || '#' || coalesce((select max(x.no) from web_lesson_parts x where x.lesson_id = p.lesson_id and x.start_s <= p.seconds), 1) s
         from web_progress p where p.updated_at >= t0 and p.updated_at < t1 and not p.done and p.seconds > 0 and p.user_id not in (select id from adm)),
  lu as (select distinct on (uid) uid, at, k || ':' || v s from web_flow where uid is not null and at < t1 and vid not in (select vid from bad) and uid not in (select id from adm) order by uid, at desc, id desc)
  select p_d, 'last', s, count(*), count(*) from la group by s
  union all select p_d, 'dwell', s, round(percentile_cont(0.5) within group (order by sec))::int, count(distinct vid) from g where sec > 0 and sec < 1800 group by s
  union all select p_d, 'video', s, count(*), count(*) from pr group by s
  union all select p_d, 'part', lesson_id || '#' || no, count(*), count(*) from web_part_seen where seen_at >= t0 and seen_at < t1 and user_id not in (select id from adm) group by lesson_id, no
  union all select p_d, 'gone', s, count(*), count(*) from lu where at >= t0 - interval '3 days' and at < t1 - interval '3 days' group by s;
  get diagnostics c = row_count;
  return c;
end $function$;
revoke all on function public.stuck_snapshot(date) from public, anon, authenticated;
select cron.schedule('stuck-daily', '12 15 * * *', $c$select public.stuck_snapshot((now() at time zone 'Asia/Seoul')::date - 1)$c$);
select public.stuck_snapshot((now() at time zone 'Asia/Seoul')::date - 1);
