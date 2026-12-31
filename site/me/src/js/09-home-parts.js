function lvIcon(l,cls){return img('lv-'+l,'',cls||'lvi');}
function bookThumb(L){return BOOK[L.id]?img('book-'+L.id,(lang==='ko'?'교재 미리보기':'Vista previa del material'),'bk'):'<span class="bk bk0">'+img('book','')+'</span>';}
function bookPages(L){if(bkSmp(L))return lang==='ko'?'6쪽 맛보기':'Muestra 6 pág.';var n=BOOK[L.id];return n?(lang==='ko'?n+'쪽':n+' pág.'):'';}
function cover(L,big){
  return '<span class="cv lv-'+L.level+'">'+lvIcon(L.level,'cvi')+(big?'':'<span class="cvn">'+esc(lvName(L.level))+' · '+t('lessonN',{n:L.no})+'</span>')+
   '<span class="gl hand">'+esc(GLYPH[L.id]||L.no)+'</span>'+(big?'':'<span class="cvt">'+esc(title(L))+'</span>')+'</span>';
}
function lvDone(l){var ls=lessonsOf(l);return ls.length&&ls.every(function(x){return x.done;});}
function lvCount(l){var ls=lessonsOf(l);return [ls.filter(function(x){return x.done;}).length,ls.length];}
var NEXT={LH:'SS',SS:'GE'};
function ago(iso){if(!iso)return t('never');var d=Math.floor((Date.now()-new Date(iso))/86400000);return d<=0?t('today'):d===1?t('yday'):t('dago',{d:d});}
function celebrate(l){
  var nx=NEXT[l];
  return '<div class="cele">'+img('yoolmi-smile','','cy')+img('tosuni-wave','','ct')+'<div><small>'+esc(lvName(l))+'</small><b class="hand">'+t('celeT',{l:lvName(l)})+'</b><p>'+t('celeP')+'</p>'+
    ((l==='LH'||l==='SS'||l==='GE')?luCard(l):nx?'<p class="cl">'+(mine().some(function(x){return x.level===nx;})?'<a class="pill" href="#/lesson/'+nx+'-1">'+t('celeGo',{l:lvName(nx)})+'</a>':'<a class="pill" href="#/billing">'+t('celeFree',{l:lvName(nx)})+'</a> <a class="lk" href="#/billing">'+t('seePrice')+'</a>')+'</p>':'')+'</div></div>';
}
/* 2026-12-22 율미 결정(홈 시안 A + AI 먼저): 그날 처음엔 AI가 진도를 알려 주고 오늘 양을 물음 → 고르면 홈이 차례로 짜임 */
var HB={anim:false};
function pickMin(lv,k){return Math.max(5,Math.round(baseMin(lv)*MULT[k]/5)*5);}
function todoList(L,k){
  var ko=lang==='ko',r=L.duration?Math.max(1,Math.round((L.duration-L.seconds)/60)):(L.minutes||15),out=[];
  var bk={ic:bookThumb(L).replace('class="bk"','class="bk tdi"'),b:(ko?L.no+'강 교재 풀기':'Material de la clase '+L.no),s:(ko?'교재':'Material')+(bookPages(L)?' · '+bookPages(L):''),a:L.pdf&&L.open?'<button class="lk" data-pdf="'+esc(L.pdf)+'">'+(ko?'교재 열기':'Abrir')+'</button>':'<span class="sm">'+t('pdfSoon')+'</span>'};
  var ap={ic:img('tosuni-music','','tdi'),b:(ko?'앱에서 '+L.no+'강 연습':'Practica la clase '+L.no+' en la app'),s:(ko?'앱 · 10~20분':'App · 10–20 min'),a:'<a class="lk" href="#/app">'+(ko?'앱 열기':'Abrir la app')+'</a>'};
  var DG=dGoal();if(DG){bk.s=(ko?'교재 · ':'Material · ')+dgTxt('b',DG.b);ap.s=(ko?'앱 · ':'App · ')+dgTxt('a',DG.a);
    var vd={ic:lvIcon(L.level,'tdi'),b:ko?L.no+'강 영상':'Video de la clase '+L.no,s:(ko?'강의 · ':'Clase · ')+dgTxt('v',DG.v),a:'<a class="pill" href="#/lesson/'+L.id+'">'+(L.seconds&&!L.done?t('cont'):t('start'))+'</a>'};
    if(DG.v&&L.video)out.push(vd);if(DG.b)out.push(bk);if(DG.a&&!appShut())out.push(ap);return tuneTodo(out,ko);}
  /* 영상이 아직 없으면(2026-12-23): 영상 칸 대신 교재와 앱으로 먼저 */
  if(!L.video){out.push(bk);if(!appShut())out.push(ap);return tuneTodo(out,ko);}
  out.push({ic:lvIcon(L.level,'tdi'),b:ko?L.no+'강 영상'+(L.seconds&&!L.done?' 이어 보기':''):(L.seconds&&!L.done?'Sigue el video de la clase ':'Video de la clase ')+L.no,s:(ko?'강의 · ':'Clase · ')+t('mins',{m:r}),a:'<a class="pill" href="#/lesson/'+L.id+'">'+(L.seconds&&!L.done?t('cont'):t('start'))+'</a>'});
  if(k!=='low')out.push(bk);
  if(k==='high'&&!appShut())out.push(ap);
  return tuneTodo(out,ko);
}
function tuneTodo(out,ko){
  /* 2026-12-24: AI 튜닝 공부 스타일이 실제 할 일을 바꿈 — 복습형은 지난 단어, 도전형은 도전 퀴즈 (적용한 값 기준) */
  var st=(typeof TSAVED!=='undefined'&&TSAVED)?TSAVED.st:1;
  var PV=st===0?stPrev(contLesson()):null;if(PV)out.unshift({ic:bookThumb(PV).replace('class="bk"','class="bk tdi"'),b:ko?PV.no+'강 교재 1쪽 다시 보기':'Repasa 1 pág. de la clase '+PV.no,s:ko?'복습 · 5분':'Repaso · 5 min',a:'<a class="lk" href="#/lesson/'+PV.id+'">'+(ko?'열기':'Abrir')+'</a>'});
  if(st===2&&!appShut())out.push({ic:img('ct-1','','tdi'),b:ko?'도전 · 퀴즈 한 판 더':'Reto: una partida más de quiz',s:(ko?'앱 · 퀴즈 텃밭 · 5분':'App · Huerto de quiz · 5 min'),a:'<a class="lk" href="#/app">'+(ko?'앱 열기':'Abrir la app')+'</a>'});
  return out;
}
function homeIntro(lv){
  var a=myAI(),ko=lang==='ko',L=contLesson(),c=lvCount(lv),g=plan().goal,b=baseMin(lv);
  var l1=!L.video?(ko?L.no+'강 영상은 곧 올라와요. 그동안 교재와 앱으로 먼저 시작해요.':'El video de la clase '+L.no+' llega pronto. Mientras tanto, empieza con el material y la app.'):L.seconds&&!L.done?(ko?'지난번에 '+L.no+'강을 '+pct(L)+'%까지 봤어요.':'La última vez viste la clase '+L.no+' hasta el '+pct(L)+'%.'):(ko?'이제 '+L.no+'강을 시작할 차례예요.':'Ahora toca empezar la clase '+L.no+'.');
  var l2=(ko?lvName(lv)+' '+c[1]+'강 중 '+c[0]+'강을 마쳤어요.':'Terminaste '+c[0]+' de '+c[1]+' clases de '+lvName(lv)+'.');
  var f=finishFor(lv,b);if(f)l2+=' '+(ko?'이 속도면 '+fmtShort(f)+'에 마쳐요.':'A este ritmo terminas el '+fmtShort(f)+'.');
  var inc={low:ko?'영상만':'Solo video',mid:ko?'영상 + 교재':'Video + material',high:ko?'영상 + 교재 + 앱':'Video + material + app'};
  if(!L.video)inc={low:ko?'교재':'Material',mid:ko?'교재 + 앱':'Material + app',high:ko?'교재 + 앱 많이':'Material + más app'};
  var opts=['low','mid','high'].map(function(k){var m=pickMin(lv,k),fi=finishFor(lv,m);
    return '<button class="opt'+(k==='mid'?' rec':'')+'" data-pick="'+k+'"><span class="ol">'+t('pk_'+k)+(k==='mid'?'<em>'+t('recommended')+'</em>':'')+'</span><b>'+t('mins',{m:m})+'</b><small>'+inc[k]+(fi?' · '+t('finishOn',{d:fmtShort(fi)}):'')+'</small></button>';}).join('');
  var bub=function(txt,i){return '<p class="hib hand" style="'+aiCss(a)+';animation-delay:'+(0.15+i*0.55)+'s">'+esc(txt)+'</p>';};
  return '<section class="hintro"><div class="hiw">'+aiFace(a,'hif')+'<div class="hibs"><small style="color:'+a.c3+'">'+esc(a[lang])+' · HANGULANDIA '+(ko?'AI':'IA')+'</small>'+
    bub(S.name?t('hello',{n:S.name}):aiLine(a,'hi'),0)+bub(l1+' '+l2,1)+bub(aiLine(a,'ask'),2)+'</div></div>'+
    '<div class="opts hio">'+opts+'</div><p class="sm aihint">'+t('pickHint')+(g?' · '+t('toGoal',{d:fmtShort(g)}):'')+'</p></section>';
}
function homeBar(lv){
  var a=myAI(),pk=todayPick(),m=pickMin(lv,pk),sec=daySec(todayISO()),done=Math.round(sec/60),w=Math.min(100,Math.round(sec/60/m*100)),ko=lang==='ko';
  var line=w>=100?aiLine(a,'done'):(done?(ko?'오늘 '+done+'/'+m+'분 했어요. '+Math.max(1,m-done)+'분 남았어요':'Hoy llevas '+done+'/'+m+' min. Faltan '+Math.max(1,m-done)+' min'):aiLine(a,'ok',{m:m}));
  return '<div class="hbar" style="'+aiCss(a)+'">'+aiFace(a,'hbf')+'<div class="hbt"><p class="hand">'+esc(line)+'</p><span class="bar'+(w>=100?' dn':'')+'"><i style="width:'+w+'%"></i></span></div><span class="hbk"><span class="sm">'+t('pk_'+pk)+' · '+t('mins',{m:m})+'</span><button class="lk" data-pick="">'+t('changePick')+'</button></span></div>';
}
function weekRow(){
  var d0=new Date(todayISO()+'T00:00:00'),dow=(d0.getDay()+6)%7,out='',ko=lang==='ko';
  for(var i=0;i<7;i++){var d=new Date(d0);d.setDate(d0.getDate()-dow+i);var iso=localISO(d),lv=lvlOfDay(daySec(iso)),fut=d>d0;
    out+='<span class="wd lv'+lv+(iso===todayISO()?' td':'')+(fut?' fu':'')+'"><small>'+(ko?'월화수목금토일':'LMXJVSD').charAt(i)+'</small><i></i></span>';}
  var sk=0,dd=new Date(d0);if(!daySec(todayISO()))dd.setDate(dd.getDate()-1);while(daySec(localISO(dd))){sk++;dd.setDate(dd.getDate()-1);}
  return '<section class="hcard hwk"><div class="wkh"><b>'+t('thisWeek')+'</b><span class="sm">'+(sk?(ko?sk+'일 연속 공부 중 · ':sk+(sk===1?' día seguido · ':' días seguidos · ')):'')+'<a class="lk" href="#/ai">'+t('calendar')+' →</a></span></div><div class="wds">'+out+'</div></section>';
}
/* 2026-12-24 율미 결정: 학생 홈 = 오늘의 카드 + 진도 상황 + 오늘의 미션(AI 한마디)만. 율미 한마디 · 율미 추천 · 한국은 지금 · 이어 보기 칸은 뺌 */
function vHome(){return vHome0();}
/* 2026-12-29 사장님: 처음 들어오면 세 가지를 묻고 → 1일 카드 → 무료로 할 수 있는 것만(왼쪽 AI, 오른쪽 앱 소개 영상).
   답은 지금 이 기기에만 저장(yl-fq-계정). 서버 저장은 처리방침과 같이 정한 뒤에 */
