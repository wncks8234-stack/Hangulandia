# 하트 표를 바꾸기 전과 뒤의 답이 같은지. 1-db.sh로 만든 서버 사본(하트 옮기기 전)에서: bash 7-hearts.sh
P="psql -h /tmp/pg1k -p 5545 -U postgres -d sim -v ON_ERROR_STOP=1 -q"; cd "$(dirname "$0")/../../.."
$P <<'S'
create or replace function u(i int) returns uuid language sql immutable as $$ select md5('u'||i)::uuid $$;
insert into auth.users(id) select u(i) from generate_series(1,40) i on conflict do nothing;
insert into profiles(id,nickname) select u(i),'n'||i from generate_series(1,40) i on conflict (id) do update set nickname=excluded.nickname;
insert into enrollments(user_id,class_code,status,ends_on) select u(i),(array['LH','SS','GE'])[1+i%3],'active',current_date+60 from generate_series(1,40) i on conflict do nothing;
insert into cafe_profiles(user_id,cafe_name,look) select u(i),'Café '||i,jsonb_build_object('exp',i%3,'days',i) from generate_series(1,40) i on conflict do nothing;
insert into cafe_friends(a,b) select least(u(i),u(j)),greatest(u(i),u(j)) from generate_series(1,40) i,generate_series(1,40) j where i<j and (i*j)%4=0 on conflict do nothing;
insert into cafe_hearts select u(i),u(j),kst_today()-g from generate_series(1,40) i,generate_series(1,40) j,generate_series(0,20) g where i<>j and (i*7+j*3+g)%5=0 on conflict do nothing;
create table if not exists ans(k text,i int,f text,r jsonb);truncate ans;
create or replace function ask(p_k text) returns void language plpgsql as $$ declare i int; f text; r jsonb; begin
 for i in 1..40 loop perform set_config('request.jwt.claims',json_build_object('sub',u(i),'role','authenticated')::text,true); perform set_config('request.jwt.claim.sub',u(i)::text,true);
  foreach f in array array['cafe_friend_list()','cafe_class_street()','cafe_class_street_v2()',$q$cafe_class_street_v3('','hearts',0,20)$q$,$q$cafe_school_street('','hearts',0,20)$q$,'cafe_school_regulars()','cafe_class_regulars()',format('cafe_visit(u(%s))',1+(i+3)%40),format('cafe_visit_v2(u(%s))',1+(i+7)%40)] loop
   execute 'select '||f into r; insert into ans values(p_k,i,f,r#-'{code}'); end loop; end loop; end $$;
begin; select ask('old'); commit;
S
$P -1 -f supabase/migrations/20261231000001_heart_pairs.sql
$P -At <<'S'
begin; select ask('new'); commit;
-- 점수가 같은 단골의 차례는 정해져 있지 않으므로 목록은 id 차례로 견줌
create or replace function srt(j jsonb) returns jsonb language sql immutable as $$ select case when jsonb_typeof(j)='array' then (select jsonb_agg(x order by x->>'id') from jsonb_array_elements(j) x) else j end $$;
select '답',count(*),'다름',count(*) filter (where (a.r||jsonb_build_object('cafes',srt(a.r->'cafes'))) is distinct from (b.r||jsonb_build_object('cafes',srt(b.r->'cafes')))),'하트 있는 답',count(*) filter(where a.r::text ~ '"hearts": [1-9]') from ans a join ans b using(i,f) where a.k='old' and b.k='new';
select a.f,count(*) from ans a join ans b using(i,f) where a.k='old' and b.k='new' and (a.r||jsonb_build_object('cafes',srt(a.r->'cafes'))) is distinct from (b.r||jsonb_build_object('cafes',srt(b.r->'cafes'))) group by 1;
select '줄',count(*),'하트',sum(n),'셈 틀림',(select count(*) from (select to_id,sum(n) s from cafe_heart_pairs group by 1) x left join cafe_heart_count c on c.user_id=x.to_id where c.n is distinct from x.s) from cafe_heart_pairs;
-- 하루 한 번: 두 번 보내도 하나, 다음 날은 하나 더
begin; select set_config('request.jwt.claims',json_build_object('sub',u(1),'role','authenticated')::text,true)<>'',set_config('request.jwt.claim.sub',u(1)::text,true)<>'';
update cafe_heart_pairs set last_day=kst_today()-1 where from_id=u(1) and to_id=u(4); select '보내기 전',n from cafe_heart_count where user_id=u(4);
select cafe_heart_v2(u(4)); select cafe_heart_v2(u(4)); select cafe_heart(u(4)); select '새 사람',cafe_heart_v2(u(2)); delete from profiles where id=u(3); 
select '지운 뒤 셈 틀림',count(*) from (select to_id,sum(n) s from cafe_heart_pairs group by 1) x left join cafe_heart_count c on c.user_id=x.to_id where c.n is distinct from x.s; select reset_my_app_data()->>'ok','남은 내 하트',(select count(*) from cafe_heart_pairs where u(1) in(from_id,to_id)); rollback;
S
