-- Owner decision 2026-12-08: carrots can be granted from the server.
-- The app saves the device's carrot count; a pending grant is added on the next save and returned to the app.
-- Grant: update public.wallets set carrot_grant = carrot_grant + N where user_id = '<id>';
ALTER TABLE public.wallets ADD COLUMN IF NOT EXISTS carrot_grant int NOT NULL DEFAULT 0;

CREATE OR REPLACE FUNCTION public.save_state(p_data jsonb, p_client_ver text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  uid uuid := auth.uid();
  newc int;
  g int;
  clean jsonb; at timestamptz;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if jsonb_typeof(p_data) <> 'object' then raise exception 'bad state'; end if;
  insert into public.wallets (user_id) values (uid) on conflict (user_id) do nothing;

  newc := greatest(0, coalesce(nullif(regexp_replace(coalesce(p_data->>'yoolmi-coins', ''), '[^0-9]', '', 'g'), '')::int, 0));
  select coalesce(carrot_grant, 0) into g from public.wallets where user_id = uid for update;
  newc := greatest(0, newc + coalesce(g, 0));
  update public.wallets set carrots = newc, carrot_grant = 0, updated_at = now() where user_id = uid;

  clean := p_data - 'yoolmi-coins' - 'yoolmi-paid' - 'yoolmi-pay' - 'yoolmi-chat-ban' - 'yoolmi-chat-strike';
  insert into public.user_state (user_id, data, client_ver, updated_at) values (uid, clean, left(p_client_ver, 40), now())
  on conflict (user_id) do update set data = excluded.data, client_ver = excluded.client_ver, updated_at = now()
  returning updated_at into at;

  update public.profiles set
    nickname = coalesce(left(nullif(p_data->>'yoolmi-nick', ''), 24), nickname),
    lang = case when p_data->>'yoolmi-lang' in ('ko', 'es') then p_data->>'yoolmi-lang' else lang end,
    age_range = coalesce(left(nullif(p_data->>'yoolmi-age', ''), 16), age_range),
    country_code = coalesce(left(nullif(trim(both '"' from p_data->>'yoolmi-country'), ''), 4), country_code),
    last_seen_at = now()
  where id = uid;

  return jsonb_build_object('carrots', newc, 'state_at', at,
    'paid', exists (select 1 from public.enrollments e where e.user_id = uid and e.status = 'active'
                    and (e.ends_on is null or e.ends_on >= public.kst_today())));
end $function$;
