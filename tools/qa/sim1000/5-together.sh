# 섞어 부르기: 앱 열기 · 공부 저장 · 카페 · 순위 · 학생 화면
D=/home/claude/pb; mkdir -p $D
H="\set id random(1,1000)
begin;
set local role authenticated;
select set_config('request.jwt.claims','{\"sub\":\"'||u(:id)||'\",\"role\":\"authenticated\"}',true);"
w(){ printf '%s\n%s\ncommit;\n' "$H" "$2" > $D/$1.sql; }
w open "select get_my_state();"
w parts "select web_parts();"
w save "select save_state_v5('{\"yoolmi-camp-day\":\"x\",\"yoolmi-tsn-msg\":\"m\",\"yoolmi-qc-LH-w1\":\"7\"}'::jsonb,'{}',(clock_timestamp()+interval '1 day')::text,1,1,'sim',random()::text);"
w words "select save_state_v5(jsonb_build_object('yoolmi-v3-GE',repeat('\"12-3\":1,',900),'yoolmi-v4box-GE',repeat('\"12-3\":[3,20830],',900)),'{}',(clock_timestamp()+interval '1 day')::text,1,0,'sim',random()::text);"
w merge "select save_state_v5(jsonb_build_object('yoolmi-v3-LH','{\"1-1\":1}','yoolmi-dia-words','[[\"x\",\"a\"]]'),'{}','2026-01-01',1,0,'sim',random()::text);"
w street "select cafe_school_street(null,null,0,10);"
w week "select cafe_school_week();"
w rain "select rain_board();"
w cafe "select cafe_add_correct(3);"
w heart "select cafe_heart_v2(u(1+(:id*7)%1000));"
w space "select my_space();"
w prog "select web_save_progress_v2('LH-1',900,2071);"
E="/usr/lib/postgresql/16/bin/pgbench -h /tmp/pg1k -p 5545 -U postgres -d sim -n"
MIX="-f $D/save.sql@50 -f $D/words.sql@12 -f $D/open.sql@10 -f $D/parts.sql@8 -f $D/merge.sql@2 -f $D/street.sql@3 -f $D/week.sql@2 -f $D/rain.sql@2 -f $D/cafe.sql@4 -f $D/heart.sql@2 -f $D/space.sql@2 -f $D/prog.sql@3"
[ -n "$RATE" ] && R="-R $RATE -L 2000"
$E -c ${C:-20} -j 2 -T ${T:-40} $R $MIX 2>&1 | python3 -c "
import sys,re
t=sys.stdin.read()
print(' '.join(re.findall(r'tps = ([\\d.]+) \\(without',t)),'tps |',' '.join(re.findall(r'number of failed.*|above the.*|ERROR.*|error.*',t)[:3]))
for n,k,l,sd in re.findall(r'SQL script \\d+: \\S+/(\\w+)\\.sql.*?- (\\d+) trans.*?average = ([\\d.]+).*?stddev = ([\\d.]+)',t,re.S): print('  ',n.ljust(7),k.rjust(6),'avg',l,'sd',sd)
" 
