-- 결제 · 진도 보호 시험(2026-12-30). 가짜 학생으로 해 보고 마지막 raise가 모두 되돌림. 기대: OK
do $t$
declare u uuid := gen_random_uuid(); v uuid := gen_random_uuid(); r text := ''; j jsonb; w text; x int;
  bad text := ''; n int := 0;
begin
  create function pg_temp.g(e text, t text, i uuid) returns jsonb language sql as $f$ select public.pay_grant(e, 'transaction.completed', 'live', t, i, 'zz_p', 5, 'USD', 'MX', '{}') $f$;
  create function pg_temp.rf(e text, t text) returns jsonb language sql as $f$ select public.pay_refund(e, 'adjustment.updated', 'live', t, '{}') $f$;
  create function pg_temp.who(i uuid) returns void language sql as $f$ select set_config('request.jwt.claims', json_build_object('sub', i, 'role', 'authenticated')::text, true) $f$;
  insert into auth.users (id, email) values (u, 'zz-'||u||'@example.com'), (v, 'zz-'||v||'@example.com');
  insert into public.profiles (id) values (u), (v) on conflict do nothing;
  insert into public.pay_prices (price_id, env, level, months, usd) values ('zz_p', 'live', 'LH', 1, 5);
  insert into public.web_lessons (id, level, no, title_ko, title_es) values ('ZZ-9', 'LH', 99, 'x', 'x');
  j := pg_temp.g('zz1', 'zt1', u); r := r || '1' || (j->>'ok');
  j := pg_temp.g('zz1', 'zt1', u); r := r || ',dup ' || coalesce(j->>'dup', '-');
  j := pg_temp.rf('zr1', 'zt1'); r := r || '|2' || (j->>'ok') || public.web_has_level(u, 'LH');
  perform pg_temp.rf('zr2', 'zt2'); j := pg_temp.g('zz2', 'zt2', u); r := r || '|3' || (j->>'why') || public.web_has_level(u, 'LH');
  perform pg_temp.rf('zr3', 'zg1'); j := public.pay_gift('zz3', 'transaction.completed', 'live', 'zg1', u, 'zz-new@example.com', 'zz_p', 5, 'USD', 'MX', '{}'); r := r || '|4' || (j->>'why');
  j := public.pay_gift('zz4', 'transaction.completed', 'live', 'zg2', u, 'zz-new@example.com', 'zz_p', 5, 'USD', 'MX', '{}'); r := r || '|5' || (j->>'to');
  perform pg_temp.g('zz5', 'zt3', u); perform pg_temp.who(u);
  j := public.web_save_progress_v2('ZZ-9', 1, 1); r := r || '|6' || (j->>'done');
  j := public.web_save_progress('ZZ-9', 3000, 3000); r := r || (j->>'done');
  j := public.web_save_progress_v2('ZZ-9', 3000, 10); r := r || (j->>'done');
  update public.web_progress set watched_s = 3100, updated_at = now() - interval '1 minute' where user_id = u;
  j := public.web_save_progress_v2('ZZ-9', 2990, 3000); r := r || '|7' || (j->>'done');
  select watched_s into x from public.web_progress where user_id = u;
  j := public.reset_or_delete_my_account(); r := r || '|8' || (j->>'mode');
  r := r || (select (watched_s = x)::text || seconds || done from public.web_progress where user_id = u);
  perform public.pay_flag('zf1', 'adjustment.updated', 'live', 'zt3', '{}'); r := r || '|9' || public.web_has_level(u, 'LH');
  begin perform public.cafe_profile_save_v2('Cafe', '{"eq":{"room":"<img src=x>"}}', false); r := r || '|10in'; exception when others then r := r || '|10' || sqlerrm; end;
  begin perform public.cafe_profile_save_v2('Cafe', '{"eq":{"room":"a\" onerror=1"}}', false); r := r || 'in'; exception when others then r := r || sqlerrm; end;
  j := public.cafe_profile_save_v2('Cafe', '{"eq":{"room":"berry"},"pos":{"wall":["L",1,2]}}', false); r := r || (j->>'ok');
  r := r || '|11' || has_function_privilege('authenticated', 'public.pay_flag(text,text,text,text,jsonb)', 'execute') || has_function_privilege('authenticated', 'public.pay_grant(text,text,text,text,uuid,text,numeric,text,text,jsonb)', 'execute') || has_function_privilege('anon', 'public.web_save_progress(text,integer,integer)', 'execute');
  w := '1true,dup true|2truefalse|3refunded_firstfalse|4refunded_first|5waiting|6falsefalsefalse|7true|8resettrue0false|9true|10bad lookbad looktrue|11falsefalsefalse';
  raise exception '%', case when r = w then 'OK (모두 되돌림) ' else 'BAD ' end || r;
end $t$;
