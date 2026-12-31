/* ---------- 단어장 만들기 · 인쇄 (2026-12-23 율미 결정) ----------
   유료 학생만. 앱 단어 탐험에서 열린 만큼(앱과 같은 규칙: 졸업 · 숙제 · 그림책 · 1장). 그림 · 뜻 · 발음 · 예문 · 따라 쓰기를 넣고 빼고, 표 / 카드 모양. 인쇄 → PDF로 저장 */
var WB={d:null,st:null,busy:false,err:'',lv:null,sel:{},opt:{img:1,es:1,rom:1,ex:0,tr:1},lay:'tbl'};
/* 종이 크기 A4 / 레터. 고른 것은 이 기기에 기억. 처음에는 브라우저 말의 나라, 없으면 시간대로(아메리카 = 레터, A4를 쓰는 남미 나라는 빼고. 2026-12-30) */
function wbPs0(){var l=navigator.language||'',z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}
  if(/-(MX|US|CA|CO|VE|CL|CR|GT|PA|DO|SV|HN|NI|PR)$/i.test(l))return 'lt';
  return /^America\//.test(z)&&!/Argentina|Buenos_Aires|Cordoba|Lima|La_Paz|Asuncion|Montevideo|Guayaquil|Sao_Paulo|Bahia|Fortaleza|Recife|Manaus|Belem/.test(z)?'lt':'a4';}
try{WB.ps=localStorage.getItem('yl-wbps')||wbPs0();}catch(x){WB.ps=wbPs0();}
var WBDEF={opt:{img:1,es:1,rom:1,ex:0,tr:1},lay:'tbl'}; /* 기본 세팅 */
var WBIMG='https://app.coreanayoolmi.com/_blob/'; /* 단어장 그림 1,752장. 앱 묶음에는 낱개로 없어서 app-live의 public/_blob에 따로 둠(cf/blobs.py) */
try{var _wbo=JSON.parse(localStorage.getItem('yoolmi-wb-opt')||'null');if(_wbo){WB.opt=_wbo.opt||WB.opt;WB.lay=_wbo.lay||WB.lay;}}catch(e){}
function wbLoad(){if(WB.busy)return;WB.busy=true;
  Promise.all([fetch('/_me/voc.json').then(function(r){if(!r.ok)throw 0;return r.json();}),DEMO?Promise.resolve({state:{'yoolmi-level':'{"level":0}','yoolmi-book-cons':'1','yoolmi-book-story':'1','yoolmi-hw-LH-w1':'1'}}):rpc('get_my_state')])
  .then(function(a){WB.d=a[0];WB.st=(a[1]&&a[1].state)||{};WB.busy=false;var f=WB.after;WB.after=null;if(f)f();else route();}).catch(function(){WB.busy=false;WB.err='net';route();});}
function wbOn(v){return v===1||v===true||v==='1'||v==='true';}
function wbMy(){var v=WB.st['yoolmi-level'],o=null;try{o=typeof v==='string'?JSON.parse(v):v;}catch(e){}var n=o&&o.level>=0&&o.level<=2?o.level:null;return n==null?null:['LH','SS','GE'][n];}
var WBBK={LH:[['cons','vow','make'],['dcons','cvow','make2'],['bat','gyeop','brule'],['sim4','sign4','word4']]};
function wbUnl(c,n){var g=function(k){return wbOn(WB.st[k]);},my=wbMy()||curLevel();
  if(c===curLevel()&&n===1)return true; /* 웹에서 산 레벨의 1장은 늘 열어 줘요 */
  if(g('yoolmi-grad-'+c))return true;if(c!==my)return false;if(g('yoolmi-hw-'+c+'-w'+n))return true;
  var B=c==='LH'?WBBK.LH[n-1]:[c.toLowerCase()+n+'a',c.toLowerCase()+n+'b',c.toLowerCase()+n+'c'];if(B&&B.some(function(k){return g('yoolmi-book-'+k);}))return true;
  if(c==='LH'&&n===1&&!g('yoolmi-book-story'))return false;return n===1||g('yoolmi-hw-'+c+'-w'+(n-1));}
function wbLvs(){return ['LH','SS','GE'].filter(function(c){return (WB.d[c]||[]).some(function(g){return wbUnl(c,g[4]||1);});});}
function wbUnit(c,n){return c==='LH'?lc(n+'단계','Etapa '+n):lc(n+'장','Capítulo '+n);}
function wbWords(){var out=[];['LH','SS','GE'].forEach(function(c){(WB.d[c]||[]).forEach(function(g,gi){if(WB.sel[c+':'+gi])g[5].forEach(function(w){out.push({w:w,g:g,c:c});});});});return out;}
function wbEx(ex){return esc(ex).replace(/\[([^\]]+)\]/g,'<u>$1</u>');}
/* 2026-12-24 율미 결정: 인쇄 종이 다듬기 — 쪽을 꽉 채우고(단어 수에 맞춰 고르게 나눔), 쓰는 칸 12.5mm, 글자 수만큼 묶어 띄움,
   씨앗은 연한 글자 2묶음 · 새싹·꽃잎은 1묶음, 띄어쓰기는 반 칸, 긴 말은 칸을 줄여 한 번, 흑백 인쇄용 흰 바탕, 시험지 + 정답지 */
var WBA=125,WBB=12.5; /* 쓰는 자리 폭(mm) · 칸 크기 */
function wbMax(){var o=WB.opt;return WB.lay==='card'?(o.img?6:8):WB.lay==='test'?(o.img?12:14):o.img?(o.tr||o.ex?9:13):10;}
function wbSplit(W){var mx=wbMax(),n=Math.ceil(W.length/mx),sz=n?Math.ceil(W.length/n):0,out=[];for(var i=0;i<W.length;i+=sz)out.push(W.slice(i,i+sz));return out;}
function wbPgN(W){return W.length?wbSplit(W).length+(WB.lay==='test'&&WB.key!==0?Math.ceil(W.length/wbKeyN()):0):0;}
function wbKeyN(){return WB.ps==='lt'?105:114;} /* 정답지 한 장에 들어가는 단어 수(3칸) */
function wbSyl(w){return w.replace(/\s+/g,' ').trim().split('');}
function wbGroup(sy,cls,sz){return '<span class="wbgp">'+sy.map(function(ch){return ch===' '?'<b class="wbsp"></b>':'<i class="'+cls+'" style="width:'+sz+'mm;height:'+sz+'mm;font-size:'+(sz*.72).toFixed(1)+'mm">'+(cls?esc(ch):'')+'</i>';}).join('')+'</span>';}
function wbBoxes(w,lvl,area,blank){var sy=wbSyl(w[0]),L=sy.filter(function(c){return c!==' ';}).length,sp=sy.length-L,
    gw=L*WBB+sp*WBB/2,gap=4,n=Math.max(1,Math.floor((area+gap)/(gw+gap))),sz=WBB,h='';
  if(gw>area){sz=Math.max(7,(area)/(L+sp/2));n=1;}
  /* 한 번밖에 안 들어가는 긴 말: 칸을 조금 줄여 나란히(10mm 이상일 때), 아니면 두 줄로. 흐린 글자 한 번 + 빈칸 한 번(2026-12-30) */
  var two=false;if(n===1&&!blank){var s2=(area-gap)/2/(L+sp/2);if(s2>=10)sz=Math.min(WBB,s2);else{sz=Math.min(10,area/(L+sp/2));two=true;}n=2;}
  if(blank)n=1; /* 시험지: 한 번만 */
  var tr=blank?0:(lvl==='LH'?2:1);if(n<=tr)tr=Math.max(0,n-1)||1;
  for(var r=0;r<n;r++)h+=wbGroup(sy,r<tr?'ft':'',sz);
  return '<span class="wbtr'+(two?' two':'')+'">'+h+'</span>';}
