/* ---------- 2026-12-28 율미: 수업 화면 = 퍼즐에서 조각 고르기 → 그 조각만 재생 ----------
   강마다 소주제: [시작 초, 한국어 이름, 스페인어 이름, 한국어 설명, 스페인어 설명, 교재에서 찾을 제목(띄어쓰기 · 악센트 없이 소문자, |로 여러 개)]. 실제 슬라이드 제목이 바뀌는 시각. 새 강의를 올리면 여기에 더해요.
   조각 이름 · 시각은 서버(web_lesson_parts)가 기준, 여기 것은 화면에 보이는 짧은 이름과 학습 목표예요 */
var CRT={'LH-1':[
 {ko:'한글 이야기',es:'Historia del hangul',l:['한글이 태어난 이야기','cómo nació el hangul'],g:[['한글이 왜 만들어졌는지 말할 수 있어요','Podrás contar por qué se creó el hangul'],['자음 모양을 보면 입 모양을 떠올릴 수 있어요','Verás una consonante y recordarás la forma de la boca']],
  s:[[0,'이미 아는 한국어','Coreano que ya conoces','안녕하세요, 김치, 라면처럼 벌써 아는 말로 시작해요','Empezamos con palabras que ya conoces, como kimchi o ramyeon','juntamosconsonante|sonsonidosbasicos'],[55,'한글을 만든 이유','Por qué se creó','세종대왕이 1446년에 한글을 알린 이야기예요','La historia del rey Sejong y el año 1446','porquesecre'],[239,'입 모양과 자음','La boca y las consonantes','혀와 입술 모양이 어떻게 ㄱ ㄴ ㅁ ㅅ ㅇ이 됐는지 봐요','Cómo la lengua y los labios dieron forma a ㄱ ㄴ ㅁ ㅅ ㅇ','consonantesnacen|laformadelagarganta']]},
 {ko:'자음',es:'Consonantes',l:['자음 14개','las 14 consonantes'],g:[['자음 14개의 이름과 소리를 알 수 있어요','Conocerás el nombre y el sonido de las 14 consonantes'],['가와 카처럼 비슷한 소리를 구별할 수 있어요','Distinguirás sonidos parecidos, como 가 y 카']],
  s:[[407,'자음 이름','Los nombres','니은, 이응처럼 이름을 짓는 규칙을 배워요','La regla para nombrarlas, como nieun o ieung','nombredelasconsonantes|elnombredelascons'],[466,'기본 자음 14개','Las 14 básicas','쓰는 순서와 소리를 하나씩, 그림 단어와 함께 익혀요','Una por una: orden de trazos, sonido y palabras con dibujos','las14consonantesbasicas'],[1005,'거센소리','Sonidos con aire','가와 카, 다와 타를 들으며 바람의 차이를 느껴요','Escuchas 가 y 카, 다 y 타, y notas el aire','sonidosuave'],[1050,'그림으로 외우기','Recordar con dibujos','ㅁ은 창문처럼, 닮은 물건으로 기억해요','ㅁ parece una ventana: las recuerdas con objetos','vidadiaria'],[1120,'연습 문제','Práctica','단어에서 자음을 찾고, 거센소리를 골라요','Buscas consonantes en palabras y eliges las que llevan aire','ejerciciosdepractica']]},
 {ko:'모음',es:'Vocales',l:['모음 10개','las 10 vocales'],g:[['모음 10개를 소리 내어 읽을 수 있어요','Leerás en voz alta las 10 vocales'],['모음이 어떻게 만들어졌는지 말할 수 있어요','Podrás contar cómo se formaron las vocales']],
  s:[[1267,'모음의 원리','Cómo se formaron','하늘, 땅, 사람 모양이 모여 모음이 됐어요','El cielo, la tierra y la persona forman las vocales','principiosdecreacion|cielo'],[1355,'모음 10개','Las 10 vocales','입 모양을 보면서 하나씩 따라 읽어요','Las lees una por una mirando la forma de la boca','10vocalesbasicas']]},
 {ko:'글자 만들기',es:'Formar sílabas',l:['받침 없는 글자 만들기','cómo formar sílabas'],g:[['자음과 모음을 합쳐 글자를 만들 수 있어요','Unirás consonantes y vocales para formar sílabas'],['받침 없는 글자를 읽을 수 있어요','Leerás sílabas sin consonante final']],
  s:[[1462,'모음의 자리','El lugar de la vocal','모음이 자음 옆에 오는지 아래에 오는지 알아요','Si la vocal va al lado o debajo de la consonante','verticalesyhorizontales'],[1524,'글자의 짜임','Estructura','ㄱ + ㅏ = 가처럼 합쳐서, 가부터 히까지 읽어요','Unes ㄱ + ㅏ = 가 y lees de 가 a 히','estructuradelasletras'],[1981,'연습 문제','Práctica','과일 이름 세 개를 직접 완성해요','Completas los nombres de tres frutas','ejerciciosdepractica']]}]};
var CR={v:'pick',sel:0,seen:null,big:false};
var CRB='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/></svg>',CRK='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.500l3.200 3L13 4.800" fill="none" stroke="#5D8A4E" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>',CRL='<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.600"><rect x="4" y="9" width="12" height="8" rx="2.400"/><path d="M6.800 9V6.600a3.200 3.200 0 0 1 6.400 0V9"/></svg>';
function crParts(L){var P=ptOf(L.id),A=P&&P.ready&&L.open?(P.parts||[]):[],T=CRT[L.id];
  return A.map(function(p,i){var c=T&&T.length===A.length?T[i]:null,k=lang==='ko';
    return {no:p.no,s:p.s,e:p.e,n:c?(k?c.ko:c.es):(k?p.ko:(p.es||p.ko)),l:c&&c.l?c.l[k?0:1]:'',g:c?c.g.map(function(x){return x[k?0:1];}):[],sub:c?c.s.map(function(x,j){return {t:x[0],e:c.s[j+1]?c.s[j+1][0]:p.e,n:x[k?1:2],d:x[k?3:4]};}):[]};});}
