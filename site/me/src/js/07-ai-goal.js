function vAI(){if(!isPaid())return shell('ai',lockPg(lc('AI 학습 플래너는 레벨을 시작하면 열려요','El planificador IA se abre con un nivel'),[lc('AI 4개 중 하나를 골라요','Elige una de las 4 IAs'),lc('성격과 말투, 학습 목표를 맞춰요','Ajusta su personalidad y tu meta'),lc('매일 오늘 할 일을 알려 줘요','Cada día te dice qué hacer')]));
  GLD={};tuneDef();try{if(TFIRST&&!localStorage.getItem('yl-tf')){var tf=new Date();localStorage.setItem('yl-tf',tf.getFullYear()+'-'+tf.getMonth()+'-'+tf.getDate());}}catch(e){}
  setTimeout(function(){aiGlide(true);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){aiGlide(true);});},0);if(isPaid()){tuneLoad();dgLoad();if(PT.d===null)ptLoad(function(){dgDraw();});}tvGo();
  var a=myAI(),p=plan(),pk=todayPick(),lv=curLevel(),b=baseMin(lv),ko=lang==='ko',dark=a.id==='ai_firefly';
  var mm=function(k,base){return Math.max(5,Math.round((base||b)*MULT[k]/5)*5);};
  if(isPaid()&&TNO&&!AX.seen){AX.chat='how';AX.seen=true;}
  var cssv='--a1:'+a.c1+';--a2:'+a.c2+';--a3:'+a.c3+';--ai:'+a.ink;
  var pt='';for(var q=0;q<16;q++){var x1=(q*37+11)%100,y1=(q*53+7)%100,z=6+(q*7)%14;pt+='<span style="left:'+x1+'%;top:'+y1+'%;--z:'+z+'px;--d:'+((q*0.7)%6).toFixed(1)+'s;--u:'+(7+(q*3)%9)+'s"></span>';}
  var bg='<div class="aibg aib-'+a.id+(dark?' dark':'')+'" aria-hidden="true">'+pt+'</div>';
  var orb=function(sz){return '<span class="ax-orb'+(sz?' '+sz:'')+'"><i class="ax-ring" aria-hidden="true"></i>'+aiFace(a,'')+'</span>';};
  var h;
  if(AX.chat){h=axChat(a,lv,b,mm,orb);}
  else{
    var sk=axStreak(),mo=todayISO().slice(0,7),dsm=(S.days||[]).filter(function(x){return String(x.d).slice(0,7)===mo&&x.s>0;}).length,m=pk?mm(pk):b;
    /* 2026-12-24 율미: AI 코치 정리(카드 3개) + 더 몽환적으로. 코치 한 줄 · 오늘 할 일 · 내 목표 */
    var cl=contLesson(),A=appToday(),aDone=A&&A.it.length?(A.done?A.it.length:0):0,aTot=A&&A.it.length?A.it.length:0;
    var todo=todoList(cl,pk||'mid'),left=todo.filter(function(x){return !x.ok;}).length+(aTot&&!A.done?1:0);
    var mw=meetWeb();
    var nx=cl.video?'<a class="pill ax-go" href="#/lesson/'+cl.id+'">'+lc('시작하기 · ','Empezar · ')+esc(t('lessonN',{n:cl.no}))+'</a>':(cl.pdf&&cl.open?'<button class="pill ax-go" data-pdf="'+esc(cl.pdf)+'">'+lc(cl.no+'강 교재 열기','Abrir material de la clase '+cl.no)+'</button>':'<a class="pill ax-go" href="#/app">'+lc('앱 열기','Abrir la app')+'</a>');
    var own=(S.ai&&S.ai.owned)||['ai_star'];
    var ais=AIS.map(function(x){var has=own.indexOf(x.id)>=0,on=a.id===x.id;return has?'<button class="ax-ai'+(on?' on':'')+'" data-ai="'+x.id+'" aria-pressed="'+on+'" style="--b1:'+x.c1+';--b2:'+x.c2+'"><span>'+aiFace(x,'')+'</span><small>'+esc(x[lang])+'</small></button>':'';}).join('');
    var hero='<section class="ax-hero ax-card ax-glass" style="--i:0"><span class="ax-mist" aria-hidden="true"><i></i><i></i><i></i></span><i class="ax-spark" style="left:18%;top:22%"></i><i class="ax-spark" style="right:16%;top:34%;animation-delay:-1.5s;width:7px;height:7px"></i><i class="ax-spark" style="left:30%;bottom:20%;animation-delay:-2.6s;width:6px;height:6px"></i>'+'<div class="ax-top"><div class="ax-orbw">'+orb('big')+'</div><div class="ax-txt'+(mw?' first':'')+'"><small class="ax-tt" id="axtt">'+esc(tuneName())+'</small><b class="ax-nm3">'+esc(a[lang])+'</b>'+
      (mw?'<p class="ax-say" id="axsay">'+esc(mtLine().join(' '))+'</p>':'')+tvHtml()+
      '</div>'+tunePad()+'</div></section>';
    /* 2026-12-24 율미: '트레이너 바꾸기'는 맨 위가 아니라 튜닝 칸 아래로 */
    var trs='<div class="ax-trw"><button class="lk ax-trb" data-axtr="1" aria-expanded="'+!!AX.tr+'">'+lc('AI 바꾸기','Cambiar de IA')+' ›</button>'+(AX.tr?'<div class="ax-ais n'+own.length+'">'+ais+'</div>'+(own.length<AIS.length?'<p class="ax-more">'+lc('다른 AI는 앱 상점에서 당근으로 데려올 수 있어요','Puedes traer otras IA desde la tienda de la app con zanahorias')+'</p>':''):'')+'</div>';
    var gl='<div class="tn-goal"><p class="dg-l mth-l" id="mthl">'+esc(mLine(TUNE.st))+'</p>'+(mDayLine()?'<p class="dg-l mth-d">'+esc(mDayLine())+'</p>':'')+
      /* 2026-12-31 14:21 사장님: 하루 양은 접지 않고 늘 펼쳐 둠(양옆 높이가 맞게) */'<div class="mth-x">'+dgCard()+'</div></div>';
    h='<div class="ax-st3">'+hero.replace(/<\/section>$/,tuneCard(gl,1)+tuneApplyBar()+trs+'<p class="ax-how">'+lc('미리 만든 학습 규칙으로 추천해요','Recomienda con reglas de estudio ya preparadas')+'</p></section>')+'</div>';
  }
  var out='<div class="ax'+(dark?' dark':'')+(AX.anim&&!axReduce()?' in':'')+'" style="'+cssv+';--tg:'+tuneGlow(TUNE.x)+';--tc1:'+tuneMist(TUNE.x,0)+';--tc2:'+tuneMist(TUNE.x,1)+';--tb:'+(5.5-TUNE.y*3.5).toFixed(2)+'s">'+h+'</div>';AX.anim=false;
  return shell('ai',bg+out);
}
/* 12/26: 튜닝에서 고른 목표 기준의 하루 분(저장 전에도 바로) */
/* 2026-12-26 율미: 하루 목표를 강의(분) · 교재(쪽) · 앱(미션 개수)으로 따로 정해요. {v,b,a}. 이 브라우저에 저장, 서버 함수(web_dgoal_*)가 있으면 서버에도 */
var DGL=(function(){try{var v=JSON.parse(localStorage.getItem('yl-dgoal')||'null');return v&&typeof v.v==='number'?v:null;}catch(e){return null;}})(),TDD=null;
var DGU={v:{s:5,m:60},b:{s:1,m:10},a:{s:1,m:3}};
/* 2026-12-26 율미: 며칠 만에 왔는지. 영상 · 교재(이 브라우저) · 앱을 연 날을 모두 봐요. 3일 넘게 쉬고 온 날은 '복습 1쪽 + 앱 미션 1개'만, 다음 날부터 원래 목표 */
function awayDays(){var tN=isoN(todayISO()),L=0,add=function(n){n=+n;if(n&&n<tN&&n>L)L=n;};
  (S.days||[]).forEach(function(x){if(x.s>0)add(isoN(x.d));});
  try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i)||'';if(k.indexOf('yl-pg-')===0)add(isoN(k.slice(6)));}}catch(e){}
  var A=S.appT||{},ap=false;Object.keys(A).forEach(function(l){try{var d=JSON.parse(A[l].snap).day;if(d===tN)ap=true;add(d);}catch(e){}});
  var st=appSt(),v=null;try{v=JSON.parse((st||{})['yoolmi-ai-visit']||'null');}catch(e){}
  if(v&&v.d){if(v.d===tN)add(v.gap?tN-v.gap:0);else add(v.d);}else if(ap&&!st)return 0;
  return L?tN-L:0;}
