-- 2026-12-24 율미 결정: 결제 관리 링 2개 = 강의·교재 진도 + 앱 레벨 진도.
-- 앱 진도는 앱 화면의 '진행 리포트 · 진도 N%'와 같은 계산: 그 레벨 챕터(씨앗 4 · 새싹 8 · 꽃잎 8) 중
-- 앞에서부터 이어서 끝낸 챕터 수(yoolmi-hw-<레벨>-w<n> = '1'), 졸업(yoolmi-grad-<레벨> = '1')이면 100%.
-- 더하기만 해요: 읽기 전용 함수 1개. 새 데이터를 저장하지 않아요(앱이 이미 올리는 기록을 읽기만 해요).
create or replace function public.my_app_progress()
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public'
as $$
declare d jsonb; o jsonb := '{}'::jsonb; c text; nw int; q int;
begin
  select data into d from public.user_state where user_id = auth.uid();
  foreach c in array array['LH','SS','GE'] loop
    nw := case when c = 'LH' then 4 else 8 end;
    if d is not null and d->>('yoolmi-grad-' || c) = '1' then q := nw;
    else
      q := 0;
      while d is not null and q < nw and d->>('yoolmi-hw-' || c || '-w' || (q + 1)) = '1' loop q := q + 1; end loop;
    end if;
    o := o || jsonb_build_object(c, jsonb_build_object('done', q, 'all', nw, 'pct', round(q * 100.0 / nw)));
  end loop;
  return o;
end $$;
revoke all on function public.my_app_progress() from public, anon;
grant execute on function public.my_app_progress() to authenticated;
