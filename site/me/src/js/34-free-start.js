/* ---------- 2026-12-31 10:15 사장님: 무료로 처음 로그인한 학생의 온보딩(결제까지 자연스럽게) ----------
   ① 왜 배우고 싶어요 → ② 한글 읽을 수 있어요? → ③ 처음 읽는 한국어 낱말 하나(고른 까닭에 맞춘 낱말, 글자를 직접 맞춤) → ④ 첫 강의 7분으로 바로 들어감
   첫 조각이 끝나면 #/seed(배운 것 · 남은 조각 · 씨앗 가격). 오늘의 카드는 홈에 처음 왔을 때.
   답은 이 기기에만(yl-fq-계정 = {w 까닭, r 읽기}). 보기 &none=1&new=1 */
var FS={s:0,w:'',r:'',i:0,ok:0,no:'',q:-1};
/* 낱말: [한글, 뜻(한, 스), [닿소리, 닿소리 소리, 맞는 홀소리, 홀소리 소리, 아닌 홀소리, 그 소리, 글자, 읽는 소리]…, 아닌 뜻 둘] · 소리 vs 천천히 / vn 보통(앱의 단어 소리) */
var FSW={
 d:{w:'드라마',m:['텔레비전 연속극','drama'],p:[['ㄷ','d','ㅡ','eu','ㅏ','a','드','deu'],['ㄹ','r','ㅏ','a','ㅗ','o','라','ra'],['ㅁ','m','ㅏ','a','ㅣ','i','마','ma']],x:[['음악','música'],['학교','escuela']]},
 v:{w:'버스',m:['길을 다니는 큰 차','bus'],p:[['ㅂ','b','ㅓ','eo','ㅗ','o','버','beo'],['ㅅ','s','ㅡ','eu','ㅣ','i','스','seu']],x:[['호텔','hotel'],['바다','mar']]},
 f:{w:'커피',m:['따뜻하고 쓴 마실 것','café'],p:[['ㅋ','k','ㅓ','eo','ㅏ','a','커','keo'],['ㅍ','p','ㅣ','i','ㅜ','u','피','pi']],x:[['물','agua'],['친구','amigo']]},
 w:{w:'메모',m:['짧게 적어 둔 글','memo, nota'],p:[['ㅁ','m','ㅔ','e','ㅏ','a','메','me'],['ㅁ','m','ㅗ','o','ㅣ','i','모','mo']],x:[['시계','reloj'],['책','libro']]}};
var FSG={d:['드라마 제목을 스스로 읽는 날까지, 한글부터예요','Así empiezas a leer los títulos de tus doramas'],v:['한국에 가면 이 글자가 버스마다 보여요','En Corea vas a ver estas letras por todas partes'],f:['한국 친구와 카페에 가면 메뉴에 있는 말이에요','Está en el menú de cualquier cafetería de Corea'],w:['공책에 처음 적을 한국어가 생겼어요','Ya tienes tu primera palabra para el cuaderno']};
function fsNew(){return !!(S&&!isPaid()&&!lastEnded()&&!wasPaid()&&!fqGet()&&!(S.lessons||[]).some(function(x){return x.seconds>0;}));}
function fsW(){return FSW[FS.w]||FSW.d;}
function fsTop(){var n=FS.r==='y'?3:4,i=Math.min(n,FS.s+1);return '<div class="on1-t"><span class="fsd" role="img" aria-label="'+i+' / '+n+'">'+Array(n).join(' ').split(' ').map(function(_,k){return '<i'+(k<i?' class="on"':'')+'></i>';}).join('')+'</span>'+(FS.s>1&&(FS.s===3||FS.r==='y')?'':'<button class="lk" data-fs="skip">'+lc('건너뛰기','Saltar')+'</button>')+'</div>';}
function fsPick(q,sub,o){var a=myAI();return '<div class="fsq"><span class="fs-orb" data-ai="'+a.id+'">'+aiFace(a,'')+'</span><h1 class="hand">'+esc(q)+'</h1>'+(sub?'<p class="fs-p">'+esc(sub)+'</p>':'')+'<div class="fs-o">'+o.map(function(x){return '<button data-fs="'+x[0]+'">'+esc(x[1])+'</button>';}).join('')+'</div></div>';}
function fsView(){var k=lang==='ko'?0:1,b;
  if(FS.s===0)b=fsPick(FQQ[0][0][k],S.name?lc(String(S.name).split(' ')[0]+', 반가워요!','¡Hola, '+String(S.name).split(' ')[0]+'!'):lc('반가워요!','¡Hola!'),FQQ[0][1].map(function(x){return ['w:'+x[0],x[k+1]];}));
  else if(FS.s===1)b=fsPick(lc('한글을 읽을 수 있어요?','¿Ya lees hangul?'),lc('한글은 한국어 글자예요','Hangul es el alfabeto coreano'),[['r:n',lc('아니요, 처음이에요','No, empiezo de cero')],['r:s',lc('조금 알아요','Un poquito')],['r:y',lc('네, 읽을 수 있어요','Sí, ya leo')]]);
  else if(FS.s===2&&FS.r!=='y')b=fsPlay();
  else b=FS.r==='y'?fsReader():fsDone();
  return '<div class="on1 fs" id="fs">'+fsTop()+b+'</div>';}
