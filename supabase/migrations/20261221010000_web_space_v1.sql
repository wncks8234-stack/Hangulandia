-- 학생 공간(coreanayoolmi.com/me): 녹화 영상 + 교재 + 앱 패키지 (2026-12-21)
-- 더하기만 함. 기존 표·함수는 건드리지 않음.

create table if not exists public.web_lessons (
  id text primary key,                       -- 'LH-1'
  level text not null check (level in ('LH','SS','GE')),
  no int not null,
  title_ko text not null,
  title_es text not null,
  minutes int,                               -- 영상 길이(분), 올리기 전엔 null
  bunny_video_id text,                       -- Bunny Stream 영상 id, null = 준비 중
  pdf_path text,                             -- textbooks 버킷 안 경로, null = 준비 중
  is_free boolean not null default false,    -- 무료 맛보기
  unique (level, no)
);
alter table public.web_lessons enable row level security;
create policy web_lessons_read on public.web_lessons for select to anon, authenticated using (true);
revoke insert, update, delete on public.web_lessons from anon, authenticated;

create table if not exists public.web_purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  level text not null check (level in ('LH','SS','GE')),
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null,
  status text not null default 'active' check (status in ('active','refunded','canceled')),
  amount numeric,
  currency text,
  source text not null default 'manual' check (source in ('manual','dlocal','gift')),
  ref text,
  note text,
  created_by uuid,
  created_at timestamptz not null default now()
);
create index if not exists web_purchases_user_idx on public.web_purchases (user_id, level);
alter table public.web_purchases enable row level security;
create policy web_purchases_own on public.web_purchases for select to authenticated using (user_id = (select auth.uid()));
revoke insert, update, delete on public.web_purchases from anon, authenticated;

create table if not exists public.web_progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id text not null references public.web_lessons(id) on delete cascade,
  seconds int not null default 0,
  duration int,
  done boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
create index if not exists web_progress_lesson_idx on public.web_progress (lesson_id);
alter table public.web_progress enable row level security;
create policy web_progress_own on public.web_progress for select to authenticated using (user_id = (select auth.uid()));
revoke insert, update, delete on public.web_progress from anon, authenticated;

-- 이 학생이 지금 이 레벨을 볼 수 있나
create or replace function public.web_has_level(p_user uuid, p_level text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.web_purchases
    where user_id = p_user and level = p_level and status = 'active' and now() >= starts_at and now() < ends_at);
$$;

create or replace function public.web_lesson_open(p_user uuid, p_lesson text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.web_lessons l where l.id = p_lesson
    and (l.is_free or public.web_has_level(p_user, l.level)));
$$;

-- 학생 공간 한 번에 불러오기
create or replace function public.my_space()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); v_email text; v_name text; v_nick text; v_lang text;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  select lower(email), coalesce(raw_user_meta_data->>'given_name', raw_user_meta_data->>'name', split_part(email,'@',1))
    into v_email, v_name from auth.users where id = uid;
  select nickname, lang into v_nick, v_lang from public.profiles where id = uid;
  return jsonb_build_object(
    'name', coalesce(v_nick, v_name), 'email', v_email, 'lang', v_lang, 'now', now(),
    'purchases', coalesce((select jsonb_agg(jsonb_build_object('level', level, 'starts_at', starts_at, 'ends_at', ends_at,
        'active', now() >= starts_at and now() < ends_at, 'amount', amount, 'currency', currency) order by starts_at desc)
      from public.web_purchases where user_id = uid and status = 'active'), '[]'::jsonb),
    'lessons', coalesce((select jsonb_agg(jsonb_build_object('id', l.id, 'level', l.level, 'no', l.no,
        'title_ko', l.title_ko, 'title_es', l.title_es, 'minutes', l.minutes, 'free', l.is_free,
        'video', l.bunny_video_id is not null, 'pdf', l.pdf_path,
        'open', l.is_free or public.web_has_level(uid, l.level),
        'seconds', coalesce(p.seconds,0), 'duration', p.duration, 'done', coalesce(p.done,false), 'seen_at', p.updated_at)
        order by l.level = 'GE', l.level = 'SS', l.no)
      from public.web_lessons l left join public.web_progress p on p.lesson_id = l.id and p.user_id = uid), '[]'::jsonb)
  );
