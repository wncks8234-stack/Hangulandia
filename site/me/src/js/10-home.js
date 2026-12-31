/* st 9 첫 사흘 · 10 진도 줄: 다 마침 */
/* 지금까지와 목표: st 3 목표대로 · 4 앞섬 · 5 남은 날에 다시 나눔 · 6 하나씩 · 7 다 배움 */
function hbGo(H){var lv=H.lv,ls=lessonsOf(lv),N=ls.length,d=H.c[0],D=mDay(),L=H.L,st=6,r=D?Math.max(1,D.T-D.n+1):0;
  var now=d+(L&&!L.done&&L.video&&L.duration?Math.min(.95,(L.seconds||0)/L.duration):0),ln=mLearn(lv),ex=D?Math.min(1,(D.n-1)/ln)*N:0;
  if(N&&d>=N)st=7;else if(D&&!d&&D.n<=3)st=9;else if(D&&now>=ex+.6)st=4;else if(D&&now>=ex-.6)st=3;else if(D&&L&&L.video&&!DGL&&r>1&&dgEnd(dgRec())<=axEnd())st=5;
  return {N:N,d:d,D:D,st:st,r:r};}
function hbBar(g,big){var s='';for(var i=0;i<g.N;i++)s+='<i class="'+(i<g.d?'on':i===g.d?'nw':'')+'" style="--j:'+i+'"></i>';
  return '<div class="zbd'+(big?' big':'')+'" role="img" aria-label="'+g.N+lc('강 중 ',' clases: ')+g.d+lc('강 마침',' hechas')+'"><span class="zbr">'+s+'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4M6 4.500c5-3 7 2.500 13 0v9c-6 2.500-8-3-13 0"/></svg></span><span class="zby"><span>'+(big?'':esc(lvName(curLevel()))+' '+g.d+' / '+g.N+lc('강','')+(g.D?' · ':''))+(g.D?lc(g.D.T+'일 중 '+g.D.n+'일째',(big?'Día ':'día ')+g.D.n+' de '+g.D.T):big?g.d+' / '+g.N:'')+'</span>'+(g.D?'<span>'+lc('목표 '+fmtShort(g.D.end),'Meta: '+fmtShort(g.D.end))+'</span>':'')+'</span></div>';}
function hbHi(id){var n=YLAIM.name();if(!n)return (HBT[id]||HBT.ai_star)[lang==='ko'?0:1][0];
  return lang==='ko'?({ai_star:n+', 반가워요!',ai_bubble:'퐁! '+n+', 왔구나!',ai_firefly:n+', 오늘도 만났네요',ai_ink:n+' 님, 오셨소'}[id]||n+', 반가워요!'):({ai_star:'¡Hola, '+n+'!',ai_bubble:'¡Pop! ¡Hola, '+n+'!',ai_firefly:n+', nos vemos otra vez',ai_ink:n+', le doy la bienvenida'}[id]||'¡Hola, '+n+'!');}
function hbWave(){var s='',P=[[34,4,0,3.4,3.4],[24,6,1.4,2.8,2.7],[15,8,2.6,2.2,2.1]];P.forEach(function(w,i){var d='';for(var x=0;x<=1200;x+=12)d+=(x?'L':'M')+x+' '+(50+w[0]*Math.sin(x/1200*Math.PI*2*w[1]+w[2])).toFixed(1);s+='<svg viewBox="0 0 600 100" preserveAspectRatio="none" style="--s:'+w[4]+'s"><path d="'+d+'" fill="none" stroke="var(--g'+(i+1)+')" stroke-width="'+w[3]+'" vector-effect="non-scaling-stroke"/></svg>';});return '<div class="zbw" aria-hidden="true">'+s+'</div>';}
function hbPic(x,H){var ob=x.k==='a'?(H.G&&H.G.need&&!H.LT?'bf-can':'bf-basket'):x.k==='r'?'bf-note':x.k==='b'?'bf-book':'';
  return ob?'<img class="zbo" src="'+IMG+ob+'.webp" alt="">':'<span class="zbo zbv" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.500v13l11-6.500z"/></svg></span>';}