function wbImg(w){return w[4]?'<img src="'+WBIMG+w[4]+'" alt="" onerror="this.style.visibility=\'hidden\'">':'<span class="wbni"></span>';}
function wbPages(W0){var W=W0||[],o=WB.opt,pages=wbSplit(W),lay=WB.lay==='card'||WB.lay==='test'?WB.lay:'tbl';if(!pages.length)return '';
  var lvn=W.map(function(x){return x.c;}).filter(function(v,i,a){return a.indexOf(v)===i;}).map(wdLv).join(' · '),mdp=W[0].c==='MD';if(mdp)lvn+=' · '+lc(W[0].g[0],W[0].g[1]);
  var kind={tbl:o.tr?lc('따라 쓰기','Escritura'):lc('단어장','Vocabulario'),card:o.img?lc('그림 카드','Tarjetas'):lc('단어 카드','Tarjetas'),test:lc('단어 시험','Prueba')}[lay];
  var tot=wbPgN(W),no=0;
  var head=function(pi){return '<header><span><b class="wbhd">'+esc(lvn)+' · '+kind+'</b></span><span>'+(lay==='test'?lc('점수','Puntos')+' <i class="wbname wbsc"></i>':'')+'</span></header>';};
  var foot=function(pi){return '<footer><span>Coreana Yoolmi'+(mdp?' · '+mdSrc():'')+'</span><span>'+(pi+1)+' / '+tot+'</span></footer>';};
  var html=pages.map(function(pg,pi){var body;
    if(lay==='tbl')body='<div class="wbt">'+pg.map(function(x){var w=x.w;return '<div class="wbr">'+(o.img?wbImg(w):'')+
        '<div class="wbw"><b>'+esc(w[0])+'</b>'+(o.rom?'<small>'+esc(w[2])+'</small>':'')+(o.es?'<span>'+esc(w[1])+'</span>':'')+(o.ex&&w[7]?'<em>'+wbEx(w[7])+'</em>':'')+'</div>'+(o.tr?wbBoxes(w,x.c,WBA+(o.img?0:21)):'')+'</div>';}).join('')+'</div>';
    else if(lay==='card')body='<div class="wbc">'+pg.map(function(x){var w=x.w;return '<div class="wbk">'+(o.img&&w[4]?wbImg(w):'')+
        '<b>'+esc(w[0])+'</b>'+(o.rom?'<small>'+esc(w[2])+'</small>':'')+(o.es?'<span>'+esc(w[1])+'</span>':'')+(o.ex&&w[7]?'<em>'+wbEx(w[7])+'</em>':'')+(o.tr?wbBoxes(w,x.c,70,0):'')+'</div>';}).join('')+'</div>';
    else body='<div class="wbt wbtt">'+pg.map(function(x){no++;var w=x.w;return '<div class="wbr"><span class="wbno">'+no+'</span>'+(o.img?wbImg(w):'')+'<div class="wbw"><span>'+esc(w[1])+'</span>'+(o.ex&&w[7]?'<em>'+esc(w[7]).replace(/\[([^\]]+)\]/g,'( &nbsp; )')+'</em>':'')+'</div>'+wbBoxes(w,x.c,WBA-8+(o.img?0:21),1)+'</div>';}).join('')+'</div>';
    return '<section class="wbp wbp-'+lay+(o.img?'':' ni')+'">'+head(pi)+body+foot(pi)+'</section>';}).join('');
  if(lay==='test'&&WB.key!==0){var kn=wbKeyN();for(var ki=0;ki<W.length;ki+=kn){html+='<section class="wbp wbp-key"><header><span><b class="wbhd">'+esc(lvn)+' · '+lc('정답','Respuestas')+'</b></span><span></span></header><ol class="wbkey" start="'+(ki+1)+'">'+W.slice(ki,ki+kn).map(function(x){return '<li'+(x.w[0].length+x.w[2].length>20?' class="lg"':'')+'>'+esc(x.w[0])+' <small>'+esc(x.w[2])+'</small></li>';}).join('')+'</ol>'+foot(pages.length+ki/kn)+'</section>';}}
  return html;}
window.addEventListener('afterprint',function(){document.documentElement.classList.remove('wbprinting');var el=document.getElementById('wbprint');if(el)el.innerHTML='';});

/* 2026-12-28 17:37 사장님: 인쇄하기는 한 화면. 위에 교재 · 단어장, 아래에 샘플, 맨 아래 '바로 인쇄하기'. 창은 안 띄움.
   단어장은 한 화면에 질문 하나(2026-12-30 11:25 사장님): 주제 그림 → 종이 → 미리보기와 인쇄. 주제는 한 번에 하나. 뽑은 기록은 남기지 않음(11:32 사장님)
   교재는 파일로 받는 길 없이 인쇄만. 단어장은 컴퓨터에서 인쇄, 휴대폰에서 PDF로 저장(12/31 14:17 사장님, 27-wordbook-pdf.js). 강의 PPT는 교재와 거의 같아서 뺌(2026-12-30 사장님) */
var PR={ws:{},wlv:''},PN={k:'bk',id:'',off:{},th:{},n:{},busy:'',er:'',q:1,tp:0,mv:''};
/* 주제마다 보여 줄 단어 넷(WBSET 차례). 첫 단어의 그림이 주제 그림 */
var WBTP={LH:['비 나 코 소','아버지 어머니 아기 친구','다섯 일곱 월요일 오전','바나나 우유 포도 만두','가방 우산 피아노 방','고양이 얼굴 나무 바다'],
 SS:['가족 엄마 동생 할머니','의사 가수 교실 회사','도시 책상 의자 약국','생일 아침 저녁 오늘','가게 돈 카드 커피','아이스크림 피자 케이크 녹차','떡볶이 김밥 라면 김치','눈사람 봄 여름 구름','티셔츠 바지 모자 양말','약 머리 감기 치약','기차 달리다 앉다 버스','소파 침대 창문 냉장고','강아지 여행 영화 등산','축구 야구 수영장 인형'],
 GE:['사랑 신나다 웃음 눈물','거울 용감하다 멋있다 어른','꽃다발 파티 설날 이웃','부모님 말씀 생신 댁','주사 치과 건강 금지','냄비 빨래 청소 소금','시험 숙제 글자 졸업','신호등 공항 주차장 자동차','시장 동전 손님 택배','섬 호텔 풍경 얼음','휴대폰 편지 뉴스 선물','기타 음악 회의 만화','과거 미래 지금 이르다','먹다 걷다 읽다 날다','던지다 열다 닫다 심다','무겁다 크다 높다 가볍다','최고 가득 조금 전부','생각 함께 혼자 약속']};
