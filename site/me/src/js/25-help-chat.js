/* ---------- 질문하기: 율미와 채팅 (정해진 답, AI 아님. 대화는 저장하지 않아요) ---------- */
var CH={tp:null,sel:null,typing:0,ask:0};
var WA='821023275003';
function devName(){var u=navigator.userAgent||'';
  var os=/iPad/.test(u)?'iPad':/iPhone/.test(u)?'iPhone':/Android/.test(u)?'Android':/Mac/.test(u)?'Mac':/Windows/.test(u)?'Windows':/CrOS/.test(u)?'Chromebook':/Linux/.test(u)?'Linux':(lang==='ko'?'기타':'otro');
  var br=/Edg\//.test(u)?'Edge':/CriOS|Chrome\//.test(u)?'Chrome':/FxiOS|Firefox/.test(u)?'Firefox':/Safari/.test(u)?'Safari':'';return os+(br?' · '+br:'');}
function waLink(topic,txt){
  var ko=lang==='ko';
  var m=(ko?'안녕하세요, 율미 선생님!':'¡Hola, Yoolmi!')+(topic?'\n'+(ko?'주제: ':'Tema: ')+topic:'')+(txt?'\n'+txt:'')+'\n\n— '+(ko?'계정: ':'Cuenta: ')+(S.email||'')+(lvList()?' · '+lvList():'')+' · '+devName();
  return 'https://wa.me/'+WA+'?text='+encodeURIComponent(m);
}
function lvList(){var m=mine();return m.map(function(p){return lvName(p.level)+(lang==='ko'?' ('+fmtDate(p.ends_at)+'까지)':' (hasta el '+fmtDate(p.ends_at)+')');}).join(', ');}
/* 질문 목록: [키, 묶음, 한국어 질문, 스페인어 질문] */
var CHQ=[
 ['pay',0,'결제했는데 안 열려요','Pagué y no se abrió'],
 ['card',0,'카드 결제가 안 돼요','Mi tarjeta no pasa'],
 ['price',0,'가격이 얼마예요?','¿Cuánto cuesta?'],
 ['auto',0,'매달 저절로 결제돼요?','¿Se cobra solo cada mes?'],
 ['twice',0,'결제가 두 번 됐어요','Me cobraron dos veces'],
 ['nocard',0,'카드가 없어요. 다른 방법이 있어요?','No tengo tarjeta. ¿Hay otra forma?'],
 ['refund',0,'환불하고 싶어요','Quiero un reembolso'],
 ['receipt',0,'영수증이 필요해요','Necesito mi recibo'],
 ['end',0,'이용 기간이 끝나면 어떻게 돼요?','¿Qué pasa cuando termina mi acceso?'],
 ['two',0,'씨앗이 남았는데 새싹을 사면요?','¿Y si compro Brote antes de terminar Semilla?'],
 ['gift',0,'선물은 어떻게 해요?','¿Cómo regalo un nivel?'],
 ['giftin',0,'선물을 받았는데 안 열려요','Me regalaron un nivel y no se abre'],
 ['parent',0,'부모님이 대신 결제해도 돼요?','¿Mi mamá o mi papá pueden pagar por mí?'],
 ['zero',1,'한글을 하나도 몰라도 돼요?','¿Puedo empezar sin saber nada de hangul?'],
 ['tryf',1,'무료로 뭘 해 볼 수 있어요?','¿Qué puedo probar gratis?'],
 ['gets',1,'레벨을 시작하면 뭐가 열려요?','¿Qué se abre con un nivel?'],
 ['daily',1,'하루에 얼마나 공부해야 해요?','¿Cuánto tengo que estudiar al día?'],
 ['level',1,'내 레벨을 모르겠어요','No sé cuál es mi nivel'],
 ['lock',1,'새싹·꽃잎 결제가 잠겨 있어요','No puedo comprar Brote o Pétalo'],
 ['exam',1,'다음 레벨로 어떻게 올라가요?','¿Cómo paso al siguiente nivel?'],
 ['fail',1,'시험에 떨어졌어요','No pasé el examen'],
 ['retest',1,'레벨 테스트를 다시 볼 수 있어요?','¿Puedo repetir el test de nivel?'],
 ['seed',1,'새싹을 샀는데 앱이 씨앗부터예요','Compré Brote y la app empieza en Semilla'],
 ['install',2,'앱은 어떻게 설치해요?','¿Cómo instalo la app?'],
 ['addhome',2,'홈 화면에 어떻게 추가해요?','¿Cómo lo agrego a mi pantalla?'],
 ['lostic',2,'홈 화면 아이콘을 지웠어요','Borré el ícono de mi pantalla'],
 ['bug',2,'앱이 멈추거나 오류가 나요','La app se traba o da error'],
 ['webbug',2,'이 사이트에서 오류가 나요','Esta página da error'],
 ['sound',2,'소리가 안 나와요','No se escucha el sonido'],
 ['lost',2,'당근이나 기록이 사라졌어요','Perdí mis zanahorias o mi progreso'],
 ['device',2,'폰이랑 컴퓨터에서 같이 써도 돼요?','¿Puedo usarlo en el celular y en la compu?'],
 ['carrot',2,'당근은 뭐예요?','¿Qué son las zanahorias?'],
 ['rain',2,'단어 비 순위는 어떻게 정해요?','¿Cómo funciona el ranking de Lluvia de palabras?'],
 ['appvid',2,'앱에서 강의를 볼 수 있어요?','¿Puedo ver las clases en la app?'],
 ['video',3,'영상이 안 나와요','No carga el video'],
 ['pdf',3,'교재는 어디 있어요?','¿Dónde está el material?'],
 ['notes',3,'교재에 적은 메모는 얼마나 남아 있어요?','¿Cuánto tiempo se guardan mis notas?'],
 ['live',3,'라이브 수업도 있어요?','¿Hay clases en vivo?'],
 ['cert',3,'완료 종이는 어디서 받아요?','¿Dónde está mi hoja de logro?'],
 ['acct',3,'다른 구글 계정으로 들어왔어요','Entré con otra cuenta de Google'],
 ['relog',3,'왜 다시 로그인하라고 해요?','¿Por qué me pide entrar de nuevo?'],
 ['share',3,'가족이 한 계정을 같이 써도 돼요?','¿Podemos usar una cuenta en familia?'],
 ['name',3,'이름을 바꾸고 싶어요','Quiero cambiar mi nombre'],
 ['langq',3,'언어를 바꾸고 싶어요','Quiero cambiar el idioma'],
 ['delete',3,'계정을 지우고 싶어요','Quiero borrar mi cuenta']
];

/* 2026-12-29 사장님: 무료 회원에게는 가격 · 레벨 · 체험 이야기만, 레벨 회원에게는 쓰는 이야기만 */
var CHPAID=['two','end','exam','fail','seed','addhome','lostic','bug','lost','device','carrot','rain','notes','cert','twice','receipt'],CHFREE=['zero','tryf','gets','lock','level','retest'];
function chList(){var p=isPaid(),had=(S.purchases||[]).length>0;return CHQ.filter(function(q){if(!GIFTON&&(q[0]==='gift'||q[0]==='giftin')||LVOFF.SS&&(q[0]==='two'||q[0]==='seed'))return false;return p?CHFREE.indexOf(q[0])<0||(q[0]==='lock'&&!S.admin):CHPAID.indexOf(q[0])<0||(had&&['twice','receipt','end','notes','cert'].indexOf(q[0])>=0);});}
var CHG={ko:['결제','레벨','앱 · 오류','강의 · 계정'],es:['Pagos','Nivel','App y errores','Clases y cuenta']};
function chAns(k){
  /* 2026-12-24 율미: 답은 짧게, 핵심만. 한두 문장 + 그림 카드 */
  var ko=lang==='ko',m=mine(),em=esc(S.email||'');
  var A={
   auto:['아니요, 한 번만 내요. 기간이 끝나도 저절로 결제되지 않아요. 더 공부하고 싶을 때만 다시 결제하면 돼요.','No, pagas una sola vez. Al terminar tu acceso no se cobra nada solo; vuelves a pagar únicamente si quieres seguir.'],
   zero:['네! 씨앗은 ㄱ부터 하나씩 시작해요. 첫 조각(7분)은 무료니까 먼저 보고 정해도 돼요.','¡Sí! Semilla empieza desde la primera letra, ㄱ. La primera parte (7 min) es gratis: mírala y decide después.'],
   daily:['앱으로 매일 10~20분을 권해요. 공부량은 AI와 함께 정해 보세요.'+(isPaid()?'':' AI 학습 플래너와 앱은 레벨을 결제하면 열려요.'),'Te recomiendo de 10 a 20 minutos al día en la app. Con la IA puedes planificar cuánto estudiar.'+(isPaid()?'':' El planificador IA y la app se abren al pagar un nivel.')],
   tryf:['씨앗 1강 첫 조각(7분)과 교재 6쪽, 레벨 테스트, 하루 한 장 카드, 단어 비 게임을 무료로 할 수 있어요.','Gratis tienes la primera parte de la clase 1 de Semilla (7 min), 6 páginas del material, el test de nivel, una carta al día y el juego Lluvia de palabras.'],
   gets:['그 레벨의 모든 강의와 교재, 인쇄하기, AI 학습 플래너, 앱이 열려요. 씨앗은 30일, 새싹과 꽃잎은 60일이에요.','Se abren todas las clases y el material del nivel, la impresión, el planificador IA y la app. Semilla dura 30 días; Brote y Pétalo, 60.'],
   pay:m.length?['확인했어요! 지금 '+esc(lvList())+' 열려 있어요.','¡Listo! Tienes abierto '+esc(lvList())+'.']
     :lastEnded()?[esc(endedT(lastEnded()))+'. 방금 다시 결제했다면 1~2분 뒤 새로고침해 주세요.',esc(endedT(lastEnded()))+'. Si acabas de pagar otra vez, recarga en 1–2 minutos.']
     :['아직 이 계정에는 결제가 안 보여요. 1~2분 뒤 새로고침하고, 결제한 구글 계정인지 확인해 주세요.','Aún no veo tu pago en esta cuenta. Recarga en 1–2 minutos y revisa que sea la cuenta con la que pagaste.'],
   card:['은행에서 해외 결제가 꺼져 있을 수 있어요. 은행 앱에서 해외 · 온라인 결제를 켜거나 PayPal로 해 보세요.','Puede que tu banco tenga desactivadas las compras internacionales. Actívalas en la app del banco o paga con PayPal.'],
   price:['내 나라 돈으로 보여요. 대부분 나라는 세금 포함이고, 미국 등 몇 나라는 결제할 때 세금이 더해져요.','Se muestra en tu moneda. En la mayoría de países ya incluye impuestos; en algunos, como EE. UU., se suman al pagar.'],
   twice:['걱정 마요. 결제 관리에서 두 번 결제됐는지 확인하고, paddle.net에서 하나를 환불 신청해요. 두 번 결제는 언제든 돌려드려요.','No te preocupes: revisa en Mis pagos si se cobró dos veces y pide el reembolso de uno en paddle.net. Un cobro doble siempre se devuelve.'],
   nocard:['OXXO나 계좌이체는 아직 안 돼요. 대신 이 방법으로 결제할 수 있어요.','Todavía no aceptamos OXXO ni transferencia. Puedes pagar de estas formas.'],
   refund:[T.ko.refund,T.es.refund],
   receipt:['영수증은 결제할 때 온 Paddle 메일에 있어요. 메일이 없으면 paddle.net에서 다시 받을 수 있어요.','Tu recibo está en el correo de Paddle que te llegó al pagar. Si no lo encuentras, pídelo en paddle.net.'],
   two:['레벨마다 결제한 날부터 따로 세요. 씨앗이 20일 남았을 때 새싹을 사면 씨앗은 20일 뒤에 끝나고, 새싹은 오늘부터 60일이에요. 남은 20일은 새싹에 더해지지 않아요.','Cada nivel cuenta por separado desde el día que lo pagas, así que los días que te quedan de Semilla no se suman a Brote. Por ejemplo, si te quedan 20 días de Semilla y compras Brote hoy, Semilla termina en 20 días y Brote dura 60 días desde hoy.'],
   end:['끝나는 날에 강의 · 교재 · 앱이 닫혀요. 공부 기록은 3개월 동안 그대로 있고, 그 안에 다시 결제하면 하던 곳부터 이어져요.','Ese día se cierran las clases, el material y la app. Tu avance se guarda 3 meses; si vuelves a pagar en ese plazo, sigues donde ibas.'],
   gift:['‘레벨 · 선물’ 맨 아래에서 받는 분의 구글 메일을 넣고 씨앗을 결제하면 돼요.','En “Niveles y regalos”, hasta abajo, escribe el correo de Google de esa persona y paga Semilla.'],
   giftin:['선물은 보낸 분이 적은 구글 메일로 들어와야 열려요. 지금은 '+em+'로 들어와 있어요.','El regalo se abre con el correo de Google que escribió quien te lo dio. Ahora estás con '+em+'.'],
   parent:['네! 만 18세 미만이면 보호자가 결제해요. 결제할 때 로그인은 꼭 학생 계정으로 해 주세요.','¡Sí! Si tienes menos de 18 años, paga tu madre, padre o tutor. Al pagar, entren siempre con la cuenta de quien va a estudiar.'],
   share:['계정은 한 사람에 하나예요. 같이 쓰면 진도와 시험 기록이 섞여요.'+(GIFTON?' 가족에게는 씨앗을 선물할 수 있어요.':''),'Cada cuenta es para una sola persona: si la comparten, se mezclan el avance y los exámenes.'+(GIFTON?' A tu familia puedes regalarle Semilla.':'')],
   level:S.test?['지난 테스트 결과는 ‘'+esc(lvName(S.test.level))+'’이에요.','Tu último test dio “'+esc(lvName(S.test.level))+'”.']
     :['처음이라면 씨앗부터 추천해요. 한글을 잘 읽으면 레벨 테스트를 봐요.','Si es tu primera vez, empieza por Semilla. Si ya lees hangul, haz el test de nivel.'],
   lock:LVOFF.SS||LVOFF.GE?[(LVOFF.SS?'새싹과 꽃잎은 아직 준비하고 있어요. 곧 열려요. 열리면 ':'꽃잎은 아직 준비하고 있어요. 곧 열려요. ')+'새싹은 씨앗 시험이나 레벨 테스트에, 꽃잎은 새싹 시험에 합격하면 살 수 있어요.',(LVOFF.SS?'Todavía estamos preparando Brote y Pétalo. Abrimos muy pronto. Cuando abran, ':'Todavía estamos preparando Pétalo. Abrimos muy pronto. ')+'Brote se compra al aprobar el examen de Semilla o el test de nivel, y Pétalo, al aprobar el de Brote.']:['새싹은 씨앗 시험이나 레벨 테스트에, 꽃잎은 새싹 시험에 합격하면 열려요.','Brote se abre al aprobar el examen de Semilla o el test de nivel; Pétalo, al aprobar el de Brote.'],
   exam:['레벨 강의를 다 들으면 ‘내 수업’의 ‘시험 보기’가 켜져요. 합격하면 다음 레벨을 살 수 있어요.','Al terminar todas las clases de tu nivel, en “Mi clase” se activa el botón del examen. Si apruebas, puedes comprar el siguiente nivel.'],
   fail:['괜찮아요! 내일 다시 볼 수 있고, 횟수 제한도 없어요.','No te preocupes. Puedes repetirlo mañana, sin límite de intentos.'],
   retest:['네, 레벨 테스트는 하루에 한 번씩 다시 볼 수 있어요.','Sí, puedes repetir el test una vez al día.'],
   seed:['씨앗을 산 적이 있으면 앱은 하던 씨앗부터 이어지고, 씨앗을 마치면 새싹이 열려요. 새싹부터 처음 샀다면 앱도 새싹부터 시작해요. 그런데도 씨앗부터 나오면 알려 주세요.','Si antes compraste Semilla, la app sigue donde ibas y Brote se abre al terminarla. Si Brote es tu primer nivel, la app también empieza en Brote. Si no es así, avísame.'],
   install:isPaid()?['‘앱 받기’에서 순서대로 하면 돼요. 안드로이드는 크롬, 아이폰은 사파리에서 해요. 약 120MB라 와이파이가 좋아요.','Sigue los pasos en “Descargar la app”: en Android con Chrome y en iPhone con Safari. Pesa unos 120 MB, mejor con wifi.']
     :['앱은 레벨을 결제하면 열려요. 그다음 ‘앱 받기’에서 순서대로 설치하면 돼요.','La app se abre al pagar un nivel. Después la instalas con los pasos de “Descargar la app”.'],
   bug:['불편하게 해서 미안해요. 아래 순서대로 해 보고, 그래도 안 되면 바로 알려 주세요.','Perdón por la molestia. Prueba estos pasos y, si sigue igual, avísame.'],
   sound:['아래 순서대로 하나씩 확인해 봐요.','Revisa estos pasos uno por uno.'],
   webbug:['새로고침해 보고, 그래도 안 되면 바로 알려 주세요. 지금은 초기라 오류는 제가 직접 빨리 고쳐요.','Recarga la página; si sigue fallando, avísame. Como estamos empezando, los errores los arreglo yo, rápido.'],
   lost:['기록은 구글 계정에 저장돼요. 앱에서도 같은 계정인지 확인해 주세요.','Tu progreso se guarda en tu cuenta de Google. Revisa que en la app sea la misma.'],
   addhome:['안드로이드는 크롬 메뉴(⋮)에서, 아이폰은 사파리 공유 버튼에서 ‘홈 화면에 추가’를 눌러요. 아이콘을 누르면 내 수업이 바로 열려요.','En Android, abre el menú de Chrome (⋮) y toca “Agregar a la pantalla principal”. En iPhone, toca Compartir en Safari y “Agregar a inicio”. Con el ícono entras directo a tus clases.'],
   lostic:['괜찮아요, 수업과 기록은 계정에 그대로 있어요. coreanayoolmi.com/me 로 들어와서 다시 추가하면 돼요.','No pasa nada: tus clases y tu avance siguen en tu cuenta. Entra en coreanayoolmi.com/me y agrégalo otra vez.'],
   relog:['로그아웃했거나, 브라우저 기록을 지웠거나, 다른 브라우저로 열면 다시 물어봐요. 수업과 기록은 그대로예요. 쓰던 구글 계정으로 들어오면 돼요.','Pasa si cerraste sesión, borraste los datos del navegador o usas otro navegador. Tus clases y tu avance siguen ahí. Entra con la misma cuenta de Google.'],
   device:['네! 같은 구글 계정이면 폰과 컴퓨터 어디서나 이어서 해요.','¡Sí! Con la misma cuenta de Google sigues en el celular o en la compu.'],
   rain:['이번 주에 가장 잘한 한 판의 점수로 정해요. 순위는 매주 새로 시작되고 지난주 점수는 지워져요. 내 최고 기록은 남아요. 당근 없이 재미로 하는 게임이고, 자세한 규칙은 게임 첫 화면의 \'게임 방법\'에 있어요.','Cuenta tu mejor partida de la semana. El ranking empieza de cero cada semana y se borran los puntos de la anterior, pero tu récord se queda. Es solo por diversión, sin zanahorias. Las reglas están en «Cómo jugar», al abrir el juego.'],
   carrot:['당근은 앱에서 공부하면 모이는 보상이에요. 앱 안에서 꾸미기와 게임에 써요.','Las zanahorias son tu premio por estudiar en la app. Las usas en la app para decorar y jugar.'],
   appvid:['아니요, 강의와 교재는 여기 학생 공간에서 보고, 매일 연습은 앱에서 해요.','No: las clases y el material se ven aquí, en tu espacio. La app es para la práctica diaria.'],
   video:(m.length?['와이파이를 확인하고 새로고침해 봐요. 그래도 안 되면 크롬이나 사파리 최신 버전으로 열어 주세요.','Revisa tu wifi y recarga. Si sigue igual, abre en Chrome o Safari actualizados.']
     :['지금은 열린 레벨이 없어서 1강 첫 조각(7분)만 볼 수 있어요. 첫 조각도 안 나오면 새로고침해 보고, 그래도 안 되면 알려 주세요.','Ahora solo puedes ver la primera parte de la clase 1 (7 min), porque no tienes un nivel abierto. Si tampoco carga, recarga la página; si sigue igual, avísame.']),
   pdf:!isPaid()?['지금은 씨앗 교재 6쪽을 무료로 볼 수 있어요. ‘내 수업’에서 교재를 고르고 ‘입장하기’를 눌러요. 전체 교재와 인쇄는 레벨을 결제하면 열려요.','Gratis puedes ver 6 páginas del material de Semilla: en “Mi clase”, elige el material y entra. El material completo y la impresión se abren al pagar el nivel.']
     :['‘내 수업’에서 교재를 고르고 ‘입장하기’를 누르면 열려요. 인쇄는 왼쪽 메뉴 ‘인쇄하기’에서 해요. 교재는 파일로 내려받을 수 없고, 단어장은 휴대폰에서 PDF로 저장돼요.','En “Mi clase”, elige tu material y entra. Para imprimir, ve a “Imprimir” en el menú. El material no se descarga como archivo; el vocabulario sí se guarda en PDF desde el celular.'],
   notes:['저절로 저장돼서 같은 계정이면 어느 기기에서나 보여요. 이용 기간이 끝나도 3개월 동안 보관하고, 그 안에 다시 결제하면 그대로 보여요.','Se guardan solas y las ves en cualquier dispositivo con tu cuenta. Al terminar tu acceso las guardamos 3 meses; si vuelves a pagar en ese plazo, estarán ahí.'],
   live:['라이브 수업은 없어요. 녹화 강의 + 교재 + 앱으로 내 속도대로 공부해요.','No hay clases en vivo: estudias a tu ritmo con clases grabadas, material y app.'],
   cert:['레벨 시험에 합격하면 학생 공간에 완료 종이가 생겨요. 그림으로 저장하거나 인쇄할 수 있어요.','Al aprobar el examen, tu hoja de logro aparece en tu espacio. Puedes guardarla como imagen o imprimirla.'],
   acct:['결제와 기록은 계정마다 따로예요. 로그아웃하고 결제한 계정으로 다시 들어와 주세요.','Los pagos y el progreso van por cuenta. Cierra sesión y entra con la cuenta con la que pagaste.'],
   name:['이름은 구글 계정의 이름을 써요. 다른 학생에게는 보이지 않고, 앱에서는 카페 이름이 보여요.','Usamos el nombre de tu cuenta de Google. Los demás estudiantes no lo ven: en la app aparece el nombre de tu café.'],
   langq:['바로 여기서 바꿀 수 있어요.','Puedes cambiarlo aquí mismo.'],
   delete:['‘결제 관리’ 창 맨 아래 ‘계정 탈퇴’에서 할 수 있어요.','En la ventana “Mis pagos”, hasta abajo, toca “Borrar cuenta”.']
  }[k];
  return A?A[ko?0:1]:'';
}
function chLinks(k){
  var ko=lang==='ko',L=function(a,b){return ko?a:b;},bill='<button class="lk" data-act="bill">'+t('billing')+' →</button>',pad='<a class="lk" href="https://paddle.net" target="_blank" rel="noopener">paddle.net →</a>',shop='<a class="lk" href="#/billing">'+t('billT')+' →</a>';
  return {auto:shop,zero:'<a class="lk" href="#/lessons">'+L('무료 강의 7분 보기','Ver 7 min gratis')+' →</a>',daily:isPaid()?'<a class="lk" href="#/ai">'+L('AI와 계획하기','Planificar con la IA')+' →</a>':shop,tryf:'<a class="lk" href="#/home">'+L('무료로 해 보기','Probar gratis')+' →</a>',gets:shop,pay:'<a class="lk" href="#/lessons">'+L('강의 보러 가기','Ir a mis clases')+' →</a>',
    card:shop,price:shop,twice:bill+pad,nocard:shop,
    refund:'<button class="lk" data-act="bill">'+L('신청할 수 있는 날짜','Hasta cuándo puedo pedirlo')+' →</button>'+pad,
    receipt:pad,parent:shop,share:!GIFTON?'':'<a class="lk" href="#/billing">'+L('선물하기로 가기','Ir a Regalar')+' →</a>',end:bill,gift:'<a class="lk" href="#/billing">'+L('선물하기로 가기','Ir a Regalar')+' →</a>',
    giftin:'<button class="lk" data-act="logout">'+t('logout')+'</button>',
    level:'<a class="lk" href="#/test" data-tr="1">'+L('레벨 테스트 보기','Hacer el test')+' →</a>',
    retest:'<a class="lk" href="#/test" data-tr="1">'+L('레벨 테스트 보기','Hacer el test')+' →</a>',
    lock:'<a class="lk" href="#/lessons">'+L('강의 목록 보기','Ver mis clases')+' →</a>',
    exam:'<a class="lk" href="#/lessons">'+L('강의 목록 보기','Ver mis clases')+' →</a>',
    fail:'<a class="lk" href="#/lessons">'+L('강의 다시 보기','Repasar clases')+' →</a>',
    install:isPaid()?'<a class="lk" href="#/app">'+L('앱 받기','Descargar la app')+' →</a>':shop,
    bug:'<a class="lk" href="#/app">'+L('앱 받기','Descargar la app')+' →</a>',
    addhome:'<a class="lk" href="#/ready">'+L('홈 화면에 추가하기','Agregar a inicio')+' →</a>',
    lostic:'<a class="lk" href="#/ready">'+L('홈 화면에 추가하기','Agregar a inicio')+' →</a>',
    device:'<a class="lk" href="#/app">'+L('앱 받기','Descargar la app')+' →</a>',
    appvid:'<a class="lk" href="#/lessons">'+L('강의 보러 가기','Ir a mis clases')+' →</a>',
    pdf:'<a class="lk" href="#/books">'+L('교재 보기','Ver material')+' →</a>',
    live:'<a class="lk" href="#/lessons">'+L('강의 보러 가기','Ir a mis clases')+' →</a>',
    acct:'<button class="lk" data-act="logout">'+t('logout')+'</button>',
    name:!isPaid()?'':'<a class="lk" href="#/app">'+L('앱 열기','Abrir la app')+' →</a>',
    delete:'<button class="lk" data-act="delopen">'+L('계정 탈퇴','Borrar cuenta')+' →</button>'}[k]||'';
}

/* 채팅 답 그림: 선 아이콘 + 학생 실제 상태 카드 (2026-12-23 율미 요청: 신뢰감 있게) */
function ci(d){return '<svg class="ci" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>';}
var CI={
 pay:ci('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>'),
 card:ci('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/><path d="M15 15l4 4M19 15l-4 4"/>'),
 refund:ci('<path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4h4"/><path d="M12 8v8M9.5 10.5c0-1 1-1.5 2.5-1.5s2.5.6 2.5 1.6-1 1.4-2.5 1.4-2.5.5-2.5 1.5 1 1.5 2.5 1.5 2.5-.5 2.5-1.5"/>'),
 gift:ci('<rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M12 9v12M3 13h18"/><path d="M12 9C10 5 6.5 5.5 7.5 8 8 9 12 9 12 9zM12 9c2-4 5.5-3.5 4.5-1-.5 1-4.5 1-4.5 1z"/>'),
 level:ci('<path d="M4 20h4V12H4zM10 20h4V8h-4zM16 20h4V4h-4z"/>'),
 seed:ci('<path d="M12 21v-8"/><path d="M12 13C12 8 8 6 4 6c0 5 4 7 8 7zM12 11c0-4 3-6 8-6 0 4-3 6-8 6z"/>'),
 bug:ci('<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M12 8v5M12 16.5v.5"/>'),
 lost:ci('<path d="M7 18a5 5 0 0 1-.6-10A6 6 0 0 1 18 9a4.5 4.5 0 0 1-1 9z"/><path d="M12 11v5M9.5 13.5 12 11l2.5 2.5"/>'),
 sound:ci('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/>'),
 video:ci('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>'),
 pdf:ci('<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>'),
 acct:ci('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'),
 ok:ci('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/>'),
 clock:ci('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
 wa:ci('<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c.3 2 2.5 4.2 4.5 4.5l1.2-1.2 1.8.8-.3 1.6c-3.6.4-7.5-3.5-7.1-7.1l1.6-.3.8 1.8z"/>')};
var GLOGO='<svg class="glogo" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.8 6.1C12.3 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.4 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.3.8-4.7l-7.8-6.1C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.8-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.7-4.1-13.6-9.8l-7.8 6.1C6.6 42.6 14.6 48 24 48z"/></svg>';
function vSteps(a){return '<ol class="vst">'+a.map(function(x,i){return '<li><span class="vn">'+(i+1)+'</span>'+(x[0]||'')+'<span>'+x[1]+'</span></li>';}).join('')+'</ol>';}
function vAcct(){return '<div class="vcard vacct">'+GLOGO+'<div><small>'+(lang==='ko'?'지금 로그인한 계정':'Cuenta actual')+'</small><b>'+esc(S.email||'')+'</b></div>'+CI.ok+'</div>';}
function vLevels(){
  var ko=lang==='ko',m=mine();
  var le=lastEnded();if(le)return '<div class="vcard vnone">'+CI.clock+'<div><b>'+esc(endedT(le))+'</b><small>'+endedP()+'</small></div></div>';
  if(!m.length)return '<div class="vcard vnone">'+CI.clock+'<div><b>'+(ko?'아직 결제 기록이 없어요':'Aún no hay pagos')+'</b><small>'+(ko?'확인까지 1~2분 걸릴 수 있어요':'La confirmación tarda 1–2 min')+'</small></div></div>';
  return m.map(function(p){var d=daysTo(p.ends_at),tot=mTotal(p.level),w=Math.max(4,Math.min(100,Math.round(d/tot*100)));
    return '<div class="vcard vlv">'+lvIcon(p.level,'vli')+'<div><b>'+esc(lvName(p.level))+' <em>'+(ko?'열림':'Abierto')+'</em></b><small>'+(ko?fmtDate(p.ends_at)+'까지 · '+t('daysLeft',{d:d}):'Hasta el '+fmtDate(p.ends_at)+' · '+t('daysLeft',{d:d}))+'</small><span class="bar"><i style="width:'+w+'%"></i></span></div></div>';}).join('');
}
function vPic(n,b,sm){return '<div class="vcard">'+img(n,'','vli vpic')+'<div><b>'+b+'</b>'+(sm?'<small>'+sm+'</small>':'')+'</div></div>';}
function vTrio(a){return '<div class="vtrio" style="grid-template-columns:repeat('+a.length+',minmax(0,1fr))">'+a.map(function(x){return '<div>'+x[0]+'<b>'+x[1]+'</b>'+(x[2]?'<small>'+x[2]+'</small>':'')+'</div>';}).join('')+'</div>';}
/* 2026-12-31 16:30 사장님: 기간 · 순서가 있는 답은 흐름 그림으로. 날짜는 그 학생의 실제 날짜(결제가 없으면 '7일 전'처럼), 이미 지난 줄은 뺌
   hfLane = 위에서 아래로 시간 [언제, 칸, 칸?] · hfPath = 왼쪽에서 오른쪽 순서 · hfTwo = 두 막대. 칸 = [모양 o 열림 · a 할 것 · c 닫힘, 제목, 작은 글] */
function hfCell(c,w){return '<div class="hf-'+c[0]+(w?' hf-w':'')+'"><b>'+c[1]+'</b>'+(c[2]?'<small>'+c[2]+'</small>':'')+'</div>';}
function hfLane(head,rows){var two=!!head;return '<div class="hfl'+(two?' two':'')+'">'+(two?'<span></span><span class="hf-h">'+head[0]+'</span><span class="hf-h">'+head[1]+'</span>':'')+rows.map(function(r){return '<span class="hf-t">'+r[0]+'</span>'+(r[2]?hfCell(r[1])+hfCell(r[2]):hfCell(r[1],two));}).join('')+'</div>';}
function hfPath(a){return '<ol class="hfp">'+a.map(function(x){return '<li class="'+(x[3]||'')+'"><span>'+x[0]+'</span><b>'+x[1]+'</b>'+(x[2]?'<small>'+x[2]+'</small>':'')+'</li>';}).join('')+'</ol>';}
function hfDay(ms){return fmtMD(new Date(ms).toISOString());}
function hfEnd(){
  var L=lc,p=mine().filter(function(x){return x.level===curLevel();})[0]||mine()[0],now=Date.now(),D=864e5,H=[L('앱','App'),L('강의 · 교재','Clases y material')],shut=L('닫힘','Se cierra'),open=L('열려 있어요','Abierta'),op2=L('열려 있어요','Sigue abierto'),
    aft=[['c',L('모두 닫힘','Todo cerrado'),L('다시 결제하면 이어져요','Si vuelves a pagar, sigues')]];
  if(!p){var le=lastEnded();if(le)return vLevels();
    return hfLane(H,[[L('7일 전부터','7 días antes'),['o',open],['a',L('무료로 늘리기','Días gratis'),L('씨앗 3일 · 새싹 · 꽃잎 5일','Semilla 3 · Brote y Pétalo 5')]],[L('3일 전부터','3 días antes'),['a',L('AI가 하루 한 번 알려 줘요','La IA te avisa cada día')]],[L('끝나는 날','Último día'),['c',shut],['o',L('늘렸으면 더 열려요','Sigue si sumaste días')]],[L('그 뒤 3개월','3 meses después'),['c',L('기록은 그대로','Tu avance sigue ahí'),aft[0][2]]]]);}
  var e=+new Date(p.ends_at),g=appEnds(),x=g<e-6e4,u=x?true:extUsed(p.level),n=extN(p.level),one=kstN(e)-kstN(now),r=[];if(u===null&&!PAYC.ld)pgLoad();
  if(!u&&e<now+5*365*D)r.push([one>7?hfDay(e-7*D)+L('부터',''):L('지금','Ahora'),['o',open],['a',L('무료로 '+n+'일 늘리기','+'+n+' días gratis'),L('결제 관리에서','En Mis pagos')]]);
  if((x?g:e)>now)r.push([kstN(x?g:e)-kstN(now)>3?hfDay((x?g:e)-3*D)+L('부터',''):L('지금','Ahora'),['a',L('AI가 하루 한 번 알려 줘요','La IA te avisa cada día')]]);
  var c=endClk(new Date(x?g:e).toISOString()),c2=endClk(p.ends_at);
  if(x){r.push([fmtMD(c.d),['c',g>now?shut:L('끝났어요','Terminó'),g>now?c.t:''],['o',op2]]);r.push([fmtMD(c2.d),['c',L('모두 닫힘','Todo cerrado'),c2.t]]);}
  else r.push([fmtMD(c2.d),['c',shut,c2.t],u?['c',L('닫힘','Se cierran'),c2.t]:['o',L('늘리면 '+n+'일 더',n+' días más'),L('','si los sumas')]]);
  r.push([hfDay(+appKeep())+L('까지',''),['c',L('기록은 그대로','Guardamos tu avance'),aft[0][2]]]);
  if(lang!=='ko'){r[r.length-1][0]='Hasta el '+r[r.length-1][0];r.forEach(function(q,i){if(i<r.length-1&&(q[1][0]==='a'||q[2]&&q[2][0]==='a')&&q[0]!=='Ahora')q[0]='Desde el '+q[0];});}
  return hfLane(H,r);}
function hfRefund(){var b=!PAYC.d||PAYC.d.err?null:(PAYC.d.buys||[]).filter(function(x){return x.kind==='buy'&&x.status==='active'&&x.refund_until&&+new Date(x.refund_until)>Date.now();})[0];if(isPaid()&&!PAYC.d&&!PAYC.ld)pgLoad();
  return hfLane(null,[[b?fmtMD(b.at):lc('결제한 날','Día del pago'),['o',lc('결제','Pago')]],[b?lc(fmtMD(b.refund_until)+'까지','Hasta el '+fmtMD(b.refund_until)):lc('14일 안','En 14 días'),['a',lc('환불 신청','Pide el reembolso'),lc('영수증 메일 · paddle.net','Correo del recibo · paddle.net')]],[lc('그다음','Después'),['c',lc('Paddle이 확인','Paddle lo revisa'),lc('환불되면 레벨이 닫혀요','Si se devuelve, el nivel se cierra')]]]);}
function hfExam(){var l=curLevel(),ls=lessonsOf(l),d=ls.filter(function(x){return x.done;}).length,all=ls.length&&d===ls.length,ok=luCert(l),nx={LH:'SS',SS:'GE'}[l];if(!LU)luLoad();var on=ok?2:all?1:0,h=function(i){return i<on?'dn':i===on?'on':'';};
  return hfPath([[CI.video,lc('강의 다 듣기','Clases'),ls.length?d+' / '+ls.length:'',h(0)],[CI.level,lc('레벨 시험','Examen'),'',h(1)],[CI.ok,lc('완료 종이','Hoja de logro'),'',h(2)]].concat(nx?[[lvIcon(nx,'vli'),esc(lvName(nx)),LVOFF[nx]?lc('곧 열려요','Muy pronto'):lc('살 수 있어요','Ya puedes comprarlo'),'']]:[]));}
function hfTwo(){var m=mine().filter(function(p){return p.level==='LH';})[0],a=m?Math.min(60,daysTo(m.ends_at)):20,b=PDAY.SS,row=function(l,n){return '<div class="hfb-r"><span>'+esc(lvName(l))+'</span><div class="hfb-l"><i class="c-'+l+'" style="width:'+Math.max(26,Math.round(n/60*100))+'%">'+lc(n+'일',n+' días')+'</i></div></div>';};
  return '<div class="hfb"><p>'+(m?lc('오늘 새싹을 사면','Si compras Brote hoy'):lc('씨앗이 20일 남았을 때 새싹을 사면','Si te quedan 20 días de Semilla y compras Brote'))+'</p>'+row('LH',a)+row('SS',b)+'</div>';}
function hfNotes(){var p=isPaid(),k=appEnds()?+appKeep():0,e=p?Math.max.apply(null,mine().map(function(x){return +new Date(x.ends_at);})):0;
  return hfLane(null,[[lc('이용 중','Con acceso'),['o',lc('저절로 저장','Se guardan solas'),lc('어느 기기에서나 보여요','En todos tus dispositivos')]],[e?lc(hfDay(e)+'부터','Desde el '+hfDay(e)):lc('끝난 뒤','Al terminar'),['a',lc('3개월 동안 보관','Se guardan 3 meses'),lc('다시 결제하면 그대로 보여요','Si vuelves a pagar, ahí están')]],[lc('3개월 뒤','Tras 3 meses'),['c',lc('지워져요','Se borran')]]]);}
function chVis(k){
  var ko=lang==='ko',lv=curLevel(),m=mine();
  var L=function(a,b){return ko?a:b;};
  switch(k){
  case 'pay':return vLevels()+(m.length?'':vAcct());
  case 'card':return '<div class="vpm">'+['Visa · Mastercard','PayPal','Apple Pay','Google Pay'].map(function(x){return '<span>'+x+'</span>';}).join('')+'</div>'+vSteps([[CI.pay,L('은행 앱 → 해외 · 온라인 결제 켜기','App del banco → activa compras internacionales')],[CI.refund,L('결제 창에서 다시 시도','Intenta otra vez')]]);
  case 'price':return vTrio(['LH','SS','GE'].map(function(l){return [lvIcon(l,'vimg'),esc(lvName(l)),priceHtml(l)+' · '+PDAY[l]+(ko?'일':' días')];}));
  case 'auto':return hfPath([[CI.pay,L('한 번 결제','Pagas una vez')],[CI.clock,L(PDAY[lv]+'일 동안 사용','Lo usas '+PDAY[lv]+' días')],[CI.ok,L('끝나면 멈춤','Al final, se detiene'),L('다시 결제되지 않아요','No se cobra otra vez')]]);
  case 'twice':return vSteps([[CI.pay,L('결제 관리에서 결제 내역 보기','Mira tu historial en Mis pagos')],[CI.refund,L('영수증 메일이나 paddle.net에서 하나 환불 신청','Pide el reembolso de uno desde el correo o paddle.net')]]);
  case 'nocard':return '<div class="vpm">'+['PayPal','Apple Pay','Google Pay',L('가족 카드','Tarjeta de un familiar')].map(function(x){return '<span>'+x+'</span>';}).join('')+'</div><p class="bsm">'+L('가족 카드로 낼 때도 로그인은 내 계정으로 해요. 그래도 안 되면 저에게 알려 주세요.','Con tarjeta de un familiar, entra con tu propia cuenta. Si nada funciona, avísame.')+'</p>';
  case 'refund':return hfRefund();
  case 'receipt':return vSteps([[CI.wa,L('메일함에서 ‘Paddle’ 찾기','Busca “Paddle” en tu correo')],[CI.pay,L('없으면 paddle.net → 결제한 메일 넣기','Si no, paddle.net → escribe tu correo')]])+'<p class="bsm">'+L('판매는 해외 회사 Paddle이 맡아요. 그래서 멕시코 CFDI(factura)는 받기 어려울 수 있어요.','La venta la hace Paddle, una empresa extranjera, así que probablemente no podrás recibir una factura CFDI de México.')+'</p>';
  case 'end':return hfEnd();
  case 'two':return hfTwo();
  case 'notes':return hfNotes();
  case 'gift':return vSteps([[CI.level,L('선물은 씨앗','Se regala Semilla')],[GLOGO,L('받는 분 구글 메일 넣기','Escribe su correo de Google')],[CI.gift,L('그 메일로 로그인하면 열림','Se abre al entrar con ese correo')]]);
  case 'giftin':return vAcct()+vSteps([[CI.gift,L('선물 메일 확인 (보낸 분에게 물어봐요)','Pregunta a quien te regaló qué correo escribió')],[CI.refund,L('다르면 로그아웃 → 그 메일로 로그인','Si es otro, cierra sesión y entra con ese')]]);
  case 'parent':return vSteps([[GLOGO,L('학생 구글 계정으로 로그인','Entra con la cuenta del estudiante')],[CI.pay,L('결제 창에서 보호자 카드 · PayPal','En la ventana de pago, tarjeta o PayPal del adulto')],[CI.ok,L('학생 계정에 바로 열림','Se abre en la cuenta del estudiante')]])+'<p class="bsm">'+L('만 14세 미만은 아직 수업을 신청할 수 없어요.','Por ahora no aceptamos menores de 14 años.')+'</p>';
  case 'share':return vSteps([[GLOGO,L('한 사람 = 구글 계정 하나','Una persona = una cuenta de Google')],[CI.lost,L('같이 쓰면 진도 · 시험 기록이 섞여요','Si la comparten, se mezcla el avance')]].concat(GIFTON?[[CI.gift,L('가족에게는 씨앗 선물','A tu familia, regálale Semilla')]]:[]));
  case 'level':return S.test?'<div class="vcard vlv">'+lvIcon(S.test.level,'vli')+'<div><small>'+L('지난 레벨 테스트','Tu último test')+'</small><b>'+esc(lvName(S.test.level))+'</b><small>'+TSEC[lang][0]+' '+S.test.h+'/6 · '+TSEC[lang][1]+' '+S.test.l+'/7 · '+TSEC[lang][2]+' '+S.test.g+'/12</small></div></div>'
     :'<div class="vcard">'+['LH','SS','GE'].map(function(l){return lvIcon(l,'vli');}).join('')+'<div><b>'+L('25문제 · 약 10분','25 preguntas · unos 10 min')+'</b><small>'+L('한글 → 생활 표현 → 문법','Hangul → Expresiones → Gramática')+'</small></div></div>';
  case 'lock':return vTrio([['LH',L('누구나','Para todos')],['SS',L('씨앗 시험 합격','Aprobar Semilla')],['GE',L('새싹 시험 합격','Aprobar Brote')]].map(function(x){var ok=canBuy(x[0]);return [lvIcon(x[0],'vimg'+(ok?'':' off')),esc(lvName(x[0])),(LVOFF[x[0]]?L('곧 열려요','Muy pronto'):ok?'<em class="vok">'+L('열림','Abierto')+'</em>':x[1])];}));
  case 'exam':return hfExam();
  case 'fail':return vSteps([[CI.video,L('결과에 나온 강의 다시 보기','Repasa las clases que te indica')],[CI.clock,L('내일 다시 · 횟수 제한 없음','Mañana otra vez · sin límite')],[CI.refund,L('볼 때마다 문제가 달라요','Cada vez cambian las preguntas')]]);
  case 'retest':return '<div class="vcard">'+['LH','SS','GE'].map(function(l){return lvIcon(l,'vli');}).join('')+'<div><b>'+L('25문제 · 약 10분','25 preguntas · unos 10 min')+'</b><small>'+L('결과는 씨앗 또는 새싹','Resultado: Semilla o Brote')+'</small></div></div>';
  case 'seed':return '<div class="vsplit"><div>'+img('dk-a','','vimg')+'<small>'+L('앱','App')+'</small><b>'+esc(lvName('LH'))+L('부터',' primero')+'</b></div><div>'+lvIcon(lv==='LH'?'SS':lv,'vimg')+'<small>'+L('강의 · 교재','Clases y material')+'</small><b>'+L('산 레벨부터','Desde tu nivel')+'</b></div></div>';
  case 'install':return vTrio([['<img class="vimg" src="'+IMG+'app-ic.webp" alt="" style="border-radius:22%">','Android','Chrome → ⋮ → '+L('홈 화면에 추가','Agregar a la pantalla principal')],['<img class="vimg" src="'+IMG+'app-ic.webp" alt="" style="border-radius:22%">','iPhone','Safari → ⬆︎ → '+L('홈 화면에 추가','Agregar a inicio')]]);
  case 'bug':return vSteps([[CI.bug,L('앱 완전히 닫고 다시 열기','Cierra y abre la app')],[CI.lost,L('인터넷 연결 확인','Revisa internet')],[CI.video,L('안드로이드 = 크롬 · 아이폰 = 사파리','Android = Chrome · iPhone = Safari')],[CI.refund,L('앱을 지우고 다시 설치 (저장된 기록은 계정에 있어요)','Elimínala e instálala otra vez (lo guardado sigue en tu cuenta)')]]);
  case 'webbug':return vSteps([[CI.refund,L('새로고침 (폰은 화면을 아래로 당기기)','Recarga (en el celular, desliza hacia abajo)')],[CI.video,L('크롬이나 사파리 최신 버전으로 열기','Abre en Chrome o Safari actualizados')],[CI.wa,L('그래도 안 되면 화면 캡처와 함께 알려 주기','Si sigue, avísame con una captura')]]);
  case 'sound':return vSteps([[CI.sound,L('볼륨 올리기','Sube el volumen')],[CI.bug,L('아이폰 무음 스위치 끄기','Quita el modo silencio')],[CI.wa,L('블루투스 이어폰 확인','Revisa tus audífonos Bluetooth')],[CI.refund,L('닫았다가 다시 열기','Cierra y vuelve a abrir')]]);
  case 'lost':return vAcct()+'<div class="vcard">'+CI.lost+'<div><b>'+L('자동 저장','Guardado automático')+'</b><small>'+L('인터넷이 되면 15초쯤마다 계정에 저장돼요','Con internet se guarda cada ~15 s')+'</small></div></div>';
  case 'addhome':case 'lostic':return vTrio([['<img class="vimg" src="'+IMG+'me-icon-192.png" alt="" style="border-radius:22%">','Android','Chrome → ⋮ → '+L('홈 화면에 추가','Agregar a la pantalla principal')],['<img class="vimg" src="'+IMG+'me-icon-192.png" alt="" style="border-radius:22%">','iPhone','Safari → ⬆︎ → '+L('홈 화면에 추가','Agregar a inicio')]]);
  case 'relog':return vAcct();
  case 'device':return vAcct()+vTrio([[img('dk-a','','vimg'),L('폰','Celular')],[img('dk-v','','vimg'),L('컴퓨터','Compu')]]);
  case 'carrot':return vPic('tosuni-music',L('공부할수록 쑥쑥','Ganas más al estudiar'),L('진짜 돈으로는 살 수 없어요','No se compran con dinero'));
  case 'appvid':return '<div class="vsplit"><div>'+img('dk-v','','vimg')+'<small>'+L('학생 공간','Tu espacio')+'</small><b>'+L('강의 · 교재','Clases y material')+'</b></div><div>'+img('dk-a','','vimg')+'<small>'+L('앱','App')+'</small><b>'+L('매일 10~20분 연습','10–20 min diarios')+'</b></div></div>';
  case 'video':return vLevels();
  case 'pdf':return '<div class="vbook">'+img('book-LH-1','','')+'<div><b>'+L('내 수업 → 교재 고르기 → 입장하기','Mi clase → elige el material → entra')+'</b><small>'+(isPaid()?L('화면에서 보기 · 인쇄 가능','En pantalla o impreso'):L('무료 6쪽','6 páginas gratis'))+'</small></div></div>';
  case 'live':return vTrio([[img('dk-v','','vimg'),L('녹화 강의','Clases'),L('약 30분','grabadas · ~30 min')],[img('dk-b','','vimg'),L('교재','Material')],[img('dk-a','','vimg'),L('앱','App'),L('매일 연습','Práctica diaria')]]);
  case 'cert':return vSteps([[CI.level,L('시험 합격','Apruebas el examen')],[CI.ok,L('학생 공간에 완료 종이','Hoja de logro en tu espacio')]]);
  case 'acct':return vAcct();
  case 'name':return '<div class="vcard"><span class="acp">'+esc((S.name||S.email||'?').charAt(0).toUpperCase())+'</span>'+'<div><small>'+L('지금 이름','Tu nombre ahora')+'</small><b>'+esc(S.name||'—')+'</b></div></div>';
  case 'langq':return '<div class="lang vlang"><button data-lang="ko" class="'+(ko?'on':'')+'">한국어</button><button data-lang="es" class="'+(!ko?'on':'')+'">Español</button></div>';
  case 'delete':return '<p class="bsm">'+L('이용 기간이 남았으면 계정과 회원권은 두고 공부 기록만 지워져요. 기간이 없으면 계정이 지워지고 되돌릴 수 없어요.','Si aún tienes acceso, se borra solo tu progreso. Si no, se borra la cuenta y no se puede deshacer.')+'</p>';
  }
  return '';
}
function chQ(k){var q=CHQ.filter(function(x){return x[0]===k;})[0];return q?q[lang==='ko'?2:3]:'';}
function chSplit(h){if(h.replace(/<[^>]+>/g,'').length<150)return [h,''];var m=h.match(/^(.+?[.!?。])\s+(.+)$/);if(!m)return [h,''];if(m[1].replace(/<[^>]+>/g,'').length<24){var n=m[2].match(/^(.+?[.!?。])\s+(.+)$/);return n?[m[1]+' '+n[1],n[2]]:[h,''];}return [m[1],m[2]];}
var CHTI=['pay','level','bug','video'];
var CHTECH={bug:1,webbug:1,sound:1,video:1,lost:1,install:1};
function chTech(k){if(k==='install'&&!isPaid())return false;return CHTECH[k]||(k==='pay'&&!mine().length);}
function chReport(k){var ko=lang==='ko',d=new Date();return waLink(chQ(k),(ko?'[오류 알림] 어떤 화면에서, 무엇을 눌렀을 때 생겼는지 적어 주세요:\n\n':'[Aviso de error] Cuéntame en qué pantalla y qué tocaste:\n\n')+'— '+(ko?'화면':'Pantalla')+': '+innerWidth+'×'+innerHeight+' · '+d.toLocaleString(ko?'ko-KR':'es',{dateStyle:'short',timeStyle:'short'})+' ('+(Intl.DateTimeFormat().resolvedOptions().timeZone||'')+')');}
function chNext(k){var a=chList().filter(function(q){return q[1]===(CH.tp||0);}),i=0;a.forEach(function(q,j){if(q[0]===k)i=j;});var o=[];for(var n=1;n<a.length&&o.length<3;n++)o.push(a[(i+n)%a.length]);return o;}
function chPick(k){
  /* 채팅 느낌: 내 질문 말풍선 → 율미 '•••' → 미리 써 둔 답. 새 대화를 쌓지 않고 한 번에 한 질문만 보여요 */
  var red=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  CH.sel=k;CH.wa=0;CH.ok=0;CH.typing=red?0:1;route();chSee();
  if(!red)setTimeout(function(){if(CH.sel!==k)return;CH.typing=0;if(location.hash.indexOf('help')>=0){route();chSee();}},650);
}
function chSee(){setTimeout(function(){var q=document.querySelectorAll('.chz .bq');var a=q[q.length-1];if(!a)return;var r=a.getBoundingClientRect(),bar=document.querySelector('.rail'),off=bar&&bar.offsetWidth?bar.getBoundingClientRect().bottom+12:20;if(r.top>innerHeight*.5||r.top<off){var red=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;window.scrollTo({top:scrollY+r.top-off,behavior:red?'auto':'smooth'});}},40);}
/* 2026-12-31 사장님(시안 4): 고르기만 하는 채팅. 아래 칸은 모양만이고, 율미가 직접 답해야 할 때만 초록 WhatsApp 버튼으로 켜져요
   CH.wa 1 = 아직 안 됨 · 2 = 목록에 없는 질문, CH.ok = 해결됨. 오류 · 결제 막힘(chTech)은 답과 함께 바로 켜짐 */
function chWaUrl(){var k=CH.sel;if(CH.typing)return '';if(CH.wa===2)return waLink('','');if(!k||CH.ok)return '';return chTech(k)?chReport(k):CH.wa?waLink(chQ(k),''):'';}
function chWaBar(){
  var ko=lang==='ko',u=chWaUrl(),ic='<i class="chw-i">'+CI.wa+'</i>';
  return u?'<a class="chw on" href="'+u+'" target="_blank" rel="noopener"><span>'+(ko?'WhatsApp으로 율미에게 보내기':'Escribir por WhatsApp')+'</span>'+ic+'</a>'
    :'<div class="chw" aria-hidden="true"><span>'+(ko?'질문을 골라 주세요':'Elige una pregunta')+'</span>'+ic+'</div>';
}
function vHelp(){
  var ko=lang==='ko',tp=CH.tp,k=CH.sel,L=function(a,b){return ko?a:b;};
  /* 움직임(12/31 11:18 사장님): 누를 때마다 화면을 새로 그리므로, 새로 생긴 말풍선만 움직이게 이름으로 가려요. 차례로 0.16초씩 */
  if(shell._r!=='help')CH.pl=0;var old=shell._r==='help'?(CH.pv||[]):[],now=[],nn=0,nw=function(key){now.push(key);return old.indexOf(key)<0?' nw" style="--d:'+(nn++*.16).toFixed(2)+'s':'';};
  var yo=function(key,html,cls){return '<div class="ba'+(cls?' '+cls:'')+nw(key)+'"><div class="bab">'+html+'</div></div>';};
  var me=function(txt,x){return '<div class="bq'+nw('me'+txt)+'"><p>'+esc(txt)+'</p>'+(x||'')+'</div>';};
  var ql=function(arr){return '<ul class="chl2">'+arr.map(function(q){return '<li><button data-ch="'+q[0]+'">'+esc(q[ko?2:3])+'</button></li>';}).join('')+'</ul>';};
  var row=function(act,txt,x){return '<li><button data-act="'+act+'"'+(x||'')+'>'+esc(txt)+'</button></li>';};
  var other=L('다른 걸 묻고 싶어요','Tengo otra pregunta'),send='<p>'+L('아래 초록 버튼을 누르면 WhatsApp이 열려요. 화면 캡처도 거기서 보내면 돼요.','Toca el botón verde y se abre WhatsApp. Ahí también puedes mandarme una captura.')+'</p>';
  var body=yo('hi','<p>'+(S.name?esc(ko?S.name+', 안녕하세요!':'¡Hola, '+S.name+'!')+' ':L('안녕하세요! ','¡Hola! '))+L('지금은 막 문을 연 때라 작은 불편도 큰 도움이 돼요. 무엇이 궁금해요?','Estamos empezando, así que cada detalle que me cuentes ayuda mucho. ¿Qué necesitas?')+'</p>'+
    (tp==null&&!k&&CH.wa!==2?'<ul class="chl2'+(CH.pl?'':' nr')+'">'+CHG[lang].map(function(g,gi){return row('chtp',g,' data-tp="'+gi+'"');}).join('')+row('chother',other)+'</ul>':''));
  if(CH.wa===2)body+=me(other,'<button class="chz-x" data-act="chtpx">'+L('처음으로','Volver al inicio')+'</button>')+yo('oth','<p>'+L('좋아요, 제가 직접 답할게요.','Claro, te respondo yo.')+'</p>'+send);
  else{
    if(tp!=null){body+=me(CHG[lang][tp],'<button class="chz-x" data-act="chtpx">'+L('주제 바꾸기','Cambiar tema')+'</button>');
      if(!k){var all=chList().filter(function(q){return q[1]===tp;}),sh=CH.more?all:all.slice(0,4);
        body+=yo('tp'+tp+(CH.more?1:0),'<p>'+L('많이 묻는 질문이에요.','Esto es lo que más me preguntan.')+'</p>'+ql(sh).replace('</ul>',(all.length>4&&!CH.more?row('chmore',L('더 보기','Ver más')+' ('+(all.length-4)+')'):'')+row('chother',other)+'</ul>'));}}
    if(k){body+=me(chQ(k),'<button class="chz-x" data-act="chqx">'+L('다른 질문','Otra pregunta')+'</button>');
      if(CH.typing)body+=yo('ty'+k,'<span class="btyp" aria-label="'+L('답을 쓰는 중','Escribiendo')+'"><i></i><i></i><i></i></span>');
      else{var sp=k==='refund'||k==='daily'||k==='auto'?[chAns(k),'']:chSplit(chAns(k)),te=chTech(k),yes=te?L('해결됐어요','Ya funciona'):L('알겠어요','Me quedó claro'),no=te?L('아직 안 돼요','Sigue sin funcionar'):L('더 물어보고 싶어요','Todavía tengo dudas');
        body+=yo('a'+k,'<p class="chal">'+sp[0]+'</p><div class="cbv">'+chVis(k)+'</div>'+(sp[1]?'<details class="cbm"><summary>'+L('자세히 보기','Ver más')+'</summary><p>'+sp[1]+'</p></details>':'')+(chLinks(k)?'<p class="chl">'+chLinks(k)+'</p>':'')+
          (CH.ok||CH.wa?'':'<ul class="chl2 chfb">'+row('chok',yes)+row('chno',no)+'</ul>'),'chz-ans');
        if(CH.ok)body+=me(yes)+yo('ok'+k,'<p>'+L('다행이에요! 또 궁금한 게 있으면 골라 주세요.','¡Qué bueno! Si tienes otra duda, elígela aquí.')+'</p>'+ql(chNext(k).slice(0,2)));
        else if(CH.wa)body+=me(no)+yo('no'+k,'<p>'+L('그럼 제가 직접 볼게요.','Entonces lo reviso yo.')+'</p>'+send);}
    }}
  var rest='<div class="chz-un"><details class="chz-all"><summary>'+L('모든 질문 보기','Ver todas las preguntas')+'</summary>'+CHG[lang].map(function(g,gi){return '<p class="chz-k">'+esc(g)+'</p>'+ql(chList().filter(function(q){return q[1]===gi;}));}).join('')+'</details></div>';
  CH.pv=now;CH.pl=tp==null&&!k&&CH.wa!==2?1:0;var on=chWaUrl()?1:0,bar=chWaBar();if(on&&!(shell._r==='help'&&CH.on))bar=bar.replace('chw on','chw on nw').replace('<span>','<span style="--d:'+(nn*.16).toFixed(2)+'s">');CH.on=on;
  return shell('help','<div class="chz chz4"><div class="chz-hd"><span class="chav">'+img('yoolmi-smile','')+'</span><div><b>'+L('율미','Yoolmi')+'</b><small>'+L('<i>자동 답변</i> · <i>WhatsApp은 보통 24시간 안에</i>','<i>Respuestas automáticas</i> · <i>WhatsApp: 24 h</i>')+'</small></div></div>'+
    '<div class="chbody chz-b" aria-live="polite">'+body+'</div>'+bar+'</div>'+rest+legal());
}

