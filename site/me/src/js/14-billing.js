function pgRows(){var D=PAYC.d;if(!D)return '<p class="sm">'+lc('결제 내역을 불러오는 중…','Cargando tus pagos…')+'</p>';
  if(D.err)return '<p class="sm msgerr">'+lc('결제 내역을 지금 불러오지 못했어요. 결제는 그대로 안전해요.','Ahora no pudimos cargar tus pagos. Tus pagos están a salvo.')+' <button class="lk" data-act="pgretry">'+t('retry')+'</button></p>';
  var a=(D.buys||[]).concat(D.gifts||[]).sort(function(x,y){return new Date(y.at)-new Date(x.at);});
  if(!a.length)return '<p class="sm">'+lc('아직 결제 내역이 없어요','Aún no hay pagos')+'</p>';
  return '<ul class="pgl">'+a.map(function(p){
    var gv=p.kind==='gave_gift',gt=p.kind==='got_gift',days=payDays(p,D.buys),rf=p.status==='refunded',cx=p.status==='canceled';
    var name=(p.pack?lc('세 레벨 패키지','Los tres niveles'):esc(lvName(p.level)))+' '+lc(days+'일',days+' días')+(p.ext_days?' <span class="pgx">'+lc('+ 무료 '+p.ext_days+'일','+ '+p.ext_days+' gratis')+'</span>':'');
    var ttl=gv?lc('선물 · ','Regalo · ')+name+(p.to?' <span class="pgto">→ '+esc(p.to)+'</span>':''):gt?lc('선물 받음 · ','Regalo recibido · ')+name:name;
    var sub=bmDate(p.at)+(p.card?' · <span style="white-space:nowrap">'+esc(p.card)+'</span>':''); /* 2027-01-01 고양이: 'Visa / ···4242' 끊김(Galaxy S8+ · Fold 한국어) → 카드 이름과 번호는 한 덩어리 */
    var st=rf?lc('환불됨','Reembolsado'):cx?lc('끝남','Cerrado'):gv&&p.status==='waiting'?lc('받기 전','Sin abrir'):'';
    var can=!rf&&!cx&&!gt&&p.refund_until&&new Date(p.refund_until)>Date.now();
    var hm=hmIs(p),more='<div class="pgm">'+(gt?'<small class="sm">'+lc('선물로 받은 레벨이에요. 영수증과 환불은 선물한 사람에게 있어요.','Este nivel fue un regalo. El recibo y el reembolso los tiene quien te lo regaló.')+'</small>':hm?'<small class="sm">'+lc('영수증은 결제할 때 온 Hotmart 메일에 있어요','El recibo está en el correo de Hotmart')+'</small>':'<a class="lk" href="https://paddle.net" target="_blank" rel="noopener">'+lc('영수증 다시 받기','Pedir el recibo otra vez')+' (paddle.net) →</a>')+
      (can?'<a class="pgcan" href="'+(hm?'https://refund.hotmart.com':'https://paddle.net')+'" target="_blank" rel="noopener">'+lc('환불 신청','Pedir reembolso')+'<small>'+lc(fmtMD(p.refund_until)+'까지','Botón de arrepentimiento · hasta el '+fmtMD(p.refund_until))+'</small></a>'+(hm?'':'<small class="sm pgen">'+PGEN()+'</small>'):
        (gt?'':'<small class="sm">'+(rf?lc('환불이 끝났어요','Ya se reembolsó'):lc('환불 신청 기간(14일)이 지났어요. 결제 오류나 두 번 결제는 지금도 '+(hm?'Hotmart':'paddle.net')+'에서 신청할 수 있어요.','Pasó el plazo de 14 días. Si fue un error de cobro o un pago doble, aún puedes pedirlo en '+(hm?'Hotmart':'paddle.net')+'.'))+'</small>'))+'</div>';
    return '<li class="'+(rf||cx?'off':'')+'"><details><summary><span class="pgt"><b>'+ttl+'</b><small>'+sub+'</small></span><span class="pga"><b>'+(gt?'—':(p.amount==null?'':amtHtml(money(p.amount,p.currency))))+'</b>'+(st?'<em>'+st+'</em>':'')+'</span><i class="pgch" aria-hidden="true"></i></summary>'+more+'</details></li>';}).join('')+'</ul>'+
    '<p class="sm pgnote">'+lc('줄을 누르면 자세히 볼 수 있어요. 영수증은 결제할 때 온 Paddle 메일에도 있어요.','Toca un pago para ver los detalles. El recibo también está en el correo de Paddle.')+'</p>';}