var WBSET={"LH":[["한글 연습 단어","Practicar hangul",[0,7,8,17]],["사람과 인사","Personas y saludos",[1,2,6,23,24]],["숫자와 때","Números y tiempo",[3,11,12,13,14,18]],["먹을 것","Comida",[5,25,26,27]],["집과 학교","Casa y escuela",[4,9,10,19,20]],["몸과 자연","Cuerpo y naturaleza",[21,22,15,16,28]]],"SS":[["나와 가족","Yo y mi familia",[0,1,60,61,31]],["일과 학교","Trabajo y escuela",[2,3,4,5,6,7]],["여기저기 가리키기","Aquí y allá",[8,9,10,11,12,13]],["때와 날짜","Tiempo y fechas",[14,15,16,17,21]],["숫자와 쇼핑","Números y compras",[40,41,42,43,44,68]],["간식과 음료","Snacks y bebidas",[18,19,20,34,35]],["한국 음식","Comida coreana",[45,46,47,57,58]],["날씨와 계절","Clima y estaciones",[22,23,24,25]],["옷과 색깔","Ropa y colores",[26,27,28,29,30,67]],["몸과 병원","Cuerpo y hospital",[32,33,38,56]],["움직이는 말","Verbos de movimiento",[36,37,39,59,51]],["집","La casa",[52,53,54,55]],["취미와 꿈","Pasatiempos y sueños",[48,49,50,62]],["운동과 놀이","Deporte y juegos",[63,64,65,66]]],"GE":[["마음과 기분","Emociones",[1,2,3,92,93,61]],["성격과 모습","Personalidad y aspecto",[4,5,9,10,13]],["사람과 만남","Personas y encuentros",[0,14,15,62,6]],["높임말","Honoríficos",[59,60]],["건강과 안전","Salud y seguridad",[7,8,58,65]],["집안일과 요리","Casa y cocina",[16,17,18,19]],["학교와 공부","Escuela y estudio",[20,21,25,26,27,28,24]],["길과 탈것","Calles y transporte",[29,30,34,35,43,44]],["가게와 돈","Tiendas y dinero",[36,37,38,55,31,32]],["여행과 날씨","Viajes y clima",[39,40,45,56]],["연락과 이야기","Comunicación",[41,42,57,95,46]],["일과 예술","Trabajo y arte",[54,48,49,88]],["때를 나타내는 말","Palabras de tiempo",[50,51,52,53,70,71,83,84]],["움직이는 말 1","Verbos 1",[11,22,33,63,64]],["움직이는 말 2","Verbos 2",[66,67,68,69,85,72,73]],["크기와 무게","Tamaño y peso",[12,74,75,76,77]],["정도를 말해요","Cuánto y cómo",[78,79,80,81,90]],["이어 주는 말과 생각","Conectores e ideas",[47,86,87,82,94,89,91,23]]]};
/* 12/31 13:51 사장님: 씨앗 학생도 씨앗 · 새싹 · 꽃잎 단어를 모두 뽑음(전에는 산 레벨만) */
function prLvs(){return isPaid()?['LH','SS','GE'].concat(mine().some(function(p){return p.level==='GE'||p.pack;})?['MD']:[]):[];}
/* 중급 단어(12/31 13:51 사장님): 꽃잎 학생에게, 그림 없이. 국립국어원 한국어기초사전에서 만든 voc-mid.json(만드는 법 tools/vocmid). WB.md = [[갈래 ko, es, [[묶음 ko, es, [[말, 뜻, 로마자]…]]…]]…], PN.mg 갈래 · PN.tp 묶음 */
function wdLv(c){return c==='MD'?lc('중급','Intermedio'):lvName(c);}
function mdLoad(){if(WB.mb)return;WB.mb=1;WB.me=0;fetch('/_me/voc-mid.json').then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){WB.md=d.g;WB.mb=0;pnDraw();}).catch(function(){WB.mb=0;WB.me=1;pnDraw();});}
function mdSet(){var g=WB.md&&WB.md[PN.mg];return g&&g[2][PN.tp]||null;}
function mdSrc(){return lc('단어와 뜻: 국립국어원 한국어기초사전','Palabras: Basic Korean Dictionary, Instituto Nacional de la Lengua Coreana')+' · CC BY-SA 2.0 KR';}
function mdPick(mv){if(!WB.md){if(!WB.me)mdLoad();return '<p class="wdq-m">'+(WB.me?t('netErr')+' <button data-pnq="md">'+t('retry')+'</button>':'…')+'</p>';}
  var g=PN.mg==null?null:WB.md[PN.mg],R=g?g[2]:WB.md;
  return (g?'<button class="wdq-b" data-pnmg="" aria-label="'+lc('다른 주제 고르기','Elegir otro tema')+'">'+CRB+'<span>'+esc(lc(g[0],g[1]))+'</span></button>':'')+'<h1 class="hand">'+(g?lc('어떤 묶음을 뽑을까요?',dkMob()?'¿Qué grupo quieres?':'¿Qué grupo imprimimos?'):lc('어떤 단어를 뽑을까요?',dkMob()?'¿Qué palabras quieres?':'¿Qué palabras imprimimos?'))+'</h1><div class="wdq-t">'+R.map(function(x,i){var n=g?x[2].length:x[2].reduce(function(a,y){return a+y[2].length;},0);
    return '<button '+(g?'data-pns':'data-pnmg')+'="'+i+'"><b>'+esc(lc(x[0],x[1]))+'</b><small>'+lc(n+'개',n+' palabras')+'</small></button>';}).join('')+'</div><p class="wdq-o"><a href="https://krdict.korean.go.kr" target="_blank" rel="noopener">'+mdSrc()+'</a></p>';}
function prWords(){var W=[];if(!WB.d||!isPaid())return W;if(PR.wlv==='MD'){var ms=mdSet();return ms?ms[2].map(function(w){return {w:w,g:ms,c:'MD'};}):W;}['LH','SS','GE'].forEach(function(c){(WB.d[c]||[]).forEach(function(g,gi){if(PR.ws[c+':'+gi])g[5].forEach(function(w){W.push({w:w,g:g,c:c});});});});return W;}
/* 주제 i의 단어 넷. 이름이 바뀌어 못 찾으면 그 주제의 앞 단어로 */
function wdFour(c,i){var A=[];((WBSET[c]||[])[i]||[0,0,[]])[2].forEach(function(g){A=A.concat(((WB.d[c]||[])[g]||[0,0,0,0,0,[]])[5]);});
  var o=((WBTP[c]||[])[i]||'').split(' ').map(function(k){return A.filter(function(w){return w[0]===k;})[0];}).filter(Boolean);A.forEach(function(w){if(o.length<4&&w[4]&&o.indexOf(w)<0)o.push(w);});return o;}
function pnLs(){return (S.lessons||[]).filter(function(L){return L.level===(pnLv())&&(isPaid()?L.open:L.level==='LH');});}
function pnLv(){var lv=curLevel(),a=myLevels();return PN.lv&&a.indexOf(PN.lv)>=0?PN.lv:lv;}
function pnL(){var A=pnLs(),L=A.filter(function(x){return x.id===PN.id;})[0];if(!L){var c=contLesson();L=A.filter(function(x){return c&&x.id===c.id;})[0]||A[0];}PN.id=L?L.id:'';return L;}
function pnFile(L){return L&&L.pdf;}
function pnKey(L){return PN.k+L.id;}
/* 고른 쪽(누르면 빠짐) */
function pnPick(L){var k=pnKey(L),n=PN.n[k]||0,o=PN.off[k]||{},a=[];for(var i=1;i<=n;i++)if(!o[i])a.push(i);return a;}
function pnTab(k,l){return '<button role="tab" data-pn="'+k+'" aria-selected="'+(PN.k===k)+'">'+l+'</button>';}
function pnBtn(at,on,l){return '<button '+at+' aria-pressed="'+!!on+'">'+l+'</button>';}
function pnOpt(){var h='';
  var ls=myLevels().filter(function(l){return lessonsOf(l).some(function(x){return x.open;});}),L=pnL();
  if(ls.length>1)h+='<div class="pnr">'+ls.map(function(l){return pnBtn('data-pnl="'+l+'"',l===pnLv(),esc(lvName(l)));}).join('')+'</div>';
  h+='<div class="pnr">'+pnLs().map(function(x){return pnBtn('data-pni="'+x.id+'"',L&&x.id===L.id,t('lessonN',{n:x.no}));}).join('')+'</div>';
  return '<div class="pno">'+h+pnPaper()+'</div>';}
function pnPaper(){return '<div class="pnr pnpp" role="group" aria-label="'+lc('종이 크기','Tamaño del papel')+'">'+pnBtn('data-pnz="a4"',WB.ps!=='lt','A4')+pnBtn('data-pnz="lt"',WB.ps==='lt',lc('레터','Carta'))+'</div>';}
function pnSample(){var L=pnL();
  if(!L)return '<p>'+t('locked')+'</p>';
  if(!pnFile(L))return '<p>'+t('pdfSoon')+'</p>';
  var k=pnKey(L),N=PN.n[k]||0;if(PN.er===k)return '<p>'+t('netErr')+' <button data-pnre>'+t('retry')+'</button></p>';if(!N)return '<p class="pdfw">'+lc('샘플 여는 중…','Abriendo la muestra…')+'</p>';
  var T=PN.th[k]||{},P=pnPick(L),h='';
  for(var i=1;i<=N;i++)h+='<button data-pnp="'+i+'" aria-pressed="'+(P.indexOf(i)>=0)+'" aria-label="'+lc(i+'쪽','Página '+i)+'"><i data-sl="'+i+'">'+(T[i]?'<img src="'+T[i]+'" alt="">':'')+'</i>'+lc(i+'쪽','pág. '+i)+'</button>';
  return '<p><span>'+lc('빼고 싶은 쪽을 누르세요','Toca las páginas que no quieras')+'</span>'+'<button data-pna>'+(P.length?lc('모두 빼기','Quitar todas'):lc('모두 넣기','Poner todas'))+'</button>'+'</p><div class="png">'+h+'</div>';}
function pnCount(){var L=pnL();return L&&pnFile(L)?pnPick(L).length:0;}
function pnFoot(){var n=pnCount(),soon=!pnFile(pnL());
  return '<div class="pnf"><b>'+(n?lc(n+'장',n===1?'1 hoja':n+' hojas'):'')+(!soon&&dkMob()?'<small>'+lc('교재는 인쇄만 돼요','El material solo se imprime')+'</small>':'')+'</b><button class="pill" data-pngo'+(n&&!PN.busy?'':' disabled')+'>'+(PN.busy||(soon?lc('곧 올라와요','Muy pronto'):pnLab()))+'</button></div>';}