/* ③ 글자 맞추기: 닿소리는 놓여 있고, 소리를 보고 홀소리를 고름 */
function fsPlay(){var W=fsW(),P=W.p[FS.i],dn=FS.i>=W.p.length;
  var row='<div class="fs-w" aria-hidden="true">'+W.p.map(function(p,i){return '<span class="'+(i<FS.i?'on':i===FS.i?'cur':'')+'">'+(i<FS.i?p[6]:'')+'<small>'+p[7]+'</small></span>';}).join('')+'</div>';
  if(dn){var o=[W.m].concat(W.x),ord=[[1,0,2],[1,2,0],[0,1,2],[2,0,1]]['dvfw'.indexOf(FS.w)]||[1,0,2],k=lang==='ko'?0:1;
    return '<div class="fsg"><p class="fs-k">'+lc('다 맞췄어요. 이어서 읽어 봐요','Ya está. Ahora léela seguida')+'</p>'+row+'<button class="lk fs-s" data-fs="snd">'+FSV+lc('소리 듣기','Escuchar')+'</button><h1 class="hand">'+lc('무슨 뜻일까요?','¿Qué crees que significa?')+'</h1><div class="fs-o">'+ord.map(function(i){return '<button data-fs="m:'+i+'"'+(FS.no==='m'+i?' class="no"':'')+'>'+esc(o[i][k])+'</button>';}).join('')+'</div><p class="fs-h" aria-live="polite">'+(FS.no?lc('천천히 소리 내 보세요: ','Dilo despacio: ')+W.p.map(function(p){return p[7];}).join('-'):'')+'</p></div>';}
  var ver='ㅡㅗㅜ'.indexOf(P[2])>=0,A=FS.i%2?[[P[4],P[5]],[P[2],P[3]]]:[[P[2],P[3]],[P[4],P[5]]];
  return '<div class="fsg"><p class="fs-k">'+lc('1분이면 첫 낱말을 읽어요','En un minuto lees tu primera palabra')+'</p>'+row+
    '<h1 class="hand">'+lc('<em>'+P[7]+'</em> 소리를 만들어요','Forma el sonido <em>'+P[7]+'</em>')+'</h1>'+
    '<div class="fs-b'+(ver?' v':'')+(FS.ok?' ok':'')+'" id="fsb"><span class="c"><b lang="ko">'+P[0]+'</b><small>'+P[1]+'</small></span><span class="d"><b lang="ko">'+(FS.ok?P[2]:'')+'</b><small>'+(FS.ok?P[3]:'?')+'</small></span><span class="sy" lang="ko">'+P[6]+'</span></div>'+
    '<div class="fs-t">'+A.map(function(x){return '<button data-fs="v:'+x[0]+'" lang="ko"'+(FS.ok?' disabled':'')+(FS.no===x[0]?' class="no"':'')+'><b>'+x[0]+'</b><small>'+x[1]+'</small></button>';}).join('')+'</div>'+
    '<p class="fs-h" aria-live="polite">'+(FS.no?lc('그건 ‘'+P[1]+P[5]+'’예요. ‘'+P[3]+'’ 소리를 골라 봐요','Eso suena “'+P[1]+P[5]+'”. Busca la “'+P[3]+'”'):'')+'</p></div>';}
