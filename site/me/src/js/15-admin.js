/* ---------- 관리자 화면 (2026-12-22 율미 결정: 관리자 계정만 버튼이 보이고, 학생을 관리) ---------- */
var AD={q:'',list:null,busy:false,sel:null,log:null,lv:null,err:'',close:null,tab:'ops',pay:null};
var LVS=['LH','SS','GE'];
function adDate(iso){if(!iso)return '';var d=new Date(iso);return d.getFullYear()+'.'+(d.getMonth()+1)+'.'+d.getDate();}
function adKDate(iso){var d=new Date(new Date(iso).getTime()+9*3600000);return localISO(d);}
function adOpen(x,l){var v=x.levels&&x.levels[l];return !!(v&&v.ends_at&&new Date(v.ends_at)>new Date());}
function adEnd(x,l){var v=x.levels[l];return new Date(v.ends_at).getFullYear()>=2090?'무기한':adDate(v.ends_at)+'까지';}
/* 2026-12-26 율미: 학생마다 앱 상태 한 줄. 마지막 날은 앱이 날마다 남기는 날짜 기준(홈페이지 접속은 안 셈). 못 불러오면 줄을 숨겨요 */
function adAppLoad(){rpc('admin_app_status',{}).then(function(r){AD.app=r||{};if(/^#\/?admin/.test(location.hash)&&AD.tab==='st')route();}).catch(function(){AD.app=null;});}
function adApp(x){
  if(!AD.app)return '';
  var a=AD.app[x.id];if(!a)return '<span class="ada">앱 · 아직 시작 안 함</span>';
  var n=a.ago;
  var w=a.lv?lvName(a.lv)+' 챕터 '+a.ch:lvName(a.fin)+' 마침';
  return '<span class="ada">앱 · '+w+' · '+(n==null?'막 시작했어요':n>=7?'<b>'+n+'일째 안 들어옴</b>':n===0?'오늘 접속':n===1?'어제 접속':n+'일 전 접속')+'</span>';
}
function adLoad(){adAppLoad();AD.busy=true;AD.err='';rpc('admin_students',{p_q:AD.q||null}).then(function(r){AD.list=r||[];AD.busy=false;if(/^#\/?admin/.test(location.hash))route();}).catch(function(e){AD.busy=false;AD.err=String(e&&e.message||e);if(/^#\/?admin/.test(location.hash))route();});}
/* 2026-12-26 율미: 앱 기록 사본(7일)으로 되돌리기 + 그 학생이 겪은 오류 */
function adRescue(id){AD.bk=null;AD.er=null;AD.bkq=null;
  rpc('admin_backup_list',{p_user:id}).then(function(r){if(AD.sel!==id)return;AD.bk=r||{};if(/^#\/?admin/.test(location.hash))route();}).catch(function(){AD.bk={err:1};if(AD.sel===id)route();});
  rpc('admin_student_errors',{p_user:id}).then(function(r){if(AD.sel!==id)return;AD.er=r||[];if(/^#\/?admin/.test(location.hash))route();}).catch(function(){AD.er=[];});}
function adWhere(o){return (o.lv?lvName(o.lv)+' 챕터 '+o.ch:o.fin?lvName(o.fin)+' 마침':'기록 없음')+' · 책 '+(o.books||0)+'권 · 당근 '+(o.carrots||0);}
function adErrKo(m){return /failed to fetch|load failed|networkerror|\[offline\]/i.test(m)?'인터넷이 끊겼어요':/jwt|token|not signed in/i.test(m)?'로그인이 풀렸어요':/quota|too large/i.test(m)?'폰 저장 공간이나 기록이 꽉 찼어요':'앱 오류';}
function adRescueBox(x){
  var h='<h3>앱 기록 되돌리기</h3>',b=AD.bk;
  if(!b)h+='<p class="sm">불러오는 중…</p>';
  else if(b.err)h+='<p class="sm">불러오지 못했어요. 새로고침해 주세요.</p>';
  else{
    h+='<p class="sm">'+(b.now?'지금: '+adWhere(b.now)+(b.now.ver?' · 앱 '+esc(String(b.now.ver).split('-')[0]):''):'앱을 아직 시작하지 않았어요.')+'</p>';
    if((b.list||[]).length)h+='<ul class="adg adbk">'+b.list.map(function(o){var d=adDate(o.at),q=AD.bkq===o.id,
      nm=o.kind==='before'?adDate(o.at)+' '+new Date(o.at).toLocaleTimeString('ko',{hour:'2-digit',minute:'2-digit'})+' · 바뀌기 바로 전':adDate(o.day+'T12:00:00+09:00');
      return '<li><span>'+nm+'</span>'+adWhere(o)+(q?'<button class="chip adx" data-adbk="'+o.id+'" data-go="1">정말 되돌릴까요?</button>':'<button class="lk" data-adbk="'+o.id+'">이 기록으로</button>')+'</li>';}).join('')+'</ul>'+
      '<p class="sm">공부 기록, 당근, 산 물건이 그날로 돌아가요. 지금 기록도 남겨 둬서 다시 취소할 수 있어요. 학생은 앱을 껐다가 켜면 보여요.</p>';
    else if(b.now)h+='<p class="sm">사본이 아직 없어요. 매일 새벽 4시쯤 만들고 7일 동안 둬요.</p>';
  }
  h+='<h3>이 학생이 겪은 오류</h3>';
  if(AD.er===null||AD.er===undefined)h+='<p class="sm">불러오는 중…</p>';
  else if(!AD.er.length)h+='<p class="sm">최근 30일 동안 없어요.</p>';
  else h+='<ul class="adg">'+AD.er.map(function(e){return '<li><span>'+adDate(e.last)+'</span><div class="ader">'+adErrKo(e.msg)+' · '+e.n+'번 · '+(e.web?'홈페이지':'앱')+'<i>'+esc(e.msg)+'</i></div></li>';}).join('')+'</ul>';
  return h;
}
function adLog(id){adRescue(id);AD.lv=null;rpc('admin_level_info',{p_user:id}).then(function(r){AD.lv=r||{};if(AD.sel===id&&/^#\/?admin/.test(location.hash))route();}).catch(function(){AD.lv={err:1};});AD.log=null;rpc('admin_student_log',{p_user:id}).then(function(r){AD.log=r||[];if(AD.sel===id&&/^#\/?admin/.test(location.hash))route();}).catch(function(){AD.log=[];});}
var ADACT={set_access:'이용 기간',grant_package:'패키지 열기',adjust_carrots:'당근',adjust_cafe_coins:'카페 코인',set_enrollment:'앱 수강',self_reset:'학생이 기록 초기화',app_reset:'학생이 앱 기록 지움',state_restore:'공부 기록 되돌림',bulk_extend:'한 번에 늘리기',free_extend:'무료 연장',notice:'공지',paddle_paid:'Paddle 결제',paddle_blocked:'막힌 결제',unlock_level:'레벨 열기',paddle_refund:'Paddle 환불',paddle_gift:'Paddle 선물'};
function adLogTxt(g){var d=g.detail||{},s=ADACT[g.action]||g.action;
  if(g.action==='set_access')s+=' · '+lvName(d.level)+' '+(d.close?'닫음':(d.ends+'까지'));
  else if(g.action==='adjust_carrots'||g.action==='adjust_cafe_coins')s+=' '+(d.delta>0?'+':'')+d.delta+(d.note?' · '+d.note:'');
  else if(g.action==='state_restore')s+=' · '+(d.kind==='before'?'바뀌기 전 기록으로':d.day+' 기록으로');
  else if(g.action==='bulk_extend')s+=' · '+lvName(d.level)+' +'+d.days+'일'+(d.note?' · '+d.note:'');
  else if(d.level)s+=' · '+lvName(d.level);
  return s;}
function vAdmin(){
  if(!S.admin)return shell('admin','<h1 class="hi hand">관리자 화면</h1><p class="prose">관리자 계정만 들어올 수 있어요.</p>');
  if(AD.list===null&&!AD.busy&&!AD.err)adLoad();
  var tabs='<div class="adtab" role="tablist"><button role="tab" data-adtab="ops" aria-selected="'+(AD.tab==='ops')+'">운영 현황</button><button role="tab" data-adtab="of" aria-selected="'+(AD.tab==='of')+'">오피스</button><button role="tab" data-adtab="st" aria-selected="'+(AD.tab==='st')+'">학생</button><button role="tab" data-adtab="pay" aria-selected="'+(AD.tab==='pay')+'">결제 구조</button><button role="tab" data-adtab="hm" aria-selected="'+(AD.tab==='hm')+'">홈 글</button><button role="tab" data-adtab="lp" aria-selected="'+(AD.tab==='lp')+'">강의 조각</button></div>';
  if(AD.tab==='ops')return shell('admin','<h1 class="hi hand">관리자 화면</h1>'+tabs+vAdOps());
  if(AD.tab==='of')return shell('admin','<h1 class="hi hand">관리자 화면</h1>'+tabs+vAdOffice());
  if(AD.tab==='hm')return shell('admin','<h1 class="hi hand">관리자 화면</h1>'+tabs+vAdHome());
  if(AD.tab==='lp')return shell('admin','<h1 class="hi hand">관리자 화면</h1>'+tabs+vAdParts());
  if(AD.tab==='pay')return shell('admin','<h1 class="hi hand">관리자 화면</h1>'+tabs+vAdPay());
  var L=AD.list||[],paid=L.filter(function(x){return !x.staff&&LVS.some(function(l){return adOpen(x,l);});}).length;
  var h='<h1 class="hi hand">관리자 화면</h1>'+tabs+'<p class="sm" style="margin:0 0 16px">학생 '+L.length+'명 · 이용 중 '+paid+'명 (운영자 계정 빼고)</p>'+
   '<form class="adq" data-adq><input type="search" name="q" value="'+esc(AD.q)+'" placeholder="이메일이나 이름으로 찾기" aria-label="학생 찾기"><button class="pill ghost" type="submit">찾기</button></form>'+
   (AD.err?'<p class="err">불러오지 못했어요. 새로고침해 주세요.</p>':'')+(AD.busy&&!AD.list?'<p class="sm">불러오는 중…</p>':'');
  h+='<ul class="adl">'+L.map(function(x){var on=AD.sel===x.id;
    var chips=LVS.map(function(l){var o=adOpen(x,l);return '<span class="adc'+(o?' on':'')+'"'+(o?' style="background:'+LV[l].c+'"':'')+'>'+lvName(l)+(o?' · '+adEnd(x,l):'')+'</span>';}).join('');
    var row='<li class="'+(on?'sel':'')+'"><button class="adr" data-ads="'+x.id+'" aria-expanded="'+on+'"><span class="adn"><b>'+esc(x.name||String(x.email||'').split('@')[0])+(x.role==='admin'?' <em class="adb">관리자</em>':'')+'</b><small>'+esc(x.email||'')+'</small></span>'+
      '<span class="adcs">'+chips+adApp(x)+'</span><span class="adm"><small>가입 '+adDate(x.joined)+'</small><small>최근 '+(x.last_seen?adDate(x.last_seen):'-')+'</small></span></button>';
    if(on)row+=adDetail(x);
    return row+'</li>';}).join('')+'</ul>';
  if(AD.list&&!L.length)h+='<p class="sm">찾는 학생이 없어요.</p>';
  return shell('admin',h);
}

/* 관리자 오피스 (2026-12-23 v2) — 방 4개: 회의실 mt · 반장 ym(2026-12-30 이름 바꿈, 옛 이름 율미) · 토순이 ts · 고양이 ct. 그림: ChatGPT, site/me/img/rm-*.webp, ym/ts/ct-1~4.webp
   큰 화면 = 지금 보는 방, 아래 줄 = 다른 방(줌 회의처럼), 누르면 그 방이 커져요. 보고는 서버 agent_reports(관리자만). */
var OF={room:'mt',say:'',meet:false,rep:null,busy:false};
var OFW=1202,OFH=798;
var OFA={ym:{n:'반장',job:'학생 경험',c:'#F6C9A0',img:'ym',s:0.30,w:398},ts:{n:'토순이',job:'서버 · 앱',c:'#BFE3C8',img:'ts',s:0.30,w:335},ct:{n:'고양이',job:'디자인',c:'#D9CBF0',img:'ct',s:0.30,w:363}};
var OFR={mt:{n:'회의실',bd:[60.7,13.2,18.8,18.6]},ym:{n:'반장 방',bd:[66.6,16.3,17,15.7]},ts:{n:'토순이 서버실',bd:[67.4,14.8,17.2,15.5]},ct:{n:'고양이 디자인실',bd:[66.6,15.8,17.5,15.7]}};
var OFK={ym:'yoolmi',ts:'tosuni',ct:'cat'};
function ofPos(cx,by,w){return 'left:'+((cx-w/2)/OFW*100).toFixed(2)+'%;bottom:'+((OFH-by)/OFH*100).toFixed(2)+'%;width:'+(w/OFW*100).toFixed(2)+'%';}
/* ---------- 2026-12-24 율미: 관리자 '운영 현황' (Gemini · ChatGPT 토론 반영) ----------
   빨강 = 바로 처리(돈 · 학생이 못 봄), 노랑 = 오늘 확인, 초록 = 정상, 회색 = 확인이 안 됨.
   복구 버튼은 서버 함수 admin-repair가 Paddle에 직접 물어본 뒤 처리해요. 사장님은 누르기만. */
var OPS={d:null,busy:0,err:0,fix:{},res:''};
var OPSDEMO={at:new Date().toISOString(),level:'red',lights:[
  {lv:'red',key:'pay_open',n:1,text:'결제는 됐는데 강의가 안 열린 학생이 1명 있어요',todo:'학생 옆 \'수강권 복구\'를 눌러요',items:[{txn:'txn_01demo0000000000000001',name:'Valeria',why:'no_ticket',at:new Date(Date.now()-36e5).toISOString(),env:'live'}]},
  {lv:'yellow',key:'app_errors',n:4,text:'앱에서 최근 24시간 오류가 4번 났어요 (학생 2명)',todo:'한두 명이면 인터넷 끊김일 수 있어요. 같은 오류가 늘어나면 Claude에게 보여 줘요',items:[{msg:'save_state_v5: TypeError: Failed to fetch',n:3,u:2}]},
  {lv:'yellow',key:'no_video',n:19,text:'영상이 아직 없는 강의가 19개예요',todo:'영상을 올리고 강의에 연결해요'},
  ],
  month:[{cur:'USD',sum:30,n:4},{cur:'MXN',sum:100,n:1}],pays:{ok:5,blocked:1,refunds:0},students:5,
  ending:[{name:'Sofía',level:'LH',ends_at:new Date(Date.now()+2*864e5).toISOString()}],videos:{done:1,all:20},keys:{bunny:false,paddle:false}};
function opsLoad(){if(OPS.busy)return;OPS.busy=1;OPS.err=0;(DEMO?Promise.resolve(OPSDEMO):rpc('admin_ops_status_v2',{})).then(function(r){OPS.d=r;OPS.busy=0;if(/^#\/?admin/.test(location.hash)&&AD.tab==='ops')route();}).catch(function(){OPS.busy=0;OPS.err=1;OPS.d={};if(/^#\/?admin/.test(location.hash)&&AD.tab==='ops')route();});}
var OPSWORD={red:'바로 처리할 일이 있어요',yellow:'오늘 확인할 일이 있어요',green:'모두 정상이에요',grey:'확인이 안 되는 곳이 있어요'};
var OPSWHY={no_ticket:'결제표 없음',unknown_price:'모르는 가격',no_user:'계정 없음',bad_email:'선물 메일 이상',price_mismatch:'가격 다름'};
function opsMoney(m){if(!m||!m.length)return '0';return m.map(function(x){return (x.cur==='USD'?'US$':x.cur+' ')+(+x.sum).toLocaleString('ko',{maximumFractionDigits:2});}).join(' · ');}
function vAdOps(){
  if(OPS.d===null&&!OPS.busy)opsLoad();
  var d=OPS.d;if(!d)return '<p class="sm">불러오는 중…</p>';
  if(OPS.err||!d.level)return '<div class="ops-now"><i class="ops-dot grey"></i><b>'+OPSWORD.grey+'</b></div><p class="ops-ok">운영 현황을 불러오지 못했어요. 인터넷을 확인하고 <button class="lk" data-act="opsre">다시 확인</button>을 눌러요. 계속 안 되면 안내서 1번을 봐요.</p>'+opsGuide();
  var L=d.lights||[],at=new Date(d.at);
  var h='<div class="ops-now"><i class="ops-dot '+d.level+'"></i><b>'+OPSWORD[d.level]+'</b><small>'+at.toLocaleTimeString('ko',{hour:'2-digit',minute:'2-digit'})+' 확인 · </small><button class="lk" data-act="opsre">다시 확인</button></div>';
  var p=d.pays||{},v=d.videos||{};
  h+='<div class="ops-num"><div><small>이번 달 매출</small><b>'+opsMoney(d.month)+'</b><em>환불 뺀 금액 · Paddle 수수료 빼기 전</em></div>'+
    '<div><small>최근 30일 결제</small><b>'+(p.ok||0)+'건</b><em>막힘 '+(p.blocked||0)+' · 환불 '+(p.refunds||0)+'</em></div>'+
    '<div><small>지금 공부 중인 학생</small><b>'+(d.students||0)+'명</b><em>3일 안에 끝남 '+((d.ending||[]).length)+'명</em></div>'+
    '<div><small>강의 영상</small><b>'+(v.done||0)+' / '+(v.all||20)+'</b><em>연결된 영상 수</em></div></div>';
  h+=opsFlow(d)+'<h2 class="adh">할 일</h2>';
  var ord={red:0,grey:1,yellow:2};L=L.slice().sort(function(a,b){return ord[a.lv]-ord[b.lv];});
  if(!L.length)h+='<p class="ops-ok">할 일이 없어요. 결제 · 환불 · 영상이 모두 정상이에요.</p>';
  else h+='<ul class="ops-l">'+L.map(function(x){
    var it='';
    if(x.key==='pay_open'||x.key==='refund_open')it='<ul class="ops-it">'+(x.items||[]).slice(0,8).map(function(i){var f=OPS.fix[i.txn];
      return '<li><b>'+esc(i.name||'학생')+'</b><span>'+adDate(i.at)+(i.why?' · '+esc(OPSWHY[i.why]||i.why):'')+(i.env==='sandbox'?' · 테스트':'')+'</span>'+
        '<button data-act="opsfix" data-txn="'+esc(i.txn)+'" data-do="'+(x.key==='pay_open'?'grant':'revoke')+'"'+(f==='busy'?' disabled':'')+'>'+(f==='busy'?'확인 중…':x.key==='pay_open'?'수강권 복구':'수강권 회수')+'</button></li>';}).join('')+'</ul>';
    if(x.key==='no_video')it='';
    if(x.key==='app_errors')it='<ul class="ops-it">'+(x.items||[]).map(function(i){return '<li><b>'+i.n+'번 · '+i.u+'명</b><span>'+adErrKo(i.msg)+' · '+esc(i.msg)+'</span></li>';}).join('')+'</ul>';
    if(x.key==='web_errors')it='<ul class="ops-it">'+(x.items||[]).map(function(i){return '<li><b>'+i.n+'번 · '+i.u+'명</b><span>'+esc(i.msg)+'</span></li>';}).join('')+'</ul>';
    return '<li><i class="ops-dot '+x.lv+'"></i><div><p>'+esc(x.text)+'</p><p>'+esc(x.todo)+'</p>'+it+'</div></li>';}).join('')+'</ul>';
  h+=opsRescue(d);
  if((d.ending||[]).length)h+='<h2 class="adh">3일 안에 끝나는 학생</h2><ul class="adg">'+d.ending.map(function(e){return '<li><span>'+adDate(e.ends_at)+'</span>'+esc(e.name||'학생')+' · '+lvName(e.level)+'<small>학생 화면에 무료 연장 안내가 떠요</small></li>';}).join('')+'</ul>';
  h+='<h2 class="adh">결제 번호로 직접 확인</h2><p class="sm" style="margin:0">학생이 "결제했는데 안 열려요"라고 하면, Paddle 영수증의 결제 번호(txn_로 시작)를 넣고 확인을 눌러요. 확인은 아무것도 바꾸지 않아요.</p>'+
    '<div class="ops-fix"><input id="opsTxn" placeholder="txn_01…" autocomplete="off" spellcheck="false"><button data-act="opsfix" data-do="check">확인</button></div>'+(OPS.res?'<p class="ops-res">'+OPS.res+'</p>':'');
  var k=d.keys||{};
  h+='<h2 class="adh">준비 상태</h2><ul class="adg"><li><span>Bunny 재생 키</span>'+(k.bunny?'넣음':'아직 없음 · 안내서 3번')+'</li><li><span>Paddle API 키</span>'+(k.paddle?'넣음':'아직 없음 · 복구 버튼이 아직 작동하지 않아요 · 안내서 5번')+'</li><li><span>빨간불 메일</span>아직 없음 · 메일 서비스 가입 뒤 켜요</li></ul>';
  return h+opsGuide();
}
/* 2026-12-24 밤 율미: 운영 흐름 한눈에 보기. 학생이 들어와서 다음 레벨까지 가는 길을 8칸으로, 칸마다 지금 불 색깔.
   불은 admin_ops_status의 lights(key)로 정해요. 토순이도 같은 8칸 이름으로 점검해요(tools/agents/tosuni.md). */
var OPSFLOW=[
 {k:'tour',t:'둘러보기',s:'무료 씨앗 1강 · 교재 6쪽',w:'자동'},
 {k:'pay',t:'결제',s:'Paddle 결제 → 결제 알림',w:'자동',keys:['webhook_quiet']},
 {k:'open',t:'강의 열림',s:'결제 확인되면 레벨이 열려요',w:'자동 · 막히면 복구 버튼',keys:['pay_open']},
 {k:'play',t:'강의 보기',s:'영상 · 교재 · 앱',w:'영상 올리기는 사장님',keys:['bunny_key','no_video','web_errors']},
 {k:'track',t:'진도 기록',s:'본 시간 · 진도 · 재생 기기',w:'자동'},
 {k:'refund',t:'14일 환불',s:'본 시간 50분 이하면 전액',w:'Paddle · 막히면 회수 버튼',keys:['refund_open','refund_over']},
 {k:'end',t:'기간 끝',s:'7일 전 무료 연장 · 3일 전 안내',w:'자동',keys:['ending']},
 {k:'next',t:'다음 레벨',s:'시험 합격 → 다음 레벨',w:'자동',keys:[]}];
function opsFlow(d){
  var L=d.lights||[],rank={green:0,yellow:1,grey:2,red:3};
  var nodes=OPSFLOW.map(function(n,i){
    var lv='green',why='';
    (n.keys||[]).forEach(function(k){
      if(k==='ending'){if((d.ending||[]).length&&rank[lv]<1){lv='yellow';why=(d.ending.length)+'명 3일 안에 끝나요';}return;}
      L.forEach(function(x){if(x.key===k&&rank[x.lv]>rank[lv]){lv=x.lv;why=x.text;}});});
    return '<li class="ofl-n '+lv+'"><span class="ofl-i">'+(i+1)+'</span><b><i class="ops-dot '+lv+'"></i>'+esc(n.t)+'</b><small>'+esc(n.s)+'</small><em>'+esc(why||({green:'정상',yellow:'',grey:'',red:''})[lv]||'')+'</em><u>'+esc(n.w)+'</u></li>';}).join('');
  return '<h2 class="adh">운영 흐름 한눈에</h2><p class="sm" style="margin:0 0 4px">학생이 들어와서 다음 레벨까지 가는 길이에요. 칸 색이 지금 상태예요. 토순이도 이 8칸 순서로 점검해요.</p><ol class="ofl">'+nodes+'</ol>';
}
/* 2026-12-26 율미: 문제가 생겼을 때 — 공지 띄우기 · 이용 기간 한 번에 늘리기 */
var RS={ko:null,es:null,days:'2',lv:'',note:'',cnt:null,batch:'',msg:'',busy:0};
var RSN=[['연결이 느려요','지금 연결이 느릴 수 있어요. 고치고 있어요. 공부 기록은 안전해요.','La conexión puede estar lenta. Ya lo estamos arreglando. Tu progreso está a salvo.'],
  ['강의가 안 나와요','지금 강의 영상이 안 나올 수 있어요. 고치고 있어요. 교재와 앱은 쓸 수 있어요.','Puede que los videos no carguen. Ya lo estamos arreglando. El material y la app funcionan.'],
  ['로그인이 안 돼요','지금 로그인이 안 될 수 있어요. 고치고 있어요. 조금 뒤에 다시 와 주세요.','Puede que no puedas entrar. Ya lo estamos arreglando. Vuelve en un rato, por favor.'],
  ['해결됐어요','문제가 해결됐어요. 기다려 줘서 고마워요!','¡Problema resuelto! Gracias por tu paciencia.']];
function opsRescue(d){
  var n=d.notice||{},on=n.on===true,ko=RS.ko===null?(on?n.ko:''):RS.ko,es=RS.es===null?(on?n.es:''):RS.es;
  var h='<h2 class="adh">공지 띄우기</h2><p class="sm" style="margin:0">앱과 학생 공간 맨 위에 한 줄로 보여요. 켜고 끄면 5분 안에 바뀌어요.</p>';
  if(on)h+='<div class="rs-on"><i class="ops-dot yellow"></i><p><b>지금 보이는 공지</b>'+esc(n.ko)+'<br>'+esc(n.es)+'</p><button class="chip" data-act="rsoff">공지 끄기</button></div>';
  h+='<div class="rs-q">'+RSN.map(function(q,i){return '<button class="lk" data-act="rspick" data-i="'+i+'">'+q[0]+'</button>';}).join('')+'</div>'+
    '<form class="rs-f" data-rsn><input name="ko" maxlength="120" value="'+esc(ko||'')+'" placeholder="한국어" aria-label="공지 한국어"><input name="es" maxlength="160" lang="es" value="'+esc(es||'')+'" placeholder="Español" aria-label="공지 스페인어"><button class="chip" type="submit">'+(on?'이 글로 바꾸기':'공지 켜기')+'</button></form>';
  h+='<h2 class="adh">이용 기간 한 번에 늘리기</h2><p class="sm" style="margin:0">오류로 며칠 못 쓴 학생들에게 날짜를 더해 줘요. 지금 이용 중인 학생만이고, 되돌리려면 한 명씩 고쳐야 해요.</p>'+
    '<form class="rs-f rs-d" data-rsx><label><input name="days" type="number" min="1" max="14" value="'+esc(RS.days)+'" aria-label="며칠">일</label><select name="lv" aria-label="레벨">'+[['','모든 레벨'],['LH','씨앗만'],['SS','새싹만'],['GE','꽃잎만']].map(function(o){return '<option value="'+o[0]+'"'+(RS.lv===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select><input name="note" maxlength="120" value="'+esc(RS.note)+'" placeholder="이유 (예: 12월 26일 영상 오류)" aria-label="이유"><button class="chip" type="submit">몇 명인지 보기</button></form>';
  if(RS.cnt!==null)h+=RS.cnt.students?'<div class="rs-on"><p><b>학생 '+RS.cnt.students+'명 · 이용권 '+RS.cnt.n+'개에 '+esc(RS.days)+'일을 더해요</b></p><button class="chip adx" data-act="rsgo"'+(RS.busy?' disabled':'')+'>'+(RS.busy?'늘리는 중…':'늘리기')+'</button></div>':'<p class="ops-res">지금 이용 중인 학생이 없어요.</p>';
  if(RS.msg)h+='<p class="ops-res">'+esc(RS.msg)+'</p>';
  return h;
}
function rsNotice(on,ko,es){
  rpc('admin_notice_set',{p_on:on,p_ko:ko||null,p_es:es||null}).then(function(r){
    if(!r||!r.ok){toast(r&&r.why==='empty'?'한국어와 스페인어를 모두 써 주세요':'너무 길어요. 조금 줄여 주세요');return;}
    RS.ko=RS.es=null;if(OPS.d)OPS.d.notice=r.notice;toast(on?'공지를 켰어요':'공지를 껐어요');route();ylNotice(1);}).catch(function(){toast(t('netErr'));});}
function rsExtend(go){
  if(RS.busy)return;RS.busy=1;RS.msg='';
  rpc('admin_extend_all',{p_days:+RS.days,p_level:RS.lv||null,p_note:RS.note||null,p_batch:RS.batch,p_apply:!!go}).then(function(r){RS.busy=0;
    if(!r||!r.ok){RS.cnt=null;RS.msg=({days:'1일에서 14일까지만 돼요.',note:'이유를 적어 주세요.',already:'이미 늘렸어요. 두 번 더해지지 않았어요.'})[r&&r.why]||'처리하지 못했어요.';route();return;}
    if(!go){RS.cnt=r;route();return;}
    RS.cnt=null;RS.msg='학생 '+r.students+'명에게 '+RS.days+'일을 더했어요. 학생마다 변경 기록에 남았어요.';RS.note='';AD.list=null;OPS.d=null;route();
  }).catch(function(){RS.busy=0;RS.msg='연결이 끊겼어요. 학생 한 명의 끝나는 날을 확인한 뒤, 안 늘었으면 \'늘리기\'를 다시 눌러요. 두 번 더해지지 않아요.';route();});}
function opsGuide(){
  var G=[
   ['1. 운영 현황이 안 열려요','인터넷을 확인하고 새로고침해요.','그래도 안 되면 supabase.com에 들어가 프로젝트가 멈춤(Paused)인지 봐요. 멈췄으면 Restore를 눌러요.','그래도 안 되면 Claude에게 "운영 현황이 안 열려"라고 말해요.'],
   ['2. 빨강: 결제는 됐는데 강의가 안 열림','학생 이름 옆 \'수강권 복구\'를 눌러요.','서버가 Paddle에 결제를 다시 확인하고, 맞으면 열어 줘요. 아니면 이유가 나와요.','학생에게: "Ya está abierto. Gracias por avisar." 라고 보내요.'],
   ['3. 빨강: 영상 재생 키가 없음','Bunny에서 Stream → 라이브러리 → API 화면의 Library ID와 Token Authentication Key를 복사해요.','Supabase → Project Settings → Vault에 bunny_library_id, bunny_token_key 이름으로 넣어요.','채팅에는 절대 붙여 넣지 않아요.'],
   ['4. 회색: 결제 알림이 안 와요','Paddle → Developer Tools → Notifications에서 알림 주소가 켜져 있는지 봐요.','주소는 …/functions/v1/paddle-webhook 이어야 해요.','꺼져 있으면 켜고, 실패한 알림을 다시 보내기(Replay) 해요.'],
   ['5. 복구 버튼이 "키 없음"이라고 해요','Paddle → Developer Tools → Authentication에서 API 키를 만들어요(읽기 권한).','Supabase Vault에 paddle_api_key(실제), paddle_api_key_sandbox(테스트) 이름으로 넣어요.'],
   ['6. 빨강: 환불됐는데 강의가 열려 있음','\'수강권 회수\'를 눌러요. Paddle에서 환불이 승인된 것만 닫아요.','아직 승인 전이면 "환불 없음"이라고 나와요. 하루 뒤 다시 눌러요.'],
   ['7. 학생이 환불을 원해요','결제 후 14일 안이고, 유료 영상을 50분 이하로 봤으면 전액 환불이에요. 결제 관리 창에 본 시간이 보여요.','아르헨티나 학생은 10일 안이면 무조건 전액이에요.','환불은 학생이 paddle.net에서 신청하거나, 사장님이 Paddle → Transactions에서 Refund를 눌러요. 그러면 강의는 자동으로 닫혀요.'],
   ['8. 노랑: 영상이 없는 강의','Bunny 유료 라이브러리에 올릴 때 이름을 LH-2처럼(레벨-번호) 지어요.','연결은 Claude에게 "LH-2 영상 연결해 줘"라고 말해요.'],
   ['9. 학생의 앱 기록이 사라졌어요','학생 탭에서 그 학생을 눌러 \'앱 기록 되돌리기\'를 봐요.','챕터와 책 수를 보고 사라지기 전 날짜의 \'이 기록으로\'를 눌러요.','학생에게: "Ya recuperamos tu progreso. Cierra la app y vuelve a abrirla." 라고 보내요.'],
   ['10. 앱이나 홈페이지가 여러 학생에게 안 돼요','이 화면의 \'공지 띄우기\'에서 맞는 글을 골라 켜요.','운영 현황의 앱 오류 칸을 Claude에게 보여 줘요. 새 버전 때문이면 "앱 이전 버전으로 돌려 줘"라고 말해요.','고쳐지면 \'해결됐어요\'로 바꾸고, 하루 뒤에 공지를 꺼요. 못 쓴 날만큼 이용 기간을 한 번에 늘려 줘요.']];
  return '<h2 class="adh">이게 보이면 → 이렇게</h2><div class="ops-g">'+G.map(function(g){return '<details><summary>'+esc(g[0])+'</summary><ol>'+g.slice(1).map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ol></details>';}).join('')+'</div>';
}
var OPSRES={already:'이미 정상이에요. 바꿀 것이 없어요.',grant:'수강권을 열었어요.',revoke:'수강권을 닫았어요.'};
var OPSERR={no_key:'Paddle API 키가 아직 없어요. 아래 안내서 5번을 봐요.',not_found:'Paddle에서 이 결제 번호를 찾지 못했어요. 번호를 다시 확인해요.',not_paid:'Paddle에서 아직 결제가 끝나지 않았어요. 열지 않았어요.',refunded:'이미 환불된 결제예요. 다시 열지 않았어요.',no_refund:'Paddle에 승인된 환불이 없어요. 닫지 않았어요.',bad_txn:'결제 번호는 txn_로 시작해요.',admin_only:'관리자만 쓸 수 있어요.',server:'서버 오류예요. 잠시 뒤 다시 눌러요.'};
function opsFix(txn,act){
  if(!txn){OPS.res=OPSERR.bad_txn;route();return;}
  OPS.fix[txn]='busy';OPS.res=act==='check'?'확인 중…':'';route();
  var go=DEMO?Promise.resolve(act==='check'?{ok:true,paddle:{status:'completed',paid:true,amount:5,currency:'USD',env:'live'},state:{purchase:null}}:{ok:true,done:act}):api('/functions/v1/admin-repair',{action:act,txn:txn});
  go.then(function(r){delete OPS.fix[txn];
    if(!r||!r.ok){OPS.res=OPSERR[r&&r.why]||'처리하지 못했어요.';}
    else if(act==='check'){var q=r.paddle||{},st=r.state||{},pu=st.purchase;OPS.res='Paddle: '+(q.paid?'결제 완료':'결제 안 끝남('+(q.status||'?')+')')+' · '+(q.currency==='USD'?'US$':(q.currency||'')+' ')+(q.amount||0)+(q.env==='sandbox'?' · 테스트':'')+'\n우리 기록: '+(pu?(pu.status==='active'?'강의 열림 ('+lvName(pu.level)+')':'강의 닫힘 ('+pu.status+')'):(st.gift?'선물 기록 있음':'강의 기록 없음'))+(q.paid&&!pu&&!st.gift?'\n→ 운영 현황에 빨간불이 있으면 \'수강권 복구\'를 눌러요.':'');}
    else{OPS.res=OPSRES[r.done]||'처리했어요.';OPS.d=null;}
    route();}).catch(function(){delete OPS.fix[txn];OPS.res=OPSERR.server;route();});
}
