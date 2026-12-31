-- 2026-12-31 15:42 사장님: 무료 연장(씨앗 3일 · 새싹 · 꽃잎 5일)은 홈페이지 강의 · 교재만. 앱은 처음 끝나는 날 그대로 닫힘.
-- 1) 연장할 때 앱 기간(enrollments)을 늘리지 않음 2) 환불 뒤 앱 기간을 다시 셀 때도 연장한 날은 뺌
-- 3) my_space의 purchases에 app_ends_at(그 레벨 앱이 닫히는 때) 4) 앱이 받는 get_my_state에 web_ends_on(홈페이지 강의가 끝나는 날). 둘 다 더하기만
do $do$
declare s text; a text; b text;
begin
  s := pg_get_functiondef('public.extend_my_access(text)'::regprocedure);
  a := $x$  update public.enrollments set ends_on = greatest(coalesce(ends_on, v_endd), v_endd), status = 'active', updated_at = now()
    where user_id = v_uid and class_code = p_level;
$x$;
  if position(a in s) = 0 then raise exception 'extend_my_access가 달라짐'; end if;
  execute replace(s, a, '');

  s := pg_get_functiondef('public.pay_enroll_sync(uuid,boolean)'::regprocedure);
  a := 'select max(ends_at) into e from public.web_purchases';
  if position(a in s) = 0 then raise exception 'pay_enroll_sync가 달라짐'; end if;
  execute replace(s, a, 'select max(ends_at - make_interval(days => coalesce(ext_days, 0))) into e from public.web_purchases');

  s := pg_get_functiondef('public.my_space()'::regprocedure);
  a := $x$'active', x.e > now(), 'pack', x.k)$x$;
  if position(a in s) = 0 then raise exception 'my_space가 달라짐'; end if;
  execute replace(s, a, $x$'active', x.e > now(), 'pack', x.k,
        'app_ends_at', coalesce((select ((n.ends_on + 1)::timestamp at time zone 'Asia/Seoul') - interval '1 second' from public.enrollments n where n.user_id = uid and n.class_code = x.l and n.ends_on is not null), x.e))$x$);

  s := pg_get_functiondef('public.get_my_state()'::regprocedure);
  a := $x$'config', (select jsonb_object_agg(key, value) from public.app_config),$x$;
  if position(a in s) = 0 then raise exception 'get_my_state가 달라짐'; end if;
  execute replace(s, a, a || $x$
    'web_ends_on', (select (max(w.ends_at) at time zone 'Asia/Seoul')::date from public.web_purchases w where w.user_id = uid and w.status = 'active' and w.ends_at > now()),$x$);
end $do$;
