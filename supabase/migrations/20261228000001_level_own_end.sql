-- 적용됨: 2026-12-28 실제 서버(사장님 13:50)
-- 2026-12-28 13:50 사장님: 이용 기간은 레벨마다 따로 끝남. 시험: tools/qa/level-own-end-test.sql
-- 1) 강의 · 교재는 그 레벨을 산 기간까지만(전에는 위 레벨이 끝날 때까지 같이 열림). 250일 패키지는 셋 다 같은 날.
-- 2) 같은 레벨을 다시 사면 그 레벨만 늘어남. 다음 레벨을 이어서 사면 아래 레벨의 남은 날이 더해짐.
-- 3) 환불하면 그 레벨이 닫히고, 다음 레벨에 더해 준 날만큼만 빠짐. 나중 결제가 원래 받을 기간보다 짧아지지는 않음.
-- 4) 앱은 전처럼 위 레벨을 이용하는 동안 아래 레벨도 열림.
-- 옛 pay_base(uuid)는 남겨 둠. 나머지 함수는 인자 · 돌려주는 값 그대로.

create or replace function public.web_level_end(p_user uuid, p_level text)
 returns timestamptz language sql stable security definer set search_path to 'public' as $function$
  select max(r.ends_at) from public.web_purchases r
   where r.user_id = p_user and r.status = 'active' and r.starts_at <= now()
     and (r.level = p_level or (r.pack and (public.level_ord(p_level) <= public.level_ord(r.level)
                                            or coalesce((public.web_can_buy(p_user) ->> p_level)::boolean, false))));
$function$;

-- 새로 사는 레벨의 기간이 어디서부터 이어지나: 그 레벨을 이용 중이면 그 끝, 아니면 아래 레벨의 끝, 없으면 지금. 패키지(ALL)는 가장 늦은 끝
create or replace function public.pay_base_v2(p_user uuid, p_level text)
 returns timestamptz language sql stable security definer set search_path to 'public' as $function$
  select coalesce(max(ends_at) filter (where p_level = 'ALL' or level = p_level or pack),
                  max(ends_at) filter (where public.level_ord(level) < public.level_ord(p_level)), now())
    from public.web_purchases
   where user_id = p_user and status = 'active' and ends_at > now() and ends_at < now() + interval '10 years';
$function$;
revoke all on function public.pay_base_v2(uuid,text) from public, anon, authenticated;
grant execute on function public.pay_base_v2(uuid,text) to service_role;

-- 앱은 예전 셈 그대로 (산 레벨은 위 레벨이 끝날 때까지)
create or replace function public.pay_enroll_sync(p_user uuid, p_exact boolean)
 returns void language plpgsql security definer set search_path to 'public' as $function$
declare l text; e timestamptz; d date;
begin
  foreach l in array array['LH','SS','GE'] loop
    select max(ends_at) into e from public.web_purchases
      where user_id = p_user and status = 'active' and starts_at <= now() and (pack or public.level_ord(level) >= public.level_ord(l))
        and exists (select 1 from public.web_purchases o where o.user_id = p_user and o.status = 'active' and (o.level = l or o.pack));
    if e > now() then
      d := (e at time zone 'Asia/Seoul')::date;
      insert into public.enrollments as n (user_id, class_code, status, starts_on, ends_on, updated_at)
      values (p_user, l, 'active', public.kst_today(), d, now())
      on conflict (user_id, class_code) do update set status = 'active',
        ends_on = case when p_exact then d else greatest(coalesce(n.ends_on, d), d) end, updated_at = now();
    elsif p_exact then
      update public.enrollments set status = 'ended', ends_on = public.kst_today() - 1, updated_at = now()
        where user_id = p_user and class_code = l and status = 'active'
          and exists (select 1 from public.web_purchases where user_id = p_user and (level = l or pack));
    end if;
  end loop;
end $function$;

-- 환불 뒤: 환불한 결제에 이어 붙었던 뒤 결제들을, 실제로 더해 줬던 날만큼만 당김 (차례대로)
create or replace function public.pay_refund_shift(p_user uuid, p_id uuid, p_old_end timestamptz)
 returns void language plpgsql security definer set search_path to 'public' as $function$