function hbWords(s,t){return s.split(' ').map(function(w,i){return '<span class="zbx" style="--d:'+(t+i*.13).toFixed(2)+'s">'+esc(w)+'</span>';}).join(' ');}
var ZGO='<svg class="zbgo" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
/* 오늘 몇 가지인지(1~4) */
function hbCnt(id,n){n=Math.max(1,Math.min(4,n))-1;var k=['한','두','세','네'][n],c=['una cosa','dos cosas','tres cosas','cuatro cosas'][n];return lang==='ko'?({ai_bubble:'오늘은 '+k+' 개만 퐁퐁 하자!',ai_firefly:'오늘은 별 '+k+' 개만 같이 켜요',ai_ink:'오늘은 '+k+' 가지만 해 보시오'}[id]||'오늘은 '+k+' 가지만 같이 해요'):({ai_bubble:'¡Hoy solo '+c+', pop!',ai_firefly:'Hoy encendemos '+['una estrella','dos estrellas','tres estrellas','cuatro estrellas'][n],ai_ink:'Hoy solo le '+(n?'tocan ':'toca ')+c}[id]||'Hoy hacemos solo '+c);}
/*__HLBAL__*/
/* 2026-12-29 15:34 사장님: AI가 앱과 강의 · 교재의 균형을 계속 맞추는 말. 오늘 할 일에 있는 것만 권함. 골고루와 '앱은 씨앗부터'는 이틀에 한 번, 다른 날은 목표 말 */
function hbBal(id,H,g){if(appShut()||g.st===7||!window.HLBal||H.LT)return '';var st=appSt()||{},I={LH:0,SS:1,GE:2},V=['LH','SS','GE'],ko=lang==='ko',day=Math.floor(Date.parse(todayISO()+'T00:00:00Z')/864e5),has=function(k){return H.it.some(function(x){return x.k===k&&!x.ok;});},one=function(k){return String(st[k])==='1';},k='',a=I[plantCls(st)],l=I[H.lv];
  if(a<l){if(has('a')&&day%2===0)k='low';}
  else{var L=H.L,lec=g.d+(L&&!L.done&&L.video&&L.duration?Math.min(.95,(L.seconds||0)/L.duration):0),hw=0,tk=0,i,j,pg=0,seen=0;for(i=1;i<=g.N;i++){if(hw===i-1&&one('yoolmi-hw-'+H.lv+'-w'+i))hw++;for(j=1;j<4;j++)if(one('yoolmi-trek-'+['','s','g'][l]+i+'-'+j))tk++;}
    var app=one('yoolmi-grad-'+H.lv)||a>l?g.N:Math.max(hw,tk/3),p=HLBal.pick(lec,app);
    try{for(i=0;i<14;i++){var dd=new Date(todayISO()+'T00:00:00');dd.setDate(dd.getDate()-i);dd=localISO(dd);if((localStorage.getItem('yl-pg-'+dd)||'[]')!=='[]'||localStorage.getItem('yl-bk-'+dd)==='1')pg=1;if(daySec(dd)>0)seen=1;}}catch(e){pg=1;}
    if(p==='lec'&&has('v'))k='lec';else if(seen&&!pg&&has('b'))k='book';else if(p==='app'&&has('a'))k='app';else if(p==='even'&&day%2===0)k='even';}
  var t=k&&HLBal.say(id,ko,k,k==='even'?0:day,l,a);return t?t[0]+(/[.!?]$/.test(t[0])?' ':'. ')+t[1].replace(/\.$/,''):'';}
/* 2026-12-29 16:23 · 16:33 사장님: 인사 → 지금까지 → 오늘 할 일을 하나씩 크게(약 4초) → 마지막에 한 번에 다 보임. 다 하면 '지금까지 여기까지 왔어요'.
   말은 무엇을 배우는지 그대로: 조각의 짧은 말(CRT의 l). 새 강의를 올릴 때 l도 쓰기. 없으면 강 번호로 말함
   [지난번, 조각 진도, 앞 강 + 조각 진도, 오늘 배움, 오늘 강의, 오늘 교재, 오늘 복습, 오늘 앱, 다 했어요, 조각까지, 강 마침, 강까지, 이제 알아요, 다음은] */