function pnLab(){if(PN.k!=='wd')return lc('바로 인쇄하기','Imprimir ahora');var n=wbPgN(prWords());if(wpOn())return lc('PDF로 저장','Guardar en PDF')+' · '+lc(n+'장',n===1?'1 hoja':n+' hojas');return lc(n+'장 인쇄하기',n===1?'Imprimir 1 hoja':'Imprimir '+n+' hojas');}
/* ---------- 단어장: 한 화면에 질문 하나 ---------- */
var WDL=[['tbl','따라 쓰기','Escritura'],['card','카드','Tarjetas'],['test','시험지','Prueba']];
/* 12/31 13:51 사장님: 그림 있이 · 없이. 고른 것은 이 기기에 기억(yl-wbni) */
function wbNi(){try{return !!localStorage.getItem('yl-wbni');}catch(e){return !!WB.ni;}}
function wdPic(){var o=WB.opt.img;if(PR.wlv==='MD')return '';return '<div class="pnr wdq-i" role="group" aria-label="'+lc('그림','Dibujos')+'">'+pnBtn('data-pnim="1"',o,lc('그림 있이','Con dibujos'))+pnBtn('data-pnim="0"',!o,lc('그림 없이','Sin dibujos'))+'</div>';}
function wdImg(w,c){return '<img class="'+c+'" src="'+WBIMG+w[4]+'" alt="" width="168" height="168">';}
/* 고르는 화면의 작은 종이 */
function wdMini(k,F){var p=WB.opt.img,G=function(w){return p?wdImg(w,''):k==='card'?'':'<em class="wt">'+esc(k==='test'?String(w[1]).replace(/[¿?¡!]/g,''):w[0])+'</em>';};return '<span class="wdq-p '+k+(p?'':' ni')+'" aria-hidden="true">'+F.map(function(w,i){return k==='card'?'<span>'+G(w)+'<em>'+esc(w[0])+'</em></span>':'<span>'+(k==='test'?'<em>'+(i+1)+'</em>':'')+G(w)+(k==='test'?'<s class="w"></s>':'<s>'+esc(w[0].charAt(0))+'</s><s></s><s></s>')+'</span>';}).join('')+'</span>';}
function wdIn(){if(!WB.d)return '<p class="wdq-m">'+(WB.err?t('netErr')+' <button data-pnq="re">'+t('retry')+'</button>':'…')+'</p>';
  var lv=prLvs();if(!lv.length)return '';if(lv.indexOf(PR.wlv)<0){PR.wlv=lv.indexOf(curLevel())>=0?curLevel():lv[0];PN.q=1;}
  var c=PR.wlv,md=c==='MD',S0=WBSET[c]||[],mv=PN.mv;PN.mv='';WB.opt.img=md||wbNi()?0:1;if(!md&&!S0[PN.tp])PN.tp=0;if(md&&!mdSet())PN.q=1;
  if(PN.q===1)return '<div class="wdq '+(mv||'')+'">'+(lv.length>1?'<div class="pnr wdq-l">'+lv.map(function(l){return pnBtn('data-pnv="'+l+'"',l===c,esc(wdLv(l)));}).join('')+'</div>':'')+(md?mdPick(mv)+'</div>':
    '<h1 class="hand">'+lc('어떤 단어를 뽑을까요?',dkMob()?'¿Qué palabras quieres?':'¿Qué palabras imprimimos?')+'</h1><div class="wdq-g n'+S0.length+'">'+S0.map(function(x,i){var F=wdFour(c,i);return '<button data-pns="'+i+'">'+(F[0]?wdImg(F[0],''):'')+'<b>'+esc(lc(x[0],x[1]))+'</b></button>';}).join('')+'</div></div>');
  var F=md?mdSet()[2].slice(0,4):wdFour(c,PN.tp),S1=md?mdSet():S0[PN.tp],nm=lc(S1[0],S1[1]),ly=WDL.filter(function(x){return x[0]===WB.lay;})[0]||WDL[0];
  var back='<button class="wdq-b" data-pnq="'+(PN.q-1)+'" aria-label="'+(PN.q===2?lc('단어 다시 고르기','Elegir otras palabras'):lc('종이 다시 고르기','Elegir otra hoja'))+'">'+CRB+(F[0]&&!md?wdImg(F[0],''):'')+'<span>'+esc(nm)+(PN.q===3?' · '+lc(ly[1],ly[2]):'')+'</span></button>';
  if(PN.q===2)return '<div class="wdq '+(mv||'')+'">'+back+'<h1 class="hand">'+lc('어떤 종이로 뽑을까요?','¿Qué hoja quieres?')+'</h1>'+wdPic()+'<div class="wdq-c">'+WDL.map(function(x){return '<button data-pny="'+x[0]+'">'+wdMini(x[0],F)+'<b>'+lc(x[1],x[2])+'</b></button>';}).join('')+'</div></div>';
  var box=document.createElement('div');box.innerHTML=wbPages(prWords());
  return '<div class="wdq '+(mv||'')+'">'+back+'<div class="wdq-v"><div class="wdq-s'+(WB.ps==='lt'?' lt':'')+'" aria-hidden="true">'+(box.firstChild?box.firstChild.outerHTML:'')+'</div><div class="wdq-r"><h1 class="hand">'+(dkMob()?lc('이대로 저장할까요?','¿Lo guardamos así?'):lc('이대로 뽑을까요?','¿Imprimimos así?'))+'</h1>'+wdPic()+pnPaper()+'<button class="pill" data-pngo'+(PN.busy?' disabled':'')+'>'+(PN.busy||pnLab())+'</button></div></div></div>';}
function vPrint(){if(!isPaid())return shell('print',lockPg(lc('인쇄하기는 레벨을 시작하면 열려요','Imprimir se abre con un nivel'),[lc('교재를 원하는 쪽만','El material, solo las páginas que quieras'),lc('그림 단어장과 시험지','Vocabulario con imágenes y pruebas')]));
  if(!WB.d&&!WB.err){WB.after=pnDraw;wbLoad();}WB.opt=JSON.parse(JSON.stringify(WBDEF.opt));if(WB.lay!=='card'&&WB.lay!=='test')WB.lay='tbl';PN.q=1;PN.mv='up';setTimeout(pnLoad,0);
  return shell('print','<section class="prnt" id="pn">'+pnIn()+'</section>');}
function pnIn(){return '<div class="pnt" role="tablist" aria-label="'+lc('무엇을 인쇄할까요?','¿Qué quieres imprimir?')+'">'+pnTab('bk',lc('교재','Material'))+pnTab('wd',lc('단어장','Vocabulario'))+'</div>'+(PN.k==='wd'?wdIn():pnOpt()+'<div class="pns">'+pnSample()+'</div>'+pnFoot());}
function pnDraw(){var e=document.getElementById('pn');if(!e)return;e.innerHTML=pnIn();pnZoom();}
function pnZoom(){var g=document.querySelector('#pn .wdq-s'),w=g&&g.querySelector('.wbp');if(!w)return;var m=dkMob(),lt=WB.ps==='lt',W=lt?816:794,H=lt?1056:1123,pw=document.getElementById('pn').clientWidth,aw=m?pw-20:Math.min(430,pw-280),ah=Math.max(300,window.innerHeight-(m?410:250));g.style.setProperty('--z',Math.min(aw/W,ah/H,.62).toFixed(3));}
window.addEventListener('resize',pnZoom);
/* 샘플: 교재 화면과 같은 파일을 한 번만 받아 작은 그림으로. 창을 닫으면 사라짐(기기에 안 남김) */
function pnImg(doc,n,w,q){return doc.getPage(n).then(function(p){var v=p.getViewport({scale:1}),vp=p.getViewport({scale:w/v.width}),c=document.createElement('canvas');c.width=Math.round(vp.width);c.height=Math.round(vp.height);return p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise.then(function(){var u=c.toDataURL('image/jpeg',q);c.width=0;return u;});});}
function pnLoad(){pnZoom();if(PN.k==='wd')return;var L=pnL();if(!L||!pnFile(L))return;var k=pnKey(L),T=PN.th[k]=PN.th[k]||{};if(PN.er===k)PN.er='';
  var on=function(){return document.getElementById('pn')&&PN.k!=='wd'&&PN.id&&k===pnKey(pnL());};
  rdLoad(L).then(function(doc){var first=!PN.n[k];PN.n[k]=doc.numPages;if(on()&&first)pnDraw();var c=Promise.resolve();for(var i=1;i<=doc.numPages;i++)(function(n){c=c.then(function(){if(T[n]||!on())return;return pnImg(doc,n,440,.82).then(function(u){T[n]=u;if(on())[].forEach.call(document.querySelectorAll('#pn [data-sl="'+n+'"]'),function(e){e.innerHTML='<img src="'+u+'" alt="">';});});});})(i);return c;})
   .catch(function(e){logErr('print '+k+': '+(e&&e.message||e));PN.er=k;if(on())pnDraw();});}
