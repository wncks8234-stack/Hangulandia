-- 2026-12-24 복구 버튼 기록 (ChatGPT 검토: 관리자 조치 이력 남기기)
-- 서버 함수 admin-repair만 불러요(service role). 학생 · 관리자 화면에서는 부를 수 없어요.
create or replace function public.ops_log(p_admin uuid, p_action text, p_detail jsonb)
returns void
language sql
security definer
set search_path to 'public'
as $$
  insert into public.admin_log (admin_id, target_id, action, detail)
  values (p_admin, coalesce((p_detail->'out'->>'user')::uuid, p_admin), left(p_action, 40), coalesce(p_detail, '{}'::jsonb));
$$;
revoke all on function public.ops_log(uuid, text, jsonb) from public, anon, authenticated;
