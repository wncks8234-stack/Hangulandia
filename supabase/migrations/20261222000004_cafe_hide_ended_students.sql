-- owner 2026-12-22: 구독(수강) 기간이 끝난 학생은 같은 반 카페 거리·순위·놀러 가기에서 숨김.
-- 카페 함수 10개(cafe_my_class, cafe_class_street v1~v3, cafe_class_regulars, cafe_class_week, cafe_visit, cafe_heart, cafe_help_start, cafe_help_finish)의
-- status = 'active' 조건에 ends_on(끝나는 날)이 오늘 이후인지를 더함. 함수 모양은 그대로.
do $$
declare r record; d text;
begin
  for r in select p.oid from pg_proc p join pg_namespace n on n.oid = p.pronamespace
            where n.nspname = 'public' and p.proname ~ '^cafe' and p.prosrc ~ 'status = ''active''' and p.prosrc !~ 'ends_on' loop
    d := pg_get_functiondef(r.oid);
    d := regexp_replace(d, '(\w+)\.status = ''active''', '\1.status = ''active'' and (\1.ends_on is null or \1.ends_on >= public.kst_today())', 'g');
    d := regexp_replace(d, '([^.\w])status = ''active''(?! and \()', '\1status = ''active'' and (ends_on is null or ends_on >= public.kst_today())', 'g');
    execute d;
  end loop;
end $$;