function pnGo(){if(PN.busy||!isPaid())return;var el=document.getElementById('wbprint'),kind=PN.k,L=kind==='wd'?null:pnL(),P=L?pnPick(L):[],say=function(x){PN.busy=x;var b=document.querySelector('#pn [data-pngo]');if(b){b.disabled=!!x;b.textContent=x||pnLab();}};
  say(lc('준비하는 중…','Preparando…'));var made;
  if(kind==='wd')made=Promise.resolve(wbPages(prWords()));
  else made=rdLoad(L).then(function(doc){var I=[],c=Promise.resolve();P.forEach(function(n,i){c=c.then(function(){return pnImg(doc,n,1654,.9).then(function(u){I.push('<img src="'+u+'" alt="">');say(lc('준비하는 중 '+(i+1)+' / '+P.length,'Preparando '+(i+1)+' / '+P.length));});});});
    return c.then(function(){return I.map(function(x){return '<section class="wbp prbp">'+x+'</section>';}).join('');});});
  made.then(function(h){say('');if(!h){toast(lc('고른 것이 없어요','Nada elegido'));return;}
    el.classList.toggle('lt',WB.ps==='lt');var ps=document.getElementById('wbps');if(!ps){ps=document.createElement('style');ps.id='wbps';document.head.appendChild(ps);}ps.textContent='@media print{@page{size:'+(WB.ps==='lt'?'letter':'A4')+';margin:0}}';el.innerHTML=h;
    var ims=[].slice.call(el.querySelectorAll('img')),left=ims.length,fired=false,go=function(){if(fired)return;fired=true;document.documentElement.classList.add('wbprinting');setTimeout(function(){window.print();},80);};
    if(!left)return go();var one=function(){if(--left<=0)go();};ims.forEach(function(im){if(im.complete)one();else{im.onload=one;im.onerror=one;}});setTimeout(go,8000);
  }).catch(function(e){say('');logErr('print go: '+(e&&e.message||e));toast(t('netErr'));});}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#pn button');if(!b||b.disabled)return;var d=b.dataset,y=window.scrollY;
  if(d.pngo!==undefined){if(wpOn())wpGo();else pnGo();return;}if(PN.busy)return;
  if(d.pnp){var k=pnKey(pnL()),o=PN.off[k]=PN.off[k]||{};if(o[d.pnp])delete o[d.pnp];else o[d.pnp]=1;}
  else if(d.pna!==undefined){var L=pnL(),k2=pnKey(L);if(pnPick(L).length){PN.off[k2]={};for(var i=1;i<=PN.n[k2];i++)PN.off[k2][i]=1;}else PN.off[k2]={};}
  else if(d.pn){PN.k=d.pn;PN.q=1;PN.mv='up';}else if(d.pni)PN.id=d.pni;else if(d.pnl){PN.lv=d.pnl;PN.id='';}else if(d.pnv){PR.wlv=d.pnv;PN.tp=0;PN.mg=null;PN.mv='up';}
  else if(d.pnmg!==undefined){PN.mg=d.pnmg===''?null:+d.pnmg;PN.tp=0;PN.mv=d.pnmg===''?'bak':'in';y=0;}
  else if(d.pns){PN.tp=+d.pns;PR.ws={};if(PR.wlv!=='MD')WBSET[PR.wlv][PN.tp][2].forEach(function(g){PR.ws[PR.wlv+':'+g]=1;});PN.q=2;PN.mv='in';y=0;}
  else if(d.pnq==='md'){mdLoad();}
  else if(d.pnq==='re'){WB.err='';WB.after=pnDraw;wbLoad();}else if(d.pnq){PN.q=+d.pnq;PN.mv='bak';/* 'bk'는 교재 표지 꾸밈과 이름이 겹쳐 화면이 좁아졌음(12/31) */y=0;}
  else if(d.pnz){WB.ps=d.pnz;try{localStorage.setItem('yl-wbps',d.pnz);}catch(x){}}
  else if(d.pnim){WB.ni=!+d.pnim;try{if(+d.pnim)localStorage.removeItem('yl-wbni');else localStorage.setItem('yl-wbni','1');}catch(x){}}
  else if(d.pny){WB.lay=d.pny;PN.q=3;PN.mv='in';y=0;}
  pnDraw();window.scrollTo(0,y);if(d.pn||d.pni||d.pnl||d.pnre!==undefined)pnLoad();});
/* 2026-12-24 율미: 강의실 AI가 살아 있게. 학생이 하는 일(재생 · 멈춤 · 반 · 끝 · 교재 넘김 · 인쇄 · 앱 · 전체 화면 · 오래 멈춤 · 목표 달성 · 오래 공부 · 늦은 밤)에
   맞춰 성격 4가지 말투로 한 줄씩 말해요. 말하기 전에 '•••' 0.65초. 같은 상황은 다시 말하기까지 쉬는 시간이 있고, 말과 말 사이는 9초 이상 띄워요. 문장 사전: claude/room-ai-lines-2026-12-24 */
