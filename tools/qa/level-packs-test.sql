-- 레벨 패키지 규칙 시험: 서버 사본에서 돌림. 가짜 학생으로 확인하고 모두 되돌림
do $t$
declare u uuid := gen_random_uuid(); r text := ''; j jsonb; a int[] := array[1,2,3,1,0,1,3,1,0,0,3,1,2,0,0,0,0,0,0,0,0,0,0,0,0]; x text; w text;
begin
  begin
    insert into auth.users (id, email) values (u, 'zz-test-'||u||'@example.com');
    insert into public.profiles (id) values (u) on conflict do nothing;
    insert into public.pay_prices (price_id, env, level, months, usd) values ('t_LH','live','LH',1,9),('t_SS','live','SS',2,9),('t_GE','live','GE',2,9),('t_ALL','live','ALL',6,9);
    perform set_config('request.jwt.claims', json_build_object('sub',u,'role','authenticated')::text, true);
    r := r||'1='||(public.web_can_buy(u)->>'SS')||(public.pay_ticket('SS')->>'ok')||(public.pay_ticket('ALL')->>'ok')||';';
    a[1] := 0; j := public.level_test_submit(a); r := r||'2='||(j->>'level')||(public.web_can_buy(u)->>'SS')||';';
    a[1] := 1;
    begin perform public.level_test_submit(a); r := r||'3=no;'; exception when others then r := r||'3='||sqlerrm||';'; end;
    update public.level_tests set taken_at = now() - interval '2 days' where user_id = u;
    j := public.level_test_submit(a); r := r||'4='||(j->>'level')||(public.web_can_buy(u)->>'SS')||(public.web_can_buy(u)->>'GE')||';';
    delete from public.level_tests where user_id = u;
    perform public.pay_grant('e1','t','live','x1',u,'t_LH',1,'MXN','MX','{}');
    update public.web_purchases set created_at=now()-interval '30 days', starts_at=now()-interval '30 days', ends_at=ends_at-interval '30 days' where ref='x1';
    r := r||'5='||(public.web_level_end(u,'LH')::date-current_date)||(public.web_can_buy(u)->>'SS')||';';
    insert into public.level_unlocks(user_id,level,source,active) values(u,'SS','exam',true);
    perform public.pay_grant('e2','t','live','x2',u,'t_SS',1,'MXN','MX','{}');
    r := r||'6='||(public.web_level_end(u,'LH')::date-current_date)||'/'||(public.web_level_end(u,'SS')::date-current_date)||public.web_has_level(u,'GE')||public.app_max_level(u)||jsonb_array_length(public.my_space()->'purchases')||';';
    update public.web_purchases set ends_at=now()-interval '1 day' where ref='x1';
    r := r||'7='||public.web_has_level(u,'LH')||';';
    perform public.pay_grant('e3','t','live','x3',u,'t_LH',1,'MXN','MX','{}');
    r := r||'8='||(public.web_level_end(u,'LH')::date-current_date)||'/'||(public.web_level_end(u,'SS')::date-current_date)||';';
    perform public.pay_refund('e4','t','live','x2','{}');
    select string_agg(class_code||status||(ends_on-public.kst_today()),' ' order by class_code) into x from public.enrollments where user_id=u;
    r := r||'9='||(public.web_level_end(u,'LH')::date-current_date)||public.web_has_level(u,'SS')||public.app_max_level(u)||x||';';
    perform public.pay_refund('e5','t','live','x3','{}'); r := r||'10='||public.web_has_level(u,'LH')||public.app_max_level(u)||';';
    delete from public.web_purchases where user_id=u; delete from public.level_unlocks where user_id=u; delete from public.enrollments where user_id=u;
    perform public.pay_grant('e6','t','live','x6',u,'t_ALL',1,'MXN','MX','{}');
    r := r||'11='||(public.web_level_end(u,'LH')::date-current_date)||public.web_has_level(u,'SS')||public.web_has_level(u,'GE')||public.app_max_level(u)||';';
    insert into public.level_unlocks(user_id,level,source,active) values(u,'SS','exam',true);
    r := r||'12='||public.web_has_level(u,'SS')||public.web_has_level(u,'GE')||jsonb_array_length(public.my_space()->'purchases')||';';
    insert into public.level_unlocks(user_id,level,source,active) values(u,'GE','exam',true);
    r := r||'13='||public.web_has_level(u,'GE')||(public.my_refund_info()->0->>'pack')||(public.my_payments()->'buys'->0->>'days')||';';
    perform public.pay_refund('e7','t','live','x6','{}'); r := r||'14='||public.web_has_level(u,'LH')||public.app_max_level(u)||';';
    raise exception 'ZZDONE%', r;
  exception when others then
    if sqlerrm not like 'ZZDONE%' then raise exception '시험 중 오류: % / %', sqlerrm, r; end if;
    r := substr(sqlerrm, 7);
  end;
  w := '1=falsefalsetrue;2=LHfalse;3=tomorrow;4=SStruefalse;5=20false;6=120/120false12;7=true;8=170/120;9=70false0LHactive70 SSended-1;10=false-1;11=250falsefalse2;12=truefalse2;13=truetrue250;14=false-1;';
  if r <> w then raise exception E'다름\n나온 값 %\n바란 값 %', r, w; end if;
  raise notice '레벨 패키지 시험 14가지 통과';
end $t$;