declare p record; q record; o jsonb := '{}'; n jsonb := '{}'; e timestamptz; f timestamptz; v_at timestamptz;
  oo timestamptz; ol timestamptz; no timestamptz; nl timestamptz; ob date; nb date; d int; v_new timestamptz;
begin
  select created_at into v_at from public.web_purchases where id = p_id;
  for p in select * from public.web_purchases where user_id = p_user and (status = 'active' or id = p_id) order by created_at, id loop
    e := case when p.id = p_id then p_old_end else p.ends_at end; f := e;
    if p.id <> p_id and p.created_at > v_at and p.source = 'paddle' and p.ends_at > now() then
      oo := null; ol := null; no := null; nl := null;
      for q in select w.* , make_interval(days => case when w.extended_at > p.created_at then coalesce(w.ext_days, 0) else 0 end) ext
                 from public.web_purchases w where w.user_id = p_user and o ? w.id::text loop
        declare qe timestamptz := (o ->> q.id::text)::timestamptz - q.ext; qn timestamptz := (n ->> q.id::text)::timestamptz - q.ext;
                own boolean := p.pack or q.pack or q.level = p.level; low boolean := public.level_ord(q.level) < public.level_ord(p.level);
        begin
          if qe > p.created_at and qe < p.created_at + interval '10 years' then
            if own then oo := greatest(oo, qe); elsif low then ol := greatest(ol, qe); end if; end if;
          if qn > p.created_at and qn < p.created_at + interval '10 years' then
            if own then no := greatest(no, qn); elsif low then nl := greatest(nl, qn); end if; end if;
        end;
      end loop;
      ob := (coalesce(oo, ol, p.created_at) at time zone 'Asia/Seoul')::date;
      nb := (coalesce(no, nl, p.created_at) at time zone 'Asia/Seoul')::date;
      d := greatest(ob - nb, 0);
      if d > 0 then
        v_new := (((p.created_at at time zone 'Asia/Seoul')::date + public.level_days(case when p.pack then 'ALL' else p.level end) + coalesce(p.ext_days, 0) + 1)::timestamp at time zone 'Asia/Seoul') - interval '1 second';
        f := least(p.ends_at, greatest(p.ends_at - make_interval(days => d), v_new));
        update public.web_purchases set ends_at = f where id = p.id;
      end if;
    end if;
    o := o || jsonb_build_object(p.id::text, e);
    if p.id <> p_id then n := n || jsonb_build_object(p.id::text, f); end if;
  end loop;
end $function$;
revoke all on function public.pay_refund_shift(uuid,uuid,timestamptz) from public, anon, authenticated;
grant execute on function public.pay_refund_shift(uuid,uuid,timestamptz) to service_role;

do $do$
declare d text; n text; a int; b int;
begin
  d := pg_get_functiondef('public.pay_open_level(uuid,text,integer,text,numeric,text,text,text,text,jsonb)'::regprocedure);
  n := replace(d, 'public.pay_base(p_user)', 'public.pay_base_v2(p_user, p_level)');
  if n = d then raise exception '바꿀 곳을 못 찾음: pay_open_level'; end if; execute n;

  d := pg_get_functiondef('public.pay_grant(text,text,text,text,uuid,text,numeric,text,text,jsonb)'::regprocedure);
  n := replace(d, 'public.pay_base(p_user)', 'public.pay_base_v2(p_user, v_level)');
  if n = d and position('pay_base_v2' in d) = 0 then raise exception '바꿀 곳을 못 찾음: pay_grant'; end if; execute n;

  d := pg_get_functiondef('public.pay_refund(text,text,text,text,jsonb)'::regprocedure);
  a := position('update public.web_purchases p set ends_at' in d);
  b := position('perform public.pay_enroll_sync(v_row.user_id, true);' in d);
  if a = 0 or b < a then raise exception '바꿀 곳을 못 찾음: pay_refund'; end if;
  n := substr(d, 1, a - 1) || 'perform public.pay_refund_shift(v_row.user_id, v_row.id, v_row.ends_at);' || E'\n\n  ' || substr(d, b);
  execute n;
end $do$;