function isoN(iso){var p=String(iso).slice(0,10).split('-');return Math.round(Date.UTC(+p[0],+p[1]-1,+p[2])/864e5)||0;}
/* 앱에서 이 챕터를 시작하고 얼마나 자주 왔나(1 = 매일). 원래 띄엄띄엄 오는 학생은 쉬었다 온 것으로 보지 않음 */
function comeRate(){var rn=null;try{rn=JSON.parse((appSt()||{})['yoolmi-rnd-'+curLevel()]||'null');}catch(e){}var sp=rn&&rn.c&&rn.d?rn.d-rn.s+1:0;return sp>3?Math.min(1,rn.c/sp):1;}
function dgLight(){return isPaid()&&awayDays()>=3&&comeRate()>=.5;}
/* 2026-12-27 율미: 앱과 같은 계획. 강의는 천천히 사흘 · 골고루 이틀 · 먼저 하루에 한 조각(15분). 앱이 아직 앞 챕터를 연습 중이면 다음 강은 기다림. 날이 모자라면 더 자주, 더 많이 */
function lecPlan(){var L=contLesson(),lv=curLevel(),R=dgRemain(lv),td=isoN(todayISO()),g=plan().goal,d=g?dgDays(g):mLearn(lv),end=axEnd(),rn=null;
  try{rn=JSON.parse((appSt()||{})['yoolmi-rnd-'+lv]||'null');}catch(e){}
  var days=Math.max(1,Math.round(d*comeRate())),n=Math.max(1,lecLeft(lv)),st=end&&daysTo(endOf(lv))<=7?1/* 끝나기 7일 전부터는 미루지 않음 */:Math.max(1,Math.min([3,2,1][mSt()],n>1?Math.floor((days-1)/(n-1)):days)),v=15;/* 하루 최대 강의 한 조각(앱 dayFit과 같음, 12/27 사장님) */
  var last=(S.days||[]).reduce(function(a,x){var k=x.s>0?isoN(x.d):0;return k<td&&k>a?k:a;},0),today=daySec(todayISO())>0;
  var wait=!!(L&&rn&&rn.n&&L.level===lv&&L.no>rn.n&&!(L.seconds>0)&&td-rn.s<=8&&st>1);/* 한 챕터가 7일 남짓이라 8일까지만 */
  return {v:v,st:st,n:n,due:R.v>0&&(today||(!last||td-last>=st)&&!wait)};}
function lecTxt(P){return P.st===3?lc('사흘에 한 번 '+P.v+'분',P.v+' min cada 3 días'):P.st===2?lc('이틀에 한 번 '+P.v+'분',P.v+' min cada 2 días'):lc(P.v+'분',P.v+' min');}
function dgDay(){var D=dgRec(),P=lecPlan();return {v:P.due?P.v:0,b:D.b,a:D.a};}
function dGoal(){if(!isPaid())return null;var D=DGL||dgDay(),x=appShut();return dgLight()?{v:0,b:0,a:D.a&&!x?1:0,light:1}:x?Object.assign({},D,{a:0}):D;}
/* 오늘 앱 미션 개수: 앱이 정한 칸 수와 내 목표 중 작은 쪽(앱을 열기 전에는 어제 기준일 수 있어서) */
function dgAppN(){if(appShut())return 0;var D=dGoal(),A=appToday(),n=A&&A.it&&A.it.length?A.it.length:0;if(!D)return n||3;return DGL||D.light?(n?Math.min(n,D.a):D.a):(n||D.a);}
function dgRemain(lv){return lessonsOf(lv).reduce(function(o,L){if(!L.done){o.v+=L.duration?Math.max(0,(L.duration-(L.seconds||0))/60):(L.minutes||15);o.b+=BOOK[L.id]||10;}return o;},{v:0,b:0});}
function dgDays(iso){return Math.max(1,Math.ceil((new Date(iso+'T00:00:00')-new Date(todayISO()+'T00:00:00'))/864e5)+1);}
/* 새로 배우는 기간에 고르게 나눈 추천(2026-12-27: 적게 · 보통 · 많이 없앰) */
function dgRec(){var lv=curLevel(),R=dgRemain(lv),g=plan().goal,d=g?dgDays(g):mLearn(lv);
  return {v:[15,10,5][lecPlan().st-1],b:Math.min(6,Math.max(1,Math.ceil(R.b/d))),a:3,rec:1};}/* 하루에 많아도 강의 한 조각 · 교재 6쪽. v는 날마다로 나눈 평균 */ /* 앱 기본이 3칸 */