function crMin(a,b){var m=Math.max(1,Math.round((b-a)/60));return lc(m+'분',m+' min');}
/* 퍼즐: rows = 줄마다 조각 번호. 옆 조각과 이어지는 볼록한 곳은 오른쪽 · 아래로 */
/* 강마다 이음매의 [방향, 자리]: 조각 모양이 강마다 다 다르게(2026-12-29 17:28 사장님). 앱 heroes.js의 JN과 앞 세 값을 같게 */
var CRJ={'LH-1':[[1,.42],[1,.34],[-1,.4],[-1,.5]],'LH-2':[[-1,.36],[1,.44],[1,.34]],'LH-3':[[1,.34],[-1,.42],[1,.42]],'LH-4':[[-1,.44],[-1,.34],[-1,.34]]};
function crPuzzle(L,A,seen,sel,mob){
  var land=mob&&mob!=='m'&&window.innerWidth>window.innerHeight,W=land?812:mob?358:1384,rows=[],n=A.length||1;if(!mob||land)rows=[A.length?A.map(function(_,i){return i;}):[0]];else for(var i=0;i<n;i+=2)rows.push(i+1<n?[i,i+1]:[i]);
  var rh=land?178:mob?(rows.length===1?220:rows.length===2?(window.innerHeight<640?122:152):128):Math.min(420,Math.max(230,Math.round(window.innerHeight*.41))),H=mob?rh*rows.length:Math.round(rh*1384/Math.max(700,Math.min(1488,window.innerWidth-72))),R=mob?15:32;if(!mob)rh=H;
  var J=CRJ[L.id]||[];function jn(k){return J[k]||[1,.5];}
  function v(x,y0,y1,j){var y=Math.min(y0,y1)+Math.abs(y1-y0)*j[1],D=R*j[0],s=y1>y0?1:-1,r=R*s;return 'L'+x+' '+(y-r*.9)+'C'+(x+D*.1)+' '+(y-r*.45)+' '+(x+D*.45)+' '+(y-r*.95)+' '+(x+D*.95)+' '+(y-r*.85)+'C'+(x+D*1.75)+' '+(y-r*.6)+' '+(x+D*1.75)+' '+(y+r*.6)+' '+(x+D*.95)+' '+(y+r*.85)+'C'+(x+D*.45)+' '+(y+r*.95)+' '+(x+D*.1)+' '+(y+r*.45)+' '+x+' '+(y+r*.9)+'L'+x+' '+y1;}
  function h(y,x0,x1,j){var x=Math.min(x0,x1)+Math.abs(x1-x0)*j[1],D=R*j[0],s=x1>x0?1:-1,r=R*s;return 'L'+(x-r*.9)+' '+y+'C'+(x-r*.45)+' '+(y+D*.1)+' '+(x-r*.95)+' '+(y+D*.45)+' '+(x-r*.85)+' '+(y+D*.95)+'C'+(x-r*.6)+' '+(y+D*1.75)+' '+(x+r*.6)+' '+(y+D*1.75)+' '+(x+r*.85)+' '+(y+D*.95)+'C'+(x+r*.95)+' '+(y+D*.45)+' '+(x+r*.45)+' '+(y+D*.1)+' '+(x+r*.9)+' '+y+'L'+x1+' '+y;}
  var src=IMG+'hero-'+L.id+'.webp',df='',o='',top='';
  rows.forEach(function(rw,ri){var cw=W/rw.length,y0=ri*rh,y1=y0+rh;rw.forEach(function(i,ci){var x0=ci*cw,x1=x0+cw,d='M'+x0+' '+y0;
    if(ri){var up=rows[ri-1],uw=W/up.length;if(up.length>rw.length)up.forEach(function(_,k){d+=h(y0,k*uw,(k+1)*uw,jn(1+k));});else d+=h(y0,x0,x1,jn(1+ci));}else d+='L'+x1+' '+y0;
    d+=ci<rw.length-1?v(x1,y0,y1,jn(ri*3+ci)):'L'+x1+' '+y1;
    if(ri<rows.length-1){var dn=rows[ri+1];d+=h(y1,x1,x0,jn(1+ci));}else d+='L'+x0+' '+y1;
    d+=(ci?v(x0,y1,y0,jn(ri*3+ci-1)):'')+'Z';
    var p=A[i],dn2=p&&seen.indexOf(p.no)>=0,im='<image href="'+src+'" width="'+W+'" height="'+H+'" preserveAspectRatio="xMidYMid slice"';
    df+='<clipPath id="crc'+i+'"><path d="'+d+'"/></clipPath>';
    o+='<g class="pc'+(dn2?' dn':'')+(i===sel?' sl':'')+'"'+(p?' role="button" tabindex="0" data-cp="'+p.no+'" aria-label="'+esc(p.n+' · '+crMin(p.s,p.e)+(ptLk(L,p.no)?' · '+lc('잠겨 있어요','bloqueada'):dn2?' · '+lc('봤어요','vista'):''))+'"':'')+' clip-path="url(#crc'+i+')">'+im+'/><g class="mu">'+im+' filter="url(#crg)"/><rect width="'+W+'" height="'+H+'" fill="#F3E9D8" opacity="'+(p&&i===sel?.4:.62)+'"/></g><path class="ln" d="'+d+'"/></g>';
    if(p&&ptLk(L,p.no)){var lz=mob?1:2.2,lx=(x0+x1)/2,ly=(y0+y1)/2-(mob?14:0);top+='<g class="lkd" transform="translate('+(lx-10*lz)+' '+(ly-12*lz)+') scale('+lz+')"><circle cx="10" cy="12" r="17"/><rect x="4" y="9.500" width="12" height="8.500" rx="2.400"/><path d="M6.800 9.500V7a3.200 3.200 0 0 1 6.400 0v2.500"/></g>';}
    if(p&&mob)top+='<text x="'+(x0+13)+'" y="'+(y1-14)+'" font-size="'+(p.n.length>13?17:p.n.length>9?20:23)+'">'+esc(p.n)+'</text>';
    if(p&&i===sel){o+='';top='<path class="hi" d="'+d+'"/>'+(mob||ptLk(L,p.no)?'':'<path class="pl" d="M'+((x0+x1)/2-10)+' '+((y0+y1)/2-19)+'v38l32 -19z"/>')+top;}
  });});
  return '<svg class="crpz" viewBox="0 0 '+W+' '+H+'" role="group" aria-label="'+esc(lc('조각 고르기','Elegir parte'))+'"><defs><filter id="crg"><feColorMatrix type="saturate" values="0.12"/></filter>'+df+'</defs>'+o+top+'</svg>';}
/* 위 줄: 산 레벨만. 하나면 이름과 날짜, 둘부터 고르기. 250일 패키지는 셋 다 보이고 아직 안 열린 레벨은 '시험 합격하면' */
function crLevels(L){
  var all=(S.purchases||[]).slice(),act=mine(),pk=act.some(function(p){return p.pack;}),ord=['LH','SS','GE'],it=[];
  if(!act.length)return '<div class="crlv"><span class="on">'+lvIcon(L.level,'')+'<p><b>'+esc(lvName(L.level))+'</b><small>'+(L.open&&!isPaid()?lc('무료 체험','Prueba gratis'):'')+'</small></p></span></div>';
  ord.forEach(function(l){var p=all.filter(function(x){return x.level===l;})[0];if(p)it.push({l:l,p:p});else if(pk)it.push({l:l,lock:1});});
  var sh=function(iso){return lang==='ko'?fmtMD(iso)+'까지':'hasta el '+new Date(iso).toLocaleDateString('es',{day:'numeric',month:'short'}).replace('.','');};
  return '<nav class="crlv'+(it.length>1?' many n'+it.length:'')+'" aria-label="'+lc('레벨 고르기','Elegir nivel')+'">'+it.map(function(x){var on=x.l===L.level,d=x.p?daysTo(x.p.ends_at):0,c=x.l+(on?' on':''),s;
    if(x.lock){c+=' off';s=lc('시험 합격하면','Tras el examen');}else if(!x.p.active){c+=' off';s=lc('끝났어요','Terminó');}else if(d<=7){c+=' hot';s=d?lc(d+'일 남음',d===1?'Queda 1 día':'Quedan '+d+' días'):lc('오늘까지','Termina hoy');}else s=d>3650?'':it.length>2&&dkMob()?(lang==='ko'?fmtMD(x.p.ends_at).replace('월 ','/').replace('일','')+'까지':sh(x.p.ends_at).replace('hasta el ','')):sh(x.p.ends_at);
    var g=lvGo(x.l),b=lvIcon(x.l,'')+'<p><b>'+esc(lvName(x.l))+'</b><small>'+esc(s)+'</small></p>';
    return on||it.length<2?'<span class="'+c+'"'+(on?' aria-current="true"':'')+'>'+b+'</span>':'<a class="'+c+'" href="#/lesson/'+esc(g?g.id:x.l+'-1')+'">'+b+'</a>';}).join('')+'</nav>';}
/* ---------- 2026-12-28 14:55 율미: 들어가기 전에 조각 하나 · 교재 하나를 골라 놓고 '입장하기' ----------
   고른 것은 레벨마다 이 기기에 기억(yl-set-레벨 = {l:강, n:조각(0 = 전체), b:교재}). 바꾸기 전까지 그대로. 안에서는 보기만 하고 바꾸지 않음 */
function crSet(lv,v){var k='yl-set2-'+(myUid()||'guest')+'-'+lv,o={};try{o=JSON.parse(localStorage.getItem(k)||'{}')||{};}catch(e){}if(v){for(var i in v)o[i]=v[i];try{localStorage.setItem(k,JSON.stringify(o));}catch(e){}}return o;}
function crGot(L){var o=crSet(L.level),x=o.l?byId(o.l):null,p=null,b=o.b?byId(o.b):null;if(x&&x.open&&o.n!==undefined){var A=crParts(x);p=o.n===0?(x.video?{no:0,n:lc('전체 보기','Clase completa')}:null):A.filter(function(q){return q.no===o.n;})[0]||null;if(p&&ptLk(x,p.no))p=null;}if(b&&!(b.open&&b.pdf))b=null;return {l:p?x:null,p:p,b:b};}
function crOne(x,p){var A=crParts(x),i=-1;A.forEach(function(q,k){if(q.no===p.no)i=k;});var g=crPuzzle(x,A.length?A:[],p.no===0?A.map(function(q){return q.no;}):[p.no],i,'m').replace(/<text[\s\S]*?<\/text>|<g class="lkd"[\s\S]*?<\/g>/g,'').replace(/ (role="button" tabindex="0"|data-cp="\d+")/g,'').replace('role="group"','aria-hidden="true"');
  if(i<0)return g;var m=/viewBox="0 0 (\d+) (\d+)"/.exec(g),W=+m[1],H=+m[2],R=Math.ceil(A.length/2),ro=Math.floor(i/2),one=ro===R-1&&A.length%2,w=one?W:W/2,h=H/R,x0=one?0:(i%2)*w,y0=ro*h,a=Math.max(0,x0-28),b=Math.max(0,y0-28),c=Math.min(W,x0+w+28),d=Math.min(H,y0+h+28);
  return g.replace(m[0],'viewBox="'+[a-3,b-3,c-a+6,d-b+6].join(' ')+'"').replace('class="crpz"','class="crpz one"');}
/* ---------- 2026-12-28 16:59 율미: 내 수업 맨 위 AI 안내(컴퓨터). 지금 상황 한 줄 → 지금 할 일 한 줄. 말투는 고른 AI대로 ----------
   s0 처음 · s 조각 진도 · sN 다 들음 / a 둘 다 없음 · g 교재만 고름 · b 조각만 고름 · c 준비 끝 · f 전체 보기 · d 본 조각 · e 이 강을 다 봄 · x 다음 강이 있음 */