end $$;

-- 영상 재생 주소 (Bunny Stream 토큰 인증). 비밀값은 Vault: bunny_library_id, bunny_token_key
create or replace function public.web_play(p_lesson text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); v_vid text; v_lib text; v_key text; v_exp bigint;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  if not public.web_lesson_open(uid, p_lesson) then return jsonb_build_object('ok', false, 'why', 'locked'); end if;
  select bunny_video_id into v_vid from public.web_lessons where id = p_lesson;
  if v_vid is null then return jsonb_build_object('ok', false, 'why', 'not_ready'); end if;
  select decrypted_secret into v_lib from vault.decrypted_secrets where name = 'bunny_library_id';
  select decrypted_secret into v_key from vault.decrypted_secrets where name = 'bunny_token_key';
  if v_lib is null then return jsonb_build_object('ok', false, 'why', 'not_ready'); end if;
  v_exp := extract(epoch from now() + interval '4 hours')::bigint;
  if v_key is null then
    return jsonb_build_object('ok', true, 'url', format('https://iframe.mediadelivery.net/embed/%s/%s', v_lib, v_vid));
  end if;
  return jsonb_build_object('ok', true, 'url', format('https://iframe.mediadelivery.net/embed/%s/%s?token=%s&expires=%s',
    v_lib, v_vid, encode(sha256(convert_to(v_key || v_vid || v_exp::text, 'UTF8')), 'hex'), v_exp));
end $$;

-- 어디까지 봤는지 저장 (15초마다)
create or replace function public.web_save_progress(p_lesson text, p_seconds int, p_duration int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); v_done boolean;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  if not public.web_lesson_open(uid, p_lesson) then return jsonb_build_object('ok', false); end if;
  p_seconds := greatest(0, least(coalesce(p_seconds,0), 36000));
  p_duration := nullif(greatest(0, least(coalesce(p_duration,0), 36000)), 0);
  v_done := p_duration is not null and p_seconds >= p_duration * 0.9;
  insert into public.web_progress (user_id, lesson_id, seconds, duration, done, updated_at)
  values (uid, p_lesson, p_seconds, p_duration, v_done, now())
  on conflict (user_id, lesson_id) do update set seconds = excluded.seconds,
    duration = coalesce(excluded.duration, web_progress.duration),
    done = web_progress.done or excluded.done, updated_at = now();
  return jsonb_build_object('ok', true, 'done', v_done);
end $$;

