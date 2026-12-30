-- 약관 동의 기록 시험: 서버 사본에서만. 모두 되돌림
do $t$
declare u uuid := gen_random_uuid(); a uuid := gen_random_uuid(); r text := ''; j jsonb; tk text; w text;
begin
  begin
    insert into auth.users (id, email) values (u, 'zz-'||u||'@example.com'), (a, 'zz-'||a||'@example.com');
    insert into public.profiles (id) values (u), (a) on conflict do nothing; update public.profiles set role = 'admin' where id = a;
    insert into public.pay_prices (price_id, env, level, months, usd) values ('t_LH','live','LH',1,9);
    begin perform public.pay_ticket_v2('LH', null, '2026-12-26', 'es'); r := r||'0=no;'; exception when others then r := r||'0='||sqlerrm||';'; end;
    perform set_config('request.jwt.claims', json_build_object('sub',u,'role','authenticated')::text, true);
    r := r||'1='||(public.pay_ticket_v2('LH', null, '', 'es')->>'why')||(public.pay_ticket_v2('LH', null, '2026-12-26', 'xx')->>'why')||';';
    r := r||'2='||(public.pay_ticket_v2('GE', null, '2026-12-26', 'es')->>'why')||(select count(*) from public.pay_consents where user_id=u)||';';
    j := public.pay_ticket_v2('LH', null, '2026-12-26', 'es'); tk := j->>'ticket';
    r := r||'3='||(j->>'ok')||(select level||days||terms_ver||lang||gift from public.pay_consents where ticket=tk)||';';
    r := r||'4='||(public.pay_ticket_check('live','x1',u,'t_LH',tk,null)->>'ok')||';';
    j := public.pay_ticket_v2('LH', 'ana@example.com', '2026-12-26', 'ko'); r := r||'5='||(select gift from public.pay_consents where ticket=j->>'ticket')||';';
    update public.pay_consents set agreed_at = now() - interval '2 days' where user_id = u; update public.pay_tickets set expires_at = now() - interval '1 hour' where user_id = u and used_txn is null; -- 살아 있는 결제표의 동의는 남음(2026-12-30 OXXO)
    perform public.pay_ticket_v2('LH', null, '2026-12-26', 'es');
    r := r||'6='||(select count(*) from public.pay_consents where user_id=u)||exists(select 1 from public.pay_consents where ticket=tk)||';';
    begin perform public.admin_pay_consents(5); r := r||'7=no;'; exception when others then r := r||'7='||sqlerrm||';'; end;
    r := r||'8='||has_table_privilege('authenticated','public.pay_consents','select')||has_function_privilege('anon','public.pay_ticket_v2(text,text,text,text)','execute')||';';
    perform set_config('request.jwt.claims', json_build_object('sub',a,'role','authenticated')::text, true);
    j := public.admin_pay_consents(5); r := r||'9='||jsonb_array_length(j)||(j->0->>'txn')||';';
    delete from auth.users where id = u; r := r||'10='||(select count(*) from public.pay_consents where user_id=u)||';';
    raise exception 'ZZDONE%', r;
  exception when others then
    if sqlerrm not like 'ZZDONE%' then raise exception '시험 중 오류: % / %', sqlerrm, r; end if; r := substr(sqlerrm, 7);
  end;
  w := '0=login;1=termslang;2=not_allowed0;3=trueLH502026-12-26esfalse;4=true;5=true;6=2true;7=admin only;8=falsefalse;9=1x1;10=0;';
  if r <> w then raise exception E'다름\n나온 값 %\n바란 값 %', r, w; end if;
  raise notice '약관 동의 기록 시험 통과';
end $t$;
