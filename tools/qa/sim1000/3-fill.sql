\set ON_ERROR_STOP 1
set client_min_messages=warning; set hl.nocopy='1';
truncate auth.users cascade;
create or replace function u(i int) returns uuid language sql immutable as $$select ('00000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid$$; grant execute on function u(int) to public;
create or replace function auth.uid() returns uuid language sql stable as $$select nullif(nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'sub','')::uuid$$;
create temp table s(i int,n int,d jsonb); \copy s from pstdin
insert into auth.users(id,email) select u(i),'s'||i||'@sim.test' from s;
insert into profiles(id) select u(i) from s on conflict do nothing; insert into wallets(user_id) select u(i) from s on conflict do nothing;
update profiles set country_code=(array['MX','CO','AR','PE','CL'])[1+random()*4], lang='es', created_at=now()-random()*interval '300 days';
update wallets set carrots=200,cafe_coins=900,items='{"yoolmi-owned":"[\"a\",\"b\",\"c\"]","yoolmi-stamps":"[1,2,3,4,5,6]"}';
insert into web_purchases(user_id,level,starts_at,ends_at,status,source) select u(i),l,now()-interval '20 days',now()+interval '80 days','active','manual' from s, unnest(array['LH','SS','GE']) with ordinality x(l,o) where o<=n;
insert into enrollments(user_id,class_code,status,starts_on,ends_on,updated_at) select user_id,level,'active',current_date-20,current_date+80,now() from web_purchases;
insert into user_state(user_id,data,client_ver,updated_at) select u(i),d,'sim',now()-random()*interval '1 day' from s;
insert into web_progress(user_id,lesson_id,seconds,duration,done,watched_s) select u(i),l.id,1800,2000,true,1800 from s join web_lessons l on level_ord(l.level)<n;
insert into web_study_days select u(i),current_date-g,1200 from s, generate_series(0,:days) g on conflict do nothing;
insert into web_part_seen select u(i),x.lesson_id,x.no,now() from s cross join web_lesson_parts x;
insert into cafe_profiles(user_id,cafe_name,look,updated_at) select u(i),'Café '||i,jsonb_build_object('exp',i%3,'days',i%200,'shop',jsonb_build_object('open',i%3=0),'eq',(select jsonb_object_agg('s'||g,'theme'||g) from generate_series(1,25) g),'stock',(select jsonb_object_agg('m'||g,g) from generate_series(1,20) g)),now() from s;
insert into cafe_weekly(user_id,week,correct) select u(i),cafe_week_start()-7*g,(random()*200)::int from s,generate_series(0,(:days/7)::int) g on conflict do nothing;
insert into cafe_heart_pairs(from_id,to_id,n,last_day) select u(i),u(1+((i*7+g*13+h*31)%1000)),count(distinct g),max(current_date-g) from s,generate_series(0,:days) g,generate_series(1,2) h where i<>1+((i*7+g*13+h*31)%1000) group by 1,2 on conflict do nothing;
insert into cafe_help(host,helper,day,served,coins,used,claimed) select u(1+(i*17+g*3)%1000),u(i),current_date-g,5,40,'{"a":1}',true from s,generate_series(0,(:days/3)::int) g where i<>1+(i*17+g*3)%1000 on conflict do nothing;
insert into cafe_friends select least(u(i),u(1+(i+g*11)%1000)),greatest(u(i),u(1+(i+g*11)%1000)) from s,generate_series(1,4) g on conflict do nothing;
insert into rain_scores(user_id,week,best,words,combo) select u(i),rain_week()-7*g,(random()*3000)::int,50,10 from s,generate_series(0,1) g; insert into rain_me(user_id,best) select u(i),3000 from s on conflict do nothing;
insert into client_errors(user_id,ver,page,msg,at) select u(i),'v','Main','auth trail: ["x resync front","boot app code=false sess=true"] '||g,now()-g*interval '1 day' from s,generate_series(1,20) g;
insert into state_backups(user_id,kind,since,day,data,items,carrots,cafe_coins,client_ver,hash) select user_id,'daily',current_date-g,current_date-g,data||jsonb_build_object('x',g),'{}',1,1,'s',g::text from user_state,generate_series(1,7) g;
analyze;
