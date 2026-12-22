-- owner 2026-12-22: 공유 오피스 · 상담 예약 · 수업 미트 링크 기능은 쓰지 않음 → 모두 삭제.
-- 표 office_staff/office_leads/office_lead_events/office_settings/office_videos/office_public_hits/class_meet는 이미 서버에서 지워져 있었음.
-- 앱 관리자 함수(admin_set_enrollment, admin_adjust_carrots, admin_find_student)와 web space의 office_grant_package는 남기고, 관리자 확인을 profiles.role='admin'(is_admin) 하나로.

create or replace function public.admin_adjust_carrots(p_user uuid, p_delta integer, p_note text)
 returns integer language plpgsql security definer set search_path to 'public' as $function$
declare n int;
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  if coalesce(trim(p_note), '') = '' then raise exception 'note required'; end if;
  update public.wallets set carrots = greatest(0, carrots + p_delta), updated_at = now() where user_id = p_user returning carrots into n;
  insert into public.admin_log (admin_id, target_id, action, detail) values (auth.uid(), p_user, 'adjust_carrots', jsonb_build_object('delta', p_delta, 'note', p_note, 'result', n));
  return n;
end $function$;

create or replace function public.admin_find_student(p_code text)
 returns table(id uuid, nickname text, country_code text, lang text, carrots integer, last_seen_at timestamp with time zone, created_at timestamp with time zone, enrollments jsonb)
 language plpgsql stable security definer set search_path to 'public' as $function$
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  return query
    select p.id, p.nickname, p.country_code, p.lang, w.carrots, p.last_seen_at, p.created_at,
           coalesce((select jsonb_agg(jsonb_build_object('class', e.class_code, 'status', e.status)) from public.enrollments e where e.user_id = p.id), '[]'::jsonb)
    from public.profiles p left join public.wallets w on w.user_id = p.id
    where upper(left(p.id::text, 8)) = upper(p_code) or p.nickname ilike '%' || p_code || '%'
    order by p.last_seen_at desc limit 50;
end $function$;

create or replace function public.admin_set_enrollment(p_user uuid, p_class text, p_status text, p_starts date default null::date, p_ends date default null::date, p_note text default null::text)
 returns void language plpgsql security definer set search_path to 'public' as $function$
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  insert into public.enrollments (user_id, class_code, status, starts_on, ends_on, updated_at)
  values (p_user, p_class, p_status, p_starts, p_ends, now())
  on conflict (user_id, class_code) do update set status = excluded.status, starts_on = excluded.starts_on, ends_on = excluded.ends_on, updated_at = now();
  insert into public.admin_log (admin_id, target_id, action, detail)
  values (auth.uid(), p_user, 'set_enrollment', jsonb_build_object('class', p_class, 'status', p_status, 'starts', p_starts, 'ends', p_ends, 'note', p_note));
end $function$;