var HBS={ai_star:[['지난번에는 {l} 배웠어요','{n}강 {N}조각 중 {k}조각을 들었어요','{d}강을 마치고, {n}강 {N}조각 중 {k}조각을 들었어요','그래서 오늘은 {l} 배워요','그래서 오늘은 {n}강을 봐요','그래서 오늘은 {n}강 교재를 읽어요','그래서 오늘은 {n}강을 다시 봐요','그래서 오늘은 앱에서 연습해요','오늘 할 일을 다 했어요!','지금까지 {n}강 {k} 번째 조각까지 왔어요','지금까지 {d}강을 모두 마쳤어요','지금까지 {n}강을 공부하고 있어요','이제 {l} 알아요','다음에는 {l} 배워요'],
  ['La última vez viste {l}','Ya viste {k} de {N} partes de la clase {n}','Terminaste {d} y viste {k} de {N} partes de la clase {n}','Por eso, hoy toca {l}','Por eso, hoy vemos la clase {n}','Por eso, hoy leemos el material de la clase {n}','Por eso, hoy repasamos la clase {n}','Por eso, hoy practicamos en la app','¡Hiciste todo lo de hoy!','Ya llegaste a la parte {k} de la clase {n}','Ya terminaste {d}','Vas por la clase {n}','Ahora conoces {l}','La próxima vez: {l}']],
 ai_bubble:[['지난번에는 {l} 배웠지!','{n}강 {N}조각 중에 {k}조각을 들었어!','{d}강 끝! {n}강도 {N}조각 중에 {k}조각을 들었어!','그래서 오늘은 {l} 배워 보자!','그래서 오늘은 {n}강을 보자!','그래서 오늘은 {n}강 교재를 읽자!','그래서 오늘은 {n}강을 또 보자!','그래서 오늘은 앱에서 놀아 보자!','퐁퐁! 오늘 할 일 끝!','우리 {n}강 {k} 번째 조각까지 왔어!','우리 {d}강을 다 끝냈어!','우리 {n}강까지 왔어!','이제 {l} 알아!','다음에는 {l} 배우자!'],
  ['¡La última vez viste {l}!','¡Ya viste {k} de {N} partes de la clase {n}!','¡Terminaste {d} y viste {k} de {N} partes de la clase {n}!','¡Por eso, hoy vamos con {l}!','¡Por eso, hoy vemos la clase {n}!','¡Por eso, hoy leemos el material de la clase {n}!','¡Por eso, hoy repasamos la clase {n}!','¡Por eso, hoy jugamos en la app!','¡Pop pop! ¡Todo listo por hoy!','¡Ya llegamos a la parte {k} de la clase {n}!','¡Ya terminamos {d}!','¡Ya vamos por la clase {n}!','¡Ahora conoces {l}!','¡La próxima vez: {l}!']],
 ai_firefly:[['지난번에는 {l} 만났어요','{n}강 {N}조각 중 {k}조각에 불이 켜졌어요','{d}강을 지나, {n}강도 {k}조각에 불이 켜졌어요','그래서 오늘은 {l} 만나요','그래서 오늘은 {n}강을 켜요','그래서 오늘은 {n}강 교재를 펼쳐요','그래서 오늘은 {n}강을 다시 비춰요','그래서 오늘은 앱에서 천천히 연습해요','오늘의 별을 모두 켰어요','지금까지 {n}강 {k} 번째 조각까지 밝혔어요','지금까지 {d}강을 모두 밝혔어요','지금까지 {n}강을 밝히고 있어요','이제 {l} 알아요','다음에는 {l} 만나요'],
  ['La última vez conociste {l}','Brillan {k} de {N} partes de la clase {n}','Terminaste {d} y brillan {k} partes de la clase {n}','Por eso, hoy conocemos {l}','Por eso, hoy encendemos la clase {n}','Por eso, hoy abrimos el material de la clase {n}','Por eso, hoy volvemos a la clase {n}','Por eso, hoy practicamos con calma en la app','Encendiste todas las estrellas de hoy','Tu luz llegó a la parte {k} de la clase {n}','Tu luz ya cubre {d}','Tu luz va por la clase {n}','Ahora conoces {l}','La próxima vez: {l}']],
 ai_ink:[['지난번에는 {l} 익히셨소','{n}강 {N}조각 중 {k}조각을 들으셨소','{d}강을 마치고, {n}강 {N}조각 중 {k}조각을 들으셨소','그러니 오늘은 {l} 익히시오','그러니 오늘은 {n}강을 보시오','그러니 오늘은 {n}강 교재를 읽으시오','그러니 오늘은 {n}강을 다시 보시오','그러니 오늘은 앱에서 익히시오','오늘 공부를 다 마치셨소','이제껏 {n}강 {k} 번째 조각까지 오셨소','이제껏 {d}강을 모두 마치셨소','이제껏 {n}강까지 오셨소','이제 {l} 아시오','다음에는 {l} 익히시오'],
  ['La última vez estudió {l}','Ha visto {k} de {N} partes de la clase {n}','Terminó {d} y ha visto {k} de {N} partes de la clase {n}','Por ello, hoy estudie {l}','Por ello, hoy vea la clase {n}','Por ello, hoy lea el material de la clase {n}','Por ello, hoy repase la clase {n}','Por ello, hoy practique en la app','Ha terminado todo lo de hoy','Ha llegado a la parte {k} de la clase {n}','Ha terminado {d}','Va por la clase {n}','Ahora conoce {l}','La próxima vez: {l}']]};
