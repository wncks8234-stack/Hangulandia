/* ---------- 관리자 화면 (2026-12-22 율미 결정: 관리자 계정만 버튼이 보이고, 학생을 관리) ---------- */
var AD={q:'',list:null,busy:false,sel:null,log:null,lv:null,err:'',close:null,tab:'ops',pay:null};
var LVS=['LH','SS','GE'];
function adDate(iso){if(!iso)return '';var d=new Date(iso);return d.getFullYear()+'.'+(d.getMonth()+1)+'.'+d.getDate();}
function adKDate(iso){return kstDay(iso);}/* 12/31: 한국에서 열면 하루 밀리던 것 고침 */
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
function adLoad(){adAppLoad();AD.busy=true;AD.err='';rpc('admin_students',{p_q:AD.q||null}).then(function(r){AD.list=(r||[]).slice().sort(function(a,b){return (b.role==='admin')-(a.role==='admin');});AD.busy=false;if(/^#\/?admin/.test(location.hash))route();}).catch(function(e){AD.busy=false;AD.err=String(e&&e.message||e);if(/^#\/?admin/.test(location.hash))route();});}
/* 2026-12-26 율미: 앱 기록 사본(7일)으로 되돌리기 + 그 학생이 겪은 오류 */
function adRescue(id){AD.bk=null;AD.er=null;AD.bkq=null;
  rpc('admin_backup_list',{p_user:id}).then(function(r){if(AD.sel!==id)return;AD.bk=r||{};if(/^#\/?admin/.test(location.hash))route();}).catch(function(){AD.bk={err:1};if(AD.sel===id)route();});
  rpc('admin_student_errors',{p_user:id}).then(function(r){if(AD.sel!==id)return;AD.er=r||[];if(/^#\/?admin/.test(location.hash))route();}).catch(function(){AD.er=[];});}
function adWhere(o){return (o.lv?lvName(o.lv)+' 챕터 '+o.ch:o.fin?lvName(o.fin)+' 마침':'기록 없음')+' · 책 '+(o.books||0)+'권 · 당근 '+(o.carrots||0);}
function adErrKo(m){return /failed to fetch|load failed|networkerror|\[offline\]/i.test(m)?'인터넷이 끊겼어요':/jwt|token|not signed in/i.test(m)?'로그인이 풀렸어요':/quota|too large/i.test(m)?'폰 저장 공간이나 기록이 꽉 찼어요':'앱 오류';}
function adRescueBox(x){
  var h='',b=AD.bk;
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
  return h;
}
function adErrBox(){
  var h='';
  if(AD.er===null||AD.er===undefined)h+='<p class="sm">불러오는 중…</p>';
  else if(!AD.er.length)h+='<p class="sm">최근 30일 동안 없어요.</p>';
  else h+='<ul class="adg">'+AD.er.map(function(e){return '<li><span>'+adDate(e.last)+'</span><div class="ader">'+adErrKo(e.msg)+' · '+e.n+'번 · '+(e.web?'홈페이지':'앱')+'<i>'+esc(e.msg)+'</i></div></li>';}).join('')+'</ul>';
  return h;
}
function adLog(id){adRescue(id);AD.lv=null;rpc('admin_level_info',{p_user:id}).then(function(r){AD.lv=r||{};if(AD.sel===id&&/^#\/?admin/.test(location.hash))route();}).catch(function(){AD.lv={err:1};});AD.log=null;rpc('admin_student_log',{p_user:id}).then(function(r){AD.log=r||[];if(AD.sel===id&&/^#\/?admin/.test(location.hash))route();}).catch(function(){AD.log=[];});}
var ADACT={set_access:'이용 기간',grant_package:'패키지 열기',adjust_carrots:'당근',adjust_cafe_coins:'당근 지폐',set_enrollment:'앱 수강',self_reset:'학생이 기록 초기화',app_reset:'학생이 앱 기록 지움',state_restore:'공부 기록 되돌림',bulk_extend:'한 번에 늘리기',free_extend:'무료 연장(강의 · 교재)',notice:'공지',paddle_paid:'Paddle 결제',paddle_blocked:'막힌 결제',unlock_level:'레벨 열기',set_open:'바로 열기',paddle_refund:'Paddle 환불',paddle_gift:'Paddle 선물'};
function adLogTxt(g){var d=g.detail||{},s=ADACT[g.action]||g.action;
  if(g.action==='set_access')s+=' · '+lvName(d.level)+' '+(d.close?'닫음':(d.ends+'까지'));
  else if(g.action==='adjust_carrots'||g.action==='adjust_cafe_coins')s+=' '+(d.delta>0?'+':'')+d.delta+(d.note?' · '+d.note:'');
  else if(g.action==='state_restore')s+=' · '+(d.kind==='before'?'바뀌기 전 기록으로':d.day+' 기록으로');
  else if(g.action==='bulk_extend')s+=' · '+lvName(d.level)+' +'+d.days+'일'+(d.note?' · '+d.note:'');
  else if(g.action==='set_open')s=(d.key==='ch'?'앱 챕터 모두 열기':'시험 바로 열기')+' '+(d.on?'켬':'끔');
  else if(d.level)s+=' · '+lvName(d.level);
  return s;}
/* 2026-12-31 사장님: "정신 사나워" → 탭 셋(오늘 · 학생 · 도구). 매일 보는 것만 '오늘'에, 가끔 쓰는 것은 '도구'에 한 줄씩. 눌러야 펼쳐져요 */
AD.op={};
var ADT={nt:'공지 띄우기',hm:'홈 글 쓰기',ex:'이용 기간 한 번에 늘리기',pl:'결제 기록',tx:'결제 번호로 확인',pay:'결제 구조',lp:'강의 조각 나누기',fl:'운영 흐름',rd:'준비 상태',hp:'도움말'};
function adF(k,n,v,body){return '<details class="adf" data-adf="'+k+'"'+(AD.op[k]?' open':'')+'><summary><span>'+n+'</span><small>'+(v||'')+'</small></summary><div class="adfb">'+body+'</div></details>';}
function adRow(k,v){return '<button class="adrw" data-adtab="'+k+'"><span>'+ADT[k]+'</span><small>'+(v||'')+'</small></button>';}
document.addEventListener('toggle',function(e){var d=e.target;if(d&&d.dataset&&d.dataset.adf)AD.op[d.dataset.adf]=d.open;},true);
function vAdmin(){
  if(!S.admin)return shell('admin','<h1 class="hi hand">관리자 화면</h1><p class="prose">관리자 계정만 들어올 수 있어요.</p>');
  if(AD.list===null&&!AD.busy&&!AD.err)adLoad();
  if(AD.tab==='of')AD.tab='ops';
  var T=AD.tab,sub=ADT[T],body;
  if(sub){
    body='<button class="adbkb" data-adtab="tool">도구</button><h1 class="hi hand">'+sub+'</h1>'+
      (T==='hm'?vAdHome():T==='lp'?vAdParts():T==='pay'||T==='pl'?vAdPay(T):T==='ex'?opsExtend():T==='tx'?opsTxn():T==='hp'?opsGuide():opsWait()||(T==='nt'?opsNotice(OPS.d):T==='fl'?opsFlow(OPS.d):opsReady(OPS.d)));
  }else if(T==='st'&&AD.sel){
    var x=(AD.list||[]).filter(function(y){return y.id===AD.sel;})[0];
    body='<button class="adbkb" data-ads="'+esc(AD.sel)+'">학생</button>'+(x?adDetail(x):'<p class="sm">불러오는 중…</p>');
  }else{
    body='<h1 class="adh0">관리자 화면</h1><div class="adtab" role="tablist">'+[['ops','오늘'],['st','학생'],['ff','흐름'],['tool','도구']].map(function(a){return '<button role="tab" data-adtab="'+a[0]+'" aria-selected="'+(T===a[0])+'">'+a[1]+'</button>';}).join('')+'</div>'+
      (T==='st'?vAdSt():T==='ff'?vAdFlow():T==='tool'?vAdTool():vAdOps());
  }
  return shell('admin','<div class="adw">'+body+'</div>');
}
function vAdSt(){
  var L=AD.list||[],paid=L.filter(function(x){return !x.staff&&LVS.some(function(l){return adOpen(x,l);});}).length;
  var h='<form class="adq" data-adq><input type="search" name="q" value="'+esc(AD.q)+'" placeholder="이메일이나 이름" aria-label="학생 찾기" enterkeyhint="search"><button class="lk" type="submit">찾기</button></form>'+
    (AD.err?'<p class="err">불러오지 못했어요. 새로고침해 주세요.</p>':'')+(AD.busy&&!AD.list?'<p class="sm">불러오는 중…</p>':'');
  if(AD.list)h+='<p class="sm adct">학생 '+L.length+'명 · 이용 중 '+paid+'명</p>';
  h+='<ul class="ads">'+L.map(function(x){var on=LVS.filter(function(l){return adOpen(x,l);});
    return '<li><button data-ads="'+x.id+'"><span class="adsn"><b>'+esc(x.name||String(x.email||'').split('@')[0])+(x.role==='admin'?'<em>관리자</em>':'')+'</b>'+(adApp(x)||'<span class="ada">'+esc(x.email||'')+'</span>')+'</span>'+
      '<span class="adsl">'+(on.length?on.map(function(l){return '<i><u style="background:'+LV[l].c+'"></u>'+lvName(l)+' '+adEnd(x,l)+'</i>';}).join(''):'<i>이용 안 함</i>')+'</span></button></li>';}).join('')+'</ul>';
  if(AD.list&&!L.length)h+='<p class="sm">찾는 학생이 없어요.</p>';
  return h;
}
function vAdTool(){
  if(OPS.d===null&&!OPS.busy)opsLoad();
  var d=OPS.d||{},ok=!!d.level,n=d.notice||{},p=d.pays||{},r=ok?opsLeft(d):0;
  return '<h2 class="adh">학생에게</h2>'+adRow('nt',ok?(n.on===true?'켜짐':'꺼짐'):'')+adRow('hm')+adRow('ex')+
    '<h2 class="adh">돈</h2>'+adRow('pl',ok?'30일 동안 '+(p.ok||0)+'건':'')+adRow('tx')+adRow('pay')+
    '<h2 class="adh">강의와 운영</h2>'+adRow('lp')+adRow('fl')+adRow('rd',ok?(r?r+'개 남음':'다 됐어요'):'')+adRow('hp');
}
/* 왓츠앱 문의(12/31 사장님: 받기만, 답장은 폰에서, 여기서는 처리함으로만). 아직 연결 전이라 보기(demo)에서만 보여요 */
var INB=null;
function adInbox(){
  if(!DEMO)return '';
  if(!INB)INB=[{id:1,sid:'d1',name:'Sofía',lv:'LH',ago:'12분 전',text:'Hola, ¿cómo imprimo el material?'},{id:2,sid:'d2',name:'Diego',lv:'SS',ago:'오늘 08:10',text:'No me carga el video de la clase 2'}];
  if(!INB.length)return '';
  return '<h2 class="adh">문의 '+INB.length+'</h2><ul class="adi">'+INB.map(function(m){return '<li><button class="adim" data-ads="'+m.sid+'" data-adst="1"><b>'+esc(m.text)+'</b><small>'+esc(m.name)+' · '+lvName(m.lv)+' · '+m.ago+'</small></button><button class="lk" data-adin="'+m.id+'">처리함</button></li>';}).join('')+'</ul>';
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
  {lv:'red',key:'pay_open',n:1,text:'결제는 됐는데 강의가 안 열린 학생이 1명 있어요',todo:'학생 옆 \'열어 주기\'를 눌러요',items:[{txn:'txn_01demo0000000000000001',name:'Valeria',why:'no_ticket',at:new Date(Date.now()-36e5).toISOString(),env:'live'}]},
  {lv:'yellow',key:'app_errors',n:4,text:'앱에서 최근 24시간 오류가 4번 났어요 (학생 2명)',todo:'한두 명이면 인터넷 끊김일 수 있어요. 같은 오류가 늘어나면 Claude에게 보여 줘요',items:[{msg:'save_state_v5: TypeError: Failed to fetch',n:3,u:2}]},
  {lv:'yellow',key:'no_video',n:19,text:'영상이 아직 없는 강의가 19개예요',todo:'영상을 올리고 강의에 연결해요'},
  ],
  month:[{cur:'USD',sum:30,n:4},{cur:'MXN',sum:100,n:1}],pays:{ok:5,blocked:1,refunds:0},students:5,
  ending:[{name:'Sofía',level:'LH',ends_at:new Date(Date.now()+2*864e5).toISOString()}],videos:{done:1,all:20},keys:{bunny:false,paddle:false}};
function opsLoad(){if(OPS.busy)return;OPS.busy=1;OPS.err=0;(DEMO?Promise.resolve(OPSDEMO):rpc('admin_ops_status_v2',{})).then(function(r){OPS.d=r;OPS.busy=0;if(/^#\/?admin/.test(location.hash)&&/^(ops|tool|nt|fl|rd)$/.test(AD.tab))route();}).catch(function(){OPS.busy=0;OPS.err=1;OPS.d={};if(/^#\/?admin/.test(location.hash)&&/^(ops|tool|nt|fl|rd)$/.test(AD.tab))route();});}
var OPSWORD={red:'바로 처리할 일이 있어요',yellow:'오늘 확인할 일이 있어요',green:'모두 정상이에요',grey:'확인이 안 되는 곳이 있어요'};
var OPSWHY={no_ticket:'결제표 없음',unknown_price:'모르는 가격',no_user:'계정 없음',bad_email:'선물 메일 이상',price_mismatch:'가격 다름'};
function opsMoney(m){if(!m||!m.length)return '0';return m.map(function(x){return (x.cur==='USD'?'US$':x.cur+' ')+(+x.sum).toLocaleString('ko',{maximumFractionDigits:2});}).join(' · ');}
function opsWait(){if(OPS.d===null&&!OPS.busy)opsLoad();if(!OPS.d)return '<p class="sm">불러오는 중…</p>';
  return OPS.err||!OPS.d.level?'<p class="adp">불러오지 못했어요. 인터넷을 확인하고 <button class="lk" data-act="opsre">다시 확인</button>을 눌러요. 계속 안 되면 도구의 도움말을 봐요.</p>':'';}
function opsIt(x){
  if(x.key==='app_errors')return '<ul class="ops-it">'+(x.items||[]).map(function(i){return '<li>'+adErrKo(i.msg)+' · '+i.n+'번 · '+i.u+'명<small>'+esc(i.msg)+'</small></li>';}).join('')+'</ul>';
  if(x.key==='web_errors')return '<ul class="ops-it">'+(x.items||[]).map(function(i){return '<li>'+i.n+'번 · '+i.u+'명<small>'+esc(i.msg)+'</small></li>';}).join('')+'</ul>';
  return '';}
function vAdOps(){
  var w=opsWait();if(w)return w;
  var d=OPS.d,L=d.lights||[],at=new Date(d.at),now=L.filter(function(x){return x.lv==='red'||x.lv==='grey';}).sort(function(a,b){return (a.lv==='red'?0:1)-(b.lv==='red'?0:1);}),
    slow=L.filter(function(x){return x.lv==='yellow';}),end=d.ending||[],p=d.pays||{},v=d.videos||{},rows='',cnt=0;
  now.forEach(function(x){
    if((x.key==='pay_open'||x.key==='refund_open')&&(x.items||[]).length){var g=x.key==='pay_open',I=x.items.slice(0,8);
      I.forEach(function(i){var f=OPS.fix[i.txn]==='busy';cnt++;
        rows+='<li><i class="ops-dot red"></i><div><b>'+esc(i.name||'학생')+' · '+(g?'결제했는데 강의가 안 열렸어요':'환불됐는데 강의가 열려 있어요')+'</b><small>'+adDate(i.at)+(i.why?' · '+esc(OPSWHY[i.why]||i.why):'')+(i.env==='sandbox'?' · 테스트':'')+'</small></div>'+
          '<button class="lk" data-act="opsfix" data-txn="'+esc(i.txn)+'" data-do="'+(g?'grant':'revoke')+'"'+(f?' disabled':'')+'>'+(f?'확인 중…':g?'열어 주기':'닫기')+'</button></li>';});
      if((x.n||0)>I.length){cnt+=x.n-I.length;rows+='<li><i class="ops-dot red"></i><div><b>그 밖에 '+(x.n-I.length)+'명 더</b><small>위 학생을 처리하면 이어서 나와요</small></div></li>';}
    }else{cnt++;rows+='<li><i class="ops-dot '+x.lv+'"></i><div><b>'+esc(x.text)+'</b><small>'+esc(x.todo)+'</small>'+opsIt(x)+'</div></li>';}});
  var h='<div class="adtd"><i class="ops-dot '+(cnt?now[0].lv:'green')+'"></i><b>'+(cnt?'바로 할 일 '+cnt+'개':'바로 할 일이 없어요')+'</b><button class="lk" data-act="opsre" aria-label="다시 확인">'+at.toLocaleTimeString('ko',{hour:'2-digit',minute:'2-digit'})+' 확인</button></div>'+
    (rows?'<ul class="adi">'+rows+'</ul>':'')+(OPS.res?'<p class="ops-res" role="status">'+OPS.res+'</p>':'')+adInbox();
  var sn=slow.length+(end.length?1:0);
  if(sn)h+=adF('slow','천천히 볼 것',sn+'개','<ul class="adi">'+slow.map(function(x){return '<li><div><b>'+esc(x.text)+'</b><small>'+esc(x.todo)+'</small>'+opsIt(x)+'</div></li>';}).join('')+
    (end.length?'<li><div><b>3일 안에 끝나는 학생이 '+end.length+'명 있어요</b><small>'+end.map(function(e){return esc(e.name||'학생')+' '+lvName(e.level)+' '+adDate(e.ends_at);}).join(' · ')+'</small><small>학생 홈에 끝나는 때와 무료 늘리기(강의 · 교재만, 앱은 그대로 끝남) 안내가 떠요</small></div></li>':'')+'</ul>');
  var M=(d.month||[]).length?d.month.map(function(x){return opsMoney([x]);}).join('<br>'):'0';
  return h+'<div class="adnm"><div><small>이번 달</small><b>'+M+'</b></div><div><small>30일 결제</small><b>'+(p.ok||0)+'건</b>'+(p.blocked||p.refunds?'<small>'+[p.blocked?'막힘 '+p.blocked:'',p.refunds?'환불 '+p.refunds:''].filter(Boolean).join(' · ')+'</small>':'')+'</div><div><small>공부 중</small><b>'+(d.students||0)+'명</b></div><div><small>영상</small><b>'+(v.done||0)+'/'+(v.all||20)+'</b></div></div>'+
    '<p class="sm adnt">이번 달은 환불을 빼고, Paddle 수수료를 빼기 전 금액이에요.</p>';
}
function opsTxn(){return '<p class="adp">학생이 "결제했는데 안 열려요"라고 하면 Paddle 영수증의 결제 번호를 넣어요. 확인만 하고 아무것도 바꾸지 않아요.</p>'+
  '<div class="ops-fix"><input id="opsTxn" placeholder="txn_01…" autocomplete="off" spellcheck="false" aria-label="결제 번호"><button class="lk" data-act="opsfix" data-do="check">확인</button></div>'+(OPS.res?'<p class="ops-res" role="status">'+OPS.res+'</p>':'');}
function opsLeft(d){return ((d.keys||{}).paddle?0:1)+1;}
function opsReady(d){var k=d.keys||{};return '<ul class="adi"><li><div><b>Paddle API 키</b><small>'+(k.paddle?'넣었어요':'아직 없어요. 없으면 \'열어 주기\' 버튼이 작동하지 않아요. 넣는 법은 도움말에 있어요')+'</small></div></li><li><div><b>급한 일 메일로 받기</b><small>아직 없어요. 메일 서비스에 가입한 뒤 켜요</small></div></li></ul>';}
/* 2026-12-24 밤 율미: 운영 흐름 한눈에 보기. 학생이 들어와서 다음 레벨까지 가는 길을 8칸으로, 칸마다 지금 불 색깔.
   불은 admin_ops_status의 lights(key)로 정해요. 토순이도 같은 8칸 이름으로 점검해요(tools/agents/tosuni.md). */
var OPSFLOW=[
 {k:'tour',t:'둘러보기',s:'무료 씨앗 1강 첫 조각 · 교재 6쪽',w:'자동'},
 {k:'pay',t:'결제',s:'Paddle 결제 → 결제 알림',w:'자동',keys:['webhook_quiet']},
 {k:'open',t:'강의 열림',s:'결제 확인되면 레벨이 열려요',w:'자동 · 막히면 열어 주기',keys:['pay_open']},
 {k:'play',t:'강의 보기',s:'영상 · 교재 · 앱',w:'영상 올리기는 사장님',keys:['bunny_key','no_video','web_errors']},
 {k:'track',t:'진도 기록',s:'본 시간 · 진도 · 재생 기기',w:'자동'},
 {k:'refund',t:'환불',s:'Paddle 환불 정책을 따름',w:'Paddle · 막히면 닫기',keys:['refund_open','refund_over']},
 {k:'end',t:'기간 끝',s:'7일 전 무료 늘리기(강의 · 교재만) · 3일 전 홈 안내',w:'자동',keys:['ending']},
 {k:'next',t:'다음 레벨',s:'시험 합격 → 다음 레벨',w:'자동',keys:[]}];
function opsFlow(d){
  var L=d.lights||[],rank={green:0,yellow:1,grey:2,red:3};
  var nodes=OPSFLOW.map(function(n,i){
    var lv='green',why='';
    (n.keys||[]).forEach(function(k){
      if(k==='ending'){if((d.ending||[]).length&&rank[lv]<1){lv='yellow';why=(d.ending.length)+'명 3일 안에 끝나요';}return;}
      L.forEach(function(x){if(x.key===k&&rank[x.lv]>rank[lv]){lv=x.lv;why=x.text;}});});
    return '<li><i class="ops-dot '+lv+'"></i><div><b>'+esc(n.t)+'</b><small>'+esc(why||n.s)+'</small></div><small>'+esc(n.w)+'</small></li>';}).join('');
  return '<p class="adp">학생이 들어와서 다음 레벨까지 가는 길이에요. 토순이도 이 순서로 점검해요.</p><ol class="adi">'+nodes+'</ol>';
}
/* 2026-12-26 율미: 문제가 생겼을 때 — 공지 띄우기 · 이용 기간 한 번에 늘리기 */
var RS={ko:null,es:null,days:'2',lv:'',note:'',cnt:null,batch:'',msg:'',busy:0};
var RSN=[['연결이 느려요','지금 연결이 느릴 수 있어요. 고치고 있어요. 공부 기록은 안전해요.','La conexión puede estar lenta. Ya lo estamos arreglando. Tu progreso está a salvo.'],
  ['강의가 안 나와요','지금 강의 영상이 안 나올 수 있어요. 고치고 있어요. 교재와 앱은 쓸 수 있어요.','Puede que los videos no carguen. Ya lo estamos arreglando. El material y la app funcionan.'],
  ['로그인이 안 돼요','지금 로그인이 안 될 수 있어요. 고치고 있어요. 조금 뒤에 다시 와 주세요.','Puede que no puedas entrar. Ya lo estamos arreglando. Vuelve en un rato, por favor.'],
  ['해결됐어요','문제가 해결됐어요. 기다려 줘서 고마워요!','¡Problema resuelto! Gracias por tu paciencia.']];
function opsNotice(d){
  var n=d.notice||{},on=n.on===true,ko=RS.ko===null?(on?n.ko:''):RS.ko,es=RS.es===null?(on?n.es:''):RS.es;
  var h='<p class="adp">앱과 학생 공간 맨 위에 한 줄로 보여요. 켜고 끄면 5분 안에 바뀌어요.</p>';
  if(on)h+='<div class="rs-on"><i class="ops-dot yellow"></i><p><b>지금 보이는 공지</b>'+esc(n.ko)+'<br>'+esc(n.es)+'</p><button class="chip" data-act="rsoff">공지 끄기</button></div>';
  h+='<div class="rs-q">'+RSN.map(function(q,i){return '<button class="lk" data-act="rspick" data-i="'+i+'">'+q[0]+'</button>';}).join('')+'</div>'+
    '<form class="rs-f" data-rsn><input name="ko" maxlength="120" value="'+esc(ko||'')+'" placeholder="한국어" aria-label="공지 한국어"><input name="es" maxlength="160" lang="es" value="'+esc(es||'')+'" placeholder="Español" aria-label="공지 스페인어"><button class="chip" type="submit">'+(on?'이 글로 바꾸기':'공지 켜기')+'</button></form>';
  return h;
}
function opsExtend(){
  var h='<p class="adp">오류로 며칠 못 쓴 학생들에게 날짜를 더해 줘요. 지금 이용 중인 학생만이고, 되돌리려면 한 명씩 고쳐야 해요.</p>'+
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
   ['오늘 화면이 안 열려요','인터넷을 확인하고 새로고침해요.','그래도 안 되면 supabase.com에 들어가 프로젝트가 멈춤(Paused)인지 봐요. 멈췄으면 Restore를 눌러요.','그래도 안 되면 Claude에게 "운영 현황이 안 열려"라고 말해요.'],
   ['결제는 됐는데 강의가 안 열림','학생 이름 옆 \'열어 주기\'를 눌러요.','서버가 Paddle에 결제를 다시 확인하고, 맞으면 열어 줘요. 아니면 이유가 나와요.','학생에게: "Ya está abierto. Gracias por avisar." 라고 보내요.'],
   ['결제 알림이 안 와요','Paddle → Developer Tools → Notifications에서 알림 주소가 켜져 있는지 봐요.','주소는 …/functions/v1/paddle-webhook 이어야 해요.','꺼져 있으면 켜고, 실패한 알림을 다시 보내기(Replay) 해요.'],
   ['열어 주기를 눌렀더니 키가 없대요','Paddle → Developer Tools → Authentication에서 API 키를 만들어요(읽기 권한).','Supabase Vault에 paddle_api_key(실제), paddle_api_key_sandbox(테스트) 이름으로 넣어요.'],
   ['환불됐는데 강의가 열려 있음','학생 이름 옆 \'닫기\'를 눌러요. Paddle에서 환불이 승인된 것만 닫아요.','아직 승인 전이면 "환불 없음"이라고 나와요. 하루 뒤 다시 눌러요.'],
   ['학생이 환불을 원해요','Paddle 환불 정책을 따라요. 14일 안에 paddle.net에서 신청하면 Paddle이 보고 정해요.','결제 오류 · 두 번 결제 · 나라 법이 정한 기간(예: 아르헨티나 10일)은 돌려줘요. 카드사 분쟁으로 가기 전에 먼저 돌려주는 것이 싸요.','환불은 학생이 paddle.net에서 신청하거나, 사장님이 Paddle → Transactions에서 Refund를 눌러요. 그러면 강의는 자동으로 닫혀요.'],
   ['영상이 없는 강의','강의 영상은 Cloudflare에 올려요. 파일 이름은 LH-2처럼(레벨-번호) 지어요.','올리기와 연결은 Claude에게 "LH-2 영상 연결해 줘"라고 말해요.'],
   ['학생의 앱 기록이 사라졌어요','학생 탭에서 그 학생을 눌러 \'앱 기록 되돌리기\'를 봐요.','챕터와 책 수를 보고 사라지기 전 날짜의 \'이 기록으로\'를 눌러요.','학생에게: "Ya recuperamos tu progreso. Cierra la app y vuelve a abrirla." 라고 보내요.'],
   ['앱이나 홈페이지가 여러 학생에게 안 돼요','도구의 \'공지 띄우기\'에서 맞는 글을 골라 켜요.','오늘의 \'천천히 볼 것\'에 있는 앱 오류를 Claude에게 보여 줘요. 새 버전 때문이면 "앱 이전 버전으로 돌려 줘"라고 말해요.','고쳐지면 \'해결됐어요\'로 바꾸고, 하루 뒤에 공지를 꺼요. 못 쓴 날만큼 이용 기간을 한 번에 늘려 줘요.']];
  return G.map(function(g,i){return adF('hp'+i,esc(g[0]),'','<ol class="ops-g">'+g.slice(1).map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ol>');}).join('');
}
var OPSRES={already:'이미 정상이에요. 바꿀 것이 없어요.',grant:'수강권을 열었어요.',revoke:'수강권을 닫았어요.'};
var OPSERR={no_key:'Paddle API 키가 아직 없어요. 도구의 도움말을 봐요.',not_found:'Paddle에서 이 결제 번호를 찾지 못했어요. 번호를 다시 확인해요.',not_paid:'Paddle에서 아직 결제가 끝나지 않았어요. 열지 않았어요.',refunded:'이미 환불된 결제예요. 다시 열지 않았어요.',no_refund:'Paddle에 승인된 환불이 없어요. 닫지 않았어요.',bad_txn:'결제 번호는 txn_로 시작해요.',admin_only:'관리자만 쓸 수 있어요.',server:'서버 오류예요. 잠시 뒤 다시 눌러요.'};
function opsFix(txn,act){
  if(!txn){OPS.res=OPSERR.bad_txn;route();return;}
  OPS.fix[txn]='busy';OPS.res=act==='check'?'확인 중…':'';route();
  var go=DEMO?Promise.resolve(act==='check'?{ok:true,paddle:{status:'completed',paid:true,amount:5,currency:'USD',env:'live'},state:{purchase:null}}:{ok:true,done:act}):api('/functions/v1/admin-repair',{action:act,txn:txn});
  go.then(function(r){delete OPS.fix[txn];
    if(!r||!r.ok){OPS.res=OPSERR[r&&r.why]||'처리하지 못했어요.';}
    else if(act==='check'){var q=r.paddle||{},st=r.state||{},pu=st.purchase;OPS.res='Paddle: '+(q.paid?'결제 완료':'결제 안 끝남('+(q.status||'?')+')')+' · '+(q.currency==='USD'?'US$':(q.currency||'')+' ')+(q.amount||0)+(q.env==='sandbox'?' · 테스트':'')+'\n우리 기록: '+(pu?(pu.status==='active'?'강의 열림 ('+lvName(pu.level)+')':'강의 닫힘 ('+pu.status+')'):(st.gift?'선물 기록 있음':'강의 기록 없음'))+(q.paid&&!pu&&!st.gift?'\n→ 오늘 화면에 이 학생이 있으면 \'열어 주기\'를 눌러요.':'');}
    else{OPS.res=OPSRES[r.done]||'처리했어요.';OPS.d=null;}
    route();}).catch(function(){delete OPS.fix[txn];OPS.res=OPSERR.server;route();});
}
