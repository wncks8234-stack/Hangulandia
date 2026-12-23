-- 2026-12-23 율미 결정: 학생 공간 AI 화면에 앱의 오늘 미션을 같이 보여 줘요.
-- 앱이 이미 user_state에 저장하는 기록(오늘 미션 목표 · 다 한 날)을 읽기만 해요. 새로 저장하는 정보 없음.
create or replace function public.my_app_today()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce((select jsonb_build_object(
      'LH', jsonb_build_object('snap', data->>'yoolmi-td-snap-LH', 'ok', data->>'yoolmi-td-okday-LH'),
      'SS', jsonb_build_object('snap', data->>'yoolmi-td-snap-SS', 'ok', data->>'yoolmi-td-okday-SS'),
      'GE', jsonb_build_object('snap', data->>'yoolmi-td-snap-GE', 'ok', data->>'yoolmi-td-okday-GE'),
      'at', updated_at)
    from public.user_state where user_id = auth.uid()), '{}'::jsonb);
$$;
revoke all on function public.my_app_today() from public, anon;
grant execute on function public.my_app_today() to authenticated;
