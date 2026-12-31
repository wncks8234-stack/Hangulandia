/* ---------- 2026-12-30 18:16 사장님: 결제한 학생 온보딩 ----------
   ① 열렸어요(이용권 · 늘어난 것 · 새 메뉴) → ② AI 고르기(js/07의 vOnboard 그대로) → ③ 앱 설치(js/30의 vAppIn, PC는 QR) → '내 수업'에서 직접 해 보기(cc)
   무료 학생에게는 안 나옴. 다시 결제하거나 다른 레벨을 산 학생은 ①만.
   기록: 서버 web_onboard의 ready = ①을 봄, seen = 끝까지 봄(새 기록 없음). 해 보기는 이 기기에만(yl-cch) */
var WL={sk:0,ct:0};
function wlFresh(){return !!(mine().length&&(RD.lv||(ONB&&!ONB.ready)));}
function wlFirst(){return !!(ONB&&!ONB.seen);}
function wlStep(){if(!mine().length)return '';if(wlFresh())return 'open';if(!wlFirst())return '';if(needOnboard()&&!WL.sk)return 'ai';return 'icon';}
function wlN(){var a=['open'];if(needOnboard()||WL.ai)a.push('ai');a.push('icon');return a;}
/* 건너뛰기(12/31 11:32 사장님) = 온보딩을 모두 닫고 바로 내 수업. 말풍선 안내도 안 나옴. AI는 플래너에 처음 들어갈 때 고름 */
function wlTop(k){if(!wlFirst())return '<span></span>';var a=wlN(),i=a.indexOf(k)+1;return '<span>'+i+' / '+a.length+'</span><button class="lk" data-act="wlskip">'+lc('건너뛰기','Saltar')+'</button>';}
function wlOut(){try{localStorage.removeItem('yl-rdapp');}catch(e){}wlEnd(1);}
function wlView(){var s=wlStep();if(!s&&wlFirst()&&mine().length)setTimeout(function(){if(!wlStep()&&wlFirst())wlEnd();},0);/* 남은 단계가 없으면(아이콘으로 연 창에서 AI가 마지막일 때) 바로 끝맺음 */if(s==='open')return wlOpen();if(s==='ai'){WL.ai=1;setTimeout(function(){if(document.getElementById('ob1')&&!document.querySelector('#ob1.ready'))obEnter();},0);
    return '<div class="on1 wla"><div class="on1-t">'+wlTop('ai')+'</div>'+vOnboard().replace(/<p class="ob1p">[^<]*<\/p>/,'<p class="ob1p">'+lc('매일 오늘 할 공부를 정해 주고, 수업에서도 곁에 있어요. 눌러서 인사를 들어 보세요.','Te dice qué estudiar cada día. Toca una y te saluda.')+'</p>')+'</div>';}
  if(s==='icon')return vAppIn();return '';}
