/* ---------- 흐름 기록 (2027-01-01 13:40 사장님) ----------
   어디서 멈추고, 왜 환불하는지 보려고: 본 화면 · 온보딩 단계 · 결제 창 · 환불 단추만. 이름 · 글 · IP는 안 남김, 90일 뒤 지움(서버 flow_log · web_flow).
   상세 페이지의 pages/frame/flow.js와 같은 번호(yl-v)를 써서 랜딩 → 가입이 이어짐. 관리자 기기(yl-noflow) · 추적 거부(GPC) · 보기용은 기록 안 함. 관리자 '흐름' 탭은 아래 vAdFlow */
var FL={q:[],tm:0,last:'',t:/[?&]flowtest=1/.test(location.search),log:[]};
FL.ok=!navigator.globalPrivacyControl&&(FL.t||(!DEMO&&!navigator.webdriver&&!/bot|crawl|spider|slurp|preview|headless|lighthouse|externalhit|inspect/i.test(navigator.userAgent)&&/(^|\.)coreanayoolmi\.com$/.test(location.hostname)));
/* 주소에 nocount=1 = 이 기기는 세지 않음(점검할 때와 우리 기기에 한 번), nocount=0 = 다시 셈 */
(function(){var m=/[?&]nocount=([01])/.exec(location.search);if(m)try{m[1]==='1'?localStorage.setItem('yl-noflow','1'):localStorage.removeItem('yl-noflow');}catch(e){}})();
function flV(){var V=null;try{V=JSON.parse(localStorage.getItem('yl-v')||'null');}catch(e){}
  if(V&&V.i&&Date.now()-V.t<2592e6)return V;var u=navigator.userAgent,h='';try{h=document.referrer?new URL(document.referrer).hostname:'';}catch(e){}
  V={i:Array.from(crypto.getRandomValues(new Uint8Array(10)),function(b){return b.toString(16).padStart(2,'0');}).join(''),t:Date.now(),s:/instagram/.test(h)||/Instagram/.test(u)?'ig':/facebook/.test(h)||/FBAN|FBAV/.test(u)?'fb':/youtu/.test(h)?'yt':/tiktok/.test(h)||/TikTok|musical_ly/.test(u)?'tt':/google/.test(h)&&!/accounts/.test(h)?'google':/naver/.test(h)?'naver':'direct'};
  try{localStorage.setItem('yl-v',JSON.stringify(V));}catch(e){}return V;}
/* 인스타 안 브라우저 → Chrome · Safari로 옮겨 로그인해도 같은 사람으로 이어지게 주소로 번호를 넘겨받고, 받으면 주소에서 지움 */
(function(){var m=/[?&]fv=([a-z0-9]{12,24})-([a-z]{2,6})/.exec(location.search);if(!m)return;try{if(FL.ok&&!INAPP)localStorage.setItem('yl-v',JSON.stringify({i:m[1],t:Date.now(),s:m[2]}));if(!INAPP)history.replaceState(null,'',location.pathname+location.search.replace(/([?&])fv=[^&]*&?/,'$1').replace(/[?&]$/,'')+location.hash);}catch(e){}})();
function flQ(){if(!FL.ok||flNo())return '';var V=flV();return 'fv='+V.i+'-'+V.s;}
function flNo(){try{return !!localStorage.getItem('yl-noflow');}catch(e){return false;}}
function flow(k,v,now){if(!FL.ok)return;if(S&&S.admin){try{localStorage.setItem('yl-noflow','1');}catch(e){}FL.q=[];return;}if(flNo())return;
  FL.q.push({k:k,v:String(v||'').replace(/[^A-Za-z0-9_-]/g,'').slice(0,24)});if(now)flSend();else if(!FL.tm)FL.tm=setTimeout(flSend,3000);}
function flSend(){clearTimeout(FL.tm);FL.tm=0;if(!FL.q.length)return;
  var ev=FL.q.splice(0,20),V=flV(),a=store();if(FL.t){FL.log=FL.log.concat(ev.map(function(e){return e.k+':'+e.v;}));window.__ylfx=FL.log;return;}
  if(a&&a.exp-Date.now()<5000){token().then(function(at){flPost(V,ev,at);}).catch(function(){});return;}flPost(V,ev,a?a.at:KEY);}