/* 신청 화면(paddle.net)이 영어라 누를 단추를 미리 알려 줌 (12/31) */
function PGEN(){return lc('영어 화면이 열려요. ‘Look up my purchase’를 누르세요.','La página está en inglés: toca «Look up my purchase».');}
/* 2026-12-31: 산 적이 있는데 지금은 닫힌 학생(환불 등). my_space는 이용 중인 것만 주므로 결제 확인 기록(ONB.ready)으로 앎 → 처음 온 학생처럼 묻지 않고, 결제 내역을 계속 보여 줌 */
function wasPaid(){return !!(S&&!S.admin&&!isPaid()&&ONB&&ONB.ready);}
function pgPast(){if(!wasPaid()||lastEnded())return '';pgLoad();var a=PAYC.d&&PAYC.d.buys||[],r=a.filter(function(p){return p.status==='refunded';}).sort(function(x,y){return new Date(y.at)-new Date(x.at);})[0];
  if(PAYC.d&&!PAYC.d.err&&!a.length)return '';
  return (r?'<p class="li3n pgrf"><b>'+esc(lc(lvName(r.level)+' 환불이 끝났어요','Reembolsamos '+lvName(r.level)))+'</b>'+lc('그래서 강의와 앱이 닫혔어요. 다시 배우고 싶으면 언제든 결제할 수 있어요.','Por eso se cerraron tus clases y la app. Puedes volver cuando quieras.')+'</p>':'');}
function pgPastList(){if(!wasPaid()&&!lastEnded())return '';pgLoad();return (PAYC.d&&!PAYC.d.err&&!(PAYC.d.buys||[]).length)?'':'<section class="pgpast"><h2 class="hand">'+lc('결제 내역','Mis pagos')+'</h2>'+pgRows()+'</section>';}
function pgLevels(){var m=mine(),own=function(l){return m.filter(function(p){return p.level===l;})[0];},ORD=['LH','SS','GE'],la=lvLeft('ALL');
  var top=Math.max.apply(null,m.map(function(p){return ORD.indexOf(p.level);}).concat([0]));
  return '<p class="sm pgnote">'+lc('레벨마다 결제한 날부터 따로 시작해요. 지금 레벨은 원래 끝나는 날까지 볼 수 있어요.','Cada nivel empieza el día que lo pagas. Tu nivel actual sigue abierto hasta su fecha.')+'</p><div class="pb-rows pglv">'+
  /* 먼저 끝난 아래 레벨은 다시 살 수 있게 (2026-12-28 레벨마다 따로 끝남) */ORD.filter(function(l,i){return i>=top||(S.purchases||[]).some(function(p){return p.level===l&&(!p.active||daysUp(p.ends_at)<=7);});}).map(function(l){var o=own(l),ed=!o&&(S.purchases||[]).some(function(p){return p.level===l;}),ok=canBuy(l)||!!o,k=ok?null:pbLock(l),dd=PDAY[l],lf=lvLeft(l);
    var side=LVOFF[l]?'<span class="pb-soon">'+lc('곧 열려요','Muy pronto')+'</span>':ok?'<button class="pgbuy" data-buy="'+l+'">'+lc('결제하기','Pagar')+'</button>':'<span class="pb-lk">'+PBI.lock+'</span>';
    var sm=o?lc('이용 중이에요','Lo tienes activo'):ed&&ok&&!lf?lc('끝났어요','Terminó'):k?esc(k.t)+(k.a?' · '+k.a:''):lf?lc('남은 날과 더해 '+(lf+dd)+'일','En total '+(lf+dd)+' días'):t('what'+l);
    return '<div class="pb-row'+(ok?'':' off')+'">'+lvIcon(l,'pb-ri')+'<div class="pb-rt"><b>'+esc(lvName(l))+'</b><span><span data-amt="'+l+'">'+priceHtml(l)+'</span> · '+lc(dd+'일',dd+' días')+'</span><small>'+sm+'</small>'+(l==='GE'&&!o?lvMid():'')+'</div>'+side+(ok?'<p class="buymsg" id="buy-'+l+'" role="status" hidden></p>':'')+'</div>';}).join('')+(!PACKON?'':'<div class="pb-row"><span class="pb-ri3">'+lvIcon('LH','')+lvIcon('SS','')+lvIcon('GE','')+'</span><div class="pb-rt"><b>'+lc('세 레벨 한꺼번에','Los tres niveles')+'</b><span><span data-amt="ALL">'+priceHtml('ALL')+'</span> · '+lc(PDAY.ALL+'일',PDAY.ALL+' días')+'</span><small>'+(la?lc('남은 날과 더해 '+(la+PDAY.ALL)+'일','En total '+(la+PDAY.ALL)+' días'):'')+'</small></div>'+(payOpen('ALL')?'<button class="pgbuy" data-buy="ALL">'+lc('결제하기','Pagar')+'</button>':'')+'<p class="buymsg" id="buy-ALL" role="status" hidden></p></div>')+'</div>'+termsLine();}