function hbEul(w){var c=w.charCodeAt(w.length-1);if(c<0xAC00||c>0xD7A3)return w+'를';return w+((c-0xAC00)%28?'을':'를');}
function hbWa(w){var c=w.charCodeAt(w.length-1);if(c<0xAC00||c>0xD7A3)return w+'와';return w+((c-0xAC00)%28?'과':'와');}
/* 지금 강의 어디까지 들었는지(조각 기준) */
function hbPos(H){var ko=lang==='ko',L=H.L,x=null;if(L&&L.open){var A=crParts(L),q=ptSeen(L.id),s=A.filter(function(p){return q.indexOf(p.no)>=0;});if(A.length)x={n:L.no,N:A.length,k:s.length,s:s,nx:A.filter(function(p){return q.indexOf(p.no)<0;})[0]||null};}return x;}
function hbSay2(id,k,o){var T=(HBS[id]||HBS.ai_star)[lang==='ko'?0:1][k];for(var x in o)T=T.split('{'+x+'}').join(x==='l'&&lang==='ko'?hbEul(o.l):o[x]);return T;}
var HBORD=['첫','두','세','네','다섯','여섯','일곱','여덟','아홉','열'];
/* 할 일 하나를 크게: [제목, 곁말, 시간] */
function hbOne(x,H,P,id){var L=H.L,n=L?L.no:1,ink=id==='ai_ink',bub=id==='ai_bubble',A=appToday(),p=P&&P.nx,T,s,m='';
  if(x.k==='v'){T=p?lc(p.n+' 강의 보기','Ver: '+p.n):lc(n+'강 강의 보기','Ver la clase '+n);s=p&&p.g[0]?p.g[0]:L&&L.seconds>0?lc(Math.floor(L.seconds/60)+'분부터 이어서 봐요','Sigue desde el min '+Math.floor(L.seconds/60)):'';m=p?crMin(p.s,p.e):'';}
  else if(x.k==='b'){var pg=0;try{pg=(JSON.parse(localStorage.getItem(rdKey(L.id))||'{}')||{}).p||0;}catch(e){}T=H.DB?lc(n+'강 교재 '+H.DB+'쪽 읽기','Leer '+dgTxt('b',H.DB)+' · clase '+n):lc(n+'강 교재 펼치기','Abrir el material de la clase '+n);s=pg>1?lc(pg+'쪽에 책갈피가 있어요','Tu separador está en la pág. '+pg):lc('첫 쪽부터 천천히 넘겨 봐요','Empieza con calma por la primera página');}
  else if(x.k==='r'){T=lc(n+'강 교재 다시 보기','Repasar el material');s=lc('지난번에 본 것 1쪽이면 돼요','Con una página de lo que ya viste basta');}
  else if(H.G&&H.G.need&&!H.LT){T=lc('식물에 물 주기','Regar tu planta');s=lc(H.G.need+'강 숙제를 다 해서 물을 줄 수 있어요','Terminaste la tarea de la clase '+H.G.need+' y ya puedes regar');}
  else{T=lc('앱 '+dgTxt('a',dgAppN()),'App: '+dgTxt('a',dgAppN()));var w=A&&A.it?A.it.slice(0,3).map(function(q){var y=APPK[q.k];return Array.isArray(y)?y[lang==='ko'?0:1]:y&&y[lang]||'';}).filter(Boolean):[];s=w.length?w.join(', '):lc('배운 글자를 앱에서 써 봐요','Usa en la app las letras que aprendiste');}
  if(lang==='ko'&&s){if(bub)s=s.replace(/있어요$/,'있어!').replace(/봐요$/,'보자!').replace(/돼요$/,'돼!');else if(ink)s=s.replace(/있어요$/,'있소').replace(/봐요$/,'보시오').replace(/돼요$/,'되오');}
  else if(ink&&s)s=s.replace(/^Sigue/,'Siga').replace('Tu separador','Su separador').replace(/^Empieza/,'Empiece').replace('ya viste','ya vio').replace(/^Terminaste/,'Terminó').replace('ya puedes','ya puede').replace(/^Usa/,'Use').replace('aprendiste','aprendió').replace(/^Leerás/,'Leerá').replace(/^Podrás/,'Podrá').replace(/^Conocerás/,'Conocerá').replace(/^Unirás/,'Unirá');
  return [T,s,m];}
