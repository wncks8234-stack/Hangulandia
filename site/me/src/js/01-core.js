var SB='https://ycjnjjcmnxwsgclllzch.supabase.co';
var KEY='__PUBKEY__';
var AUTH='yl-auth', LANGK='yoolmi-web-lang';
var DEMO=/[?&]demo=1/.test(location.search);
/* 2026-12-23 율미 결정: 학생 나라 돈 · 그 나라 세금 방식(Paddle tax_mode=location). 기준 세금 포함 씨앗 5달러 30일, 새싹 10달러 · 꽃잎 20달러(할인 없음, 17:12 사장님) 60일, 정가 10 · 20 · 20달러(16:56 사장님), 멕시코 100 · 200페소(2026-12-30 09:58 사장님).
   화면은 Paddle.PricePreview로 학생 나라 가격(LOC)을 보여 주고, 안 되면 서버 pay_prices의 달러 값을 써요. */
var PRICE={LH:5,SS:10,GE:20,ALL:0},LOC={},PREG={LH:10,SS:20,GE:20},PDAY={LH:30,SS:60,GE:60,ALL:150};/* 12/31 14:33 사장님 최종 확정: 씨앗 30일 · 새싹 60일 · 꽃잎 60일(가격은 그대로). 서버 level_days와 같게 */
/* 세 레벨 묶음은 2월 초 꽃잎을 열 때 엶(2026-12-30 09:54 사장님). 가격을 정하고 true로 바꾸면 다시 보임 */
var PACKON=false,LVS=['LH','SS','GE'].concat(PACKON?['ALL']:[]);
/* 2026-12-30 14:51 사장님: 새싹 · 꽃잎은 결제를 닫아 둠. 여는 날은 사장님이 말씀하시면 그 레벨을 여기서 빼기(가격이 서버에 있어도 닫힘) */
var LVOFF={SS:1,GE:1};
/* 2026-12-30 17:13 사장님: 선물하기는 2월부터. 여는 법: true로 + 서버 app_config.sale_off에서 GIFT 빼기 */
var GIFTON=false;
var PAY={cfg:null,busy:false,lv:null,poll:0,init:false,loc:false};
/* 금액 모양 하나로(2026-12-31 10:59 사장님): 숫자만 크게, 기호와 돈 이름은 작고 연하게. 'MXN $100' · 'US$5' · '5 €' 모두 [기호][숫자][돈 이름] */
function amtHtml(x){var s=String(x).replace(/US\$/,'USD $').replace(/MX\$/,'MXN $'),c=(s.match(/\b[A-Z]{3}\b/)||[''])[0],r=c?s.replace(c,''):s,m=r.match(/\d(?:[\d.,\u00a0\u202f' ]*\d)?/);if(!m)return esc(x);
  var a=r.slice(0,m.index).trim(),b=r.slice(m.index+m[0].length).trim();
  return '<span class="amtx">'+(a?'<i>'+esc(a)+'</i>':'')+esc(m[0])+(b?'<i class="r">'+esc(b)+'</i>':'')+(c?'<small>'+c+'</small>':'')+'</span>';}
function priceHtml(l,reg){return LOC[l]?amtHtml(LOC[l]):amtHtml('US$'+PRICE[l])+(reg&&PREG[l]>PRICE[l]?' <s class="reg">US$'+PREG[l]+'</s>':'');}
var LV={LH:{ko:'씨앗',es:'Semilla',c:'#FBE7A6'},SS:{ko:'새싹',es:'Brote',c:'#E3EFD9'},GE:{ko:'꽃잎',es:'Pétalo',c:'#F9DCE4'}};
var GLYPH={'LH-1':'ㄱ ㅏ','LH-2':'ㄲ ㅐ','LH-3':'받침','LH-4':'안녕'};
var T={
 ko:{hello:'{n}, 어서 와요',home:'홈',study:'강의 · 교재',lessons:'강의',books:'교재',app:'앱',billing:'결제 관리',help:'질문하기',logout:'로그아웃',space:'{n}의 공간',
  daysLeft:'{d}일 남음',noLevel:'무료 맛보기',cont:'이어 보기',start:'시작하기',minLeft:'{m}분 남았어요',mins:'{m}분',watched:'다 봤어요',
  left:'남은 기간',until:'{d}까지',thisPdf:'이번 강의 교재',appPractice:'앱에서 연습',appOpen:'HANGULANDIA 열기',viewDl:'보기 · 인쇄',
  soon:'영상 준비 중',pdfSoon:'교재 준비 중',free:'무료',locked:'구매 후 열려요',lessonN:'{n}강',lvLessons:'{l} 강의',
  noBuyT:'아직 산 레벨이 없어요',noBuyP:'씨앗 1강 첫 조각(7분)은 무료로 볼 수 있어요. 마음에 들면 패키지로 이어서 배워요.',seePrice:'가격 보기',
  playSoon:'율미가 영상을 올리는 중이에요. 조금만 기다려 주세요.',lockedMsg:'이 강의는 {l} 패키지를 사면 열려요.',buy:'패키지 보기',
  prev:'이전 강의',next:'다음 강의',ofN:'{a}/{b}강',pdfOpen:'PDF 열기',done:'다 봤어요',
  booksT:'교재',booksP:'강의마다 교재가 하나씩 있어요. 화면으로 보고, 필요한 쪽은 바로 인쇄해요.',
  appT:'앱 HANGULANDIA',appP:'산 레벨은 앱에서도 같은 기간 동안 열려요. 앱은 스토어에서 받지 않고, 휴대폰이나 태블릿의 <b>홈 화면에 추가</b>해서 써요. 1분이면 돼요. 앱에서도 <b>이 구글 계정</b>으로 로그인해요.',appBtn:'앱 받기',
  billT:GIFTON?'레벨 · 선물':'레벨 결제',myPk:'내 패키지',none:'아직 없어요',until2:'{a} ~ {b}',pkT:'레벨 패키지',pkP:'녹화 영상 + 교재 + 앱 · 오픈 기념 가격',payNo:'이 레벨은 아직 결제할 수 없어요. 결제 화면을 새로고침해 주세요.',taxNote:'내 나라 돈으로 보여요 · 그 나라 세금 기준이에요. 결제창에서 세금이 따로 한 줄 보여요.',
  have:'이용 중',buyNow:'구매하기',buySoon:'온라인 결제를 준비하고 있어요. 지금은 질문하기로 알려 주시면 율미가 결제 방법을 안내해요.',
  refund:'환불은 판매 대행사 Paddle의 <a class="rfl" href="https://www.paddle.com/legal/refund-policy" target="_blank" rel="noopener">환불 정책</a>을 따라요. 유료 강의를 아직 안 봤다면 14일 안에는 전액 돌려드려요. paddle.net에서 신청해요. 결제 오류나 두 번 결제는 언제든 돌려드려요. 사는 나라의 법이 정한 환불 권리는 그대로 지켜요.',paying:'결제 창을 여는 중…',payWait:'결제를 확인하고 있어요. 잠시만 기다려 주세요.',payDone:'결제가 끝났어요! {l} 레벨이 열렸어요.',payLate:'결제는 끝났어요. 다시 결제하지 마세요. 여는 데 조금 더 걸리고 있고, 열리면 이 화면이 저절로 바뀌어요. 10분이 지나도 그대로면 알려 주세요.',payErr:'결제 창을 열지 못했어요. 잠시 뒤 다시 해 보거나 질문하기로 알려 주세요.',payHelp:'카드 결제가 안 되면 은행 앱에서 해외 · 온라인 결제를 켜고 다시 해 보세요. 결제 창 안의 PayPal, 애플페이, 구글페이로도 낼 수 있어요. 그래도 안 되면 질문하기로 알려 주세요.',
  appSeed:'앱은 처음 산 레벨부터 시작해요. 강의는 고른 레벨부터 들어요.',testWas:'레벨 테스트 결과: {l}.',testAgain:'다시 보기',testAsk:'처음이라면 씨앗부터 시작해요. 한글과 기초가 가장 중요해요.',testGo:'레벨 테스트 보기',testGo2:'테스트 결과 보기',lockT:'씨앗 시험이나 레벨 테스트에 합격하면 열려요',lockP:'한글을 이미 잘 읽는다면 레벨 테스트를 보고 새싹부터 시작할 수 있어요.',lockGE:'새싹 시험에 합격하면 열려요',lockGEP:'꽃잎은 새싹을 다 들은 학생만 들을 수 있어요. 레벨 테스트로는 열리지 않아요.',
  giftT:'선물하기',giftP:'카드가 없는 가족이나 친구에게 씨앗을 사 줄 수 있어요. 받는 사람의 구글 메일로 열려요. 모두 씨앗부터 시작하도록 선물은 씨앗만 보낼 수 있어요.',giftTo:'받는 사람 구글 메일',giftCheck:'새싹부터는 받는 사람이 씨앗 시험이나 레벨 테스트에 합격하면 직접 살 수 있어요.',giftBtn:'선물 결제하기',giftSent:'보낸 선물',gift_waiting:'첫 로그인 기다리는 중',gift_granted:'열렸어요',gift_refunded:'환불됨',
  giftDone:'{e}님에게 {l}을(를) 선물했어요!',giftTell:'받는 사람에게 “coreanayoolmi.com/me 에서 이 구글 계정으로 로그인하면 열려요”라고 알려 주세요.',giftBad:'구글 메일 주소를 다시 확인해 주세요.',giftSelf:'내 계정은 위의 레벨 카드에서 바로 살 수 있어요.',
  chHi:'{n}, 안녕하세요! 율미예요. 궁금한 거 편하게 물어봐요. 아래에서 고르거나 직접 써 줘도 돼요.',chWa:'WhatsApp으로 보내기',ch48:'보통 24시간 안에 답해요',chAuto:'자동 답변 · 직접 답이 필요하면 WhatsApp으로 이어져요',chType:'궁금한 걸 써 주세요',chFoot:'바로 율미에게 쓰고 싶으면',
  vidSoonT:'영상은 곧 올라와요',vidSoonP:'그동안 교재와 앱으로 먼저 시작해요. 영상이 올라오면 여기서 바로 볼 수 있어요.',
  helpT:'질문하기',helpP:'궁금한 게 있으면 WhatsApp으로 편하게 물어봐요. 보통 24시간 안에 답해요.',email:'이메일',wa:'WhatsApp',
  loginT:'내 공간에 들어가기',loginP:'구글 계정으로 로그인하면 영상, 교재, 앱을 한곳에서 이어서 볼 수 있어요.',google:'Google로 계속하기',backHome:'홈페이지로 돌아가기',
  loginErr:'로그인하지 못했어요. 다시 시도해 주세요.',netErr:'연결이 잠깐 끊겼어요. 다시 시도해 주세요.',retry:'다시 시도',saved:'저장했어요',
  levels:'레벨',aiNav:'AI 학습 플래너',more:'더보기',admin:'관리자 화면',aiT:'AI 관리',aiP:'앱과 학생 공간에 같은 AI가 함께해요. 여기서 바꾸면 앱에서도 바뀌어요.',myAI:'내 AI',aiNow:'지금 함께하는 AI',aiUse:'이 AI로 바꾸기',aiShop:'앱 상점에서 당근 {n}개로 열 수 있어요',myGoal:'나의 목표',goalDate:'끝낼 날짜',dayMin:'하루 공부 시간',weeks:'{n}주 뒤',todayGoal:'오늘의 목표',notPicked:'아직 고르지 않았어요',attend:'출석 달력',calendar:'출석 달력',thisWeek:'이번 주',daysStudied:'{n}일 공부했어요',totalDays:'지금까지 {n}일 출석',pk_low:'적게',pk_mid:'보통',pk_high:'많이',recommended:'추천',finishOn:'{d}에 끝나요',toGoal:'{d}까지 끝내려면 보통이 딱 맞아요',noGoal:'끝낼 날짜를 정하면 더 정확해져요',pickHint:'덜 해도 되고 더 해도 돼요. 오늘 컨디션에 맞게 골라요.',minOf:'{a}/{b}분',changePick:'바꾸기',goStudy:'공부하러 가기',avgDay:'하루 평균 {m}분이면 {d}까지 끝나요',next:'다음',chS:'공부',chL:'마지막 공부',chE:'남음',nowT:'지금 진행 상황',studied:'공부한 시간',lastSeen:'마지막 공부',never:'아직 없어요',today:'오늘',yday:'어제',dago:'{d}일 전',nextCont:'다음: {n}강 이어 보기',nextStart:'다음: {n}강 시작',nextDone:'레벨 완료',doneOf:'{b}강 중 {a}강 완료',celeT:'{l}을 다 마쳤어요!',celeP:'마지막 강의까지 해낸 걸 축하해요.',celeGo:'{l} 1강 시작하기',celeFree:'{l} 알아보기',days:'{d}일',whatLH:'한글 읽기 · 쓰기',whatSS:'자기소개부터 주문 · 여행까지 생활 표현',whatGE:'조사 · 어미 · 높임 같은 문법',skip:'한글을 이미 읽을 수 있다면 레벨 테스트로 확인해 보세요.',skipGo:'레벨 테스트 보기',legal:'개인정보 처리방침',download:'받기',print:'인쇄',close:'닫기',preparing:'준비 중…',terms:'이용약관'},
 es:{hello:'¡Hola, {n}!',home:'Inicio',study:'Clases y material',lessons:'Clases',books:'Material',app:'App',billing:'Mis pagos',help:'Preguntas',logout:'Cerrar sesión',space:'El espacio de {n}',
  daysLeft:'Quedan {d} días',noLevel:'Prueba gratis',cont:'Seguir viendo',start:'Empezar',minLeft:'Faltan {m} min',mins:'{m} min',watched:'Vista',
  left:'Tiempo restante',until:'Hasta el {d}',thisPdf:'Material de esta clase',appPractice:'Practica en la app',appOpen:'Abrir HANGULANDIA',viewDl:'Ver · Imprimir',
  soon:'Video en preparación',pdfSoon:'Material en preparación',free:'Gratis',locked:'Se abre al comprar',lessonN:'Clase {n}',lvLessons:'Clases de {l}',
  noBuyT:'Todavía no tienes un nivel',noBuyP:'La primera parte de la clase 1 de Semilla (7 min) es gratis. Si te gusta, sigue con el paquete completo.',seePrice:'Ver precios',
  playSoon:'Yoolmi está subiendo este video. Vuelve pronto.',lockedMsg:'Esta clase se abre con el paquete {l}.',buy:'Ver paquete',
  prev:'Clase anterior',next:'Clase siguiente',ofN:'Clase {a} de {b}',pdfOpen:'Abrir PDF',done:'Vista',
  booksT:'Material',booksP:'Cada clase tiene su material. Míralo en pantalla e imprime las páginas que quieras.',
  appT:'App HANGULANDIA',appP:'Tu nivel también se abre en la app durante el mismo tiempo. La app no se descarga de una tienda: la <b>agregas a la pantalla de inicio</b> de tu teléfono o tableta. Toma un minuto. En la app, inicia sesión con <b>esta misma cuenta de Google</b>.',appBtn:'Descargar la app',
  billT:GIFTON?'Niveles y regalos':'Niveles',myPk:'Mis paquetes',none:'Todavía no tienes',until2:'{a} – {b}',pkT:'Paquetes por nivel',pkP:'Videos grabados + material + app · precio de lanzamiento',payNo:'Todavía no puedes pagar este nivel. Recarga la página de pagos.',taxNote:'Precios en la moneda de tu país, con los impuestos de tu país. En la ventana de pago verás el impuesto en una línea aparte.',
  have:'Activo',buyNow:'Comprar',buySoon:'Estamos preparando el pago en línea. Por ahora escríbenos en Preguntas y Yoolmi te explica cómo pagar.',
  refund:'Los reembolsos siguen la <a class="rfl" href="https://www.paddle.com/legal/refund-policy" target="_blank" rel="noopener">política de Paddle</a>, nuestro revendedor. Si todavía no has visto clases de pago, en los primeros 14 días te devolvemos el 100%. Se piden en paddle.net. Un error o un cobro doble siempre se devuelve. Los derechos que te da la ley de tu país se respetan siempre.',paying:'Abriendo el pago…',payWait:'Estamos confirmando tu pago. Espera un momento.',payDone:'¡Pago completado! Ya tienes abierto {l}.',payLate:'Tu pago se completó. No vuelvas a pagar. Abrir tu acceso está tardando un poco más y esta página cambiará sola. Si en 10 minutos sigue igual, escríbenos.',payErr:'No pudimos abrir el pago. Inténtalo de nuevo o escríbenos en Preguntas.',payHelp:'Si tu tarjeta no pasa, activa las compras internacionales y en línea en la app de tu banco y vuelve a intentarlo. En la misma ventana de pago también puedes usar PayPal, Apple Pay o Google Pay. Si aun así no funciona, escríbenos en Preguntas.',
  appSeed:'La app empieza en el primer nivel que compras. Las clases empiezan en el nivel que elijas.',testWas:'Resultado de tu test: {l}.',testAgain:'Repetir',testAsk:'Si es tu primera vez, empieza por Semilla. El hangul y las bases son lo más importante.',testGo:'Hacer el test de nivel',testGo2:'Ver mi resultado',lockT:'Se abre al aprobar el examen de Semilla o el test de nivel',lockP:'Si ya lees hangul muy bien, haz el test de nivel y puedes empezar por Brote.',lockGE:'Se abre al aprobar el examen de Brote',lockGEP:'Pétalo es solo para quien terminó Brote. El test de nivel no lo abre.',
  giftT:'Regalar',giftP:'Puedes regalarle Semilla a un familiar o amigo: pagas tú y esa persona no necesita tarjeta. Se abre con su correo de Google. Para que todos empiecen por la base, solo se puede regalar Semilla.',giftTo:'Correo de Google de quien recibe',giftCheck:'Desde Brote, esa persona lo compra al aprobar el examen de Semilla o el test de nivel.',giftBtn:'Pagar el regalo',giftSent:'Regalos enviados',gift_waiting:'Esperando su primer inicio de sesión',gift_granted:'Abierto',gift_refunded:'Reembolsado',
  giftDone:'¡Regalaste {l} a {e}!',giftTell:'Dile: “Entra en coreanayoolmi.com/me con esta cuenta de Google y ya estará abierto”.',giftBad:'Revisa el correo de Google.',giftSelf:'Para tu cuenta, compra directo en las tarjetas de arriba.',
  chHi:'¡Hola, {n}! Soy Yoolmi. Pregúntame con confianza: elige abajo o escríbeme.',chWa:'Escribir por WhatsApp',ch48:'Normalmente respondo en 24 horas',chAuto:'Respuestas rápidas · si hace falta, sigues por WhatsApp',chType:'Escribe tu duda',chFoot:'Si prefieres escribirme directo',
  vidSoonT:'El video llega pronto',vidSoonP:'Mientras tanto, empieza con el material y la app. Cuando suba el video, lo verás aquí.',
  helpT:'Preguntas',helpP:'Pregúntanos lo que quieras por WhatsApp. Normalmente respondemos en 24 horas.',email:'Correo',wa:'WhatsApp',
  loginT:'Entra a tu espacio',loginP:'Inicia sesión con Google para ver tus videos, tu material y la app en un solo lugar.',google:'Continuar con Google',backHome:'Volver a la página principal',
  loginErr:'No pudimos iniciar sesión. Inténtalo otra vez.',netErr:'Se perdió la conexión. Inténtalo otra vez.',retry:'Reintentar',saved:'Guardado',
  levels:'Nivel',aiNav:'Planificador IA',more:'Más',admin:'관리자 화면',aiT:'Tu IA',aiP:'La misma IA te acompaña en la app y aquí. Si la cambias aquí, también cambia en la app.',myAI:'Mi IA',aiNow:'Tu IA actual',aiUse:'Usar esta IA',aiShop:'Se abre en la tienda de la app con {n} zanahorias',myGoal:'Mi meta',goalDate:'Terminar el',dayMin:'Tiempo al día',weeks:'En {n} semanas',todayGoal:'Meta de hoy',notPicked:'Todavía no elegiste',attend:'Calendario de estudio',calendar:'Calendario',thisWeek:'Esta semana',daysStudied:'{n} días de estudio',totalDays:'{n} días en total',pk_low:'Poco',pk_mid:'Normal',pk_high:'Mucho',recommended:'Recomendado',finishOn:'Terminas el {d}',toGoal:'Para terminar el {d}, «Normal» es justo',noGoal:'Si eliges una fecha final, será más exacto',pickHint:'Puedes hacer menos o más. Elige según cómo te sientas hoy.',minOf:'{a}/{b} min',changePick:'Cambiar',goStudy:'Ir a estudiar',avgDay:'Con {m} min al día en promedio, terminas el {d}',next:'Siguiente',chS:'de estudio',chL:'última vez',chE:'restantes',nowT:'Tu progreso',studied:'Tiempo de estudio',lastSeen:'Última vez',never:'Todavía no',today:'Hoy',yday:'Ayer',dago:'Hace {d} días',nextCont:'Sigue: clase {n}',nextStart:'Sigue: empezar la clase {n}',nextDone:'Nivel completado',doneOf:'{a} de {b} clases',celeT:'¡Terminaste {l}!',celeP:'¡Felicidades por llegar hasta la última clase!',celeGo:'Empezar la clase 1 de {l}',celeFree:'Conocer {l}',days:'{d} días',whatLH:'Leer y escribir hangul',whatSS:'Frases para la vida diaria: presentarte, pedir, viajar',whatGE:'Gramática: partículas, terminaciones, cortesía',skip:'Si ya lees hangul, compruébalo con el test de nivel.',skipGo:'Hacer el test de nivel',legal:'Política de privacidad',download:'Descargar',print:'Imprimir',close:'Cerrar',preparing:'Preparando…',terms:'Términos de uso'}
};
var lang=(function(){try{var v=localStorage.getItem(LANGK);if(v==='ko'||v==='es')return v;}catch(e){}return /^ko/i.test(navigator.language||'')?'ko':'es';})();
function t(k,o){var s=(T[lang][k]||k);if(o)for(var x in o)s=s.split('{'+x+'}').join(o[x]);return s;}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function lvName(l){return LV[l]?LV[l][lang]:l;}
function title(L){return lang==='ko'?L.title_ko:L.title_es;}
function fmtDate(iso){var d=new Date(iso);return lang==='ko'?d.getFullYear()+'년 '+(d.getMonth()+1)+'월 '+d.getDate()+'일':d.toLocaleDateString('es',{day:'numeric',month:'long',year:'numeric'});}
/* 2026-12-31 14:27 사장님: 남은 날은 한국 날짜로 셈(이용권이 한국 자정에 끝남). 산 날 바로 30일, 다음 날 29일. 전에는 올림이라 산 날에 하루 많게 보였음. 마지막 날은 1 */
function kstN(t){return Math.floor((+t+324e5)/864e5);}
function daysTo(iso){var e=+new Date(iso),n=Date.now();return e<=n?0:Math.max(1,kstN(e)-kstN(n));}
/* 서버와 시각까지 맞춰야 하는 것(끝나기 7일 전부터 연장 · 다시 결제)은 올림 그대로 */
/* 결제 한 건의 날수. 서버의 days는 지금 파는 기간이라, 전에 50일로 산 결제는 시작 ~ 끝으로 셈. 같은 레벨을 또 산 기록이 있으면 이어진 날이 섞여서 서버 값 그대로 */
function payDays(p,all){var o=+p.days||PDAY[p.level]||30,n=p.starts_at&&p.ends_at?kstN(new Date(p.ends_at))-kstN(new Date(p.starts_at))-(+p.ext_days||0):0;
  return p.kind==='buy'&&!p.pack&&p.status==='active'&&n>=7&&n<=150&&(all||[]).filter(function(x){return x.level===p.level;}).length===1?n:o;}
function daysUp(iso){return Math.max(0,Math.ceil((new Date(iso)-Date.now())/86400000));}
var $root=document.getElementById('root');
/* 2026-12-26 율미: 관리자 공지(app_config 'notice', 로그인 없이 읽음). 앱의 hl-core.js도 같은 글을 보여요 */
var NTC=null,NTCt=0;
function ylNotice(load){
  var draw=function(){var x='';try{x=localStorage.getItem('yl-notice-x')||'';}catch(_){}
    var el=document.getElementById('ylntc'),on=NTC&&NTC.on===true&&NTC.id&&x!==NTC.id,txt=on?(/^ko/.test(document.documentElement.lang)?NTC.ko:NTC.es):'';
    if(!on||!txt){if(el)el.remove();document.body.style.removeProperty('--ntc');return;}
    if(!el){el=document.createElement('div');el.id='ylntc';el.setAttribute('role','status');document.body.insertBefore(el,document.body.firstChild);}
    el.innerHTML='<p>'+esc(txt)+'</p><button data-ntx="'+esc(NTC.id)+'" aria-label="'+(txt===NTC.ko?'닫기':'Cerrar')+'">×</button>';
    document.body.style.setProperty('--ntc',el.offsetHeight+'px');};
  if(!load){draw();return;}
  if(load!==1&&Date.now()-NTCt<3e5){draw();return;}NTCt=Date.now();
  if(DEMO){NTC=/[?&]notice=1/.test(location.search)?{on:true,id:'d',ko:RSN[1][1],es:RSN[1][2]}:null;draw();return;}
  fetch(SB+'/rest/v1/app_config?select=value&key=eq.notice',{headers:{apikey:KEY},cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(a){if(a){NTC=a[0]?a[0].value:null;draw();}}).catch(function(){});
}
function toast(m,ms){var e=document.getElementById('toast');e.textContent=m;e.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(function(){e.classList.remove('on');},ms||2200);}