var FSV='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4h3l5 4V6L7 10z"/><path d="M16 9.500a4 4 0 0 1 0 5M18.500 7a8 8 0 0 1 0 10"/></svg>';
function fsDone(){var W=fsW(),k=lang==='ko'?0:1;
  return '<div class="fsg fin"><p class="fs-k">'+lc('방금 읽은 낱말','Lo que acabas de leer')+'</p><p class="fs-big" lang="ko">'+W.w.split('').map(function(c,i){return '<i style="--i:'+i+'">'+c+'</i>';}).join('')+'</p><p class="fs-m">'+esc(W.m[k?1:0])+' <button class="lk fs-s" data-fs="snd" aria-label="'+lc('소리 듣기','Escuchar')+'">'+FSV+'</button></p>'+
    '<h1 class="hand">'+lc('한국어를 읽었어요!','¡Acabas de leer coreano!')+'</h1><p class="fs-p">'+esc((FSG[FS.w]||FSG.d)[k])+'</p></div>'+
    '<div class="on1-b"><button class="pill" data-fs="go">'+lc('첫 강의 보기 · 7분 무료','Ver la primera clase · 7 min gratis')+'</button><button class="lk" data-fs="home">'+lc('나중에 볼게요','Más tarde')+'</button></div>';}
function fsReader(){return '<div class="fsg fin"><p class="fs-k">'+lc('좋아요, 이미 읽을 줄 아네요','Muy bien, ya sabes leer')+'</p><h1 class="hand">'+lc('어디서 시작할지 찾아봐요','Veamos por dónde empezar')+'</h1><p class="fs-p">'+lc('문제 25개를 풀면 나에게 맞는 레벨을 알려 드려요. 무료예요.','Responde 25 preguntas y te decimos qué nivel te va mejor. Es gratis.')+'</p></div>'+
    '<div class="on1-b"><button class="pill" data-fs="test">'+lc('레벨 테스트 하기','Hacer el test de nivel')+'</button><button class="lk" data-fs="go">'+lc('첫 강의부터 볼게요 · 7분 무료','Prefiero ver la primera clase · 7 min gratis')+'</button></div>';}
var FSA=null;
function fsSnd(slow){try{if(FSA)FSA.pause();FSA=new Audio(IMG+'fs/'+(slow?'vs':'vn')+'-'+(FSW[FS.w]?FS.w:'d')+'.mp3');FSA.play().catch(function(){});}catch(e){}}
function fsPut(){fqPut({w:FS.w||'',r:FS.r||''});}
function fsDraw(mv){var e=document.getElementById('fs');if(!e)return;setTimeout(flowSee,260);if(!mv||axReduce()){e.outerHTML=fsView();return;}e.classList.add('bye');setTimeout(function(){var x=document.getElementById('fs');if(!x)return;x.outerHTML=fsView();x=document.getElementById('fs');if(x)x.classList.add('nx');scrollTo(0,0);},200);}
function fsClass(){crAim('LH-1','a',function(){CR.go=true;if(location.hash==='#/lesson/LH-1')route();else location.hash='#/lesson/LH-1';});}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-fs]');if(!b||FS.b)return;var v=b.dataset.fs,q=v.charAt(1)===':'?v.slice(2):'';
  var hold=function(ms,fn){FS.b=1;setTimeout(function(){FS.b=0;fn();},axReduce()?Math.min(ms,300):ms);};
  if(v==='skip'||v==='home'){FS.keep=0;fsPut();location.hash==='#/home'?route():location.hash='#/home';return;}
  if(v==='snd'){fsSnd(FS.s===2);return;}
  if(v==='go'){FS.keep=0;fsPut();fsClass();return;}
  if(v==='test'){FS.keep=0;fsPut();TS={i:0,a:[],res:null,busy:false};location.hash='#/test';return;}
  if(v.indexOf('w:')===0||v.indexOf('r:')===0){b.classList.add('on');FS[v.charAt(0)]=q;hold(260,function(){FS.s++;FS.i=0;FS.ok=0;FS.no='';fsDraw(1);});return;}
  if(v.indexOf('v:')===0){var P=fsW().p[FS.i];if(q!==P[2]){FS.no=q;fsDraw();return;}FS.no='';FS.ok=1;fsDraw();hold(1250,function(){FS.i++;FS.ok=0;fsDraw(1);if(FS.i>=fsW().p.length)setTimeout(function(){fsSnd(1);},420);});return;}
  if(v.indexOf('m:')===0){if(q!=='0'){FS.no='m'+q;fsDraw();fsSnd(1);return;}FS.no='';b.classList.add('on');fsSnd(0);hold(520,function(){FS.s=3;fsPut0();fsDraw(1);});}});
