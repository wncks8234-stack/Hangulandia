/* ---------- player ---------- */
var saveT=0,lastSaved=-1,curPlay=null;
/* 2026-12-24 율미: 창마다 정보줄. 강의 = 지금 시간 / 전체 + 얇은 진도 줄, 교재 = 지금 쪽 / 전체 쪽 */
function dtiV(s,d){var f=function(x){x=Math.max(0,Math.floor(x));return Math.floor(x/60)+':'+('0'+x%60).slice(-2);};return d?f(s)+' / '+f(d):'';}
var dtiT=0;function dtiSet(s,d){if(Date.now()-dtiT<900)return;dtiT=Date.now();var a=document.getElementById('dtiV'),b=document.getElementById('dtpV');if(a)a.textContent=dtiV(s,d);if(b&&d)b.style.width=Math.min(100,Math.round(s/d*100))+'%';}
document.addEventListener('scroll',function(e){var p=e.target;if(!p.classList||!p.classList.contains('bkpane'))return;var pg=p.querySelectorAll('canvas,img'),n=pg.length;if(!n)return;
  var top=p.getBoundingClientRect().top+p.clientHeight/3,i=0;for(var j=0;j<n;j++){if(pg[j].getBoundingClientRect().top<=top)i=j;}
  var el=document.getElementById('dtiB');if(el)el.textContent=lc((i+1)+' / '+n+'쪽',(i+1)+' / '+n+' págs.');
  if(i>=1&&raiOnce('bf'+BD.id))raiSay('bookflip',{pg:i+1},{cool:600000});else if(n>2&&i===n-1&&raiOnce('bl'+BD.id))raiSay('booklast',{},{force:1});},true);
/* 2026-12-24 율미 승인: 재생 기기 기록(막지 않음, 30일 뒤 서버에서 지움). 기기 번호는 이 브라우저에 만든 임의 번호 */
function devId(){try{var k=localStorage.getItem('yl_dev');if(!k){k=(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random()).replace(/[^A-Za-z0-9]/g,'').slice(0,24);localStorage.setItem('yl_dev',k);}return k;}catch(e){return '';}}
/* ---------- 2026-12-26 율미: 강의 조각 ----------
   50분 영상 파일은 그대로, 시작·끝 시각으로 조각(서버 web_lesson_parts). 조각 = 앱 맵의 책 단위(같은 이름). 
   조각을 본 기록: 계정(web_part_seen, 12/26 율미 승인). 못 보낸 것만 이 기기에(아래 ptSeen) — 앱에서 본 조각과 이어져요. 시청 시간 · 환불 계산은 기존 web_progress 그대로(v2는 '다 봄'만 더 엄격). */