var FQ={i:0,a:[],busy:false};
var FQQ=[
 [['한국어를 왜 배우고 싶어요?','¿Por qué quieres aprender coreano?'],[['d','드라마와 노래를 알아듣고 싶어요','Quiero entender doramas y canciones'],['v','한국을 여행하고 싶어요','Quiero viajar a Corea'],['f','한국 사람과 이야기하고 싶어요','Quiero hablar con coreanos'],['w','공부나 일에 필요해요','Lo necesito para estudiar o trabajar']]],
 [['어떤 앱이 더 손이 가요?','¿Qué tipo de app usas con más ganas?'],[['g','게임처럼 노는 앱','Las que parecen un juego'],['m','영상으로 보는 앱','Las de videos'],['c','카드를 넘기며 외우는 앱','Las de tarjetas para memorizar'],['n','아직 잘 모르겠어요','Todavía no lo sé']]],
 [['어떻게 배우는 게 편해요?','¿Cómo aprendes mejor?'],[['l','선생님 강의를 보면서','Viendo a una profesora'],['b','교재에 써 보면서','Escribiendo en el material'],['a','앱으로 직접 해 보면서','Practicando en una app'],['x','골고루 섞어서','Un poco de todo']]]];
function fqKey(){return 'yl-fq-'+(myUid()||'guest');}
function fqGet(){try{return JSON.parse(localStorage.getItem(fqKey())||'null');}catch(e){return null;}}
function fqPut(v){try{localStorage.setItem(fqKey(),JSON.stringify(v));}catch(e){}}
function fqNew(){return !isPaid()&&!lastEnded()&&!wasPaid()&&!fqGet();}
function fqView(){var a=myAI(),q=FQQ[FQ.i],k=lang==='ko'?0:1;
  return '<section class="ax-ask fq nx" id="fq"><div class="ax-orbw"><span class="ax-orb big"><i class="ax-ring" aria-hidden="true"></i>'+aiFace(a,'')+'</span></div>'+(FQ.i?'':'<small class="ax-tt">'+lc('반가워요! 세 가지만 물어볼게요','¡Hola! Solo tres preguntas')+'</small>')+'<h2 class="ax-q">'+esc(q[0][k])+'</h2><div class="ax-opts">'+q[1].map(function(o,i){return '<button data-fq="'+o[0]+'" style="--i:'+(i+1)+'"><b>'+esc(o[k+1])+'</b></button>';}).join('')+'</div><div class="fqd" aria-label="'+(FQ.i+1)+' / 3">'+FQQ.map(function(_,i){return '<i'+(i===FQ.i?' class="on"':'')+'></i>';}).join('')+'</div><button class="lk" data-fq="">'+lc('건너뛰기','Saltar')+'</button></section>';}
