-- 무료 연장은 강의 · 교재만, 앱은 처음 날짜(2026-12-31). 가짜 학생으로 확인하고 모두 되돌림
-- 읽는 법: 홈페이지 씨앗/새싹/꽃잎 남은 날 ~ 앱 남은 날. '-'는 닫힘
do $t$
declare u uuid; r text := ''; s jsonb;
begin
  insert into public.pay_prices (price_id, env, level, months, usd) values ('t_LH','live','LH',1,9),('t_SS','live','SS',2,9);
  create function pg_temp.nu() returns uuid language plpgsql as $f$ declare i uuid := gen_random_uuid(); begin
    insert into auth.users (id, email) values (i, 'zz-test-'||i||'@example.com'); insert into public.profiles (id) values (i) on conflict do nothing;
    insert into public.level_unlocks(user_id,level,source,active) values (i,'SS','exam',true);
    perform set_config('request.jwt.claims', json_build_object('sub',i,'role','authenticated')::text, true); return i; end $f$;
  create function pg_temp.go(i uuid, k int) returns void language sql as $f$
    update public.web_purchases set created_at=created_at-make_interval(days=>k), starts_at=starts_at-make_interval(days=>k), ends_at=ends_at-make_interval(days=>k), extended_at=extended_at-make_interval(days=>k) where user_id=i;
    update public.enrollments set ends_on=ends_on-k where user_id=i; $f$;
  create function pg_temp.buy(i uuid, l text, t text) returns void language plpgsql as $f$ begin
    perform public.pay_grant('e'||t||i,'t','live',t||i,i,'t_'||l,1,'MXN','MX','{}'); update public.web_purchases set created_at=created_at-interval '1 second' where user_id=i; end $f$;
  create function pg_temp.d(i uuid) returns text language sql as $f$
    select string_agg(case when public.web_has_level(i,l) then ((public.web_level_end(i,l) at time zone 'Asia/Seoul')::date-public.kst_today())::text else '-' end,'/' order by o)
      || '~' || coalesce((select string_agg(case when e.status='active' and e.ends_on>=public.kst_today() then (e.ends_on-public.kst_today())::text else '-' end,'/' order by public.level_ord(class_code)) from public.enrollments e where user_id=i),'') || '; '
    from (values ('LH',0),('SS',1),('GE',2)) v(l,o); $f$;
  -- 1 끝나기 3일 전 연장
  u := pg_temp.nu(); perform pg_temp.buy(u,'LH','a'); perform pg_temp.go(u,27); r := r||'1='||pg_temp.d(u)||(public.extend_my_access('LH')->>'ok')||' '||pg_temp.d(u);
  s := public.my_space()->'purchases'->0; r := r||'차이 '||((s->>'ends_at')::timestamptz-(s->>'app_ends_at')::timestamptz)||'; ';
  -- 2 앱이 닫힌 뒤, 강의는 아직
  perform pg_temp.go(u,4); s := public.get_my_state(); r := r||'2='||pg_temp.d(u)||'paid '||(s->>'paid')||' web '||((s->>'web_ends_on')::date-public.kst_today())||'; ';
  -- 3 다 끝난 뒤
  perform pg_temp.go(u,3); s := public.get_my_state(); r := r||'3='||pg_temp.d(u)||'web '||coalesce(s->>'web_ends_on','없음')||'; ';
  -- 4 앱만 닫혔을 때 다시 결제하면 앱도 바로 열림
  u := pg_temp.nu(); perform pg_temp.buy(u,'LH','a'); perform pg_temp.go(u,28); perform public.extend_my_access('LH'); perform pg_temp.go(u,3); r := r||'4='||pg_temp.d(u); perform pg_temp.buy(u,'LH','c'); r := r||pg_temp.d(u);
  -- 5 씨앗 연장한 뒤 새싹 샀다가 환불: 앱은 씨앗 처음 날짜로
  u := pg_temp.nu(); perform pg_temp.buy(u,'LH','a'); perform pg_temp.go(u,25); perform public.extend_my_access('LH'); perform pg_temp.buy(u,'SS','b'); r := r||'5='||pg_temp.d(u);
  perform public.pay_refund('rb'||u,'t','live','b'||u,'{}'); r := r||pg_temp.d(u);
  -- 6 연장 두 번은 안 됨
  r := r||'6='||(public.extend_my_access('LH')->>'why');
  raise exception 'ROLLBACK_OK %', r;
end $t$;
