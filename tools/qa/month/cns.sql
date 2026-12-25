create or replace function public.class_next_start(p_class text, p_now timestamptz default now()) returns timestamptz language plpgsql stable set search_path to 'public' as $function$
declare k timestamp := (p_now at time zone 'Asia/Seoul'); d int; s timestamptz;
begin
  for off in 0..8 loop
    d := extract(dow from (k::date + off))::int;
    if (p_class = 'LH' and d = 3) or (p_class <> 'LH' and d in (4,6)) then
      s := ((k::date + off) + time '22:00') at time zone 'Asia/Seoul';
      if s + interval '50 minutes' > p_now then return s; end if;
    end if;
  end loop;
  return null;
end $function$;
