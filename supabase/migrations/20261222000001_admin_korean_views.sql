-- 사장님용 한국어 "보기 화면" (2026-12-22, db 점검)
-- 더하기만 함: 새 스키마 "관리"에 보기(view)만 만듦. 기존 표·함수·데이터는 건드리지 않음.
-- "관리" 스키마는 API(앱·홈페이지)에 노출되지 않음: anon·authenticated·service_role 에 아무 권한도 없음.
-- Supabase 대시보드(Table Editor 의 schema 고르기 → 관리)와 SQL Editor 에서만 보임.
-- 보기는 "보기 전용"이에요. 고칠 때는 각 보기의 마지막 칸 "고칠_곳"에 적힌 표·칸을 public 스키마에서 고쳐요.

create schema if not exists "관리";
comment on schema "관리" is '사장님용 한국어 보기 화면(보기 전용). 고칠 때는 public 스키마의 원래 표에서. 안내서: 관리 → 표_안내';
revoke all on schema "관리" from public;
do $$ begin
  execute 'revoke all on schema "관리" from anon, authenticated, service_role';
exception when others then null; end $$;

-- 반 이름 바꾸기 (LH→씨앗 …)
create or replace function "관리"."반_이름"(c text) returns text language sql immutable set search_path = '' as $$
  select case c when 'LH' then '씨앗(LH)' when 'SS' then '새싹(SS)' when 'GE' then '꽃잎(GE)' else c end
$$;
-- 글자를 안전하게 JSON 으로 (못 읽으면 null)
create or replace function "관리"."json_읽기"(t text) returns jsonb language sql immutable set search_path = '' as $$
  select case when t is not null and pg_input_is_valid(t, 'jsonb') then t::jsonb end
$$;
-- 한국 시간으로
create or replace function "관리"."한국시간"(t timestamptz) returns timestamp language sql stable set search_path = '' as $$
  select (t at time zone 'Asia/Seoul')::timestamp(0)
$$;

