/* ---------- 레벨 테스트 (2026-12-23 율미 문제 25개. 4번 정답 ㅘ, 24번 '가장 알맞게'로 고침. 채점은 서버) ---------- */
var TQ=[
 ['자음을 고르세요.','Elige la consonante.',['ㅏ','ㅈ','ㅗ','ㅣ']],
 ['모음을 고르세요.','Elige la vocal.',['ㅇ','ㄱ','ㅓ','ㄹ']],
 ['쌍자음을 고르세요.','Elige la consonante doble.',['ㄱ','ㅈ','ㄷ','ㅃ']],
 ['복합모음을 고르세요.','Elige la vocal compuesta.',['ㅏ','ㅘ','ㅡ','ㅗ']],
 ['자음 ㅎ과 모음 ㅗ가 합쳐진 글자를 고르세요.','Elige la sílaba que une ㅎ y ㅗ.',['호','하','후','히']],
 ['다음 중 받침이 있는 글자를 고르세요.','Elige la sílaba con batchim (consonante final).',['가','물','누','사']],
 ['다음 중 인사를 할 때 쓰는 말을 고르세요.','Elige la expresión para saludar.',['감사합니다','죄송합니다','괜찮아요','안녕하세요']],
 ['“감사합니다”라는 말에 자연스러운 대답을 고르세요.','Elige la respuesta natural a “감사합니다”.',['미안해요','아니에요','반가워요','잘 가요']],
 ['다음 단어와 뜻이 알맞게 연결된 것을 고르세요.','Elige la palabra con su significado correcto.',['사과 - Manzana','물 - Leche','친구 - Profesor','집 - Escuela']],
 ['다음 중 장소를 나타내는 단어를 고르세요.','Elige la palabra que nombra un lugar.',['학교','학생','사과','의사']],
 ['다음 중 음식 이름이 아닌 것을 고르세요.','Elige la palabra que NO es una comida.',['밥','김치','불고기','연필']],
 ['숫자 7을 고르세요.','Elige el número 7.',['일','칠','구','오']],
 ['‘cumpleaños’의 뜻을 고르세요.','Elige la palabra que significa “cumpleaños”.',['매일','내일','생일','일기']],
 ['“저는 사과(  ) 먹습니다.” 빈칸에 알맞은 말을 고르세요.','Elige la partícula correcta para el espacio.',['가','와','를','에']],
 ['“도서관(  ) 책을 읽어요.” 빈칸에 알맞은 말을 고르세요.','Elige la partícula correcta para el espacio.',['에서','를','이','과']],
 ['다음 중 올바른 한국어 문장을 고르세요.','Elige la oración correcta en coreano.',['저는 읽었어요 책을','읽었어요 책을 저는','저는 책을 읽었어요','책을 읽었어요 저는']],
 ['다음 중 명사를 고르세요.','Elige el sustantivo.',['간다','예쁘다','과일','왜']],
 ['다음 중 동사를 고르세요.','Elige el verbo.',['예쁘다','춥다','크다','읽다']],
 ['다음 중 형용사를 고르세요.','Elige el adjetivo.',['자다','먹다','작다','가다']],
 ['“그는 간다”의 과거형을 고르세요.','Elige el pasado de “그는 간다”.',['그는 갔다','그는 갈 것이다','그는 가요','그는 가지 않는다']],
 ['“밥을 먹어요”의 미래형을 고르세요.','Elige el futuro de “밥을 먹어요”.',['밥을 먹었어요','밥을 먹을 거예요','밥을 먹지 않아요','밥을 먹었습니다']],
 ['부정 표현을 고르세요.','Elige la oración negativa.',['나는 네가 좋아','나는 채소를 안 먹어','나는 과일을 샀어','나는 내일 출발해']],
 ['“주말에 공부를 하지 않았어요”와 같은 의미를 고르세요.','Elige la oración con el mismo significado.',['주말에 공부를 많이 했어요','주말에 공부를 안 했어요','주말에 공부를 할 거예요','주말에 공부를 하고 싶어요']],
 ['“할머니가 밥을 먹는다”를 가장 알맞게 높여 쓴 문장을 고르세요.','Elige la forma honorífica más adecuada.',['할머니가 밥을 먹으신다','할머니께서 진지를 드신다','할머니가 진지를 먹는다','할머니께서 밥을 계신다']],
 ['다음 중 높임법 표현으로 적절한 것을 고르세요.','Elige la expresión honorífica correcta.',['동생을 주무셨다','할아버지는 먹는다','선생님이 부르셨다','친구는 집에 계셨다']]
];
var TKEY=[1,2,3,1,0,1,3,1,0,0,3,1,2,2,0,2,2,3,2,0,1,1,1,1,2];
/* 2026-12-29 사장님: 틀린 문제마다 왜 틀렸는지. 문제를 바꾸면 여기도 같이 */
var TWHY=[["ㅈ은 자음이에요. ㅏ · ㅗ · ㅣ는 모음이에요.","ㅈ es consonante. ㅏ, ㅗ y ㅣ son vocales."],["ㅓ는 모음이에요. ㅇ · ㄱ · ㄹ은 자음이에요.","ㅓ es vocal. ㅇ, ㄱ y ㄹ son consonantes."],["쌍자음은 같은 자음 두 개를 붙여 써요. ㅃ은 ㅂ이 두 개예요.","Una consonante doble une dos iguales: ㅃ son dos ㅂ."],["ㅘ는 ㅗ와 ㅏ를 합친 모음이에요. 나머지는 하나짜리 모음이에요.","ㅘ une ㅗ y ㅏ. Las otras son vocales simples."],["ㅎ 아래에 ㅗ를 쓰면 ‘호’예요. ‘하’는 ㅏ, ‘후’는 ㅜ, ‘히’는 ㅣ예요.","ㅎ con ㅗ debajo es 호. 하 lleva ㅏ, 후 lleva ㅜ y 히 lleva ㅣ."],["받침은 글자 맨 아래에 오는 자음이에요. ‘물’에는 ㄹ이 있어요.","El batchim es la consonante de abajo. 물 tiene ㄹ."],["‘안녕하세요’는 만났을 때 하는 인사예요. ‘감사합니다’는 고마울 때, ‘죄송합니다’는 미안할 때 써요.","안녕하세요 es el saludo. 감사합니다 es “gracias” y 죄송합니다, “lo siento”."],["‘아니에요’는 여기서 ‘별말씀을요’라는 뜻이에요. 고맙다는 말에 자주 이렇게 답해요.","Aquí 아니에요 significa “de nada”. Es una respuesta muy común."],["사과는 manzana예요. 물은 agua, 친구는 amigo, 집은 casa예요.","사과 es manzana. 물 es agua, 친구 es amigo y 집 es casa."],["학교는 escuela, 곳을 나타내요. 학생은 estudiante, 의사는 médico로 사람이에요.","학교 es escuela, un lugar. 학생 (estudiante) y 의사 (médico) son personas."],["연필은 lápiz라서 먹을 수 없어요. 밥 · 김치 · 불고기는 음식이에요.","연필 es lápiz. 밥, 김치 y 불고기 son comidas."],["칠이 7이에요. 일은 1, 구는 9, 오는 5예요.","칠 es 7. 일 es 1, 구 es 9 y 오 es 5."],["생일이 cumpleaños예요. 매일은 cada día, 내일은 mañana, 일기는 diario예요.","생일 es cumpleaños. 매일 es cada día, 내일 es mañana y 일기 es diario."],["사과는 먹는 대상이라 목적어 조사가 필요해요. ‘사과’처럼 받침이 없으면 ‘를’을 써요.","La manzana es lo que se come: lleva partícula de objeto. Sin batchim se usa 를."],["책을 읽는 행동이 일어나는 곳이라 ‘에서’를 써요. ‘에’는 가는 곳이나 있는 곳에 써요.","Es el lugar donde ocurre la acción: 에서. 에 indica destino o dónde está algo."],["한국어는 동사가 맨 뒤에 와요. ‘저는 + 책을 + 읽었어요’ 순서예요.","En coreano el verbo va al final: 저는 + 책을 + 읽었어요."],["과일은 fruta, 사물의 이름이라 명사예요. ‘간다’는 동사, ‘예쁘다’는 형용사, ‘왜’는 묻는 말이에요.","과일 (fruta) es sustantivo. 간다 es verbo, 예쁘다 es adjetivo y 왜 es “por qué”."],["‘읽다’는 leer, 행동이라서 동사예요. 나머지는 모습이나 느낌을 말하는 형용사예요.","읽다 (leer) es una acción: verbo. Las demás describen cómo es algo."],["‘작다’는 크기를 말하는 형용사예요. 자다 · 먹다 · 가다는 모두 행동이에요.","작다 (ser pequeño) es adjetivo. 자다, 먹다 y 가다 son acciones."],["과거는 ‘갔다’예요. ‘갈 것이다’는 미래, ‘가지 않는다’는 부정이에요.","El pasado es 갔다. 갈 것이다 es futuro y 가지 않는다 es negación."],["앞으로 할 일은 ‘-을 거예요’로 말해요. ‘먹었어요’와 ‘먹었습니다’는 이미 한 일이에요.","El futuro se forma con -을 거예요. 먹었어요 y 먹었습니다 son pasado."],["동사 앞에 ‘안’을 붙이면 부정이 돼요. ‘안 먹어’는 ‘no como’예요.","안 delante del verbo lo niega: 안 먹어 es “no como”."],["‘하지 않았어요’와 ‘안 했어요’는 뜻이 같아요. 둘 다 이미 지난 일이에요.","하지 않았어요 y 안 했어요 significan lo mismo: “no lo hice”."],["어른께는 ‘가’ 대신 ‘께서’, ‘밥’ 대신 ‘진지’, ‘먹다’ 대신 ‘드시다’를 써요.","Con personas mayores: 께서 en vez de 가, 진지 en vez de 밥 y 드시다 en vez de 먹다."],["선생님은 높이는 분이라 ‘부르셨다’처럼 ‘-시-’를 넣어요. 동생과 친구에게는 높임말을 쓰지 않고, 할아버지께는 ‘먹는다’ 대신 ‘드신다’라고 해요.","Al profesor se le honra con -시-: 부르셨다. No se usa con hermanos menores ni amigos, y con el abuelo se dice 드신다, no 먹는다."]];
var TRV={on:false,k:0};
function taKey(){return 'yl-ta-'+(myUid()||'guest');}
function taGet(){try{return JSON.parse(localStorage.getItem(taKey())||'null')||{};}catch(e){return {};}}
function trWrong(r){return (r.wrong||[]).map(function(x){return x-1;}).filter(function(i){return TQ[i];});}
function trHtml(r){var W=trWrong(r);if(!TRV.on||!W.length)return '';var k=Math.min(TRV.k,W.length-1),i=W[k],q=TQ[i],my=(taGet().a||[])[i],ok=TKEY[i];
  return '<section class="trv'+(axReduce()?'':' mv')+'" id="trv"><small>'+lc((i+1)+'번 문제','Pregunta '+(i+1))+'</small><h2>'+esc(q[lang==='ko'?0:1])+'</h2><ul>'+q[2].map(function(o,j){return '<li class="'+(j===ok?'ok':j===my?'my':'')+'"><span>'+esc(o)+'</span>'+(j===ok?'<em>'+lc('정답','Correcta')+'</em>':j===my?'<em>'+lc('내가 고른 답','Tu respuesta')+'</em>':'')+'</li>';}).join('')+'</ul><p class="why">'+esc(TWHY[i][lang==='ko'?0:1])+'</p><div class="nv2"><button class="lk" data-trv="-1"'+(k?'':' disabled')+'>← '+lc('이전','Anterior')+'</button><span>'+(k+1)+' / '+W.length+'</span><button class="lk" data-trv="1"'+(k<W.length-1?'':' disabled')+'>'+lc('다음','Siguiente')+' →</button></div></section>';}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-trv]');if(!b)return;var r=TS.res||S.test,x=document.getElementById('trvw');if(!r||!x)return;if(b.dataset.trv==='t'){TRV.on=!TRV.on;TRV.k=0;b.textContent=TRV.on?lc('접기','Cerrar'):b.dataset.t;}else TRV.k=Math.max(0,TRV.k+ +b.dataset.trv);x.innerHTML=trHtml(r);if(TRV.on&&b.dataset.trv==='t')x.scrollIntoView({block:'nearest',behavior:axReduce()?'auto':'smooth'});});