var CRS={ai_star:[{s0:'{n}강을 시작할 차례예요',s:'{n}강 {N}조각 중 {k}조각을 들었어요',sN:'{n}강 {N}조각을 다 들었어요',a:'오늘 들을 강의 조각과 교재를 골라 볼까요?',g:'교재는 준비됐어요. 들을 강의 조각을 골라 주세요',b:'‘{p}’ 조각이네요. 같이 볼 교재도 골라 볼까요?',c:'오늘은 ‘{p}’, {m}이에요. 준비되면 들어가요',f:'오늘은 {n}강을 처음부터 이어서 봐요',d:'‘{p}’ 조각을 마쳤어요. 다음은 ‘{q}’ 조각이에요',e:'이제 전체를 한 번에 이어서 볼 수 있어요',x:'이제 {y}강 조각을 골라 볼까요?'},
  {s0:'Toca empezar la clase {n}',s:'Ya viste {k} de {N} partes de la clase {n}',sN:'Ya viste las {N} partes de la clase {n}',a:'¿Elegimos la parte y el material de hoy?',g:'El material está listo. Ahora elige una parte',b:'Elegiste «{p}». ¿Qué material abrimos?',c:'Hoy toca «{p}», {m}. Entra cuando quieras',f:'Hoy vemos la clase {n} de principio a fin',d:'Terminaste «{p}». La siguiente es «{q}»',e:'Ahora puedes ver la clase completa',x:'¿Elegimos una parte de la clase {y}?'}],
 ai_bubble:[{s0:'{n}강 첫 방울을 띄울 차례야!',s:'{n}강 {N}조각 중에 {k}조각 들었어!',sN:'우와, {n}강 {N}조각을 다 들었어!',a:'퐁! 오늘 들을 강의 조각이랑 교재를 골라 볼까?',g:'교재는 준비 끝! 이제 강의 조각을 골라 줘',b:'‘{p}’ 조각이구나! 교재도 하나 골라 볼까?',c:'퐁! 오늘은 ‘{p}’, {m}이야. 들어가 볼까?',f:'오늘은 {n}강을 처음부터 쭉 보자!',d:'‘{p}’ 조각 끝! 다음은 ‘{q}’ 조각이야',e:'이제 전체를 한 번에 쭉 볼 수 있어!',x:'이제 {y}강 조각을 골라 볼까?'},
  {s0:'¡Vamos con la clase {n}!',s:'¡Ya viste {k} de {N} partes de la clase {n}!',sN:'¡Guau, viste las {N} partes de la clase {n}!',a:'¡Pop! ¿Elegimos la parte y el material de hoy?',g:'¡Material listo! Ahora elige una parte',b:'¡«{p}»! ¿Y qué material abrimos?',c:'¡Pop! Hoy toca «{p}», {m}. ¿Entramos?',f:'¡Hoy vemos la clase {n} enterita!',d:'¡«{p}», lista! La siguiente es «{q}»',e:'¡Ahora puedes ver la clase completa!',x:'¿Elegimos una parte de la clase {y}?'}],
 ai_firefly:[{s0:'{n}강의 첫 별을 켤 차례예요',s:'{n}강 {N}조각 중 {k}조각에 불이 켜졌어요',sN:'{n}강 {N}조각이 모두 빛나고 있어요',a:'오늘 켤 강의 조각과 교재를 골라 볼까요?',g:'교재는 여기 있어요. 강의 조각을 골라 주세요',b:'‘{p}’ 조각이네요. 교재도 골라 볼까요?',c:'오늘은 ‘{p}’, {m}이에요. 천천히 들어가요',f:'오늘은 {n}강을 처음부터 이어 봐요',d:'‘{p}’ 조각을 켰어요. 다음은 ‘{q}’ 조각이에요',e:'이제 전체를 이어서 볼 수 있어요',x:'이제 {y}강 조각을 골라 볼까요?'},
  {s0:'Toca encender la clase {n}',s:'Ya brillan {k} de {N} partes de la clase {n}',sN:'Brillan las {N} partes de la clase {n}',a:'¿Qué parte y qué material encendemos hoy?',g:'El material ya está aquí. Elige una parte',b:'«{p}». ¿Qué material abrimos?',c:'Hoy toca «{p}», {m}. Entra con calma',f:'Hoy vemos la clase {n} de principio a fin',d:'Encendiste «{p}». La siguiente es «{q}»',e:'Ahora puedes ver la clase completa',x:'¿Elegimos una parte de la clase {y}?'}],
 ai_ink:[{s0:'{n}강의 첫 장을 펼칠 차례요',s:'{n}강 {N}조각 중 {k}조각을 익히셨소',sN:'{n}강 {N}조각을 모두 익히셨소',a:'오늘 들을 강의 조각과 교재를 고르시오',g:'교재는 갖추었소. 이제 강의 조각을 고르시오',b:'‘{p}’ 조각이구려. 교재도 고르시오',c:'오늘은 ‘{p}’, {m}이오. 준비되면 들어오시오',f:'오늘은 {n}강을 처음부터 이어 보시오',d:'‘{p}’ 조각을 마치셨소. 다음은 ‘{q}’ 조각이오',e:'이제 전체를 이어서 보실 수 있소',x:'이제 {y}강 조각을 고르시오'},
  {s0:'Toca abrir la clase {n}',s:'Ha visto {k} de {N} partes de la clase {n}',sN:'Ha visto las {N} partes de la clase {n}',a:'Elija la parte y el material de hoy',g:'El material está listo. Ahora elija una parte',b:'«{p}». Elija también el material',c:'Hoy toca «{p}», {m}. Entre cuando guste',f:'Hoy verá la clase {n} de principio a fin',d:'Ha terminado «{p}». La siguiente es «{q}»',e:'Ahora puede ver la clase completa',x:'Elija una parte de la clase {y}'}]};
/* 무료 조각을 다 들은 학생에게(AI마다): [윗줄, 할 말] 한 · 스 */
var CRFREE={ai_star:[['무료 조각을 다 들었어요','씨앗을 시작하면 다음 조각이 바로 이어져요'],['Ya viste la parte gratis','Con Semilla sigues con la siguiente parte']],ai_bubble:[['우와, 무료 조각을 다 들었어!','퐁! 씨앗을 시작하면 다음 조각이 이어져'],['¡Guau, viste la parte gratis!','¡Pop! Con Semilla sigue la próxima parte']],ai_firefly:[['첫 조각에 불이 켜졌어요','씨앗을 시작하면 다음 별도 켤 수 있어요'],['Ya brilla tu primera parte','Con Semilla enciendes la siguiente']],ai_ink:[['첫 조각을 익히셨소','씨앗을 시작하면 다음 조각이 이어지오'],['Ha visto la primera parte','Con Semilla continúa la siguiente']]};
/* 강의를 다 들었을 때 · 합격했을 때(AI마다): [윗줄, 할 말] 한 · 스 */
var CRXM={ai_star:[['강의를 모두 들었어요','시험이 열렸어요. 준비되면 ‘시험 보기’를 눌러요'],['Ya viste todas las clases','Se abrió tu examen. Cuando quieras, toca «Examen»']],ai_bubble:[['우와, 강의를 모두 들었어!','퐁! 시험이 열렸어. 준비되면 ‘시험 보기’를 눌러!'],['¡Guau, viste todas las clases!','¡Pop! Se abrió tu examen. Toca «Examen» cuando quieras']],ai_firefly:[['모든 별에 불이 켜졌어요','시험이 열렸어요. 준비되면 ‘시험 보기’를 눌러요'],['Brillan todas tus clases','Se abrió tu examen. Toca «Examen» con calma']],ai_ink:[['강의를 모두 익히셨소','시험이 열렸소. 준비되면 ‘시험 보기’를 누르시오'],['Ha visto todas las clases','Se abrió su examen. Toque «Examen» cuando guste']]},
 CRXW={ai_star:[['오늘 시험은 봤어요','내일 다시 볼 수 있어요. 헷갈린 조각을 다시 볼까요?'],['Hoy ya hiciste el examen','Mañana puedes repetirlo. ¿Repasamos una parte?']],ai_bubble:[['오늘 시험은 봤어!','내일 또 볼 수 있어. 헷갈린 조각을 다시 볼까?'],['¡Hoy ya hiciste el examen!','¡Mañana va otra vez! ¿Repasamos una parte?']],ai_firefly:[['오늘 시험은 봤어요','내일 다시 켜면 돼요. 헷갈린 조각을 다시 볼까요?'],['Hoy ya hiciste el examen','Mañana lo intentas de nuevo. ¿Repasamos con calma?']],ai_ink:[['오늘 시험은 치르셨소','내일 다시 볼 수 있소. 헷갈린 조각을 다시 보시오'],['Hoy ya hizo el examen','Mañana puede repetirlo. Repase una parte']]},
 CRXP={ai_star:[['시험에 합격했어요','다시 보고 싶은 조각을 골라도 좋아요'],['Aprobaste el examen','Puedes repasar la parte que quieras']],ai_bubble:[['우와, 시험에 합격했어!','다시 보고 싶은 조각을 골라 봐!'],['¡Guau, aprobaste el examen!','¡Repasa la parte que quieras!']],ai_firefly:[['합격의 별이 떴어요','다시 켜고 싶은 조각을 골라도 좋아요'],['Brilla tu examen aprobado','Puedes repasar la parte que quieras']],ai_ink:[['시험에 합격하셨소','다시 볼 조각을 골라도 좋소'],['Ha aprobado el examen','Puede repasar la parte que guste']]};