function homeMis2(){var a=myAI(),M=[];try{M=YLAIM.msgs();}catch(e){}var m=M[0]||{l1:'',l2:''},H=homeIt(),it=H.it,T=(HBT[a.id]||HBT.ai_star)[lang==='ko'?0:1],g=hbGo(H),tx=function(k){return (T[k]||HBX[a.id][k][lang==='ko'?0:1]).replace('{N}',g.N).replace('{d}',g.d).replace('{r}',g.r);},end=H.end,c=H.c,td=todayISO(),n=it.filter(function(x){return x.ok;}).length,all=it.length>0&&n===it.length,mt=moTodo(it);
  if(PT.d===null)ptLoad(function(){if(PT.d&&PT.d.length&&/^#?\/?(home)?$/.test(location.hash.replace(/^#\/?/,''))&&!(MO.hb&&Date.now()-MO.hb<MO.hbL))route();});
  var P=hbPos(H),L=H.L,D0=dGoal();H.DB=D0&&D0.b||0;var ko=lang==='ko',S2=function(k,o){return hbSay2(a.id,k,o||{});},dT=g.d?(ko?g.d:g.d===1?'1 clase':g.d+' clases'):0,open=it.filter(function(x){return !x.ok;}),k0=(open[0]||it[0]||{}).k,ln=P&&P.s.length?P.s[P.s.length-1].l:'';
  /* 인사 곁말 · 지금까지 */
  var pre=!(typeof TSAVED!=='undefined'&&TSAVED.y<.35)?(ln?S2(0,{l:ln}):m.l1||''):'',how=tx(g.st);
  var o={n:L?L.no:1,N:P?P.N:0,k:P?P.k:0,d:dT},prog=P&&P.k&&P.k<P.N?S2(g.d?2:1,o):tx(!g.d?2:g.d>=g.N?10:1);
  /* 오늘 한마디 · 다 했을 때 */
  var hasV=open.some(function(x){return x.k==='v';}),pv=(it.filter(function(x){return x.k==='r';})[0]?stPrev(L)||L:L),hd=!it.length?tx(8):hasV&&P&&P.nx&&P.nx.l?S2(3,{l:P.nx.l}):hasV?S2(4,o):k0==='b'?S2(5,o):k0==='r'?S2(6,{n:pv?pv.no:o.n}):S2(7),
    now=P&&P.k&&P.k<P.N?S2(9,{n:o.n,k:ko?HBORD[P.k-1]||P.k:P.k}):g.d&&(!P||!P.k)?S2(10,{d:dT}):S2(11,o),kn=P?P.s.map(function(p){return p.l;}).filter(Boolean).slice(-2):[],kn1=kn.length?S2(12,{l:kn.length>1?(ko?hbWa(kn[0])+' '+kn[1]:kn[0]+' y '+kn[1]):kn[0]}):'';
  if(all)hd=now;
  /* 하루 한 번: 아직 못 봤으면 wait(보이면 시작), 도는 중에 다시 그려지면 이어서. 다 했을 때도 하루 한 번 */
  var gp=P&&P.k&&P.k<P.N?{N:P.N,d:P.k,D:g.D,st:g.st,r:g.r}:g;/* 말이 조각을 세면 막대도 조각으로 */
  var LS=all?'yl-hbd':'yl-hb',sc=[],go=lc('시작하기','Empezar');
  if(all){sc.push([3400,'<b>'+hbWords(S2(8),.4)+'</b>']);sc.push([4600,'<b>'+hbWords(now,.2)+'</b>'+hbBar(gp,1)+(kn1?'<p>'+hbWords(kn1,1.5)+'</p>':'')]);}
  else{sc.push([3300,'<b>'+hbWords(hbHi(a.id),.4)+'</b>'+(pre?'<span>'+hbWords(pre,1)+'</span>':'')]);sc.push([4200,'<b>'+hbWords(prog,.2)+'</b>'+hbBar(gp,1)+'<p>'+hbWords(how,1.7)+'</p>']);
    open.forEach(function(x,i){var y=hbOne(x,H,P,a.id);sc.push([4000,'<span class="zb1p" style="--d:'+(i?.1:.5)+'s">'+hbPic(x,H)+'</span><b class="s">'+hbWords(y[0],i?.3:.8)+'</b>'+(y[1]?'<span>'+hbWords(y[1],i?.7:1.2)+'</span>':'')+'<a class="zb1" data-zgo="'+x.k+'" href="'+x.h+'" tabindex="-1">'+go+(y[2]?' · '+y[2]:'')+'</a>'+(open.length>1?'<i class="zb1d">'+open.map(function(q,j){return '<u'+(j===i?' class="on"':'')+'></u>';}).join('')+'</i>':''),1]);});}
  var w1=all||!open.length?0:7500;
  var tz=0;sc=sc.map(function(s){var at=tz;tz+=s[0];return '<div class="ps'+(s[2]?' one':'')+'" style="--in:'+at+'ms;--o:'+(tz-250)+'ms">'+s[1]+'</div>';}).join('');if(w1)sc+='<div class="ps em" style="--in:'+w1+'ms;--o:'+(tz-250)+'ms"><b>'+hbWords(hd,.1)+'</b></div>';MO.hbL=tz+2600;MO.hbZ=tz;
  var el=MO.hb?Date.now()-MO.hb:0,st=axReduce()||!dcToday()?'':MO.hb&&MO.hbK===LS&&el<MO.hbL?'live':moLs(LS)!==kstISO()?'live wait':'';if(st==='live wait')MO.hb=0;
  var note=all?'':H.LT?lc('오늘은 이만큼이면 충분해요','Hoy con esto basta')+(end&&daysTo(end)<=1?'':moLs('yl-more')===td||(function(){try{return localStorage.getItem('yl-more')===td;}catch(e){return false;}})()?'. '+lc('내일부터 '+(DGL?'하루 ':'')+dgAll(DGL||dgRec())+'예요','Desde mañana, al día: '+dgAll(DGL||dgRec())):lc('. 내일부터 남은 날에 맞춰 이어 가요','. Mañana repartimos lo que falta')):H.vw?H.vw.replace(/<[^>]+>/g,''):'';
  return '<section class="hcard hmis2 hbr '+st+'" id="hbr" data-ai="'+a.id+'" data-ls="'+LS+'" style="--z:'+tz+'ms;--w1:'+(w1||tz)+'ms'+(st==='live'?';--t:-'+el+'ms':'')+'"><span class="fg" aria-hidden="true"><i></i><i></i><i></i></span>'+(st?hbWave():'')+'<div class="zbh"><a class="zbb" href="#/ai" aria-label="'+lc('AI 학습 플래너','Planificador IA')+'"><span class="zbm">'+aiFace(a)+'</span></a><div class="zbt"><small>'+esc(all?S2(8):hbBal(a.id,H,g)||how)+'</small><b>'+(st?hbWords(hd,tz/1000+.4):esc(hd))+'</b></div></div>'+
    (st?'<div class="zbi" aria-hidden="true">'+sc+'</div>':'')+
    '<div class="zbg" data-n="'+Math.min(4,it.length)+'"'+(mt.lv?' style="'+mt.lv+'"':'')+'>'+it.map(function(x,i){return '<a class="zbc'+(x.ok?' ok':'')+(x.nw?' '+x.nw:'')+'" href="'+x.h+'" data-zgo="'+x.k+'" style="--i:'+i+'">'+hbPic(x,H)+'<span class="zbn">'+esc(x.k==='v'&&P&&P.nx&&!x.ok?lc(P.nx.n+' 강의 ',P.nx.n+', ')+crMin(P.nx.s,P.nx.e):x.t)+'</span>'+ZGO+(x.ok?'<span class="zbk" role="img" aria-label="'+lc('다 했어요','Hecho')+'"><svg viewBox="0 0 24 24"><path d="M5 12.500l4.200 4.200L19 7"/></svg></span>':'')+'</a>';}).join('')+'</div>'+
    (note?'<p class="zbz">'+esc(note)+'</p>':'')+tgCard()+'</section>';}
/* 21:10 율미: 누르면 바로 이동. 강의 · 교재 · 복습은 내 수업에 멈추지 않고 그 영상 · 교재를 바로 엶(내 수업의 같은 버튼을 대신 누름) */
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.zbc[data-zgo],.zb1[data-zgo]');if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||a.dataset.zgo==='a')return;
  var k=a.dataset.zgo,h=a.getAttribute('href'),n=0;(function f(){if(location.hash!==h&&n>3)return;var b=location.hash===h&&document.querySelector('.nt2go[data-dfull]');if(b){var had=b.dataset.ntw;if(k!=='v')b.dataset.ntw='b';b.click();if(k!=='v'&&!had)delete b.dataset.ntw;return;}var ch=location.hash===h&&document.querySelector('.crhome [data-cre]');if(ch){crAim(BD.id,k==='v'?'v':'b',function(){var XL=byId(BD.id),XG=XL&&crGot(XL);if(k==='v'&&XG&&XG.p&&XG.b&&XG.l.id===XL.id)crEnter();});return;}if(n++<20)setTimeout(f,60);})();});
function hbRun(e){if(!e||!e.classList.contains('wait'))return;MO.hb=Date.now();MO.hbK=e.dataset.ls;e.style.setProperty('--hh',e.offsetHeight+'px');moLs(e.dataset.ls||'yl-hb',kstISO());e.classList.remove('wait');clearTimeout(MO.hbT);MO.hbT=setTimeout(hbEnd,MO.hbL||HBL);}
function hbEnd(){clearTimeout(MO.hbT);MO.hb=1;var e=document.getElementById('hbr');if(e&&e.classList.contains('live')&&!e.classList.contains('wait')){e.classList.remove('live');e.classList.add('calm');}}
function hbSee(){if(MO.hbo)MO.hbo.disconnect();var e=document.getElementById('hbr');if(!e||!e.classList.contains('wait'))return;
  if(!window.IntersectionObserver)return hbRun(e);MO.hbo=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting&&!document.hidden){MO.hbo.disconnect();setTimeout(function(){hbRun(document.getElementById('hbr'));},document.documentElement.classList.contains('mo-dc')?900:200);}});},{threshold:.35});MO.hbo.observe(e);}