function vBillPaid(){var m=mine(),ts=S.test;pgLoad();payLocal();
  var tb=[['pay',lc('결제 내역','Pagos')],['lv',lc('레벨 결제','Niveles')]].concat(GIFTON?[['gift',lc('선물하기','Regalar')]]:[]);
  if(!tb.some(function(x){return x[0]===PG.tab;}))PG.tab='pay';
  var h='<h1 class="hi hand">'+t('billing')+'</h1>'+pgPasses(m)+
    '<div class="pgtabs" role="tablist">'+tb.map(function(x){return '<button role="tab" data-act="pgt" data-t="'+x[0]+'" aria-selected="'+(PG.tab===x[0])+'">'+x[1]+'</button>';}).join('')+'</div><div class="pgbody">';
  if(PG.tab==='pay')h+=pgRows();
  else if(PG.tab==='lv')h+=pgLevels()+'<p class="sm pb-tl">'+(ts?t('testWas',{l:esc(lvName(ts.level))})+' <a class="lk" href="#/test" data-tr="1">'+t('testAgain')+' →</a>':lc('한글을 이미 잘 읽나요?','¿Ya lees hangul muy bien?')+' <a class="lk" href="#/test" data-tr="1">'+t('testGo')+' →</a>')+'</p>';
  else h+=giftBox().replace('<h2 class="st">'+t('giftT')+'</h2>','');
  h+='</div><details class="pb-help"><summary>'+lc('결제가 안 될 때 · 세금','Si el pago no funciona · impuestos')+'<i class="pgch" aria-hidden="true"></i></summary><p class="sm">'+t('payHelp')+' <a class="lk" href="#/help">'+t('help')+' →</a></p><p class="sm">'+t('taxNote')+'</p><p class="sm">'+t('refund')+'</p></details>'+legal();
  return shell('billing',h);}
/* 2026-12-26 사장님: 결제 전 = 레벨 안내(#/billing) → 레벨 고르기(#/pick, 시안 2) · 레벨 테스트를 보면 추천 레벨과 받는 것 안내.
   테스트를 안 보면 씨앗만, 테스트에서 새싹 기준이 나오면 새싹, 꽃잎은 새싹 시험 합격으로만. 세 레벨 묶음(ALL)는 누구나 */