function dgCur(){return TDD||DGL||dgRec();}
function dgSame(a,b){return !!a&&!!b&&a.v===b.v&&a.b===b.b&&a.a===b.a;}
function dgTxt(k,n){return k==='v'?lc(n+'분',n+' min'):k==='b'?lc(n+'쪽',n+(n===1?' pág.':' págs.')):lc('미션 '+n+'개',n+(n===1?' misión':' misiones'));}
function dgAll(D){return ['v','b','a'].filter(function(k){return D[k]&&!(k==='a'&&appShut());}).map(function(k){return ({v:lc('강의','clase'),b:lc('교재','material'),a:lc('앱','app')})[k]+' '+(k==='v'&&D.rec?lecTxt(lecPlan()):dgTxt(k,D[k]));}).join(' · ');}
function dgBad(D){var R=dgRemain(curLevel());return (R.v>0&&!D.v)||(R.b>0&&!D.b);}
/* 강의를 다 보는 데 걸리는 날. 추천대로면 '며칠에 한 번'까지 셈 */
function dgLecD(D,R){if(!D.v||!(R.v>0))return 0;if(D.rec){var P=lecPlan();return (P.n-1)*P.st+1;}return Math.ceil(R.v/D.v);}
function dgEnd(D){var R=dgRemain(curLevel()),e=new Date(todayISO()+'T00:00:00');e.setDate(e.getDate()+Math.max(1,dgLecD(D,R),D.b?Math.ceil(R.b/D.b):0)-1);return localISO(e);}
/* 이대로 하면 언제 끝나는지 + 목표 날짜와 비교 */
function dgLine(D){var lv=curLevel(),R=dgRemain(lv),g=plan().goal,dv=dgLecD(D,R),en=axEnd(),db=D.b?Math.ceil(R.b/D.b):0;
  if(R.v+R.b<=0)return appShut()?lc('강의와 교재를 다 했어요. 교재로 복습해요','Ya terminaste todo. Repasa con el material'):lc('강의와 교재를 다 했어요. 앱으로 복습해요','Ya terminaste las clases y el material. Repasa en la app');
  if((R.v>0&&!D.v)||(R.b>0&&!D.b)){var w=!D.v?lc('강의','las clases'):lc('교재','el material');return lc(w+' 목표가 0이면 '+lvName(lv)+'을 끝까지 마칠 수 없어요','Sin '+(D.v?'el material':'las clases')+' no podrás terminar '+lvName(lv));}
  var n=Math.max(dv,db),e=new Date(todayISO()+'T00:00:00');e.setDate(e.getDate()+n-1);var iso=localISO(e);
  if(en&&iso>en)return lc('이대로 하면 이용 기간 안에 다 배우기는 어려워요','A este ritmo no alcanzas a ver todo');
  if(en&&isoN(en)-isoN(iso)<3)return lc('이대로 하면 새로 배우기는 '+fmtShort(iso)+'쯤 끝나요','Así terminas lo nuevo hacia el '+fmtShort(iso));
  return lc('이대로 하면 새로 배우기는 '+fmtShort(iso)+'쯤 끝나고, 그다음은 복습이에요','Así terminas lo nuevo hacia el '+fmtShort(iso)+' y luego toca repasar');}
/* 이용 기간이 얼마나 남았고, 지금 속도로 충분한지 */
function dgAcc(D){var end=axEnd(),R=dgRemain(curLevel());if(!end||R.v+R.b<=0)return '';var n=daysTo(endOf(curLevel()));if(n<1||n>400)return '';
  var a=lc('이용 기간은 '+n+'일 남았어요','Te '+(n===1?'queda 1 día':'quedan '+n+' días')+' de acceso');if(dgBad(D))return a;
  if(dgEnd({v:30,b:8})>end)return a+lc('. 꼭 보고 싶은 강부터 봐요','. Empieza por las clases que más te interesan');
  return a+(dgEnd(D)<=end&&isoN(end)-isoN(dgEnd(D))<3?lc('. 새로 배우기는 끝나지만 복습할 날이 거의 없어요','. Alcanzas a ver todo, pero casi sin días para repasar'):dgEnd(D)<=end?lc('. 지금 속도면 충분해요','. A este ritmo te alcanza bien'):lc('. 끝까지 보려면 하루 목표를 조금 늘려요','. Para terminar, sube un poco tu meta diaria'));}
/* 쉬고 와서 목표가 빠듯할 때만, 한 번만 물어요: 조금 더 하기 / 목표 늦추기 / 그대로 */
function tgKey(){try{var a=awayDays();if(a>=3)localStorage.setItem('yl-back',todayISO());var b=localStorage.getItem('yl-back');if(!b||isoN(todayISO())-isoN(b)>6||localStorage.getItem('yl-tight')===b)return '';return b;}catch(e){return '';}}
function tgCalc(){if(!isPaid()||!tgKey())return null;var g=plan().goal,D=DGL||dgRec(),R=dgRemain(curLevel());if(!g||R.v+R.b<=0||dgBad(D))return null;var e=dgEnd(D);if(e<=g)return null;
  var d=Math.max(1,dgDays(g)-(dgLight()?1:0)),N={v:Math.max(D.v,Math.ceil(R.v/d/5)*5),b:Math.max(D.b,Math.ceil(R.b/d)),a:D.a},end=axEnd(),w=Math.max(1,Math.ceil((isoN(e)-isoN(g)+(dgLight()?1:0))/7)),x=new Date(g+'T00:00:00');x.setDate(x.getDate()+w*7);
  var o={D:D,N:N.v<=30&&N.b<=8&&!dgSame(N,D)?N:null,w:w,g:localISO(x)};if(end&&o.g>end)o.g=e<=end&&end>g?end:'';o.end=o.g&&o.g===end;return o.N?o:null;}
