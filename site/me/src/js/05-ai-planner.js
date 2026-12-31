/* ---------- AI · 목표 (앱과 같은 기록) ---------- */
var AIS=[
 {id:'ai_star',ko:'주황 별빛',es:'Luz naranja',price:0,c1:'#FFF4EA',c2:'#F2A65A',c3:'#C07A2C',ink:'#5A3A1E',
  hi:{ko:'오늘의 목표!',es:'¡Tu meta de hoy!'},ask:{ko:'오늘은 얼마나 해 볼까요?',es:'¿Cuánto hacemos hoy?'},ok:{ko:'좋아요! 오늘은 {m}분이에요',es:'¡Bien! Hoy son {m} min'},done:{ko:'오늘 목표 끝! 내일 또 만나요',es:'¡Meta cumplida! Nos vemos mañana'},intro:{ko:'차근차근 함께 갈게요',es:'Vamos paso a paso'},me:{ko:'따뜻한 별빛처럼, 매일 조금씩 앞으로 가도록 옆에서 챙겨 줄게요.',es:'Como una luz cálida, te acompaño para avanzar un poco cada día.'}},
 {id:'ai_bubble',ko:'비눗방울',es:'Burbuja',price:200,c1:'#F6F1FF',c2:'#C9B6FF',c3:'#8A5AAE',ink:'#4E3A7A',
  hi:{ko:'퐁! 오늘의 목표!',es:'¡Pop! ¡Meta de hoy!'},ask:{ko:'오늘은 얼마나 할래?',es:'¿Cuánto hacemos hoy?'},ok:{ko:'퐁! 오늘은 {m}분 가자!',es:'¡Pop! ¡Hoy {m} min!'},done:{ko:'퐁! 다 했다! 내일 또 놀자',es:'¡Pop! ¡Listo! Mañana más'},intro:{ko:'같이 신나게 해 보자!',es:'¡Vamos a divertirnos!'},me:{ko:'가볍고 신나게! 공부가 놀이처럼 느껴지게 톡톡 응원할게.',es:'¡Ligera y alegre! Te animo para que estudiar se sienta como un juego.'}},
 {id:'ai_firefly',ko:'별자리 반딧불',es:'Luciérnagas',price:150,c1:'#26234E',c2:'#6F68B8',c3:'#C9C3F0',ink:'#F3EEDC',
  hi:{ko:'오늘의 목표예요',es:'Tu meta de hoy'},ask:{ko:'오늘은 별을 몇 개 켜 볼까요?',es:'¿Cuántas estrellas encendemos hoy?'},ok:{ko:'오늘은 {m}분, 별을 하나씩 켜요',es:'Hoy {m} min, una estrella a la vez'},done:{ko:'오늘 별을 다 켰어요. 편히 쉬어요',es:'Encendiste todas. Descansa'},intro:{ko:'조용히 곁에서 비춰 줄게요',es:'Te acompaño en silencio'},me:{ko:'밤하늘 별자리처럼, 공부한 날마다 별을 하나씩 켜 줄게요.',es:'Como una constelación, enciendo una estrella por cada día que estudias.'}},
 {id:'ai_ink',ko:'먹물 번짐',es:'Tinta coreana',price:200,c1:'#F7F1E3',c2:'#2E2724',c3:'#5E544C',ink:'#2E2724',
  hi:{ko:'오늘의 목표를 정하시오',es:'Elija la meta de hoy'},ask:{ko:'오늘은 얼마나 하겠소?',es:'¿Cuánto hará hoy?'},ok:{ko:'좋소. 오늘은 {m}분이오',es:'Bien. Hoy, {m} min'},done:{ko:'오늘 공부를 마쳤소. 내일 또 봅시다',es:'Terminó por hoy. Hasta mañana'},intro:{ko:'꾸준함을 함께 지키겠소',es:'Cuidaremos la constancia'},me:{ko:'붓으로 한 획씩 긋듯, 차분하고 꾸준하게 이끌어 드리겠소.',es:'Como un trazo de pincel, le guiaré con calma y constancia.'}}];