var PT={d:null,busy:false};
var PTBK={"LH-1": ["cons", "vow", "make"], "LH-2": ["dcons", "cvow", "make2"], "LH-3": ["bat", "gyeop", "brule"], "LH-4": ["sim4", "sign4", "word4"], "SS-1": ["ss1a", "ss1b", "ss1c"], "SS-2": ["ss2a", "ss2b", "ss2c"], "SS-3": ["ss3a", "ss3b", "ss3c"], "SS-4": ["ss4a", "ss4b", "ss4c"], "SS-5": ["ss5a", "ss5b", "ss5c"], "SS-6": ["ss6a", "ss6b", "ss6c"], "SS-7": ["ss7a", "ss7b", "ss7c"], "SS-8": ["ss8a", "ss8b", "ss8c"], "GE-1": ["ge1a", "ge1b", "ge1c"], "GE-2": ["ge2a", "ge2b", "ge2c"], "GE-3": ["ge3a", "ge3b", "ge3c"], "GE-4": ["ge4a", "ge4b", "ge4c"], "GE-5": ["ge5a", "ge5b", "ge5c"], "GE-6": ["ge6a", "ge6b", "ge6c"], "GE-7": ["ge7a", "ge7b", "ge7c"], "GE-8": ["ge8a", "ge8b", "ge8c"]},PTBN={"cons": ["자음", "Consonantes"], "vow": ["모음", "Vocales"], "make": ["글자 만들기", "Formar sílabas"], "dcons": ["쌍자음", "Consonantes dobles"], "cvow": ["복합 모음", "Vocales compuestas"], "make2": ["글자 만들기", "Formar sílabas"], "bat": ["받침", "Batchim"], "gyeop": ["겹받침", "Batchim compuesto"], "brule": ["발음 규칙", "Reglas de pronunciación"], "sim4": ["비슷한 글자", "Sílabas parecidas"], "sign4": ["간판과 메뉴판", "Letreros y menú"], "word4": ["노래·시 단어와 인사", "Palabras y saludos"], "ss1a": ["이름 말하기", "Decir mi nombre"], "ss1b": ["숫자와 나이", "Números y edad"], "ss1c": ["나라와 직업", "País y profesión"], "ss2a": ["이것은 무엇입니까?", "¿Qué es esto?"], "ss2b": ["어디에 있어요?", "¿Dónde está?"], "ss2c": ["우리 동네 장소", "Lugares del barrio"], "ss3a": ["날짜를 말해요", "Decir la fecha"], "ss3b": ["시간을 말해요", "Decir la hora"], "ss3c": ["생일과 하루 일과", "Cumpleaños y rutina"], "ss4a": ["날씨를 말해요", "Hablar del clima"], "ss4b": ["사계절", "Las cuatro estaciones"], "ss4c": ["옷과 색깔", "La ropa y los colores"], "ss5a": ["기분을 말해요", "Las emociones"], "ss5b": ["성격을 말해요", "La personalidad"], "ss5c": ["어디가 아파요?", "¿Dónde te duele?"], "ss6a": ["돈과 세는 말", "Dinero y contadores"], "ss6b": ["카페와 분식집에서", "En la cafetería"], "ss6c": ["편의점과 시장에서", "En la tienda y el mercado"], "ss7a": ["과거·현재·미래", "Pasado, presente y futuro"], "ss7b": ["어제 뭐 했어요?", "¿Qué hiciste ayer?"], "ss7c": ["주말에 뭐 할 거예요?", "¿Qué harás el fin de semana?"], "ss8a": ["나의 가족", "Mi familia"], "ss8b": ["할 수 있어요, 하고 싶어요", "Puedo, quiero"], "ss8c": ["한국 여행을 떠나요", "De viaje por Corea"], "ge1a": ["명사와 대명사", "Sustantivos y pronombres"], "ge1b": ["조사 ① 은/는 · 이/가 · 을/를", "Partículas ①"], "ge1c": ["조사 ② 에 · 에서 · 와/과", "Partículas ②"], "ge2a": ["동사", "Verbos"], "ge2b": ["어간과 어미", "Raíz y desinencia"], "ge2c": ["형용사와 문장 만들기", "Adjetivos y oraciones"], "ge3a": ["관형사", "Determinantes"], "ge3b": ["어근과 접사", "Lexema y afijo"], "ge3c": ["부사와 문장 만들기", "Adverbios y oraciones"], "ge4a": ["문장의 구조", "Estructura de la oración"], "ge4b": ["문장 성분", "Componentes de la oración"], "ge4c": ["문장 만들기와 번역", "Crear y traducir oraciones"], "ge5a": ["문장의 짜임과 홑문장", "Oración simple"], "ge5b": ["안은 문장", "Oración incrustada"], "ge5c": ["이어진 문장", "Oración conectada"], "ge6a": ["종결 표현", "Expresiones de cierre"], "ge6b": ["높임 표현", "Expresiones de cortesía"], "ge6c": ["존댓말과 반말", "Lenguaje cortés y cercano"], "ge7a": ["과거 표현", "El pasado"], "ge7b": ["현재와 미래 표현", "Presente y futuro"], "ge7c": ["진행 · 완료와 부정 표현", "Progreso, resultado y negación"], "ge8a": ["사동 표현", "Causativas"], "ge8b": ["피동 표현", "Pasivas"], "ge8c": ["사동 · 피동 정리와 마무리", "Repaso y cierre"]};
/* 2026-12-28 사장님: 조각의 90%를 보면 다 본 것(18:36에 95 → 90, 그 전에는 60%). 마지막 인사말이나 몇 초 때문에 안 열리는 일이 없게 100%는 아님. 전에 본 것으로 된 조각은 그대로 */
var PTOK=0.9;
var SEG=null,curPl=null,SEGQ=null,SEGH='';
/* 조각마다 실제로 본 초(이 기기) — 나눠 보고 이어 봐도 90%가 쌓이게 */
function ptwAll(id){try{return JSON.parse(localStorage.getItem(ptKey('w')+id)||'{}')||{};}catch(e){return {};}}
function ptwPut(id,no,w){try{var a=ptwAll(id);a[no]=Math.round(w);localStorage.setItem(ptKey('w')+id,JSON.stringify(a));}catch(e){}}
/* 앱의 영상 그림(#/lesson/강의/p번호)으로 들어오면 그 조각을 열고, 보던 곳이 그 조각 안이면 거기부터 */
function segFromLink(L){if(!SEGQ||SEGQ.id!==L.id||!L.open)return;if(PT.d===null){var n=0,w=setInterval(function(){if(PT.d!==null||++n>40){clearInterval(w);if(PT.d!==null)segFromLink(L);}},250);return;}
  var no=ptLk(L,SEGQ.no)?1:SEGQ.no,bag=SEGQ.bag;SEGQ=null;var P=ptOf(L.id),p=P&&P.ready&&(P.parts||[]).filter(function(x){return x.no===no;})[0];if(!p)return;
  if(bag){crChoose(L,{l:L.id,n:no},'v');return;}/* 2026-12-29 사장님: 앱 맵에서 온 조각은 바로 재생하지 않고 고른 칸에 담아 둠 → 교재까지 고르고 입장하기 */
  var at=L.seconds>p.s+5&&L.seconds<p.e-5?L.seconds-3:p.s;segStart(L,no,at);if(!fsOn())fsSet(true);else crMode('play');}
