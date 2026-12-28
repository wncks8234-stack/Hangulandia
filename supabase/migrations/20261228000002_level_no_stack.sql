-- 적용됨: 2026-12-28 실제 서버
-- 2026-12-28 13:58 사장님: "그냥 씨앗은 50일, 새싹은 100일, 꽃잎은 100일" → 다음 레벨을 사도 남은 날을 더하지 않음. 레벨마다 산 날부터.
-- 이용 중인 같은 레벨을 다시 사면 그 레벨 끝에 이어짐(그대로). 250일 패키지도 산 날부터 250일.
create or replace function public.pay_base_v2(p_user uuid, p_level text)
 returns timestamptz language sql stable security definer set search_path to 'public' as $function$
  select coalesce(max(ends_at) filter (where level = p_level or pack), now())
    from public.web_purchases
   where user_id = p_user and status = 'active' and ends_at > now() and ends_at < now() + interval '10 years';
$function$;

-- 환불 뒤: 같은 레벨(또는 패키지)에 이어 붙었던 뒤 결제만, 실제로 이어졌던 날만큼 당김
create or replace function public.pay_refund_shift(p_user uuid, p_id uuid, p_old_end timestamptz)
 returns void language plpgsql security definer set search_path to 'public' as $function$
declare p record; q record; o jsonb := '{}'; n jsonb := '{}'; e timestamptz; f timestamptz; v_at timestamptz;
  oo timestamptz; no timestamptz; ob date; nb date; d int; v_new timestamptz;
begin
  select created_at into v_at from public.web_purchases where id = p_id;
  for p in select * from public.web_purchases where user_id = p_user and (status = 'active' or id = p_id) order by created_at, id loop
    e := case when p.id = p_id then p_old_end else p.ends_at end; f := e;
    if p.id <> p_id and p.created_at > v_at and p.source = 'paddle' and p.ends_at > now() then
      oo := null; no := null;
      for q in select w.* , make_interval(days => case when w.extended_at > p.created_at then coalesce(w.ext_days, 0) else 0 end) ext
                 from public.web_purchases w where w.user_id = p_user and o ? w.id::text loop
        declare qe timestamptz := (o ->> q.id::text)::timestamptz - q.ext; qn timestamptz := (n ->> q.id::text)::timestamptz - q.ext;
                own boolean := q.pack or (not p.pack and q.level = p.level);
        begin
          if qe > p.created_at and qe < p.created_at + interval '10 years' then
            if own then oo := greatest(oo, qe); end if; end if;
          if qn > p.created_at and qn < p.created_at + interval '10 years' then
            if own then no := greatest(no, qn); end if; end if;
        end;
      end loop;
      ob := (coalesce(oo, p.created_at) at time zone 'Asia/Seoul')::date;
      nb := (coalesce(no, p.created_at) at time zone 'Asia/Seoul')::date;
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
