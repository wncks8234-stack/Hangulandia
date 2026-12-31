/* 2. 영상이 끝나면 전체 화면 그대로 다음 강 */
function nextUp(L){var A=lessonsOf(L.level),nd=function(x){return x.id!==L.id&&!x.done&&x.open;},n=A.filter(function(x){return x.no===L.no+1;})[0],ex=EXK[L.level];if(!n||n.done)n=A.filter(function(x){return x.no>L.no&&nd(x);})[0]||A.filter(nd)[0]||null;
  if(n&&n.open)return {h:'#/lesson/'+n.id,t:lc(t('lessonN',{n:n.no})+' 바로 시작','Empezar la clase '+n.no),s:title(n)};
  if(!n&&ex)return {h:'#/exam/'+ex.kind,t:L.level==='SS'?lc('꽃잎으로 올라가기','Subir a Pétalo'):exName(ex.kind),s:lc('강의를 모두 들었어요!','¡Terminaste todas las clases!')};return null;}
function showNext(L){var p=document.getElementById('player'),n=nextUp(L);if(!p||!n||p.querySelector('.nxup'))return;var d=document.createElement('div');d.className='nxup';var ce=!axReduce()&&!moLs('yl-cel-'+L.id);if(ce){moLs('yl-cel-'+L.id,1);d.classList.add('ce');}
  d.innerHTML=(ce?'<span class="moce" aria-hidden="true"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="26"/><circle class="v" cx="30" cy="30" r="26" pathLength="1"/></svg>'+img('yoolmi-smile','').replace('loading="lazy"','')+[0,1,2,3,4,5,6,7,8,9,10,11].map(function(i){var a=i/12*6.283,r=70+i%3*24;return '<em style="--x:'+Math.round(Math.cos(a)*r)+'px;--y:'+Math.round(Math.sin(a)*r*.7+10)+'px;--d:'+(i%4*.05)+'s;background:'+['#F2B8C6','#F4D36B','#F7CBB4'][i%3]+'"></em>';}).join('')+'</span>':'')+'<small>'+esc(n.s)+'</small><a class="ntgo" href="'+esc(n.h)+'"><i aria-hidden="true"></i><span>'+esc(n.t)+'</span><em aria-hidden="true">→</em></a><button class="lk" data-nxx>'+lc('여기 있을게요','Quedarme aquí')+'</button>';p.appendChild(d);}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-nxx]');if(b){var d=b.closest('.nxup');if(d)d.remove();}});

/* 2026-12-26 율미: 내 수업 아이콘을 누르면 사용 방법을 말풍선으로 알려 줘요. 한 번 더 누르거나 다른 곳을 누르면 닫혀요 */
function ntiMark(k){[].forEach.call(document.querySelectorAll('.nttiles .ntt'),function(x){var kk=x.dataset.nti||(x.dataset.appg!==undefined?'a':'');if(kk){x.setAttribute('aria-expanded',String(kk===k));x.classList.toggle('on',kk===k);}});}
function ntHow(L,k){var paid=isPaid(),mob=dkMob(),go=function(t){return '<button class="ntb-g" data-dfull>'+t+' →</button>';},h,p,a='';
  if(k==='v'){h=lc('영상으로 배워요','Aprende con el video');
    p=[mob?lc('영상 아래에 교재가 있어서 같이 볼 수 있어요.','El material está debajo del video, para verlos juntos.'):lc('영상과 교재가 나란히 열려요.','El video y el material se abren lado a lado.'),lc('멈춘 곳을 기억해서 다음에 이어서 볼 수 있어요.','Se guarda dónde paraste, para seguir después.')];
    a=L.video?go(lc('강의 보기','Ver la clase')):'<small>'+lc('이 강의 영상은 곧 올라와요','El video de esta clase llega pronto')+'</small>';}
  else if(k==='b'){h=lc('영상을 보면서 같이 풀어요','Resuélvelo mientras ves el video');
    p=[lc('강의에 나온 내용이 순서대로 들어 있어요.','Sigue el mismo orden que la clase.'),paid?lc('종이로 풀고 싶으면 ‘인쇄하기’에서 바로 뽑아요.','Si prefieres papel, imprímelo desde “Imprimir”.'):lc('레벨을 열기 전에는 앞부분을 맛볼 수 있어요.','Antes de abrir un nivel puedes ver una muestra.')];
    a=L.pdf?go(lc('교재 펼치기','Abrir el material')):'<small>'+lc('이 강 교재는 곧 올라와요','El material de esta clase llega pronto')+'</small>';}
  else if(k==='w'){h=lc('종이에 직접 써 보고 싶을 때','Para practicar a mano');
    p=[lc('교재는 필요한 쪽만 골라서 뽑아요.','Del material, imprime solo las páginas que quieras.'),lc('단어장은 따라 쓰기 노트 · 그림 카드 · 시험지로 뽑아요.','El vocabulario sale como cuaderno, tarjetas o prueba.')];
    a=go(lc('들어가서 인쇄하기','Entrar e imprimir'));}
  else{h=lc('배운 단어를 놀이로 연습해요','Practica jugando lo que aprendiste');
    p=appShut()?[lc('앱은 끝났어요. 기록은 '+fmtMD(appKeep())+'까지 그대로 있어요.','La app terminó. Guardamos tu progreso hasta el '+fmtMD(appKeep())+'.')]:paid?[lc('앱에 같은 구글 계정으로 들어가요.','Entra en la app con la misma cuenta de Google.'),lc('이 강의 단어는 ‘단어 탐험 '+L.no+'단계’에 있어요.','Las palabras de esta clase están en “Exploración de palabras · Etapa '+L.no+'”.')]:[lc('앱은 레벨 회원이 쓸 수 있어요.','La app es para estudiantes con un nivel.'),lc('레벨을 열면 같은 구글 계정으로 바로 들어가요.','Al abrir un nivel, entras con tu misma cuenta de Google.')];
    a=appShut()?'':paid?'<a class="ntb-g" href="#/app">'+lc('앱 열기','Abrir la app')+' →</a>':'<a class="ntb-g" href="#/billing">'+lc('레벨 보기','Ver niveles')+' →</a>';}
  return '<div class="ntb" role="status"><b>'+h+'</b>'+p.map(function(x){return '<p>'+x+'</p>';}).join('')+a+'</div>';}
function ntHowPos(){var box=document.getElementById('ntapp'),b=document.querySelector('.nttiles .ntt.on');if(!box||box.hidden||!b)return;
  var pr=box.parentNode.getBoundingClientRect(),tr=b.parentNode.getBoundingClientRect(),br=b.getBoundingClientRect(),c=br.left+br.width/2,x=0;
  if(window.innerWidth>760){x=Math.max(0,Math.min(pr.width-box.offsetWidth,c-pr.left-box.offsetWidth/2));box.style.left=x+'px';box.style.top=(tr.bottom-pr.top+14)+'px';}else{box.style.left=box.style.top='';x=box.getBoundingClientRect().left-pr.left;}
  box.style.setProperty('--tx',(c-pr.left-x)+'px');}
function ntHowClose(){var box=document.getElementById('ntapp');if(box&&!box.hidden){box.hidden=true;ntiMark('');}}
document.addEventListener('click',function(e){if(!e.target.closest)return;var box=document.getElementById('ntapp');if(!box)return;var b=e.target.closest('.nttiles .ntt');
  if(!b){if(!e.target.closest('#ntapp'))ntHowClose();return;}
  e.preventDefault();var k=b.dataset.nti||'a';if(!box.hidden&&box.dataset.k===k){ntHowClose();return;}
  var ag=document.querySelector('.nttiles [data-appg]'),L=byId(ag?ag.dataset.appg:BD.id)||contLesson();if(!L)return;box.innerHTML=ntHow(L,k);box.hidden=false;box.dataset.k=k;ntiMark(k);ntHowPos();
  var r=box.getBoundingClientRect();if(r.bottom>window.innerHeight-12)window.scrollBy({top:r.bottom-window.innerHeight+20,behavior:axReduce()?'auto':'smooth'});});
document.addEventListener('keydown',function(e){if(e.key==='Escape')ntHowClose();});
window.addEventListener('hashchange',function(){[].forEach.call(document.querySelectorAll('.tnm'),function(x){x.remove();});});
window.addEventListener('resize',ntHowPos);
/* 2026-12-25 율미: 내 수업 — PC = 시안 E(칸 없이 제목 · 큰 버튼 · 아이콘 4개), 휴대폰 = 시안 A(강 그림 카드 + 버튼, 아래 아이콘 3개).
   영상이 아직 없으면 버튼은 '교재부터 보기'(교재 창을 엶), 진도 막대 · %는 숨겨요. 옛 강 고르기 줄 · '전체 화면' 글은 없앴어요. */
