/* ---------- 새싹 → 꽃잎 올라가기 · 꽃잎 수료 · 수료증 (2026-12-23 율미 결정, 12-26 14:57 말로 보는 시험(면담) 삭제) ----------
   새싹 강의 8개를 다 들으면 시험지(24문제 중 20개, 다음 날 다시).
   꽃잎 강의 8개를 다 들으면 꽃잎 수료 시험(32문제 중 28개, 다음 날 다시). 채점은 서버. 합격하면 수료증(학생 공간에만). */
var LU=null,LUB=false,EX={kind:null,d:null,a:[],i:0,res:null,busy:false,err:''};
function luLoad(force){if(LUB||(LU&&!force))return;LUB=true;rpc('levelup_state').then(function(r){LU=r||{};LUB=false;route();}).catch(function(){LUB=false;LU=LU||{};});}
function luCert(l){return LU&&LU.certs&&LU.certs[l];}
function lc(ko,es){return lang==='ko'?ko:es;}
function dtLocal(iso,opt){try{return new Date(iso).toLocaleString(lang==='ko'?'ko-KR':'es',opt||{weekday:'short',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'});}catch(e){return iso;}}
function tmLocal(iso){try{return new Date(iso).toLocaleTimeString(lang==='ko'?'ko-KR':'es',{hour:'2-digit',minute:'2-digit'});}catch(e){return iso;}}
function dayKey(iso){var d=new Date(iso);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
/* 홈 축하 카드 아래: 올라가기 · 수료 안내 */
function luCard(l){
  if(l!=='LH'&&l!=='SS'&&l!=='GE')return '';
  if(!LU){luLoad();return '';}
  var c=luCert(l);
  if(c)return '<p class="cl"><a class="pill" href="#/cert/'+l+'">'+lc(lvName(l)+' 수료증 보기','Ver mi certificado de '+lvName(l))+'</a>'+(l!=='GE'?' <a class="lk" href="#/billing">'+lc(lvName(EXK[l].next)+' 결제하러 가기','Pagar '+lvName(EXK[l].next))+' →</a>':'')+'</p>';
  if(l==='LH')return '<p class="cl"><a class="pill" href="#/exam/LH_FIN">'+lc('씨앗 수료 시험 보기','Hacer el examen final de Semilla')+'</a></p><p class="sm">'+lc('자음 · 모음, 받침, 기초 인사에서 12문제가 나오고, 8개 이상 맞히면 새싹이 열려요. 떨어지면 다시 볼 강의를 알려 드리고, 다음 날 다시 볼 수 있어요.','Son 12 preguntas de consonantes, vocales, batchim y saludos básicos. Con 8 aciertos se abre Brote. Si no apruebas, te decimos qué clase repasar y puedes repetirlo al día siguiente.')+'</p>';
  return l==='SS'?'<p class="cl"><a class="pill" href="#/up">'+lc('꽃잎으로 올라가기','Subir a Pétalo')+'</a></p><p class="sm">'+lc('새싹 시험에 합격하면 꽃잎이 열려요.','Al aprobar el examen de Brote se abre Pétalo.')+'</p>'
    :'<p class="cl"><a class="pill" href="#/exam/GE_FIN">'+lc('꽃잎 수료 시험 보기','Hacer el examen final de Pétalo')+'</a></p>';
}
function vUp(){var shell0=shell;shell=function(r,x){return shell0('lessons',lsHead('SS')+x+'</div>');};try{return vUp0();}finally{shell=shell0;}}
function vUp0(){
  if(!LU){luLoad();return shell('home','<p class="loading">…</p>');}
  var ko=lang==='ko',s=LU.SS_UP||{},h='<h1 class="hi hand">'+lc('꽃잎으로 올라가기','Subir a Pétalo')+'</h1>';
  if(luCert('SS'))return shell('home',h+'<p class="prose">'+lc('이미 새싹을 수료했어요!','¡Ya terminaste Brote!')+'</p><p><a class="pill" href="#/cert/SS">'+lc('수료증 보기','Ver certificado')+'</a></p>');
  if(!s.done&&!S.admin)return shell('home',h+'<p class="prose">'+lc('새싹 강의 8개를 다 들으면 올라갈 수 있어요.','Puedes subir cuando termines las 8 clases de Brote.')+'</p><p><a class="pill" href="#/lessons">'+lc('강의 이어 보기','Seguir con las clases')+'</a></p>');
  h+='<p class="prose">'+lc('새싹에서 배운 말을 잘 쓸 수 있는지 확인해요.','Vamos a ver si usas bien lo que aprendiste en Brote.')+'</p><div class="upc">';
  h+='<section class="upo"><b>'+lc('새싹 시험','Examen de Brote')+'</b><p class="sm">'+lc((s.total||15)+'문제 중 '+(s.need||10)+'개 이상 맞히면 합격이에요. 떨어지면 다음 날 다시 볼 수 있어요.','Apruebas con '+(s.need||10)+' de '+(s.total||15)+'. Si no, puedes repetirlo al día siguiente.')+'</p>'+
    (s.wait?'<p class="sm"><b>'+lc('내일 다시 볼 수 있어요','Puedes repetirlo mañana')+'</b> · '+lc('지난번 ','Última vez: ')+(s.last?s.last.score+' / '+s.last.total:'')+'</p>':'<a class="pill" href="#/exam/SS_UP">'+(s.last&&s.last.open?lc('이어서 풀기','Continuar'):lc('시험 보기','Hacer el examen'))+'</a>')+'</section></div>';
  h+='<p class="sm" style="margin-top:14px"><a class="lk" href="'+waLink(lc('꽃잎 올라가기 문의','Pregunta sobre subir a Pétalo'),'')+'" target="_blank" rel="noopener">'+lc('WhatsApp으로 물어보기','Preguntar por WhatsApp')+' →</a></p>';
  return shell('home',h);
}
/* 시험 */
function exGo(kind){EX={kind:kind,d:null,a:[],i:0,res:null,busy:true,err:''};
  rpc('exam_start',{p_kind:kind}).then(function(r){EX.busy=false;if(!r||!r.ok){EX.err=(r&&r.why)||'x';route();return;}
    EX.d=r;try{var sv=JSON.parse(localStorage.getItem('yoolmi-exam-'+r.id)||'null');if(sv&&sv.length===r.total){EX.a=sv;EX.i=Math.min(r.total-1,sv.filter(function(x){return x!=null;}).length);}}catch(e){}
    route();}).catch(function(){EX.busy=false;EX.err='net';route();});}
var EXK={LH:{kind:'LH_FIN',next:'SS'},SS:{kind:'SS_UP',next:'GE'},GE:{kind:'GE_FIN',next:null}};
function exLv(kind){return kind==='LH_FIN'?'LH':kind==='SS_UP'?'SS':'GE';}
function exName(kind){return kind==='LH_FIN'?lc('씨앗 수료 시험','Examen final de Semilla'):kind==='SS_UP'?lc('새싹 → 꽃잎 시험','Examen Brote → Pétalo'):lc('꽃잎 수료 시험','Examen final de Pétalo');}
function vExam(kind){
  /* 2026-12-29 사장님: 무료 학생이 주소를 직접 쳐도 잠금 화면. 강의를 다 듣고 이용만 끝난 학생은 그대로 볼 수 있음 */
  if(!isPaid()&&!lvDone(exLv(kind)))return shell('lessons',lockPg(lc('시험은 레벨을 시작하면 열려요','Los exámenes se abren con un nivel'),[lc('강의를 모두 들으면 볼 수 있어요','Se abren al terminar todas las clases'),lc('합격하면 수료증을 받아요','Si apruebas, recibes tu certificado'),lc('떨어져도 다음 날 다시 볼 수 있어요','Si no apruebas, puedes repetirlo al día siguiente')]));
  var ko=lang==='ko',lvX=exLv(kind),isUp=kind!=='GE_FIN',name=exName(kind),back=kind==='SS_UP'?'#/up':'#/lessons';
  var shell0=shell;shell=function(r,x){return shell0('lessons',lsHead(lvX)+x+'</div>');};try{
  /* 2026-12-23 율미 결정: 한국 시험지 느낌 (명조체, ①②③④, 성명 칸, 끝에 채점된 시험지 한 장) */
  var yr=new Date().getFullYear(),nm=esc(S.name||''),code=esc((S.member||String(myUid()||'').slice(0,8)||'').toUpperCase());
  var head=function(sub){return '<div class="kxh"><p class="kxy">'+yr+lc('학년도 ',' · ')+esc(name)+'</p><h1>'+lc('한국어 영역','Coreano')+'</h1>'+
    '<div class="kxm"><span>'+lc('제1교시','1.ª sesión')+'</span><span>'+lc('성명','Nombre')+' <i>'+nm+'</i></span>'+(sub||'')+'</div></div>';};
  if(EX.kind!==kind){
    if(!LU){luLoad();return shell('home','<p class="loading">…</p>');}
    var st=LU[kind]||{},tot=st.total||({LH_FIN:12,SS_UP:15,GE_FIN:16})[kind],nd=st.need||({LH_FIN:8,SS_UP:10,GE_FIN:10})[kind],cont=st.last&&st.last.open;
    if(luCert(lvX))return shell('home','<div class="kx">'+head()+'<p class="kxp">'+lc('이미 합격했어요!','¡Ya aprobaste!')+'</p><p class="kxgo"><a class="pill" href="#/cert/'+lvX+'">'+lc('수료증 보기','Ver certificado')+'</a></p></div>');
    return shell('home','<div class="kx">'+head('<span>'+lc('문항 수','Preguntas')+' <b>'+tot+'</b></span>')+
      '<div class="kxn"><b>'+lc('수험생 유의 사항','Antes de empezar')+'</b><ol>'+
        '<li>'+lc('모두 '+tot+'문항이에요. '+nd+'문항 이상 맞히면 합격이에요.','Son '+tot+' preguntas. Apruebas con '+nd+' o más.')+'</li>'+
        '<li>'+lc('문제는 강의마다 골고루 나와요. 답은 ① ② ③ ④ 중에서 하나를 골라요.','Salen preguntas de todas las clases. Elige una respuesta: ① ② ③ ④.')+'</li>'+
        '<li>'+lc('나갔다 와도 오늘은 이어서 풀 수 있어요.','Si sales, hoy puedes seguir donde quedaste.')+'</li>'+
        '<li>'+lc('떨어지면 다음 날 다시 볼 수 있어요. 횟수 제한은 없어요.','Si no apruebas, puedes repetirlo al día siguiente, sin límite.')+'</li></ol></div>'+
      (st.wait?'<p class="kxp"><b>'+lc('오늘은 이미 봤어요. 내일 다시 볼 수 있어요.','Hoy ya lo hiciste. Puedes repetirlo mañana.')+'</b></p>':'<p class="kxgo"><button class="pill" data-xgo="'+kind+'">'+(cont?lc('이어서 풀기','Continuar'):lc('시험 시작','Empezar el examen'))+'</button></p>')+'</div>');}
  if(EX.busy)return shell('home','<p class="loading">…</p>');
  var NUM=['①','②','③','④'],NUMD=['❶','❷','❸','❹'];
  if(EX.res){var r=EX.res,ok=r.passed,d0=EX.d||{qs:[]},wr={};(r.wrong||[]).forEach(function(i){wr[i]=1;});
    var pts=Math.round(r.score/r.total*100);
    var sheet='<ol class="kxs">'+d0.qs.map(function(q,i){var bad=wr[i+1],a=EX.a[i];
      return '<li class="'+(bad?'x':'o')+'"><span class="kxmk" aria-label="'+(bad?lc('틀림','Incorrecta'):lc('맞음','Correcta'))+'"></span><b>'+(i+1)+'.</b> '+(q.stem?'<span class="kxst">'+esc(q.stem)+'</span>':'<span class="kxsa">'+esc(q.ask[ko?0:1])+(q.hint?' · '+esc(q.hint):'')+'</span>')+'<span class="kxan">'+(a!=null?NUMD[a]+' '+esc(q.op[a]||''):'')+'</span></li>';}).join('')+'</ol>';
    return shell('home','<div class="kx kxr">'+head()+'<div class="kxsc"><div><span class="hand kxpt">'+pts+lc('점','')+'</span><small>'+lc('맞힌 문항 ','Correctas ')+r.score+' / '+r.total+' · '+lc('합격 ','Aprobar: ')+r.need+'</small></div>'+(ok?'<span class="kxok'+(moLive('st',2600)?' run" style="'+moLive('st',2600):'')+'">'+lc('합격','APROBADO')+'</span>':'')+'</div>'+
      (ok?'<div class="kxgr'+(moLive('st',2600)?' run" style="'+moLive('st',2600):'')+'" aria-hidden="true"><img class="a" src="'+IMG+'lv-'+(isUp?lvX:'SS')+'.webp" alt=""><img class="b" src="'+IMG+'lv-'+(isUp?EXK[lvX].next:'GE')+'.webp" alt=""></div>':'')+
      (ok?'<p class="kxp">'+(kind==='LH_FIN'?lc('씨앗을 수료했어요. 이제 새싹을 들을 수 있어요.','Terminaste Semilla. Ya puedes tomar Brote.'):isUp?lc('새싹을 수료했어요. 이제 꽃잎을 들을 수 있어요.','Terminaste Brote. Ya puedes tomar Pétalo.'):lc('꽃잎까지 모두 마쳤어요. 정말 대단해요!','Terminaste todo hasta Pétalo. ¡Increíble!'))+'</p>'
        :'<p class="kxp">'+lc('아쉬워요. 내일 다시 볼 수 있어요. 내일은 다른 문제가 나와요.','Casi. Puedes repetirlo mañana, con otras preguntas.')+'</p>')+
      sheet+(ok?'':exReview(r))+
      '<p class="kxgo">'+(ok?'<a class="pill" href="#/cert/'+lvX+'">'+lc('수료증 보기','Ver certificado')+'</a>'+(isUp?' <a class="lk" href="#/billing">'+lc(lvName(EXK[lvX].next)+' 결제하러 가기','Pagar '+lvName(EXK[lvX].next))+' →</a>':''):'<a class="pill" href="'+back+'">'+lc('돌아가기','Volver')+'</a>')+'</p></div>');}
  if(EX.err){var m={not_done:lc('강의를 다 들어야 볼 수 있어요.','Primero termina todas las clases.'),tomorrow:lc('오늘은 이미 봤어요. 내일 다시 볼 수 있어요.','Hoy ya lo hiciste. Puedes repetirlo mañana.'),passed:lc('이미 합격했어요!','¡Ya aprobaste!')}[EX.err]||t('netErr');
    return shell('home','<div class="kx">'+head()+'<p class="kxp">'+esc(m)+'</p><p class="kxgo"><a class="pill" href="'+back+'">'+lc('돌아가기','Volver')+'</a></p></div>');}
  var d=EX.d,i=EX.i,q=d.qs[i],all=EX.a.filter(function(x){return x!=null;}).length;
  var h='<div class="kx">'+head('<span class="kxc"><b>'+(i+1)+'</b> / '+d.total+'</span>')+
    '<div class="kxq"><p class="kxqa"><b>'+(i+1)+'.</b> '+esc(q.ask[ko?0:1])+'</p>'+(q.stem?'<div class="kxbox">'+esc(q.stem)+'</div>':'')+(q.hint?'<p class="kxhi">'+esc(q.hint)+'</p>':'')+
    '<ul class="kxo">'+q.op.map(function(o,k){var on=EX.a[i]===k;return '<li><button class="'+(on?'on':'')+'" data-xa="'+k+'" aria-pressed="'+on+'"><span class="kxno">'+(on?NUMD[k]:NUM[k])+'</span>'+esc(o)+'</button></li>';}).join('')+'</ul></div>'+
    '<p class="exn">'+(i?'<button class="lk" data-xn="-1">← '+lc('이전','Anterior')+'</button>':'<a class="lk" href="'+back+'">← '+lc('나가기','Salir')+'</a>')+
    (i<d.total-1?'<button class="lk" data-xn="1">'+lc('다음','Siguiente')+' →</button>':'<button class="pill" data-xs="1"'+(all<d.total?' aria-disabled="true"':'')+'>'+lc('답안 제출','Entregar')+'</button>')+'</p>'+
    '<div class="kxomr" aria-label="'+lc('답안지','Hoja de respuestas')+'"><small>'+lc('답안지','Hoja de respuestas')+' · '+all+' / '+d.total+'</small><div>'+d.qs.map(function(x,j){var a=EX.a[j];return '<button class="'+(j===i?'cur ':'')+(a!=null?'done':'')+'" data-xj="'+j+'"><span>'+(j+1)+'</span><b>'+(a!=null?NUMD[a]:'')+'</b></button>';}).join('')+'</div></div></div>';
  return shell('home',h);
  }finally{shell=shell0;}
}
function exReview(r){var qs=(EX.d&&EX.d.qs)||[],n={};(r.wrong||[]).forEach(function(i){var q=qs[i-1];if(q)n[q.ch]=(n[q.ch]||0)+1;});
  var lv=exLv(EX.kind),ks=Object.keys(n).sort(function(a,b){return a-b;});if(!ks.length)return '';
  return '<h2 class="st">'+lc('다시 보면 좋은 강의','Clases para repasar')+'</h2><ul class="tbl exr">'+ks.map(function(c){var L=byId(lv+'-'+c);
    return '<li><a href="#/lesson/'+lv+'-'+c+'"><span class="t"><b>'+esc(t('lessonN',{n:c}))+'</b> '+esc(L?title(L):'')+'</span><span class="sm">'+lc(n[c]+'개 틀림',n[c]+(n[c]>1?' falladas':' fallada'))+'</span><span class="lk">→</span></a></li>';}).join('')+'</ul>';}
function exAnswer(k){EX.a[EX.i]=k;try{localStorage.setItem('yoolmi-exam-'+EX.d.id,JSON.stringify(EX.a.concat(new Array(Math.max(0,EX.d.total-EX.a.length)).fill(null)).slice(0,EX.d.total)));}catch(e){}
  var bt=document.querySelectorAll('[data-xa]')[k],no=bt&&bt.querySelector('.kxno'),j=EX.i;
  if(!no||axReduce()||!no.animate){if(EX.i<EX.d.total-1)EX.i++;route();return;}
  if(MO.ex)return;MO.ex=1;[].forEach.call(document.querySelectorAll('[data-xa] .kxno'),function(n,i){n.textContent=(i===k?['❶','❷','❸','❹']:['①','②','③','④'])[i];});var r=no.getBoundingClientRect();no.animate([{transform:'scale(.7)'},{transform:'scale(1.15)'},{transform:'none'}],{duration:200});
  setTimeout(function(){MO.ex=0;if(!EX.d||EX.i!==j||!/^#\/?exam/.test(location.hash))return;if(EX.i<EX.d.total-1){EX.i++;moCls('mo-q',400);}var y=scrollY;route();window.scrollTo(0,y);moMark(r,j,k);},220);}
function exSubmit(){var d=EX.d,a=[];for(var i=0;i<d.total;i++)a.push(EX.a[i]==null?-1:EX.a[i]);
  if(a.indexOf(-1)>=0){var f=a.indexOf(-1);EX.i=f;route();toast(lc((f+1)+'번 문제를 아직 안 풀었어요','Te falta la pregunta '+(f+1)));return;}
  EX.busy=true;route();
  rpc('exam_submit',{p_id:d.id,p_answers:a}).then(function(r){EX.busy=false;if(!r||!r.ok){EX.err=(r&&r.why)==='closed'?'tomorrow':'x';route();return;}
    EX.res=r;if(r.passed)MO.st=Date.now();try{localStorage.removeItem('yoolmi-exam-'+d.id);}catch(e){}LU=null;S.can=S.can||{};if(r.passed&&EX.kind==='SS_UP')S.can.GE=true;if(r.passed&&EX.kind==='LH_FIN')S.can.SS=true;route();}).catch(function(){EX.busy=false;toast(t('netErr'));route();});}
/* 수료증 (학생 공간에만) */
function vCert(l){var shell0=shell;shell=function(r,x){return shell0('lessons',lsHead(l)+x+'</div>');};try{return vCert0(l);}finally{shell=shell0;}}
function vCert0(l){
  if(!LU){luLoad();return shell('home','<p class="loading">…</p>');}
  var c=luCert(l);if(!c)return shell('home','<p class="prose">'+lc('아직 수료증이 없어요.','Todavía no tienes este certificado.')+'</p>');
  var nm=esc(S.name||S.email||''),d=fmtDate(c.at);
  return shell('home','<div class="cert"><small>Coreana Yoolmi</small><h1 class="hand">'+lc('수료증','Certificado')+'</h1>'+lvIcon(l,'certi')+
    '<p class="certn">'+nm+'</p><p>'+(l==='LH'?lc('씨앗 레벨을 모두 마쳤어요.','Terminó el nivel Semilla.'):l==='SS'?lc('새싹 레벨을 모두 마쳤어요.','Terminó el nivel Brote.'):lc('꽃잎 레벨까지 모두 마쳤어요.','Terminó el nivel Pétalo.'))+'</p>'+
    '<p class="sm">'+esc(d)+' · '+lc('시험','Examen')+'</p><p class="certs hand">율미 · Yoolmi</p></div>'+
    (l==='GE'?'<p class="sm" style="text-align:center">'+lc('열매반이 열리면 이 수료증으로 들어갈 수 있어요.','Cuando abra Fruto, este certificado te dará acceso.')+'</p>':''));
}
/* 강의 탭 줄: 강 1 … 강 n · 시험 (2026-12-23 율미 결정: 시험은 강의 탭 맨 끝) */
function dTabs(curId,curLv){var ko=lang==='ko';
  return '<nav class="dtabs" aria-label="'+(ko?'강 고르기':'Elegir clase')+'">'+[((typeof byId==='function'&&byId(curId))||{}).level||curLevel()].map(/* 2026-12-24 율미: 강의실 탭은 지금 레벨의 강만 */function(l,li,all){return (all.length>1?'<span class="dlv">'+esc(lvName(l))+'</span>':'')+lessonsOf(l).map(function(x){var p=pct(x);
      return '<a class="'+(x.id===curId?'on ':'')+(x.open?'':'lock')+'" href="#/lesson/'+x.id+'" title="'+esc(x.open?title(x):t('locked'))+'"'+(x.id===curId?' aria-current="page"':'')+'>'+(x.done?'<i class="dn"></i>':(x.open?'':LOCKI))+'<span>'+esc(t('lessonN',{n:x.no}))+'</span>'+(!x.done&&p?'<small>'+p+'%</small>':'')+'</a>';}).join('')+exTab(l,curLv);}).join('')+'</nav>';}
function lvDone(l){var a=lessonsOf(l);return a.length>0&&a.every(function(x){return x.done;});}
function exTab(l,curLv){
  if(!EXK[l])return '';if(!LU)luLoad();
  var ok=LU&&luCert(l),open=lvDone(l)||S.admin,on=curLv===l,href=l==='SS'?'#/up':'#/exam/'+EXK[l].kind;
  var tl=open?exName(EXK[l].kind):lc('강의를 다 들으면 열려요','Se abre al terminar las clases');
  return '<a class="ext '+(on?'on ':'')+(open||ok?'':'lock')+'" href="'+(open||ok?(ok?'#/cert/'+l:href):'#/lessons')+'" title="'+esc(tl)+'"'+(on?' aria-current="page"':'')+'>'+(ok?'<i class="dn"></i>':(open?'':LOCKI))+'<span>'+lc(l==='SS'?'올라가기':'시험',l==='SS'?'Subir':'Examen')+'</span></a>';}
function lsHead(l){setTimeout(function(){var tb=document.querySelector('.dtabs'),a=tb&&tb.querySelector('a.on');if(a)tb.scrollLeft=a.offsetLeft-(tb.clientWidth-a.offsetWidth)/2;},0);return '<h1 class="hi hand">'+t('study')+'</h1>'+dTabs(null,l)+'<div class="exw">';}