function fqPick(b){if(FQ.busy)return;var v=b.dataset.fq,go=function(fn){var e=document.getElementById('fq');if(!e||axReduce()){fn();return;}e.classList.remove('nx');e.classList.add('bye');setTimeout(fn,230);};
  if(!v){FQ={i:0,a:[],busy:false};fqPut({skip:1});go(route);return;}
  FQ.busy=true;b.classList.add('on');FQ.a[FQ.i]=v;
  setTimeout(function(){go(function(){FQ.busy=false;if(FQ.i<2){FQ.i++;var e=document.getElementById('fq');if(e)e.outerHTML=fqView();}else{fqPut({w:FQ.a[0],p:FQ.a[1],h:FQ.a[2]});FQ={i:0,a:[],busy:false};route();}});},axReduce()?0:380);}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-fq]');if(b)fqPick(b);});
var FQW={d:['드라마와 노래가 들리려면 한글부터예요','Para entender doramas, primero el hangul'],v:['한국 간판을 읽는 것부터 해 봐요','Empecemos por leer los letreros de Corea'],f:['첫인사를 읽는 것부터 해 봐요','Empecemos por leer tu primer saludo'],w:['한글부터 차근차근 시작해요','Paso a paso, empezando por el hangul']};
function homeFree(){var a=myAI(),f=fqGet()||{},l1=byId('LH-1'),sn=!!(l1&&(l1.done||l1.seconds>0)),le=lastEnded();
  var T={l:['bf-book','#/lessons',lc('강의와 교재 맛보기','Clase y material'),sn],t:['bf-note','#/test',lc('레벨 테스트','Test de nivel'),!!S.test],r:['','#/rain',lc('단어 비 게임','Lluvia de palabras'),false]},o=f.r==='y'&&!S.test?['t','l','r']:['l','t','r'],sd=!le&&seedDone();if(sd)T.l=['bf-book','#/seed',lc('다음 조각 이어 가기','Seguir con la próxima parte'),true];if(!RAIN_ON)o=o.filter(function(k){return k!=='r';});
  var hd=le?lc('지금도 무료로 할 수 있는 것이 있어요','Esto sigue siendo gratis para ti'):sd?lc('첫 조각을 마쳤어요. 다음은 모음이에요','Terminaste la primera parte. Ahora vienen las vocales'):sn?lc('좋은 시작이에요! 이어서 해 볼까요?','¡Buen comienzo! ¿Seguimos?'):o[0]==='r'?lc('게임부터 가볍게 해 볼까요? 강의와 교재도 체험할 수 있어요','¿Empezamos jugando? También puedes probar la clase y el material'):lc('강의와 교재를 미리 체험할 수 있어요. 한번 해 보세요!','Ya puedes probar la clase y el material. ¡Anímate!');
  /* 카드를 뽑으면 AI가 한 번 말로 안내(유료 홈과 같은 움직임): 인사 → 무료로 할 수 있는 것 → 버튼 */
  var tz=7600;MO.hbL=tz+2600;MO.hbZ=tz;var el=MO.hb?Date.now()-MO.hb:0,st=axReduce()||!dcToday()?'':MO.hb&&el<MO.hbL?'live':moLs('yl-hb')!==kstISO()?'live wait':'';if(st==='live wait')MO.hb=0;
  var s1=sn||S.test||le?lc('오늘도 이어서 해 봐요','Seguimos donde lo dejaste'):lc('처음 왔으면 이것부터 해 보세요','Si es tu primera vez, empieza por aquí'),s2=lc('강의 · 교재 · 레벨 테스트 · 게임이 무료예요','Clase, material, test y juego: todo gratis'),s3=lc('앱으로 뭘 하는지는 영상으로 볼 수 있어요','En el video verás qué se hace en la app');
  return '<section class="hcard hmis2 hbr hfree '+st+'" id="hbr" data-ai="'+a.id+'"'+' style="--z:'+tz+'ms;--w1:'+tz+'ms'+(st==='live'?';--t:-'+el+'ms':'')+'"><span class="fg" aria-hidden="true"><i></i><i></i><i></i></span>'+(st?hbWave()+'<div class="zbi" aria-hidden="true"><div class="ps" style="--in:0ms;--o:3050ms"><b>'+hbWords(hbHi(a.id),.4)+'</b><span>'+hbWords(s1,1)+'</span></div><div class="ps" style="--in:3300ms;--o:'+(tz-250)+'ms"><b>'+hbWords(s2,.2)+'</b><p>'+hbWords(s3,1.7)+'</p></div></div>':'')+'<div class="zbh"><span class="zbb"><span class="zbm">'+aiFace(a)+'</span></span><div class="zbt"><small>'+esc(FQW[f.w]&&!le?FQW[f.w][lang==='ko'?0:1]:le?lc('다시 만나서 반가워요','Qué bueno verte de nuevo'):lc('처음 오셨네요! 이건 모두 무료예요','¡Hola! Todo esto es gratis'))+'</small><b>'+(st?hbWords(hd,tz/1000+.4):esc(hd))+'</b></div></div>'+
    '<div class="zbg" data-n="'+o.length+'">'+o.map(function(k,i){var x=T[k];return '<a style="--i:'+i+'" class="zbc'+(k!=='l'&&x[3]?' ok':'')+'" href="'+x[1]+'"><img class="zbo" src="'+(x[0]?IMG+x[0]+'.webp':'/_me/rain/a/p-TOS-0.webp')+'" alt=""><span class="zbn">'+esc(x[2])+'</span>'+(k!=='l'&&x[3]?'<span class="zbk" role="img" aria-label="'+lc('다 했어요','Hecho')+'"><svg viewBox="0 0 24 24"><path d="M5 12.500l4.200 4.200L19 7"/></svg></span>':ZGO)+'</a>';}).join('')+'</div>'+
    '<p class="zbz">'+lc('레벨을 시작하면 모든 강의와 앱이 열려요','Con un nivel se abren todas las clases y la app')+' <a href="#/billing">'+lc('레벨 보기','Ver niveles')+'</a></p></section>';}
