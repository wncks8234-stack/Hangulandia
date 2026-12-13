-- 2026-12-13 (owner approved "지워줘"): remove what nothing uses any more.
-- save_state (v1): replaced by save_state_v2 (app ed855f6). Older builds update themselves on open (version guard).
-- daily_earn: carrot daily caps were removed 2026-12-03; the table is empty and no function reads it.
drop function if exists public.save_state(jsonb, text);
drop table if exists public.daily_earn;