-- 1. 학생 목록 -----------------------------------------------------------
create or replace view "관리"."학생_목록" as
select
  upper(left(p.id::text, 8))                                   as "회원코드",
  p.nickname                                                   as "닉네임",
  u.email                                                      as "이메일",
  coalesce(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name') as "구글_이름",
  p.country_code                                               as "나라",
  case p.lang when 'ko' then '한국어' when 'es' then '스페인어' else p.lang end as "앱_언어",
  p.age_range                                                  as "나이대",
  case p.role when 'admin' then '관리자' else '학생' end        as "역할",
  "관리"."한국시간"(p.created_at)                               as "가입일",
  "관리"."한국시간"(p.last_seen_at)                             as "마지막_접속",
  "관리"."한국시간"(s.updated_at)                               as "마지막_저장",
  w.carrots                                                    as "당근",
  w.cafe_coins                                                 as "카페_코인",
  (select string_agg("관리"."반_이름"(e.class_code) || ' ' ||
          case e.status when 'active' then '수강 중' when 'pending' then '대기' when 'ended' then '끝남' else e.status end, ', ')
     from public.enrollments e where e.user_id = p.id)          as "앱_수업반",
  (select string_agg("관리"."반_이름"(b.level) || ' ~' || to_char(b.ends_at at time zone 'Asia/Seoul', 'YYYY-MM-DD'), ', ')
     from public.web_purchases b where b.user_id = p.id and b.status = 'active' and now() < b.ends_at) as "홈페이지_패키지",
  (exists (select 1 from public.enrollments e where e.user_id = p.id and e.status = 'active'
            and (e.ends_on is null or e.ends_on >= (now() at time zone 'Asia/Seoul')::date))
   or exists (select 1 from public.web_purchases b where b.user_id = p.id and b.status = 'active' and now() >= b.starts_at and now() < b.ends_at)) as "유료",
  "관리"."한국시간"(p.terms_agreed_at)                          as "약관_동의일",
  p.marketing_email                                            as "마케팅_메일_동의",
  s.client_ver                                                 as "앱_버전",
  p.id                                                         as "학생_ID",
  '닉네임·나라·언어·역할: public.profiles (id = 학생_ID) / 당근: public.wallets / 수업반: public.enrollments' as "고칠_곳"
from public.profiles p
left join auth.users u on u.id = p.id
left join public.wallets w on w.user_id = p.id
left join public.user_state s on s.user_id = p.id;
comment on view "관리"."학생_목록" is '학생 한 줄씩: 닉네임·이메일·반·가입일·마지막 접속·당근·유료 여부. 회원코드 = 앱 설정에 보이는 8글자.';

-- 2. 학생 당근·코인 ---------------------------------------------------------
create or replace view "관리"."학생_당근" as
select
  upper(left(p.id::text, 8))     as "회원코드",
  p.nickname                     as "닉네임",
  u.email                        as "이메일",
  w.carrots                      as "당근",
  w.carrot_grant                 as "줄_당근_대기",
  w.cafe_coins                   as "카페_코인",
  w.cafe_coin_grant              as "줄_카페코인_대기",
  (select count(*) from jsonb_object_keys(coalesce(w.items, '{}'::jsonb))) as "지갑_물건_종류",
  "관리"."한국시간"(w.updated_at) as "마지막_변경",
  p.id                           as "학생_ID",
  'public.wallets (user_id = 학생_ID): 당근=carrots, 선물=carrot_grant, 카페 코인=cafe_coins, 코인 선물=cafe_coin_grant' as "고칠_곳"
from public.profiles p
left join auth.users u on u.id = p.id
left join public.wallets w on w.user_id = p.id;
comment on view "관리"."학생_당근" is '당근·카페 코인. 줄_당근_대기 = 다음 저장 때 학생에게 들어갈 선물(들어가면 0이 됨).';

-- 3. 학생 수강·구매 ---------------------------------------------------------
create or replace view "관리"."학생_수강" as
select
  '앱 라이브 수업'::text          as "구분",
  upper(left(p.id::text, 8))     as "회원코드",
  p.nickname                     as "닉네임",
  u.email                        as "이메일",
  "관리"."반_이름"(e.class_code)  as "반",
  case e.status when 'active' then '수강 중' when 'pending' then '대기' when 'ended' then '끝남' else e.status end as "상태",
  e.starts_on::timestamp         as "시작",
  e.ends_on::timestamp           as "끝",
  (e.status = 'active' and (e.ends_on is null or e.ends_on >= (now() at time zone 'Asia/Seoul')::date)) as "지금_유효",
  null::numeric                  as "금액",
  null::text                     as "통화",
  null::text                     as "경로",
  null::text                     as "메모",
  "관리"."한국시간"(e.updated_at) as "마지막_변경",
  p.id                           as "학생_ID",
  'public.enrollments (user_id = 학생_ID, class_code = ' || e.class_code || '): status = active / pending / ended, ends_on = 끝나는 날' as "고칠_곳"
from public.enrollments e
join public.profiles p on p.id = e.user_id
left join auth.users u on u.id = p.id
union all
select
  '홈페이지 패키지',
  upper(left(p.id::text, 8)), p.nickname, u.email,
  "관리"."반_이름"(b.level),
  case b.status when 'active' then '유효' when 'refunded' then '환불' when 'canceled' then '취소' else b.status end,
  "관리"."한국시간"(b.starts_at), "관리"."한국시간"(b.ends_at),
  (b.status = 'active' and now() >= b.starts_at and now() < b.ends_at),
  b.amount, b.currency,
  case b.source when 'manual' then '직접 입력' when 'dlocal' then 'dLocal 결제' when 'gift' then '선물' else b.source end,
  b.note,
  "관리"."한국시간"(b.created_at),
  p.id,
  'public.web_purchases (id = ' || b.id || '): status = active / refunded / canceled, ends_at = 끝나는 때'
from public.web_purchases b
join public.profiles p on p.id = b.user_id
left join auth.users u on u.id = p.id;
comment on view "관리"."학생_수강" is '앱 라이브 수업반(enrollments)과 홈페이지 녹화 패키지 구매(web_purchases)를 한 화면에.';

-- 4. 학생 진도 요약 (앱 저장 상태) --------------------------------------------
create or replace view "관리"."학생_진도" as
select
  upper(left(p.id::text, 8))     as "회원코드",
  p.nickname                     as "닉네임",
  u.email                        as "이메일",
  "관리"."반_이름"(s.data->>'yoolmi-enr-cls') as "앱에_고른_반",
  case s.data->>'yoolmi-lang' when 'ko' then '한국어' when 'es' then '스페인어' else s.data->>'yoolmi-lang' end as "앱_언어",
  (s.data->>'yoolmi-onb' = 'done')  as "첫_안내_끝",
  (select count(*) from jsonb_object_keys(coalesce("관리"."json_읽기"(s.data->>'yoolmi-v3-LH'), '{}'::jsonb))) as "씨앗_단어",
  (select count(*) from jsonb_object_keys(coalesce("관리"."json_읽기"(s.data->>'yoolmi-v3-SS'), '{}'::jsonb))) as "새싹_단어",
  (select count(*) from jsonb_object_keys(coalesce("관리"."json_읽기"(s.data->>'yoolmi-v3-GE'), '{}'::jsonb))) as "꽃잎_단어",
  (select count(*) from jsonb_object_keys(s.data) k where k like 'yoolmi-hw-%')  as "숙제_끝낸_주",
  (select count(*) from jsonb_object_keys(s.data) k where k like 'yoolmi-qm-%')  as "퀴즈_끝낸_주",
  (select count(*) from jsonb_object_keys(s.data) k where k like 'yoolmi-book-%') as "읽은_책",
  (select count(*) from jsonb_object_keys(s.data) k where k like 'yoolmi-wr-bonus-%') as "글자쓰기_보너스",
  ("관리"."json_읽기"(s.data->>'yoolmi-cafe')->>'earned')::text as "카페_번_돈",
  s.data->>'yoolmi-report-day'   as "마지막_성장리포트",
  (select count(*) from jsonb_object_keys(s.data)) as "저장_항목_수",
  round(pg_column_size(s.data) / 1024.0, 1)        as "저장_크기_KB",
  "관리"."한국시간"(s.updated_at) as "마지막_저장",
  s.client_ver                   as "앱_버전",
  p.id                           as "학생_ID",
  '진도는 public.user_state.data 안에 있어요. 손으로 고치지 말고 Claude 에게 부탁하세요 (앱 동기화와 충돌할 수 있음)' as "고칠_곳"
from public.profiles p
left join auth.users u on u.id = p.id
left join public.user_state s on s.user_id = p.id;
comment on view "관리"."학생_진도" is '앱 저장 상태 요약: 배운 단어 수, 숙제·퀴즈 끝낸 주, 읽은 책 등. 자세한 값은 학생_진도_자세히.';

-- 5. 학생 진도 자세히 (항목 하나에 한 줄) --------------------------------------
create or replace view "관리"."학생_진도_자세히" as
select
  upper(left(s.user_id::text, 8)) as "회원코드",
  p.nickname                      as "닉네임",
  k.key                           as "항목",
  left(k.value #>> '{}', 300)     as "값_앞부분",
  length(k.value #>> '{}')        as "글자수",
  "관리"."한국시간"(s.updated_at)  as "마지막_저장",
  s.user_id                       as "학생_ID"
from public.user_state s
left join public.profiles p on p.id = s.user_id
cross join lateral jsonb_each(s.data) k;
comment on view "관리"."학생_진도_자세히" is '앱이 저장한 항목 하나하나(예: yoolmi-v3-LH = 씨앗 단어 진도). 회원코드로 걸러서 보세요.';

-- 6. 오류 기록 -------------------------------------------------------------
create or replace view "관리"."오류_기록" as
select
  "관리"."한국시간"(c.at)          as "시간",
  upper(left(c.user_id::text, 8)) as "회원코드",
  p.nickname                      as "닉네임",
  c.page                          as "화면",
  c.msg                           as "내용",
  c.ver                           as "앱_버전",
  c.id                            as "번호"
from public.client_errors c
left join public.profiles p on p.id = c.user_id;
comment on view "관리"."오류_기록" is '앱에서 난 오류(로그인한 학생만, 30일 지나면 자동으로 지워짐). 시간 칸을 눌러 최신순으로 보세요.';

create or replace view "관리"."오류_요약_7일" as
select
  c.page                                              as "화면",
  left(regexp_replace(c.msg, '\d+', '#', 'g'), 160)   as "오류_종류",
  count(*)                                            as "횟수",
  count(distinct c.user_id)                           as "학생_수",
  "관리"."한국시간"(min(c.at))                          as "처음",
  "관리"."한국시간"(max(c.at))                          as "마지막"
from public.client_errors c
where c.at > now() - interval '7 days'
group by 1, 2;
comment on view "관리"."오류_요약_7일" is '최근 7일 오류를 종류별로 묶어 셈(숫자는 #으로 바꿔 묶음).';

-- 7. 관리자 목록 · 작업 기록 -------------------------------------------------
create or replace view "관리"."관리자_목록" as
select upper(left(p.id::text, 8)) as "회원코드", p.nickname as "닉네임", u.email as "이메일",
       "관리"."한국시간"(p.last_seen_at) as "마지막_접속", p.id as "학생_ID",
       'public.profiles.role 을 admin 으로 바꾸면 관리자, student 로 바꾸면 학생' as "고칠_곳"
from public.profiles p left join auth.users u on u.id = p.id
where p.role = 'admin';
comment on view "관리"."관리자_목록" is '앱 관리자 권한(profiles.role = admin)을 가진 계정. 직원(공유 오피스) 표는 지금 서버에 없어요.';

create or replace view "관리"."관리자_작업_기록" as
select "관리"."한국시간"(l.at) as "시간", a.nickname as "누가", upper(left(l.target_id::text, 8)) as "대상_회원코드",
       t.nickname as "대상_닉네임", l.action as "작업", l.detail::text as "자세히", l.id as "번호"
from public.admin_log l
left join public.profiles a on a.id = l.admin_id
left join public.profiles t on t.id = l.target_id;
comment on view "관리"."관리자_작업_기록" is '관리자 함수(당근 조정, 수강 등록 등)로 한 일. 대시보드에서 직접 고친 것은 여기 남지 않아요.';

-- 8. 카페 --------------------------------------------------------------
create or replace view "관리"."카페_현황" as
select upper(left(p.id::text, 8)) as "회원코드", p.nickname as "닉네임",
       c.cafe_name as "카페_이름", c.hide_rank as "순위_숨김",
       (select w.correct from public.cafe_weekly w where w.user_id = p.id order by w.week desc limit 1) as "이번주_정답",
       (select count(*) from public.cafe_hearts h where h.to_id = p.id) as "받은_하트",
       (select count(*) from public.cafe_help h where h.host = p.id) as "도움_받은_횟수",
       "관리"."한국시간"(c.updated_at) as "마지막_변경", p.id as "학생_ID",
       'public.cafe_profiles (user_id = 학생_ID): cafe_name = 카페 이름 (16자까지)' as "고칠_곳"
from public.cafe_profiles c join public.profiles p on p.id = c.user_id;
comment on view "관리"."카페_현황" is '친구 카페 거리에 보이는 카페 이름·주간 정답·하트.';

-- 9. 홈페이지 학생 공간 --------------------------------------------------
create or replace view "관리"."홈페이지_강의" as
select l.id as "강의_ID", "관리"."반_이름"(l.level) as "반", l.no as "번호", l.title_ko as "제목", l.title_es as "스페인어_제목",
       l.minutes as "분", l.is_free as "무료_맛보기", (l.bunny_video_id is not null) as "영상_올림", l.pdf_path as "교재_PDF",
       (select count(*) from public.web_progress g where g.lesson_id = l.id) as "본_학생_수",
       'public.web_lessons (id = 강의_ID)' as "고칠_곳"
from public.web_lessons l;
comment on view "관리"."홈페이지_강의" is 'coreanayoolmi.com/me 녹화 강의 목록. 영상_올림 = Bunny 영상 번호가 들어갔는지.';

create or replace view "관리"."홈페이지_시청_기록" as
select upper(left(g.user_id::text, 8)) as "회원코드", p.nickname as "닉네임", g.lesson_id as "강의_ID", l.title_ko as "제목",
       round(g.seconds / 60.0, 1) as "본_분", round(g.duration / 60.0, 1) as "영상_분", g.done as "다_봄",
       "관리"."한국시간"(g.updated_at) as "마지막_시청", g.user_id as "학생_ID"
from public.web_progress g
left join public.profiles p on p.id = g.user_id
left join public.web_lessons l on l.id = g.lesson_id;

create or replace view "관리"."홈페이지_공부_시간" as
select upper(left(d.user_id::text, 8)) as "회원코드", p.nickname as "닉네임", d.day::timestamp as "날짜",
       round(d.seconds / 60.0) as "공부_분", d.user_id as "학생_ID"
from public.web_study_days d left join public.profiles p on p.id = d.user_id;

-- 10. 표 안내 (어떤 표가 무엇인지) ------------------------------------------
create or replace view "관리"."표_안내" as
select * from (values
  (1,  '학생 기본 정보', 'public.profiles',       '닉네임·나라·언어·역할(학생/관리자)·가입일·마지막 접속', '고쳐도 됨(닉네임, role)', (select count(*) from public.profiles)),
  (2,  '지갑(당근·코인)', 'public.wallets',       '당근 수, 카페 코인, 선물 대기, 가진 물건', '고쳐도 됨(carrots, carrot_grant, cafe_coins)', (select count(*) from public.wallets)),
  (3,  '앱 진도 저장',   'public.user_state',     '앱의 모든 진도(단어·숙제·카페 등)를 한 칸(data)에 저장', '손으로 고치지 말 것', (select count(*) from public.user_state)),
  (4,  '라이브 수업반',   'public.enrollments',    '학생이 어느 반(씨앗·새싹·꽃잎)을 듣는지, 수강 중/대기/끝남', '고쳐도 됨(status, ends_on)', (select count(*) from public.enrollments)),
  (5,  '홈페이지 구매',   'public.web_purchases',  '녹화 패키지 구매(반, 시작·끝, 금액, 상태)', '고쳐도 됨(status, ends_at)', (select count(*) from public.web_purchases)),
  (6,  '홈페이지 강의',   'public.web_lessons',    '녹화 강의 목록(제목, 영상 번호, 교재)', '고쳐도 됨', (select count(*) from public.web_lessons)),
  (7,  '홈페이지 시청',   'public.web_progress',   '학생이 강의를 몇 분 봤는지', '보통 안 고침', (select count(*) from public.web_progress)),
  (8,  '홈페이지 공부일', 'public.web_study_days', '날짜별 공부 시간', '보통 안 고침', (select count(*) from public.web_study_days)),
  (9,  '카페 프로필',     'public.cafe_profiles',  '카페 이름·꾸밈(부품 번호)·순위 숨김', '카페 이름만 고쳐도 됨', (select count(*) from public.cafe_profiles)),
  (10, '카페 주간 점수',  'public.cafe_weekly',    '주마다 퀴즈 정답 수(친구 순위)', '보통 안 고침', (select count(*) from public.cafe_weekly)),
  (11, '카페 하트',       'public.cafe_hearts',    '누가 누구에게 하트를 줬는지(하루 1번)', '보통 안 고침', (select count(*) from public.cafe_hearts)),
  (12, '카페 도와주기',   'public.cafe_help',      '친구 카페 도와주기 기록과 받을 코인', '보통 안 고침', (select count(*) from public.cafe_help)),
  (13, '앱 오류',         'public.client_errors',  '앱에서 난 오류(30일 보관)', '보기만', (select count(*) from public.client_errors)),
  (14, '관리자 작업',     'public.admin_log',      '관리자 함수로 한 일', '보기만', (select count(*) from public.admin_log)),
  (15, '앱 설정',         'public.app_config',     '앱 전체 설정(지금 비어 있음)', 'Claude 에게 부탁', (select count(*) from public.app_config)),
  (16, '상담 준비',       'public.consult_prep',   '상담 전 학생이 적은 한글 이름·목표 (상담 예약 기능용)', '보기만', (select count(*) from public.consult_prep))
) as t("순서", "이름", "실제_표", "무엇이_들어있나", "고쳐도_되나", "줄_수");
comment on view "관리"."표_안내" is 'public 스키마의 표 16개가 각각 무엇인지 한국어로.';

-- 권한: 사장님(대시보드 = postgres)만. API 역할에는 아무것도 주지 않음.
do $$ declare r record; begin
  for r in select c.oid::regclass::text n from pg_class c join pg_namespace s on s.oid = c.relnamespace where s.nspname = '관리' loop
    execute format('revoke all on %s from public', r.n);
    begin execute format('revoke all on %s from anon, authenticated, service_role', r.n); exception when others then null; end;
  end loop;
  for r in select p.oid::regprocedure::text n from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = '관리' loop
    execute format('revoke all on function %s from public', r.n);
    begin execute format('revoke all on function %s from anon, authenticated, service_role', r.n); exception when others then null; end;
  end loop;
end $$;
