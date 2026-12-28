-- Trigger-only function; nobody needs to call it via the API. Trigger still fires.
revoke execute on function public.gift_on_signup() from public, anon, authenticated;
