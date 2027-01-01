-- 2027-01-01 사장님 요청: 실제 결제가 들어오면 사장님 폰(ntfy 앱)으로 바로 알림.
-- 밖으로 보내는 것: 레벨, 금액, 통화, 나라, 시각. 학생 이름 · 이메일 · 아이디 · 거래 번호 · 카드는 보내지 않아요.
-- 채널 이름은 비밀번호와 같아서 Vault(pay_alert_topic)에만 둬요. 끄기: drop trigger pay_events_alert on public.pay_events;
-- 알림이 실패해도 결제와 수강 열기에는 영향이 없어요(오류를 삼켜요).
do $$ begin
  if not exists (select 1 from vault.secrets where name = 'pay_alert_topic') then
    perform vault.create_secret('hl-pay-' || encode(extensions.gen_random_bytes(12), 'hex'), 'pay_alert_topic', 'ntfy 결제 알림 채널 이름');
  end if;
end $$;

create or replace function public.pay_alert_send(p_title text, p_msg text, p_priority int default 4)
returns bigint language plpgsql security definer set search_path to 'public' as $function$
declare v_topic text;
begin
  select decrypted_secret into v_topic from vault.decrypted_secrets where name = 'pay_alert_topic';
  if v_topic is null then return null; end if;
  return net.http_post(
    url := 'https://ntfy.sh/',
    headers := jsonb_build_object('Content-Type', 'application/json'),
    body := jsonb_build_object('topic', v_topic, 'title', p_title, 'message', p_msg, 'priority', p_priority),
    timeout_milliseconds := 10000);
end $function$;
revoke all on function public.pay_alert_send(text, text, int) from public, anon, authenticated;

-- 결제 처리(pay_grant 등)가 끝난 뒤 저장되는 순간에 돌아요. 그래서 마지막 결과(result)를 읽을 수 있어요.
create or replace function public.pay_events_alert()
returns trigger language plpgsql security definer set search_path to 'public' as $function$
declare r text; w record; g record; v_level text; v_amt numeric; v_cur text; v_ctry text; v_name text; v_msg text; v_ok boolean;
begin
  select result into r from public.pay_events where event_id = new.event_id;
  if coalesce(r, '') in ('already', 'noted') then return null; end if;
  select level, pack, amount, currency, country into w from public.web_purchases where source = 'paddle' and ref = new.txn_id limit 1;
  select level, amount, currency, country into g from public.pay_gifts where txn_id = new.txn_id limit 1;
  v_level := coalesce(w.level, g.level); v_amt := coalesce(w.amount, g.amount);
  v_cur := coalesce(w.currency, g.currency); v_ctry := coalesce(w.country, g.country);
  v_name := case when w.pack then '세 레벨 묶음' else case v_level when 'LH' then '씨앗' when 'SS' then '새싹' when 'GE' then '꽃잎' when 'ALL' then '세 레벨 묶음' else coalesce(v_level, '레벨 모름') end end;
  v_ok := coalesce(r, '') in ('granted', 'gift_granted', 'gift_waiting');
  v_msg := concat_ws(' · ',
    case when v_amt is not null then trim_scale(v_amt)::text || ' ' || coalesce(v_cur, '') end,
    v_ctry,
    to_char(new.received_at at time zone 'Asia/Seoul', 'FMMM"월" FMDD"일" HH24:MI'),
    case when g.level is not null then '선물' end,
    case when new.event_id like 'hm:%' then 'Hotmart' end,
    case when exists (select 1 from public.profiles where id = new.user_id and role = 'admin') then '관리자 계정' end);
  if v_ok then
    perform public.pay_alert_send('새 결제: ' || v_name, v_msg, 4);
  else
    perform public.pay_alert_send('결제 확인 필요: 수강이 안 열렸어요', v_msg || ' · 관리자 화면에서 확인해 주세요', 5);
  end if;
  return null;
exception when others then
  raise warning 'pay_events_alert: %', sqlerrm;
  return null;
end $function$;
revoke all on function public.pay_events_alert() from public, anon, authenticated;

create constraint trigger pay_events_alert after insert on public.pay_events
  deferrable initially deferred for each row
  when (new.env = 'live' and new.event_type in ('transaction.completed', 'purchase_approved', 'purchase_complete'))
  execute function public.pay_events_alert();