var AIR={"enter":{"star":[["{n}강 시작해요! 편하게 따라와요","¡Empezamos la clase {n}! Sígueme con calma"],["오늘은 {n}강이에요. 같이 봐요","Hoy toca la clase {n}. La vemos juntos"],["준비됐어요? 재생을 눌러 봐요","¿Todo listo? Dale a reproducir"]],"bubble":[["퐁! {n}강 놀이 시작!","¡Pop! ¡Empieza el juego de la clase {n}!"],["{n}강 방울이 새로 떴어!","¡Apareció la burbuja de la clase {n}!"],["재생 누르면 퐁 시작이야!","¡Dale a play y arrancamos, pop!"]],"firefly":[["{n}강의 첫 별을 켜 볼까요","¿Encendemos la primera estrella de la clase {n}?"],["조용히 시작해요, {n}강이에요","Empecemos en calma: clase {n}"],["재생하면 새 별이 떠요","Al reproducir nace una estrella nueva"]],"ink":[["{n}강을 펼치시오","Abra la clase {n}"],["새 배움을 시작할 때요","Es hora de aprender algo nuevo"],["재생을 누르고 귀를 기울이시오","Pulse reproducir y escuche con atención"]]},"resume":{"star":[["{p}%까지 봤어요. 이어서 봐요","Vas en el {p}%. Sigamos"],["멈춘 곳부터 바로 이어져요","Seguimos justo donde paraste"],["{min}분이면 끝까지 볼 수 있어요","En {min} minutos la terminas"]],"bubble":[["{p}%까지 왔어! 마저 퐁 하자","¡Vas en el {p}%! Terminemos, pop"],["아까 그 장면부터 둥실 이어 가자","Sigamos desde esa escena, flota~"],["{min}분만 더 하면 방울 완성!","¡{min} minutos más y la burbuja se llena!"]],"firefly":[["별이 {p}%만큼 켜져 있어요","Tu estrella ya brilla al {p}%"],["멈춘 자리에 빛이 남아 있어요","Donde paraste aún queda luz"],["{min}분이면 별이 다 켜져요","En {min} minutos se enciende entera"]],"ink":[["{p}%까지 보았소. 이어 보시오","Ya vio el {p}%. Continúe"],["보던 대목부터 이어지오","Seguimos desde donde se quedó"],["{min}분이면 끝을 보겠소","En {min} minutos la termina"]]},"play":{"star":[["좋아요, 같이 들어요","Muy bien, escuchemos juntos"],["따라 말하면 더 잘 남아요","Si repites en voz alta, se te queda mejor"],["모르는 건 멈추고 다시 봐도 돼요","Si algo no queda claro, pausa y repite"]],"bubble":[["퐁! 시작이다~","¡Pop! ¡Arrancamos!"],["율미 쌤 말 따라 해 보자!","¡Repitamos lo que dice Yoolmi!"],["귀 쫑긋! 듣기 모드 둥실","¡Orejas atentas! Modo escuchar"]],"firefly":[["귀를 기울여요, 별이 켜지고 있어요","Escucha: la estrella se enciende"],["천천히 들어도 괜찮아요","Está bien escuchar despacio"],["소리 내어 따라 하면 더 밝아져요","Si repites en voz alta, brilla más"]],"ink":[["귀를 열고 들으시오","Abra los oídos y escuche"],["입으로 따라 읽으면 오래 남소","Repetir en voz alta ayuda a recordar"],["서두르지 말고 들으시오","Escuche sin prisa"]]},"pause":{"star":[["잠깐 쉬어요? 따라 써 봐도 좋아요","¿Una pausa? Buen momento para escribirlo"],["멈춘 곳은 제가 기억해 둘게요","Yo recuerdo dónde paraste"],["교재 같은 쪽을 펴 봐도 좋아요","Puedes abrir esta parte en el material"]],"bubble":[["잠깐 멈춤! 따라 해 볼 시간!","¡Pausa! ¡Hora de repetir!"],["여기 기억해 둘게, 퐁!","¡Aquí lo guardo, pop!"],["교재에 슥슥 써 볼래?","¿Lo escribimos en el material?"]],"firefly":[["잠시 숨을 골라요","Tomemos un respiro"],["멈춘 자리는 별이 지켜요","Una estrella guarda tu lugar"],["떠오른 글자를 한 번 써 봐요","Escribe la letra que recuerdas"]],"ink":[["잠시 쉬어 가도 좋소","Puede descansar un momento"],["멈춘 대목은 남겨 두었소","Guardé donde se quedó"],["들은 것을 한 번 써 보시오","Escriba una vez lo que escuchó"]]},"longpause":{"star":[["돌아오면 바로 이어 볼 수 있어요","Cuando vuelvas, sigues desde aquí"],["쉬는 것도 공부예요. 천천히 와요","Descansar también cuenta. Sin prisa"]],"bubble":[["어디 갔어~? 기다릴게!","¿Dónde estás~? ¡Te espero!"],["돌아오면 퐁 하고 이어 가자","Cuando vuelvas, seguimos, pop"]],"firefly":[["별은 그 자리에서 기다려요","La estrella te espera en su sitio"],["조용히 기다리고 있을게요","Te espero en silencio"]],"ink":[["돌아오면 이어 보시오","Cuando vuelva, continúe"],["쉬었다 가는 것도 법이오","Descansar también es de sabios"]]},"half":{"star":[["벌써 반이나 왔어요!","¡Ya vas por la mitad!"],["반 왔어요. 지금까지 아주 좋아요","Mitad del camino. Vas muy bien"]],"bubble":[["반 퐁! 절반 왔어!","¡Medio pop! ¡Ya vas por la mitad!"],["방울이 반쯤 찼어!","¡La burbuja ya está a la mitad!"]],"firefly":[["별의 반이 켜졌어요","Media estrella ya brilla"],["길의 반을 걸었어요","Ya caminaste la mitad"]],"ink":[["반을 왔소. 잘하고 있소","Va por la mitad. Lo hace bien"],["시작이 반이라더니, 벌써 반이오","Empezar es la mitad, y ya va por ella"]]},"near":{"star":[["거의 다 왔어요! 조금만 더","¡Ya casi! Un poquito más"],["끝까지 보면 {n}강 완료예요","Al terminar, completas la clase {n}"]],"bubble":[["거의 다 퐁! 조금만!","¡Ya casi, pop! ¡Un poquito!"],["곧 방울 터진다~","¡La burbuja está por reventar~!"]],"firefly":[["마지막 빛이 남았어요","Solo queda la última luz"],["별이 거의 다 켜졌어요","La estrella ya casi brilla entera"]],"ink":[["끝이 보이오","Ya se ve el final"],["마지막까지 정성을 다하시오","Ponga esmero hasta el final"]]},"ended":{"star":[["{n}강 끝! 정말 잘했어요","¡Clase {n} terminada! Lo hiciste muy bien"],["다 봤어요! 이제 {next}강이 열려요","¡La terminaste! Ya se abre la clase {next}"],["오늘 배운 걸 교재에 써 봐요","Escribe lo de hoy en el material"]],"bubble":[["퐁퐁! {n}강 클리어!","¡Pop pop! ¡Clase {n} superada!"],["다음 판 {next}강 열렸다!","¡Se abrió la clase {next}!"],["최고야! 하이파이브~","¡Eres lo máximo! ¡Choca esos cinco~!"]],"firefly":[["{n}강 별이 환하게 켜졌어요","La estrella de la clase {n} ya brilla"],["다음 별 {next}강이 기다려요","La clase {next} te espera"],["오늘 하늘이 한 칸 밝아졌어요","Hoy tu cielo se iluminó un poco más"]],"ink":[["{n}강을 마쳤소. 장하오","Terminó la clase {n}. Bien hecho"],["이제 {next}강을 펴도 좋소","Ya puede abrir la clase {next}"],["배운 것을 손으로 익히시오","Practique a mano lo aprendido"]]},"endedlast":{"star":[["모든 강의를 다 봤어요! 대단해요","¡Viste todas las clases! Increíble"],["이제 시험만 남았어요. 준비되면 가요","Solo falta el examen. Cuando quieras"]],"bubble":[["전부 퐁퐁퐁! 다 봤어!","¡Pop pop pop! ¡Las viste todas!"],["마지막 관문, 시험이 기다려!","¡Te espera el reto final: el examen!"]],"firefly":[["모든 별을 켰어요","Encendiste todas las estrellas"],["이제 별자리를 완성할 차례예요","Ahora toca completar la constelación"]],"ink":[["모든 강을 마쳤소","Terminó todas las clases"],["이제 시험으로 매듭을 지으시오","Ahora ciérrelo con el examen"]]},"rewatch":{"star":[["다시 보면 더 잘 들려요","Al volver a verla, se entiende mejor"],["복습, 아주 좋은 습관이에요","Repasar es un gran hábito"]],"bubble":[["다시 보기 퐁! 두 번째는 더 쉬워","¡Otra vez, pop! La segunda es más fácil"],["복습 방울 하나 더!","¡Una burbuja de repaso más!"]],"firefly":[["켜진 별을 다시 닦아요","Volvemos a pulir la estrella"],["두 번째 빛은 더 선명해요","La segunda luz es más clara"]],"ink":[["옛것을 익히는구려","Repasa lo aprendido, muy bien"],["다시 보면 새것이 보이오","Al repasar se descubre algo nuevo"]]},"bookflip":{"star":[["교재 보면서 같이 해요","Sigamos con el material"],["{pg}쪽이에요. 손으로 써 봐요","Página {pg}. Escríbela a mano"],["영상에서 들은 걸 찾아봐요","Busca lo que escuchaste en el video"]],"bubble":[["교재 펼쳤다! 슥슥 해 보자","¡Material abierto! A escribir"],["{pg}쪽 놀이 시작!","¡Juego de la página {pg}!"],["연필 준비됐어?","¿Tienes el lápiz listo?"]],"firefly":[["{pg}쪽에 별이 숨어 있어요","En la página {pg} se esconde una estrella"],["한 줄씩 천천히 따라 써요","Copia línea por línea, despacio"],["글자가 손끝에서 빛나요","Las letras brillan en tu mano"]],"ink":[["교재를 펴셨구려","Abrió el material, muy bien"],["{pg}쪽을 바르게 써 보시오","Escriba con cuidado la página {pg}"],["눈으로 보고 손으로 익히시오","Vea con los ojos, aprenda con la mano"]]},"booklast":{"star":[["교재 끝까지 봤어요! 멋져요","¡Llegaste al final del material! Genial"],["인쇄해서 써 보면 더 좋아요","Si lo imprimes y escribes, mejor aún"]],"bubble":[["교재 끝 퐁! 다 넘겼어!","¡Fin del material, pop!"],["인쇄해서 슥슥 할래?","¿Lo imprimimos y escribimos?"]],"firefly":[["마지막 쪽까지 왔어요","Llegaste a la última página"],["종이에 옮기면 더 오래 빛나요","En papel brilla por más tiempo"]],"ink":[["끝 쪽까지 보았소","Llegó a la última página"],["종이에 써야 내 것이 되오","Escrito en papel, se vuelve suyo"]]},"print":{"star":[["원하는 쪽만 골라 담아요","Elige solo las páginas que quieras"],["단어 카드도 같이 넣을 수 있어요","También puedes agregar tus palabras"]],"bubble":[["나만의 교재 만들기 퐁!","¡A crear tu propio cuaderno, pop!"],["단어도 쏙 넣자!","¡Metamos también las palabras!"]],"firefly":[["나만의 책을 엮어 봐요","Armemos tu propio libro"],["필요한 별만 골라 담아요","Elige solo las estrellas que necesites"]],"ink":[["필요한 장만 고르시오","Elija solo las páginas que necesite"],["단어도 함께 묶을 수 있소","También puede incluir palabras"]]},"printed":{"star":[["인쇄했으면 연필로 직접 써 봐요","Ya impreso, escríbelo con lápiz"],["다 쓰면 사진 찍어 두세요","Cuando termines, tómale una foto"]],"bubble":[["인쇄 퐁! 이제 슥슥 타임!","¡Impreso, pop! ¡A escribir!"],["종이 냄새 좋다~","¡Qué rico huele el papel~!"]],"firefly":[["종이 위에 별을 그려요","Dibujemos estrellas en el papel"],["천천히 한 장씩 써요","Escribe una hoja a la vez, sin prisa"]],"ink":[["종이가 준비되었소","El papel está listo"],["한 장씩 정성껏 쓰시오","Escriba cada hoja con esmero"]]},"app":{"star":[["앱에서 단어로 복습해요","Repasa con palabras en la app"],["10분이면 씨앗에 물을 줄 수 있어요","En 10 minutos riegas tu semilla"]],"bubble":[["앱 놀이터로 퐁!","¡A la app a jugar, pop!"],["단어 방울 터뜨리러 가자!","¡Vamos a reventar burbujas de palabras!"]],"firefly":[["앱 속 작은 하늘로 가요","Vamos al cielito de la app"],["단어 별을 모으러 가요","Vamos a juntar estrellas de palabras"]],"ink":[["앱에서 단어를 익히시오","Repase palabras en la app"],["씨앗에 물을 줄 때요","Es hora de regar la semilla"]]},"idle":{"star":[["여기 있어요? 이어서 할까요?","¿Sigues ahí? ¿Continuamos?"],["힘들면 5분만 쉬었다 해요","Si te cansas, descansa 5 minutos"]],"bubble":[["똑똑~ 나 여기 있어!","¡Toc toc~! ¡Aquí estoy!"],["심심해~ 같이 하자!","¡Me aburro~! ¡Hagámoslo juntos!"]],"firefly":[["별이 조용히 깜빡여요","La estrella parpadea en silencio"],["준비되면 다시 시작해요","Cuando quieras, seguimos"]],"ink":[["잠시 자리를 비웠구려","Parece que salió un momento"],["돌아오면 이어 하시오","Cuando vuelva, continúe"]]},"fs":{"star":[["집중 모드! 같이 해요","¡Modo concentración! Vamos juntos"],["다른 건 잠깐 잊어요","Olvida lo demás por un rato"]],"bubble":[["큰 화면 퐁! 집중이다","¡Pantalla grande, pop! A concentrarnos"],["몰입 모드 시작~","¡Empieza el modo inmersión~!"]],"firefly":[["고요한 화면이에요","Una pantalla tranquila"],["별만 보고 걸어요","Caminemos mirando solo la estrella"]],"ink":[["마음을 모으시오","Concéntrese"],["한 가지에 뜻을 두시오","Ponga la mente en una sola cosa"]]},"goal":{"star":[["오늘 목표 {goal}분 달성!","¡Meta de hoy cumplida: {goal} min!"],["오늘 몫 끝! 더 하면 덤이에요","¡Lo de hoy, listo! Lo demás es extra"]],"bubble":[["목표 퐁! 오늘 미션 클리어!","¡Meta, pop! ¡Misión de hoy superada!"],["{goal}분 채웠어! 최고!","¡Llenaste {goal} min! ¡Genial!"]],"firefly":[["오늘의 별을 다 켰어요","Encendiste las estrellas de hoy"],["{goal}분, 하늘이 가득 찼어요","{goal} min: el cielo está lleno"]],"ink":[["오늘 몫을 다 하였소","Cumplió lo de hoy"],["{goal}분을 채웠소. 장하오","Completó {goal} min. Bien hecho"]]},"long":{"star":[["45분 넘게 했어요! 물 한 잔 어때요?","¡Más de 45 min! ¿Un vaso de agua?"],["눈을 잠깐 쉬어 줘요","Descansa la vista un momento"]],"bubble":[["오래 했다! 기지개 쭉~","¡Llevas mucho! ¡A estirarse~!"],["물 마시고 오자, 퐁!","¡Ve por agua y volvemos, pop!"]],"firefly":[["오래 걸었어요. 잠시 쉬어요","Caminaste mucho. Descansa un poco"],["창밖 하늘도 한 번 봐요","Mira también el cielo por la ventana"]],"ink":[["오래 공부했소. 잠시 일어나시오","Lleva mucho tiempo estudiando. Levántese un momento"],["눈을 쉬게 하시오","Deje descansar los ojos"]]},"late":{"star":[["늦은 시간까지 대단해요. 짧게 해요","Qué esfuerzo a esta hora. Hagámoslo corto"],["오늘은 한 강만 보고 자요","Hoy una clase y a dormir"]],"bubble":[["밤 공부 퐁! 짧게 하고 자자","¡Estudio nocturno, pop! Corto y a dormir"],["졸리면 내일 또 하자~","Si tienes sueño, mañana seguimos~"]],"firefly":[["별이 가장 밝은 시간이에요","Es la hora en que más brillan las estrellas"],["조용한 밤, 짧게 걸어요","Noche tranquila: un paseo corto"]],"ink":[["밤이 깊었소. 짧게 하시오","La noche es profunda. Que sea breve"],["잠도 공부의 일부요","Dormir también es parte del estudio"]]},"novideo":{"star":[["{n}강 영상은 곧 올라와요. 교재 먼저 해요","El video de la clase {n} llega pronto. Empieza con el material"]],"bubble":[["영상은 곧 퐁 도착! 교재부터 놀자","¡El video llega pronto, pop! Empecemos con el material"]],"firefly":[["영상 별은 곧 떠요. 교재부터 봐요","La estrella del video sale pronto. Mira el material"]],"ink":[["영상은 곧 오오. 교재부터 펴시오","El video llegará pronto. Abra primero el material"]]},"done":{"star":[["{n}강 다시 보기예요. 편하게 봐요","Repaso de la clase {n}. Mírala con calma"],["{n}강은 다 봤어요. 다음은 {next}강이에요","Ya viste la clase {n}. Sigue la clase {next}"]],"bubble":[["{n}강 다시 퐁! 복습 놀이","¡Clase {n} otra vez, pop! A repasar"],["다음 판 {next}강도 열려 있어!","¡La clase {next} también está abierta!"]],"firefly":[["{n}강 별은 이미 빛나요","La estrella de la clase {n} ya brilla"],["다음 별 {next}강이 기다려요","La clase {next} te espera"]],"ink":[["{n}강은 이미 마쳤소","La clase {n} ya está terminada"],["{next}강을 펴도 좋소","Puede abrir la clase {next}"]]}};
var RAM={lid:null,cur:null,t:0,seen:{},last:{},ent:0,lastIn:Date.now(),playing:0,mk:{},iv:null};
function airKey(){return ((myAI()||{}).id||'ai_star').replace('ai_','');}
function airPick(sit){var A=(AIR[sit]||{})[airKey()]||(AIR[sit]||{}).star||[];if(!A.length)return null;var i=Math.floor(Math.random()*A.length);if(A.length>1&&RAM.last[sit]===i)i=(i+1)%A.length;RAM.last[sit]=i;return A[i][lang==='ko'?0:1];}
function airFill(x,V){return x.replace(/\{(\w+)\}/g,function(m,k){return V&&V[k]!=null?V[k]:'';});}
function raiSay(sit,V,o){o=o||{};var now=Date.now();if(!document.querySelector('.rai'))return;
  if(!o.force){if(now-RAM.t<(o.gap||9000))return;if(RAM.seen[sit]&&now-RAM.seen[sit]<(o.cool||120000))return;}
  var x=airPick(sit);if(!x)return;x=airFill(x,V);RAM.t=now;RAM.seen[sit]=now;RAM.cur=x;
  document.querySelectorAll('.rai').forEach(function(r){var b=r.querySelector('.rai-t b');if(!b)return;r.classList.add('think');
    setTimeout(function(){b.textContent=x;r.classList.remove('think');r.classList.add('said');setTimeout(function(){r.classList.remove('said');},600);},axReduce()?0:650);});}