/* 이 레벨의 조각 수(영상이 있는 강의의 조각을 다 알 때만)와 교재 쪽수 */
function wlCount(lv){var A=lessonsOf(lv),n=0,ok=A.length>0,pg=0;A.forEach(function(L){var P=ptOf(L.id),k=P&&P.ready?(P.parts||[]).length:0;if(!k)ok=false;n+=k;pg+=L.pdf?BOOK[L.id]||0:0;});return {les:A.length,parts:ok?n:0,pg:pg};}
/* 2026-12-31 11:32 사장님: 새싹 · 꽃잎은 앱과 메뉴를 이미 쓰던 학생이 많으니, 그 레벨에서 새로 열리는 것만. 앱에 실제로 있는 것(맵 · 무전 친구 · 단어 캠프 · 카페)이라 앱이 바뀌면 여기도 고칠 것. 그림 img/nw/ */
function wlNew(lv){var X={SS:[['map-SS',lc('산을 오르는 새 맵','Mapa nuevo: la montaña'),lc('꼭대기까지 한 칸씩 올라가요','Sube paso a paso hasta la cima')],
    ['pal-SS',lc('무전 친구 소피아','Sofía, tu amiga por radio'),lc('한국어로 이야기를 나눠요','Conversa con ella en coreano')],
    ['camp-SS',lc('새 단어 14주제','14 temas de palabras nuevas'),lc('나무집 단어 캠프에서 모아요','Júntalas en la casa del árbol')],
    ['cafe',lc('더 넓은 카페','Un café más grande'),lc('자리가 늘면 손님도 늘어요','Más mesas, más clientes')]],
  GE:[['map-GE',lc('하늘을 나는 새 맵','Mapa nuevo: el cielo'),lc('열기구를 타고 하늘 섬으로 가요','Viaja en globo a las islas del cielo')],
    ['pal-GE',lc('무전 친구 다니엘','Daniel, tu amigo por radio'),lc('한국어로 이야기를 나눠요','Conversa con él en coreano')],
    ['camp-GE',lc('새 단어 18주제','18 temas de palabras nuevas'),lc('꽃집 단어 캠프에서 모아요','Júntalas en la casa de pétalos')],
    ['cafe',lc('소문난 카페','Tu café se hace famoso'),lc('새 테마로 꾸밀 수 있어요','Decóralo con temas nuevos')]]}[lv];
  if(!X)return '';
  var low=lv==='SS'?'LH':'SS',had=!wlFirst()||lessonsOf(low).some(function(x){return x.seconds>0;});
  return '<div class="wl-w"><b class="wl-wt">'+lc('앱에 새로 열려요','Lo nuevo en la app')+'</b><ul class="wl-l nw">'+X.map(function(x){return '<li><img src="'+IMG+'nw/'+x[0]+'.webp" alt=""><span><b>'+x[1]+'</b><small>'+x[2]+'</small></span></li>';}).join('')+'</ul>'+
    (had?'<p class="wl-wn">'+lc('앱에서 '+lvName(low)+'을 마치면 이어서 열려요','Se abre en la app al terminar '+lvName(low))+'</p>':'')+'</div>';}