function crSay(L,g,nx){var a=myAI(),T=(CRS[a.id]||CRS.ai_star)[lang==='ko'?0:1],all=lessonsOf(L.level),V=function(x){return x.open&&x.video;};
  /* 이야기할 강: 골라 둔 조각의 강 → 없으면 아직 다 안 들은 첫 강 */
  var left=function(x){var A=crParts(x),q=ptSeen(x.id);return A.length?A.some(function(p){return q.indexOf(p.no)<0;}):!x.done;};
  var x=g.l||all.filter(function(y){return V(y)&&left(y);})[0]||all.filter(V)[0]||L,A=crParts(x),se=ptSeen(x.id),k=A.filter(function(p){return se.indexOf(p.no)>=0;}).length,N=A.length,ny=all.filter(function(y){return V(y)&&y.no>x.no&&left(y);})[0];
  var full=N>0&&k>=N,seen=g.p&&g.p.no&&se.indexOf(g.p.no)>=0,o={n:x.no,N:N,k:k,p:g.p?g.p.n:'',m:g.p&&g.p.no?crMin(g.p.s,g.p.e):'',q:nx?nx.n:'',y:ny?ny.no:''};
  var st=!g.p?(g.b?'g':full?(ny?'x':'e'):'a'):!g.p.no?'f':full?(ny?'x':'e'):seen?(nx?'d':'a'):g.b||!all.some(function(y){return y.pdf;})?'c':'b';
  var f=function(t){if(k===1)t=t.replace('Ya brillan {k}','Ya brilla {k}');return t.replace(/\{(\w)\}/g,function(m,c){return o[c];});},one=f(T[!k?'s0':full?'sN':'s']),say=f(T[st]),lm=ptLim(x);
  if(lm&&k>=lm){var z=(CRFREE[a.id]||CRFREE.ai_star)[lang==='ko'?0:1];st='z';one=z[0];say=z[1];}
  var xd=isPaid()&&EXK[L.level]&&lvDone(L.level)&&!(g.p&&!seen);if(xd){var Z=luCert(L.level)?CRXP:LU&&(LU[EXK[L.level].kind]||{}).wait?CRXW:CRXM,z2=(Z[a.id]||Z.ai_star)[lang==='ko'?0:1];st='z2';one=z2[0];say=z2[1];}
  /* 목표와 견준 말은 지금 레벨에서만(홈 AI 칸과 같은 셈) */
  if(!xd&&isPaid()&&L.level===curLevel()&&k)try{var h=hbGo(homeIt()),B=(HBT[a.id]||HBT.ai_star)[lang==='ko'?0:1];if(h.st>=3&&h.st<=5)one+=' · '+B[h.st].replace('{r}',h.r);}catch(e){}
  var tx=one+'|'+say,now=Date.now();if(CR.sy!==tx||now-CR.syT>4000){CR.sy=tx;CR.syT=now;}/* 같은 말이 다시 그려져도 처음부터 또 나오지 않게 */var ws=function(s,d){return s.split(' ').map(function(w,i){return '<span class="w" style="--d:'+(d+i*.11-(now-CR.syT)/1000).toFixed(2)+'s">'+esc(w)+'</span>';}).join(' ');};
  return '<div class="hbr crsay" data-ai="'+a.id+'"><span class="fg" aria-hidden="true"><i></i><i></i><i></i></span><a href="#/ai" class="sf" aria-label="'+lc('AI 학습 플래너','Planificador IA')+'">'+aiFace(a)+'</a><div class="st" aria-live="polite"><small>'+ws(one,.1)+'</small><b>'+ws(say,.45)+'</b></div>'+(st==='d'?'<button class="sg" data-crn="'+nx.no+'">'+lc('이 조각으로 바꾸기','Cambiar a esta parte')+'</button>':st==='z'?'<a class="sg" href="#/billing">'+lc('씨앗 열기','Abrir Semilla')+'</a>':'')+'</div>';}
/* 2026-12-30 15:24 사장님(시안 1번 '빈 자리'): 고르기 전에는 점선 빈칸(퍼즐 · 책)에 +, 고르면 그림이 들어가고 카드에 색이 참(레벨마다 다른 두 색, css .crys.c-LH) */
function crHole(k){var d=' class="d" d="';return '<svg class="hole" viewBox="0 0 100 100" aria-hidden="true">'+(k==='v'?'<path'+d+'M14 28h23c5 0 2-5 2-8a10 10 0 0 1 20 0c0 3-3 8 2 8h21v22c0 5-5 2-8 2a10 10 0 0 0 0 20c3 0 8-3 8 2v18H14z"/><path class="p" d="M46 51v18M37 60h18"/>':'<path'+d+'M24 10h48a7 7 0 0 1 7 7v66a7 7 0 0 1-7 7H24zM35 10v80"/><path class="p" d="M57 41v18M48 50h18"/>')+'</svg>';}
/* 2026-12-30 12:48 사장님: 시험 화면이 저절로 뜨지 않게. 강의를 다 들으면 이 버튼이 켜지고, 학생이 눌러야 시험지로 감 */
function crExam(L){var l=L.level,A=lessonsOf(l),m=A.filter(function(x){return !x.done;}).length;if(!EXK[l]||!isPaid()||!A.length)return '';
  if(m&&!S.exam_open/* 관리자 화면의 '시험 바로 열기'. 12/31 12:48 사장님: 관리자라고 늘 열려 있던 것은 뺌 */)return '<button class="crxm" aria-disabled="true" data-crxm="'+m+'">'+LOCKI+lc('시험 보기','Examen')+'</button>';
  if(!LU)luLoad();return luCert(l)?'<a class="crxm on" href="#/cert/'+l+'">'+lc('완료 종이','Mi logro')+'</a>':'<a class="crxm on" href="#/exam/'+EXK[l].kind+'">'+lc('시험 보기','Examen')+'</a>';}
function exLeft(m){return ['한','두','세','네','다섯','여섯','일곱','여덟'][m-1]||m;}
function crReady(L){nbList(function(){var e=document.getElementById('crhome'),x=byId(BD.id);if(e&&x&&!fsOn())e.innerHTML=crReady(x);});var g=crGot(L),dn=g.p&&g.p.no&&ptSeen(g.l.id).indexOf(g.p.no)>=0,nx=null;if(dn){var A=crParts(g.l);A.forEach(function(p,i){if(p.no===g.p.no)nx=A.slice(i+1).concat(A.slice(0,i)).filter(function(q){return ptSeen(g.l.id).indexOf(q.no)<0;})[0]||null;});}if(nx&&ptLk(g.l,nx.no))nx=null;
  var card=function(k,ok,im,t1,t2){return '<button class="cry'+(ok?'':' no')+(CR.pop===k?' pop':'')+'" data-crt="'+k+'"><span class="im">'+(ok?im:crHole(k))+'</span><span class="tx"><small>'+(ok?k==='v'?lc('강의 조각','Parte de la clase'):lc('교재','Material'):'')+'</small><b>'+esc(t1)+'</b><i>'+esc(t2)+'</i></span>'+(ok?'<em>'+lc('바꾸기','Cambiar')+'</em>':'')+'</button>';};
  var h=crSay(L,g,nx)+'<div class="crys c-'+L.level+'">'+card('v',!!g.p,g.p?crOne(g.l,g.p):'',g.p?g.p.n:lc('강의 조각 고르기','Elige una parte de la clase'),g.p?t('lessonN',{n:g.l.no})+(g.p.no?' · '+crMin(g.p.s,g.p.e):'')+(dn?' · '+lc('봤어요','vista'):''):lc('오늘 들을 부분을 하나만','Solo una para hoy'))
   +card('b',!!g.b,g.b?'<span class="bcv"><img src="'+IMG+'book-'+esc(g.b.level)+'-cvl.webp" alt="" width="640" height="905">'+rdMark(g.b.id)+'</span>':'',g.b?lc('교재 ','Material ')+g.b.no:lc('교재 고르기','Elige un material'),g.b?title(g.b):lessonsOf(L.level).some(function(x){return x.pdf;})?lc('같이 펼 교재를 하나만','Solo uno para acompañar'):lc('만들고 있어요','Está en camino'))+'</div>';
  if(g.b&&(!DEMO||!isPaid()))setTimeout(function(){if(document.getElementById('crhome')&&!document.hidden)rdLoad(g.b).catch(function(){});},600);/* 고른 교재를 미리 받아, 카드가 커질 때 바로 책이 보이게 */
  setTimeout(ccUp,document.documentElement.classList.contains('crvt')?800:60);CR.pop='';return h+'<div class="crye"><div class="crgb"><button class="crgo" data-cre'+(g.p||g.b?'':' disabled')+'>'+lc('입장하기','Entrar')+'</button>'+crExam(L)+'</div>'+(nx?'<button class="cryn" data-crn="'+nx.no+'">'+lc('다음 조각으로 바꾸기: ','Cambiar a la siguiente: ')+esc(nx.n)+'</button>':'')+'</div>';}