function aiOf(id){for(var i=0;i<AIS.length;i++)if(AIS[i].id===id)return AIS[i];return AIS[0];}
function myAI(){return aiOf((S.ai&&S.ai.ai)||'ai_star');}
function aiLine(a,k,o){var s=a[k][lang];if(o)for(var x in o)s=s.split('{'+x+'}').join(o[x]);return s;}
function aiCss(a){return 'background:'+a.c1+';border-color:'+a.c2+';color:'+a.ink;}
/* 2026-12-26 율미: 목표 날짜가 지나면 그 날짜로 계산하지 않아요(추천이 하루 40분 · 10쪽으로 뛰던 것). past = 지난 날짜 */
/* 2026-12-27 율미: '몇 주 만에 끝내기'를 없앰. 목표 날짜 = 이용 기간(씨앗 30일 · 새싹 · 꽃잎 60일)과 배우는 방법으로 정해지는 '새로 배우기를 마치는 날' */
function plan(){return Object.assign({},S.plan||{},{goal:mGoal(),past:''});}
/* 12/31 기간 30 · 60 · 60일에 맞춤. 앱 plan.js의 챕터 날수(6.5 · 6 · 5.7)와 같은 셈 */
var MLEARN={LH:[26,24,14],SS:[56,52,26],GE:[56,52,26]};
/* 실제로 산 기간(시작 ~ 끝, 한국 날짜). 전에 50일로 산 학생과 무료로 늘린 학생도 제 날수로 셈. 끝이 아주 먼 계정 · 묶음은 기본 기간 */
function mTotal(lv){var b=lv==='LH'?30:60,p=mine().filter(function(x){return x.level===lv;})[0],n=p&&!p.pack&&p.starts_at&&p.ends_at?kstN(new Date(p.ends_at))-kstN(new Date(p.starts_at)):0;return n>=3&&n<=b*2+10?n:b;}
/* '먼저'는 강의를 날마다 한 조각씩이라 산 기간과 상관없이 같은 날에 끝남. 나머지는 산 기간에 맞춰 늘림 */
function mLearn(lv,st){var T=mTotal(lv),k=st==null?mSt():st,m=(MLEARN[lv]||MLEARN.SS)[k];return Math.max(1,Math.min(T-1,k===2?m:Math.round(m*T/(lv==='LH'?30:60))));}
/* 남은 강의를 몇 번에 나눠 보나: 한 번에 한 조각(조각을 모르면 15분) */
function lecLeft(lv){return lessonsOf(lv).reduce(function(a,L){if(L.done)return a;var P=ptOf(L.id),w=L.duration?Math.max(0,L.duration-(L.seconds||0))/60:L.minutes||15,q;if(P&&P.ready&&(P.parts||[]).length){q=ptSeen(L.id);return a+Math.max(1,P.parts.filter(function(x){return q.indexOf(x.no)<0;}).length);}return a+Math.ceil(w/15);},0);}
function mSt(){return typeof TUNE!=='undefined'&&TUNE&&[0,1,2].indexOf(TUNE.st)>=0?TUNE.st:1;}
function mGoal(st){if(!isPaid())return '';var lv=curLevel(),T=mTotal(lv),L=mLearn(lv,st),t0=todayISO(),end=axEnd(),far=end?dgDays(end)-1:0,d=new Date(t0+'T00:00:00');
  if(!end||far>T+40){d.setDate(d.getDate()+L-1);return localISO(d);} /* 끝나는 날이 아주 먼 계정(관리자 등)은 오늘부터 셈 */
  d=new Date(end+'T00:00:00');d.setDate(d.getDate()-(T-L));var g=localISO(d);if(end<t0)return '';
  /* 밀렸거나 배우는 날이 지났으면 몰아서 시키지 않고, 하루 한 조각 · 4쪽으로 끝나는 날까지 늦춤(이용 기간 안에서만) */
  var R=dgRemain(lv),q=Math.max(lecLeft(lv),Math.ceil(R.b/4));if(q){d=new Date(t0+'T00:00:00');d.setDate(d.getDate()+q-1);d=localISO(d);if(d>g)g=d;}
  return g<t0||g>end?end:g;}
