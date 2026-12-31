-- old vs new give the same answer
create or replace function norm(j jsonb) returns text language sql immutable as $$select md5(j::text)$$;
do $$ declare i int; o jsonb; n jsonb; bad int:=0; c int:=0; so text; q text; off int; begin
 update profiles set role='admin' where id=u(1000); update enrollments set ends_on=current_date-5 where user_id in (select u(g) from generate_series(900,940) g); update cafe_profiles set hide_rank=true where user_id in (u(3),u(500)); delete from cafe_profiles where user_id in (u(7),u(8));
 foreach i in array array[1,3,7,500,920,1000] loop
  perform set_config('request.jwt.claims',json_build_object('sub',u(i),'role','authenticated')::text,true);
  foreach so in array array['','days','open','new','hearts'] loop foreach q in array array['','1','Café 5','%','카페'] loop foreach off in array array[0,10] loop
   o:=old_cafe_school_street(q,so,off,10); n:=cafe_school_street(q,so,off,10); c:=c+1; if o is distinct from n then bad:=bad+1; if bad<3 then raise notice 'street % % % % old % new %',i,so,q,off,left(o::text,300),left(n::text,300); end if; end if; end loop; end loop; end loop;
  o:=old_cafe_school_week(); n:=cafe_school_week(); c:=c+1; if o is distinct from n then bad:=bad+1; raise notice 'week % old % new %',i,left((o-'top')::text,300),left((n-'top')::text,300); end if;
  o:=old_rain_board(); n:=rain_board(); c:=c+1; if o is distinct from n then bad:=bad+1; raise notice 'rain %',i; end if;
 end loop;
 perform set_config('request.jwt.claims',json_build_object('sub',u(1000),'role','authenticated')::text,true);
 raise notice 'cafe checks % bad %',c,bad; end $$;
do $$ declare o jsonb; n jsonb; diff int; begin perform set_config('request.jwt.claims',json_build_object('sub',u(1000))::text,true); o:=old_admin_app_status(); n:=admin_app_status(); select count(*) into diff from jsonb_each(o) e where n->e.key is distinct from e.value; raise notice 'admin old % new % different %',(select count(*) from jsonb_object_keys(o)),(select count(*) from jsonb_object_keys(n)),diff; end $$;
-- merge fuzz
create or replace function rj(d int) returns jsonb language plpgsql volatile as $$ declare t float:=random(); begin if d<=0 or t<.35 then return case when random()<.1 then 'null'::jsonb when random()<.5 then to_jsonb((random()*4)::int) when random()<.5 then to_jsonb(chr(97+(random()*3)::int)) else to_jsonb(random()<.5) end; elsif t<.65 then return (select coalesce(jsonb_agg(rj(d-1)),'[]') from generate_series(1,(random()*4)::int)); else return (select coalesce(jsonb_object_agg(chr(97+(random()*4)::int),rj(d-1)),'{}') from generate_series(1,(random()*4)::int)); end if; end $$;
do $$ declare a jsonb;b jsonb;bad int:=0; begin for i in 1..30000 loop a:=rj(4);b:=rj(4); if old_hl_merge_json(a,b) is distinct from hl_merge_json(a,b) then bad:=bad+1; if bad<4 then raise notice 'a % b % old % new %',a,b,old_hl_merge_json(a,b),hl_merge_json(a,b); end if; end if; end loop; raise notice 'merge fuzz 30000 bad %',bad; end $$;
-- heart counter
do $$ declare bad int; begin insert into cafe_heart_pairs values(u(1),u(2),1,current_date) on conflict(from_id,to_id) do update set n=cafe_heart_pairs.n+1; delete from cafe_heart_pairs where from_id=u(1) and last_day>current_date-30; select count(*) into bad from (select to_id,sum(n) c from cafe_heart_pairs group by 1) h full join cafe_heart_count k on k.user_id=h.to_id where coalesce(h.c,0)<>coalesce(k.n,0); raise notice 'heart counter wrong %',bad; delete from auth.users where id=u(999); raise notice 'delete student ok'; end $$;