-- 운영자: 결제 확인 후 패키지 열기 (dLocal 자동 연결 전까지 손으로). 앱 수강도 같은 기간으로 연다.
create or replace function public.office_grant_package(p_email text, p_level text, p_months int default 6,
  p_amount numeric default null, p_currency text default 'USD', p_note text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_user uuid; v_start timestamptz; v_end timestamptz; v_id uuid;
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  if p_level not in ('LH','SS','GE') then raise exception 'level'; end if;
  select id into v_user from auth.users where lower(email) = lower(trim(p_email));
  if v_user is null then return jsonb_build_object('ok', false, 'why', 'no_account'); end if;
  -- 이미 기간 중이면 그 끝에서 이어 붙인다
  select max(ends_at) into v_start from public.web_purchases
    where user_id = v_user and level = p_level and status = 'active' and ends_at > now();
  v_start := greatest(now(), coalesce(v_start, now()));
  v_end := v_start + make_interval(months => greatest(1, least(coalesce(p_months, 6), 24)));
  insert into public.web_purchases (user_id, level, starts_at, ends_at, amount, currency, source, note, created_by)
  values (v_user, p_level, v_start, v_end, p_amount, p_currency, 'manual', p_note, auth.uid()) returning id into v_id;
  insert into public.enrollments (user_id, class_code, status, starts_on, ends_on, updated_at)
  values (v_user, p_level, 'active', (now() at time zone 'Asia/Seoul')::date, (v_end at time zone 'Asia/Seoul')::date, now())
  on conflict (user_id, class_code) do update set status = 'active',
    starts_on = least(enrollments.starts_on, excluded.starts_on), ends_on = excluded.ends_on, updated_at = now();
  insert into public.admin_log (admin_id, target_id, action, detail)
  values (auth.uid(), v_user, 'grant_package', jsonb_build_object('level', p_level, 'ends', v_end, 'amount', p_amount, 'currency', p_currency, 'note', p_note));
  return jsonb_build_object('ok', true, 'id', v_id, 'ends_at', v_end);
end $$;

revoke all on function public.web_has_level(uuid, text) from public, anon, authenticated;
revoke all on function public.web_lesson_open(uuid, text) from public, anon, authenticated;
revoke all on function public.my_space() from public, anon;
revoke all on function public.web_play(text) from public, anon;
revoke all on function public.web_save_progress(text, int, int) from public, anon;
revoke all on function public.office_grant_package(text, text, int, numeric, text, text) from public, anon;
grant execute on function public.my_space() to authenticated;
grant execute on function public.web_play(text) to authenticated;
grant execute on function public.web_save_progress(text, int, int) to authenticated;
grant execute on function public.office_grant_package(text, text, int, numeric, text, text) to authenticated;

-- 교재 PDF: 비공개 버킷. 무료 강의이거나 산 레벨의 PDF만 서명 주소를 받을 수 있다.
insert into storage.buckets (id, name, public) values ('textbooks', 'textbooks', false) on conflict (id) do nothing;
create or replace function public.web_pdf_allowed(p_path text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.web_lessons l where l.pdf_path = p_path
    and (l.is_free or public.web_has_level(auth.uid(), l.level)));
$$;
revoke all on function public.web_pdf_allowed(text) from public, anon;
grant execute on function public.web_pdf_allowed(text) to authenticated;
create policy textbooks_read on storage.objects for select to authenticated
  using (bucket_id = 'textbooks' and public.web_pdf_allowed(name));

-- 강의 20개 (각 레벨 1강 = 무료 맛보기)
insert into public.web_lessons (id, level, no, title_ko, title_es, is_free) values
 ('LH-1','LH',1,'자음 · 모음','Consonantes y vocales',true),
 ('LH-2','LH',2,'쌍자음 · 복합 모음','Consonantes dobles y vocales compuestas',false),
 ('LH-3','LH',3,'받침 · 발음 규칙','Batchim y reglas de pronunciación',false),
 ('LH-4','LH',4,'실전 읽기 · 인사','Lectura real y saludos',false),
 ('SS-1','SS',1,'자기소개','Presentarte',true),
 ('SS-2','SS',2,'물건과 장소','Objetos y lugares',false),
 ('SS-3','SS',3,'날짜와 시간','Fecha y hora',false),
 ('SS-4','SS',4,'날씨와 옷','Clima y ropa',false),
 ('SS-5','SS',5,'기분과 몸 상태','Emociones y salud',false),
 ('SS-6','SS',6,'카페에서 주문하기','Pedir en un café',false),
 ('SS-7','SS',7,'과거와 미래','Pasado y futuro',false),
 ('SS-8','SS',8,'나의 꿈과 한국 여행','Mis sueños y viajar a Corea',false),
 ('GE-1','GE',1,'조사','Partículas',true),
 ('GE-2','GE',2,'동사 · 형용사 · 어미','Verbos, adjetivos y terminaciones',false),
 ('GE-3','GE',3,'관형사 · 수 · 부사','Modificadores, números y adverbios',false),
 ('GE-4','GE',4,'문장 성분','Partes de la oración',false),
 ('GE-5','GE',5,'이어 쓰기 · 관형형','Unir oraciones y forma adnominal',false),
 ('GE-6','GE',6,'높임','Cortesía',false),
 ('GE-7','GE',7,'시제 · 부정','Tiempos y negación',false),
 ('GE-8','GE',8,'사동 · 피동','Causativa y pasiva',false)
on conflict (id) do nothing;
