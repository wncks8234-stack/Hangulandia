-- 2026-12-23 율미 결정: 관리자 화면에서 쓴 글이 모든 학생(로그인)의 홈에 보여요.
--  칸: word(오늘의 한마디) · pick(율미 추천) · now(한국은 지금). 스페인어 필수, 한국어 선택(한국어 화면에 없으면 스페인어).
--  예약(starts_at) · 끝(ends_at) · 고정(pinned) · 숨기기(hidden) · 지우기(removed 표시, 되살리기 가능). 그림은 공개 저장소 home-img(쓰기는 관리자만).
--  학생 데이터가 아니라 율미가 쓰는 글이에요. 더하기만 해요.
create table if not exists public.home_posts (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('word','pick','now')),
  title_es text not null,
  body_es text not null default '',
  title_ko text not null default '',
  body_ko text not null default '',
  link text check (link is null or link ~ '^https://'),
  img text,
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  pinned boolean not null default false,
  hidden boolean not null default false,
  removed boolean not null default false,  -- 지우기는 표시만(되살릴 수 있게)
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.home_posts enable row level security;
create policy home_posts_read on public.home_posts for select to authenticated
  using (not hidden and not removed and starts_at <= now() and (ends_at is null or ends_at > now()));
create index if not exists home_posts_live on public.home_posts (kind, pinned desc, starts_at desc) where not hidden and not removed;

-- 학생: 홈에 보일 글 (한마디 1 · 추천 3 · 한국은 지금 3)
create or replace function public.home_feed()
returns jsonb language sql stable security definer set search_path = public as $$
  with live as (select * from public.home_posts where not hidden and not removed and starts_at <= now() and (ends_at is null or ends_at > now())),
  pick as (select *, row_number() over (partition by kind order by pinned desc, starts_at desc, id desc) rn from live)
  select jsonb_build_object(
    'word', (select to_jsonb(p) - 'rn' - 'created_by' from pick p where kind = 'word' and rn = 1),
    'pick', coalesce((select jsonb_agg(to_jsonb(p) - 'rn' - 'created_by' order by rn) from pick p where kind = 'pick' and rn <= 3), '[]'::jsonb),
    'now',  coalesce((select jsonb_agg(to_jsonb(p) - 'rn' - 'created_by' order by rn) from pick p where kind = 'now' and rn <= 3), '[]'::jsonb));
$$;
revoke all on function public.home_feed() from public, anon;
grant execute on function public.home_feed() to authenticated;

-- 관리자: 목록 · 저장(새로 쓰기 / 고치기) · 지우기
create or replace function public.admin_home_list()
returns jsonb language plpgsql stable security definer set search_path = public, auth as $$
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(to_jsonb(h) order by h.starts_at desc, h.id desc) from (select * from public.home_posts where not removed order by starts_at desc, id desc limit 100) h), '[]'::jsonb);
end $$;
revoke all on function public.admin_home_list() from public, anon;
grant execute on function public.admin_home_list() to authenticated;

create or replace function public.admin_home_save(p jsonb)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare v_id bigint := nullif(p->>'id','')::bigint; r public.home_posts;
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  if coalesce(trim(p->>'title_es'),'') = '' then return jsonb_build_object('ok', false, 'why', 'title_es'); end if;
  if coalesce(p->>'kind','') not in ('word','pick','now') then return jsonb_build_object('ok', false, 'why', 'kind'); end if;
  if nullif(p->>'link','') is not null and (p->>'link') !~ '^https://' then return jsonb_build_object('ok', false, 'why', 'link'); end if;
  if v_id is null then
    insert into public.home_posts (kind, title_es, body_es, title_ko, body_ko, link, img, starts_at, ends_at, pinned, hidden, created_by)
    values (p->>'kind', trim(p->>'title_es'), coalesce(p->>'body_es',''), coalesce(p->>'title_ko',''), coalesce(p->>'body_ko',''),
      nullif(p->>'link',''), nullif(p->>'img',''), coalesce(nullif(p->>'starts_at','')::timestamptz, now()), nullif(p->>'ends_at','')::timestamptz,
      coalesce((p->>'pinned')::boolean, false), coalesce((p->>'hidden')::boolean, false), auth.uid())
    returning * into r;
  else
    update public.home_posts set kind = p->>'kind', title_es = trim(p->>'title_es'), body_es = coalesce(p->>'body_es',''),
      title_ko = coalesce(p->>'title_ko',''), body_ko = coalesce(p->>'body_ko',''), link = nullif(p->>'link',''), img = nullif(p->>'img',''),
      starts_at = coalesce(nullif(p->>'starts_at','')::timestamptz, starts_at), ends_at = nullif(p->>'ends_at','')::timestamptz,
      pinned = coalesce((p->>'pinned')::boolean, pinned), hidden = coalesce((p->>'hidden')::boolean, hidden), updated_at = now()
    where id = v_id returning * into r;
    if r.id is null then return jsonb_build_object('ok', false, 'why', 'none'); end if;
  end if;
  insert into public.admin_log (admin_id, target_id, action, detail) values (auth.uid(), auth.uid(), 'home_save', jsonb_build_object('id', r.id, 'kind', r.kind));
  return jsonb_build_object('ok', true, 'id', r.id);
end $$;
revoke all on function public.admin_home_save(jsonb) from public, anon;
grant execute on function public.admin_home_save(jsonb) to authenticated;

create or replace function public.admin_home_remove(p_id bigint, p_back boolean default false)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  update public.home_posts set removed = not p_back, updated_at = now() where id = p_id;
  insert into public.admin_log (admin_id, target_id, action, detail) values (auth.uid(), auth.uid(), 'home_remove', jsonb_build_object('id', p_id, 'back', p_back));
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.admin_home_remove(bigint, boolean) from public, anon;
grant execute on function public.admin_home_remove(bigint, boolean) to authenticated;

-- 그림 저장소: 누구나 보기(공개 주소), 올리기 · 바꾸기는 관리자만. 5MB, 그림만. (지우기 권한은 두지 않음: 안 쓰는 그림은 Supabase 화면에서 정리)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('home-img', 'home-img', true, 5242880, array['image/png','image/jpeg','image/webp','image/gif'])
on conflict (id) do nothing;
create policy home_img_admin_insert on storage.objects for insert to authenticated with check (bucket_id = 'home-img' and public.is_admin());
create policy home_img_admin_update on storage.objects for update to authenticated using (bucket_id = 'home-img' and public.is_admin());