document.addEventListener('click',function(e){var s=e.target.closest&&e.target.closest('.hbr.live:not(.wait)');if(s&&!e.target.closest('.zb1')&&Date.now()-MO.hb<(MO.hbZ||5400)){e.preventDefault();e.stopPropagation();hbEnd();}},true);
document.addEventListener('visibilitychange',function(){if(!document.hidden)hbSee();});
function vHome0(){if(isPaid()){dgLoad();tuneLoad();}
  var lv=curLevel(),m=mine(),done=m.length&&lvDone(lv);
  if(fqNew()){HB.anim=false;return shell('home',fqView());}
  var le=lastEnded(),note=le&&!m.length?'<div class="note endn">'+img('yoolmi-smile','','ny')+'<div><b>'+esc(endedT(le))+'</b><p>'+endedP()+'</p></div><p class="endx"><a class="pill" href="#/pick">'+lc('이어서 배우기','Seguir aprendiendo')+'</a>'+(luCert(le.level)?'<a class="lk" href="#/cert/'+le.level+'">'+lc('완료 종이 보기','Ver mi logro')+'</a>':'')+'</p></div>':endNote();if(le&&!LU)luLoad();
  HB.anim=false;
  return shell('home',inBand()+homeDCard()+note+(done?celebrate(lv):'')+'<div class="hb3">'+(m.length?homeMis2()+homeGarden():homeFree()+homeApp())+'</div>');
}
var tabLv=null;
