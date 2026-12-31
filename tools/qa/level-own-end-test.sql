-- 레벨마다 따로 끝나기 시험(2026-12-28). 가짜 학생으로 확인하고 모두 되돌림. days = 오늘부터 끝나는 날까지
do $t$
declare u uuid; r text := ''; w text; x text;
begin
  begin
    -- 이 시험은 계산 방법만 봄. 날수는 시험용으로 50 · 100 · 100 · 250을 쓰고 끝나면 되돌아감(실제는 12/31부터 30 · 60 · 60 · 150)
    execute $x$ create or replace function public.level_days(p_level text) returns integer language sql immutable set search_path to 'public' as $q$ select case p_level when 'LH' then 50 when 'SS' then 100 when 'GE' then 100 when 'ALL' then 250 end $q$ $x$;
    insert into public.pay_prices (price_id, env, level, months, usd) values ('t_LH','live','LH',1,9),('t_SS','live','SS',2,9),('t_GE','live','GE',2,9),('t_ALL','live','ALL',6,9);
    create function pg_temp.nu() returns uuid language plpgsql as $f$ declare i uuid := gen_random_uuid(); begin
      insert into auth.users (id, email) values (i, 'zz-test-'||i||'@example.com'); insert into public.profiles (id) values (i) on conflict do nothing;
      insert into public.level_unlocks(user_id,level,source,active) values (i,'SS','exam',true),(i,'GE','exam',true);
      perform set_config('request.jwt.claims', json_build_object('sub',i,'role','authenticated')::text, true); return i; end $f$;
    -- 시간 보내기: 모든 날짜를 k일 앞으로
    create function pg_temp.go(i uuid, k int) returns void language sql as $f$
      update public.web_purchases set created_at=created_at-make_interval(days=>k), starts_at=starts_at-make_interval(days=>k), ends_at=ends_at-make_interval(days=>k), extended_at=extended_at-make_interval(days=>k) where user_id=i;
      update public.enrollments set ends_on=ends_on-k where user_id=i; $f$;
    create function pg_temp.buy(i uuid, l text, t text) returns void language plpgsql as $f$ begin
      perform public.pay_grant('e'||t||i,'t','live',t||i,i,'t_'||l,1,'MXN','MX','{}'); perform pg_temp.step(i); end $f$;
    -- 같은 순간에 산 것처럼 되지 않게 1초씩 앞으로
    create function pg_temp.step(i uuid) returns void language sql as $f$ update public.web_purchases set created_at=created_at-interval '1 second' where user_id=i; $f$;
    create function pg_temp.rf(i uuid, t text) returns void language sql as $f$ select public.pay_refund('r'||t||i,'t','live',t||i,'{}'); $f$;
    create function pg_temp.d(i uuid) returns text language sql as $f$
      select string_agg(case when public.web_has_level(i,l) then ((public.web_level_end(i,l) at time zone 'Asia/Seoul')::date-public.kst_today())::text else '-' end,'/' order by o)
        || '~' || coalesce((select string_agg(case when e.status='active' and e.ends_on>=public.kst_today() then (e.ends_on-public.kst_today())::text else '-' end,'/' order by public.level_ord(class_code)) from public.enrollments e where user_id=i),'') || ';'
      from (values ('LH',0),('SS',1),('GE',2)) v(l,o); $f$;

    -- 1 씨앗 30일 뒤 새싹 (사장님 예)
    u := pg_temp.nu(); perform pg_temp.buy(u,'LH','a'); perform pg_temp.go(u,30); perform pg_temp.buy(u,'SS','b'); r := r||'1='||pg_temp.d(u);
    -- 2 21일 뒤: 씨앗만 끝, 앱은 둘 다, 화면에는 끝난 씨앗도 보임
    perform pg_temp.go(u,21); r := r||'2='||pg_temp.d(u)||public.app_max_level(u)||jsonb_array_length(public.my_space()->'purchases')||';';
    -- 3 씨앗 다시 사기: 씨앗만 50일
    perform pg_temp.buy(u,'LH','c'); r := r||'3='||pg_temp.d(u);
    -- 4 이어서 꽃잎: 새싹과 상관없이 100일
    perform pg_temp.buy(u,'GE','g'); r := r||'4='||pg_temp.d(u);
    -- 5 한날에 셋: 50 · 100 · 100
    u := pg_temp.nu(); perform pg_temp.buy(u,'LH','a'); perform pg_temp.buy(u,'SS','b'); perform pg_temp.buy(u,'GE','g'); r := r||'5='||pg_temp.d(u);
    -- 6 새싹 환불: 새싹만 닫힘
    perform pg_temp.rf(u,'b'); r := r||'6='||pg_temp.d(u);
    -- 7 씨앗까지 환불: 꽃잎 100일
    perform pg_temp.rf(u,'a'); r := r||'7='||pg_temp.d(u);
    -- 8 씨앗 → 10일 뒤 새싹 → 1일 뒤 꽃잎 → 씨앗 환불: 씨앗만 닫힘
    u := pg_temp.nu(); perform pg_temp.buy(u,'LH','a'); perform pg_temp.go(u,10); perform pg_temp.buy(u,'SS','b'); perform pg_temp.go(u,1); perform pg_temp.buy(u,'GE','g'); r := r||'8='||pg_temp.d(u);
    perform pg_temp.rf(u,'a'); r := r||pg_temp.d(u);
    -- 9 새싹을 다시 사도 씨앗 · 꽃잎은 그대로, 그걸 환불하면 원래대로
    u := pg_temp.nu(); perform pg_temp.buy(u,'LH','a'); perform pg_temp.buy(u,'SS','b'); perform pg_temp.buy(u,'GE','g'); perform pg_temp.buy(u,'SS','h'); r := r||'9='||pg_temp.d(u);
    perform pg_temp.rf(u,'h'); r := r||pg_temp.d(u);
    -- 10 패키지: 셋 다 같은 날, 환불하면 모두 닫힘
    u := pg_temp.nu(); perform pg_temp.buy(u,'ALL','p'); r := r||'10='||pg_temp.d(u); perform pg_temp.rf(u,'p'); r := r||pg_temp.d(u);
    -- 11 씨앗 30일 뒤 패키지: 더하지 않고 250일
    u := pg_temp.nu(); perform pg_temp.buy(u,'LH','a'); perform pg_temp.go(u,30); perform pg_temp.buy(u,'ALL','p'); r := r||'11='||pg_temp.d(u);
    -- 12 새싹 이용 중에도 씨앗 무료 연장이 됨(씨앗만 3일). 두 번은 안 됨
    u := pg_temp.nu(); perform pg_temp.buy(u,'LH','a'); perform pg_temp.go(u,30); perform pg_temp.buy(u,'SS','b'); perform pg_temp.go(u,15);
    r := r||'12='||(public.extend_my_access('LH')->>'ok')||(public.extend_my_access('LH')->>'why')||pg_temp.d(u);
    -- 13 연장한 3일은 새싹에 더해 준 날이 아님: 씨앗 환불해도 새싹 그대로
    perform pg_temp.rf(u,'a'); r := r||'13='||pg_temp.d(u);
    -- 14 같은 환불 알림이 두 번 와도 한 번만
    perform pg_temp.rf(u,'a'); r := r||'14='||pg_temp.d(u);
    -- 15 끝난 레벨 뒤에 다음 레벨: 더할 날 없음
    u := pg_temp.nu(); perform pg_temp.buy(u,'LH','a'); perform pg_temp.go(u,60); perform pg_temp.buy(u,'SS','b'); r := r||'15='||pg_temp.d(u);
    -- 16 강의 열림도 레벨마다: 씨앗 1강(무료) 말고는 닫힘, 새싹은 열림
    select string_agg(o,'') into x from (select distinct (l->>'level')||(l->>'open') o from jsonb_array_elements(public.my_space()->'lessons') l where l->>'free'='false' order by 1) z; r := r||'16='||x||';';
    -- 17 씨앗을 이용 중에 또 사면 이어서 100일, 앞 것을 환불하면 50일
    u := pg_temp.nu(); perform pg_temp.buy(u,'LH','a'); perform pg_temp.buy(u,'LH','b'); r := r||'17='||pg_temp.d(u); perform pg_temp.rf(u,'a'); r := r||pg_temp.d(u);
    raise exception 'ZZDONE%', r;
  exception when others then
    if sqlerrm not like 'ZZDONE%' then raise exception '시험 중 오류: % / %', sqlerrm, r; end if;
    r := substr(sqlerrm, 7);
  end;
  w := '1=20/100/-~100/100;2=-/79/-~79/79;12;3=50/79/-~79/79;4=50/79/100~100/100/100;5=50/100/100~100/100/100;6=50/-/100~100/-/100;7=-/-/100~-/-/100;8=39/99/100~100/100/100;-/99/100~-/100/100;9=50/200/100~200/200/100;50/100/100~100/100/100;10=250/250/250~250/250/250;-/-/-~-/-/-;11=250/250/250~250/250/250;12=trueused8/85/-~85/85;13=-/85/-~-/85;14=-/85/-~-/85;15=-/100/-~100/100;16=GEfalseLHfalseSStrue;17=100/-/-~100;50/-/-~50;';
  if r <> w then raise exception E'다름\n나온 값 %\n바란 값 %', r, w; end if;
  raise notice '레벨마다 따로 끝나기 시험 17가지 통과';
end $t$;
