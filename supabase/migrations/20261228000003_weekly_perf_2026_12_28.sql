-- Weekly check 2026-12-28: same rules, auth.uid() evaluated once per query; index FKs.
alter policy badges_own_read on public.level_badges using (user_id = (select auth.uid()));
alter policy level_tests_own on public.level_tests using (user_id = (select auth.uid()));
alter policy level_unlocks_own on public.level_unlocks using (user_id = (select auth.uid()));
alter policy level_certs_own on public.level_certs using (user_id = (select auth.uid()));
create index if not exists level_unlocks_by_admin_idx on public.level_unlocks (by_admin);
create index if not exists pay_gifts_buyer_id_idx on public.pay_gifts (buyer_id);
create index if not exists pay_gifts_to_user_idx on public.pay_gifts (to_user);