function ptLoad(after){if(PT.busy)return;PT.busy=true;rpc('web_parts',{}).then(function(d){PT.busy=false;PT.d=Array.isArray(d)?d:[];PT.d.forEach(function(p){ptLs('c',p.lesson,p.seen||[]);ptLs('q',p.lesson).forEach(function(n){ptSend(p.lesson,n);});ptAll(p.lesson);});if(after)after();}).catch(function(){PT.busy=false;PT.d=PT.d||[];});}
function ptOf(id){var a=PT.d||[];for(var i=0;i<a.length;i++)if(a[i].lesson===id)return a[i];return null;}
/* 2026-12-31 율미 "다 봐도 완료가 안 떠요": 본 조각은 계정(서버)이 기준. 전에는 이 기기의 표시(yl-pt-강의)를 계정과 상관없이 섞어서, 기록을 비운 계정이나 다른 계정으로 들어와도 '봤어요'로 남고 서버에 저장도 안 했음.
   c 서버에서 받은 것(목록이 오기 전에만 씀) · q 아직 서버에 못 보낸 것(다음에 다시 보냄) · w 본 초. 모두 사람마다 따로 */
function ptKey(k){return 'yl-p2'+k+'-'+(myUid()||'guest')+'-';}
function ptLs(k,id,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(ptKey(k)+id)||'[]')||[];if(v.length)localStorage.setItem(ptKey(k)+id,JSON.stringify(v));else localStorage.removeItem(ptKey(k)+id);}catch(e){}return [];}
function ptSeen(id){var P=ptOf(id),a=(P?P.seen||[]:ptLs('c',id)).slice();ptLs('q',id).forEach(function(n){if(a.indexOf(n)<0)a.push(n);});return a;}
function ptSend(id,no){rpc('web_part_seen_mark',{p_lesson:id,p_no:no}).then(function(r){if(!DEMO&&r&&r.ok===false&&r.why==='login')return;ptLs('q',id,ptLs('q',id).filter(function(n){return n!==no;}));var P=ptOf(id);if(P&&!(r&&r.ok===false)){P.seen=P.seen||[];if(P.seen.indexOf(no)<0)P.seen.push(no);ptAll(id);}if(P)ptLs('c',id,P.seen||[]);}).catch(function(){});}
/* 2026-12-30 사장님: 순서와 상관없이 조각을 모두 보면 그 강의는 '다 들음'(시험도 이것으로 열림). 서버는 20261230000007_all_parts_done.sql */
function ptAll(id){var P=ptOf(id),L=byId(id),q=(P&&P.seen)||[];if(!L||L.done||!P||!(P.parts||[]).length)return;if(P.parts.every(function(p){return q.indexOf(p.no)>=0;}))L.done=true;}
function ptMark(id,no){var q=ptLs('q',id);if(q.indexOf(no)<0){q.push(no);ptLs('q',id,q);}var P=ptOf(id);if(P){P.seen=P.seen||[];if(P.seen.indexOf(no)<0)P.seen.push(no);ptAll(id);}ptSend(id,no);}
/* 2026-12-30 10:18 사장님: 무료는 1강 전체가 아니라 첫 조각(1-1강)만. ptLim = 이 학생이 이 강에서 볼 수 있는 조각 수(0 = 제한 없음), ptLk = 잠긴 조각인지(0번 = 전체 보기).
   여기는 화면만 막음. 진짜 막는 것은 서버 표(web_video_tickets.part)와 문지기(video/worker.js) */
