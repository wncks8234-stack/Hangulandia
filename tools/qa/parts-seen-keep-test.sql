-- 강의 조각을 다시 나눠도 본 것이 남는지(2026-12-30). 가짜 학생 · 가짜 강의로 확인하고, 마지막 raise가 모두 되돌림. 기대: OK
do $t$
declare u uuid := gen_random_uuid(); v uuid := gen_random_uuid(); r text := ''; w text := '1:1,2|2:1,2,3|3:2|4:|5:reset,0,1|6:23503|'; n int;
begin
  insert into auth.users (id, email) values (u, 'zz-test-'||u||'@example.com'), (v, 'zz-test-'||v||'@example.com');
  insert into public.profiles (id) values (u), (v) on conflict do nothing;
  insert into public.web_lessons (id, level, no, title_ko, title_es) values ('ZZ-1', 'LH', 99, '시험', 'test');
  perform public.web_parts_put('ZZ-1', '[{"ko":"a","s":0,"e":400},{"ko":"b","s":400,"e":800},{"ko":"c","s":800,"e":1200}]');
  insert into public.web_part_seen (user_id, lesson_id, no) values (u,'ZZ-1',1),(u,'ZZ-1',2),(v,'ZZ-1',3);
  -- 1 이름만 바꾸면 그대로
  perform public.web_parts_put('ZZ-1', '[{"ko":"a2","s":0,"e":407},{"ko":"b","s":407,"e":800},{"ko":"c","s":800,"e":1200}]');
  select '1:'||string_agg(no::text, ',' order by no) into r from public.web_part_seen where user_id = u;
  -- 2 첫 조각을 둘로 나누면 둘 다 본 것, 뒤 번호는 밀림
  perform public.web_parts_put('ZZ-1', '[{"ko":"a","s":0,"e":200},{"ko":"a","s":200,"e":407},{"ko":"b","s":407,"e":800},{"ko":"c","s":800,"e":1200}]');
  select r||'|2:'||string_agg(no::text, ',' order by no) into r from public.web_part_seen where user_id = u;
  -- 3 합치면: 다 본 조각만(본 것 800초 / 합친 1200초는 아님), 남의 기록도 제 번호로
  perform public.web_parts_put('ZZ-1', '[{"ko":"ab","s":0,"e":1000},{"ko":"c","s":1000,"e":1200}]');
  select r||'|3:'||coalesce(string_agg(no::text, ',' order by no),'') into r from public.web_part_seen where user_id = v;
  -- 4 겨우 조금 겹치면 본 것이 아님
  perform public.web_parts_put('ZZ-1', '[{"ko":"x","s":0,"e":1200}]');
  select r||'|4:'||coalesce(string_agg(no::text, ',' order by no),'') into r from public.web_part_seen where user_id = v;
  -- 5 처음부터 다시: 이용 중인 학생의 본 조각도 지워짐, 남의 것은 그대로
  insert into public.web_part_seen (user_id, lesson_id, no) values (u,'ZZ-1',1),(v,'ZZ-1',1) on conflict do nothing;
  insert into public.enrollments (user_id, class_code, status, ends_on) values (u, 'LH', 'active', public.kst_today() + 5);
  perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
  r := r||'|5:'||(public.reset_or_delete_my_account()->>'mode');
  r := r||','||(select count(*) from public.web_part_seen where user_id = u)||','||(select count(*) from public.web_part_seen where user_id = v)||'|';
  -- 6 없는 강의에는 못 남김
  begin insert into public.web_part_seen (user_id, lesson_id, no) values (u,'ZZ-9',1); r := r||'6:in|'; exception when others then r := r||'6:'||sqlstate||'|'; end;
  raise exception '%', case when r = w then 'OK (모두 되돌림) ' else 'BAD ' end || r;
end $t$;