/* 30일 중 며칠째: 이용권이 시작한 날부터 */
function mDay(){var lv=curLevel(),T=mTotal(lv),end=axEnd();if(!end||!isPaid())return null;var en=endOf(lv),left=kstN(new Date(en))-kstN(Date.now());if(left>T+40||left<0)return null;T=Math.max(T,left);return {n:Math.min(T,Math.max(1,T-left+1)),T:T,left:left,end:end};}
function todayKey(){var d=String(S.today||'').replace(/-/g,'');return d||localISO(new Date()).replace(/-/g,'');}
function todayPick(){var p=plan().pick;return p&&p.d===todayKey()?p.v:null;}
function daySec(iso){var a=(S.days||[]).filter(function(x){return x.d===iso;});return a.length?a[0].s:0;}
function localISO(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}/* 12/23 시연: 달력 '오늘'이 UTC로 하루 밀리던 것 → 기기 시간 기준 */function todayISO(){return localISO(new Date());}
/* 2026-12-29 14:49 사장님: 오늘의 카드는 어느 나라에서든 한국 시간 자정에 새로 */
function kstISO(){return new Date(Date.now()+324e5).toISOString().slice(0,10);}
/* 남은 공부량(분): 강의마다 영상 + 교재 10분, 영상 길이를 모르면 15분으로 */
/* 2026-12-24: 강의 길이는 어디서나 같은 숫자(영상 길이를 분으로 반올림) */
function lmin(L){return L.duration?Math.max(1,Math.round(L.duration/60)):(L.minutes||0);}
function remainMin(lv){return lessonsOf(lv).reduce(function(a,L){if(L.done)return a;var v=L.minutes||15,w=L.duration?Math.max(0,(L.duration-L.seconds)/60):v;return a+w+10+20;},0);}
var MULT={low:0.6,mid:1,high:1.5};
function avgMin(lv,g){var r=remainMin(lv),d=Math.max(1,Math.ceil((new Date(g+'T00:00:00')-new Date(todayISO()+'T00:00:00'))/86400000)+1);return Math.max(5,Math.ceil(r/d/5)*5);}
function baseMin(lv){var g=plan().goal;return Math.max(10,Math.min(60,g?avgMin(lv,g):(plan().min||20)));}
function finishFor(lv,m){var r=remainMin(lv);if(!r)return null;var n=Math.ceil(r/Math.max(5,m));var d=new Date(todayISO()+'T00:00:00');d.setDate(d.getDate()+n-1);return localISO(d);}
function fmtShort(iso){var d=new Date(iso+'T00:00:00');return lang==='ko'?(d.getMonth()+1)+'월 '+d.getDate()+'일':d.toLocaleDateString('es',{day:'numeric',month:'short'});}
/* 2026-12-25 율미: AI가 나올 때는 늘 그 AI의 색 배경(빛)도 같이 나와요. 큰 무대(ax-orb · 시작 화면 · AI 고르기)는 이미 배경이 있어서 그림만 */
/* 2026-12-25 율미: AI 배경은 AI 화면과 같은 색으로 어디서나 같이 (홈 플래너 칸 · 내 수업 AI 줄 · 강의실 AI 줄) */
var AIBG={ai_star:'radial-gradient(60% 80% at 90% 0%,#FFE2C2 0%,transparent 70%),radial-gradient(50% 70% at 0% 100%,#FFEBD6 0%,transparent 70%),#FFF8F1',
  ai_bubble:'linear-gradient(160deg,#F6F1FF 0%,#FDF4FB 50%,#EEF6FF 100%)',
  ai_firefly:'radial-gradient(60% 90% at 85% 0%,#DCD8F4 0%,transparent 70%),linear-gradient(160deg,#EEECF9,#F4F2FB 60%,#E9E7F6)',
  ai_ink:'radial-gradient(40% 60% at 92% 10%,rgba(46,39,36,.07),transparent 70%),radial-gradient(35% 60% at 4% 90%,rgba(46,39,36,.06),transparent 70%),#F7F1E3'};
function aiBgCss(a){return '--a1:'+a.c1+';--a2:'+a.c2+';--abg:'+(AIBG[a.id]||AIBG.ai_star);}
function aiFace(a,cls){var id=a.id.replace('_','-');if(!cls||cls==='aim')return img(id,'',cls||'aif');
  return '<span class="aiw '+cls+'" style="--a1:'+a.c1+';--a2:'+a.c2+'">'+img(id,'','aiwi')+'</span>';}
function lvlOfDay(sec){var t=baseMin(curLevel())*60;if(!sec)return 0;var r=sec/t;return r<0.7?1:r<=1.3?2:3;}
function legend(){return '<p class="lgd"><span><i class="lv1"></i>'+t('pk_low')+'</span><span><i class="lv2"></i>'+t('pk_mid')+'</span><span><i class="lv3"></i>'+t('pk_high')+'</span></p>';}
function monthCal(home){
  var d0=new Date(todayISO()+'T00:00:00'),y=d0.getFullYear(),mo=d0.getMonth(),first=new Date(y,mo,1),off=(first.getDay()+6)%7,n=new Date(y,mo+1,0).getDate(),cells='';
  var hd=(lang==='ko'?['월','화','수','목','금','토','일']:['L','M','X','J','V','S','D']).map(function(x){return '<span class="h">'+x+'</span>';}).join('');
  for(var i=0;i<off;i++)cells+='<span></span>';
  var cnt=0;
  for(var dd=1;dd<=n;dd++){var iso=y+'-'+String(mo+1).padStart(2,'0')+'-'+String(dd).padStart(2,'0'),lv=lvlOfDay(daySec(iso));if(lv)cnt++;
    cells+='<span class="c lv'+lv+(iso===todayISO()?' td':'')+'">'+dd+'</span>';}
  var tot=(S.days||[]).filter(function(x){return x.s>0;}).length;
  return '<div class="mcal'+(home?' hc':'')+'"><div class="wkh"><b>'+(lang==='ko'?(mo+1)+'월 출석':d0.toLocaleDateString('es',{month:'long'}))+'</b><span class="sm">'+t('daysStudied',{n:cnt})+(home?' · '+t('totalDays',{n:tot}):'')+'</span></div><div class="cal">'+hd+cells+'</div>'+legend()+'</div>';
}
/* 2026-12-21 율미 결정(AI 트레이너 시안 1 + 최근 2주 공부): AI = 맞춤 트레이너. 고르면 바로 계획이 다시 맞춰짐 */