/* 앱 소개 영상: 실제 앱 화면 20초. 한 장면 5초씩, 오른쪽 글을 누르면 그 장면으로 */
var APV=[['에피소드','글자를 찾아 한글란디아를 되살려요','Episodios','Encuentra letras y revive Hangulandia'],['단어 캠프','그림 카드로 단어를 외워요','Campamento','Memoriza palabras con tarjetas'],['퀴즈 텃밭','문제를 맞히면 당근이 자라요','Huerto de quiz','Acierta y crecen zanahorias'],['한글 카페','한국어로 주문받는 가게를 열어요','Café coreano','Abre tu café y atiende en coreano']];
function homeApp(){var ko=lang==='ko',v=APPV+(ko?'ko':'es');setTimeout(apvOn,0);
  return '<section class="hcard hapv" id="hapv"><div class="sc"><video muted loop playsinline preload="none" poster="'+v+'.webp" src="'+v+'.mp4" aria-label="'+lc('앱 화면 소개 영상','Video de la app')+'"></video></div><div class="tx"><h2>'+lc('배운 한글은 앱에서 놀면서 익혀요','Lo que aprendes, lo practicas jugando en la app')+'</h2><ol>'+APV.map(function(x,i){return '<li'+(i?'':' class="on"')+'><button data-apv="'+i+'"><b>'+esc(x[ko?0:2])+'</b><span>'+esc(x[ko?1:3])+'</span></button></li>';}).join('')+'</ol><p class="nt">'+lc('앱은 레벨을 시작하면 열려요','La app se abre con un nivel')+'</p></div></section>';}