drop function if exists public.admin_list_meet(text);
drop function if exists public.admin_set_meet(uuid, text, text);
drop function if exists public.my_meet_link(text);
drop function if exists public.book_consult(jsonb);
drop function if exists public.public_book_consult(jsonb);
drop function if exists public.public_consult_slots();
drop function if exists public.save_consult_prep(jsonb);
drop function if exists public.my_consult();
drop function if exists public.link_my_account();
drop function if exists public.office_archive_list();
drop function if exists public.office_archive_sweep();
drop function if exists public.office_archive_sweep_guard();
drop function if exists public.office_consult_prep(uuid);
drop function if exists public.office_export(text);
drop function if exists public.office_lead_ack(uuid);
drop function if exists public.office_lead_archive(uuid, text);
drop function if exists public.office_lead_claim(uuid);
drop function if exists public.office_lead_delete(uuid);
drop function if exists public.office_lead_enroll(uuid, text, text, numeric, date, date);
drop function if exists public.office_lead_events_list(uuid);
drop function if exists public.office_lead_handoff(uuid, uuid, text);
drop function if exists public.office_lead_notified(uuid);
drop function if exists public.office_lead_save(uuid, jsonb);
drop function if exists public.office_lead_unarchive(uuid);
drop function if exists public.office_leads_list();
drop function if exists public.office_make_code(text);
drop function if exists public.office_marketer_stats();
drop function if exists public.office_set_consult_days(jsonb);
drop function if exists public.office_settings_get();
drop function if exists public.office_settings_save(jsonb);
drop function if exists public.office_staff_list();
drop function if exists public.office_staff_remove(text);
drop function if exists public.office_staff_save(text, text, text);
drop function if exists public.office_video_post(date, text, text);
drop function if exists public.office_video_set(date, text, text);
drop function if exists public.office_videos_list(date, date);
drop function if exists public.office_whoami();
drop function if exists public.office_name(uuid);
drop function if exists public.office_is_admin();
drop function if exists public.office_is_member();
drop function if exists public.office_my_job();
-- 관리.표_안내에서 상담 준비(consult_prep) 줄을 뺌
create or replace view "관리"."표_안내" as
select "순서", "이름", "실제_표", "무엇이_들어있나", "고쳐도_되나", "줄_수" from (values
  (1, '학생 기본 정보'::text, 'public.profiles'::text, '닉네임·나라·언어·역할(학생/관리자)·가입일·마지막 접속'::text, '고쳐도 됨(닉네임, role)'::text, (select count(*) from public.profiles)),
  (2, '지갑(당근·코인)'::text, 'public.wallets'::text, '당근 수, 카페 코인, 선물 대기, 가진 물건'::text, '고쳐도 됨(carrots, carrot_grant, cafe_coins)'::text, (select count(*) from public.wallets)),
  (3, '앱 진도 저장'::text, 'public.user_state'::text, '앱의 모든 진도(단어·숙제·카페 등)를 한 칸(data)에 저장'::text, '손으로 고치지 말 것'::text, (select count(*) from public.user_state)),
  (4, '라이브 수업반'::text, 'public.enrollments'::text, '학생이 어느 반(씨앗·새싹·꽃잎)을 듣는지, 수강 중/대기/끝남'::text, '고쳐도 됨(status, ends_on)'::text, (select count(*) from public.enrollments)),
  (5, '홈페이지 구매'::text, 'public.web_purchases'::text, '녹화 패키지 구매(반, 시작·끝, 금액, 상태)'::text, '고쳐도 됨(status, ends_at)'::text, (select count(*) from public.web_purchases)),
  (6, '홈페이지 강의'::text, 'public.web_lessons'::text, '녹화 강의 목록(제목, 영상 번호, 교재)'::text, '고쳐도 됨'::text, (select count(*) from public.web_lessons)),
  (7, '홈페이지 시청'::text, 'public.web_progress'::text, '학생이 강의를 몇 분 봤는지'::text, '보통 안 고침'::text, (select count(*) from public.web_progress)),
  (8, '홈페이지 공부일'::text, 'public.web_study_days'::text, '날짜별 공부 시간'::text, '보통 안 고침'::text, (select count(*) from public.web_study_days)),
  (9, '카페 프로필'::text, 'public.cafe_profiles'::text, '카페 이름·꾸밈(부품 번호)·순위 숨김'::text, '카페 이름만 고쳐도 됨'::text, (select count(*) from public.cafe_profiles)),
  (10, '카페 주간 점수'::text, 'public.cafe_weekly'::text, '주마다 퀴즈 정답 수(친구 순위)'::text, '보통 안 고침'::text, (select count(*) from public.cafe_weekly)),
  (11, '카페 하트'::text, 'public.cafe_hearts'::text, '누가 누구에게 하트를 줬는지(하루 1번)'::text, '보통 안 고침'::text, (select count(*) from public.cafe_hearts)),
  (12, '카페 도와주기'::text, 'public.cafe_help'::text, '친구 카페 도와주기 기록과 받을 코인'::text, '보통 안 고침'::text, (select count(*) from public.cafe_help)),
  (13, '앱 오류'::text, 'public.client_errors'::text, '앱에서 난 오류(30일 보관)'::text, '보기만'::text, (select count(*) from public.client_errors)),
  (14, '관리자 작업'::text, 'public.admin_log'::text, '관리자 함수로 한 일'::text, '보기만'::text, (select count(*) from public.admin_log)),
  (15, '앱 설정'::text, 'public.app_config'::text, '앱 전체 설정(지금 비어 있음)'::text, 'Claude 에게 부탁'::text, (select count(*) from public.app_config))
) t("순서", "이름", "실제_표", "무엇이_들어있나", "고쳐도_되나", "줄_수");

drop table if exists public.consult_prep;