function ptLim(L){return L&&L.free&&!mine().some(function(p){return p.level===L.level||p.pack;})?(L.free_part||1):0;}
function ptLk(L,no){var m=ptLim(L);return !!m&&(!no||no>m);}
function ptOver(L,t){var m=ptLim(L),P=m&&ptOf(L.id),p=P&&(P.parts||[])[m-1];if(!p||t<=p.e+1)return false;try{curPl.pause();curPl.setCurrentTime(SEG?SEG.s:p.s);}catch(e){}return true;}
function ptMin(p){return Math.max(1,Math.round((p.e-p.s)/60));}
function ptBar(L){
  if(PT.d===null){ptLoad(function(){var b=document.getElementById('ptbar');if(b)b.outerHTML=ptBar(byId(b.dataset.id)||L);});return '<div id="ptbar" data-id="'+esc(L.id)+'"></div>';}
  var P=ptOf(L.id);if(!P||!P.ready||!L.open||!(P.parts||[]).length)return '<div id="ptbar" data-id="'+esc(L.id)+'"></div>';
  var seen=L.done?P.parts.map(function(p){return p.no;}):ptSeen(L.id);
  return '<div id="ptbar" class="ptbar" data-id="'+esc(L.id)+'"><span class="pth">'+lc('조각으로 보기','Por partes')+'</span>'+P.parts.filter(function(p){return !ptLk(L,p.no);}).map(function(p){var dn=seen.indexOf(p.no)>=0,on=SEG&&SEG.id===L.id&&SEG.no===p.no;
    return '<button class="ptc'+(dn?' dn':'')+(on?' on':'')+'" data-pt="'+esc(L.id)+'" data-ptn="'+p.no+'" aria-pressed="'+(on?'true':'false')+'"><b>'+(dn?'✓':p.no)+'</b><span>'+esc(lang==='ko'?p.ko:(p.es||p.ko))+'</span><small>'+lc(ptMin(p)+'분',ptMin(p)+' min')+'</small></button>';}).join('')+'</div>';}
function ptRedraw(L){var b=document.getElementById('ptbar');if(b)b.outerHTML=ptBar(L);var o=document.querySelector('#ptbar .ptc.on');if(o){var r=o.parentNode;r.scrollLeft=Math.max(0,o.offsetLeft-(r.clientWidth-o.offsetWidth)/2);}}
function segStart(L,no,at){if(ptLk(L,no))return;var P=ptOf(L.id),p=P&&(P.parts||[]).filter(function(x){return x.no===no;})[0];if(!p)return;
  /* 12/31: 다 못 본 조각에 다시 들어오면 보던 곳부터, 본 시간도 이어서(전에는 0으로 지우고 처음부터). 다 본 조각은 처음부터 */
  if(at===undefined){if(ptSeen(L.id).indexOf(no)<0&&(+ptwAll(L.id)[no]||0)>0&&L.seconds>p.s+5&&L.seconds<p.e-5)at=L.seconds-3;else ptwPut(L.id,no,0);}
  SEG={id:L.id,no:no,s:p.s,e:p.e,at:at===undefined?p.s:at,w:at===undefined?0:Math.max(+ptwAll(L.id)[no]||0,0),prev:-1,fin:false,p:p};var o=document.querySelector('#player .ptend');if(o)o.remove();ptRedraw(L);if(fsOn()){document.body.classList.remove('crbo');crMode('play');CR.t=SEG.at;crOpenBook(L);}crPart();
  if(curPl&&curPlay&&curPlay.id===L.id){try{curPl.setCurrentTime(SEG.at);curPl.play();}catch(e){}}}