/* 2026-12-29 사장님: 지금 강에 영상이 없으면 볼 수 있는 강을 먼저 엶(아직 안 들은 강 → 영상 있는 첫 강). 바꿀 것이 없으면 null */
function crFirst(L){if(!L.open||L.video)return null;var a=lessonsOf(L.level).filter(function(x){return x.open&&x.video;});return a.filter(function(x){return !x.done;})[0]||a[0]||null;}
function crHome(){var L=byId(BD.id),e=document.getElementById('crhome');if(CR.adv&&L){crSet(L.level,CR.adv);CR.adv=null;}if(fsOn())fsSet(false);if(e&&L)e.innerHTML=crReady(L);window.scrollTo(0,0);}
/* 2026-12-29 사장님(시안 2번): 입장하기 = 카드가 그대로 커져 수업 창이 됨, 나가기 = 거꾸로. 고른 조각 · 교재는 그 자리에서 카드로 날아옴.
   브라우저 전체 화면은 화면 크기를 바꿔 움직임을 끊으므로, 다 펼쳐진 다음에 켜고 끔(CDN) */
var CDR=0,CDN=null;
function crDoor(out,fn){if(CDR)return;var h=document.documentElement;if(axReduce()||document.hidden||!document.startViewTransition){fn();document.body.classList.remove('crex');return;}
  CDR=1;CDN=null;var c=h.classList,ran=false,go=function(){if(ran)return;ran=true;fn();document.body.classList.remove('crex');},end=function(){if(!CDR)return;CDR=0;c.remove('crvt','cro1','crn1','crx1');var q=CDN;CDN=null;if(q){fsNative(q[0],q[1]);if(q[1])[150,400,800].forEach(function(ms){setTimeout(function(){if(fsOn()&&document.getElementById('desk')&&!dkMob())dkLayout(DK.lay,false);},ms);});}};
  c.add('crvt',out?'crn1':'cro1');if(out)c.add('crx1');
  try{var vt=document.startViewTransition(function(){c.remove('cro1','crn1');go();var t0=Date.now();return new Promise(function(ok){(function w(){/* 다른 강을 골랐으면 그 강 화면이 그려질 때까지 잠깐 기다림 */if(!CR.go&&fsOn()===!out||Date.now()-t0>600){c.add(out?'cro1':'crn1');ok();}else setTimeout(w,16);})();});});
    vt.ready.catch(function(){});vt.updateCallbackDone.catch(function(){});vt.finished.then(end,end);setTimeout(function(){if(CDR){try{vt.skipTransition();}catch(x){}setTimeout(end,60);}},1700);/* 안전장치 */}
  catch(e){go();end();}}
/* 아래 끝에 마우스 → 화면이 작아지며 나가기(crex). 위로 올리거나 수업 화면을 누르면 닫힘. 처음 들어온 기기에서 한 번 저절로 보여 줌 */
var CRE=0,CRH=0;/* CRH: 저절로 보여 주는 동안은, 가만히 있는 마우스(입장하기를 누른 자리) 때문에 열린 채로 남지 않게 */
function crEx(v){clearTimeout(CRE);var c=document.body.classList;c.toggle('crex',!!v&&c.contains('crv')&&!dkMob()&&!CDR);}
function crExOff(ms){clearTimeout(CRE);CRE=setTimeout(function(){crEx(0);},ms);}
(function(){var D=document,ex=function(){return D.body.classList.contains('crex');},id=function(e,k){return e.target&&e.target.id===k;},ms=function(e){return e.pointerType==='mouse';};
  D.addEventListener('pointerover',function(e){if(!D.body.classList.contains('crv'))return;if(ms(e)&&id(e,'crhot')){if(!CRH)crEx(1);return;}if(!ex())return;if(e.target.closest&&e.target.closest('.crhm')){if(!CRH)clearTimeout(CRE);/* 저절로 보여 주는 동안 버튼이 마우스 밑으로 와도 닫히게(12/31) */}else if(ms(e)&&id(e,'crshd'))crExOff(180);});
  D.addEventListener('click',function(e){if(id(e,'crshd'))crEx(0);else if(id(e,'crhot')&&!ex())setTimeout(function(){crEx(1);},0);});
  /* 창 모드에서 마우스가 빠르게 화면 아래로 빠져나갈 때 */
  D.documentElement.addEventListener('mouseleave',function(e){if(D.body.classList.contains('crv')&&e.clientY>=window.innerHeight-2){crEx(1);crExOff(2600);}});
  D.addEventListener('focusin',function(e){if(e.target.closest&&e.target.closest('.crhm')&&e.target.matches(':focus-visible'))crEx(1);});
  D.addEventListener('focusout',function(e){if(e.target.closest&&e.target.closest('.crhm'))crExOff(200);});})();
function crExHint(){try{if(dkMob()||axReduce()||localStorage.getItem('yl-exh'))return;localStorage.setItem('yl-exh','1');}catch(e){return;}setTimeout(function(){if(CR.v==='play'&&fsOn()){CRH=1;crEx(1);crExOff(1900);setTimeout(function(){CRH=0;},2500);}},1500);}
/* 2026-12-31 12:51 사장님: 휴대폰 수업 화면의 가로 모드 버튼. 안드로이드는 누르면 화면이 돌아가고(전체 화면일 때만 됨), 아이폰은 웹에서 돌릴 수 없어 돌리는 법을 알려 줌. 나가면 풀림 */
var CRROT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="10" rx="2.2"/><path d="M7 7.5A6 6 0 0 1 17.6 6M18 2.6V6.2h-3.6"/></svg>';
function crTurn(){var land=window.innerWidth>window.innerHeight,o=screen.orientation,d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen,
    tip=function(){toast(land?lc('휴대폰을 세로로 돌려 주세요','Pon el celular en vertical'):lc('화면 회전 잠금을 끄고 휴대폰을 옆으로 돌려 주세요','Quita el bloqueo de rotación y gira el celular'));};
  if(!o||!o.lock||!f){tip();return;}
  Promise.resolve(document.fullscreenElement?0:f.call(d)).then(function(){return o.lock(land?'portrait':'landscape');}).catch(tip);}
function crUnturn(){try{screen.orientation.unlock();}catch(e){}}
function crOut(){if(CR.v==='play'&&fsOn())crDoor(1,crHome);else crHome();}
function crRect(e){if(!e||!e.getBoundingClientRect)return null;var r=e.getBoundingClientRect();return r.width>4?r:null;}
function crFly(k,f){if(!f||axReduce())return;var m=document.querySelector('#crhome [data-crt="'+k+'"] .im');m=m&&(m.querySelector('.bcv,svg,img')||m);var t=crRect(m);if(!t||!m.animate)return;var z=Math.min(3,Math.max(f.width/t.width,.5)),c=m.closest('.cry');if(c)c.style.zIndex=3;
  m.animate([{transform:'translate('+(f.left+f.width/2-t.left-t.width/2)+'px,'+(f.top+f.height/2-t.top-t.height/2)+'px) scale('+z.toFixed(3)+')',opacity:.75},{transform:'translate(0,-10px) scale(1.04)',opacity:1,offset:.78},{transform:'none'}],{duration:560,easing:'cubic-bezier(.3,.7,.2,1)'}).onfinish=function(){if(c)c.style.zIndex='';};}
/* 고르는 화면이 열릴 때: 흩어진 조각이 모이고, 교재는 부채처럼 펼쳐짐 */
function crDeal(){if(axReduce())return;var b=document.getElementById('crpk');if(!b)return;[].forEach.call(b.querySelectorAll('.crpz .pc'),function(e,i){if(e.animate)e.animate([{transform:'translate('+[-46,30,-24,52][i%4]+'px,'+[34,-40,44,-26][i%4]+'px) rotate('+[-5,4,3,-4][i%4]+'deg)',opacity:0},{transform:'none',opacity:1}],{duration:480,delay:i*70,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});});
  var B=b.querySelectorAll('.crsf button'),bx=crRect(b.querySelector('.crsf'));if(bx)[].forEach.call(B,function(e,i){var r=e.getBoundingClientRect();e.animate([{transform:'translate('+((bx.left+bx.width/2-r.left-r.width/2)*.8)+'px,'+((bx.top+bx.height/2-r.top-r.height/2)*.6+30)+'px) rotate('+(i-1.5)*7+'deg)',opacity:0},{transform:'none',opacity:1}],{duration:480,delay:i*60,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});});}