/* 맞힌 수가 올라가는 숫자는 방금 테스트를 마쳤을 때 한 번 */
function tsCount(n){var e=document.getElementById('tscn');if(!e||axReduce())return;var t0=performance.now();e.textContent=0;(function f(t){var p=Math.min(1,(t-t0)/900);e.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1&&e.isConnected)requestAnimationFrame(f);})(t0);}
var TS={i:0,a:[],res:null,busy:false};
var LVORD={LH:0,SS:1,GE:2};
function canBuy(l){if(S.admin)return true;var c=S.can||{};return l==='LH'||l==='ALL'||!!c[l];}
function tSec(i){return i<6?0:i<13?1:2;}
var TSEC={ko:['한글','생활 표현','문법'],es:['Hangul','Expresiones','Gramática']};
function vTest(){
  var ko=lang==='ko';
  if(!TS.res&&!TS.busy&&!TS.a.length&&tdone())TS.res=S.test;
  if(TS.res)return shell('billing',testResult(TS.res));
  if(TS.busy)return shell('billing','<p class="loading">…</p>');
  var i=TS.i,q=TQ[i],sec=tSec(i),w=Math.round(i/TQ.length*100);
  var h='<div class="tq"><div class="tqh"><a class="lk" href="#/billing">← '+(ko?'나가기':'Salir')+'</a><span class="sm">'+TSEC[lang][sec]+' · '+(i+1)+' / '+TQ.length+'</span></div>'+
    '<span class="bar"><i style="width:'+w+'%"></i></span>'+
    (!ko&&i<6?'<h1 class="tqk">'+esc(q[1])+'</h1><p class="tqe">'+esc(q[0])+'</p>':'<h1 class="tqk">'+esc(q[0])+'</h1><p class="tqe">'+esc(q[1])+'</p>')+/* 한글을 아직 못 읽는 학생: 한글 문제는 스페인어를 크게 */
    '<div class="tqo">'+q[2].map(function(o,k){return '<button class="'+(TS.a[i]===k?'on':'')+'" data-ta="'+k+'">'+esc(o)+'</button>';}).join('')+'</div>'+
    (i?'<button class="lk" data-tb="1">← '+(ko?'이전 문제':'Anterior')+'</button>':'<p class="sm">'+(ko?'하루에 한 번 볼 수 있어요':'Una vez al día')+'</p>')+'</div>';
  return shell('billing',h);
}
function testAnswer(k){
  if(MO.tq)return;var tb0=document.querySelectorAll('[data-ta]');
  if(!axReduce()&&tb0[k]&&TS.i<TQ.length-1){MO.tq=1;[].forEach.call(tb0,function(b,i){b.classList.toggle('on',i===k);});var at=TS.i,w0=(document.querySelector('.tq .bar i')||{offsetWidth:0}).offsetWidth;
    setTimeout(function(){MO.tq=0;if(TS.i!==at||!/^#\/?test/.test(location.hash))return;TS.a[at]=k;TS.i++;moCls('mo-q',400);route();var bi=document.querySelector('.tq .bar i');if(bi&&bi.animate&&bi.offsetWidth)bi.animate([{width:w0+'px'},{width:bi.offsetWidth+'px'}],{duration:350,easing:'ease-out'});},200);return;}
  TS.a[TS.i]=k;
  if(TS.i<TQ.length-1){TS.i++;route();return;}
  TS.busy=true;route();
  rpc('level_test_submit',{p_answers:TS.a}).then(function(r){
    try{localStorage.setItem(taKey(),JSON.stringify({a:TS.a,at:todayISO()}));}catch(x){}TS.go=true;TRV={on:false,k:0};TS.busy=false;TS.res=r;S.test={level:r.level,best:r.best,h:r.h,l:r.l,g:r.g,wrong:r.wrong,at:new Date().toISOString()};BP.sel=null;if(r.best==='SS'){S.can=S.can||{};S.can.SS=true;}
    route();
  }).catch(function(e){TS.busy=false;TS={i:0,a:[],res:null,busy:false};if(/tomorrow/.test(String(e&&e.message)))rpc('my_space').then(function(j){var ad=S.admin;S=j;S.admin=ad;route();}).catch(function(){route();});else{toast(t('netErr'));route();}});
}
/* 2026-12-26 사장님: 테스트 뒤에는 추천 레벨을 정해 주고, 그 레벨을 사면 받는 것과 가격을 바로 안내. 결과는 씨앗 또는 새싹뿐(꽃잎은 새싹 시험으로만) */
function testResult(r){
  var lv=r.level==='SS'?'SS':'LH',hv=mine().some(function(p){return p.level===lv;}),o=lv==='SS'?'LH':'ALL';
  var n=(r.h||0)+(r.l||0)+(r.g||0),W=trWrong(r),go=TS.go&&!axReduce();TS.go=false;if(go)setTimeout(function(){tsCount(n);},0);var rt=lc('틀린 문제 다시 보기 '+W.length+'개',W.length===1?'Revisar la que fallé':'Revisar las '+W.length+' que fallé');
  var h='<div class="tsc"><small>'+lc('25개 중에','De 25 preguntas')+'</small><b class="n"><span id="tscn">'+n+'</span><i>'+lc('개 맞았어요',n===1?' correcta':' correctas')+'</i></b><div class="tsr">'+[[r.h||0,6],[r.l||0,7],[r.g||0,12]].map(function(x,i){return '<div style="--w:'+(x[0]/x[1]).toFixed(3)+';--i:'+i+'"><span>'+TSEC[lang][i]+'</span><u></u><em>'+x[0]+' / '+x[1]+'</em></div>';}).join('')+'</div></div>'+
    (W.length?'<p class="tsv"><button class="lk" data-trv="t" data-t="'+esc(rt)+'">'+(TRV.on?lc('접기','Cerrar'):rt)+'</button></p>':'')+'<div id="trvw">'+trHtml(r)+'</div>'+
   '<div class="tr2">'+lvIcon(lv,'')+'<h1 class="hand">'+lc(lvName(lv)+'부터 시작해요','Empieza por '+lvName(lv))+'</h1><p class="lp-n">'+(lv==='SS'?lc('한글을 모두 읽고 생활 표현도 알고 있어요','Ya lees hangul y conoces expresiones básicas')+((r.g||0)>=10?lc('. 꽃잎은 새싹 시험에 합격하면 열려요','. Pétalo se abre al aprobar el examen de Brote'):''):(r.h||0)<6?lc('한글 읽기부터 다지면 그다음이 쉬워져요','Con el hangul bien firme, lo demás es más fácil'):lc('한글은 잘 읽어요. 생활 표현을 조금 더 익히면 새싹이에요','Lees bien el hangul. Con unas expresiones más, pasas a Brote'))+'</p></div>';
  if(hv){var nx=contLesson();h+='<p class="lp-n">'+lc(lvName(lv)+'은 이미 있어요.','Ya tienes '+lvName(lv)+'.')+'</p><a class="pill lp-go" href="#/lesson/'+(nx?nx.id:lv+'-1')+'">'+lc(nx?nx.no+'강 이어서 보기':'내 수업으로',nx?'Seguir con la clase '+nx.no:'Ir a mi clase')+'</a>';}
  else{payLocal();h+='<section class="lp lp-'+lv+'">'+lvShot(lv)+'<div class="lp-b">'+lvHead(lv)+lvGets(lv)+lvMore(lv)+lvBuy(lv)+'</div></section>'+(o==='ALL'&&!PACKON?'':'<p class="lp-n lp-o"><button class="lk" data-act="bpgo" data-l="'+o+'">'+(lv==='SS'?lc('씨앗부터 할래요','Prefiero empezar por Semilla'):lc('세 레벨 한꺼번에','Ver los tres juntos'))+'</button></p>');}
  return '<div class="tres2'+(go?' go':'')+'">'+h+(tdone()?'':'<p class="lp-n"><button class="lk" data-tr="1">'+lc('테스트 다시 보기','Repetir el test')+'</button></p>')+lvFoot(0)+'</div>';
}

