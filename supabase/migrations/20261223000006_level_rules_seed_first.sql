-- 2026-12-23 율미 결정: 씨앗부터 시작하게 해요.
-- 1) 레벨 테스트로는 꽃잎이 열리지 않아요. 결과는 씨앗 또는 새싹뿐이에요.
--    새싹 판정: 한글(1~6번) 6개 모두 + 생활 표현(7~13번) 5개 이상. 그 밖은 씨앗.
-- 2) 테스트에서 새싹이 나와도 바로 살 수 없어요. WhatsApp 상담 뒤 관리자가 새싹 구매를 열어 줘요.
-- 3) 꽃잎은 새싹 → 꽃잎 올라가기(면담 또는 시험지)에 합격해야 열려요. 지금은 관리자가 합격을 기록해요.
-- 더하기 위주: 새 표 1개, 새 함수 2개. level_test_submit · web_can_buy는 같은 모양으로 규칙만 바꿔요.

create table if not exists public.level_unlocks (
  user_id uuid not null references auth.users(id) on delete cascade,
  level text not null check (level in ('SS','GE')),
  source text not null default 'admin' check (source in ('admin','consult','exam')),
  active boolean not null default true,
  by_admin uuid references auth.users(id) on delete set null,
  note text,
  at timestamptz not null default now(),
  primary key (user_id, level)
);
alter table public.level_unlocks enable row level security;
drop policy if exists level_unlocks_own on public.level_unlocks;
create policy level_unlocks_own on public.level_unlocks for select to authenticated using (user_id = auth.uid());

-- 이미 꽃잎이 나온 테스트 기록은 새싹으로 낮춰요 (꽃잎은 테스트로 열리지 않음)
update public.level_tests set level = 'SS' where level = 'GE';
update public.level_tests set best = 'SS' where best = 'GE';

create or replace function public.level_test_submit(p_answers int[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
  k int[] := array[1,2,3,1,0,1,3,1,0,0,3,1,2,2,0,2,2,3,2,0,1,1,1,1,2];
  i int; h int := 0; l int := 0; g int := 0; w int[] := '{}'; v text; b text; old text;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  if p_answers is null or array_length(p_answers,1) <> 25 then raise exception 'answers'; end if;
  for i in 1..25 loop
    if p_answers[i] = k[i] then
      if i <= 6 then h := h + 1; elsif i <= 13 then l := l + 1; else g := g + 1; end if;
    else w := w || i; end if;
  end loop;
  v := case when h = 6 and l >= 5 then 'SS' else 'LH' end;
  select best into old from public.level_tests where user_id = uid;
  b := case when old in ('SS','GE') or v = 'SS' then 'SS' else 'LH' end;
  insert into public.level_tests (user_id, level, best, h, l, g, wrong, tries, taken_at)
  values (uid, v, b, h, l, g, w, 1, now())
  on conflict (user_id) do update set level = v, best = b, h = excluded.h, l = excluded.l, g = excluded.g,
    wrong = excluded.wrong, tries = public.level_tests.tries + 1, taken_at = now();
  return jsonb_build_object('level', v, 'best', b, 'h', h, 'l', l, 'g', g, 'wrong', to_jsonb(w));
end $$;
revoke all on function public.level_test_submit(int[]) from public, anon;
grant execute on function public.level_test_submit(int[]) to authenticated;

-- 살 수 있는 레벨
--  씨앗: 누구나
--  새싹: 운영자 · 씨앗(또는 다른 레벨)을 산 적 있음 · 관리자가 열어 줌(상담 뒤) · 꽃잎 합격
--  꽃잎: 운영자 · 꽃잎을 산 적 있음(다시 사기) · 새싹 → 꽃잎 합격(관리자 기록)
create or replace function public.web_can_buy(p_user uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  with b as (select level from public.web_purchases where user_id = p_user and status in ('active','refunded') group by level),
       u as (select level from public.level_unlocks where user_id = p_user and active),
       s as (select role in ('admin','staff') st from public.profiles where id = p_user)
  select jsonb_build_object('LH', true,
    'SS', coalesce((select st from s), false) or exists (select 1 from b) or exists (select 1 from u),
    'GE', coalesce((select st from s), false) or exists (select 1 from b where level = 'GE') or exists (select 1 from u where level = 'GE'));
$$;
revoke all on function public.web_can_buy(uuid) from public, anon, authenticated;

-- 관리자: 새싹 구매 열기(상담 뒤) · 꽃잎 합격 기록 · 되돌리기
create or replace function public.admin_unlock_level(p_user uuid, p_level text, p_on boolean, p_note text default null)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  if p_level not in ('SS','GE') then raise exception 'level'; end if;
  if not exists (select 1 from public.profiles where id = p_user) then return jsonb_build_object('ok', false, 'why', 'no_account'); end if;
  insert into public.level_unlocks (user_id, level, source, active, by_admin, note, at)
  values (p_user, p_level, case when p_level = 'SS' then 'consult' else 'exam' end, p_on, auth.uid(), p_note, now())
  on conflict (user_id, level) do update set active = p_on, by_admin = auth.uid(), note = coalesce(p_note, public.level_unlocks.note), at = now();
  insert into public.admin_log (admin_id, target_id, action, detail)
  values (auth.uid(), p_user, 'unlock_level', jsonb_build_object('level', p_level, 'on', p_on, 'note', p_note));
  return jsonb_build_object('ok', true, 'can', public.web_can_buy(p_user));
end $$;
revoke all on function public.admin_unlock_level(uuid,text,boolean,text) from public, anon;
grant execute on function public.admin_unlock_level(uuid,text,boolean,text) to authenticated;

-- 관리자: 학생의 테스트 결과 · 열어 준 레벨 · 살 수 있는 레벨
create or replace function public.admin_level_info(p_user uuid)
returns jsonb language plpgsql stable security definer set search_path = public, auth as $$
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  return jsonb_build_object(
    'test', (select jsonb_build_object('level', level, 'best', best, 'h', h, 'l', l, 'g', g, 'tries', tries, 'at', taken_at) from public.level_tests where user_id = p_user),
    'unlocks', coalesce((select jsonb_object_agg(level, jsonb_build_object('on', active, 'at', at, 'note', note)) from public.level_unlocks where user_id = p_user), '{}'::jsonb),
    'can', public.web_can_buy(p_user));
end $$;
revoke all on function public.admin_level_info(uuid) from public, anon;
grant execute on function public.admin_level_info(uuid) to authenticated;
