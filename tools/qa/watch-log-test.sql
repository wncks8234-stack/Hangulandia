-- 영상 · 앱에서 그만둔 순간 기록(20270102000004) 시험. 가짜 학생으로 확인하고, 마지막 raise가 모두 되돌림. 기대: OK
do $t$
declare a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); ad uuid := gen_random_uuid(); sk uuid := gen_random_uuid(); d date := (now() at time zone 'Asia/Seoul')::date - 400;
  t0 timestamptz := d::timestamp at time zone 'Asia/Seoul'; r text := ''; x boolean; c0 int; bad text := '';
begin
  insert into auth.users (id, email) select i, 'zz-test-'||i||'@example.com' from unnest(array[a,b,ad,sk]) i;
  insert into public.profiles (id) select i from unnest(array[a,b,ad,sk]) i on conflict do nothing;
  update public.profiles set role = 'admin' where id = ad; insert into public.web_flow_skip (uid, note) values (sk, '시험');
  insert into public.web_lessons (id, level, no, title_ko, title_es) values ('ZZ-1', 'LH', 99, '시험', 'test');
  perform public.web_parts_put('ZZ-1', '[{"ko":"a","s":0,"e":400},{"ko":"b","s":400,"e":800}]');
  -- 1 꺼져 있으면 안 받음, 관리자 · 시험 계정은 늘 false, 로그인 전은 null
  update public.app_config set value = 'false' where key = 'watch_log';
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  if public.watch_log_add('[{"k":"app","v":"home"}]') is not null or exists (select 1 from public.watch_log where uid = a) then bad := bad||' 꺼짐'; end if;
  update public.app_config set value = 'true' where key = 'watch_log';
  perform set_config('request.jwt.claims', json_build_object('sub', ad, 'role', 'authenticated')::text, true);
  if public.watch_log_add('[{"k":"app","v":"home"}]') is distinct from false then bad := bad||' 관리자'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub', sk, 'role', 'authenticated')::text, true);
  if public.watch_log_add('[{"k":"app","v":"home"}]') is distinct from false then bad := bad||' 시험계정'; end if;
  perform set_config('request.jwt.claims', '', true);
  if public.watch_log_add('[{"k":"app","v":"home"}]') is not null then bad := bad||' 로그인전'; end if;
  if exists (select 1 from public.watch_log where uid in (ad, sk)) then bad := bad||' 관리자남음'; end if;
  -- 2 맞는 것만 들어감(이상한 글 · 없는 강의 · 글이 든 값은 버림)
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  x := public.watch_log_add('[{"k":"pause","v":"ZZ-1","s":455,"w":60},{"k":"skip","v":"ZZ-1","s":10,"e":95},{"k":"skip","v":"ZZ-1","s":10},{"k":"out","v":"ZZ-9","s":1},{"k":"out","v":"ZZ-1","s":-5},{"k":"out","v":"ZZ-1","s":"1; drop"},{"k":"app","v":"hola soy Ana"},{"k":"app","v":"quiz-LH","s":3,"e":10},{"k":"land","v":"home"},7]');
  select count(*) into c0 from public.watch_log where uid = a;
  if x is not true or c0 <> 3 then bad := bad||' 걸러내기'||c0; end if;
  if public.watch_log_add('{"k":"app"}') is not null or public.watch_log_add('[]') is not null then bad := bad||' 모양'; end if;
  delete from public.watch_log where uid = a;
  -- 3 하루 합계
  insert into public.watch_log (uid, at, k, v, s, e, w) values
    (a, t0 + interval '10 hours', 'pause', 'ZZ-1', 455, null, 60), (a, t0 + interval '10 hours 1 minute', 'pause', 'ZZ-1', 458, null, 120), (b, t0 + interval '11 hours', 'pause', 'ZZ-1', 451, null, 60),
    (a, t0 + interval '10 hours 2 minutes', 'skip', 'ZZ-1', 62, 300, 130),
    (a, t0 + interval '12 hours', 'out', 'ZZ-1', 100, null, 100), (a, t0 + interval '12 hours 30 minutes', 'out', 'ZZ-1', 1500, null, 1500),     -- 5분 뒤 돌아와 25분 더 봄 → 앞의 것은 빠짐
    (b, t0 + interval '12 hours', 'out', 'ZZ-1', 205, null, 100), (b, t0 + interval '15 hours', 'out', 'ZZ-1', 301, null, 60),                   -- 한참 뒤 돌아옴 → 둘 다
    (b, t0 + interval '16 hours', 'out', 'ZZ-1', 399, null, 60), (b, t0 + interval '16 hours 5 minutes', 'end', 'ZZ-1', 400, null, 60),          -- 돌아와 끝까지 봄 → 빠짐
    (a, t0 + interval '9 hours', 'app', 'quiz-LH', 3, 10, 60), (a, t0 + interval '9 hours 5 minutes', 'app', 'home', null, null, 200),            -- 곧 돌아옴 → home만
    (b, t0 + interval '23 hours 55 minutes', 'app', 'book-cons', 4, 9, 60), (b, t0 + interval '24 hours 10 minutes', 'app', 'map', null, null, 500),-- 자정을 넘겨 이어 씀 → 앞의 것은 빠짐
    (b, t0 + interval '8 hours', 'app', 'quiz-LH', 7, 10, 60), (ad, t0 + interval '8 hours', 'app', 'home', null, null, 60);
  select string_agg(area||'='||item||'='||n||'/'||users, '|' order by area, item) into r from public.watch_daily(d);
  if r is distinct from 'app=home=1/1|app=quiz-LH=1/1|appat=quiz-LH 7/10=1/1|vout=ZZ-1#1 03:20=1/1|vout=ZZ-1#1 05:00=1/1|vout=ZZ-1#2 25:00=1/1|vpause=ZZ-1#2 07:30=3/2|vskip=ZZ-1#1 01:00=1/1' then bad := bad||' 합계 '||coalesce(r,'-'); end if;
  -- 4 stuck_daily에 이어지고, 다시 돌려도 같음
  perform public.stuck_snapshot(d); perform public.stuck_snapshot(d);
  if (select count(*) from public.stuck_daily where stuck_daily.d = (t0 at time zone 'Asia/Seoul')::date) <> 8 then bad := bad||' 쌓기'; end if;
  -- 5 학생은 표를 못 읽고 못 씀, 합계 함수도 못 부름
  if has_table_privilege('authenticated', 'public.watch_log', 'select,insert,update,delete') or has_table_privilege('anon', 'public.watch_log', 'select,insert,update,delete')
    or has_function_privilege('anon', 'public.watch_log_add(jsonb)', 'execute') or not has_function_privilege('authenticated', 'public.watch_log_add(jsonb)', 'execute')
    or has_function_privilege('authenticated', 'public.watch_daily(date)', 'execute') or has_function_privilege('authenticated', 'public.stuck_snapshot(date)', 'execute')
    or not (select relrowsecurity from pg_class where oid = 'public.watch_log'::regclass) then bad := bad||' 권한'; end if;
  -- 6 계정을 지우면 같이 지워짐
  delete from auth.users where id = a; if exists (select 1 from public.watch_log where uid = a) then bad := bad||' 계정지움'; end if;
  raise exception '%', case when bad = '' then 'OK (모두 되돌림)' else 'BAD'||bad end;
end $t$;