var APPV='/_me/img/appv-';
function apvOn(){var b=document.getElementById('hapv'),v=b&&b.querySelector('video');if(!v)return;
  var tick=function(){var d=v.duration||20,n=APV.length,p=v.currentTime/d*n,k=Math.min(n-1,Math.floor(p));[].forEach.call(b.querySelectorAll('li'),function(l,i){l.classList.toggle('on',i===k);if(i===k)l.style.setProperty('--p',(p-k).toFixed(3));});};
  v.addEventListener('timeupdate',tick);if(axReduce())return;
  if(!window.IntersectionObserver){v.play().catch(function(){});return;}
  new IntersectionObserver(function(e,o){if(!v.isConnected){o.disconnect();return;}if(e[0].isIntersecting)v.play().catch(function(){});else v.pause();},{threshold:.35}).observe(v);}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-apv]');if(!b)return;var v=document.querySelector('#hapv video');if(!v)return;var go=function(){v.currentTime=(v.duration||20)/APV.length*(+b.dataset.apv)+.05;v.play().catch(function(){});};if(v.readyState>0)go();else{v.addEventListener('loadedmetadata',go,{once:true});v.load();}});
/* 2026-12-24 율미: 홈 = AI(오늘 할 일 3개) + 내 앱 정원(앱 식물 그대로) */
var APPST={ld:0,d:null},PLANTS={"LH":[["4601b3d5c39847ee7f4d222e1ae32db0","씨앗","Semilla"],["e74fce9671580ec2e7672c0f389c5007","떡잎","Hojitas"],["b06409505855c0ef34b86234bf6ef38e","꽃봉오리","Capullo"],["06933c1db9cf720a63d734db125d4e59","활짝 핀 꽃","¡En flor!"],["370b8ec310d4bdd602dfea6c7ec75f9a","꽃 두 송이","Dos flores"]],"SS":[["b52ed005ec9f8546d70e1be2cefb0d67","새싹","Brote"],["e37a6ff44adab013a9abf3435a50c65d","잎이 난 새싹","Brote con hojas"],["157e5a6a8c487bdeb475e50908948ac4","큰 새싹","Brote grande"],["81c8ca5563c4ceeab077b682858e58d9","어린 묘목","Plantón"],["e6e94a8cd3fbc549dd82c14e76f924f2","어린 나무","Arbolito"],["005343b7b03c618b1a036a3a0830172b","작은 나무","Arbolito joven"],["9ab41f128107b0f6ee6f60d3c230539c","튼튼한 나무","Árbol fuerte"],["138e63cbd38edaf72f9c62fa4c68c5bb","꽃 핀 나무","Árbol en flor"],["995a3c6baf0345def06ae6315c2b8095","사과나무","Manzano"]],"GE":[["4601b3d5c39847ee7f4d222e1ae32db0","꽃씨","Semilla de flor"],["0e49fc4ffcd86c9a5884a79a1314d830","떡잎","Hojitas"],["4c126397fea9f344c580d26c2c5f33f7","꽃봉오리","Capullo"],["1a356ef209b40204dd636fdcc90066fd","자라는 봉오리","Capullo creciendo"],["906b8a201215e51a5da18bfd86cf1ce7","벌어지는 봉오리","Capullo abriéndose"],["83216dd6195b2d90d9263670b28a99a7","활짝 핀 꽃","Flor abierta"],["930bff3b12afd066e507980be8575ed5","꽃 두 송이","Dos flores"],["f3e385e0bfd92069f28e800445b54bf3","꽃덤불","Arbusto en flor"],["1534a6bd7afcaa75f6cc703612f27f53","꽃 정원","Jardín de flores"]]},GARDEN_LAND={LH:['잿빛 들판','Campo gris'],SS:['마른 숲','Bosque seco'],GE:['안개 낀 한글나라','Hangul entre la niebla']};
/* 2026-12-27: 앱에서 물을 주고 돌아오면 바로 맞도록, 1분이 지났거나 화면에 돌아오면 다시 불러와요(그동안은 보던 모습 그대로) */
function appSt(){if(APPST.ld&&Date.now()-(APPST.t||0)>6e4)APPST.ld=0;if(!APPST.ld){APPST.ld=1;APPST.t=Date.now();(DEMO?Promise.resolve({state:DEMO_APPST()}):rpc('get_my_state')).then(function(r){var lt0=dgLight();APPST.d=(r&&r.state)||{};APPST.er=0;crEpUp();if(lt0!==dgLight()&&/^#\/(home|ai)?$/.test(location.hash||'#/')){route();return;}var e=document.getElementById('hgd');if(e){e.outerHTML=homeGarden();moSee();}}).catch(function(){if(!APPST.d){APPST.d={};APPST.er=1;}});}return APPST.d;}
document.addEventListener('visibilitychange',function(){if(document.hidden||!S||!APPST.ld||Date.now()-(APPST.t||0)<8e3)return;APPST.ld=0;appSt();});
/* 식물은 결제한 레벨이 아니라 앱에서 지금 키우는 레벨(yoolmi-level). 없으면 앱과 같이 씨앗부터 */
function plantCls(st){try{var v=JSON.parse(st['yoolmi-level']||'null');if(v&&v.level>=0&&v.level<=2)return ['LH','SS','GE'][v.level];}catch(e){}return 'LH';}
function gdImg(id){return IMG+'gd/'+id+'.webp';}
function DEMO_APPST(){var l=(location.search.match(/[?&]lv=(LH|SS|GE)/)||[])[1]||'LH',o={};o['yoolmi-level']='{"level":'+({LH:0,SS:1,GE:2})[l]+'}';o['yoolmi-hw-'+l+'-w1']='1';o['yoolmi-hw-'+l+'-w2']='1';o['yoolmi-trek-'+{LH:'',SS:'s',GE:'g'}[l]+'1-1']='1';o['yoolmi-qwater-'+l+'-w1']='1';if(!/[?&]thirsty=1/.test(location.search))o['yoolmi-qwater-'+l+'-w2']='1';o['yoolmi-plant-nick-'+l]=lang==='ko'?'몽글이':'Mochi';if(/[?&]noapp=1/.test(location.search))return {};return o;}
function gardenState(){var st=appSt();if(!st)return null;var cls=plantCls(st),NW=cls==='LH'?4:8,g=function(k){return st[k]==null?null:String(st[k]);};
  /* 앱 첫 안내를 마치면 식물이 이미 심겨 있어요(숙제 기록이 없어도) */
  var used=Object.keys(st).some(function(k){return k==='yoolmi-level'||k==='yoolmi-onb'||k==='yoolmi-app-onb'||k.indexOf('yoolmi-hw-'+cls)===0||k.indexOf('yoolmi-qwater-'+cls)===0||k==='yoolmi-plant-nick-'+cls;});
  var lap='';try{lap=(JSON.parse(g('yoolmi-lap')||'{}')||{}).on||'';}catch(e){}/* 앱에서 다시 심은 레벨은 새로 키우는 모습 그대로 */
  var q=0,wc=0,need=0;if(g('yoolmi-grad-'+cls)==='1'&&lap!==cls){q=NW;wc=NW;}else{while(q<NW&&g('yoolmi-hw-'+cls+'-w'+(q+1))==='1')q++;for(var i=1;i<=q;i++){if(g('yoolmi-qwater-'+cls+'-w'+i)==='1')wc++;else if(!need)need=i;}}
  var P=PLANTS[cls]||PLANTS.LH,mx=P.length-1,idx=Math.max(0,Math.min(mx,Math.ceil(wc*mx/NW)));
  return {cls:cls,NW:NW,q:q,wc:wc,need:need,idx:idx,mx:mx,P:P,used:used,nick:g('yoolmi-plant-nick-'+cls)||''};}
function kRo(w){var c=w.charCodeAt(w.length-1)-0xAC00;if(c<0||c>11171)return w+'로';var j=c%28;return w+(j===0||j===8?'로':'으로');}
function homeGarden(){if(!mine().length)return '';var G=gardenState(),ko=lang==='ko';
  if(appShut()&&G&&!G.used)return '';
  if(!G)return '<section class="hcard hgd" id="hgd" aria-busy="true"></section>';
  var cur=G.P[G.idx],nx=G.P[Math.min(G.mx,G.idx+1)],sat=(G.used?.78+.22*(G.idx/Math.max(1,G.mx)):1).toFixed(2),wet=G.used&&!G.need&&G.wc>0;
  var mg=moGarden(G,wet);
  /* 2026-12-27 19:20 율미: 식물 칸이 허접한 느낌 → 앱 캠프의 레벨 풍경 위에 식물을 크게. 19:50: 지금 모습만(지난 모습은 앱 성장 일기) */
  var line,btn;
  if(!G.used){line=lc('앱에서 심으면 여기서도 같이 자라요','Plántala en la app y también crecerá aquí');btn=lc('앱에서 심기','Plantar en la app');}
  else if(G.idx>=G.mx){line=lc('다 자랐어요. 정말 잘했어요','¡Ya creció del todo! Lo hiciste muy bien');btn=lc('앱 열기','Abrir la app');}
  else if(G.need){line=lc(G.need+'강 숙제를 했어요. 물을 주면 '+kRo(nx[1])+' 자라요','Hiciste la tarea de la clase '+G.need+'. Riégala y '+(nx[2].charAt(0)==='¡'?'¡florecerá!':'será '+nx[2].toLowerCase()));btn=lc('앱에서 물 주기','Regar en la app');}
  else{var nq=Math.min(G.NW,G.q+1);line=lc(nq+'강 숙제를 하고 물을 주면 '+kRo(nx[1])+' 자라요','Haz la tarea de la clase '+nq+' y riégala: '+(nx[2].charAt(0)==='¡'?'¡florecerá!':'será '+nx[2].toLowerCase()));btn=lc('앱 열기','Abrir la app');}
  if(appShut()){line=lc('앱은 끝났어요. 식물은 '+fmtMD(appKeep())+'까지 그대로 있어요','La app terminó. Guardamos tu planta hasta el '+fmtMD(appKeep()));btn='';}
  return '<section class="hcard hgd'+(mg?' gw'+(mg.up?'':' wo')+(mg.lv?' run':''):'')+'" id="hgd" style="--sat:'+sat+(mg&&mg.lv?';'+mg.lv:'')+'">'+
    '<div class="hgsc"><span class="hgbg" aria-hidden="true" style="background-image:url('+gdImg('land-'+G.cls)+')"></span><b class="hgt">'+lc('내 앱 정원','Mi jardín en la app')+'</b><span class="hgsh" aria-hidden="true"></span>'+
    (mg?'<span class="hgdp" aria-hidden="true"></span>'+(mg.up&&G.P[mg.from]?'<img class="hgp hgpv" width="360" height="360" src="'+gdImg(G.P[mg.from][0])+'" alt="">':''):'')+'<img class="hgp'+(G.used?'':' hgp0')+'" width="360" height="360" src="'+gdImg(G.used?cur[0]:G.P[0][0])+'" alt="'+(G.used?esc(ko?cur[1]:cur[2]):'')+'"></div>'+
    '<div class="hgft"><div class="hgn"><b>'+esc(G.used?G.nick||(ko?cur[1]:cur[2]):lc('첫 씨앗이 기다려요','Tu primera semilla te espera'))+'</b>'+(G.used&&G.nick?'<small>'+esc(ko?cur[1]:cur[2])+'</small>':'')+(wet?'<span class="hgok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>'+lc('물 줬어요','Ya tiene agua')+'</span>':'')+'</div>'+
    '<div class="hgr"><span>'+esc(line)+'</span>'+(wet||!btn?'':'<a class="pill hgb" href="#/app">'+esc(btn)+'</a>')+'</div></div></section>';}
/* 오늘 할 일: 강의 · 교재 · 앱 */
function bkSeen(){try{return localStorage.getItem('yl-bk-'+todayISO())==='1';}catch(e){return false;}}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-dw="b"],[data-mt="b"],[data-pdf]');if(!b)return;try{localStorage.setItem('yl-bk-'+todayISO(),'1');}catch(x){}},true);
/* 오늘 할 일 목록(홈 카드와 AI 멘트가 같은 값을 써요) */
function homeIt(){var DG=dGoal(),wm=Math.floor(daySec(todayISO())/60),L=contLesson(),ST=stNow(),LT=!!(DG&&DG.light),PV=LT?(stPrev(L)||L):ST===0?stPrev(L):null,pn=pgToday().length-(PV?pgOf(PV.id):0),lv=curLevel(),c=lvCount(lv),end=endOf(lv),A=appToday(),G=gardenState(),td=todayISO();
  var r=L&&L.duration?Math.max(1,Math.round((L.duration-(L.seconds||0))/60)):(L&&L.minutes)||15,mm=L&&L.seconds>0?Math.floor(L.seconds/60):0;
  var it=[];if(PV&&PV.id&&PV.pdf)it.push({k:'r',ok:pgOf(PV.id)>0,t:lc('복습 · '+PV.no+'강 교재 1쪽 다시 보기','Repaso: 1 pág. de la clase '+PV.no),h:'#/lesson/'+PV.id});
  /* 2026-12-25 율미: 영상이 아직 없으면 '이어 보기'를 시키지 않고 교재부터 */
  if(L&&L.video&&DG&&DG.v)it.push({k:'v',ok:wm>=DG.v,t:lc(L.no+'강 강의 '+DG.v+'분','Clase '+L.no+': '+DG.v+' min')+(wm&&wm<DG.v?lc(' · 오늘 '+wm+'분',' · hoy '+wm+' min'):''),h:'#/lesson/'+L.id});
  else if(L&&L.video&&!DG)it.push({k:'v',ok:daySec(td)>0,t:L.done?lc(L.no+'강 다시 보기','Repasar la clase '+L.no):mm?lc(L.no+'강 '+mm+'분부터 이어 보기 · '+r+'분','Clase '+L.no+': seguir desde el min '+mm+' · '+r+' min'):lc(L.no+'강 보기 · '+r+'분','Ver la clase '+L.no+' · '+r+' min'),h:'#/lesson/'+L.id});
  /* 21:16: 교재 파일이 아직 없는 강(새싹 · 꽃잎)은 할 일로 시키지 않음 */
  if(L&&L.pdf&&DG&&DG.b)it.push({k:'b',ok:pn>=DG.b,t:lc(L.no+'강 교재 '+DG.b+'쪽','Material '+L.no+': '+dgTxt('b',DG.b))+(pn&&pn<DG.b?lc(' · 오늘 '+pn+'쪽',' · hoy '+pn):''),h:'#/lesson/'+L.id});
  else if(L&&L.pdf&&!DG)it.push({k:'b',ok:bkSeen(),t:lc(L.no+'강 교재 펼치기 · 10분','Abrir el material '+L.no+' · 10 min'),h:'#/lesson/'+L.id});
  if(!appShut()&&(!DG||DG.a||(G&&G.need&&!LT)))it.push({k:'a',ok:!!(A&&A.it&&A.it.length&&A.done),t:G&&G.need&&!LT?lc('앱에서 식물에 물 주기','Regar tu planta en la app'):DG?lc('앱 '+dgTxt('a',dgAppN()),'App: '+dgTxt('a',dgAppN())):lc('앱에서 오늘 미션 하기 · 10분','Hacer la misión de hoy en la app · 10 min'),h:'#/app'});
  if(!it.length&&appShut()&&L)it.push({k:'r',ok:daySec(td)>0||pgToday().length>0,t:lc(L.no+'강 다시 보기','Repasar la clase '+L.no),h:'#/lesson/'+L.id});
  if(!it.length)it.push({k:'a',ok:!!(A&&A.it&&A.it.length&&A.done),t:lc('앱에서 오늘 미션 하기','Hacer la misión de hoy en la app'),h:'#/app'});
  var vw=L&&!L.done&&(!L.video||!L.pdf)?'<p class="htw">'+(!L.pdf&&!L.video?lc(L.no+'강 강의와 교재는 올라오면 여기에 나와요','La clase '+L.no+' y su material aparecerán aquí'):!L.pdf?lc(L.no+'강 교재는 올라오면 여기에 나와요','El material de la clase '+L.no+' aparecerá aquí'):lc(L.no+'강 강의는 올라오면 여기에 나와요','La clase '+L.no+' en video aparecerá aquí'))+'</p>':'';
  return {it:it,vw:vw,LT:LT,pn:pn,L:L,G:G,c:c,end:end,lv:lv};}
/* 2026-12-26 율미: 단어 비(내 식물 지키기). 화면은 /_me/rain/, 식물은 난이도마다 정해져 있음(12/27 율미: 학생 식물 · 별명 안 씀), 순위는 rain_board · rain_start · rain_finish */
var RN={b:null,ld:0};
var RAIN_ON=true;/* 2026-12-27 18:53 율미: 왼쪽 메뉴 아래에 항상 있어야 함(이용 중인 학생) */
/* 2026-12-26 21:07 율미: 홈 아래가 아니라 왼쪽 메뉴의 계정 위에 작은 '챌린지 게임' 그림으로 */
function sideRain(){if(!RAIN_ON)return '';/* 2026-12-29 사장님: 무료 회원도 함(순위는 레벨 회원만) */
  return '<a class="srn" id="hrn" href="#/rain"><span class="srw" aria-hidden="true" lang="ko"><u></u><u></u><u></u><u></u><u></u><s></s><s></s><i>꽃</i><i>별</i><i>비</i></span>'+
    '<span class="srt"><small>'+lc('챌린지 게임','Juego reto')+'</small><b class="hand">'+lc('단어 비','Lluvia de palabras')+'</b></span></a>';}
function rainBoard(){return rpc('rain_board').then(function(b){RN.b=b;return b;});}
function rainOpen(){if(!RAIN_ON||document.getElementById('rain'))return;
  window.RAINHOST={lang:lang,free:!isPaid(),board:rainBoard,start:function(){return rpc('rain_start');},finish:function(run,lv,p,w,c){return rpc('rain_finish',{p_run:run,p_lv:lv,p_points:p,p_words:w,p_combo:c});},close:function(){location.hash='#/home';}};
  var d=document.createElement('div');d.id='rain';d.innerHTML='<iframe src="/_me/rain/index.html" title="'+lc('단어 비','Lluvia de palabras')+'" allow="autoplay; vibrate"></iframe>';document.body.appendChild(d);document.documentElement.classList.add('rainon');
  var f=d.firstChild;f.onload=function(){try{f.contentWindow.focus();}catch(e){}};}
function rainClose(){var d=document.getElementById('rain');if(!d)return;d.remove();document.documentElement.classList.remove('rainon');}
/* 2026-12-27 20:34 율미: 홈 AI 칸 = AI 브리핑.
   인사 → 오늘 상황 한마디 → 할 일. 앞의 인사는 하루에 처음 볼 때 한 번(화면에 보이면 시작, 누르면 건너뜀). 다시 오면 그림 카드가 바로 보임 */
/* 20:40 율미: "인사하고, 누적 진도 상황을 설명하고, 그거에 맞는 오늘의 진행 상황. 처음에 설정한 목표가 있잖아."
   목표 = 고른 배우는 방법(30 · 60일, 배우는 날 수). [인사, 진도, 첫 강 전, 목표대로, 앞섬, 다시 나눔, 하나씩, 다 배움, 오늘] 혼내는 말은 쓰지 않음 */
var HBT={ai_star:[['반가워요!','지금까지 {N}강 중 {d}강을 마쳤어요','{N}강 중 첫 강을 시작할 차례예요','목표대로 잘 가고 있어요','목표보다 조금 앞서 있어요','남은 {r}일에 맞춰 다시 나눴어요','하나씩 이어 가면 돼요','다 배웠어요. 이제 다지는 때예요','그래서 오늘은 이만큼이에요'],
  ['¡Hola!','Ya hiciste {d} de {N} clases','Toca empezar la primera de {N} clases','Vas justo a tiempo','Vas un poco por delante de tu meta','Repartí lo que falta en {r} días','Sigamos paso a paso','Ya viste todo. Ahora, a reforzar','Por eso, hoy basta con esto']],
 ai_bubble:[['퐁! 왔구나!','벌써 {N}강 중 {d}강이나 했어!','{N}강 중 첫 방울을 띄울 차례야!','목표대로 둥실둥실 가고 있어','목표보다 앞서 날고 있어!','남은 {r}일에 맞춰 다시 나눠 봤어','하나씩 톡톡 이어 가자','다 배웠네! 이제 톡톡 다져 보자','그래서 오늘은 이만큼이야!'],
  ['¡Pop! ¡Hola!','¡Ya llevas {d} de {N} clases!','¡Vamos por la primera de {N} clases!','¡Flotas justo a tu ritmo!','¡Vas por delante de tu meta!','Repartí lo que falta en {r} días','Vamos, burbuja a burbuja','¡Ya viste todo! Ahora, a repasar','¡Así que hoy, solo esto!']],
 ai_firefly:[['오늘도 만났네요','{N}강 중 {d}강에 불이 켜졌어요','{N}강 중 첫 별을 켤 차례예요','목표한 길 위에 있어요','목표보다 먼저 반짝이고 있어요','남은 {r}일에 맞춰 다시 이었어요','별 하나씩 이어 가요','별을 다 켰어요. 이제 천천히 다져요','그래서 오늘은 이만큼이에요'],
  ['Nos vemos otra vez','Ya brillan {d} de {N} clases','Toca encender la primera de {N} clases','Sigues el camino de tu meta','Brillas antes de lo previsto','Repartí lo que falta en {r} días','Sigamos, estrella a estrella','Todas brillan. Ahora, a repasar con calma','Por eso, hoy basta con esto']],
 ai_ink:[['오셨소','{N}강 중 {d}강을 익히셨소','{N}강 중 첫 장을 펼칠 차례요','뜻한 대로 잘 가고 있소','뜻한 것보다 앞서 가고 있소','남은 {r}일에 맞춰 다시 나누었소','한 획씩 이어 가면 되오','다 익히셨소. 이제 다질 때요','그러니 오늘은 이만큼이오'],
  ['Le doy la bienvenida','Ha completado {d} de {N} clases','Toca abrir la primera de {N} clases','Avanza tal como se propuso','Va por delante de su meta','Repartí lo que falta en {r} días','Sigamos, trazo a trazo','Ya lo vio todo. Ahora, a afianzarlo','Por ello, hoy basta con esto']]},HBL=7600;
var HBX={ai_star:{9:['오늘부터 하나씩 시작해요','Empezamos hoy, paso a paso'],10:['{N}강을 모두 마쳤어요!','¡Terminaste las {N} clases!']},ai_bubble:{9:['오늘부터 하나씩 띄워 보자!','¡Empezamos hoy, burbuja a burbuja!'],10:['우와, {N}강을 다 했어!','¡Guau, hiciste las {N} clases!']},ai_firefly:{9:['오늘부터 별 하나씩 켜요','Desde hoy, estrella a estrella'],10:['{N}강이 모두 빛나고 있어요','Ya brillan las {N} clases']},ai_ink:{9:['오늘부터 한 획씩 시작하시오','Empecemos hoy, trazo a trazo'],10:['{N}강을 모두 익히셨소','Ha completado las {N} clases']}};