function flPost(V,ev,at){fetch(SB+'/rest/v1/rpc/flow_log',{method:'POST',keepalive:true,headers:{apikey:KEY,Authorization:'Bearer '+at,'Content-Type':'application/json'},body:JSON.stringify({p_vid:V.i,p_ev:ev,p_src:V.s,p_lang:lang,p_dev:innerWidth<861?'m':'d'})}).then(function(r){return r.json();}).then(function(x){if(x===false)try{localStorage.setItem('yl-noflow','1');}catch(e){}/* 관리자 · 시험 계정 기기 */}).catch(function(){});}
document.addEventListener('visibilitychange',function(){if(document.hidden)flSend();});window.addEventListener('pagehide',flSend);
/* 지금 보이는 화면을 적음(같은 화면이 이어지면 한 번만) */
function flowSee(p){if(!FL.ok||!S)return;var k='me',v=p||'home',w='';if(document.getElementById('fs')){k='ob';v='fs'+(FS.s+1);}else if(v==='start'&&(w=wlStep())){k='ob';v='wl-'+w;}
  if(k+v===FL.last)return;FL.last=k+v;flow(k,v);}

/* 환불 신청: 단추를 누르면 바로 신청 화면이 열리고(막지 않음), 이 화면에는 까닭을 고르는 한 줄이 남음. 안 골라도 됨 */
var RFW=[['time','공부할 시간이 없어요','No tengo tiempo'],['hard','생각보다 어려워요','Es más difícil de lo que pensaba'],['easy','저에게는 쉬워요','Es muy fácil para mí'],['tech','영상이나 앱이 잘 안 돼요','El video o la app me fallan'],['diff','생각한 것과 달라요','No es lo que esperaba'],['oops','잘못 결제했어요','Pagué por error'],['etc','다른 까닭이에요','Otro motivo']];
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.pgcan');
  if(a){flow('rf','open',1);if(!a.parentNode.querySelector('.rfw')){var d=document.createElement('div');d.className='rfw';d.innerHTML='<b>'+lc('떠나는 까닭을 하나만 알려 주시겠어요?','¿Nos cuentas por qué?')+'</b><small>'+lc('안 골라도 환불은 그대로 진행돼요','Es opcional: tu reembolso sigue igual')+'</small>'+RFW.map(function(x){return '<button class="lk" data-rfr="'+x[0]+'">'+lc(x[1],x[2])+'</button>';}).join('');a.insertAdjacentElement('afterend',d);}return;}
  var b=e.target.closest&&e.target.closest('[data-rfr]');if(b){flow('rf',b.dataset.rfr,1);b.parentNode.innerHTML='<b role="status">'+lc('알려 주셔서 고마워요. 더 좋게 고칠게요.','Gracias por contarnos. Nos ayuda a mejorar.')+'</b>';}},true);