function raiOnce(key){if(RAM.mk[key])return false;RAM.mk[key]=1;return true;}
function raiEnter(L){/* 방에 들어올 때 첫마디 (같은 강이면 그대로) */if(RAM.lid===L.id&&RAM.cur)return RAM.cur;
  RAM.lid=L.id;RAM.mk={};RAM.ent=Date.now();RAM.seen={};RAM.t=Date.now()-5000;
  var h=new Date().getHours(),q=pct(L),ls=lessonsOf(L.level),nx=ls.filter(function(x){return x.no===L.no+1;})[0],V={n:L.no,next:nx?nx.no:'',p:q,min:L.duration?Math.max(1,Math.round((L.duration-(L.seconds||0))/60)):(L.minutes||15)},sit;
  if(!L.video)sit='novideo';else if(h>=23||h<5)sit='late';else if(L.done)sit=nx?'done':'rewatch';else if(q>0)sit='resume';else sit='enter';
  var x=airPick(sit);RAM.cur=x?airFill(x,V):null;raiTick0();return RAM.cur;}
function raiTick0(){if(RAM.iv)return;RAM.iv=setInterval(function(){var L=byId(BD.id);if(!L||!document.getElementById('desk')||document.hidden)return;var now=Date.now();
  if(!RAM.playing&&now-RAM.lastIn>240000)raiSay('idle',{},{cool:900000});
  if(now-RAM.ent>45*60000&&raiOnce('long'))raiSay('long',{},{force:1});
  var pk=todayPick(),goal=dGoal()?(dGoal().v||null):pk?Math.max(5,Math.round(baseMin(L.level)*MULT[pk]/5)*5):null,k='yl-goalsaid-'+todayISO();
  if(goal&&Math.round(daySec(todayISO())/60)>=goal){var said=0;try{said=localStorage.getItem(k);}catch(e){}if(!said){try{localStorage.setItem(k,'1');}catch(e){}raiSay('goal',{goal:goal},{force:1});}}},20000);}
