-- 2026-12-28 17:26 사장님 결정: 교재의 책갈피 · 형광펜 · 펜 · 메모를 서버에 저장(어느 기기에서나 보임).
-- 이용 기간이 모두 끝나도 3개월 보관, 그 안에 다시 결제하면 그대로 보임. 3개월이 지나면 지움. 더하기만 함.
create table if not exists public.web_notes (
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id text not null references public.web_lessons(id),
  page integer not null default 1 check (page between 1 and 999),
  page_at bigint not null default 0,
  data jsonb not null default '{}'::jsonb,
  n integer not null default 0,
  rev integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, book_id)
);
alter table public.web_notes enable row level security;
revoke all on public.web_notes from anon, authenticated;

-- 언제까지 보관하는지: 이용 중이면 null, 아니면 마지막 이용일(산 적이 없으면 마지막으로 고친 날) + 3개월
create or replace function public.web_notes_keep(p_user uuid)
 returns timestamptz language sql stable security definer set search_path to 'public' as $function$
  select case
    when exists (select 1 from public.web_purchases where user_id = p_user and status = 'active' and ends_at > now()) then null
    else greatest(
      (select max(ends_at) from public.web_purchases where user_id = p_user and status = 'active'),
      (select max(updated_at) from public.web_notes where user_id = p_user)) + interval '3 months' end;
$function$;

-- 목록: 표지에 꽂는 책갈피 · 표시 수(내용은 안 보냄)
create or replace function public.web_notes_list()
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid();
begin
  if uid is null then return jsonb_build_object('ok', false, 'why', 'login'); end if;
  return jsonb_build_object('ok', true, 'keep', public.web_notes_keep(uid),
    'books', coalesce((select jsonb_agg(jsonb_build_object('b', book_id, 'p', page, 't', page_at, 'n', n, 'r', rev) order by book_id)
      from public.web_notes where user_id = uid), '[]'::jsonb));
end $function$;

create or replace function public.web_notes_get(p_book text)
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); v public.web_notes;
begin
  if uid is null then return jsonb_build_object('ok', false, 'why', 'login'); end if;
  if not public.web_lesson_open(uid, p_book) then return jsonb_build_object('ok', false, 'why', 'locked'); end if;
  select * into v from public.web_notes where user_id = uid and book_id = p_book;
  return jsonb_build_object('ok', true, 'p', coalesce(v.page, 0), 't', coalesce(v.page_at, 0), 'd', coalesce(v.data, '{}'::jsonb), 'r', coalesce(v.rev, 0));
end $function$;

-- 저장: p_rev는 화면이 마지막으로 받은 판. 다른 기기가 먼저 고쳤으면 저장하지 않고 서버 것을 돌려줌(화면이 합쳐서 다시 보냄)
-- p_data가 null이면 책갈피만
create or replace function public.web_notes_set(p_book text, p_page integer, p_page_at bigint, p_data jsonb, p_rev integer)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); v public.web_notes; v_n integer; v_pg integer := least(999, greatest(1, coalesce(p_page, 1)));
  v_at bigint := least(coalesce(p_page_at, 0), (extract(epoch from now()) * 1000)::bigint + 60000);
begin
  if uid is null then return jsonb_build_object('ok', false, 'why', 'login'); end if;
  if not public.web_lesson_open(uid, p_book) then return jsonb_build_object('ok', false, 'why', 'locked'); end if;
  if p_data is not null then
    if jsonb_typeof(p_data) <> 'object' or jsonb_typeof(coalesce(p_data->'h','[]')) <> 'array'
       or jsonb_typeof(coalesce(p_data->'m','[]')) <> 'array' or jsonb_typeof(coalesce(p_data->'s','[]')) <> 'array' then
      return jsonb_build_object('ok', false, 'why', 'shape'); end if;
    if octet_length(p_data::text) > 400000 then return jsonb_build_object('ok', false, 'why', 'big'); end if;
  end if;
  insert into public.web_notes (user_id, book_id) values (uid, p_book) on conflict do nothing;
  select * into v from public.web_notes where user_id = uid and book_id = p_book for update;
  if p_data is not null and v.rev <> coalesce(p_rev, 0) then
    return jsonb_build_object('ok', false, 'why', 'newer', 'p', v.page, 't', v.page_at, 'd', v.data, 'r', v.rev);
  end if;
  v_n := case when p_data is null then v.n else jsonb_array_length(coalesce(p_data->'h','[]')) + jsonb_array_length(coalesce(p_data->'m','[]')) + jsonb_array_length(coalesce(p_data->'s','[]')) end;
  update public.web_notes set
    page = case when v_at > v.page_at then v_pg else v.page end, page_at = greatest(v_at, v.page_at),
    data = case when p_data is null then v.data else jsonb_build_object('h', coalesce(p_data->'h','[]'), 'm', coalesce(p_data->'m','[]'), 's', coalesce(p_data->'s','[]')) end,
    n = v_n, rev = v.rev + (p_data is not null)::int, updated_at = now()
    where user_id = uid and book_id = p_book returning * into v;
  return jsonb_build_object('ok', true, 'r', v.rev, 'p', v.page, 't', v.page_at);
end $function$;

-- 매일 한 번: 이용이 모두 끝나고 3개월이 지난 학생의 책갈피 · 메모만 지움(운영자 계정은 2099년까지라 해당 없음)
create or replace function public.web_notes_purge()
 returns void language sql security definer set search_path to 'public' as $function$
  delete from public.web_notes w where w.user_id in
    (select u.user_id from (select distinct user_id from public.web_notes) u where public.web_notes_keep(u.user_id) < now());
$function$;

revoke all on function public.web_notes_keep(uuid), public.web_notes_purge() from public, anon, authenticated;
revoke all on function public.web_notes_list(), public.web_notes_get(text), public.web_notes_set(text, integer, bigint, jsonb, integer) from public, anon;
grant execute on function public.web_notes_list(), public.web_notes_get(text), public.web_notes_set(text, integer, bigint, jsonb, integer) to authenticated;

select cron.schedule('web-notes-purge', '40 19 * * *', 'select public.web_notes_purge()');

-- '기록 처음으로 돌리기'를 하면 책갈피 · 메모도 지움(계정 삭제는 on delete cascade). 원래 함수에 한 줄만 더함
do $mig$ declare d text; begin
  d := pg_get_functiondef('public.reset_or_delete_my_account()'::regprocedure);
  if d not like '%web_notes%' then
    d := replace(d, 'delete from public.web_study_days where user_id = uid;', 'delete from public.web_study_days where user_id = uid;' || chr(10) || '  delete from public.web_notes where user_id = uid;');
    if d not like '%web_notes%' then raise exception 'reset function changed'; end if;
    execute d;
  end if;
end $mig$;