/* ---------- 관리자: 흐름 탭 ---------- */
var AF={d:null,busy:false,err:0,days:30,src:'',cc:'',op:'',at:0,dt:0,u:'day',t:null,tk:'',tb:''};
var AFS={ig:'인스타',fb:'페이스북',yt:'유튜브',tt:'틱톡',google:'구글',naver:'네이버',wa:'왓츠앱',other:'다른 곳',direct:'바로'};
var AFD=['첫 화면','인사 영상','01 오픈 기념','02 배우는 흐름','03 왜','04 가격','무료 체험','Q&A'];
var AFP={home:'홈',lessons:'내 수업 고르기',lesson:'내 수업',books:'교재',app:'앱 안내',billing:'결제 관리',pick:'결제 화면',seed:'첫 조각 뒤 씨앗 안내',help:'질문하기',test:'레벨 테스트',ai:'AI 학습 플래너',print:'인쇄하기',words:'인쇄하기',exam:'시험',cert:'완료 종이',rain:'단어 비',more:'더 보기',start:'온보딩',fs1:'첫 질문 · 왜 배우나',fs2:'첫 질문 · 한글 읽나',fs3:'첫 낱말 읽기',fs4:'첫 강의 안내','wl-open':'결제 뒤 · 열렸어요','wl-ai':'결제 뒤 · AI 고르기','wl-icon':'결제 뒤 · 앱 설치'};
function afNm(x){if(!x||x==='-')return '기록 전에 온 학생';var k=x.split(':');return k[0]==='pay'?(/^open/.test(k[1])?'결제 창':/^close/.test(k[1])?'결제 창을 닫음':/^fail/.test(k[1])?'카드가 안 됨':'결제 끝'):AFP[k[1]]||k[1];}
function afCc(c){try{return new Intl.DisplayNames(['ko'],{type:'region'}).of(c);}catch(e){return c;}}
function afLoad(){if(AF.busy)return;AF.busy=true;AF.err=0;var q=AF.days+AF.src+AF.cc;rpc('admin_flow',{p_days:AF.days,p_src:AF.src||null,p_cc:AF.cc||null}).then(function(d){AF.busy=false;if(q!==AF.days+AF.src+AF.cc){afLoad();return;}AF.d=d;AF.dt=Date.now();if(AD.tab==='ff'&&/^#\/admin/.test(location.hash))route();}).catch(function(){AF.busy=false;AF.err=1;if(AD.tab==='ff'&&/^#\/admin/.test(location.hash))route();});}
/* 시기별(1/1 14:07 사장님): 하루 14칸 · 한 주(월~일) 12칸 · 한 달 3칸. 서버 admin_flow_time, 한국 시간 */
function afTime(){var q=AF.u+'|'+AF.src+'|'+AF.cc;if(AF.tb===q)return;AF.tb=q;
  rpc('admin_flow_time',{p_unit:AF.u,p_src:AF.src||null,p_cc:AF.cc||null}).then(function(d){if(AF.tb!==q)return;AF.tb='';AF.t=d;AF.tk=q;afDraw();}).catch(function(){if(AF.tb!==q)return;AF.tb='';AF.t={err:1};AF.tk=q;afDraw();});}
function afDraw(){if(AD.tab!=='ff'||!/^#\/admin/.test(location.hash))return;var y=scrollY;route();scrollTo(0,y);}
/* 탭을 보고 있는 동안 1분마다 새 숫자로 */
setInterval(function(){if(document.hidden||!S||!S.admin||AD.tab!=='ff'||!/^#\/admin/.test(location.hash)||!AF.d||AF.err||(document.activeElement&&document.activeElement.tagName==='SELECT'))return;AF.at=scrollY;afLoad();afTime();},60000);
function afDay(k,u,i){var a=k.split('-').map(Number),t=new Date(Date.UTC(a[0],a[1]-1,a[2])),md=function(x){return (x.getUTCMonth()+1)+'/'+x.getUTCDate();};
  if(u==='month')return a[1]+'월'+(i?'':' <small>이번 달</small>');if(u==='week')return md(t)+' ~ '+md(new Date(+t+6*864e5))+(i?'':' <small>이번 주</small>');
  return md(t)+' <small>'+(i?'일월화수목금토'[t.getUTCDay()]:'오늘')+'</small>';}
function vAfTime(){var q=AF.u+'|'+AF.src+'|'+AF.cc;if(AF.tk!==q)afTime();var t=AF.t,sn=t&&t.since?new Date(+new Date(t.since)+324e5).toISOString().slice(0,10):'',C=[['land','방문'],['cta','시작'],['join','가입'],['paid','결제'],['refund','환불']];
  var h='<h2 class="adh">시기별</h2><div class="afs">'+[['day','하루'],['week','7일'],['month','한 달']].map(function(x){return '<button data-af="u:'+x[0]+'" aria-pressed="'+(AF.u===x[0])+'">'+x[1]+'</button>';}).join('')+'</div>';
  if(!t||(t.unit!==AF.u&&!t.err))return h+'<p class="sm">불러오는 중…</p>';if(t.err)return h+'<p class="err">불러오지 못했어요. <button class="lk" data-af="tre">다시 시도</button></p>';
  return h+'<table class="aft"><thead><tr><th scope="col">'+({day:'날짜',week:'월 ~ 일',month:'달'})[AF.u]+'</th>'+C.map(function(c){return '<th scope="col">'+c[1]+'</th>';}).join('')+'</tr></thead><tbody>'+t.rows.map(function(r,i){return '<tr><th scope="row">'+afDay(r.d,AF.u,i)+'</th>'+C.map(function(c,j){var n=r[c[0]]||0;if(j<2&&!n&&(!sn||r.d<sn&&(!t.rows[i-1]||t.rows[i-1].d<=sn)))return '<td class="z">–</td>';return '<td'+(n?'':' class="z"')+'>'+n+'</td>';}).join('')+'</tr>';}).join('')+'</tbody></table>'+
    '<p class="sm">그 시기에 있었던 일을 사람 수로 세요. 한국 시간이에요. –는 방문 기록을 시작하기 전이에요.'+(AF.u==='month'?' 방문 기록은 90일 뒤 지워져서 석 달까지 보여요.':'')+'</p>';}
function afList(o,nm,emp,keep){var a=Object.keys(o||{}).map(function(k){return [nm(k),o[k]];}),m={};a.forEach(function(x){m[x[0]]=(m[x[0]]||0)+x[1];});a=Object.keys(m).map(function(k){return [k,m[k]];});if(!keep)a.sort(function(x,y){return y[1]-x[1];});
  return a.length?'<ul class="afl">'+a.slice(0,8).map(function(x){return '<li><span>'+esc(x[0])+'</span><b>'+x[1]+'명</b></li>';}).join('')+'</ul>':'<p class="sm">'+(emp||'아직 없어요')+'</p>';}
function vAdFlow(){
  if((!AF.d||Date.now()-AF.dt>60000)&&!AF.busy&&!AF.err)afLoad();var d=AF.d;
  if(AF.err)return '<p class="err">불러오지 못했어요. <button class="lk" data-af="re">다시 시도</button></p>';
  if(!d)return '<p class="sm">불러오는 중…</p>';
  var s=d.steps,N=[['land','랜딩페이지 방문',''],['cta','시작 버튼 누름',''],['join','가입',''],['play','첫 강의 재생',''],['part','강의 조각 하나 끝냄',''],['pick','결제 화면 봄',''],['open','결제 창 엶',''],['paid','결제',''],['refund','환불','']];
  var mx=Math.max.apply(null,N.map(function(x){return s[x[0]]||0;}).concat(1)),wi=-1,wd=0;
  for(var i=1;i<8;i++){var a=s[N[i-1][0]]||0,b=s[N[i][0]]||0;if(a>=5&&a-b>0&&(a-b)/a>wd){wd=(a-b)/a;wi=i;}}
  var seg=function(k,v,t){return '<button data-af="'+k+':'+v+'" aria-pressed="'+(String(AF[k])===String(v))+'">'+t+'</button>';};
  var srcs=Object.keys(AFS).filter(function(k){return (d.src||{})[k]||AF.src===k;}),ccs=Object.keys(d.cc||{}).sort(function(x,y){return d.cc[y]-d.cc[x];});if(AF.cc&&ccs.indexOf(AF.cc)<0)ccs.push(AF.cc);
  var det={cta:function(){return '<h4>버튼을 안 누른 사람이 마지막으로 본 칸</h4>'+afList(d.deep,function(k){return AFD[+k]||k;},'',1);},
    join:function(){return '<p>구글 로그인 화면으로 간 사람 <b>'+s.login+'명</b></p>'+(d.inapp?'<p>인스타 · 틱톡 안 브라우저라 Chrome이나 Safari로 옮기라고 안내받은 사람 <b>'+d.inapp+'명</b></p>':'')+'<small>다른 브라우저로 옮겨 가입하면 방문과 이어지지 않을 수 있어요</small>';},
    play:function(){return '<h4>강의를 아직 안 튼 학생이 마지막으로 본 화면</h4>'+afList(d.noplay,afNm);},
    pick:function(){return '<h4>강의를 봤지만 결제하지 않은 학생이 마지막으로 본 화면</h4>'+afList(d.nopay,afNm);},
    paid:function(){var p=d.pay||{};return '<ul class="afl"><li><span>결제 창을 그냥 닫음</span><b>'+(p.close||0)+'명</b></li><li><span>카드가 안 됨</span><b>'+(p.fail||0)+'명</b></li></ul>';}};
  var h='<div class="afh"><div class="afs">'+seg('days',7,'7일')+seg('days',30,'30일')+seg('days',90,'90일')+'</div><div class="afs">'+seg('src','','모두')+srcs.map(function(k){return seg('src',k,AFS[k]+((d.src||{})[k]?' '+d.src[k]:''));}).join('')+'</div>'+
    (ccs.length?'<label class="afc">나라 <select data-afcc><option value="">모두</option>'+ccs.map(function(c){return '<option value="'+c+'"'+(AF.cc===c?' selected':'')+'>'+esc(afCc(c))+(d.cc[c]?' '+d.cc[c]:'')+'</option>';}).join('')+'</select></label>':'')+'</div>';
  h+=wi>0?'<p class="afw">가장 많이 멈춘 곳은 <b>'+N[wi-1][1]+' → '+N[wi][1]+'</b> 사이예요. '+(s[N[wi-1][0]])+'명 가운데 '+(s[N[wi-1][0]]-s[N[wi][0]])+'명이 여기서 멈췄어요.</p>':'<p class="afw">'+(d.since?'아직 사람이 적어요. 단계마다 5명이 넘으면 가장 많이 멈춘 곳을 알려 드려요.':'아직 기록이 없어요. 새 페이지가 올라간 뒤부터 쌓여요.')+'</p>';
  h+='<ol class="aff">'+N.map(function(x,i){var n=s[x[0]]||0,p=i?s[N[i-1][0]]||0:0,dn=p-n,k=det[x[0]],op=AF.op===x[0],rf=x[0]==='refund';
    var t='<span class="afn">'+x[1]+(x[0]==='join'&&!AF.src&&!AF.cc?'':'')+'</span><span class="afb"><i style="width:'+(n?Math.max(1.5,n/mx*100):0)+'%"></i></span><b class="afv">'+n+'<small>명</small></b><span class="afx">'+(i&&!rf&&dn>0?'−'+dn:rf&&n?'결제한 '+p+'명 중':'')+'</span>';
    return '<li class="'+(i===wi?'bad':'')+(rf?' rf':'')+'">'+(k?'<button data-af="op:'+x[0]+'" aria-expanded="'+op+'">'+t+'<i class="pgch" aria-hidden="true"></i></button>'+(op?'<div class="afd">'+k()+'</div>':''):'<div class="afr">'+t+'</div>')+'</li>';}).join('')+'</ol>'+
    '<p class="sm">방문은 화면을 직접 움직인 기기 수, 가입부터는 학생 수예요. 관리자와 시험 계정, 로봇은 빠져 있어요.'+(d.since?' 기록 시작 '+ofWhen(d.since):'')+'</p>';
  h+=vAfTime();
  var R=d.refunds||[],W=d.rfwhy||{},wn=function(k){var x=RFW.filter(function(y){return y[0]===k;})[0];return x?x[1]:k;};
  h+='<h2 class="adh">환불한 학생</h2><p class="sm">최근 90일 · 위에서 고른 것과 상관없이 모두 보여요</p>'+(R.length?'<ul class="afz">'+R.map(function(r){var dd=Math.floor(r.hours/24);
      return '<li><b>'+esc((LV[r.level]||{}).ko||r.level)+' · 결제 '+(r.hours<24?r.hours+'시간 뒤':dd+'일 뒤')+'</b><span>강의 조각 '+r.parts+'개, '+Math.round(r.secs/60)+'분 공부'+(r.last?' · 마지막 화면 '+esc(afNm(r.last)):'')+'</span><small>'+(r.why?esc(wn(r.why)):'까닭은 안 남겼어요')+(r.cc?' · '+esc(afCc(r.cc)):'')+' · '+ofWhen(r.at)+'</small></li>';}).join('')+'</ul>':'<p class="sm">아직 없어요</p>')+
    (Object.keys(W).length?'<h4 class="afq">고른 까닭</h4>'+afList(W,wn):'')+(d.rfopen?'<p class="sm">환불 신청 단추를 누른 학생 '+d.rfopen+'명</p>':'');
  return h;}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-af]');if(!b)return;var a=b.dataset.af.split(':');if(a[0]==='re'){AF.err=0;route();return;}if(a[0]==='tre'){AF.tk='';var y0=scrollY;route();scrollTo(0,y0);return;}if(a[0]==='u'){AF.u=a[1];var y1=scrollY;route();scrollTo(0,y1);return;}var y=scrollY;if(a[0]==='op'){AF.op=AF.op===a[1]?'':a[1];route();scrollTo(0,y);return;}AF[a[0]]=a[0]==='days'?+a[1]:a[1];AF.at=y;afLoad();route();scrollTo(0,y);});
document.addEventListener('change',function(e){if(e.target&&e.target.dataset&&e.target.dataset.afcc!==undefined){AF.cc=e.target.value;afLoad();}});