/* 2026-12-30 학생 점검: 강을 다 들으면 다음 강 첫 조각을 담아 둠(교재도 같이 보던 강이면 다음 강 교재로) */
function crNextSet(L){var u=nextUp(L),n=u&&/^#\/lesson/.test(u.h)?byId(u.h.split('/')[2]):null;if(!n||!n.video)return null;var A=crParts(n),q=ptSeen(n.id);if(!A.length)return null;var v={l:n.id,n:(A.filter(function(p){return q.indexOf(p.no)<0;})[0]||A[0]).no};if(crSet(L.level).b===L.id&&n.pdf)v.b=n.id;return v;}
function crUp(L){var u=nextUp(L),v=crNextSet(L);CR.adv=null;if(!u)return;SEG=null;if(v&&/^#\/lesson/.test(u.h)){crSet(L.level,v);CR.go=true;}else{if(fsOn())fsSet(false);location.hash=u.h;return;}crHash(u.h);}
/* 다른 화면에서 '이 강 · 이 교재'를 눌러 왔을 때 그대로 담아 둠. w: v 강의 · b 교재 · a 둘 다 */
var CRQ=null;
function crAim(id,w,cb){var n=0;(function go(){if(PT.d===null&&n++<40){if(!PT.busy)ptLoad();setTimeout(go,100);return;}var L=byId(id),v={};if(!L||!L.open)return;
  var A=crParts(L).filter(function(p){return !ptLk(L,p.no);}),q=ptSeen(id);if(w!=='b'&&L.video&&A.length){v.l=id;v.n=(A.filter(function(p){return q.indexOf(p.no)<0;})[0]||A[0]).no;}if(w!=='v'&&L.pdf)v.b=id;
  crSet(L.level,v);if(BD.id===id&&!fsOn())crHome();if(cb)cb();})();}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target,a=t&&t.closest('.kx a[href^="#/lesson/"],.li3a a[href^="#/lesson/"],.tres2 a.lp-go[href^="#/lesson/"]');if(a)CRQ=a.getAttribute('href').split('/')[2];
  var u=t&&t.closest('.nxup .ntgo');if(u){var L=byId(BD.id);if(L){e.preventDefault();crUp(L);}}});
/* 휴대폰 뒤로 가기: 고르는 화면 · 수업에서 홈으로 나가지 않고 '내 수업' 첫 화면으로 한 단계만 */
function crHist(){try{var s=history.state||{};if(s.cr)return;if(!s.cr0)history.replaceState({cr0:1},'');history.pushState({cr:1,h:location.hash},'');}catch(e){}}
/* 단추로 나갔을 때 남은 칸 하나 치우기(뒤로 가기를 눌러도 아무 일 없는 것 막기) */
function crHistOff(){setTimeout(function(){var s=history.state||{};if(!fsOn()&&s.cr&&s.h===location.hash)history.back();},700);}
/* 고르는 화면 · 수업 안에서 다른 강으로: 뒤로 가기 칸을 늘리지 않고 주소만 바꿈 */
function crHash(h){if(location.hash===h){route();return;}try{history.replaceState(history.state,'',h);window.dispatchEvent(new Event('hashchange'));}catch(e){location.hash=h;}}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.crl a[href^="#/lesson/"],.crlv a[href^="#/lesson/"]');if(a&&fsOn()&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();crHash(a.getAttribute('href'));}});
window.addEventListener('popstate',function(){if(fsOn()&&(history.state||{}).cr0){if(document.fullscreenElement)fsNative(document.documentElement,false);crOut();}});
function crChoose(L,v,k,f){var r=crRect(f);CR.adv=null;crSet(L.level,v);CR.pop=r?'':k;crHome();crFly(k,r);}
function crEnter(){var L=byId(BD.id),g=crGot(L);RDR.pt='';CR.ab='';if(g.p&&g.b)crWide('');if(!g.p){if(g.b){SEG=null;crPart();if(!fsOn())fsSet(true);document.body.classList.add('crbo');crMode('play');rdOpen(g.b.id);}return;}
  if(g.l.id!==L.id){CR.go=true;crHash('#/lesson/'+g.l.id);return;}
  if(g.p.no){segStart(L,g.p.no);if(!fsOn()){fsSet(true);if(SEG)crOpenBook(L);}}else{SEG=null;crPart();CR.at=crFull(L);if(!fsOn())fsSet(true);crMode('play');crOpenBook(L);try{curPl.setCurrentTime(CR.at);curPl.play();}catch(x){}}window.scrollTo(0,0);}
/* 2026-12-29 율미: 담은 것만 나옴. 영상만 담으면 영상만, 교재만 담으면 교재만, 둘 다면 나란히.
   교재는 조각을 시작할 때(다음 조각도) 그 조각 쪽으로 한 번만 펴고, 그 뒤로는 학생이 넘김. 다른 강 교재 · 전체 보기 · 다시 보기는 보던 쪽 그대로.
   RDR.pt 이미 편 조각 · RDR.due 펴 줄 차례 · CR.ab 수업 중에 직접 편 교재(담은 것보다 먼저) */
function crOpenBook(L){var b=CR.ab?byId(CR.ab):crGot(L).b,k=SEG?L.id+'-'+SEG.no:'';crVo(!b,L);if(!b){RDR.pt=k;RDR.due=false;return;}
  if(k&&b.id===L.id&&RDR.pt!==k){RDR.due=true;RDR.at=SEG.at;RDR.follow=true;}else if(b.id!==L.id||!SEG)RDR.due=false;RDR.pt=k;rdOpen(b.id,0);rdJump(true);rdBack();}
/* 영상만 */
function crVo(on,L){var c=document.body.classList,o=c.contains('crvo');if(!on&&!o)return;c.toggle('crvo',on);c.toggle('crvn',on&&!(L.open&&L.pdf));if(on){c.remove('crbig','crbf','crbo');CR.big=false;c.add('crnb');}else c.remove('crnb');crTop();}
function crLessons(L){var a=lessonsOf(L.level),full=lang==='ko'&&a.length<=4&&window.innerWidth>=1180;
  return '<nav class="crl'+(a.length>5?' n8':'')+'" aria-label="'+lc('강 고르기','Elegir clase')+'">'+a.map(function(x){var on=x.id===L.id,nm=on||a.length<=4&&lang==='ko'?t('lessonN',{n:x.no}):x.no;
    return on?'<span class="on" aria-current="true"><b>'+nm+'</b><i>'+esc(title(x))+'</i></span>':'<a href="#/lesson/'+esc(x.id)+'" aria-label="'+esc(t('lessonN',{n:x.no})+' · '+title(x))+'"><b>'+nm+'</b>'+(full?'<i>'+esc(title(x))+'</i>':'')+'</a>';}).join('')+'</nav>';}
/* ---------- 2026-12-30 09:20 사장님: 강의 조각 ↔ 앱 에피소드(시안 1 '퍼즐 위의 친구') ----------
   앱 맵과 같은 표시: 했으면 노란 바탕에 색, 아직이면 그림자. 기록은 앱이 저장한 yoolmi-trek-번호를 읽기만 함(appSt). 새로 저장하는 것 없음
   에피소드 번호 = 조각의 교재(book) 차례. 1강은 앞의 두 조각이 1-1을 같이 쓰므로 친구는 그 교재의 마지막 조각에만 붙음. 앱을 못 쓰는 무료 학생에게는 안 보임 */
function crEps(L){if(!isPaid()||!L.open)return null;var st=appSt();if(!st||APPST.er)return null;
  var P=ptOf(L.id),A=P&&P.ready?(P.parts||[]):[],B=[],o={},pre={LH:'',SS:'s',GE:'g'}[L.level];
  A.forEach(function(p){if(p.book&&B.indexOf(p.book)<0)B.push(p.book);});if(B.length>3)return null;
  A.forEach(function(p,i){if(!p.book)return;var id=pre+L.no+'-'+(B.indexOf(p.book)+1);o[p.no]={id:id,n:L.no+'-'+(B.indexOf(p.book)+1),ok:String(st['yoolmi-trek-'+id])==='1',last:!A.slice(i+1).some(function(q){return q.book===p.book;})};});return o;}
function crEpSay(e){return e.ok?lc('했어요','¡Hecho!'):lc('앱에서 만나요','Te espera en la app');}
function crEpB(L,A,mob){var E=crEps(L);if(!E||!A.length)return '';var row=!mob||window.innerWidth>window.innerHeight,n=A.length,R=row?1:Math.ceil(n/2);
  return A.map(function(p,i){var e=E[p.no];if(!e||!e.last)return '';var one=!row&&n%2&&i===n-1,r=row?0:Math.floor(i/2),x=row?(i+1)/n:one?1:(i%2+1)/2;
    return '<span class="cre'+(e.ok?' ok':'')+'" role="img" aria-label="'+esc(lc('에피소드 ','Episodio ')+e.n+' · '+crEpSay(e))+'" style="right:'+((1-x)*100).toFixed(2)+'%;'+(row?'bottom:0;margin-bottom:12px':'top:'+(r/R*100).toFixed(2)+'%')+'"><img src="'+IMG+'ep/'+e.id+'.webp" alt=""></span>';}).join('');}
function crEpR(L,p,seen){var E=crEps(L),e=E&&p&&E[p.no];if(!e)return '';var d=seen.indexOf(p.no)>=0;
  return '<dl class="crr"><div><dt>'+lc('강의','Clase')+'</dt><dd>'+(d?lc('봤어요','Vista')+CRK:lc('아직 안 봤어요','Aún no la ves'))+'</dd></div><div><dt>'+lc('에피소드 ','Episodio ')+e.n+'</dt><dd>'+crEpSay(e)+(e.ok?CRK:'')+'</dd></div></dl>';}
/* 앱 기록이 늦게 오거나 바뀌면 화면을 다시 그리지 않고 표시만 */
function crEpUp(){var b=document.getElementById('crpk'),L=byId(BD.id),g=b&&b.querySelector('.creb');if(!g||!L)return;var A=crParts(L),m=dkMob(),sn=L.done?A.map(function(p){return p.no;}):ptSeen(L.id),E=crEps(L);g.innerHTML=crEpB(L,A,m);
  var d=document.getElementById('crr');if(d)d.innerHTML=crEpR(L,A.filter(function(p){return p.no===+d.dataset.n;})[0],sn);
  [].forEach.call(b.querySelectorAll('[data-cep]'),function(x){var e=E&&E[x.dataset.cep];x.innerHTML=crEpL(e);});}
function crEpL(e){return e?lc('에피소드 ','Episodio ')+e.n+' · '+crEpSay(e):'';}
function crDetail(p,L,seen){if(!p)return '';return '<h3>'+esc(p.n)+'<small>'+crMin(p.s,p.e)+'</small></h3><div id="crr" data-n="'+p.no+'">'+(L?crEpR(L,p,seen):'')+'</div>'+(p.g.length?'<p class="gl0">'+lc('이 조각을 보고 나면','Después de esta parte')+'</p><ul class="g">'+p.g.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>':'')+
  (p.sub.length?'<ol>'+p.sub.map(function(s){return '<li><b>'+esc(s.n)+'<small>'+crMin(s.t,s.e)+'</small></b>'+esc(s.d)+'</li>';}).join('')+'</ol>':'');}
function crPick(L){
  if(PT.d===null)ptLoad(function(){crDraw();});
  var A=crParts(L),mob=dkMob(),seen=L.done?A.map(function(p){return p.no;}):ptSeen(L.id),old=CR.seen&&CR.seen.id===L.id?CR.seen.a:seen,allS=A.length&&A.every(function(p){return seen.indexOf(p.no)>=0;}),nx=-1;
  A.forEach(function(p,i){if(nx<0&&seen.indexOf(p.no)<0)nx=i;});var lm=ptLim(L);if(lm&&nx>=lm)nx=0;var si=-1;A.forEach(function(p,i){if(p.no===CR.sel&&CR.sid===L.id)si=i;});if(!mob||si<0)si=nx;if(mob&&si<0)si=0;
  var tb=CR.tab||'r';if(tb==='r')return '';/* 고르기 전 화면은 내 수업 첫 화면(crReady) */
  var h='<div class="crh"><button class="crb" data-crt="r">'+CRB+(tb==='b'?lc('교재 고르기','Elige un material'):lc('강의 조각 고르기','Elige una parte de la clase'))+'</button></div>';
  if(tb==='b')return h+crShelfHtml(L.level,'crshelf');
  var E=crEps(L);h+=crLessons(L)+'<div class="crz">'+crPuzzle(L,A,old,si,mob)+'<div class="creb">'+crEpB(L,A,mob)+'</div></div>';
  CR.seen={id:L.id,a:seen.slice()};
  if(!L.open){var pu=(S.purchases||[]).filter(function(p){return p.level===L.level;})[0],pk=mine().some(function(p){return p.pack;});
    h+='<div class="crn">'+(pu&&!pu.active?lc('이 레벨은 이용 기간이 끝났어요. 다시 열면 보던 곳부터 이어져요.','El acceso a este nivel terminó. Si lo abres otra vez, sigues donde ibas.')+' '+nbKeepT(L.level):pk&&!pu?lc('앞 레벨 시험에 합격하면 열려요.','Se abre al aprobar el examen del nivel anterior.'):esc(t('lockedMsg',{l:lvName(L.level)})))+(pk&&!pu?'':'<br><a class="pill" href="#/billing">'+lc('레벨 보기','Ver niveles')+'</a>')+'</div>';return h;}
  if(!A.length){h+=PT.d===null?'':'<div class="crn">'+(L.video?'':lc('이 강의 영상은 곧 올라와요.','El video de esta clase llega pronto.'))+(L.video?'<br><button class="pill" data-crall>'+lc('강의 보기','Ver la clase')+'</button>':L.pdf?'<br><button class="pill" data-crbook>'+lc('교재 먼저 보기','Ver el material')+'</button>':'')+'</div>';return h;}
  h+='<div class="crc">'+A.map(function(p){var d=seen.indexOf(p.no)>=0;var lk=ptLk(L,p.no);return '<button'+(lk?' class="lkd"':'')+' data-cp="'+p.no+'"><h3>'+esc(p.n)+(lk?CRL:d?CRK:'')+'<small>'+crMin(p.s,p.e)+'</small></h3><p class="cel" data-cep="'+p.no+'">'+crEpL(E&&E[p.no])+'</p>'+p.sub.map(function(s){return '<p>'+esc(s.n)+'</p>';}).join('')+'</button>';}).join('')+'</div>';
  if(mob)h+='<div class="cro" id="cro">'+crDetail(A[si],L,seen)+'</div><div class="crgw">'+(ptLk(L,A[si].no)?'<a class="crgo lkd" href="#/billing">'+LOCKI+lc('레벨 열기','Desbloquear')+'</a></div>':'<button class="crgo" data-crgo="'+A[si].no+'">'+(seen.indexOf(A[si].no)>=0?lc('이 조각 다시 듣기','Repetir esta parte'):lc('이 조각으로 할게요','Elegir esta parte'))+'</button></div>');
  var ex=EXK[L.level],lv=lvDone(L.level);
  h+='<div class="cra">'+(lm?lc('첫 조각은 무료예요','La primera parte es gratis')+'<span aria-hidden="true">·</span><a href="#/billing">'+lc('나머지는 '+lvName(L.level)+'에서 열려요','El resto se abre con '+lvName(L.level))+'</a>':allS?'<button data-crall>'+lc('전체 보기','Ver la clase completa')+'</button>'+(lv&&ex&&!luCert(L.level)?'<span aria-hidden="true">·</span><a href="'+('#/exam/'+ex.kind)+'">'+lc('시험 보기','Hacer el examen')+'</a>':''):CRL+lc('조각을 다 보면 전체 보기가 열려요','Al ver todas las partes se abre la clase completa'))+'</div>';
  if(String(old)!==String(seen))setTimeout(function(){[].forEach.call(document.querySelectorAll('.crpz .pc[data-cp]'),function(g){if(seen.indexOf(+g.dataset.cp)>=0)g.classList.add('dn');});},axReduce()?0:350);
  return h;}
/* 전체 화면: 'v' 강의만 · 'b' 교재만(강의는 구석에 작게) · '' 나란히 */
function crWide(k){var c=document.body.classList;c.toggle('crnb',k==='v');c.toggle('crbf',k==='b');try{localStorage.setItem('yl-crnb',k==='v'?'1':'');}catch(e){}crTop();}
/* 가운데 선 끌기: 강의 폭 %(28 ~ 76). 끝까지 끌면 전체 화면, 두 번 누르면 처음 크기. 이 기기에 기억 */
function crSplit(d){if(!d||d.querySelector('.crdv'))return;var m=dkMob(),K=m?'yl-crwm':'yl-crw',D=m?55:61.8,w=D;try{w=+localStorage.getItem(K)||D;}catch(e){}
  var v=document.createElement('div');v.className='crdv';v.tabIndex=0;v.setAttribute('role','separator');v.setAttribute('aria-orientation','vertical');v.setAttribute('aria-label',lc('강의와 교재 크기 조절','Ajustar el tamaño de la clase y el material'));v.setAttribute('aria-valuemin',28);v.setAttribute('aria-valuemax',76);d.appendChild(v);
  function set(x,k){w=Math.max(28,Math.min(76,x));d.style.setProperty('--crw',w.toFixed(2)+'%');v.setAttribute('aria-valuenow',Math.round(w));if(k)try{localStorage.setItem(K,w.toFixed(1));}catch(e){}}
  set(w);var on=0,raw=0,w0=0;v.addEventListener('pointerdown',function(e){if(e.button)return;e.preventDefault();on=1;w0=raw=w;v.setPointerCapture(e.pointerId);document.body.classList.add('crdg');});
  v.addEventListener('pointermove',function(e){if(!on)return;var r=d.getBoundingClientRect();raw=(e.clientX-r.left)/r.width*100;set(raw);});
  ['pointerup','pointercancel'].forEach(function(n){v.addEventListener(n,function(){if(!on)return;on=0;document.body.classList.remove('crdg');if(raw<14){set(w0,1);if(dkMob()){CR.big=true;document.body.classList.add('crbig');crTop();}else crWide('b');}else if(raw>90){set(w0,1);if(dkMob())document.body.classList.add('crvw');else crWide('v');}else set(w,1);});});
  v.addEventListener('dblclick',function(){set(D,1);});v.addEventListener('keydown',function(e){var k=e.key==='ArrowLeft'?-2:e.key==='ArrowRight'?2:0;if(k){e.preventDefault();set(w+k,1);}});}
function crDraw(){var b=document.getElementById('crpk'),L=byId(BD.id);if(b&&L){b.innerHTML=crPick(L);}}
function crMode(v){CR.v=v;var c=document.body.classList;c.toggle('crp',v==='pick');c.toggle('crv',v==='play');c.toggle('crmo',dkMob());c.remove('crex');if(v==='play')crExHint();if(v==='play')crSplit(document.querySelector('.desk'));if(v==='pick'){c.remove('crbig','crbo','crbf','crvw');CR.big=false;try{curPl&&curPl.pause();}catch(e){}crDraw();}else crTop();}
/* 재생기에 알리기: 조각을 볼 때는 그 조각 길이만, 전체를 볼 때는 원래대로 */
function crPart(){var f=document.querySelector('#player iframe'),o='*';if(!f)return;try{o=new URL(f.src).origin;}catch(e){}var p=SEG&&curPlay&&SEG.id===curPlay.id?SEG:null;try{f.contentWindow.postMessage(JSON.stringify({context:'yoolmi-video',method:'part',s:p?p.s:0,e:p?p.e:0}),o);}catch(e){}}
function crNow(){var L=byId(BD.id);if(!L||!SEG||SEG.id!==L.id)return null;return crParts(L).filter(function(p){return p.no===SEG.no;})[0]||null;}
function crTop(){var L=byId(BD.id);if(!L)return;var T=document.getElementById('crtt'),x=document.getElementById('crx'),s=document.getElementById('crsb'),p=crNow(),nb=document.body.classList.contains('crnb'),vo=document.body.classList.contains('crvo');
  if(T)T.textContent=document.body.classList.contains('crbo')?lc('교재','Material'):p?p.n:title(L);if(x){x.hidden=vo&&document.body.classList.contains('crvn');x.innerHTML='<span class="d">'+(document.body.classList.contains('crbo')?lc('강의 같이 보기','Ver con la clase'):vo?CRBK+lc('교재 같이 보기','Ver con el material'):nb||document.body.classList.contains('crbf')?CR2+lc('나란히 보기','Ver lado a lado'):'')+'</span><span class="m">'+(document.body.classList.contains('crbo')?lc('강의 보기','Clase'):CR.big?lc('영상 크게','Ver video'):lc('교재 크게','Ver material'))+'</span>';}
  
  var vb=document.querySelector('.vt b');if(vb)vb.textContent=lc(L.no+'강 · ','Clase '+L.no+' · ')+(p?p.n:title(L));
  if(!s)return;/* 12/28 12:48 율미: 칸으로 나뉜 막대는 전체를 볼 때만. 조각을 볼 때는 하나의 영상이라 소주제 이름만(휴대폰은 없음) */var q=p?p.sub:crParts(L).map(function(y){return {t:y.s,e:y.e,n:y.n};});
  s.className='crsb'+(p?' nm':q.length>3?' lots':'');s.innerHTML='<div class="crw2">'+q.map(function(y){return '<button data-crs="'+y.t+'" data-e="'+y.e+'" style="flex-grow:'+Math.max(1,Math.sqrt((y.e-y.t)/60)).toFixed(2)+'"><i><u></u></i><span>'+esc(y.n)+'</span>'+(p&&y.d?'<small>'+esc(y.d)+'</small>':'')+'</button>';}).join('')+'</div>';crTick(SEG&&SEG.id===L.id?SEG.at:CR.at||0);}
/* 전체 보기는 처음부터. 보던 곳은 조각과 따로 기억(이 기기) */
function crFull(L){var t=0;try{t=+localStorage.getItem('yl-full-'+L.id)||0;}catch(e){}return t>20&&(!L.duration||t<L.duration-30)?t-3:0;}
var crFt=0;function crFullTick(L,t){if(SEG||CR.v!=='play'||Date.now()-crFt<5000)return;crFt=Date.now();try{localStorage.setItem('yl-full-'+L.id,Math.floor(t));}catch(e){}}
function crTick(t){CR.t=t;var b=document.querySelectorAll('#crsb [data-crs]');[].forEach.call(b,function(x){var a=+x.dataset.crs,e=+x.dataset.e,on=t>=a-.5&&t<e-.5,d=t>=e-.5;if(x.classList.contains('on')!==on)x.classList.toggle('on',on);if(x.classList.contains('dn')!==d)x.classList.toggle('dn',d);x.querySelector('u').style.width=on?Math.max(0,Math.min(100,(t-a)/(e-a)*100)).toFixed(1)+'%':'0';});}
document.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.closest&&e.target.closest('.crpz [data-cp]')){e.preventDefault();e.target.closest('[data-cp]').dispatchEvent(new MouseEvent('click',{bubbles:true}));}});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-cp],[data-crgo],[data-crall],[data-crbook],[data-cro],[data-crback],[data-crs],[data-crw],[data-crbg],[data-crvw],[data-crpp],[data-cre],[data-crn],[data-crxm],[data-crrot],#crx');if(!b)return;var L=byId(BD.id);if(!L)return;var c=document.body.classList;
  if(b.dataset.cro!==undefined){crDoor(1,function(){fsSet(false);});return;}
  if(b.dataset.crxm){var em=+b.dataset.crxm;toast(lc(exLeft(em)+' 강만 더 들으면 시험을 볼 수 있어요',em>1?'Te faltan '+em+' clases para el examen':'Te falta 1 clase para el examen'));return;}
  if(b.dataset.cre!==undefined){crDoor(0,crEnter);return;}
  if(b.dataset.crn!==undefined){crChoose(L,{n:+b.dataset.crn},'v');return;}
  if(b.dataset.crback!==undefined){crOut();return;}
  if(b.dataset.crpp!==undefined){try{c.contains('vplay')?curPl.pause():curPl.play();}catch(x){}return;}
  if(b.dataset.crrot!==undefined){crTurn();return;}
  if(b.dataset.crvw!==undefined){c.toggle('crvw');return;}
  if(c.contains('crvo')&&(b.id==='crx'||b.dataset.crbg!==undefined)){/* 영상만 보다가 교재도 같이: 이 강 교재를 지금 조각 쪽으로 */CR.ab=L.id;RDR.pt='';crOpenBook(L);return;}
  if(b.dataset.crbg!==undefined){CR.big=!CR.big;if(!CR.big&&MK.on){mkList(false);mkClose();MK.on=false;MK.tool='';mkBar();}c.toggle('crbig',CR.big);crTop();return;}
  if(b.dataset.crw!==undefined){crWide(b.dataset.crw);return;}
  if(b.id==='crx'){if(c.contains('crbo')){/* 교재만 보다가 강의도 같이: 아직 안 본 첫 조각 */c.remove('crbo');var ps=crParts(L).filter(function(q){return !ptLk(L,q.no);}),se=ptSeen(L.id),np=ps.filter(function(q){return se.indexOf(q.no)<0;})[0]||ps[0],kp=RDR.id;if(np){/* 읽던 교재는 읽던 쪽 그대로 */CR.ab=kp;RDR.pt=L.id+'-'+np.no;RDR.follow=false;segStart(L,np.no);}else crMode('pick');return;}if(dkMob()){CR.big=!CR.big;c.toggle('crbig',CR.big);crTop();}else crWide('');return;}
  if(b.dataset.crs!==undefined){try{curPl.setCurrentTime(+b.dataset.crs);curPl.play();}catch(x){}return;}
  if(b.dataset.crall!==undefined&&ptLim(L)&&crParts(L).length)return;
  if(b.dataset.crall!==undefined&&CR.v==='pick'){crChoose(L,{l:L.id,n:0},'v');return;}
  if(b.dataset.crall!==undefined){SEG=null;crPart();CR.at=crFull(L);crMode('play');crOpenBook(L);window.scrollTo(0,0);try{curPl.setCurrentTime(CR.at);curPl.play();}catch(x){}return;}
  if(b.dataset.crbook!==undefined){SEG=null;c.add('crbo');crMode('play');rdOpen(L.id);return;}
  var no=+(b.dataset.crgo||b.dataset.cp);
  if(b.dataset.cp&&dkMob()&&(CR.sel!==no||CR.sid!==L.id||b.closest('.crpz'))){CR.sel=no;CR.sid=L.id;var y=window.scrollY;crDraw();window.scrollTo(0,y);return;}
  if(ptLk(L,no)){location.hash='#/billing';return;}
  if(CR.v==='pick'){crChoose(L,{l:L.id,n:no},'v',document.querySelector('.crpz [data-cp="'+no+'"]')||b);return;}segStart(L,no);window.scrollTo(0,0);});
(function(){var m=null;window.addEventListener('resize',function(){if(!fsOn())return;var n=dkMob();document.body.classList.toggle('crmo',n);clearTimeout(m);m=setTimeout(function(){if(CR.v==='pick')crDraw();else{crTop();}},180);});})();