function tgCard(){var T=tgCalc();if(!T)return '';var ch=T.N?['v','b'].filter(function(k){return T.N[k]!==T.D[k];}).map(function(k){return (k==='v'?lc('강의 ','clase '):lc('교재 ','material '))+dgTxt(k,T.N[k]);}).join(' · '):'';
  return '<div class="tgc" id="tgc"><p>'+lc('남은 계획을 어떻게 할까요?','¿Cómo seguimos con tu plan?')+'</p>'+
    (T.N?'<button data-tg="more"><b>'+(T.N.b>T.D.b+1||T.N.v>T.D.v+10?lc('하루에 조금 더 하기','Hacer algo más cada día'):lc('조금 더 하기','Hacer un poco más'))+'</b><small>'+esc(lc('하루 ','Al día: ')+ch)+'</small></button>':'')+
    '<button class="tgk" data-tg="keep">'+lc('지금 그대로 둘게요','Dejarlo como está')+'</button></div>';}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-tg]');if(!b)return;var T=tgCalc(),k=b.dataset.tg,fin=function(){try{localStorage.setItem('yl-tight',localStorage.getItem('yl-back')||'');}catch(x){}route();};
  if(k==='more'&&T&&T.N){dgSave(T.N);try{localStorage.setItem('yl-more',todayISO());}catch(x){}fin();}
  else fin();});
function dgCard(){var D=dgCur(),CL=contLesson(),row=function(k,ic,lab,sm){return '<li><img src="'+IMG+ic+'.webp" alt=""><span><b>'+lab+'</b><small>'+sm+'</small></span><span class="dg-s"><button data-dgs="'+k+'-" aria-label="'+lab+' '+lc('줄이기','menos')+'"'+(D[k]<=0?' disabled':'')+'>−</button><output id="dg-'+k+'">'+(!D[k]?lc('안 함','Nada'):k==='v'&&D.rec?(function(P){return dgTxt('v',P.v)+(P.st>1?'<small style="display:block;font-size:12px;font-weight:400;line-height:1.3">'+(P.st===3?lc('사흘에 한 번','cada 3 días'):lc('이틀에 한 번','cada 2 días'))+'</small>':'');})(lecPlan()):dgTxt(k,D[k])+(k==='v'?'<small style="display:block;font-size:12px;font-weight:400;line-height:1.3">'+lc('매일','cada día')+'</small>':''))+'</output><button data-dgs="'+k+'+" aria-label="'+lab+' '+lc('늘리기','más')+'"'+(D[k]>=DGU[k].m?' disabled':'')+'>+</button></span></li>';};
  return '<div id="dgc"><small class="tn-k">'+lc('하루 목표','Meta diaria')+'</small>'+(DGL||TDD?(dgSame(D,dgRec())?'':'<button class="lk dg-r" data-dgp="mid">'+lc('추천대로 하기','Usar lo recomendado')+'</button>'):'')+
    '<ul class="dg">'+row('v','dk-v',lc('강의','Clase'),CL&&!CL.video?lc('영상 준비 중','Video en camino'):lc('영상 보기','Ver el video'))+row('b','dk-b',lc('교재','Material'),lc('읽고 풀기','Leer y resolver'))+(appShut()?'':row('a','dk-a',lc('앱','App'),lc('하루 최대 3개','Máx. 3 al día')))+'</ul><p class="dg-l" aria-live="polite">'+esc(dgLine(D))+(dgAcc(D)?'<br>'+esc(dgAcc(D)):'')+'</p>'+'</div>';}
function dgDraw(f){var e=document.getElementById('dgc');if(!e)return;e.outerHTML=dgCard();tuneBar();if(f){var b=document.querySelector(f);if(b&&!b.disabled)b.focus({preventScroll:true});}}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-dgs],[data-dgp]');if(!b||b.disabled)return;
  if(b.dataset.dgp){TDD=dgRec();dgDraw('[data-dgp="'+b.dataset.dgp+'"]');return;}
  var k=b.dataset.dgs.charAt(0),up=b.dataset.dgs.charAt(1)==='+',D=Object.assign({},dgCur()),u=DGU[k];D[k]=Math.max(0,Math.min(u.m,D[k]+(up?u.s:-u.s)));
  if(!D.v&&!D.b&&!D.a){toast(lc('하나는 정해 주세요','Deja al menos una meta'));return;}
  TDD={v:D.v,b:D.b,a:D.a};dgDraw('[data-dgs="'+b.dataset.dgs+'"]');});
