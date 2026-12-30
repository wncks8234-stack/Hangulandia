import subprocess,sys,re
P=['psql','-h','/tmp/pg1k','-p','5545','-U','postgres','-d','sim','-At','-q']
calls=[('get_my_state()',''),('save small',"save_state_v5('{\"yoolmi-camp-day\":\"x\",\"yoolmi-v4day-GE\":\"abc\",\"yoolmi-tsn-msg\":\"m\"}'::jsonb,'{}',(select clock_timestamp()::text),1,0,'s','op'||random()::text)"),
('save words',"save_state_v5((select jsonb_build_object('yoolmi-v3-GE',data->'yoolmi-v3-GE','yoolmi-v4box-GE',data->'yoolmi-v4box-GE','yoolmi-dia-words',data->'yoolmi-dia-words') from user_state where user_id=u(500)),'{}',(select clock_timestamp()::text),1,0,'s','op'||random()::text)"),
('save conflict(2 phones)',"save_state_v5((select jsonb_build_object('yoolmi-v3-GE',data->>'yoolmi-v3-GE','yoolmi-v4box-GE',data->>'yoolmi-v4box-GE','yoolmi-dia-words',replace(data->>'yoolmi-dia-words','\"n\"','\"m\"')) from user_state where user_id=u(500)),'{}','2026-01-01',1,0,'s','op'||random()::text)"),
('web_parts()',''),('my_space()',''),('levelup_state()',''),('my_level_badges()',''),('my_app_progress()',''),
('cafe_school_street',"cafe_school_street(null,null,0,10)"),('cafe_school_week()',''),('cafe_school_regulars()',''),('cafe_friend_list()',''),('cafe_visit_v2','cafe_visit_v2(u(77))'),('cafe_add_correct','cafe_add_correct(3)'),('rain_board()',''),
('web_save_progress_v2',"web_save_progress_v2('LH-1',900,2071)"),('log_client_error',"log_client_error('v','p','m')")]
adm=[('admin_students',"admin_students('')"),('admin_app_status()',''),('admin_ops_status_v2()',''),('hl_backup_daily()','')]
def run(name,c,uid,role):
    c=c or name
    q=f"set role {role}; select set_config('request.jwt.claims','{{\"sub\":\"'||u({uid})||'\",\"role\":\"authenticated\"}}',false);"
    if role=='postgres': q=q.replace('set role postgres;','')
    pre=q+"\\timing on\n"
    t=[];ln=0
    out=subprocess.run(P,input=pre+(f"select length(public.{c.strip()}::text);\n"*4),capture_output=True,text=True)
    t=[float(x) for x in re.findall(r'Time: ([\d.]+)',out.stdout)]
    sz=re.findall(r'^(\d+)$',out.stdout,re.M)
    print(f"{name:26s} local {min(t) if t else -1:8.1f} ms  live~ {3.4*(min(t) if t else -1):8.0f} ms  size {sz[-1] if sz else '-'} {out.stderr.strip()[:140]}")
for n,c in calls: run(n,c,500,'authenticated')
subprocess.run(P,input="update profiles set role='admin' where id=u(1000)",text=True)
for n,c in adm: run(n,c,1000,'postgres')