var PW={id:'',w:{},prev:-1};
function ptFree(L,t){/* 조각을 고르지 않고 그냥 이어 봐도, 한 조각을 90% 넘게 보면 본 조각으로 */var P=ptOf(L.id);if(!P||!(P.parts||[]).length)return;if(PW.id!==L.id){PW={id:L.id,w:ptwAll(L.id),prev:-1};}
  var d=t-PW.prev;PW.prev=t;if(!(d>0&&d<2.5))return;var p=P.parts.filter(function(x){return t>=x.s&&t<x.e;})[0];if(!p)return;PW.w[p.no]=(PW.w[p.no]||0)+d;if(Math.floor(PW.w[p.no]/5)!==Math.floor((PW.w[p.no]-d)/5))ptwPut(L.id,p.no,PW.w[p.no]);
  if(PW.w[p.no]>=(p.e-p.s)*PTOK&&ptSeen(L.id).indexOf(p.no)<0){ptMark(L.id,p.no);ptRedraw(L);}}
function segTick(L,t){if(ptOver(L,t))return;if(!SEG||SEG.id!==L.id){try{ptFree(L,t);}catch(e){}return;}if(SEG.fin)return;var pv=SEG.prev,d=t-pv,mv=pv>=0&&d>0&&d<2.5;SEG.prev=t;
  /* 2026-12-28: 조각을 고른 뒤 막대로 다른 곳에 가서 보면 기록이 안 남던 것 → 3초 넘게 밖에서 보면 고른 조각을 풀고, 보는 곳의 조각으로 셈 */
  if(t<SEG.s-1||t>SEG.e+1){if(mv)SEG.o=(SEG.o||0)+d;if((SEG.o||0)>3){SEG=null;PW={id:'',w:{},prev:-1};ptRedraw(L);}return;}SEG.o=0;
  if(mv){SEG.w+=d;if(SEG.w-(SEG.wp||0)>5){SEG.wp=SEG.w;ptwPut(L.id,SEG.no,SEG.w);}if(SEG.w>=(SEG.e-SEG.s)*PTOK&&ptSeen(L.id).indexOf(SEG.no)<0){ptMark(L.id,SEG.no);ptRedraw(L);}}
  if(t>=SEG.e-0.4&&mv)segFin(L);}