function dgSave(D){DGL={v:D.v,b:D.b,a:D.a};try{localStorage.setItem('yl-dgoal',JSON.stringify(DGL));}catch(e){}if(!DEMO&&DG_SV)rpc('web_dgoal_set',{p:DGL}).catch(function(){toast(t('netErr'));});}
var DG_SV=true,DG_LD=false;/* 서버 저장(16:07 승인): web_dgoal_get · set, 20261226000010 */
function dgLoad(){if(DEMO||!DG_SV||DG_LD)return;DG_LD=true;rpc('web_dgoal_get').then(function(v){if(!v&&DGL){DGL=null;try{localStorage.removeItem('yl-dgoal');}catch(e){}if(/#\/(ai|home)?$/.test(location.hash))route();return;}if(v&&typeof v.v==='number'&&!dgSame(v,DGL)){DGL={v:v.v,b:v.b,a:v.a};try{localStorage.setItem('yl-dgoal',JSON.stringify(DGL));}catch(e){}if(/#\/(ai|home)?$/.test(location.hash))route();}}).catch(function(){});}
/* 2026-12-26 율미: 공부 스타일이 오늘 할 일을 바꿔요. 복습형 = 지난 강 교재 1쪽 다시 보기, 도전형 = 미션보다 퀴즈 한 판 더 */
function stNow(){return isPaid()&&typeof TSAVED!=='undefined'&&TSAVED?TSAVED.st:1;}
function stPrev(L){return L?lessonsOf(L.level).filter(function(x){return x.no===L.no-1&&x.open;})[0]||null:null;}
function pgOf(id){return pgToday().filter(function(k){return k.indexOf(id+':')===0;}).length;}
/* 오늘 읽은 교재 쪽: 한 쪽을 8초 넘게 펴 두면 1쪽으로 세요 (이 브라우저에만) */
function pgToday(){try{return JSON.parse(localStorage.getItem('yl-pg-'+todayISO())||'[]');}catch(e){return [];}}
(function(){var acc={};setInterval(function(){if(document.hidden)return;var p=document.querySelector('.bkpane');if(!p||!p.clientHeight||!BD||!BD.id)return;var c=p.querySelectorAll('canvas,img');if(!c.length)return;
  var top=p.getBoundingClientRect().top+p.clientHeight/3,i=0;for(var j=0;j<c.length;j++)if(c[j].getBoundingClientRect().top<=top)i=j;
  var k=BD.id+':'+(i+1);acc[k]=(acc[k]||0)+2;if(acc[k]===8){var a=pgToday();if(a.indexOf(k)<0){a.push(k);try{localStorage.setItem('yl-pg-'+todayISO(),JSON.stringify(a));}catch(e){}}}},2000);})();
/* 2026-12-27 율미: AI와 배우는 방법 고르기(처음 한 번). 고르면 앱에서도 같음 */
/* 17:27 율미: AI 관리 화면과 이어지게 큰 구슬이 묻고, 글은 줄임. 말풍선 · 상자 세 개 → 한 장 안의 세 줄. 추천이 미리 골라져 있음 */
function axChat(a,lv,b,mm,orb){
  var k=lang==='ko'?0:1;if(AX.p==null)AX.p=1;
  return '<section class="ax-ask"><div class="ax-orbw">'+orb('big')+'</div><small class="ax-tt">'+esc(a[lang])+'</small><h2 class="ax-q">'+esc(mAsk())+'</h2>'+
    '<div class="ax-opts" role="radiogroup" aria-label="'+esc(mAsk())+'">'+TST.map(function(x,i){return '<button role="radio" aria-checked="'+(AX.p===i)+'" data-axp="'+i+'"><b>'+esc(x[k])+'</b><span>'+esc(TSTD[i][k])+'</span></button>';}).join('')+'</div>'+
    '<p class="ax-line" id="axline" aria-live="polite">'+esc(mLine(AX.p))+'</p>'+
    '<button class="pill ax-ok" data-axok="1">'+lc('이렇게 할게요','Hagámoslo así')+'</button></section>';
}
function axClick(el){
  if(el.dataset.axtr){AX.tr=!AX.tr;var ow=document.querySelector('.ax-trw'),tp=document.createElement('template');if(!ow){route();return true;}tp.innerHTML=vAI();var nw=tp.content.querySelector('.ax-trw');if(!nw){route();return true;}ow.replaceWith(nw);nw.querySelector('[data-axtr]').focus({preventScroll:true});
    if(AX.tr){[].forEach.call(nw.querySelectorAll('.ax-ai,.ax-more'),function(c,i){if(!axReduce()&&c.animate)c.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:280,delay:i*40,easing:'ease-out',fill:'backwards'});});nw.scrollIntoView({block:'nearest',behavior:axReduce()?'auto':'smooth'});}return true;}
  if(el.dataset.tnp){TDP=el.dataset.tnp;tunePick('[data-tnp]',el);return true;}
  if(el.dataset.axo){var k=el.dataset.axo;axGo(function(){AX.chat=k;AX.g=null;AX.p=null;route();});return true;}
  if(el.dataset.axx){axGo(function(){AX.chat=null;AX.g=null;AX.p=null;route();});return true;}
    if(el.dataset.axp){AX.p=+el.dataset.axp;[].forEach.call(document.querySelectorAll('[data-axp]'),function(b){b.setAttribute('aria-checked',+b.dataset.axp===AX.p);});var ln=document.getElementById('axline');if(ln){ln.textContent=mLine(AX.p);if(!axReduce()&&ln.animate)ln.animate([{opacity:0},{opacity:1}],{duration:220});}return true;}
  if(el.dataset.axok){el.disabled=true;TUNE.st=AX.p;tuneSave();cfgKeep();axGo(function(){AX.chat=null;AX.p=null;AX.anim=true;route();});return true;}
  return false;
}
function vMore(){
  var ko=lang==='ko',r=function(h,ic,tx,act){return '<li><'+(act?'button data-act="'+act+'"':'a href="'+h+'"')+' class="mrow">'+ic+'<span class="t">'+tx+'</span><span class="lk">→</span></'+(act?'button':'a')+'></li>';};
  return shell('more','<h1 class="hi hand">'+t('more')+'</h1><div class="macct">'+acctCard()+'</div><ul class="tbl more">'+
    r('',CI.pay,t('billing'),'bill')+r('#/help',AIC.q,t('help'))+r('#/app',AIC.phone,(ko?'앱 받기':'Descargar la app')+(isPaid()?'':(ko?' · 레벨 회원':' · con un nivel')))+(S.admin?r('#/admin',AIC.key,t('admin')):'')+
    '<li><button class="mrow" data-act="delopen"><span class="t sm">'+(ko?'계정 탈퇴':'Borrar cuenta')+'</span><span class="lk">→</span></button></li><li><span class="t">'+(ko?'언어':'Idioma')+'</span><div class="lang"><button data-lang="ko" class="'+(ko?'on':'')+'">한국어</button><button data-lang="es" class="'+(!ko?'on':'')+'">Español</button></div></li><li><button class="lk" data-act="logout">'+t('logout')+'</button></li></ul>');
}

/* 처음 들어왔을 때: AI 고르기 → 나의 목표 */
var OB={ai:null,t:0};
function vOnboard(){
  var h='';
  {var sel=OB.ai?aiOf(OB.ai):null;
    var TONE={ai_star:['다정하게 응원해요','Te anima con cariño'],ai_bubble:['신나게 놀듯이','Como un juego'],ai_firefly:['조용히 함께','Contigo, en calma'],ai_ink:['짧고 단단하게','Breve y firme']};
    var orbs=AIS.map(function(a){var on=OB.ai===a.id,tn=TONE[a.id]||['',''];return '<button class="obo-i'+(on?' on':'')+'" data-ai="'+a.id+'" aria-pressed="'+on+'" style="'+aiBgCss(a)+';--a3:'+a.c3+'"><span class="ax-orb"><i class="ax-ring" aria-hidden="true"></i>'+aiFace(a,'')+'</span><b class="hand">'+esc(a[lang])+'</b><small>'+esc(lang==='ko'?tn[0]:tn[1])+'</small></button>';}).join('');
    h='<div class="ob ob1'+(sel?' picked':'')+'" id="ob1"'+(sel?' style="'+aiBgCss(sel)+'"':'')+'><i class="ob1bg" aria-hidden="true"></i><h1 class="hand">'+lc('함께 공부할 AI를 골라요','Elige la IA que estudiará contigo')+'</h1><p class="ob1p">'+lc('누르면 인사해요. 나중에 언제든 바꿀 수 있어요.','Toca una y te saluda. Puedes cambiarla cuando quieras.')+'</p>'+
      '<div class="obo">'+orbs+'</div><div class="obsay" id="obsay" aria-live="polite">'+(sel?'<b class="hand">'+esc(aiLine(sel,'intro'))+'</b><p>'+esc(aiLine(sel,'me'))+'</p>':'')+'</div>'+
      '<p class="ob-b ob1b"><button class="lk" data-obre'+(sel?'':' hidden')+'>'+lc('다른 AI 보기','Ver otras')+'</button><button class="pill" data-ob="next"'+(sel?'':' disabled')+'>'+lc('이 AI와 시작하기','Empezar con esta IA')+'</button></p>'+
      /* 2026-12-31 11:55 사장님: 고르는 화면에서도 알림. 사람이나 대화형 AI로 오해하지 않게 */
      '<p class="ob1n">'+lc('추천과 말은 미리 만들어 둔 학습 규칙과 문장이에요','Sus consejos y frases salen de reglas de estudio ya preparadas')+'</p></div>';
  }
  return '<div class="obw">'+h+'</div>';
}
/* 고르는 순간: 고른 구슬이 가운데로 미끄러져 커지고, 나머지는 물러나고, 무대 색이 그 AI 색으로 번지고, '• • •' 뒤에 인사 */
function obEnter(){var w=document.getElementById('ob1');if(!w)return;if(!OB.ai)requestAnimationFrame(function(){w.classList.add('ready');});else{w.classList.add('ready');obCenter(w,true);}}
function obCenter(w,now){var on=w.querySelector('.obo-i.on'),box=w.querySelector('.obo');if(!on||!box)return;
  var r=on.getBoundingClientRect(),b=box.getBoundingClientRect(),dx=(b.left+b.width/2)-(r.left+r.width/2);
  on.style.setProperty('--dx',Math.round(dx)+'px');if(now)on.classList.add('still');}
function obPick(id){var w=document.getElementById('ob1');if(!w){OB.ai=id;route();return;}
  var a=aiOf(id),rd=axReduce();OB.ai=id;
  [].forEach.call(w.querySelectorAll('.obo-i'),function(b){var on=b.dataset.ai===id;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.classList.remove('still');b.style.removeProperty('--dx');});
  w.setAttribute('style',aiBgCss(a));w.classList.remove('picked');void w.offsetWidth;w.classList.add('picked');obCenter(w,rd);
  var say=document.getElementById('obsay');say.innerHTML='<span class="obdots" aria-hidden="true"><i></i><i></i><i></i></span>';
  clearTimeout(OB.t);OB.t=setTimeout(function(){say.innerHTML='<b class="hand">'+esc(aiLine(a,'intro'))+'</b><p>'+esc(aiLine(a,'me'))+'</p>';},rd?0:900);
  var nx=w.querySelector('[data-ob="next"]'),re=w.querySelector('[data-obre]');if(nx)nx.disabled=false;if(re)re.hidden=false;}
function obReset(){var w=document.getElementById('ob1');if(!w)return;OB.ai=null;w.classList.remove('picked');w.removeAttribute('style');
  [].forEach.call(w.querySelectorAll('.obo-i'),function(b){b.classList.remove('on','still');b.setAttribute('aria-pressed','false');b.style.removeProperty('--dx');});
  document.getElementById('obsay').innerHTML='';var nx=w.querySelector('[data-ob="next"]'),re=w.querySelector('[data-obre]');if(nx)nx.disabled=true;if(re)re.hidden=true;}

/* 2026-12-24 율미: 결제 전 학생 = 둘러보기 3장 + AI 코치 잠금. 무료 = 씨앗 1강 첫 조각(7분, 12/30 사장님)·교재 6쪽·오늘의 카드·레벨 테스트·질문하기 */
/* 2026-12-31 12:38 사장님: 관리자 계정도 학생 화면은 켠 레벨대로 보임(결제 전 · 후, 씨앗 · 새싹 · 꽃잎을 시험하려고). 관리자 화면은 이용권과 상관없이 S.admin만 봄 */
function isPaid(){return !!(S&&mine().length);}
/* 2026-12-29 사장님: 무료는 완전히 잠금. 뒤에 진짜 화면을 비치지 않음 */
function lockPg(tt,li){return '<section class="lkp"><span class="lkp-i">'+LOCKI+'</span><h1>'+tt+'</h1><ul>'+li.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul><p class="lkp-b"><a class="pill" href="#/billing">'+lc('레벨 보기','Ver niveles')+'</a><a class="lk" href="#/home">'+lc('무료로 할 수 있는 것','Qué puedo hacer gratis')+'</a></p></section>';}
function needOnboard(){return S&&S.ai&&!S.ai.picked&&isPaid();}
function saveAI(id,cb){/* 저장이 안 되면 고르는 화면을 다시 보여 줌(빈 화면으로 남지 않게) */rpc('web_set_ai',{p_ai:id}).then(function(r){if(r&&r.ok===false){toast(t('aiShop',{n:aiOf(id).price}));if(document.getElementById('ob1'))route();return;}if(r&&r.ai){S.ai={ai:r.ai,owned:r.owned,picked:r.picked};}cb&&cb();}).catch(function(){toast(t('netErr'));if(document.getElementById('ob1'))route();});}
function savePlan(p,cb){rpc('web_plan_set',{p:p}).then(function(r){if(r)S.plan=r;cb&&cb();}).catch(function(){toast(t('netErr'));});}

var RAILI={menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',home:'<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path class="mv" d="M9.500 20v-5h5v5"/>',lessons:'<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path class="mv" d="M10.5 9.5v5l4-2.5z"/>',ai:'<path class="mv" d="M12 4l1.8 4.6L18.5 10l-4.7 1.6L12 16l-1.8-4.4L5.5 10l4.7-1.4z"/><path d="M18 16l.7 1.6 1.6.6-1.6.6L18 20.4l-.7-1.6-1.6-.6 1.6-.6z"/>',billing:'<rect x="3.5" y="6" width="17" height="12" rx="2.5"/><path d="M3.5 10h17M7 14.5h4"/>',print:'<path d="M7 8.500V4h10v4.500"/><rect x="3.5" y="8.500" width="17" height="8" rx="2"/><path class="mv" d="M7 14h10v6H7z"/>',help:'<circle cx="12" cy="12" r="8.5"/><path d="M9.8 9.6a2.3 2.3 0 0 1 4.4.9c0 1.5-2.2 1.9-2.2 3.2"/><path d="M12 16.6v.1"/>'};
var RAILH=0;
function railPath(W,H,cy){var k=W/2;if(cy==null)return 'M'+k+' 0A'+k+' '+k+' 0 0 1 '+W+' '+k+'V'+(H-k)+'A'+k+' '+k+' 0 0 1 0 '+(H-k)+'V'+k+'A'+k+' '+k+' 0 0 1 '+k+' 0Z';
  /* 파인 곳이 끝에 가까우면(질문하기) 아래 둥근 모서리를 줄이고, 더 가까우면 끝의 둥근 선과 바로 이어요 */
  var cx=W-4,R=29,n=function(v){return Math.round(v*10)/10;},fl=function(f){var dx=W-f-cx,dy=Math.sqrt((R+f)*(R+f)-dx*dx);return {dy:dy,px:W-f+(cx-(W-f))/(R+f)*f,py:dy-dy/(R+f)*f};},A=fl(14),D=H-k-cy,f2=Math.min(14,(D*D-R*R+16)/(2*R+8)),
   o='M'+k+' 0A'+k+' '+k+' 0 0 1 '+W+' '+k+'V'+n(cy-A.dy)+'A14 14 0 0 1 '+n(A.px)+' '+n(cy-A.py),end='A'+k+' '+k+' 0 0 1 0 '+(H-k)+'V'+k+'A'+k+' '+k+' 0 0 1 '+k+' 0Z';
  if(D>0&&f2>.5){var B=fl(f2);return o+'A'+R+' '+R+' 0 0 0 '+n(B.px)+' '+n(cy+B.py)+'A'+n(f2)+' '+n(f2)+' 0 0 1 '+W+' '+n(cy+B.dy)+'V'+(H-k)+'A'+k+' '+k+' 0 0 1 '+k+' '+H+end;}
  var ex=k-cx,ey=H-k-cy,d=Math.sqrt(ex*ex+ey*ey),a=(R*R-k*k+d*d)/(2*d),h=Math.sqrt(Math.max(0,R*R-a*a)),mx=cx+ex/d*a,my=cy+ey/d*a,x1=mx+ey/d*h,y1=my-ex/d*h,x2=mx-ey/d*h,y2=my+ex/d*h;if(y2>y1){x1=x2;y1=y2;}
  return o+'A'+R+' '+R+' 0 0 0 '+n(x1)+' '+n(y1)+end;}
/* 가로 기둥: 세로 모양을 대각선으로 뒤집어 그려요(볼록이 아래로) */
function railSwap(d){return d.replace(/([MAV])([^MAVZ]*)/g,function(m,c,a){var n=a.trim().split(/[ ,]+/).map(Number);if(c==='M')return 'M'+n[1]+' '+n[0];if(c==='V')return 'H'+n[0];return 'A'+n[1]+' '+n[0]+' '+n[2]+' '+n[3]+' '+(1-n[4])+' '+n[6]+' '+n[5];});}
function railShape(){var r=document.querySelector('.rail');if(!r)return;
  /* 12/31: 조각·교재 고르기처럼 메뉴가 숨은 사이에 다시 그려지면 모양이 깨진 채 나와서, 다시 보일 때 한 번 더 맞춤 */
  if(window.ResizeObserver&&!r._ro){r._ro=new ResizeObserver(function(){railShape();});r._ro.observe(r);}
  if(!r.offsetWidth)return;var W=r.clientWidth,H=r.clientHeight,a=r.querySelector('a.on'),pa=r.querySelector('.rbg path'),sv=r.querySelector('.rbg');if(!pa)return;
  if(W>H){railGlide(r);return;}
  RAILH=H;
  var cy=null;if(a){var ra=a.getBoundingClientRect(),rb=r.getBoundingClientRect();cy=ra.top-rb.top+ra.height/2;}sv.setAttribute('viewBox','0 0 '+W+' '+H);pa.setAttribute('d',railPath(W,H,cy));}
window.addEventListener('resize',function(){railShape();});
function railSvg(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+RAILI[k]+'</svg>';}
/* 2026-12-30: 메뉴를 연 채 뒤로 가기 = 메뉴만 닫힘. 열 때 칸 하나를 쌓고(mn), 닫을 때 치움. q=1이면 치우지 않음 */
function navOpen(on,q){var d=document.documentElement,was=d.classList.contains('mnav');try{if(on&&!was&&window.matchMedia('(max-width:760px)').matches)history.pushState({mn:1},'');else if(!on&&was&&!q&&(history.state||{}).mn)history.back();}catch(e){}d.classList.toggle('mnav',!!on);var b=document.querySelector('.rail .rmenu');if(b)b.setAttribute('aria-expanded',on?'true':'false');}
/* 메뉴에서 다른 화면으로: 쌓아 둔 칸을 그 화면으로 바꿔 끼움 */
function navGo(h){if(!(history.state||{}).mn){navOpen(false,1);return false;}if(h===location.hash){navOpen(false);return true;}navOpen(false,1);location.replace(h);return true;}
function railNav(route){var ai=-1,pop=route!==railNav._r;railNav._r=route;
  var items=NAV.map(function(n,i){var on=route===n[0]||(route==='lesson'&&n[0]==='lessons')||(route==='books'&&n[0]==='lessons');if(on)ai=i;return '<a class="'+(on?'on'+(pop?' pop':''):'')+'" href="#/'+n[0]+'" aria-label="'+esc(navLbl(n[1]))+'"'+(on?' aria-current="page"':'')+'>'+railSvg(n[0])+'</a>';}).join('');
  var H=RAILH||320,W=56;
  setTimeout(railShape,0);
  return '<nav class="rail" aria-label="menu"><svg class="rbg" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true"><path d="'+railPath(W,H,ai<0?null:91+48*ai)+'"/></svg><button class="rmenu" data-act="mnav" aria-label="'+(lang==='ko'?'메뉴 열기':'Abrir menú')+'" aria-expanded="false">'+railSvg('menu')+'</button><i class="rball" aria-hidden="true"'+(ai<0?' style="display:none"':'')+'></i>'+items+'</nav>';}
/* 2026-12-25 율미: 메뉴를 누르면 노란 동그라미가 다음 자리로 밀려가요. 기둥의 볼록한 곳도 같이 따라가고, 지나가는 아이콘은 살짝 내려앉았다가 올라와요 */
var RG={x:null,to:null,t:0,from:0,raf:0};
function railDraw(r,x){var W=r.clientWidth,H=r.clientHeight,pa=r.querySelector('.rbg path'),b=r.querySelector('.rball');
  r.querySelector('.rbg').setAttribute('viewBox','0 0 '+W+' '+H);pa.setAttribute('d',railSwap(railPath(H,W,x)));
  if(b){b.style.display=x==null?'none':'block';if(x!=null)b.style.transform='translateX('+x.toFixed(2)+'px)';}
  [].forEach.call(r.querySelectorAll('a'),function(a){var c=a.offsetLeft+a.offsetWidth/2,k=x==null?0:Math.max(0,1-Math.abs(x-c)/40);k=k*k*(3-2*k);a.style.transform='translateY('+(24*k).toFixed(2)+'px)';a.style.color=k>.62?'#3F3129':'';});}
function railStep(now){RG.raf=0;var r=document.querySelector('.rail');if(!r||!r.offsetWidth||RG.to==null)return;
  var p=Math.max(0,Math.min(1,(now-RG.t)/RG.ms)),e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;RG.x=RG.from+(RG.to-RG.from)*e;railDraw(r,RG.x);
  if(p<1)RG.raf=requestAnimationFrame(railStep);else{RG.x=RG.to;railDraw(r,RG.x);}}
function railGlide(r){var a=r.querySelector('a.on'),to=a?a.offsetLeft+a.offsetWidth/2:null,W=r.clientWidth;
  if(to==null){cancelAnimationFrame(RG.raf);RG.raf=0;RG.x=RG.to=null;railDraw(r,null);return;}
  if(RG.x==null||RG.w!==W||axReduce()){cancelAnimationFrame(RG.raf);RG.raf=0;var nw=RG.x==null&&RG.w===W&&!axReduce();RG.w=W;RG.x=RG.to=to;railDraw(r,to);
    if(nw){var b=r.querySelector('.rball');if(b.animate)b.animate([{scale:.3,opacity:0},{scale:1,opacity:1}],{duration:300,easing:'cubic-bezier(.2,.8,.3,1.2)'});}return;}
  if(Math.abs(to-RG.to)>.5){RG.from=RG.x;RG.to=to;RG.t=performance.now();RG.ms=Math.min(560,360+Math.abs(to-RG.x)*.7);if(!RG.raf)RG.raf=requestAnimationFrame(railStep);}
  railDraw(r,RG.x);}
/* 화면 바뀜 방향: 오른쪽 메뉴로 가면 오른쪽에서, 왼쪽이면 왼쪽에서 들어와요 */
function moCls(c,ms){if(axReduce())return;var d=document.documentElement;d.classList.remove('mo-r','mo-l','mo-st','mo-dc','mo-q');void d.offsetWidth;d.classList.add(c);clearTimeout(moCls._t);moCls._t=setTimeout(function(){d.classList.remove(c);},ms||620);}
function navIdx(h){var p=(h||'').replace(/^#\/?/,'').split('/')[0]||'home';if(p==='lesson'||p==='books')p='lessons';for(var i=0;i<NAV.length;i++)if(NAV[i][0]===p)return i;return -1;}
/* 누르는 느낌: 버튼 · 칸을 누르면 살짝 들어갔다가 돌아와요(모든 버튼 공통) */
(function(){var cur=null,an=null;
  function up(){if(!cur)return;var el=cur,a=an;cur=an=null;if(!el.isConnected)return;try{var v=getComputedStyle(el).scale;a.cancel();el.animate([{scale:v==='none'?1:v},{scale:1}],{duration:260,easing:'cubic-bezier(.2,.9,.3,1.4)'});}catch(e){}}
  document.addEventListener('pointerdown',function(e){up();if(e.button||axReduce()||!e.target.closest)return;var el=e.target.closest('button,a[href],[role=button],summary');
    if(!el||!el.animate||el.disabled||el.closest('.rail,.ax-orb,.ax-orbw,.aiw,.dcst,.dtb,#tnpad,.plyr,video'))return;
    var m=Math.max(el.offsetWidth,el.offsetHeight);if(!m)return;
    try{an=el.animate([{scale:1},{scale:Math.max(.93,1-9/m)}],{duration:110,easing:'ease-out',fill:'forwards'});cur=el;}catch(x){}},{passive:true});
  ['pointerup','pointercancel','scroll'].forEach(function(n){window.addEventListener(n,up,{passive:true,capture:true});});
})();