(function(){var tk=0,f=function(){var n=Date.now();if(n-tk<2000)return;tk=n;RAM.lastIn=n;};['pointerdown','keydown','wheel','pointermove','touchstart'].forEach(function(ev){document.addEventListener(ev,f,{passive:true,capture:true});});
  document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-dw="a"],[data-mt="a"]'))setTimeout(function(){raiSay('app',{},{cool:600000});},400);},true);})();
function raiVid(ev,L,s,d){var ls=lessonsOf(L.level),nx=ls.filter(function(x){return x.no===L.no+1;})[0],V={n:L.no,next:nx?nx.no:''};
  if(ev==='play'){RAM.playing=1;raiSay(L.done?'rewatch':'play',V,{cool:L.done?600000:240000});}
  else if(ev==='pause'){RAM.playing=0;var at=Date.now();RAM.pz=at;setTimeout(function(){if(!RAM.playing&&RAM.pz===at)raiSay('pause',V,{cool:300000});},6000);setTimeout(function(){if(!RAM.playing&&RAM.pz===at)raiSay('longpause',V,{cool:900000,gap:0});},180000);}
  else if(ev==='time'&&d>60&&!L.done){var r=s/d;if(r>=.5&&r<.6&&raiOnce('half'+L.id))raiSay('half',V,{force:1});else if(r>=.9&&r<.97&&raiOnce('near'+L.id))raiSay('near',V,{force:1});}
  else if(ev==='ended'){RAM.playing=0;if(raiOnce('end'+L.id))raiSay(nx?'ended':'endedlast',V,{force:1});}}
/* 강의실 AI 한 줄 (2026-12-23 율미 결정): 지금 진도 · 다 했으면 축하 · 다음 할 일. 누르면 오늘 할 일(웹 + 앱)이 펼쳐져요. 홈페이지 AI는 강의 · 교재 진도가 먼저, 다 끝나면 앱으로 */
var RA={open:false};
function rmAIMsg(L){var ko=lang==='ko',q=pct(L),lv=L.level,ls=lessonsOf(lv),nx=ls.filter(function(x){return x.no===L.no+1;})[0];
  var today=Math.round(daySec(todayISO())/60),pk=todayPick(),goal=dGoal()?(dGoal().v||null):pk?Math.max(5,Math.round(baseMin(lv)*MULT[pk]/5)*5):null,m,a='';
  if(!L.open)return {m:lc(lvName(lv)+'을 시작하면 진도를 같이 챙겨 줄게요.','Cuando empieces '+lvName(lv)+', te acompaño con tu avance.'),a:'<a class="lk" href="#/billing">'+t('buy')+' →</a>'};
  if(lvDone(lv)&&EXK[lv]&&!luCert(lv)){m=lc('강의를 모두 들었어요! 이제 '+exName(EXK[lv].kind)+'만 남았어요.','¡Terminaste todas las clases! Solo falta el examen.');a='<a class="lk" href="'+('#/exam/'+EXK[lv].kind)+'">'+lc('보러 가기','Ir')+' →</a>';}
  else if(!L.done&&L.video){m=q?lc(L.no+'강을 '+q+'%까지 봤어요. 이어서 볼까요?','Vas en '+q+'% de la clase '+L.no+'. ¿Seguimos?'):lc('오늘은 '+L.no+'강부터 시작해요.','Hoy empezamos con la clase '+L.no+'.');}
  else if(!L.done&&!L.pdf){m=lc(L.no+'강 강의와 교재는 곧 올라와요.','La clase '+L.no+' y su material llegan pronto.');}
  else if(!L.done){m=lc(L.no+'강 영상은 곧 올라와요. 먼저 교재를 풀어 볼까요?','El video de la clase '+L.no+' llega pronto. ¿Empezamos con el material?');}
  else if(nx){m=lc(L.no+'강을 다 봤어요! 다음은 '+nx.no+'강이에요.','¡Terminaste la clase '+L.no+'! Sigue la clase '+nx.no+'.');a='<a class="lk" href="#/lesson/'+nx.id+'">'+lc(nx.no+'강 보기',' Ver clase '+nx.no)+' →</a>';}
  else m=lc(L.no+'강을 다 봤어요!','¡Terminaste la clase '+L.no+'!');
  var g='';if(goal){g=today>=goal?lc('오늘 목표 '+goal+'분 달성! 앱에서 재밌게 복습해 볼까요?','¡Meta de hoy ('+goal+' min) cumplida! ¿Repasamos jugando en la app?'):lc('오늘 목표까지 '+(goal-today)+'분 남았어요.','Te faltan '+(goal-today)+' min para tu meta de hoy.');}
  else if(L.done&&!nx)g=lc('앱에서 재밌게 복습해 볼까요?','¿Repasamos jugando en la app?');
  return {m:m,g:g,a:a};}
function rmAI(L){var ai=myAI(),r=rmAIMsg(L),ko=lang==='ko';
  /* 2026-12-24: 영상이 있는 강은 AI 말투 사전(YLAIM) 첫 마디로 — 코치·홈과 같은 말투. 영상 준비 중 같은 안내는 그대로 */
  try{if(L.open&&!(lvDone(L.level)&&EXK[L.level]&&!luCert(L.level))){var y=raiEnter(L);if(y)r.m=y;}}catch(x){}
  var list='';if(RA.open){var A=appToday(),cl=L;list='<div class="rai-l"><b>'+lc('오늘 할 일','Para hoy')+'</b><ul>'+todoList(cl,todayPick()||'mid').map(function(x){return '<li>'+x.ic+'<span>'+esc(x.b)+'<small>'+esc(x.s)+'</small></span>'+x.a+'</li>';}).join('')+
    (A&&A.it&&A.it.length?'<li>'+img('tosuni-music','','tdi')+'<span>'+lc('앱 오늘 미션','Misión de hoy en la app')+'<small>'+(A.done?lc('다 했어요','listo'):lc('아직이에요','pendiente'))+'</small></span><a class="lk" href="#/app">'+lc('앱 열기','Abrir')+'</a></li>':'')+'</ul><a class="lk" href="#/ai">'+lc('목표 · 기록 자세히','Metas y registro')+' →</a></div>';}
  return '<div class="rai aitint'+(RA.open?' on':'')+'" style="'+aiBgCss(ai)+'"><button class="rai-b" data-rai="1" aria-expanded="'+RA.open+'">'+aiFace(ai,'rai-f')+'<span class="rai-t"><b>'+esc(r.m)+'</b>'+(r.g?'<small>'+esc(r.g)+'</small>':'')+'</span><i class="rai-c" aria-hidden="true"></i></button>'+(r.a?'<span class="rai-a">'+r.a+'</span>':'')+list+'</div>';}

