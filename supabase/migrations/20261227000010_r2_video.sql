-- 강의 영상을 Cloudflare R2에서 틀기 (2026-12-27). 더하기만: bunny_video_id가 'r2:'로 시작할 때만 새 길, 나머지는 그대로.
create table if not exists public.web_video_tickets (
  ticket_hash bytea primary key, video text not null, expires_at timestamptz not null);
comment on table public.web_video_tickets is '영상 표. 누구 것인지는 적지 않음. 표 원문도 저장하지 않음(해시만).';
alter table public.web_video_tickets enable row level security;
revoke all on public.web_video_tickets from anon, authenticated;
create index if not exists web_video_tickets_exp on public.web_video_tickets (expires_at);

-- 문지기(Worker)가 부름: 남은 초, 안 되면 0
create or replace function public.web_video_check(p_ticket text, p_video text) returns integer
language sql stable security definer set search_path to 'public' as $$
  select coalesce((select greatest(0, extract(epoch from t.expires_at - now()))::int from public.web_video_tickets t
    where p_ticket ~ '^[0-9a-f]{48}$' and t.ticket_hash = sha256(convert_to(p_ticket, 'UTF8')) and t.video = p_video and t.expires_at > now()), 0);
$$;
revoke all on function public.web_video_check(text, text) from public;
grant execute on function public.web_video_check(text, text) to anon, authenticated;

create or replace function public.web_play(p_lesson text) returns jsonb
language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); v_vid text; v_lib text; v_key text; v_exp bigint; v_t text; v_host text;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  if not public.web_lesson_open(uid, p_lesson) then return jsonb_build_object('ok', false, 'why', 'locked'); end if;
  select bunny_video_id into v_vid from public.web_lessons where id = p_lesson;
  if v_vid is null then return jsonb_build_object('ok', false, 'why', 'not_ready'); end if;
  if v_vid like 'r2:%' then
    select value #>> '{}' into v_host from public.app_config where key = 'video_host';
    if coalesce(v_host, '') !~ '^https://[a-z0-9.-]+$' then return jsonb_build_object('ok', false, 'why', 'setup'); end if;
    v_vid := substr(v_vid, 4);
    v_t := encode(extensions.gen_random_bytes(24), 'hex');
    delete from public.web_video_tickets where expires_at < now();
    insert into public.web_video_tickets values (sha256(convert_to(v_t, 'UTF8')), v_vid, now() + interval '4 hours');
    return jsonb_build_object('ok', true, 'url', format('%s/e/%s?t=%s', v_host, v_vid, v_t));
  end if;
  select decrypted_secret into v_lib from vault.decrypted_secrets where name = 'bunny_library_id';
  select decrypted_secret into v_key from vault.decrypted_secrets where name = 'bunny_token_key';
  if v_lib is null or v_key is null or v_key = '' then return jsonb_build_object('ok', false, 'why', 'setup'); end if;
  v_exp := extract(epoch from now() + interval '4 hours')::bigint;
  return jsonb_build_object('ok', true, 'url', format('https://iframe.mediadelivery.net/embed/%s/%s?token=%s&expires=%s',
    v_lib, v_vid, encode(sha256(convert_to(v_key || v_vid || v_exp::text, 'UTF8')), 'hex'), v_exp));
end $function$;

-- 운영 현황 빨간불: Bunny 키는 Bunny 영상이 있을 때만 필요
do $do$ declare d text := pg_get_functiondef('public.admin_ops_status()'::regprocedure); begin
  if position('if v_vid > 0 and not v_keys then' in d) > 0 then
    execute replace(d, 'if v_vid > 0 and not v_keys then', $q$if not v_keys and exists (select 1 from public.web_lessons where bunny_video_id not like 'r2:%') then$q$);
  end if;
end $do$;
