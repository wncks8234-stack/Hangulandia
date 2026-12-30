/* ---------- 2026-12-24 율미 결정: 왼쪽 계정 칸 · 결제 관리 창 · 계정 탈퇴 ---------- */
function myMeta(){try{var a=store();var b=a.at.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');return JSON.parse(decodeURIComponent(escape(atob(b)))).user_metadata||{};}catch(e){return {};}}
function myPic(){var m=DEMO?{}:myMeta();var u=m.avatar_url||m.picture||'';return /^https:\/\//.test(u)?u:'';}
function acctCard(){var nm=S.name||'',pic=myPic(),ini=(nm||S.email||'?').charAt(0).toUpperCase();
  return '<div class="acb"><span class="acp">'+(pic?'<img src="'+esc(pic)+'" alt="" referrerpolicy="no-referrer">':esc(ini))+'</span><span class="aci"><b><span class="acnm">'+esc(nm||(lang==='ko'?'내 계정':'Mi cuenta'))+'</span>'+acDots()+'</b><small>'+GLOGO+'<span>'+esc(S.email||'')+'</span></small></span></div>';}
/* 2026-12-24 율미: 레벨 훈장. 완주한 레벨(강의 · 교재 100% + 앱 100%)은 영구히 남아요. 계정 칸 = 작은 점 3개, 결제 관리 = 훈장 줄 */
var BADGE={};
function acDots(){var ko=lang==='ko',L=['LH','SS','GE'],got=L.filter(function(l){return BADGE[l];});if(!got.length)return '';
  return '<span class="acdots" title="'+esc((ko?'완주: ':'Completado: ')+got.map(lvName).join(' · '))+'">'+L.map(function(l){return '<i'+(BADGE[l]?' style="background:'+BMRC[l].rc[0]+'"':'')+'></i>';}).join('')+'</span>';}
function bmMini(l,v,mode){var k=BMRC[l],R=[24,16],lock=mode==='lock';
  var s='<svg viewBox="0 0 60 60" aria-hidden="true">'+R.map(function(r,i){var C=2*Math.PI*r,len=(C*Math.min(100,v[i])/100).toFixed(1);
    return '<circle cx="30" cy="30" r="'+r+'" fill="none" stroke="'+(lock?'#E8E3D8':k.tr)+'" stroke-width="6"/>'+(!lock&&v[i]?'<circle cx="30" cy="30" r="'+r+'" fill="none" stroke="'+k.rc[i]+'" stroke-width="6" stroke-linecap="round" stroke-dasharray="'+len+' '+C.toFixed(1)+'" transform="rotate(-90 30 30)"/>':'');}).join('');
  if(mode==='done')s+='<path d="M24.5 30.5l4 4 7.5-8" fill="none" stroke="'+k.rc[0]+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
  return s+'</svg>'+(lock?'<span class="bmbl">'+LOCKI+'</span>':'');}
function bmShelf(){var ko=lang==='ko',own=mine().map(function(p){return p.level;}),ap=BM.app||{};
  var mon=function(iso){var d=new Date(iso),y=d.getFullYear()!==new Date().getFullYear();return ko?(y?d.getFullYear()+'년 ':'')+(d.getMonth()+1)+'월 완주':'Completado '+d.toLocaleDateString('es',y?{month:'short',year:'numeric'}:{month:'short'}).replace('.','');};
  return '<ul class="bmsh" aria-label="'+(ko?'레벨 훈장':'Mis insignias')+'">'+['LH','SS','GE'].map(function(l){
    var c=lvCount(l),lec=c[1]?Math.round(c[0]/c[1]*100):0,app=+((ap[l]||{}).pct)||0,b=BADGE[l],mode,txt;
    if(b){mode='done';txt=mon(b);lec=app=100;}
    else if(own.indexOf(l)>=0){mode='on';txt=ko?'공부 중':'En curso';}
    else if(canBuy(l)&&!lec&&!app){mode='open';txt=ko?'결제할 수 있어요':'Disponible';}
    else if(lec||app){mode='stop';txt=ko?'멈춤 · 다시 결제하면 이어서':'En pausa';}
    else{mode='lock';txt=ko?'잠김':'Bloqueado';}
    return '<li class="'+mode+'"><span class="bmmi">'+bmMini(l,[lec,app],mode)+'</span><b>'+esc(lvName(l))+'</b><small>'+txt+'</small></li>';}).join('')+'</ul>';}
function acctBlock(route,langs){
  var ko=lang==='ko';
  return acctCard()+
   '<button class="acr'+(route==='billing'?' on':'')+'" data-act="bill">'+CI.pay+'<span>'+t('billing')+'</span></button>'+
   '<a class="acr'+(route==='app'?' on':'')+'" href="#/app">'+AIC.phone+'<span>'+(ko?'앱 받기':'Descargar la app')+'</span>'+(S&&!isPaid()?'<i class="acr-lk" title="'+lc('레벨 회원 전용','Solo con un nivel')+'">'+LOCKI+'</i>':'')+'</a>'+
   (S.admin?'<a class="acr'+(route==='admin'?' on':'')+'" href="#/admin">'+AIC.key+'<span>'+t('admin')+'</span></a>':'')+
   '<div class="acf">'+langs+'<button class="lk" data-act="logout">'+t('logout')+'</button></div>';
}
var AIC={phone:'<svg class="ci" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/></svg>',
 key:'<svg class="ci" viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2 2"/></svg>',
 x:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 q:'<svg class="ci" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5v.4M12 17h.01"/></svg>'};
var BM={open:0,data:null,err:0,del:0,busy:0,done:'',lv:''},PAYC={ld:0,d:null};
function money(a,c){if(a==null)return '';var n=+a,v=n%1?n.toFixed(2):String(n);c=c||'USD';return c==='USD'?'US$'+v:v+' '+c;}
function fmtDT(iso){var d=new Date(iso),hm=('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);return fmtDate(iso)+' · '+hm;}
function fmtMD(iso){var d=new Date(iso);return lang==='ko'?(d.getMonth()+1)+'월 '+d.getDate()+'일':d.toLocaleDateString('es',{day:'numeric',month:'long'});}
function billOpen(){navOpen(false);BM={open:1,data:null,err:0,del:0,busy:0,done:'',lv:''};bmDraw();
  rpc('my_refund_info').then(function(r){BM.rf=r||[];bmDraw();}).catch(function(){});rpc('my_payments').then(function(r){BM.data=r||{buys:[],gifts:[]};bmDraw();}).catch(function(){BM.err=1;bmDraw();});
  rpc('my_app_progress').then(function(r){BM.app=r||{};bmDraw();}).catch(function(){});
  rpc('my_level_badges').then(function(r){var n=Object.keys(BADGE).length;BADGE=r||{};bmDraw();if(Object.keys(BADGE).length!==n)route();}).catch(function(){});}
function billClose(){BM.open=0;var w=document.getElementById('bm');if(w)w.remove();document.documentElement.classList.remove('bmon');}
function bmExt(p){
  /* 2026-12-24 율미 결정: 무료 기간 늘리기. 씨앗 +3일 · 새싹 · 꽃잎 +5일, 레벨마다 1번(12/24 밤 율미: 결제마다 → 레벨마다), 끝나기 7일 전부터. 끝나면 다시 결제 */
  var ko=lang==='ko',n=p.level==='LH'?3:5,d=daysTo(p.ends_at);
  if(d>365)return '';
  var b=BM.data&&(BM.data.buys||[]).filter(function(x){return x.level===p.level&&x.status==='active';}).sort(function(x,y){return new Date(y.ends_at)-new Date(x.ends_at);})[0];
  if(!BM.data)return '';
  var usedX=(BM.data.buys||[]).filter(function(x){return x.level===p.level&&x.extended_at;})[0];if(usedX)b=usedX;
  if(b&&b.extended_at)return '<p class="bmext used">'+CI.ok+(ko?'무료 연장 '+(b.ext_days||n)+'일을 썼어요 · 다음은 다시 결제':'Ya usaste tu extensión gratis de '+(b.ext_days||n)+' días · después, vuelve a pagar')+'</p>';
  if(d>7)return '<p class="bmext later">'+CI.clock+(ko?'끝나기 7일 전부터 무료로 '+n+'일 늘릴 수 있어요':'7 días antes del final podrás sumar '+n+' días gratis')+'</p>';
  return '<button class="bmextb" data-act="ext" data-lv="'+p.level+'"'+(BM.busy?' disabled':'')+'><b>'+(ko?'무료로 '+n+'일 늘리기':'Sumar '+n+' días gratis')+'</b><small>'+(ko?'레벨마다 한 번만 쓸 수 있어요':'Una sola vez por nivel')+'</small></button>';
}
/* 2026-12-24 밤 율미: 환불은 14일 안 + 유료 영상을 실제로 본 시간 50분 이하. 지금 본 시간을 같이 보여 줘요 (서버 my_refund_info) */
function bmRfMin(l){var ko=lang==='ko',a=(BM.rf||[]).filter(function(x){return x.level===l;})[0];if(!a)return ko?' · 전액 환불':'';
  return a.ok?(ko?' · 본 시간 '+a.watched_min+'/50분 · 전액 환불':' · '+a.watched_min+'/50 min'):(ko?' · 50분 넘게 봐서 환불 조건 밖':' · más de 50 min vistos');}
function bmCancel(p){
  /* 2026-12-24 율미 결정: 구매 취소(철회 · botón de arrepentimiento)는 이용 중 카드 안에. 14일 안 전액 환불 */
  var ko=lang==='ko',d=BM.data;if(!d)return '';
  var r=(d.buys||[]).filter(function(x){return x.level===p.level&&x.status==='active'&&x.refund_until&&new Date(x.refund_until)>Date.now();}).sort(function(x,y){return new Date(y.at)-new Date(x.at);})[0];
  if(!r)return '';
  return '<a class="bmcan" href="'+(hmIs(r)?'https://refund.hotmart.com':'https://paddle.net')+'" target="_blank" rel="noopener"><span>'+(ko?'구매 취소(철회)':'Botón de arrepentimiento')+'</span><small>'+(ko?fmtMD(r.refund_until)+'까지':'Hasta el '+new Date(r.refund_until).toLocaleDateString('es',{day:'numeric',month:'short'}).replace('.',''))+bmRfMin(p.level)+' →</small></a>';
}
function bmExtGo(l){var ko=lang==='ko';BM.busy=1;bmDraw();if(!BM.open)route();
  rpc('extend_my_access',{p_level:l}).then(function(r){BM.busy=0;if(!BM.open&&(!r||!r.ok))route();
    if(!r||!r.ok){toast(r&&r.why==='used'?(ko?'이미 무료 연장을 썼어요':'Ya usaste tu extensión'):r&&r.why==='early'?(ko?'끝나기 7일 전부터 쓸 수 있어요':'Disponible 7 días antes del final'):t('netErr'));bmDraw();return;}
    toast(ko?r.days+'일 늘렸어요!':'¡Listo! Sumamos '+r.days+' días');
    Promise.all([rpc('my_space'),rpc('my_payments')]).then(function(a){S=a[0];BM.data=a[1];PAYC.d=a[1];var o0=parseInt((document.querySelector('.pgdl b')||{}).textContent,10);route();bmDraw();var b1=document.querySelector('.pgdl b');if(b1&&o0)moRoll(b1,o0,parseInt(b1.textContent,10));});
  }).catch(function(){BM.busy=0;toast(t('netErr'));bmDraw();});}
var BMRC={LH:{rc:['#C98A12','#E6B23A','#F0CF73'],tr:'#F5E8C4',ink:'#5A4214'},SS:{rc:['#4F7E3D','#86B36B','#B9D7A0'],tr:'#DDE9D2',ink:'#2F4526'},GE:{rc:['#BC4D67','#E2849A','#F0B6C4'],tr:'#F5DDE3',ink:'#5A2A35'}};
function bmStat(p){
  var d=daysTo(p.ends_at),tot=Math.max(1,Math.round((new Date(p.ends_at)-new Date(p.starts_at))/86400000)),c=lvCount(p.level);
  var d0=new Date(todayISO()+'T00:00:00'),dow=(d0.getDay()+6)%7,wk=0;
  for(var i=0;i<=dow;i++){var x=new Date(d0);x.setDate(d0.getDate()-dow+i);if(daySec(localISO(x)))wk++;}
  var ap=(BM.app||{})[p.level]||{done:0,all:p.level==='LH'?4:8,pct:0};
  return {d:d,tot:tot,left:Math.max(0,Math.min(100,Math.round(d/tot*100))),lec:c[1]?Math.round(c[0]/c[1]*100):0,lc:c,wk:wk,ap:ap};
}
function bmRings(p,st,big){
  /* 2026-12-24 율미: 링 2개. 바깥 = 강의 · 교재 진도, 안 = 앱 레벨 진도(챕터). 가운데 = 남은 날 */
  var k=BMRC[p.level]||BMRC.LH,ko=lang==='ko',R=[56,42],v=[st.lec,+st.ap.pct||0];
  var svg='<svg viewBox="0 0 128 128" aria-hidden="true">'+R.map(function(r,i){var C=2*Math.PI*r,len=(C*v[i]/100).toFixed(1);
    return '<circle cx="64" cy="64" r="'+r+'" fill="none" stroke="'+k.tr+'" stroke-width="10"/>'+(v[i]?'<circle class="bmrg" style="--len:'+len+';--c:'+C.toFixed(1)+';animation-delay:'+(i*.12)+'s" cx="64" cy="64" r="'+r+'" fill="none" stroke="'+k.rc[i]+'" stroke-width="10" stroke-linecap="round" stroke-dasharray="'+len+' '+C.toFixed(1)+'" transform="rotate(-90 64 64)"/>':'');}).join('')+'</svg>';
  return '<div class="bmrw'+(big?' big':'')+'" role="img" aria-label="'+esc((ko?'남은 기간 ':'Te quedan ')+st.d+(ko?'일':' días'))+'">'+svg+'<span style="color:'+k.ink+'"><b>'+st.d+'</b><small>'+(ko?'일 남음':'días más')+'</small></span></div>';
}
function bmLegend(p,st){var k=BMRC[p.level]||BMRC.LH,ko=lang==='ko';
  var row=function(i,n,val){return '<li><i style="background:'+k.rc[i]+'"></i><span>'+n+'</span><b>'+val+'</b></li>';};
  return '<ul class="bmlg">'+row(0,ko?'강의 · 교재':'Clases',st.lc[0]+' / '+st.lc[1]+(ko?'강':'')+' · '+st.lec+'%')+row(1,ko?'앱':'App',(ko?'챕터 ':'Cap. ')+st.ap.done+' / '+st.ap.all+' · '+(+st.ap.pct||0)+'%')+'</ul>';}
function bmDate(iso){var d=new Date(iso),ko=lang==='ko',y=d.getFullYear()!==new Date().getFullYear(),hm=('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);
  return (ko?(y?d.getFullYear()+'년 ':'')+(d.getMonth()+1)+'월 '+d.getDate()+'일':d.toLocaleDateString('es',y?{day:'numeric',month:'short',year:'numeric'}:{day:'numeric',month:'short'}).replace('.',''))+' '+hm;}
function bmRows(lv){
  var ko=lang==='ko',d=BM.data;if(!d)return '<p class="bmld">…</p>';
  var a=(d.buys||[]).concat(d.gifts||[]).filter(function(x){return !lv||(x.level===lv&&x.kind!=='gave_gift');}).sort(function(x,y){return new Date(y.at)-new Date(x.at);});
  if(!a.length)return '<p class="bmempty">'+(ko?'아직 결제 내역이 없어요':'Aún no hay pagos')+'</p>';
  return '<ul class="bml">'+a.map(function(p){
    var gv=p.kind==='gave_gift',gt=p.kind==='got_gift',days=+p.days||PDAY[p.level]||50;
    var name=(p.pack?lc('세 레벨 패키지','Los tres niveles'):esc(lvName(p.level)))+' '+(ko?days+'일':days+' días')+(p.ext_days?' <span class="bmx3">'+(ko?'+ 무료 '+p.ext_days+'일':'+ '+p.ext_days+' gratis')+'</span>':'');
    var ttl=gv?(ko?'선물 · ':'Regalo · ')+name:gt?(ko?'선물 받음 · ':'Regalo recibido · ')+name:name;
    var sub=bmDate(p.at)+(p.card?' · '+esc(p.card):'')+(gv&&p.to?' · '+esc(p.to):'');
    var rf=p.status==='refunded',st=rf?(ko?'환불됨':'Reembolsado'):gv&&p.status==='waiting'?(ko?'받기 전':'Sin abrir'):'';
    return '<li class="'+(rf?'off':'')+'"><span class="bmic'+(gv||gt?' g':'')+'">'+(gv||gt?CI.gift:CI.pay)+'</span><div class="bmt"><b>'+ttl+'</b><small>'+sub+'</small></div><div class="bma"><b>'+(gt?'—':esc(money(p.amount,p.currency)))+'</b>'+(st?'<em class="bms'+(rf?' rf':' wt')+'">'+st+'</em>':'')+'</div></li>';}).join('')+'</ul>';
}
function bmHelp(){var ko=lang==='ko';return '<div class="bmhelp"><a class="lk" href="https://paddle.net" target="_blank" rel="noopener">'+(ko?'영수증 다시 받기':'Recibo')+' (paddle.net) →</a><small>'+(ko?'영수증은 결제할 때 온 Paddle 메일에도 있어요':'El recibo también está en el correo de Paddle')+'</small></div>';}
function bmNext(){
  /* 2026-12-24 율미: 결제 관리 첫 화면 = 지금 이용 중 + 그 아래 다른 레벨. 학생이 다음에 무엇을 하면 되는지 한눈에 */
  var ko=lang==='ko',m=mine(),own=m.map(function(p){return p.level;}),L=function(a,b){return ko?a:b;};
  /* 2026-12-24 율미: 결제 관리는 '다음' 레벨만 (꽃잎 학생에게 씨앗 · 새싹을 권하지 않음) */
  var ORD=['LH','SS','GE'],top=Math.max.apply(null,own.map(function(l){return ORD.indexOf(l);}).concat([-1]));
  var ls=ORD.filter(function(l,i){return own.indexOf(l)<0&&i>top;});
  if(!ls.length)return '';
  var PREV={SS:'LH',GE:'SS'};
  var row=function(l){
    var ok=canBuy(l),pv=PREV[l],c=pv?lvCount(pv):[0,0],dn=pv&&lvDone(pv),mon=PDAY[l]+(ko?'일':' días');
    var price='<span class="bmnp">'+priceHtml(l)+' · '+mon+'</span>';
    if(LVOFF[l])return '<div class="bmnx">'+lvIcon(l,'bmnxi off')+'<div><b>'+esc(lvName(l))+'</b><small>'+L('곧 열려요','Muy pronto')+'</small></div><span class="bmnr">'+price+'</span></div>';
    if(ok)return '<a class="bmnx open" href="#/billing" data-act="bmgo">'+lvIcon(l,'bmnxi')+'<div><b>'+esc(lvName(l))+'</b><small>'+L('지금 결제할 수 있어요','Ya puedes comprarlo')+'</small></div><span class="bmnr">'+price+'<em>'+L('결제하기','Comprar')+' →</em></span></a>';
    /* 잠김: 이전 레벨 강의 → 시험 → 열림 */
    var st=!own.length&&l==='SS'?0:(dn?1:0),pvn=esc(lvName(pv));
    var steps=[L(pvn+' 강의 '+c[0]+'/'+c[1],'Clases de '+pvn+' '+c[0]+'/'+c[1]),L(pvn+' 시험','Examen de '+pvn),L(esc(lvName(l))+' 열림','Se abre '+esc(lvName(l)))];
    var how=dn?L(pvn+' 강의를 다 들었어요! 이제 '+'시험만 남았어요','¡Terminaste '+pvn+'! Solo falta '+'el examen'):(own.indexOf(pv)>=0?L(pvn+' 강의를 다 들으면 '+'시험이 열려요','Al terminar '+pvn+' se abre '+'el examen'):L('먼저 '+pvn+'부터 시작해요','Primero empieza por '+pvn));
    return '<div class="bmnx">'+lvIcon(l,'bmnxi off')+'<div><b>'+esc(lvName(l))+' <span class="bmlock">'+LOCKI+'</span></b><small>'+how+'</small>'+
      '<ol class="bmst">'+steps.map(function(x,i){return '<li class="'+(i<st?'dn':i===st?'on':'')+'"><i></i><span>'+x+'</span></li>';}).join('')+'</ol></div><span class="bmnr">'+price+(dn?'<a class="lk" href="#/lessons" data-act="bmgo">'+L('시험 보러 가기','Ir al examen')+' →</a>':own.indexOf(pv)>=0?'<a class="lk" href="#/lessons" data-act="bmgo">'+L('강의 이어 보기','Seguir clases')+' →</a>':'')+'</span></div>';
  };
  return '<p class="bmk"><span>'+L('다음 레벨','Siguientes niveles')+'</span></p><div class="bmnl">'+ls.map(row).join('')+'</div>';
}
function bmBody(){
  var ko=lang==='ko',m=mine();
  if(BM.done)return '<div class="bmdel"><h2 class="hand">'+(ko?'처리했어요':'Listo')+'</h2><p>'+BM.done+'</p></div>';
  if(BM.del){var keep=m.length>0;
    return '<div class="bmdel"><h2 class="hand">'+(ko?'계정을 탈퇴할까요?':'¿Quieres borrar tu cuenta?')+'</h2>'+
     '<p>'+(keep?(ko?'아직 이용 기간이 남아 있어요. 그래서 계정과 회원권은 그대로 두고, 공부 기록(강의 진도, 앱 기록, 당근, 카페)만 처음으로 돌아가요.':'Todavía tienes tiempo de acceso. Por eso tu cuenta y tu acceso se quedan, y solo se borra tu progreso (clases, app, zanahorias y café).')
       :(ko?'계정과 공부 기록이 모두 지워져요. 지운 뒤에는 되돌릴 수 없어요.':'Se borran tu cuenta y todo tu progreso. No se puede deshacer.'))+'</p>'+
     (keep?'<p class="sm">'+(ko?'결제 기록은 법에 따라 보관해요. 남은 기간까지 포함해 계정을 완전히 지우려면 ':'Los registros de pago se guardan por ley. Para borrar la cuenta por completo, incluido el tiempo que te queda, usa ')+'<a class="lk" href="/app/delete-account.html" target="_blank" rel="noopener">'+(ko?'계정 삭제 페이지':'la página de eliminación')+'</a>'+(ko?'를 써 주세요.':'.')+'</p>':'')+
     '<div class="bmbt"><button class="lk" data-act="deln">'+(ko?'돌아가기':'Volver')+'</button><button class="bmgo" data-act="delgo"'+(BM.busy?' disabled':'')+'>'+(BM.busy?'…':keep?(ko?'공부 기록 지우기':'Borrar mi progreso'):(ko?'탈퇴하기':'Borrar cuenta'))+'</button></div></div>';}
  var back='<button class="bmback" data-act="bmlv" data-lv="">←&nbsp;'+(ko?'결제 관리':'Mis pagos')+'</button>';
  if(BM.lv==='all')return back+'<p class="bmk"><span>'+(ko?'전체 결제 내역':'Todos los pagos')+'</span></p>'+bmRows()+bmHelp();
  if(BM.lv){var p=m.filter(function(x){return x.level===BM.lv;})[0];
    if(!p){BM.lv='';return bmBody();}
    var st=bmStat(p);
    return back+'<div class="bmdh">'+lvIcon(p.level,'bmni')+'<div><b>'+esc(lvName(p.level))+'</b></div></div>'+
      '<div class="bmdx">'+bmRings(p,st,true)+bmLegend(p,st)+'</div>'+
      '<div class="bmact">'+bmExt(p)+bmCancel(p)+'</div>'+
      '<p class="bmk"><span>'+(ko?'이 레벨 결제 내역':'Pagos de este nivel')+'</span></p>'+bmRows(p.level)+bmHelp();
  }
  var now=m.length?m.map(function(p){var st=bmStat(p);
      return '<button class="bmcard" data-act="bmlv" data-lv="'+p.level+'">'+bmRings(p,st)+'<div class="bmci"><span class="bmcn">'+lvIcon(p.level,'bmcl')+'<b>'+esc(lvName(p.level))+'</b></span>'+bmLegend(p,st)+'<span class="bmmore">'+(ko?'자세히 · 기간 늘리기 · 구매 취소':'Ver detalles')+' →</span></div></button>';}).join('')
    :'<div class="bmnow none"><div class="bmnt"><div><b>'+(ko?'열린 레벨이 없어요':'No tienes niveles abiertos')+'</b><small>'+(ko?'결제한 뒤 1~2분 안에 열려요':'Se abre 1–2 min después de pagar')+'</small></div></div></div>';
  return (m.length?'':bmShelf())+'<p class="bmk"><span>'+(ko?'지금 이용 중':'Ahora tienes')+'</span><a class="lk" href="#/billing" data-act="bmgo">'+(ko?'다시 결제 · 선물':'Volver a pagar · Regalar')+' →</a></p>'+now+
    bmNext()+
    '<button class="bmall" data-act="bmlv" data-lv="all"><span>'+CI.pay+(ko?'전체 결제 내역':'Todos los pagos')+'</span><i>→</i></button>'+
    '<p class="bmout"><button class="lk" data-act="del">'+(ko?'계정 탈퇴':'Borrar cuenta')+'</button></p>';
}
function bmDraw(){if(!BM.open)return;var w=document.getElementById('bm'),ko=lang==='ko';
  if(!w){w=document.createElement('div');w.id='bm';w.className='bmw';document.body.appendChild(w);document.documentElement.classList.add('bmon');}
  w.innerHTML='<div class="bmsc" data-act="bmx"></div><div class="bm" role="dialog" aria-modal="true" aria-labelledby="bmh"><div class="bmhd"><h2 id="bmh">'+(BM.del||BM.done?(ko?'계정 탈퇴':'Borrar cuenta'):t('billing'))+'</h2><button class="bmx" data-act="bmx" aria-label="'+(ko?'닫기':'Cerrar')+'">'+AIC.x+'</button></div><div class="bmbd">'+bmBody()+'</div></div>';
  var x=w.querySelector('.bmx');if(x&&!w._f){x.focus();w._f=1;}}
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&BM.open)billClose();});
function delGo(){var ko=lang==='ko';BM.busy=1;bmDraw();
  (DEMO?Promise.resolve({ok:true,mode:mine().length?'reset':'deleted'}):rpc('reset_or_delete_my_account')).then(function(r){
    BM.busy=0;BM.done=r&&r.mode==='reset'?(ko?'공부 기록을 처음으로 돌렸어요. 계정과 회원권은 그대로예요. 잠시 뒤 다시 로그인 화면으로 가요.':'Tu progreso volvió a cero. Tu cuenta y tu acceso siguen igual. En un momento vuelves al inicio.'):(ko?'계정을 지웠어요. 그동안 함께해 줘서 고마워요.':'Borramos tu cuenta. Gracias por estudiar con nosotros.');bmDraw();
    setTimeout(function(){if(!DEMO)logout();},3000);
  }).catch(function(){BM.busy=0;BM.del=0;BM.err=0;BM.done=ko?'지금은 처리하지 못했어요. 잠시 뒤 다시 해 주거나 질문하기로 알려 주세요.':'No se pudo hacer ahora. Intenta más tarde o escríbenos en Preguntas.';bmDraw();});}
function navLbl(k){return k==='study'?lc('내 수업','Mi clase'):k==='print'?lc('인쇄하기','Imprimir'):t(k);} /* 2026-12-24 율미: 메뉴 이름은 모두 Mi clase */
function shell(route,inner){
  var lv=curLevel(),end=endOf(lv),m=mine();
  var npop=shell._r!==route;shell._r=route;var nav=NAV.map(function(n){var on=route===n[0]||(route==='lesson'&&n[0]==='lessons');return '<a class="nv'+(on?' on'+(npop?' pop':''):'')+'" href="#/'+n[0]+'"'+(on?' aria-current="page"':'')+'><span class="nvi" aria-hidden="true">'+railSvg(n[0])+'</span>'+navLbl(n[1])+(!isPaid()&&(n[0]==='ai'||n[0]==='print')?'<span class="nvl">'+LOCKI+'</span>':'')+'</a>';}).join('');
  var tabs=[['home','home'],['lessons','study'],['ai','aiNav'],['more','more']].map(function(n){var on=route===n[0]||(route==='lesson'&&n[0]==='lessons');return '<a class="'+(on?'on':'')+'" href="#/'+n[0]+'">'+(n[0]==='lessons'?'<span class="tlong">'+navLbl(n[1])+'</span><span class="tshort">'+(lang==='ko'?'강의':'Clases')+'</span>':navLbl(n[1]))+'</a>';}).join('');
  var langs='<div class="lang"><button data-lang="ko" class="'+(lang==='ko'?'on':'')+'">한국어</button><button data-lang="es" class="'+(lang==='es'?'on':'')+'">Español</button></div>';
  return '<div class="app"><aside class="sb" aria-label="menu"><a class="lg hand" href="#/home">Coreana Yoolmi</a>'+
   '<nav>'+nav+'</nav>'+sideRain()+'<div class="ft">'+acctBlock(route,langs)+'</div></aside>'+
   '<main class="main'+(route==='lessons'?' rmain':'')+'"><div class="mtop"><div><a class="lg hand" href="'+(SA?'#/home':lang==='ko'?'/ko':'/')+'">Coreana Yoolmi</a><p class="mlv">'+(m.length?esc(lvName(lv))+(end?' · '+t('daysLeft',{d:daysTo(end)}):''):t('noLevel'))+'</p></div>'+langs+'</div><div class="wrap">'+inner+'</div></main>'+
   '<nav class="tabs" aria-label="menu">'+tabs+'</nav>'+
   railNav(route)+
   '<div class="mscr" data-act="mclose" aria-hidden="true"></div></div>';
}
var IMG='/_me/img/';
var BOOK={'LH-1':16,'LH-2':9,'LH-3':10,'LH-4':8};  /* 교재 쪽수 · 미리보기 그림이 있는 강의 */
function img(n,alt,cls){return '<img src="'+IMG+n+'.webp" alt="'+esc(alt||'')+'" class="'+(cls||'')+'" loading="lazy" decoding="async">';}