/* 꽃잎에서만 주는 중급 단어장(12/31 14:45 사장님 "특별한 제공 서비스, 온보딩에 꼭 강조"). 그림 없는 단어장이라 여기도 글자만. 개수는 voc-mid.json(5,783개)이 줄면 같이 고칠 것 */
function wlMid(){return '<div class="wl-s"><small>'+lc('꽃잎 학생에게만 드려요','Solo para estudiantes de Pétalo')+'</small><b class="hand">'+lc('중급 단어장','Vocabulario intermedio')+'</b><p>'+lc('<strong>5,700개</strong> 넘는 단어를 주제별로 골라 써 봐요. 컴퓨터에서는 인쇄, 휴대폰에서는 PDF로.','Más de <strong>5700 palabras</strong> por temas. Imprímelas en la computadora o guárdalas en PDF en el celular.')+'</p></div>';}
function wlOpen(){
  if(PT.d===null)ptLoad(function(){if(document.querySelector('.wlo'))route();});
  var lv=RD.lv||curLevel(),end=endOf(lv),first=wlFirst(),c=wlCount(lv),d=PDAY[lv],p=mine().filter(function(x){return x.level===lv;})[0],nm=S.name?String(S.name).split(' ')[0]:'',gift=first&&!RD.lv&&ONB&&ONB.gift,free=first&&lv==='LH',P=PASSBG[lv]||PASSBG.LH,ink=(BMRC[lv]||BMRC.LH).ink,left=end?daysTo(end):0,L=lvName(lv),nwl=lv!=='LH'&&!lessonsOf(lv).some(function(x){return x.seconds>0;});
  var head='<p class="wl-k">'+(gift?lc('선물이 도착했어요','Te llegó un regalo'):lc('결제가 잘 끝났어요','Pago completado'))+'</p><h1 class="hand">'+esc(first||nwl?lc((nm?nm+', ':'')+L+'이 열렸어요','¡'+(nm?nm+', ya':'Ya')+' tienes '+L+'!'):lc(L+' 이용권이에요','Tu acceso a '+L))+'</h1>';
  var pass='<div class="wl-p" style="background:linear-gradient(135deg,'+P[0]+','+P[1]+');color:'+ink+'"><span class="wl-pn">'+lvIcon(lv,'')+'<span><b>'+esc(L)+'</b>'+(end&&left<=3650?'<small>'+lc(fmtMD(end)+'까지','Hasta el '+new Date(end).toLocaleDateString('es',{day:'numeric',month:'long'}))+'</small>':'')+'</span></span>'+(left>0&&left<=3650?'<span class="wl-pd"><b data-wlc="'+left+'">'+left+'</b><small>'+lc('일',left===1?'día':'días')+'</small></span>':'')+'</div>';
  var num=function(n,from,u,k){return n?'<li><small>'+k+'</small><b><span data-wlc="'+n+'" data-f="'+from+'">'+n+'</span><i>'+u+'</i></b>'+(free&&from?'<small class="wl-f">'+lc('무료일 때 '+from+u,'Antes: '+from)+'</small>':'')+'</li>':'';};
  var nums='<ul class="wl-n">'+(c.parts?num(c.parts,1,lc('조각',' partes'),lc('영상 강의','Clases en video')):num(c.les,0,lc('강',' clases'),lc('영상 강의','Clases en video')))+num(c.pg,6,lc('쪽',' págs.'),lc('교재','Material'))+'</ul>';
  /* 글을 빼고 그림과 이름만(12/31 11:47 사장님) */
  var news='<ul class="wl-g" aria-label="'+lc('새로 열린 것','Lo nuevo')+'">'+[['ai-star',lc('AI 학습 플래너','Planificador IA')],['dk-p',lc('인쇄하기','Imprimir')],['app-ic',lc('학습 앱','La app')],['done',lc('시험 · 완료 종이','Examen y logro')]].map(function(x){return '<li><img src="'+IMG+x[0]+'.webp" alt=""><b>'+x[1]+'</b></li>';}).join('')+'</ul>';
  /* 같은 레벨을 다시 산 학생에게는 새로 열리는 것이 없음 */
  if(lv!=='LH')news=nwl?wlNew(lv):'';else if(!first)news='';
  if(!WL.ct){WL.ct=1;setTimeout(wlRoll,0);}
  var btn='<button class="pill" data-act="wlnext">'+(first?lc('다음','Siguiente'):lc('내 수업으로 가기','Ir a mi clase'))+'</button>',an=MO.wl&&Date.now()-MO.wl>2600?'':' an';if(!MO.wl)MO.wl=Date.now();
  return '<div class="wlo'+an+(first||news?'':' again')+'"><div class="on1-t">'+wlTop('open')+'</div><div class="wl-m"><div class="wl-a">'+head+pass+(lv==='GE'&&nwl?wlMid():'')+'</div><div class="wl-b">'+nums+news+'</div></div><div class="on1-b">'+btn+'</div></div>';}
/* 숫자가 무료 때 값에서 올라감(한 번) */
function wlRoll(){if(axReduce()||document.hidden)return;var t0=Date.now(),D=1100;(function f(){var k=Math.max(0,Math.min(1,(Date.now()-t0-450)/D)),e=1-Math.pow(1-k,3),q=document.querySelectorAll('.wlo [data-wlc]');if(!q.length)return;
  [].forEach.call(q,function(x){var n=+x.dataset.wlc,a=+x.dataset.f||0;x.textContent=Math.round(a+(n-a)*e);});if(k<1)requestAnimationFrame(f);})();}