/* 낱말까지 읽었으면 여기서 닫아도 다시 묻지 않음 */
function fsPut0(){fsPut();FS.keep=1;}

/* ---------- 첫 조각을 마친 뒤: #/seed ---------- 배운 것 → 남은 조각 → 씨앗. 가격은 한 번 결제, 다그치는 말 · 시간 재촉 없음 */
var SDG={d:['모음을 더하면 드라마 제목이 읽히기 시작해요','Con las vocales, los títulos de doramas empiezan a leerse'],v:['모음을 더하면 한국 간판이 읽히기 시작해요','Con las vocales, los letreros de Corea empiezan a leerse'],f:['모음을 더하면 한국 친구 이름이 읽히기 시작해요','Con las vocales, los nombres de tus amigos empiezan a leerse'],w:['모음을 더하면 한국어 낱말이 읽히기 시작해요','Con las vocales, las palabras empiezan a leerse']};
function seedDone(){return !!(S&&!isPaid()&&(ptSeen('LH-1').indexOf(1)>=0));}
function vSeed(){if(isPaid()||lastEnded()||!seedDone())return vPick();payLocal();if(PT.d===null)ptLoad(function(){if(document.querySelector('.sd'))route();});
  var c=wlCount('LH'),n=c.parts||0,f=fqGet()||{},k=lang==='ko'?0:1,pz='';
  for(var i=0;i<n;i++)pz+='<i'+(i?'':' class="on"')+' style="--i:'+i+'"></i>';
  return shell('billing','<div class="sd"><div class="sd-a"><p class="fs-k">'+lc('첫 조각을 마쳤어요','Terminaste tu primera parte')+'</p><h1 class="hand">'+lc('자음 소리를 배웠어요','Ya conoces el sonido de las consonantes')+'</h1><p class="fs-p">'+esc((SDG[f.w]||SDG.w)[k])+'</p>'+
    (n?'<div class="sd-z" role="img" aria-label="1 / '+n+'">'+pz+'</div><p class="sd-n"><b>1</b> / '+n+lc('조각',' partes')+'</p>':'')+'</div>'+
    '<div class="sd-b"><div class="sd-h"><span>'+lvIcon('LH','')+'<b>'+esc(lvName('LH'))+'</b></span><b class="lp-p" data-amt="LH">'+priceHtml('LH',1)+'</b></div>'+
    '<ul><li>'+(n?lc('남은 강의 '+(n-1)+'조각','Las '+(n-1)+' partes que faltan'):lc('강의 4개 모두','Las 4 clases completas'))+'</li><li>'+(c.pg?lc('교재 '+c.pg+'쪽, 인쇄도 돼요','Material de '+c.pg+' páginas, para imprimir'):lc('교재 전체','Todo el material'))+'</li><li>'+lc('놀면서 복습하는 앱','La app para repasar jugando')+'</li></ul>'+
    '<p class="sd-p">'+lc(PDAY.LH+'일 동안 써요. 한 번만 내고, 자동으로 다시 결제되지 않아요.',PDAY.LH+' días de acceso. Pagas una sola vez, sin cobros automáticos.')+'</p>'+
    '<a class="pill" href="#/pick" data-sdgo="1">'+lc('씨앗 시작하기','Empezar Semilla')+'</a><a class="lk" href="#/home">'+lc('나중에 할게요','Más tarde')+'</a><p class="sd-f">'+lc('이번 조각과 교재 6쪽은 계속 무료로 볼 수 있어요','Esta parte y las 6 páginas de muestra siguen siendo gratis')+'</p></div></div>');}
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-sdgo]')&&typeof BP!=='undefined')BP.sel='LH';},true);
