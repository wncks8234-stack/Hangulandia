-- 2026-12-26 13:40 율미 승인: 관리자 학생 목록에 '앱 상태 한 줄'(레벨 · 챕터 · 마지막으로 쓴 날).
-- 더하기만 해요: 읽기 전용 함수 1개, 관리자만. 새 데이터를 저장하지 않아요(앱이 이미 올린 기록을 읽기만).
-- 마지막 날: user_state.updated_at은 홈페이지(오늘의 카드 · AI 설정)도 바꾸므로 쓰지 않음. 앱이 날마다 남기는 날짜(d · day) 중 가장 늦은 날.
-- 앱을 연 적이 있는지: client_ver는 앱만 적음.
-- 챕터 계산은 my_app_progress와 같음(yoolmi-hw-<레벨>-w<n>, yoolmi-grad-<레벨>).
create or replace function public.admin_app_status()
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public'
as $$
declare o jsonb := '{}'::jsonb; r record; c text; nw int; q int; lv text; ch int; fin text; m int; i int; dy int; td int := public.kst_today() - date '1970-01-01';
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  for r in select user_id, data from public.user_state where data is not null and client_ver is not null order by updated_at desc limit 500 loop
    m := public.app_max_level(r.user_id); lv := null; ch := null; fin := null; i := 0;
    foreach c in array array['LH','SS','GE'] loop
      exit when lv is not null or (i > 0 and i > m);
      nw := case when c = 'LH' then 4 else 8 end; q := 0;
      if r.data->>('yoolmi-grad-' || c) = '1' then q := nw;
      else while q < nw and r.data->>('yoolmi-hw-' || c || '-w' || (q + 1)) = '1' loop q := q + 1; end loop; end if;
      if q < nw then lv := c; ch := q + 1; else fin := c; end if;
      i := i + 1;
    end loop;
    select max(x[1]::int) into dy from jsonb_each_text(r.data) e(k, v), regexp_matches(e.v, '"(?:d|day)":(2[0-9]{4})(?![0-9])', 'g') x
      where e.k not in ('yoolmi-dcard', 'yoolmi-plan', 'yoolmi-tune', 'yoolmi-ai-pick') and x[1]::int <= td + 1;
    o := o || jsonb_build_object(r.user_id::text, jsonb_build_object('lv', lv, 'ch', ch, 'fin', fin, 'ago', case when dy is null then null else greatest(0, td - dy) end));
  end loop;
  return o;
end $$;
revoke all on function public.admin_app_status() from public, anon;
grant execute on function public.admin_app_status() to authenticated;