function wlNext(){var s=wlStep();
  if(s==='open'){var first=wlFirst();onbMark('ready');RD={lv:null,steps:0,done:0};MO.wl=0;WL.ct=0;if(!first){location.hash='#/lessons';return;}}
  else if(s==='ai')WL.sk=1;else if(s==='icon'){wlEnd();return;}
  if(!wlStep()){wlEnd();return;}
  moCls('mo-st',800);if(/^#\/?start/.test(location.hash))route();else location.hash='#/start';}
/* 끝: 내 수업에서 직접 해 보기로 */
function wlEnd(skip){var f=wlFirst();if(ONB&&!ONB.ready)onbMark('ready');if(f){onbMark('seen');if(skip!==1)ccPend();}RD={lv:null,steps:0,done:0};try{sessionStorage.setItem('yl-inb','x');}catch(e){}if(/^#\/?lessons/.test(location.hash))route();else location.hash='#/lessons';}

/* ---------- 내 수업에서 직접 해 보기: 조각 → 교재 → 입장. 실제 단추를 눌러야 넘어감. 이미 골라 둔 것이 있으면 '다음' ---------- */
var CC={st:0,h:{},el:null};
function ccKey(){return 'yl-cch-'+(myUid()||'guest');}
function ccPend(){CC.st=0;CC.h={};try{localStorage.setItem(ccKey(),'1');}catch(e){}}
function ccOn(){try{return localStorage.getItem(ccKey())==='1';}catch(e){return false;}}
function ccEnd(){try{localStorage.removeItem(ccKey());}catch(e){}ccHide();}
function ccHide(){if(CC.el){CC.el.remove();CC.el=null;}}
function ccUp(){var h=document.getElementById('crhome'),L=byId(BD.id);if(!S||!isPaid()||!ccOn()||!h||!L||!L.open||fsOn()||CDR||!h.offsetWidth||document.documentElement.classList.contains('mnav')){ccHide();return;}
  var g=crGot(L),bk=lessonsOf(L.level).some(function(x){return x.pdf&&x.open;});
  if(CC.h.v===undefined)CC.h.v=!!g.p;if(CC.st===0&&g.p&&!CC.h.v)CC.st=1;
  if(CC.st===1){if(CC.h.b===undefined)CC.h.b=!!g.b;if(!bk||(g.b&&!CC.h.b))CC.st=2;}
  if(CC.st===2&&!g.p&&!g.b){CC.st=0;CC.h={v:false};}
  var s=CC.st,T=h.querySelector(s===0?'[data-crt="v"]':s===1?'[data-crt="b"]':'.crgb');if(!T){ccHide();return;}
  var had=s===0?CC.h.v:s===1?CC.h.b:false,n=bk?3:2,X=[
    had?[lc('오늘 들을 조각이에요','Esta es la parte de hoy'),lc('한 강을 짧은 조각으로 나눴어요. 다른 조각을 듣고 싶으면 카드를 눌러 바꿔요.','Cada clase viene en partes cortas. Toca la tarjeta si quieres otra.')]
      :[lc('먼저 오늘 들을 조각을 골라요','Primero, elige la parte de hoy'),lc('한 강을 짧은 조각으로 나눴어요. 하루에 하나면 충분해요.','Cada clase viene en partes cortas. Con una al día basta.')],
    had?[lc('같이 펼 교재예요','Este es tu material'),lc('듣는 강의와 같은 번호를 고르면, 그 부분의 쪽이 저절로 펴져요.','Si eliges el mismo número de la clase, se abre solo en la página que toca.')]
      :[lc('이제 같이 펼 교재를 골라요','Ahora elige tu material'),lc('듣는 강의와 같은 번호를 고르면, 그 부분의 쪽이 저절로 펴져요.','Si eliges el mismo número de la clase, se abre solo en la página que toca.')],
    [lc('준비 끝! 입장해요','¡Listo! Ya puedes entrar'),lc('영상과 교재가 함께 열려요. ‘시험 보기’는 강의를 다 들으면 켜져요.','El video y el material se abren juntos. «Examen» se activa al ver todas las clases.')]][s];
  if(!CC.el){CC.el=document.createElement('div');CC.el.className='cc';document.body.appendChild(CC.el);CC.k='';}
  var k=s+'|'+had+'|'+lang;if(CC.k!==k){CC.k=k;CC.el.innerHTML='<div class="cc-s"></div><div class="cc-r"></div><div class="cc-b" role="dialog" aria-label="'+esc(X[0])+'"><small>'+(s===2?n:s+1)+' / '+n+'</small><b class="hand">'+esc(X[0])+'</b><p>'+esc(X[1])+'</p><div><button class="lk" data-cc="x">'+lc('그만 보기','Cerrar guía')+'</button>'+(had?'<button class="cc-n" data-cc="n">'+lc('다음','Siguiente')+'</button>':'')+'</div></div>';
    ccRoom(T);}
  ccPlace(T);}
/* 말풍선 자리: 넓은 화면은 카드 옆, 아니면 아래 → 위 → 옆(폭을 줄여서). 어디에도 안 들어가면 화면을 조금 내려 위쪽에 자리를 만듦 */
function ccSpot(T){var r=T.getBoundingClientRect(),b=CC.el.children[2],W=innerWidth,H=innerHeight,m=7,x=r.left-m,y=r.top-m,w=r.width+14,h=r.height+14,G=14,o={x:x,y:y,w:w,h:h,ok:true};b.style.width='';var bw=b.offsetWidth,bh=b.offsetHeight,mid=function(){return Math.max(10,Math.min(H-bh-10,y+h/2-bh/2));},cx=Math.max(12,Math.min(W-bw-12,x+w/2-bw/2)),R=W-x-w-G-12,Lf=x-G-12;
  if(CC.st<2&&W>=1000&&Math.max(R,Lf)>=bw){o.l=R>=bw?x+w+G:x-G-bw;o.t=mid();return o;}
  if(y+h+G+bh<=H-10&&y>=0){o.l=cx;o.t=y+h+G;return o;}
  if(y-G-bh>=8&&y+h<=H+4){o.l=cx;o.t=y-G-bh;return o;}
  var s=Math.max(R,Lf);if(s>=210&&y+h<=H+4&&y>=0){b.style.width=Math.min(360,s)+'px';bw=b.offsetWidth;bh=b.offsetHeight;if(bh<=H-20){o.l=R>=Lf?x+w+G:x-G-bw;o.t=mid();return o;}}
  o.ok=false;o.l=cx;o.t=y+h/2>H/2?Math.max(8,y-G-bh):Math.min(H-bh-8,y+h+G);return o;}
function ccRoom(T){if(ccSpot(T).ok)return;var r=T.getBoundingClientRect(),bh=CC.el.children[2].offsetHeight,y=scrollY;window.scrollTo(0,Math.max(0,y+r.top-(bh+34)));if(!ccSpot(T).ok)window.scrollTo(0,Math.max(0,y+r.top-14));if(!ccSpot(T).ok)window.scrollTo(0,Math.max(0,y+r.bottom+20-innerHeight));}
function ccPlace(T){var o=ccSpot(T),W=innerWidth,H=innerHeight,x=o.x,y=o.y,w=o.w,h=o.h,R=Math.min(24,h/2),e=CC.el;
  var hole='M'+(x+R)+' '+y+'h'+(w-2*R)+'a'+R+' '+R+' 0 0 1 '+R+' '+R+'v'+(h-2*R)+'a'+R+' '+R+' 0 0 1 '+(-R)+' '+R+'h'+(-(w-2*R))+'a'+R+' '+R+' 0 0 1 '+(-R)+' '+(-R)+'v'+(-(h-2*R))+'a'+R+' '+R+' 0 0 1 '+R+' '+(-R)+'z';
  e.children[0].style.clipPath='path(evenodd,"M0 0H'+W+'V'+H+'H0z'+hole+'")';
  e.children[1].style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;border-radius:'+R+'px';
  e.children[2].style.left=o.l+'px';e.children[2].style.top=o.t+'px';}
(function(){var up=function(){if(CC.el)ccUp();};window.addEventListener('resize',function(){up();setTimeout(up,250);});window.addEventListener('scroll',up,{passive:true});
  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-cc]');if(t){e.stopPropagation();if(t.dataset.cc==='x'){ccEnd();return;}CC.st++;ccUp();var f=CC.el&&CC.el.querySelector('.cc-b button:last-child');if(f)f.focus({preventScroll:true});return;}
    if(CC.el&&e.target.closest&&e.target.closest('[data-cre]')){ccEnd();return;}
    /* 고르는 화면이 열리면 막을 바로 걷음. 고르고 돌아오면 crReady가 다시 부름 */if(CC.el&&e.target.closest&&e.target.closest('#crhome [data-crt]'))ccHide();},true);
  setInterval(up,500);/* 메뉴 · 창 · 글꼴로 자리가 바뀌어도 따라감 */
  document.addEventListener('keydown',function(e){if(CC.el&&e.key==='Escape')ccEnd();});
  window.addEventListener('hashchange',function(){ccHide();setTimeout(ccUp,700);});})();