var BP={sel:null},LVW={LH:['한글을 읽고 써요','Lee y escribe'],SS:['한국어로 말해요','Habla en coreano'],GE:['문장을 길게 말해요','Arma frases largas'],ALL:['세 레벨 한꺼번에','Los tres juntos']};
function kstDay(d){return new Date(new Date(d).getTime()+32400000).toISOString().slice(0,10);}
function tdone(){return !S.admin&&!!(S.test&&S.test.at&&kstDay(S.test.at)===kstDay(Date.now()));}
function lvRec(){var le=lastEnded();if(S.test&&S.test.best==='SS'&&canBuy('SS')&&!(le&&le.level==='GE'))return 'SS';if(le&&canBuy(le.level))return le.level;return S.test?'LH':null;}
/* 2026-12-28 13:58 사장님: 레벨마다 산 날부터 씨앗 30일 · 새싹 60일 · 꽃잎 60일, 다음 레벨에 남은 날을 더하지 않음. 이용 중인 같은 레벨을 다시 살 때만 그 남은 날에 이어짐 (서버 pay_base_v2와 같은 셈) */
function lvLeft(l){var a=mine().filter(function(p){return p.pack||p.level===l;}).map(function(p){return daysTo(p.ends_at);}).filter(function(d){return d<3650;});return a.length?Math.max.apply(null,a):0;}
/* 2026-12-26 15:35 사장님 '가독성' → 토론 뒤: 글자 16px 이상, 한 레벨에 한 줄 설명, 화면마다 할 일 하나, 가격과 버튼이 첫 화면에 */
function amtNum(s){var m=String(s).match(/\d[\d.,\u00a0\u202f' ]*\d|\d/);if(!m)return null;var d=/[.,]\d\d$/.test(m[0])?2:0;return {v:+m[0].replace(/\D/g,'')/(d?100:1),d:d,k:m[0],c:d?m[0].slice(-3,-2):''};}
function amtLike(s,v){var a=amtNum(s),x=v.toFixed(a.d).split('.'),g=(a.k.match(/\d([.,\u00a0\u202f' ])\d{3}/)||[])[1]||(a.c===','?'.':',');return String(s).replace(a.k,x[0].replace(/\B(?=(\d{3})+$)/g,g)+(a.d?a.c+x[1]:''));}
function lvSave(){try{var g=function(l){return LOC[l]||'US$'+PRICE[l];},n=['LH','SS','GE','ALL'].map(function(l){return amtNum(g(l));});if(n.some(function(x){return !x||x.d!==n[0].d;})||!!LOC.ALL!==!!LOC.LH)return null;
  var sum=n[0].v+n[1].v+n[2].v,off=sum-n[3].v;return off>0?{sum:amtLike(g('ALL'),sum),off:amtLike(g('ALL'),off)}:null;}catch(e){return null;}}
var LV3=function(){return '<span class="l3">'+lvIcon('LH','')+lvIcon('SS','')+lvIcon('GE','')+'</span>';};
/* 15:50 사장님 "글자가 너무 많아, AI 같지 않게": 설명 줄 없이 그림 · 숫자만. 환불 · 세금은 '결제 도움말' 안에 */
/* 16:00 사장님: 강의 · 교재 · 앱은 실사로(책상 사진 rd-*.webp, 만드는 법 art/real-desk). 강의는 '4강 × 50분'처럼 */
/* 2026-12-31 11:08 사장님 "글이 너무 많은 느낌": 받는 것 세 가지는 그림(강의 = 재생 아이콘 11:10 사장님 · 그 레벨 교재 표지 · 앱 로고)과 짧은 말 하나씩. 길이 · 앱 범위는 '자세히 보기'에 있음 */
function lvGets(s){var n=s==='ALL'?S.lessons.length:lessonsOf(s).length,k=0,it=function(g,a,c){return '<li'+(k++===LSP.i?' class="on"':'')+'><span class="lp-i'+(c||'')+'">'+g+'</span><b>'+a+'</b></li>';};
  return '<ul class="lp-l">'+it('<svg viewBox="0 0 66 66" aria-hidden="true" style="background:'+(LV[s]||LV.LH).c+'"><rect x="13" y="17" width="40" height="28" rx="6"/><path class="f" d="M29 25.500v11l9-5.500z"/><path d="M25 52h16"/></svg>',lc('강의 '+n+'개',n+' clases'),' v')+it(img('book-'+(s==='ALL'?'LH':s)+'-cover','',''),lc('교재 '+n+'권',n+' libros'))+it(img('app-ic','',''),lc('앱','App'),' a')+'</ul><div class="lp-c">'+lvSay(s).map(function(x,i){return '<p'+(i===LSP.i?' class="on"':'')+'>'+x+'</p>';}).join('')+'</div>';}
/* 2026-12-31 11:24 사장님: 휴대폰에서는 그림이 하나씩 부드럽게 커지고 그 아래 말이 같이 바뀜(3.6초씩). 그림을 누르면 거기서 멈춤. 움직임을 줄인 폰은 누를 때만. 글은 사실만(조각 · 형광펜과 메모 · 인쇄 · 식물) */
var LSP={i:0,t:0,stop:false};
function lvSay(s){return [
  s==='LH'?lc('모두 약 2시간이에요.<br>하루 10분씩 나눠 봐도 돼요.','Son unas 2 horas en total.<br>Puedes ver 10 minutos al día.'):lc('율미가 차근차근 알려 줘요.<br>짧은 조각이라 조금씩 볼 수 있어요.','Yoolmi te enseña paso a paso.<br>Cada clase viene en partes cortas.'),/* 씨앗 4강 35 · 26 · 32 · 26분 = 119분 */
  lc('강의와 같은 순서로 나와요.<br>칠하고, 적고, 인쇄해서 써요.','Siguen el orden de las clases.<br>Subraya, anota o imprime.'),
  s==='LH'?lc('배운 글자를 게임으로 연습해요.<br>배울수록 내 식물이 자라요.','Practica las letras con juegos.<br>Tu planta crece mientras aprendes.'):lc('배운 말을 게임으로 연습해요.<br>배울수록 내 식물이 자라요.','Practica lo que aprendes con juegos.<br>Tu planta crece mientras aprendes.')];}
function lvSpin(i){LSP.i=i;LSP.t=Date.now();[].forEach.call(document.querySelectorAll('.lp-l li,.lp-c p'),function(e){var p=e.parentNode;e.classList.toggle('on',[].indexOf.call(p.children,e)===i);});}
setInterval(function(){var u=document.querySelector('.lp-l');if(!u){LSP.i=0;LSP.t=0;LSP.stop=false;return;}
  if(LSP.stop||document.hidden||!matchMedia('(max-width:760px) and (prefers-reduced-motion:no-preference)').matches)return;
  var r=u.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
  if(!LSP.t)LSP.t=Date.now();else if(Date.now()-LSP.t>=3600)lvSpin((LSP.i+1)%3);},200);
document.addEventListener('click',function(e){var l=e.target.closest&&e.target.closest('.lp-l li');if(l&&matchMedia('(max-width:760px)').matches){LSP.stop=true;lvSpin([].indexOf.call(l.parentNode.children,l));}});
/* 16:47 사장님: 받는 것과 안 받는 것을 분명히(나중에 딴 말이 없게). 펼쳐 보는 '자세히 보기'. 규칙이 바뀌면 여기 · 약관 · 질문하기를 같이 고치기 */
/* 12/31 14:54 사장님: 꽃잎에서만 주는 중급 단어장을 결제 화면에도 한 줄. 온보딩(js/33 wlMid)과 같은 말 · 같은 수 */
function lvMid(){return '<p class="lp-v"><small>'+lc('꽃잎에서만','Solo en Pétalo')+'</small><b>'+lc('중급 단어장','Vocabulario intermedio')+'</b> <span>'+lc('5,700개 넘는 단어','Más de 5700 palabras')+'</span></p>';}
function lvMore(s){var all=s==='ALL',top=all?'GE':s,li=function(h,b){return '<div><dt>'+h+'</dt><dd>'+b+'</dd></div>';},
  ls=function(l){return '<ol>'+lessonsOf(l).map(function(x){return '<li>'+esc(title(x))+'</li>';}).join('')+'</ol>';};
  return '<details class="lp-d"'+(BP.more?' open':'')+'><summary data-act="bpmore">'+lc('자세히 보기','Ver detalles')+'<i class="pgch" aria-hidden="true"></i></summary><dl>'+
    li(lc('강의','Clases'),lc('녹화 영상이에요. '+(s==='LH'?'하나에 약 30분이고, ':'')+'기간 안에는 몇 번이든 볼 수 있어요. 라이브 수업은 없어요.','Son videos grabados'+(s==='LH'?' de unos 30 minutos':'')+'. Puedes verlos las veces que quieras durante tu acceso. No hay clases en vivo.')+
      (all?['LH','SS','GE'].map(function(l){return '<b>'+esc(lvName(l))+'</b>'+ls(l);}).join(''):ls(s)))+
    li(lc('교재','Material'),lc('화면으로 보고, 필요한 쪽은 바로 인쇄해요. 파일로 내려받을 수는 없고, 종이책은 보내지 않아요.','Lo ves en pantalla e imprimes las páginas que quieras. No se descarga como archivo ni enviamos libros impresos.'))+
    (top==='GE'?li(lc('중급 단어장','Vocabulario intermedio'),lc('꽃잎 학생에게만 드려요. 5,700개 넘는 단어를 주제별로 골라 따라 쓰기 · 카드 · 시험지로 뽑아요. 컴퓨터에서는 인쇄, 휴대폰에서는 PDF로 저장해요. 그림은 없어요.','Solo para estudiantes de Pétalo. Más de 5700 palabras por temas, en hojas de escritura, tarjetas o pruebas. Las imprimes en la computadora o las guardas en PDF en el celular. No lleva dibujos.')):'')+
    li(lc('형광펜과 메모','Marcas y notas'),lc('교재에 칠하고 적은 것은 저절로 저장돼요. 이용 기간이 끝나도 3개월 동안 보관하고, 그 안에 다시 결제하면 그대로 보여요.','Lo que marcas y escribes en el material se guarda solo. Al terminar tu acceso lo guardamos 3 meses; si vuelves a pagar en ese plazo, estará ahí.'))+
    li(lc('앱','App'),s==='LH'?lc('씨앗 레벨까지 열려요.','Se abre hasta el nivel Semilla.'):lc('처음 산 레벨부터 시작해서 '+lvName(top)+'까지 열려요.','Empiezas en el primer nivel que compras y se abre hasta '+lvName(top)+'.'))+
    li(lc('기간','Acceso'),lc('결제한 날부터 '+PDAY[s]+'일이에요. 끝나면 강의와 앱이 닫혀요.',PDAY[s]+' días desde el pago. Al terminar, se cierran las clases y la app.')+(all?'':' '+lc('끝나기 7일 전부터 강의와 교재를 무료로 '+extN(s)+'일, 한 번 늘릴 수 있어요. 앱은 늘어나지 않아요.','Desde 7 días antes puedes sumar una vez '+extN(s)+' días gratis de clases y material. La app no se extiende.'))+(lvLeft(s)?' '+lc('이용 중인 같은 레벨을 다시 사면 끝나는 날 뒤로 이어져요.','Si ya lo tienes, los días siguen después de tu fecha final.'):'')+(all?'':' '+lc('기간은 레벨마다 따로 세고, 다른 레벨의 남은 날은 더해지지 않아요.','Cada nivel cuenta por separado y los días que te quedan de otro nivel no se suman.')))+
    (all?li(lc('다음 레벨','Siguiente nivel'),lc('새싹과 꽃잎 강의는 앞 레벨 시험에 합격하면 열려요.','Las clases de Brote y Pétalo se abren al aprobar el examen del nivel anterior.')):
      s==='GE'?'':li(lc('다음 레벨','Siguiente nivel'),lc((s==='LH'?'새싹':'꽃잎')+'은 들어 있지 않아요. 시험에 합격한 뒤 따로 사요.',(s==='LH'?'Brote':'Pétalo')+' no está incluido. Se compra aparte al aprobar el examen.')))+
    li(lc('계정','Cuenta'),lc('한 사람만 쓸 수 있어요.','Es para una sola persona.'))+'</dl></details>';}
/* 16:53 사장님: 결제할 때 약관 동의 기록(서버 pay_consents). 약관을 고치면 이 날짜도 같이 바꾸기. 동의 문장은 결제 버튼이 있는 곳마다 보여야 함 */
var TERMSV='2027-01-01';
function termsLine(){return '<p class="lp-n lp-e">'+lc('결제하면 <a class="lk" href="/terms">이용약관</a>과 <a class="lk" href="/terms#ko-4">환불 정책</a>에 동의하는 거예요. 만 18세 미만이면 보호자가 결제해요.','Al pagar aceptas los <a class="lk" href="/terms#es">términos</a> y la <span style="white-space:nowrap"><a class="lk" href="/terms#es-4">política de reembolso</a>.</span> Si tienes menos de 18 años, paga tu madre, padre o tutor.')+'</p>';}
/* 2026-12-27 출시 감사: 결제가 아직 안 열렸으면(서버 pay_checkout_config가 비어 있음) 누를 수 없는 '결제하기' 대신 먼저 알려 줘요. 결제가 열리면 저절로 버튼이 나와요 */
function payOpen(l){var c=PAY.cfg;if(LVOFF[l]||l==='ALL'&&!PACKON)return false;return DEMO?!/[?&]shut=1/.test(location.search):!c||!!(c.token&&c.prices&&c.prices[l])||hmOn(l);}
/* 2026-12-30 23:53 사장님: 실제 결제가 아직 안 이어졌어도 '결제하기'는 보이고, 누르면 여는 날을 알려 줌(#buy-레벨 자리) */
function paySoon(l){return kstISO()<'2027-01-01'&&l==='LH'?esc(lc('씨앗은 1월 1일에 열려요. 그날 다시 와서 결제해 주세요.','Semilla abre el 1 de enero. Vuelve ese día para pagar.')):esc(t('buySoon'))+' <a class="lk" href="#/help">'+t('help')+' →</a>';}
function lvSoon(s){return '<p class="lp-n lp-soon">'+lc(lvName(s)+'은 곧 열려요','Muy pronto abrimos '+lvName(s))+'</p>';}
/* 2026-12-31 11:40 사장님: 결제 직전에 망설이는 것(저절로 또 결제되나)은 버튼 바로 아래, 내는 방법은 맨 아래 한 줄. 환불은 여기 적지 않음(12/31 16:51 사장님: 환불 정책에만) */
function lvSure(){var ck='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  return '<ul class="lp-k"><li>'+ck+'<span>'+lc('한 번만 결제해요. 저절로 다시 결제되지 않아요.','Un solo pago, sin renovación automática.')+'</span></li>'+(arTz()?'<li>'+ck+'<span>'+lc('아르헨티나: 강의를 봤어도 결제한 날부터 10일 안에는 취소할 수 있어요.','Argentina: tienes 10 días corridos para arrepentirte, aunque ya hayas visto clases.')+'</span></li>':'')+'</ul>';}
/* 2026-12-31 11:55 사장님: 아르헨티나 학생에게는 약관 5번의 10일 철회를 결제 버튼 바로 아래에서도 알림(기기 시간대로 앎). 보기 &ar=1 */
function arTz(){if(DEMO&&/[?&]ar=1/.test(location.search))return true;try{return /^America\/(Argentina\/|Buenos_Aires|Catamarca|Cordoba|Jujuy|Mendoza|Rosario)/.test(Intl.DateTimeFormat().resolvedOptions().timeZone||'');}catch(e){return false;}}
function lvWays(){return '<p class="lp-n lp-y">'+lc('카드 · PayPal · Apple Pay · Google Pay<br>결제는 Paddle이 안전하게 처리해요','Tarjeta · PayPal · Apple Pay · Google Pay<br>Paddle procesa tu pago de forma segura')+'</p>';}
function lvBuy(s){if(LVOFF[s])return lvSoon(s);var hd=payHeld(s);if(hd&&!PAY.poll)setTimeout(function(){if(document.getElementById('buy-'+s)&&!PAY.poll){PAY.t0=PAY.t0||1;payWatch(s);}},0);return '<button class="pill lp-go" data-buy="'+s+'"'+(hd?' disabled':'')+'>'+lc('결제하기','Pagar')+'</button><p class="buymsg" id="buy-'+s+'" role="status"'+(hmPend(s)?'>'+hmWaitT():' hidden>')+'</p>'+lvSure()+'<p class="lp-n lp-e">'+esc(S.email||'')+' <button class="lk" data-act="swacct">'+lc('계정 바꾸기','Cambiar cuenta')+'</button></p>'+termsLine()+lvWays();}
function lvHead(s){var sv=s==='ALL'&&lvSave(),lf=lvLeft(s);return '<div class="lp-w"><h2>'+lc(LVW[s][0],LVW[s][1])+'<small>'+(lf?lc(lf+'일 + '+PDAY[s]+'일',lf+' + '+PDAY[s]+' días'):lc(PDAY[s]+'일 동안',PDAY[s]+' días'))+'</small></h2><div class="lp-pr">'+(sv?'<s>'+esc(sv.sum)+'</s>':'')+'<b class="lp-p" data-amt="'+s+'">'+priceHtml(s,1)+'</b></div></div>';}
function lvPanel(rec){var s=BP.sel||(LVOFF[rec]?'LH':rec)||'LH',ok=canBuy(s);/* 추천 레벨이 아직 닫혀 있으면 살 수 있는 씨앗부터 보임(12/31) */
  var tab=function(l){return '<button role="tab" data-act="bp" data-l="'+l+'" aria-selected="'+(l===s)+'">'+(l===rec&&!LVOFF[l]?'<em>'+lc('추천','Para ti')+'</em>':'')+(l==='ALL'?LV3():lvIcon(l,''))+'<span>'+(l==='ALL'?lc('한꺼번에','Los tres'):esc(lvName(l)))+'</span></button>';};
  return '<section class="lp lp-'+s+(BP.mv?' mv':'')+'">'+
    '<div class="lp-t" role="tablist">'+LVS.map(tab).join('')+'</div><div class="lp-b">'+lvHead(s)+(s==='GE'?lvMid():'')+lvGets(s)+lvMore(s)+(s==='ALL'?'<p class="lp-n">'+lc('새싹과 꽃잎은 시험에 합격하면 열려요','Brote y Pétalo se abren al aprobar cada examen')+'</p>':'')+(ok||LVOFF[s]?lvBuy(s):lvLocked(s))+'</div></section>';}
function lvLocked(l){var ge=l==='GE',td=tdone();
  return '<p class="lp-n">'+(ge?lc('새싹 시험에 합격하면 살 수 있어요','Se abre al aprobar el examen de Brote'):td?lc('테스트는 내일 다시 볼 수 있어요','Puedes repetir el test mañana'):lc('레벨 테스트에 합격하면 살 수 있어요','Se abre al aprobar el test de nivel'))+'</p>'+
    (ge?(mine().some(function(p){return p.level==='SS';})?'<a class="pill lp-go" href="#/exam/SS_UP">'+lc('시험 보기','Hacer el examen')+'</a>':''):td?'':'<a class="pill lp-go" href="#/test" data-tr="1">'+lc('레벨 테스트','Test de nivel')+'</a>');}
function lvIntro(){var row=function(l){return '<li><button data-act="bpgo" data-l="'+l+'">'+(l==='ALL'?LV3():lvIcon(l,''))+'<span><b>'+(l==='ALL'?lc('한꺼번에','Los tres'):esc(lvName(l)))+'</b>'+(l==='ALL'?'':'<small>'+lc(LVW[l][0],LVW[l][1])+(LVOFF[l]?' · '+lc('곧 열려요','Muy pronto'):'')+'</small>')+'</span><b class="li3p" data-amt="'+l+'">'+priceHtml(l)+'</b></button></li>';};
  return '<h1 class="hi hand lvh1">'+lc('씨앗에서 꽃잎까지','De Semilla a Pétalo')+'</h1><div class="li-w"><ol class="li3">'+LVS.map(row).join('')+'</ol>'+
    '<div class="li-q"><h2 class="li3q hand">'+lc('한글, 읽을 수 있어요?','¿Ya lees hangul?')+'</h2><div class="li3b"><button class="pill" data-act="bpgo" data-l="LH">'+lc('처음이에요','No, empiezo de cero')+'</button><a class="pill ghost" href="#/test" data-tr="1">'+lc('읽을 수 있어요','Sí, ya leo')+'</a></div>'+
    '<p class="li3a"><a class="lk" href="#/lesson/LH-1">'+lc('첫 강의 7분 무료로 보기','Ver 7 min de la clase 1 gratis')+'</a></p></div></div>';}
function lvFoot(gift){return '<div class="lvft"><details class="pb-help"><summary>'+lc('결제 도움말','Ayuda con el pago')+'<i class="pgch" aria-hidden="true"></i></summary><p>'+t('refund')+'</p><p>'+t('taxNote')+'</p><p>'+t('payHelp')+' <a class="lk" href="#/help">'+t('help')+' →</a></p>'+legal()+'</details>'+
  (gift&&GIFTON?'<details class="pb-help"'+(GF.done||GF.to?' open':'')+'><summary>'+t('giftT')+'</summary>'+giftBox().replace('<h2 class="st">'+t('giftT')+'</h2>','')+'</details>':'')+'</div>';}
function vPick(){if(mine().length)return vBillPaid();payLocal();var le=lastEnded();
  return shell('billing','<h1 class="hi hand lvh1">'+lc('어디서 시작할까요?','¿Por dónde empiezas?')+'</h1>'+(le?'<p class="li3n"><b>'+esc(endedT(le))+'</b>'+endedP()+'</p>':pgPast()||lvRecOff())+lvPanel(lvRec())+pgPastList()+lvFoot(1));}
/* 추천 레벨이 아직 안 열렸으면 배지 대신 까닭을 한 번 말함 (12/31) */
function lvRecOff(){var r=lvRec();return r&&LVOFF[r]?'<p class="li3n"><b>'+esc(lc('레벨 테스트 결과는 '+lvName(r)+'이에요','Tu test dice: '+lvName(r)))+'</b>'+esc(lc(lvName(r)+'은 곧 열려요. 기다리는 동안 씨앗으로 발음을 다져도 좋아요.',lvName(r)+' abre muy pronto. Mientras tanto, Semilla te sirve para afinar la pronunciación.'))+'</p>':'';}
function vBilling(){
  if(mine().length)return vBillPaid();
  payLocal();
  if((S.test||lastEnded()||wasPaid())&&!/levels/.test(location.hash))return vPick();
  return shell('billing',lvIntro()+lvFoot(1));
}