function ntabPage(L,q){var ko=lang==='ko',vid=!!L.video,rem=L.duration?Math.max(1,Math.round((L.duration-(L.seconds||0))/60)):(L.minutes||0),pg=bookPages(L),n=lessonsOf(L.level).length,mn=Math.floor((L.seconds||0)/60);
  var lv=esc(lvName(L.level)+' · '+t('lessonN',{n:L.no})+(n?' / '+n:''));
  /* 2026-12-27 22:05 사장님: 그림 · 쪽지 · '이어서 들어가기' 빼고, '학습 시작하기' 하나 + 밑에 강의 · 교재 · 앱 아이콘 */
  /* 2026-12-27 21:43 사장님: 들어가기 전에는 몇 강까지 왔는지 · 교재는 어디까지 왔는지만 보여 주고, 강의와 교재는 들어간 다음에 */
  var op=L.open,LV=/^(LH|SS|GE)$/.test(L.level)?L.level:'LH',all=lessonsOf(L.level),dn=all.filter(function(x){return x.done;}).length;
  var way='<ol class="zrm-y" aria-label="'+esc(lc(n+'강 중 '+dn+'강을 마쳤어요',dn+' de '+n+' clases hechas'))+'">'+all.map(function(x){var c=x.done?'on':x.id===L.id?'nw':'';if(x.id===L.id)c+=' me';return '<li class="'+c+'"'+(x.id===L.id?' aria-current="step"':'')+'>'+(x.open&&x.id!==L.id?'<a href="#/lesson/'+esc(x.id)+'" aria-label="'+esc(t('lessonN',{n:x.no})+' · '+title(x))+'">':'')+'<i>'+(x.done?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.500l4 4L18.500 8"/></svg>':x.no)+'</i>'+(x.open&&x.id!==L.id?'</a>':'')+'</li>';}).join('')+'</ol>';
  /* 12/27 22:13 사장님: 교재는 어디까지 봤는지 저장하지 않음. 진도는 강의만 */
  var bn=bkSmp(L)?6:(BOOK[L.id]||0),soon=lc('곧 올라와요','Muy pronto');
  var vt=!vid?soon:L.done?lc('다 봤어요','Ya la viste'):q?lc(rem+'분 남음','Quedan '+rem+' min'):lmin(L)?lc(lmin(L)+'분',lmin(L)+' min'):'';
  var bt=!L.pdf?soon:bn?lc(bn+'쪽',bn+' págs.'):'';
  var tile=function(k,nm,sm,act,pc,off){return '<button class="ntt'+(off?' off':'')+'" '+act+' aria-expanded="false"><span class="nti">'+img('dk-'+k,'','')+'</span>'+esc(nm)+'<small>'+esc(sm)+'</small>'+(pc>0?'<i class="zrm-g"><u style="width:'+pc+'%"></u></i>':'')+'</button>';};
  var tiles=tile('v',dkName('v'),vt,'data-nti="v"',vid?(L.done?100:q||0):0,!vid)+tile('b',dkName('b'),bt,'data-nti="b"',0,!L.pdf)+tile('a',ko?'앱':'App',appShut()?lc('끝났어요','Terminó'):isPaid()?lc('오늘 미션','Misión de hoy'):lc('레벨 회원','Con un nivel'),'data-appg="'+esc(L.id)+'"',0,false);
  var pkl=!op&&mine().some(function(p){return p.pack;})&&!(S.purchases||[]).some(function(p){return p.level===L.level;});
  var go=pkl?'<p class="nt2sb">'+lc('앞 레벨 시험에 합격하면 열려요','Se abre al aprobar el examen del nivel anterior')+'</p>':!op?'<a class="nt2go lock" href="#/billing">'+LOCKI+lc('레벨 열기','Desbloquear')+'</a>':vid||L.pdf?'<button class="nt2go alt" data-dfull'+(vid?'':' data-ntw="b"')+'>'+lc('학습 시작하기','Empezar a estudiar')+'</button>':'';
  var r={m:''};try{r=rmAIMsg(L);}catch(x){}
  /* 진행 중이면 AI가 레벨 전체에서 어디쯤인지 말해 줘요(강 안의 진도는 아래 줄에 있음) */
  var say=isPaid()&&L.level!==curLevel()&&lvDone(L.level)?lc('다시 보고 싶은 강을 골라요','Elige la clase que quieras repasar'):L.done||lvDone(L.level)||(!vid&&!L.pdf)?r.m:dn?lc(n+'강 중 '+dn+'강을 마치고, 지금 '+L.no+'강이에요','Terminaste '+dn+' de '+n+' clases y ahora vas por la\u00a0'+L.no):lc('전체 '+n+'강 중 '+L.no+'강이에요','Clase '+L.no+' de '+n);
  /* 2026-12-28 15:03 율미: 입장하기 화면이 곧 '내 수업'의 메인 홈. 메뉴는 그대로 두고 뒤로 가기는 없음 */
  if(op&&all.some(function(x){return x.open&&(x.video||x.pdf);}))return '<section class="ntab nt2s" aria-label="'+lc('내 수업','Mis clases')+'"><div class="nt2bg '+LV+'" aria-hidden="true"></div><div class="nt2 zrm crhome"><div class="zrm-h">'+lvPick(L)+'</div><div class="crhm2" id="crhome">'+crReady(L)+'</div></div></section>';
  return '<section class="ntab nt2s" aria-label="'+lc('오늘 수업','Clase de hoy')+'"><div class="nt2bg '+LV+'" aria-hidden="true"></div><div class="nt2 zrm">'+
    '<div class="zrm-h">'+lvPick(L)+'<span class="nt2lv">'+lv+'</span><h2 class="nt2ti">'+esc(title(L))+'</h2>'+(op?'<a class="nt2say" href="#/ai">'+aiFace(myAI(),'ntaif')+'<span>'+esc(say)+'</span></a>'+way:'')+'</div>'+
    go+(op?'<div class="nttiles nt2tiles">'+tiles+'</div><div class="ntapp" id="ntapp" hidden></div>':'')+'</div></section>';}
var dkZ=10;
function dkMob(){return window.innerWidth<=760||window.innerHeight<=520;}
/* 휴대폰: 영상은 위에 고정, 아래는 교재·AI·질문·앱 중 하나. 가로로 돌리면 나란히 */
function dkMobApply(){
  var d=document.getElementById('desk');if(!d)return;var m=dkMob(),land=m&&window.innerWidth>window.innerHeight;
  d.classList.toggle('mob',m);d.classList.toggle('land',land);d.classList.toggle('vmini',m&&!!DK.mv);
  if(!DK.mt||DK.mt==='w'||DK.mt==='q')DK.mt='b';
  [].forEach.call(d.querySelectorAll('.dwin'),function(w){var k=w.dataset.k;w.classList.toggle('mshow',k==='v'||k===DK.mt);});
  [].forEach.call(d.querySelectorAll('[data-mt]'),function(b){var on=b.dataset.mt===DK.mt;b.classList.toggle('on',on);b.setAttribute('aria-selected',on);});
  var mv=d.querySelector('[data-mv]');if(mv)mv.textContent=DK.mv?(lang==='ko'?'펼치기':'Ver'):(lang==='ko'?'접기':'Ocultar');
  if(!m)dkSync();
}
window.addEventListener('resize',function(){var d=document.getElementById('desk');if(!d)return;var was=d.classList.contains('mob');dkMobApply();if(was&&!dkMob()){dkSync();if(!DK.pos||!Object.keys(DK.pos).length)dkLayout(DK.lay,false);}});
function dkW(k){return document.querySelector('#desk .dwin[data-k="'+k+'"]');}
function dkFront(w){w.style.zIndex=++dkZ;}
function dkPlace(w,x,y,ww,hh){w.style.left=x+'px';w.style.top=y+'px';w.style.width=ww+'px';w.style.height=hh+'px';}
function dkSync(){[].forEach.call(document.querySelectorAll('#desk [data-dw]'),function(b){b.classList.toggle('open',!!DK.open[b.dataset.dw]);});
  [].forEach.call(document.querySelectorAll('#desk .dwin'),function(w){w.classList.toggle('hid',!DK.open[w.dataset.k]);});}
function dkLayout(kind,anim){
  var d=document.getElementById('desk');if(!d||dkMob())return;var r=d.getBoundingClientRect(),open=['v','b','a','ai'].filter(function(k){return DK.open[k];});if(!open.length)return;
  DK.lay=kind;var top=0,hh=r.height-92,left=0,width=r.width;
  open=open.filter(function(k){return !!dkW(k);});if(!open.length)return;
  open.forEach(function(k){dkW(k).classList.toggle('anim',!!anim);});
  if(kind==='side'){var main=open.indexOf('v')>-1?'v':open[0],rest=open.filter(function(k){return k!==main;});
    if(!rest.length)dkPlace(dkW(main),left,top,width,hh);
    else{var mw=Math.round(width*.62);dkPlace(dkW(main),left,top,mw-8,hh);var each=Math.floor((hh-(rest.length-1)*10)/rest.length);
      rest.forEach(function(k,i){dkPlace(dkW(k),left+mw+8,top+i*(each+10),width-mw-8,each);});}}
  else open.forEach(function(k,i){dkPlace(dkW(k),left+16+i*32,top+i*28,Math.min(600,width-140),Math.min(420,hh-70));dkFront(dkW(k));});
  setTimeout(function(){open.forEach(function(k){var w=dkW(k);if(w)w.classList.remove('anim');});},450);
}
function dkOpen(k){
  if(dkMob()){for(var x in DK.open)DK.open[x]=0;}
  DK.open[k]=1;var w=dkW(k);dkSync();
  if(!dkMob()&&!w.style.width){var d=document.getElementById('desk').getBoundingClientRect(),n=Object.keys(DK.open).filter(function(x){return DK.open[x];}).length;
    dkPlace(w,Math.min(40+n*26,d.width-420),20+n*24,Math.min(520,d.width-160),Math.min(360,d.height-130));}
  dkFront(w);
}
function dkSave(){var d=document.getElementById('desk');if(!d||dkMob())return;DK.pos={};
  [].forEach.call(d.querySelectorAll('.dwin'),function(w){if(w.style.width)DK.pos[w.dataset.k]={l:w.style.left,t:w.style.top,w:w.offsetWidth+'px',h:w.offsetHeight+'px',z:+w.style.zIndex||0};});}
function dkInit(){
  var d=document.getElementById('desk');if(!d)return;
  if(dkMob()){var f=DK.open.v?'v':(Object.keys(DK.open).filter(function(x){return DK.open[x];})[0]||'v');for(var x in DK.open)DK.open[x]=0;DK.open[f]=1;}
  dkSync();
  if(DK.pos&&!dkMob()&&Object.keys(DK.pos).length){var ks=Object.keys(DK.pos).sort(function(a,b){return DK.pos[a].z-DK.pos[b].z;});
    ks.forEach(function(k){var p=DK.pos[k],w=dkW(k);if(!w)return;w.style.left=p.l;w.style.top=p.t;w.style.width=p.w;w.style.height=p.h;dkFront(w);});}
  else dkLayout(DK.lay,false);
  dkMobApply();
  if(d.dataset.on)return;d.dataset.on='1'; /* 같은 창에 두 번 붙이지 않게(다시 그리기가 겹칠 때) */
  [].forEach.call(d.querySelectorAll('.dwin'),function(w){
    var tb=w.querySelector('.dtb'),sx,sy,ox,oy,on=false;
    tb.addEventListener('pointerdown',function(e){if(e.target.closest('button')||dkMob()||w.classList.contains('wfs'))return;on=true;w.classList.remove('anim');dkFront(w);sx=e.clientX;sy=e.clientY;ox=w.offsetLeft;oy=w.offsetTop;tb.setPointerCapture(e.pointerId);});
    tb.addEventListener('pointermove',function(e){if(!on)return;var r=d.getBoundingClientRect();w.style.left=Math.max(-w.offsetWidth+90,Math.min(r.width-90,ox+e.clientX-sx))+'px';w.style.top=Math.max(0,Math.min(r.height-44,oy+e.clientY-sy))+'px';});
    tb.addEventListener('pointerup',function(){on=false;});
    w.addEventListener('pointerdown',function(){dkFront(w);});
  });
  d.addEventListener('click',function(e){var b=e.target.closest('[data-dw],[data-dx],[data-dl],[data-mt],[data-mv],[data-mfs],[data-dfs]');if(!b)return;
    if(b.dataset.dfs){var fw=dkW(b.dataset.dfs);wfsSet(fw,!fw.classList.contains('wfs'));return;}
    if(b.dataset.dl==='reset'){DK.open={v:1,b:1};DK.pos={};[].forEach.call(d.querySelectorAll('.dwin'),function(w){if(w.classList.contains('wfs'))wfsSet(w,false);w.removeAttribute('style');});dkSync();dkLayout('side',true);return;} /* 2026-12-23 율미: 나란히가 기본, 헷갈리면 처음 배치로 */
    if(b.dataset.dl){dkLayout(b.dataset.dl,true);return;}
    if(b.dataset.mt){DK.mt=b.dataset.mt;dkMobApply();return;}
    if(b.hasAttribute('data-mv')){DK.mv=!DK.mv;dkMobApply();return;}
    if(b.hasAttribute('data-mfs')){var pl=document.getElementById('player'),f=pl&&(pl.requestFullscreen||pl.webkitRequestFullscreen);if(DK.mv){DK.mv=false;dkMobApply();}if(f)try{f.call(pl);}catch(x){}return;}
    if(b.dataset.dx){var xw=dkW(b.dataset.dx);if(xw.classList.contains('wfs'))wfsSet(xw,false);DK.open[b.dataset.dx]=0;dkSync();return;}
    var k=b.dataset.dw,w=dkW(k);
    if(DK.open[k]&&b.closest('#dock')&&+w.style.zIndex===dkZ&&!dkMob()){DK.open[k]=0;dkSync();return;}
    dkOpen(k);});
}
/* 2026-12-21 전체 화면: 강의실 전체(왼쪽 메뉴·위 머리 숨김) + 창 하나(강의·교재)씩 */
function fsOn(){return document.body.classList.contains('fsm');}
/* 2026-12-24 율미: 전체 화면 버튼 = '수업 들어가기' (길쭉하게, 들어가는 느낌) */
function fsLbl(on){var ko=lang==='ko';return on?DKI.fsx+'<span>'+(ko?'수업 나가기':'Salir de la clase')+'</span>':'<i class="fsp" aria-hidden="true"></i><span>'+(ko?'수업 들어가기':'Entrar a la clase')+'<small>'+(ko?'전체 화면':'Pantalla completa')+'</small></span><i class="fsa" aria-hidden="true">→</i>';}
function fsUpd(){var on=fsOn();[].forEach.call(document.querySelectorAll('.fsb[data-dfull],.mvb[data-dfull]'),function(b){if(b.classList.contains('fsb2'))b.innerHTML=fsLbl(on);else{var ko=lang==='ko';b.innerHTML=(on?DKI.fsx:DKI.fs)+'<span>'+(on?(ko?'전체 화면 끄기':'Salir'):(ko?'전체 화면':'Pantalla completa'))+'</span>';}b.setAttribute('aria-pressed',on);});}
function fsNative(el,on){if(CDR&&el===document.documentElement){CDN=[el,on];return;}try{if(on){var f=el.requestFullscreen||el.webkitRequestFullscreen;if(f){var p=f.call(el);if(p&&p.catch)p.catch(function(){});}}else if(document.fullscreenElement===el&&document.exitFullscreen){var q=document.exitFullscreen();if(q&&q.catch)q.catch(function(){});}}catch(x){}}
function fsSet(on,soft){fsSet.t=Date.now();document.body.classList.toggle('fsm',on);if(on)crHist();else{crHistOff();crUnturn();}if(on)crMode(SEG&&SEG.id===BD.id?'play':'pick');else{SEG=null;try{curPl&&curPl.pause();}catch(e){}document.body.classList.remove('crp','crv','crbig','crbo','crbf','crvw');crVo(false);CR.tab='r';CR.big=false;var Lx=byId(BD.id);if(Lx)ptRedraw(Lx);}if(on)setTimeout(function(){raiSay('fs',{},{cool:900000});},700);if(!soft)fsNative(document.documentElement,on&&!document.fullscreenElement);if(!on&&document.fullscreenElement===document.documentElement)fsNative(document.documentElement,false);fsUpd();
  /* 2026-12-27: 들어갈 때 창이 작게 겹쳐 나와 늘어나던 것 → 처음부터 제자리에 두고 전체가 떠오름. 전체 화면으로 화면 크기가 바뀌면 조용히 다시 맞춤 */
  var dk=document.getElementById('desk'),fit=function(){if(document.getElementById('desk')&&!dkMob())dkLayout(DK.lay,!on);};
  if(on&&dk){dkSync();fit();dk.classList.remove('dkin');void dk.offsetWidth;dk.classList.add('dkin');setTimeout(function(){dk.classList.remove('dkin');},420);}
  setTimeout(function(){if(!document.getElementById('desk'))return;fit();dkMobApply();},120);if(on)[320,650].forEach(function(ms){setTimeout(function(){if(fsOn())fit();},ms);});}
function wfsSet(w,on){if(!w)return;var ko=lang==='ko';w.classList.toggle('wfs',on);if(on)dkFront(w);
  var b=w.querySelector('[data-dfs]');if(b){b.innerHTML=on?DKI.fsx:DKI.fs;var lb=on?(ko?'작게':'Reducir'):(ko?'이 창 크게':'Agrandar');b.title=lb;b.setAttribute('aria-label',lb);}
  if(on)fsNative(w,true);else{delete w.dataset.nat;fsNative(w,false);}
  setTimeout(function(){var z=w.querySelector('[data-bz="0"]');if(z)z.click();},150);}
document.addEventListener('click',function(e){var b=e.target.closest('[data-dfull]');if(!b)return;var bk=b.closest('#ntapp')&&/^[bw]$/.test(b.closest('#ntapp').dataset.k);if(b.dataset.ntw&&fsOn())return;SEG=null;fsSet(!fsOn());if(bk&&fsOn()){CR.tab='b';crMode('pick');}});
(function(){var y0=null;document.addEventListener('touchstart',function(e){if(!document.body.classList.contains('fsm')||!dkMob())return;var t0=e.touches[0];y0=t0.clientY<90?t0.clientY:null;},{passive:true});
  document.addEventListener('touchend',function(e){if(y0==null)return;var t1=e.changedTouches[0];if(t1.clientY-y0>90)fsSet(false);y0=null;},{passive:true});})(); /* 휴대폰 몰입 모드: 위에서 아래로 쓸면 나가기 */
document.addEventListener('fullscreenchange',function(){var fe=document.fullscreenElement;
  [].forEach.call(document.querySelectorAll('.dwin.wfs'),function(w){if(fe===w)w.dataset.nat='1';else if(w.dataset.nat)wfsSet(w,false);});
  if(fe===document.documentElement)document.body.dataset.natfs='1';else if(!fe&&document.body.dataset.natfs){delete document.body.dataset.natfs;if(fsOn())fsSet(false);}});
document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;var w=document.querySelector('.dwin.wfs');if(w){wfsSet(w,false);return;}if(fsOn())fsSet(false);});
window.addEventListener('hashchange',function(){if(!/^#\/lesson\//.test(location.hash)&&fsOn())fsSet(false);});
function rmFit(){var v=document.querySelector('#rlay .player'),l=document.getElementById('rlay');if(v&&l)l.style.setProperty('--vh',Math.max(320,v.getBoundingClientRect().height+36)+'px');}
window.addEventListener('resize',function(){rmFit();});
function rmSet(t0){
  var has=RM.m.indexOf(t0)>-1,nv=has?RM.m.replace(t0,''):(t0==='v'?'v'+RM.m:RM.m+'b');
  if(!nv){var g=document.getElementById('rtg');if(g){g.classList.remove('shake');void g.offsetWidth;g.classList.add('shake');}return;}
  RM.m=nv;var l=document.getElementById('rlay');if(!l)return;l.className='rlay m-'+nv;
  [].forEach.call(document.querySelectorAll('[data-rt]'),function(b){var on=nv.indexOf(b.dataset.rt)>-1;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});
  setTimeout(rmFit,30);
}
/* 앱 설치 안내 (2026-12-21 율미 결정: 스토어 없이 홈 화면 추가 · 크롬 설치) */
var APP_URL='https://coreanayoolmi.com/app';
var APP_QR={and:'<svg class="qr" role="img" aria-label="QR" viewBox="0 0 37 37" shape-rendering="crispEdges"><rect width="37" height="37" fill="#fff"/><path fill="#3F3129" d="M4 4h1v1h-1zM5 4h1v1h-1zM6 4h1v1h-1zM7 4h1v1h-1zM8 4h1v1h-1zM9 4h1v1h-1zM10 4h1v1h-1zM16 4h1v1h-1zM19 4h1v1h-1zM20 4h1v1h-1zM22 4h1v1h-1zM23 4h1v1h-1zM24 4h1v1h-1zM26 4h1v1h-1zM27 4h1v1h-1zM28 4h1v1h-1zM29 4h1v1h-1zM30 4h1v1h-1zM31 4h1v1h-1zM32 4h1v1h-1zM4 5h1v1h-1zM10 5h1v1h-1zM14 5h1v1h-1zM21 5h1v1h-1zM22 5h1v1h-1zM26 5h1v1h-1zM32 5h1v1h-1zM4 6h1v1h-1zM6 6h1v1h-1zM7 6h1v1h-1zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM13 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM23 6h1v1h-1zM24 6h1v1h-1zM26 6h1v1h-1zM28 6h1v1h-1zM29 6h1v1h-1zM30 6h1v1h-1zM32 6h1v1h-1zM4 7h1v1h-1zM6 7h1v1h-1zM7 7h1v1h-1zM8 7h1v1h-1zM10 7h1v1h-1zM12 7h1v1h-1zM15 7h1v1h-1zM16 7h1v1h-1zM21 7h1v1h-1zM23 7h1v1h-1zM26 7h1v1h-1zM28 7h1v1h-1zM29 7h1v1h-1zM30 7h1v1h-1zM32 7h1v1h-1zM4 8h1v1h-1zM6 8h1v1h-1zM7 8h1v1h-1zM8 8h1v1h-1zM10 8h1v1h-1zM12 8h1v1h-1zM14 8h1v1h-1zM17 8h1v1h-1zM18 8h1v1h-1zM19 8h1v1h-1zM21 8h1v1h-1zM22 8h1v1h-1zM23 8h1v1h-1zM26 8h1v1h-1zM28 8h1v1h-1zM29 8h1v1h-1zM30 8h1v1h-1zM32 8h1v1h-1zM4 9h1v1h-1zM10 9h1v1h-1zM12 9h1v1h-1zM13 9h1v1h-1zM14 9h1v1h-1zM15 9h1v1h-1zM17 9h1v1h-1zM18 9h1v1h-1zM19 9h1v1h-1zM21 9h1v1h-1zM24 9h1v1h-1zM26 9h1v1h-1zM32 9h1v1h-1zM4 10h1v1h-1zM5 10h1v1h-1zM6 10h1v1h-1zM7 10h1v1h-1zM8 10h1v1h-1zM9 10h1v1h-1zM10 10h1v1h-1zM12 10h1v1h-1zM14 10h1v1h-1zM16 10h1v1h-1zM18 10h1v1h-1zM20 10h1v1h-1zM22 10h1v1h-1zM24 10h1v1h-1zM26 10h1v1h-1zM27 10h1v1h-1zM28 10h1v1h-1zM29 10h1v1h-1zM30 10h1v1h-1zM31 10h1v1h-1zM32 10h1v1h-1zM12 11h1v1h-1zM13 11h1v1h-1zM14 11h1v1h-1zM17 11h1v1h-1zM19 11h1v1h-1zM20 11h1v1h-1zM4 12h1v1h-1zM6 12h1v1h-1zM7 12h1v1h-1zM8 12h1v1h-1zM9 12h1v1h-1zM10 12h1v1h-1zM13 12h1v1h-1zM16 12h1v1h-1zM18 12h1v1h-1zM19 12h1v1h-1zM21 12h1v1h-1zM23 12h1v1h-1zM26 12h1v1h-1zM27 12h1v1h-1zM28 12h1v1h-1zM29 12h1v1h-1zM30 12h1v1h-1zM4 13h1v1h-1zM7 13h1v1h-1zM8 13h1v1h-1zM12 13h1v1h-1zM13 13h1v1h-1zM15 13h1v1h-1zM16 13h1v1h-1zM20 13h1v1h-1zM21 13h1v1h-1zM22 13h1v1h-1zM23 13h1v1h-1zM24 13h1v1h-1zM25 13h1v1h-1zM26 13h1v1h-1zM27 13h1v1h-1zM28 13h1v1h-1zM32 13h1v1h-1zM7 14h1v1h-1zM8 14h1v1h-1zM9 14h1v1h-1zM10 14h1v1h-1zM12 14h1v1h-1zM13 14h1v1h-1zM14 14h1v1h-1zM16 14h1v1h-1zM19 14h1v1h-1zM24 14h1v1h-1zM25 14h1v1h-1zM27 14h1v1h-1zM28 14h1v1h-1zM8 15h1v1h-1zM12 15h1v1h-1zM13 15h1v1h-1zM14 15h1v1h-1zM18 15h1v1h-1zM20 15h1v1h-1zM24 15h1v1h-1zM27 15h1v1h-1zM28 15h1v1h-1zM29 15h1v1h-1zM31 15h1v1h-1zM4 16h1v1h-1zM5 16h1v1h-1zM6 16h1v1h-1zM8 16h1v1h-1zM9 16h1v1h-1zM10 16h1v1h-1zM13 16h1v1h-1zM15 16h1v1h-1zM16 16h1v1h-1zM21 16h1v1h-1zM22 16h1v1h-1zM23 16h1v1h-1zM29 16h1v1h-1zM30 16h1v1h-1zM4 17h1v1h-1zM5 17h1v1h-1zM7 17h1v1h-1zM9 17h1v1h-1zM13 17h1v1h-1zM14 17h1v1h-1zM16 17h1v1h-1zM17 17h1v1h-1zM18 17h1v1h-1zM20 17h1v1h-1zM21 17h1v1h-1zM22 17h1v1h-1zM23 17h1v1h-1zM24 17h1v1h-1zM25 17h1v1h-1zM26 17h1v1h-1zM27 17h1v1h-1zM28 17h1v1h-1zM32 17h1v1h-1zM6 18h1v1h-1zM10 18h1v1h-1zM11 18h1v1h-1zM12 18h1v1h-1zM14 18h1v1h-1zM16 18h1v1h-1zM17 18h1v1h-1zM18 18h1v1h-1zM19 18h1v1h-1zM20 18h1v1h-1zM21 18h1v1h-1zM26 18h1v1h-1zM29 18h1v1h-1zM30 18h1v1h-1zM4 19h1v1h-1zM5 19h1v1h-1zM8 19h1v1h-1zM11 19h1v1h-1zM12 19h1v1h-1zM14 19h1v1h-1zM15 19h1v1h-1zM17 19h1v1h-1zM19 19h1v1h-1zM24 19h1v1h-1zM25 19h1v1h-1zM26 19h1v1h-1zM28 19h1v1h-1zM31 19h1v1h-1zM6 20h1v1h-1zM7 20h1v1h-1zM10 20h1v1h-1zM11 20h1v1h-1zM12 20h1v1h-1zM18 20h1v1h-1zM19 20h1v1h-1zM21 20h1v1h-1zM23 20h1v1h-1zM27 20h1v1h-1zM29 20h1v1h-1zM30 20h1v1h-1zM4 21h1v1h-1zM6 21h1v1h-1zM12 21h1v1h-1zM14 21h1v1h-1zM15 21h1v1h-1zM20 21h1v1h-1zM22 21h1v1h-1zM23 21h1v1h-1zM24 21h1v1h-1zM25 21h1v1h-1zM26 21h1v1h-1zM27 21h1v1h-1zM28 21h1v1h-1zM30 21h1v1h-1zM32 21h1v1h-1zM4 22h1v1h-1zM7 22h1v1h-1zM10 22h1v1h-1zM14 22h1v1h-1zM15 22h1v1h-1zM16 22h1v1h-1zM19 22h1v1h-1zM20 22h1v1h-1zM22 22h1v1h-1zM24 22h1v1h-1zM25 22h1v1h-1zM27 22h1v1h-1zM30 22h1v1h-1zM4 23h1v1h-1zM7 23h1v1h-1zM8 23h1v1h-1zM9 23h1v1h-1zM11 23h1v1h-1zM13 23h1v1h-1zM16 23h1v1h-1zM18 23h1v1h-1zM19 23h1v1h-1zM20 23h1v1h-1zM23 23h1v1h-1zM24 23h1v1h-1zM27 23h1v1h-1zM31 23h1v1h-1zM4 24h1v1h-1zM10 24h1v1h-1zM11 24h1v1h-1zM13 24h1v1h-1zM15 24h1v1h-1zM16 24h1v1h-1zM20 24h1v1h-1zM21 24h1v1h-1zM23 24h1v1h-1zM24 24h1v1h-1zM25 24h1v1h-1zM26 24h1v1h-1zM27 24h1v1h-1zM28 24h1v1h-1zM30 24h1v1h-1zM31 24h1v1h-1zM32 24h1v1h-1zM12 25h1v1h-1zM14 25h1v1h-1zM15 25h1v1h-1zM16 25h1v1h-1zM17 25h1v1h-1zM18 25h1v1h-1zM24 25h1v1h-1zM28 25h1v1h-1zM29 25h1v1h-1zM30 25h1v1h-1zM31 25h1v1h-1zM32 25h1v1h-1zM4 26h1v1h-1zM5 26h1v1h-1zM6 26h1v1h-1zM7 26h1v1h-1zM8 26h1v1h-1zM9 26h1v1h-1zM10 26h1v1h-1zM14 26h1v1h-1zM16 26h1v1h-1zM17 26h1v1h-1zM18 26h1v1h-1zM19 26h1v1h-1zM22 26h1v1h-1zM23 26h1v1h-1zM24 26h1v1h-1zM26 26h1v1h-1zM28 26h1v1h-1zM29 26h1v1h-1zM30 26h1v1h-1zM4 27h1v1h-1zM10 27h1v1h-1zM12 27h1v1h-1zM13 27h1v1h-1zM14 27h1v1h-1zM16 27h1v1h-1zM17 27h1v1h-1zM19 27h1v1h-1zM20 27h1v1h-1zM22 27h1v1h-1zM23 27h1v1h-1zM24 27h1v1h-1zM28 27h1v1h-1zM32 27h1v1h-1zM4 28h1v1h-1zM6 28h1v1h-1zM7 28h1v1h-1zM8 28h1v1h-1zM10 28h1v1h-1zM12 28h1v1h-1zM15 28h1v1h-1zM16 28h1v1h-1zM18 28h1v1h-1zM19 28h1v1h-1zM21 28h1v1h-1zM24 28h1v1h-1zM25 28h1v1h-1zM26 28h1v1h-1zM27 28h1v1h-1zM28 28h1v1h-1zM30 28h1v1h-1zM31 28h1v1h-1zM4 29h1v1h-1zM6 29h1v1h-1zM7 29h1v1h-1zM8 29h1v1h-1zM10 29h1v1h-1zM12 29h1v1h-1zM13 29h1v1h-1zM16 29h1v1h-1zM17 29h1v1h-1zM20 29h1v1h-1zM23 29h1v1h-1zM24 29h1v1h-1zM29 29h1v1h-1zM30 29h1v1h-1zM31 29h1v1h-1zM32 29h1v1h-1zM4 30h1v1h-1zM6 30h1v1h-1zM7 30h1v1h-1zM8 30h1v1h-1zM10 30h1v1h-1zM12 30h1v1h-1zM14 30h1v1h-1zM17 30h1v1h-1zM18 30h1v1h-1zM19 30h1v1h-1zM20 30h1v1h-1zM22 30h1v1h-1zM23 30h1v1h-1zM24 30h1v1h-1zM26 30h1v1h-1zM27 30h1v1h-1zM28 30h1v1h-1zM29 30h1v1h-1zM30 30h1v1h-1zM31 30h1v1h-1zM4 31h1v1h-1zM10 31h1v1h-1zM15 31h1v1h-1zM20 31h1v1h-1zM22 31h1v1h-1zM24 31h1v1h-1zM25 31h1v1h-1zM26 31h1v1h-1zM27 31h1v1h-1zM29 31h1v1h-1zM31 31h1v1h-1zM4 32h1v1h-1zM5 32h1v1h-1zM6 32h1v1h-1zM7 32h1v1h-1zM8 32h1v1h-1zM9 32h1v1h-1zM10 32h1v1h-1zM12 32h1v1h-1zM14 32h1v1h-1zM15 32h1v1h-1zM16 32h1v1h-1zM20 32h1v1h-1zM21 32h1v1h-1zM22 32h1v1h-1zM23 32h1v1h-1zM28 32h1v1h-1zM30 32h1v1h-1z"/></svg>',ios:'<svg class="qr" role="img" aria-label="QR" viewBox="0 0 37 37" shape-rendering="crispEdges"><rect width="37" height="37" fill="#fff"/><path fill="#3F3129" d="M4 4h1v1h-1zM5 4h1v1h-1zM6 4h1v1h-1zM7 4h1v1h-1zM8 4h1v1h-1zM9 4h1v1h-1zM10 4h1v1h-1zM14 4h1v1h-1zM15 4h1v1h-1zM19 4h1v1h-1zM20 4h1v1h-1zM22 4h1v1h-1zM23 4h1v1h-1zM24 4h1v1h-1zM26 4h1v1h-1zM27 4h1v1h-1zM28 4h1v1h-1zM29 4h1v1h-1zM30 4h1v1h-1zM31 4h1v1h-1zM32 4h1v1h-1zM4 5h1v1h-1zM10 5h1v1h-1zM13 5h1v1h-1zM15 5h1v1h-1zM16 5h1v1h-1zM21 5h1v1h-1zM22 5h1v1h-1zM26 5h1v1h-1zM32 5h1v1h-1zM4 6h1v1h-1zM6 6h1v1h-1zM7 6h1v1h-1zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM13 6h1v1h-1zM14 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM23 6h1v1h-1zM24 6h1v1h-1zM26 6h1v1h-1zM28 6h1v1h-1zM29 6h1v1h-1zM30 6h1v1h-1zM32 6h1v1h-1zM4 7h1v1h-1zM6 7h1v1h-1zM7 7h1v1h-1zM8 7h1v1h-1zM10 7h1v1h-1zM12 7h1v1h-1zM14 7h1v1h-1zM16 7h1v1h-1zM21 7h1v1h-1zM23 7h1v1h-1zM26 7h1v1h-1zM28 7h1v1h-1zM29 7h1v1h-1zM30 7h1v1h-1zM32 7h1v1h-1zM4 8h1v1h-1zM6 8h1v1h-1zM7 8h1v1h-1zM8 8h1v1h-1zM10 8h1v1h-1zM12 8h1v1h-1zM15 8h1v1h-1zM16 8h1v1h-1zM17 8h1v1h-1zM18 8h1v1h-1zM19 8h1v1h-1zM21 8h1v1h-1zM22 8h1v1h-1zM23 8h1v1h-1zM26 8h1v1h-1zM28 8h1v1h-1zM29 8h1v1h-1zM30 8h1v1h-1zM32 8h1v1h-1zM4 9h1v1h-1zM10 9h1v1h-1zM12 9h1v1h-1zM13 9h1v1h-1zM15 9h1v1h-1zM16 9h1v1h-1zM17 9h1v1h-1zM18 9h1v1h-1zM19 9h1v1h-1zM20 9h1v1h-1zM21 9h1v1h-1zM24 9h1v1h-1zM26 9h1v1h-1zM32 9h1v1h-1zM4 10h1v1h-1zM5 10h1v1h-1zM6 10h1v1h-1zM7 10h1v1h-1zM8 10h1v1h-1zM9 10h1v1h-1zM10 10h1v1h-1zM12 10h1v1h-1zM14 10h1v1h-1zM16 10h1v1h-1zM18 10h1v1h-1zM20 10h1v1h-1zM22 10h1v1h-1zM24 10h1v1h-1zM26 10h1v1h-1zM27 10h1v1h-1zM28 10h1v1h-1zM29 10h1v1h-1zM30 10h1v1h-1zM31 10h1v1h-1zM32 10h1v1h-1zM12 11h1v1h-1zM13 11h1v1h-1zM14 11h1v1h-1zM16 11h1v1h-1zM17 11h1v1h-1zM4 12h1v1h-1zM6 12h1v1h-1zM7 12h1v1h-1zM8 12h1v1h-1zM9 12h1v1h-1zM10 12h1v1h-1zM13 12h1v1h-1zM14 12h1v1h-1zM18 12h1v1h-1zM19 12h1v1h-1zM20 12h1v1h-1zM21 12h1v1h-1zM23 12h1v1h-1zM26 12h1v1h-1zM27 12h1v1h-1zM28 12h1v1h-1zM29 12h1v1h-1zM30 12h1v1h-1zM4 13h1v1h-1zM5 13h1v1h-1zM6 13h1v1h-1zM7 13h1v1h-1zM15 13h1v1h-1zM20 13h1v1h-1zM21 13h1v1h-1zM22 13h1v1h-1zM23 13h1v1h-1zM24 13h1v1h-1zM25 13h1v1h-1zM26 13h1v1h-1zM27 13h1v1h-1zM28 13h1v1h-1zM32 13h1v1h-1zM6 14h1v1h-1zM7 14h1v1h-1zM9 14h1v1h-1zM10 14h1v1h-1zM13 14h1v1h-1zM19 14h1v1h-1zM20 14h1v1h-1zM24 14h1v1h-1zM25 14h1v1h-1zM27 14h1v1h-1zM28 14h1v1h-1zM4 15h1v1h-1zM5 15h1v1h-1zM8 15h1v1h-1zM12 15h1v1h-1zM13 15h1v1h-1zM14 15h1v1h-1zM15 15h1v1h-1zM18 15h1v1h-1zM20 15h1v1h-1zM24 15h1v1h-1zM27 15h1v1h-1zM28 15h1v1h-1zM29 15h1v1h-1zM31 15h1v1h-1zM6 16h1v1h-1zM8 16h1v1h-1zM9 16h1v1h-1zM10 16h1v1h-1zM11 16h1v1h-1zM13 16h1v1h-1zM14 16h1v1h-1zM15 16h1v1h-1zM21 16h1v1h-1zM22 16h1v1h-1zM23 16h1v1h-1zM29 16h1v1h-1zM30 16h1v1h-1zM6 17h1v1h-1zM8 17h1v1h-1zM11 17h1v1h-1zM12 17h1v1h-1zM14 17h1v1h-1zM16 17h1v1h-1zM17 17h1v1h-1zM18 17h1v1h-1zM20 17h1v1h-1zM21 17h1v1h-1zM22 17h1v1h-1zM23 17h1v1h-1zM24 17h1v1h-1zM25 17h1v1h-1zM26 17h1v1h-1zM27 17h1v1h-1zM28 17h1v1h-1zM32 17h1v1h-1zM6 18h1v1h-1zM7 18h1v1h-1zM10 18h1v1h-1zM15 18h1v1h-1zM16 18h1v1h-1zM17 18h1v1h-1zM18 18h1v1h-1zM19 18h1v1h-1zM20 18h1v1h-1zM21 18h1v1h-1zM26 18h1v1h-1zM29 18h1v1h-1zM30 18h1v1h-1zM4 19h1v1h-1zM6 19h1v1h-1zM7 19h1v1h-1zM8 19h1v1h-1zM12 19h1v1h-1zM14 19h1v1h-1zM16 19h1v1h-1zM17 19h1v1h-1zM19 19h1v1h-1zM24 19h1v1h-1zM25 19h1v1h-1zM26 19h1v1h-1zM28 19h1v1h-1zM31 19h1v1h-1zM4 20h1v1h-1zM7 20h1v1h-1zM9 20h1v1h-1zM10 20h1v1h-1zM11 20h1v1h-1zM13 20h1v1h-1zM16 20h1v1h-1zM18 20h1v1h-1zM21 20h1v1h-1zM23 20h1v1h-1zM27 20h1v1h-1zM29 20h1v1h-1zM30 20h1v1h-1zM4 21h1v1h-1zM9 21h1v1h-1zM11 21h1v1h-1zM13 21h1v1h-1zM20 21h1v1h-1zM22 21h1v1h-1zM23 21h1v1h-1zM24 21h1v1h-1zM25 21h1v1h-1zM26 21h1v1h-1zM27 21h1v1h-1zM28 21h1v1h-1zM30 21h1v1h-1zM32 21h1v1h-1zM4 22h1v1h-1zM6 22h1v1h-1zM7 22h1v1h-1zM8 22h1v1h-1zM10 22h1v1h-1zM12 22h1v1h-1zM13 22h1v1h-1zM15 22h1v1h-1zM16 22h1v1h-1zM19 22h1v1h-1zM20 22h1v1h-1zM22 22h1v1h-1zM24 22h1v1h-1zM25 22h1v1h-1zM27 22h1v1h-1zM30 22h1v1h-1zM4 23h1v1h-1zM7 23h1v1h-1zM8 23h1v1h-1zM11 23h1v1h-1zM14 23h1v1h-1zM15 23h1v1h-1zM16 23h1v1h-1zM18 23h1v1h-1zM19 23h1v1h-1zM20 23h1v1h-1zM23 23h1v1h-1zM24 23h1v1h-1zM27 23h1v1h-1zM31 23h1v1h-1zM4 24h1v1h-1zM6 24h1v1h-1zM10 24h1v1h-1zM14 24h1v1h-1zM16 24h1v1h-1zM20 24h1v1h-1zM21 24h1v1h-1zM23 24h1v1h-1zM24 24h1v1h-1zM25 24h1v1h-1zM26 24h1v1h-1zM27 24h1v1h-1zM28 24h1v1h-1zM30 24h1v1h-1zM31 24h1v1h-1zM32 24h1v1h-1zM12 25h1v1h-1zM13 25h1v1h-1zM17 25h1v1h-1zM18 25h1v1h-1zM24 25h1v1h-1zM28 25h1v1h-1zM29 25h1v1h-1zM30 25h1v1h-1zM31 25h1v1h-1zM32 25h1v1h-1zM4 26h1v1h-1zM5 26h1v1h-1zM6 26h1v1h-1zM7 26h1v1h-1zM8 26h1v1h-1zM9 26h1v1h-1zM10 26h1v1h-1zM13 26h1v1h-1zM14 26h1v1h-1zM15 26h1v1h-1zM17 26h1v1h-1zM18 26h1v1h-1zM19 26h1v1h-1zM22 26h1v1h-1zM23 26h1v1h-1zM24 26h1v1h-1zM26 26h1v1h-1zM28 26h1v1h-1zM29 26h1v1h-1zM30 26h1v1h-1zM4 27h1v1h-1zM10 27h1v1h-1zM12 27h1v1h-1zM13 27h1v1h-1zM15 27h1v1h-1zM16 27h1v1h-1zM17 27h1v1h-1zM19 27h1v1h-1zM20 27h1v1h-1zM22 27h1v1h-1zM23 27h1v1h-1zM24 27h1v1h-1zM28 27h1v1h-1zM32 27h1v1h-1zM4 28h1v1h-1zM6 28h1v1h-1zM7 28h1v1h-1zM8 28h1v1h-1zM10 28h1v1h-1zM12 28h1v1h-1zM15 28h1v1h-1zM18 28h1v1h-1zM19 28h1v1h-1zM21 28h1v1h-1zM24 28h1v1h-1zM25 28h1v1h-1zM26 28h1v1h-1zM27 28h1v1h-1zM28 28h1v1h-1zM30 28h1v1h-1zM31 28h1v1h-1zM4 29h1v1h-1zM6 29h1v1h-1zM7 29h1v1h-1zM8 29h1v1h-1zM10 29h1v1h-1zM12 29h1v1h-1zM13 29h1v1h-1zM14 29h1v1h-1zM16 29h1v1h-1zM20 29h1v1h-1zM23 29h1v1h-1zM24 29h1v1h-1zM29 29h1v1h-1zM30 29h1v1h-1zM31 29h1v1h-1zM32 29h1v1h-1zM4 30h1v1h-1zM6 30h1v1h-1zM7 30h1v1h-1zM8 30h1v1h-1zM10 30h1v1h-1zM12 30h1v1h-1zM13 30h1v1h-1zM14 30h1v1h-1zM16 30h1v1h-1zM17 30h1v1h-1zM18 30h1v1h-1zM19 30h1v1h-1zM20 30h1v1h-1zM22 30h1v1h-1zM23 30h1v1h-1zM24 30h1v1h-1zM26 30h1v1h-1zM27 30h1v1h-1zM28 30h1v1h-1zM29 30h1v1h-1zM30 30h1v1h-1zM31 30h1v1h-1zM4 31h1v1h-1zM10 31h1v1h-1zM13 31h1v1h-1zM14 31h1v1h-1zM17 31h1v1h-1zM18 31h1v1h-1zM20 31h1v1h-1zM22 31h1v1h-1zM24 31h1v1h-1zM25 31h1v1h-1zM26 31h1v1h-1zM27 31h1v1h-1zM29 31h1v1h-1zM31 31h1v1h-1zM4 32h1v1h-1zM5 32h1v1h-1zM6 32h1v1h-1zM7 32h1v1h-1zM8 32h1v1h-1zM9 32h1v1h-1zM10 32h1v1h-1zM12 32h1v1h-1zM14 32h1v1h-1zM17 32h1v1h-1zM20 32h1v1h-1zM21 32h1v1h-1zM22 32h1v1h-1zM23 32h1v1h-1zM28 32h1v1h-1zM30 32h1v1h-1z"/></svg>'};
var ICO={
 dots:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
 more:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
 share:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg>',
 inst:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 7v6M9 10l3 3 3-3M8 20h8"/></svg>'};
var GUIDE={
 and:{ko:{n:'안드로이드',b:'크롬(Chrome)',s:[
   ['크롬을 열어요','휴대폰의 크롬 앱을 열어요. 왓츠앱·인스타그램 안에서 열린 화면이나 삼성 인터넷에서는 설치 메뉴가 안 보일 수 있어요.'],
   ['앱 주소로 들어가요','주소창에 앱 주소를 입력하거나, 위의 ‘앱 받기’를 눌러요. 화면이 다 열릴 때까지 몇 초 기다려요.'],
   ['오른쪽 위 {dots} 를 눌러요','주소창 오른쪽 끝에 있는 점 세 개 메뉴예요.'],
   ['‘홈 화면에 추가’를 눌러요','휴대폰에 따라 ‘앱 설치’라고 보일 수도 있어요. 어느 쪽이든 괜찮아요.'],
   ['‘설치’를 눌러요','창이 뜨면 ‘설치’를 골라요. ‘바로가기 만들기’를 고르면 앱처럼 열리지 않아요.'],
   ['토순이 아이콘으로 열어요','홈 화면(또는 모든 앱 목록)에 HANGULANDIA 아이콘이 생겨요. 처음 열면 이 학생 공간과 같은 구글 계정으로 로그인해요.']]},
  es:{n:'Android',b:'Chrome',s:[
   ['Abre Chrome','Abre la app Chrome. Desde WhatsApp, Instagram, Facebook o Samsung Internet a veces no aparece la opción de instalar.'],
   ['Entra a la dirección de la app','Escribe la dirección en la barra o toca “Descargar la app” arriba. Espera unos segundos a que cargue.'],
   ['Toca {dots} arriba a la derecha','Es el menú de tres puntos al final de la barra de direcciones.'],
   ['Toca “Agregar a la pantalla principal”','En algunos teléfonos dice “Instalar app”. Cualquiera de las dos sirve.'],
   ['Toca “Instalar”','Si aparece una ventana, elige “Instalar”. Con “Crear acceso directo” no se abre como app.'],
   ['Ábrela con el ícono de Tosuni','Aparece el ícono HANGULANDIA en tu pantalla (o en la lista de apps). La primera vez, inicia sesión con la misma cuenta de Google de este espacio.']]}},
 ios:{ko:{n:'아이폰 · 아이패드',b:'사파리(Safari)',s:[
   ['사파리를 열어요','파란 나침반 모양 앱이에요. 왓츠앱·인스타그램 안에서 열렸다면 오른쪽 위(또는 아래) 메뉴에서 ‘Safari로 열기’를 눌러요.'],
   ['앱 주소로 들어가요','주소창에 앱 주소를 입력하거나, 위의 ‘앱 받기’를 눌러요.'],
   ['공유 버튼 {share} 을 눌러요','화면 아래쪽 네모에 위 화살표 모양이에요. 안 보이면(iOS 26) 아래쪽 {more} 를 누르고 ‘공유’를 눌러요.'],
   ['‘홈 화면에 추가’를 눌러요','목록을 아래로 내리면 있어요. 없으면 맨 아래 ‘작업 편집’에서 추가할 수 있어요.'],
   ['‘추가’를 눌러요','‘웹 앱으로 열기’가 보이면 켜진 채로 두고, 오른쪽 위 ‘추가’를 눌러요.'],
   ['토순이 아이콘으로 열어요','사파리가 아니라 홈 화면 아이콘으로 열어야 앱처럼 열려요. 처음 열면 같은 구글 계정으로 로그인해요.']]},
  es:{n:'iPhone · iPad',b:'Safari',s:[
   ['Abre Safari','Es la app con la brújula azul. Si estás dentro de WhatsApp, Instagram o Facebook, toca el menú y elige “Abrir en Safari”.'],
   ['Entra a la dirección de la app','Escribe la dirección o toca “Descargar la app” arriba.'],
   ['Toca Compartir {share}','Es el cuadro con una flecha hacia arriba, abajo en la pantalla. Si no lo ves (iOS 26), toca {more} abajo y luego “Compartir”.'],
   ['Toca “Agregar a inicio”','Baja en la lista. Si no está, al final toca “Editar acciones” y agrégala.'],
   ['Toca “Agregar”','Si ves “Abrir como app web”, déjalo activado y toca “Agregar” arriba a la derecha.'],
   ['Ábrela con el ícono de Tosuni','Ábrela desde el ícono de la pantalla de inicio, no desde Safari. La primera vez, inicia sesión con la misma cuenta de Google.']]}},
 pc:{ko:{n:'컴퓨터',b:'크롬 · 엣지',s:[
   ['크롬이나 엣지로 앱 주소를 열어요','위의 ‘앱 받기’를 눌러도 돼요.'],
   ['주소창 오른쪽 {inst} 를 눌러요','모니터에 아래 화살표가 있는 모양이에요. 안 보이면 크롬은 {dots} → ‘전송, 저장 및 공유’ → ‘앱 설치’, 엣지는 {more} → ‘앱’ → ‘이 사이트를 앱으로 설치’를 눌러요.'],
   ['‘설치’를 눌러요','바탕화면과 시작 메뉴에 HANGULANDIA 아이콘이 생겨요.']]},
  es:{n:'Computadora',b:'Chrome · Edge',s:[
   ['Abre la dirección de la app en Chrome o Edge','También puedes tocar “Descargar la app” arriba.'],
   ['Haz clic en {inst} a la derecha de la barra','Es una pantalla con una flecha hacia abajo. Si no lo ves: en Chrome, {dots} → “Transmitir, guardar y compartir” → “Instalar”; en Edge, {more} → “Aplicaciones” → “Instalar este sitio como aplicación”.'],
   ['Haz clic en “Instalar”','Aparece el ícono HANGULANDIA en el escritorio y en el menú de inicio.']]}}};
var FAQ={ko:[
  ['설치 메뉴가 안 보여요','왓츠앱·인스타그램·삼성 인터넷 안에서 열린 화면이면 크롬(아이폰은 사파리)으로 다시 열어요. 화면이 다 열린 뒤 몇 초 기다렸다가 메뉴를 다시 눌러 봐요.'],
  ['아이콘이 홈 화면에 없어요','안드로이드는 ‘모든 앱’ 목록에 먼저 생길 때가 있어요. 아이콘을 길게 눌러 홈 화면으로 끌어 오면 돼요.'],
  ['업데이트는 어떻게 해요?','스토어가 없어서 따로 업데이트할 필요가 없어요. 인터넷에 연결된 상태로 앱을 열면 새 버전을 받아요.'],
  ['기록이 사라지지 않을까요?','구글로 로그인하면 공부 기록이 서버에 저장돼서, 다른 휴대폰이나 컴퓨터에서도 이어져요. 로그인하지 않고 쓰다가 앱을 지우면 기록이 사라질 수 있어요.'],
  ['지우고 싶어요','아이콘을 길게 눌러 ‘삭제’(아이폰) 또는 ‘제거’(안드로이드)를 눌러요.']],
 es:[
  ['No aparece la opción de instalar','Si la abriste desde WhatsApp, Instagram, Facebook o Samsung Internet, ábrela en Chrome (en iPhone, Safari). Espera unos segundos a que cargue y vuelve a abrir el menú.'],
  ['No veo el ícono en la pantalla','En Android a veces aparece primero en la lista de apps. Mantén presionado el ícono y arrástralo a la pantalla.'],
  ['¿Cómo la actualizo?','No hace falta: no está en una tienda. Al abrirla con internet, recibe la versión nueva sola.'],
  ['¿Se pierde mi progreso?','Si inicias sesión con Google, tu progreso se guarda y sigue en otro teléfono. Si la usas sin iniciar sesión y la borras, puedes perderlo.'],
  ['Quiero borrarla','Mantén presionado el ícono y toca “Eliminar” (iPhone) o “Desinstalar” (Android).']]};

/* 단계별 화면 그림 (실제 화면을 단순하게 그린 것, 노란 동그라미 = 누를 곳) */
var INSTLAB={ko:{addr:'앱 주소',ahs:'홈 화면에 추가',ahsA:'홈 화면에 추가',inst:'설치',cancel:'취소',newtab:'새 탭',bm:'북마크',hist:'방문 기록',set:'설정',share:'공유',copy:'복사',rl:'읽기 목록에 추가',add:'추가',webapp:'웹 앱으로 열기',instq:'앱을 설치할까요?',browser:'크롬',safari:'사파리'},
 es:{addr:'Dirección',ahs:'Agregar a inicio',ahsA:'Agregar a la pantalla principal',inst:'Instalar',cancel:'Cancelar',newtab:'Nueva pestaña',bm:'Favoritos',hist:'Historial',set:'Configuración',share:'Compartir',copy:'Copiar',rl:'Lista de lectura',add:'Agregar',webapp:'Abrir como app web',instq:'¿Instalar la app?',browser:'Chrome',safari:'Safari'}};
function mk(dev,i){
  var L=INSTLAB[lang],o=[],W=150,H=300,AD='coreanayoolmi.com/app',Y='#F4D36B',INK='#3F3129',G='#B9ADA2',LN='#E6DCCD';
  function r(x,y,w,h,f,rx,st){o.push('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(rx||0)+'" fill="'+f+'"'+(st?' stroke="'+st+'"':'')+'/>');}
  function tx(x,y,t,sz,c,w,a){o.push('<text x="'+x+'" y="'+y+'" font-size="'+(sz||8)+'" fill="'+(c||INK)+'"'+(w?' font-weight="700"':'')+(a?' text-anchor="'+a+'"':'')+'>'+esc(t)+'</text>');}
  function hl(x,y,rad){o.push('<circle cx="'+x+'" cy="'+y+'" r="'+(rad||11)+'" fill="none" stroke="'+Y+'" stroke-width="4"/>');}
  function page(top){r(8,top,134,60,'#FBE7A6',6);tx(75,top+30,'HANGULANDIA',9,INK,1,'middle');r(8,top+68,134,8,LN,3);r(8,top+82,100,8,LN,3);r(8,top+96,120,8,LN,3);}
  function appIcon(x,y,on){o.push('<image href="'+IMG+'app-ic.webp" x="'+x+'" y="'+y+'" width="30" height="30" style="clip-path:inset(0 round 7px)"/>');tx(x+15,y+41,'HANGUL…',6,INK,0,'middle');if(on)hl(x+15,y+15,20);}
  function homeScr(icon,lab,on,mine){for(var k=0;k<4;k++)for(var m=0;m<3;m++){var x=12+k*33,y=40+m*50;if(mine&&k===1&&m===1){appIcon(x,y,on);continue;}if(icon&&k===2&&m===2){r(x,y,30,30,'#fff',8,LN);o.push(icon.replace(/X/g,x+15).replace(/Y/g,y+15));tx(x+15,y+41,lab,6,INK,0,'middle');if(on)hl(x+15,y+15,20);continue;}r(x,y,30,30,'#EFE6D8',8);}}
  r(0,0,W,H,'#FBF9F5',18,G);
  if(dev==='and'){
    if(i===0){homeScr('<circle cx="X" cy="Y" r="10" fill="none" stroke="'+INK+'" stroke-width="2"/><circle cx="X" cy="Y" r="4" fill="'+INK+'"/>',L.browser,1);}
    else if(i===5){homeScr(null,'',0,1);appIcon(45,90,1);}
    else{r(0,0,W,30,'#fff',18);r(8,9,112,14,'#F0EBE4',7);tx(14,19,AD,7,i===1?INK:G);o.push('<circle cx="137" cy="12" r="1.6" fill="'+INK+'"/><circle cx="137" cy="16" r="1.6" fill="'+INK+'"/><circle cx="137" cy="20" r="1.6" fill="'+INK+'"/>');page(40);
      if(i===1)o.push('<rect x="5" y="6" width="118" height="20" rx="10" fill="none" stroke="'+Y+'" stroke-width="3"/>');if(i===2)hl(137,16,9);
      if(i===3){var mx=lang==='es'?24:52;r(mx,6,146-mx,112,'#fff',6,LN);[L.newtab,L.bm,L.hist,L.ahsA,L.set].forEach(function(t2,k){tx(mx+7,24+k*20,t2,7,INK,k===3);});o.push('<rect x="'+(mx+2)+'" y="74" width="'+(142-mx)+'" height="16" rx="8" fill="none" stroke="'+Y+'" stroke-width="3"/>');}
      if(i===4){r(0,0,W,H,'rgba(63,49,41,.35)',18);r(10,180,130,100,'#fff',10);tx(20,200,L.inst,9,INK,1);appIcon(20,210);tx(58,228,'HANGULANDIA',7,INK,1);tx(70,268,L.cancel,7,G,0,'middle');tx(115,268,L.inst,8,INK,1,'middle');o.push('<rect x="95" y="257" width="40" height="16" rx="8" fill="none" stroke="'+Y+'" stroke-width="3"/>');}}
  }else if(dev==='ios'){
    if(i===0){homeScr('<circle cx="X" cy="Y" r="11" fill="#fff" stroke="'+INK+'" stroke-width="1.5"/><path d="M X Y l5 -5 l-2 7 z" fill="'+INK+'"/>',L.safari,1);}
    else if(i===5){homeScr(null,'',0,1);appIcon(45,90,1);}
    else{page(14);r(0,H-46,W,46,'#fff',18);r(10,H-40,130,16,'#F0EBE4',8);tx(18,H-29,AD,7,i===1?INK:G);
      o.push('<g fill="none" stroke="'+INK+'" stroke-width="1.6" stroke-linecap="round"><path d="M75 '+(H-16)+'v-8M72 '+(H-21)+'l3-3 3 3"/><path d="M70 '+(H-19)+'h-1v8h12v-8h-1"/></g><circle cx="120" cy="'+(H-15)+'" r="1.4" fill="'+INK+'"/><circle cx="125" cy="'+(H-15)+'" r="1.4" fill="'+INK+'"/><circle cx="130" cy="'+(H-15)+'" r="1.4" fill="'+INK+'"/>');
      if(i===1)o.push('<rect x="7" y="'+(H-43)+'" width="136" height="22" rx="11" fill="none" stroke="'+Y+'" stroke-width="3"/>');if(i===2){hl(75,H-15,10);}
      if(i===3){r(0,130,W,H-130,'#fff',16,LN);tx(75,148,L.share,8,INK,1,'middle');[L.copy,L.rl,L.ahs].forEach(function(t2,k){r(10,160+k*26,130,20,'#F7F2EA',6);tx(18,173+k*26,t2,7,INK,k===2);});o.push('<rect x="8" y="210" width="134" height="24" rx="8" fill="none" stroke="'+Y+'" stroke-width="3"/>');}
      if(i===4){r(0,40,W,H-40,'#fff',16,LN);tx(16,60,L.cancel,7,G);tx(134,60,L.add,8,INK,1,'end');o.push('<rect x="'+(lang==='es'?98:112)+'" y="50" width="'+(lang==='es'?44:30)+'" height="15" rx="7" fill="none" stroke="'+Y+'" stroke-width="3"/>');appIcon(14,76);r(52,80,88,16,'#F7F2EA',5);tx(56,91,'HANGULANDIA',7,INK,1);r(10,124,130,22,'#F7F2EA',6);tx(16,138,L.webapp,7,INK);r(114,129,20,12,'#A9D69A',6);o.push('<circle cx="128" cy="135" r="5" fill="#fff"/>');}}
  }else{
    var PW=150,PH=110;o=[];r(0,0,PW,PH,'#FBF9F5',8,G);r(0,0,PW,20,'#fff',8);r(6,5,110,11,'#F0EBE4',5);tx(10,13,L.addr,6,G);
    o.push('<g fill="none" stroke="'+INK+'" stroke-width="1.2"><rect x="104" y="7" width="9" height="6" rx="1"/><path d="M108.5 8.5v3M107 10.5l1.5 1.5 1.5-1.5"/></g><circle cx="140" cy="8" r="1.1" fill="'+INK+'"/><circle cx="140" cy="11" r="1.1" fill="'+INK+'"/><circle cx="140" cy="14" r="1.1" fill="'+INK+'"/>');
    r(8,28,134,30,'#FBE7A6',5);tx(75,47,'HANGULANDIA',8,INK,1,'middle');r(8,64,110,6,LN,3);r(8,76,90,6,LN,3);
    if(i===0)hl(60,10,12);if(i===1)hl(108,10,9);
    if(i===2){r(70,22,76,52,'#fff',6,LN);tx(76,36,L.instq,6,INK,1);tx(76,48,'HANGULANDIA',6,INK);tx(98,66,L.cancel,6,G,0,'middle');tx(130,66,L.inst,6,INK,1,'middle');o.push('<rect x="117" y="58" width="26" height="12" rx="6" fill="none" stroke="'+Y+'" stroke-width="2.5"/>');}
    return '<svg class="mk pc" viewBox="0 0 '+PW+' '+PH+'" role="img" aria-label="">'+o.join('')+'</svg>';
  }
  return '<svg class="mk" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="">'+o.join('')+'</svg>';
}
var appDev=(function(){var u=navigator.userAgent||'';if(/iPhone|iPad|iPod/i.test(u)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))return 'ios';if(/Android/i.test(u))return 'and';/* 2026-12-24: 휴대폰 화면(좁고 터치)이면 QR 대신 바로 설치 */if(matchMedia('(max-width:760px) and (pointer:coarse)').matches)return 'and';return 'pc';})();
var appTab=appDev==='pc'?'and':appDev;
/* 2026-12-26 17:01 율미: 할 일의 '앱'을 누르면 설치 안내가 아니라 앱으로.
   안드로이드 = 설치한 앱이 바로 열려요(없으면 앱의 설치 화면). 아이폰 · 컴퓨터는 웹에서 홈 화면 앱을 열 수 없어서 아이콘을 누르라고 알려 줘요.
   앱을 한 번도 안 쓴 학생과 메뉴의 '앱 받기'는 설치 안내 그대로 */
var APP_GO='https://app.coreanayoolmi.com/';
