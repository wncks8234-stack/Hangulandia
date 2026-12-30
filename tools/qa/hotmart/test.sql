-- Hotmart 결제 시험: 서버 사본에서만. 모두 되돌림
do $t$
declare u uuid := gen_random_uuid(); v uuid := gen_random_uuid(); a uuid := gen_random_uuid(); r text := ''; j jsonb; c text; c2 text; tk text; w text;
begin
  begin
    insert into auth.users (id, email) values (u, 'zz-u@example.com'), (v, 'zz-v@example.com'), (a, 'zz-a@example.com');
    insert into public.profiles (id) values (u), (v), (a) on conflict do nothing; update public.profiles set role = 'admin' where id = a;
    perform set_config('request.jwt.claims', json_build_object('sub',u,'role','authenticated')::text, true);
    r := r||'1 꺼짐='||(public.pay_hotmart_ticket('LH','2027-01-01','es')->>'why')||public.pay_hotmart_open()::text||';';
    update public.pay_hotmart set product_id = '100'||case level when 'LH' then 1 when 'SS' then 2 else 3 end, url = 'https://pay.hotmart.com/A'||level||'?checkoutMode=10', in_use = true;
    r := r||'2 관리자만='||public.pay_hotmart_open()::text;
    perform set_config('request.jwt.claims', json_build_object('sub',a,'role','authenticated')::text, true); r := r||jsonb_array_length(public.pay_hotmart_open())||';';
    update public.pay_hotmart set admin_only = false;
    perform set_config('request.jwt.claims', json_build_object('sub',u,'role','authenticated')::text, true);
    r := r||'3 꽃잎은 시험='||(public.pay_hotmart_ticket('GE','2027-01-01','es')->>'why')||';';
    j := public.pay_hotmart_ticket('LH','2027-01-01','es'); c := substring(j->>'url' from 'sck=([0-9a-f]+)');
    r := r||'4 주소='||(j->>'url' ~ '^https://pay.hotmart.com/ALH[?]checkoutMode=10&sck=[0-9a-f]{24}&xcod=[0-9a-f]{24}$')||';';
    select token into tk from public.pay_tickets where left(token,24)=c;
    -- 사흘 뒤 OXXO에서 냄. 그 사이 다른 결제표를 만들어도 동의 기록과 결제표가 남음
    update public.pay_consents set agreed_at = now() - interval '3 days' where ticket = tk; update public.pay_tickets set created_at = now()-interval '3 days', expires_at = now()+interval '5 days' where token = tk;
    perform public.pay_hotmart_ticket('LH','2027-01-01','es');
    r := r||'5 동의='||exists(select 1 from public.pay_consents where ticket=tk)||';';
    r := r||'6 종이만='||(public.pay_hotmart_event('e0','PURCHASE_BILLET_PRINTED','HP1','1001',c,'x@x.com',100,'MXN','MX','OXXO','{}')->>'noted')||(select count(*) from public.web_purchases where user_id=u)||';';
    j := public.pay_hotmart_event('e1','PURCHASE_APPROVED','HP1','1001',c,'otro@x.com',100,'MXN','MX','OXXO','{}'); r := r||'7 냄='||(j->>'level')||(select status||currency||amount||card||(ends_at::date-starts_at::date between 49 and 51)::text from public.web_purchases where ref='HP1')||(select count(*) from public.enrollments where user_id=u and status='active')||';';
    r := r||'8 또 옴='||coalesce(public.pay_hotmart_event('e1','PURCHASE_APPROVED','HP1','1001',c,null,100,'MXN','MX','OXXO','{}')->>'already','-')||(public.pay_hotmart_event('e2','PURCHASE_COMPLETE','HP1','1001',c,null,100,'MXN','MX','OXXO','{}')->>'already')||(select count(*) from public.web_purchases where user_id=u)||';';
    r := r||'9 같은 표 다른 결제='||(public.pay_hotmart_event('e3','PURCHASE_APPROVED','HP2','1001',c,null,100,'MXN','MX','OXXO','{}')->>'why')||';';
    r := r||'10 다른 레벨 상품='||(select public.pay_hotmart_event('e4','PURCHASE_APPROVED','HP3','1002',left(token,24),null,100,'MXN','MX','OXXO','{}')->>'why' from public.pay_tickets where user_id=u and used_txn is null)||';';
    r := r||'11 모르는 상품='||(public.pay_hotmart_event('e5','PURCHASE_APPROVED','HP4','9',c,null,1,'MXN','MX','OXXO','{}')->>'why')||';';
    j := public.pay_hotmart_event('e6','PURCHASE_APPROVED','HP5','1001',null,' ZZ-V@example.com',100,'MXN','MX','CREDIT CARD','{}'); r := r||'12 표 없이 메일='||(j->>'level')||(select count(*) from public.web_purchases where user_id=v)||(public.pay_hotmart_event('e7','PURCHASE_APPROVED','HP6','1002',null,'zz-v@example.com',1,'MXN','MX',null,'{}')->>'why')||(public.pay_hotmart_event('e8','PURCHASE_APPROVED','HP7','1001',null,'nadie@x.com',1,'MXN','MX',null,'{}')->>'why')||';';
    r := r||'13 보류 표시='||(public.pay_hotmart_event('e9','PURCHASE_PROTEST','HP1','1001',null,null,null,null,null,null,'{}')->>'flag')||(select status from public.web_purchases where ref='HP1')||';';
    j := public.pay_hotmart_event('e10','PURCHASE_REFUNDED','HP1','1001',null,null,null,null,null,null,'{}'); r := r||'14 환불='||(j->>'ok')||(select status from public.web_purchases where ref='HP1')||(select count(*) from public.enrollments where user_id=u and status='active')||';';
    r := r||'15 환불 뒤 완료='||(public.pay_hotmart_event('e11','PURCHASE_COMPLETE','HP1','1001',c,null,1,'MXN','MX',null,'{}')->>'already')||(select status from public.web_purchases where ref='HP1')||';';
    j := public.pay_hotmart_event('e12','PURCHASE_CHARGEBACK','HP5','1001',null,null,null,null,null,null,'{}'); r := r||'16 카드 취소='||(j->>'ok')||(select status from public.web_purchases where ref='HP5')||';';
    select left(token,24) into c2 from public.pay_tickets where user_id=u and used_txn is null;
    r := r||'17 환불이 먼저='||(public.pay_hotmart_event('e13','PURCHASE_REFUNDED','HP8','1001',null,null,null,null,null,null,'{}')->>'why')||(public.pay_hotmart_event('e14','PURCHASE_APPROVED','HP8','1001',c2,null,1,'MXN','MX',null,'{}')->>'why')||';';
    r := r||'18 권한='||has_function_privilege('authenticated','public.pay_hotmart_event(text,text,text,text,text,text,numeric,text,text,text,jsonb)','execute')||has_table_privilege('authenticated','public.pay_hotmart','select')||has_function_privilege('anon','public.pay_hotmart_ticket(text,text,text)','execute')||';';
    r := r||'19 메일 안 남음='||(select count(*) from public.pay_events where payload::text ilike '%@%')||';';
    r := r||'20 Paddle 가격 그대로='||(select count(*) from public.pay_prices where price_id like 'hotmart:%' and active)||';';
    raise exception 'ZZDONE%', r;
  exception when others then if sqlerrm not like 'ZZDONE%' then raise exception '시험 중 오류: % / %', sqlerrm, r; end if; r := substr(sqlerrm, 7); end;
  w := '1 꺼짐=off[];2 관리자만=[]3;3 꽃잎은 시험=not_allowed;4 주소=true;5 동의=true;6 종이만=true0;7 냄=LHactiveMXN100Hotmart · OXXOtrue1;8 또 옴=true'||'true1;9 같은 표 다른 결제=used;10 다른 레벨 상품=other_level;11 모르는 상품=unknown_product;12 표 없이 메일=LH1no_ticketno_ticket;13 보류 표시=trueactive;14 환불=truerefunded0;15 환불 뒤 완료=truerefunded;16 카드 취소=truerefunded;17 환불이 먼저=no_purchaserefunded_first;18 권한=falsefalsefalse;19 메일 안 남음=0;20 Paddle 가격 그대로=0;';
  if r <> w then raise exception E'다름\n나온 값 %\n바란 값 %', r, w; end if;
  raise notice 'Hotmart 결제 시험 통과(20가지)';
end $t$;