function segFin(L){SEG.fin=true;try{curPl.pause();}catch(e){}if(SEG.w>=(SEG.e-SEG.s)*PTOK)ptMark(L.id,SEG.no);ptRedraw(L);segAfter(L);}
/* 조각 영상의 진짜 끝이 서버에 적힌 끝(반올림한 초)보다 조금 짧으면 재생기가 먼저 멈춰서 끝 화면이 안 떴음(1강 '자음 이름과 연습' 1266.7 / 1267초) → 끝 가까이에서 멈추면 끝난 것으로 */
function segStop(L,t){if(SEG&&SEG.id===L.id&&!SEG.fin&&SEG.w>0&&t>=SEG.e-1.2&&t<SEG.e+2)segFin(L);}
/* 다음에 볼 조각: 바로 뒤 → 없으면 아직 안 본 조각 */
function segNx(L){var A=((ptOf(L.id)||{}).parts)||[],q=ptSeen(L.id);return A[A.indexOf(SEG.p)+1]||A.filter(function(p){return p.no!==SEG.no&&q.indexOf(p.no)<0&&!ptLk(L,p.no);})[0]||null;}
/* 문제와 답이 영상 칸보다 길면 잘리던 것 → 칸 위에 떠서 필요한 만큼 길어짐 */
function ptFit(){var o=document.querySelector('#player .ptend'),b=document.getElementById('player');if(!o||!b)return;o.style.cssText='';if(!fsOn()||o.scrollHeight<=o.clientHeight+1)return;var r=b.getBoundingClientRect();var H=window.innerHeight,pd=window.innerWidth>H?8:64,ne=o.scrollHeight+4,tp=Math.max(4,Math.min(r.top,H-pd-ne));o.style.cssText='position:fixed;inset:auto;left:'+r.left+'px;top:'+tp+'px;width:'+r.width+'px;min-height:'+r.height+'px;max-height:'+Math.max(r.height,H-tp-pd)+'px;box-sizing:border-box;z-index:40';}
window.addEventListener('resize',function(){setTimeout(ptFit,60);});
function segAfter(L){var box=document.getElementById('player');if(!box||!SEG)return;var P=ptOf(L.id),A=(P&&P.parts)||[],nx=segNx(L),up=!nx&&!ptLim(L)?nextUp(L):null,R=SEG.p.recall,ko=lang==='ko';
  var bkn=SEG.p.book&&PTBN[SEG.p.book]?PTBN[SEG.p.book][ko?0:1]:'';
  var go='<div class="ptgo"'+(R&&R.o&&R.o.length?' hidden':'')+'>'+(nx&&ptLk(L,nx.no)?(L.level==='LH'?'<a class="pill" href="#/seed">'+lc('배운 것 보기','Ver lo que lograste')+'</a>':'<a class="pill" href="#/billing">'+lc(lvName(L.level)+' 열고 이어 보기','Abrir '+lvName(L.level)+' y seguir')+'</a>'):nx?'<button class="pill" data-ptgo="next">'+lc('다음 조각 보기','Siguiente parte')+'</button>':up?'<button class="pill" data-ptgo="up">'+esc(up.t)+'</button>':'')+'<button class="lk" data-ptgo="again">'+lc('이 조각 다시 보기','Ver otra vez')+'</button><button class="lk" data-ptgo="x">'+(fsOn()?lc('나가기','Salir'):lc('닫기','Cerrar'))+'</button>'+(bkn&&isPaid()&&!appShut()?'<p class="ptapp">'+lc('앱에서는 맵 그림책 \''+bkn+'\'으로 이어서 연습해요.','En la app sigue con el libro «'+bkn+'» del mapa.')+'</p>':'')+'</div>';
  var h='<div class="ptend" role="dialog" aria-label="'+esc(lc('조각 끝','Parte terminada'))+'">';
  /* 아직 90%가 안 됐으면 몇 분 더 보면 되는지. 다시 보기를 눌러도 본 시간은 그대로 쌓임 */var lk=ptSeen(L.id).indexOf(SEG.no)<0?Math.max(1,Math.ceil(((SEG.e-SEG.s)*PTOK-SEG.w)/60)):0;
  if(lk){h+='<p class="ptq">'+lc(lk+'분만 더 보면 이 조각을 다 봐요','Mira '+lk+' min más y terminas esta parte')+'</p>';R=null;go=go.replace(' hidden','');}
  if(R&&R.o&&R.o.length)h+='<p class="ptq0">'+lc('떠올려 봐요 · 점수는 없어요','Recuerda · sin puntos')+'</p><p class="ptq">'+esc(ko?R.ko:(R.es||R.ko))+'</p><div class="pto">'+R.o.map(function(o,i){return '<button data-ptr="'+i+'">'+esc(o)+'</button>';}).join('')+'</div><p class="ptf" aria-live="polite"></p>';
  else if(!lk)h+='<p class="ptq">'+lc('조각 하나 끝!','¡Parte terminada!')+'</p>';
  var d=document.createElement('div');d.innerHTML=h+go+'</div>';box.appendChild(d.firstChild);CR.adv=up?crNextSet(L):nx&&!lk&&!ptLk(L,nx.no)?{l:L.id,n:nx.no}:null;ptFit();}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-pt],[data-ptgo],[data-ptr]');if(!t)return;
  if(t.dataset.pt){var L=byId(t.dataset.pt);if(L&&L.open)segStart(L,+t.dataset.ptn);return;}
  var L2=SEG&&byId(SEG.id);if(!L2)return;
  if(t.dataset.ptr!==undefined){var R=SEG.p.recall||{},k=+t.dataset.ptr,a=R.a|0,bx=t.closest('.ptend');[].forEach.call(bx.querySelectorAll('[data-ptr]'),function(b){var i=+b.dataset.ptr;b.disabled=true;b.className=i===a?'ok':(i===k?'no':'');});
    var f=bx.querySelector('.ptf');if(f)f.textContent=k===a?lc('맞아요!','¡Correcto!'):lc('괜찮아요, 정답은 초록색이에요.','No pasa nada, la correcta está en verde.');var g=bx.querySelector('.ptgo');if(g){g.hidden=false;ptFit();}return;}
  var g2=t.dataset.ptgo,o=document.querySelector('#player .ptend');if(o)o.remove();
  if(g2==='up'){crUp(L2);return;}if(g2==='next'){var nx=segNx(L2);if(nx){crSet(L2.level,{l:L2.id,n:nx.no});/* 안에서 다음으로 넘어가면 골라 둔 조각도 같이 */segStart(L2,nx.no);}}else if(g2==='again')segStart(L2,SEG.no,ptSeen(L2.id).indexOf(SEG.no)<0?SEG.s:undefined);else{SEG=null;ptRedraw(L2);if(fsOn())crOut();}});

