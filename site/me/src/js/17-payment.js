/* ---------- 결제 (Paddle, 2026-12-23) ---------- */
function payCfg(){
  if(PAY.cfg)return Promise.resolve(PAY.cfg);
  if(DEMO)return Promise.resolve(PAY.cfg={env:null});
  return Promise.all([rpc('pay_checkout_config'),hmLoad()]).then(function(z){var c=z[0];PAY.cfg=c||{env:null};var p=PAY.cfg.prices||{};
    ['LH','SS','GE','ALL'].forEach(function(l){if(p[l]){PRICE[l]=+p[l].usd;if(p[l].regular)PREG[l]=+p[l].regular;if(+p[l].days)PDAY[l]=+p[l].days;}});return PAY.cfg;}).catch(function(){return PAY.cfg={env:null};});
}
function payJs(){
  if(window.Paddle)return Promise.resolve(window.Paddle);
  return new Promise(function(ok,no){var s=document.createElement('script');s.src='https://cdn.paddle.com/paddle/v2/paddle.js';s.onload=function(){window.Paddle?ok(window.Paddle):no();};s.onerror=no;document.head.appendChild(s);});
}
function payInit(P,c){
  if(PAY.init)return;if(c.env==='sandbox')P.Environment.set('sandbox');
  P.Initialize({token:c.token,eventCallback:function(ev){
    if(!ev)return;var fk={'checkout.loaded':'open','checkout.closed':'close','checkout.completed':'done','checkout.payment.failed':'fail'}[ev.name];if(fk)flow('pay',fk+'-'+PAY.lv,1);
    if(ev.name==='checkout.completed'){if(PAY.lv==='gift')giftWatch();else payWatch(PAY.lv);}
    if(ev.name==='checkout.payment.failed'){PAY.fail=1;buyMsg(PAY.lv,'<b>'+lc('결제가 되지 않았어요.','El pago no se completó.')+'</b> '+esc(t('payHelp'))+(PAY.lv!=='gift'&&hmOn(PAY.lv)?' <button class="lk" data-hm="oxxo" data-l="'+PAY.lv+'">'+lc('OXXO나 계좌이체로 내기','Pagar en OXXO o por transferencia')+' →</button>':'')+' <a class="lk" href="#/help">'+t('help')+' →</a>');}
    if(ev.name==='checkout.closed'){PAY.busy=false;var m=document.getElementById('buy-'+PAY.lv);if(m&&!PAY.poll){if(PAY.fail)m.scrollIntoView({block:'center',behavior:'smooth'});/* 카드가 거절된 뒤 창을 닫으면 안내를 남겨 둠(12/31) */else m.hidden=true;}}
  }});PAY.init=true;
}
/* 학생 나라 가격: 위치는 Paddle.js가 IP로 알아봐요. 세금이 들어간 최종 금액(total)을 보여 줘요. */
function payLocal(){
  if(PAY.loc||DEMO)return;PAY.loc=true;
  payCfg().then(function(c){
    var p=c&&c.prices||{},ids=['LH','SS','GE','ALL'].filter(function(l){return p[l];});
    if(!c||!c.token||!ids.length){PAY.loc=false;return;}
    return payJs().then(function(P){payInit(P,c);
      return P.PricePreview({items:ids.map(function(l){return {priceId:p[l].id,quantity:1};})});
    }).then(function(r){
      var li=r&&r.data&&r.data.details&&r.data.details.lineItems||[];
      ids.forEach(function(l){var x=li.filter(function(i){return i.price&&i.price.id===p[l].id;})[0];
        var f=x&&x.formattedTotals&&x.formattedTotals.total;if(f)LOC[l]=f.replace(/[.,]00(?!\d)/,'')/* 끝의 .00은 빼서 짧게(12/31) */+(r.data.currencyCode&&!/[A-Za-z]/.test(f)&&!/^(EUR|KRW)$/.test(r.data.currencyCode)?' '+r.data.currencyCode:'');});
      document.querySelectorAll('[data-amt]').forEach(function(e){e.innerHTML=priceHtml(e.dataset.amt,1);});
      document.querySelectorAll('[data-reg]').forEach(function(e){e.hidden=true;});document.querySelectorAll('[data-tax]').forEach(function(e){e.hidden=false;});
      if(LOC.ALL&&/^#\/?(billing|pick|test)/.test(location.hash)&&!PAY.busy&&document.querySelector('.lp,.li3')){var sy=scrollY;route();window.scrollTo(0,sy);}
    });
  }).catch(function(){PAY.loc=false;});
}
function myUid(){try{var a=store();var b=a.at.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');return JSON.parse(decodeURIComponent(escape(atob(b)))).sub;}catch(e){return null;}}
function buyMsg(l,html){var m=document.getElementById('buy-'+l);if(m){m.hidden=false;m.innerHTML=html;m.scrollIntoView({block:'nearest',behavior:'smooth'});}}
/* 2026-12-28 14:01 사장님: 이용 중인 레벨이 있는데 다른 레벨을 사거나 같은 레벨을 다시 살 때, 결제창 앞에서 기간 규칙을 날짜로 반드시 설명. '알겠어요'를 눌러야 결제창이 열림 */
function bwEnd(from,n){var k=new Date(new Date(from).getTime()+32400000+n*86400000).toISOString().slice(0,10);return k+'T23:59:59+09:00';}
function bwNeed(){return mine().filter(function(p){return daysTo(p.ends_at)<3650;});}
function bwOpen(l){var a=bwNeed().slice().sort(function(x,y){return LVORD[x.level]-LVORD[y.level];}),all=l==='ALL',nm=all?lc('세 레벨','los tres niveles'):lvName(l),n=PDAY[l],
    same=a.filter(function(p){return p.pack||p.level===l;}).sort(function(x,y){return new Date(y.ends_at)-new Date(x.ends_at);})[0],oth=a.filter(function(p){return !same||(!all&&p.level!==l&&!p.pack);}),
    ne=bwEnd(same?same.ends_at:Date.now(),n),row=function(ic,b,d,sm,c){return '<li'+(c?' class="'+c+'"':'')+'>'+ic+'<p><b>'+b+'</b><span>'+d+'</span></p><em>'+sm+'</em></li>';},dl=function(d){return lc(d+'일',d===1?'1 día':d+' días');};
  var rows=oth.map(function(p){var d=daysTo(p.ends_at);return row(lvIcon(p.level,''),esc(lvName(p.level)),lc(fmtMD(p.ends_at)+'까지 그대로','Sigue hasta el '+fmtMD(p.ends_at)),lc(d+'일 남음',d===1?'Queda 1 día':'Quedan '+d+' días'));}).join('')+
    row(all?LV3():lvIcon(l,''),esc(all?lc('세 레벨','Los tres niveles'):nm),same?lc(fmtMD(same.ends_at)+' → '+fmtMD(ne)+'까지','Del '+fmtMD(same.ends_at)+' al '+fmtMD(ne)):lc('오늘부터 '+fmtMD(ne)+'까지','Desde hoy hasta el '+fmtMD(ne)),(same?'+':'')+dl(n),'nw '+(all?'':l));
  var on=oth.map(function(p){return lvName(p.level);}),big=same?lc('지금 끝나는 날 뒤로 '+n+'일이 이어져요.'+(appShut()?' 앱도 바로 다시 열려요.':''),'Los '+n+' días empiezan cuando termine tu acceso actual.'+(appShut()?' La app se abre otra vez enseguida.':''))
      :oth.length===1?lc(on[0]+'의 남은 '+daysTo(oth[0].ends_at)+'일은 '+nm+'에 더해지지 않아요.','Los días que te quedan de '+on[0]+' no se suman a '+nm+'.')
      :lc('다른 레벨의 남은 날은 '+nm+'에 더해지지 않아요.','Los días que te quedan de otros niveles no se suman a '+nm+'.'),
    sub=same?(oth.length?lc('다른 레벨의 끝나는 날은 바뀌지 않아요.','Las fechas de tus otros niveles no cambian.'):''):all?lc('결제한 날부터 세 레벨을 같이 세요. 새싹과 꽃잎은 앞 레벨 시험에 합격하면 열려요.','Los tres niveles cuentan desde el día del pago. Brote y Pétalo se abren al aprobar el examen anterior.')
      :lc('레벨마다 결제한 날부터 따로 세요. 오늘 결제하면 오늘부터 기간이 같이 지나가요.','Cada nivel cuenta desde el día que lo pagas. Si pagas hoy, los días de tus niveles corren al mismo tiempo.');
  var w=document.getElementById('bwm');if(!w){w=document.createElement('div');w.id='bwm';w.className='bmw';document.body.appendChild(w);}
  document.documentElement.classList.add('bmon');
  w.innerHTML='<div class="bmsc" data-bwx></div><div class="bm bw" role="dialog" aria-modal="true" aria-labelledby="bwh"><div class="bmhd"><h2 id="bwh">'+lc('결제 전에 기간을 확인해요','Antes de pagar, revisa tus fechas')+'</h2></div><div class="bmbd"><ul class="bwl">'+rows+'</ul><p class="bwb">'+esc(big)+'</p>'+(sub?'<p class="bws">'+esc(sub)+'</p>':'')+
    '<button class="pill bwg" data-bwg="'+l+'">'+lc('알겠어요, 결제할게요','Entendido, quiero pagar')+'</button><button class="lk bwn" data-bwx>'+lc('나중에 할게요','Ahora no')+'</button></div></div>';
  w._b=document.activeElement;var g=w.querySelector('.bwn');if(g)g.focus({preventScroll:true});}
function bwClose(){var w=document.getElementById('bwm');if(!w)return;var b=w._b;w.remove();document.documentElement.classList.remove('bmon');try{if(b&&b.isConnected)b.focus({preventScroll:true});}catch(e){}}
document.addEventListener('click',function(e){var g=e.target.closest&&e.target.closest('[data-bwg]');if(g){var l=g.dataset.bwg;bwClose();buy(l,1);return;}if(e.target.closest&&e.target.closest('[data-bwx]'))bwClose();});
document.addEventListener('keydown',function(e){var w=document.getElementById('bwm');if(!w)return;if(e.key==='Escape')bwClose();else if(e.key==='Tab'){var f=[].slice.call(w.querySelectorAll('button')),i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus();}});
window.addEventListener('hashchange',bwClose);
function buy(l,ok,card){
  if(PAY.busy)return;if(LVOFF[l]){toast(lc('곧 열려요','Muy pronto'));return;}
  if(!canBuy(l)&&!mine().some(function(p){return p.level===l;})){TS={i:0,a:[],res:null,busy:false};location.hash='#/test';return;}
  if(!payOpen(l)){buyMsg(l,paySoon(l));return;}
  if(payHeld(l)){payWatch(l);return;}
  if(!ok&&bwNeed().length){bwOpen(l);return;}
  Promise.all([payCfg(),PAY.hm?0:hmLoad()]).then(function(z){var c=z[0];
    var pr=c&&c.prices&&c.prices[l],uid=myUid();
    if(!card&&hmOn(l)){hmOpen(l,DEMO||!!(c&&c.token&&pr));return;}
    if(!c||!c.token||!pr||!uid){buyMsg(l,paySoon(l));return;}
    PAY.busy=true;PAY.fail=0;buyMsg(l,esc(t('paying')));
    /* 결제표: 서버가 살 수 있는지 확인하고 줘요. 결제 알림 때 다시 확인해요. */
    Promise.all([payJs(),rpc('pay_ticket_v2',{p_level:l,p_gift_to:null,p_terms:TERMSV,p_lang:lang})]).then(function(a){var P=a[0],tk=a[1]||{};
      if(!tk.ok){PAY.busy=false;S.can=S.can||{};S.can[l]=false;route();toast(t('payNo'));return;}
      payInit(P,c);PAY.lv=l;
      P.Checkout.open({items:[{priceId:pr.id,quantity:1}],customer:S.email?{email:S.email}:undefined,
        customData:{user_id:uid,level:l,ticket:tk.ticket},
        settings:{displayMode:'overlay',theme:'light',locale:lang==='ko'?'ko':'es',allowLogout:false,showAddDiscounts:false}});
    }).catch(function(){PAY.busy=false;buyMsg(l,(window.Paddle?esc(t('payErr')):'<b>'+lc('결제 창이 막혔어요.','Algo bloqueó la ventana de pago.')+'</b> '+lc('광고 차단기를 끄고 새로고침하거나 다른 브라우저로 열어 보세요. 세금까지 더한 값은 결제 창에 나와요.','Desactiva tu bloqueador de anuncios y recarga la página, o prueba con otro navegador. El total con impuestos aparece en la ventana de pago.'))+' <a class="lk" href="#/help">'+t('help')+' →</a>');});
  });
}
/* 2026-12-31 사장님 "네가 고쳐": 돈은 냈는데 늦게 열릴 때 두 번 결제하지 않게. 결제가 끝난 때를 이 기기에 30분 적어 두고, 열릴 때까지 '결제하기'를 잠그고 계속 확인 */
function payHeld(l){try{var o=JSON.parse(localStorage.getItem('yl-payw')||'null');if(!o||o.l!==l||o.u!==myUid()||Date.now()-o.t>=18e5)return false;if(payEnd(S,l)!==o.h){payHold(0);return false;}/* 그사이 열렸음 */return true;}catch(e){return false;}}
function payHold(l){try{l?localStorage.setItem('yl-payw',JSON.stringify({l:l,u:myUid(),t:Date.now(),h:payEnd(S,l)})):localStorage.removeItem('yl-payw');}catch(e){}}
function payLockUi(l){[].forEach.call(document.querySelectorAll('[data-buy="'+l+'"]'),function(b){b.disabled=true;});}
function payEnd(j,l){return payOwn(j,l).map(function(p){return p.ends_at;}).sort().pop()||'';}
function payOwn(j,l){return (j.purchases||[]).filter(function(p){return p.active&&(l==='ALL'?p.pack:p.level===l);});}
function payWatch(l){
  var n=0,my=PAY.wid=(PAY.wid||0)+1,had=payEnd(S,l),late=function(){return payHeld(l)&&PAY.t0&&Date.now()-PAY.t0>45e3;};
  if(!payHeld(l))payHold(l);if(!PAY.t0)PAY.t0=Date.now();PAY.poll=1;payLockUi(l);buyMsg(l,esc(t(late()?'payLate':'payWait')));
  (function tick(){
    if(my!==PAY.wid)return;n++;rpc('my_space').then(function(j){
      if(my!==PAY.wid)return;var ac=payOwn(j,l),ok=ac.length&&payEnd(j,l)!==had;if(ok&&l==='ALL')l=ac[0].level;
      if(ok){var ad=S.admin;S=j;S.admin=ad;PAY.poll=0;PAY.busy=false;PAY.t0=0;payHold(0);try{window.Paddle.Checkout.close();}catch(e){}RD={lv:l,steps:0,done:0};location.hash='#/ready';route();return;}
      again();
    }).catch(again);
    function again(){if(my!==PAY.wid)return;if(!payHeld(l)){PAY.poll=0;PAY.busy=false;PAY.t0=0;return;}
      if(late()){PAY.busy=false;payLockUi(l);var m=document.getElementById('buy-'+l);if(m&&m.dataset.w!=='late'){m.dataset.w='late';m.hidden=false;m.innerHTML=esc(t('payLate'))+' <a class="lk" href="#/help">'+t('help')+' →</a>';}}
      setTimeout(tick,n<30?2000:10000);}
  })();
}
/* 2026-12-31: 다른 곳에서 환불 · 결제가 끝난 뒤 열어 둔 창으로 돌아오면(1분 넘게 떠났을 때) 이용권이 달라졌는지 보고, 달라졌을 때만 화면을 다시 그림 */
var ACC={t:Date.now()};
function accSig(j){return (j.purchases||[]).filter(function(p){return p.active;}).map(function(p){return p.level+p.ends_at;}).sort().join();}
function accCheck(){if(DEMO||document.hidden||!BOOTED||!S||PAY.busy||PAY.poll||Date.now()-ACC.t<6e4)return;ACC.t=Date.now();
  rpc('my_space').then(function(j){if(!S||PAY.poll||accSig(j)===accSig(S))return;var less=mine().length>(j.purchases||[]).filter(function(p){return p.active;}).length,ad=S.admin;S=j;S.admin=ad;PAYC.ld=0;PAYC.d=null;
    if(less)location.hash='#/pick';route();}).catch(function(){});}
document.addEventListener('visibilitychange',accCheck);window.addEventListener('focus',accCheck);setInterval(accCheck,6e5);
function legal(){return '<p class="sm" style="margin-top:18px"><a class="lk" href="/privacy'+(lang==='es'?'#es':'')+'">'+t('legal')+'</a> · <a class="lk" href="/terms'+(lang==='es'?'#es':'')+'">'+t('terms')+'</a></p>';}
/* 2026-12-25 출시 점검 P0-1: 인스타 · 틱톡 · 페북 앱 안 브라우저는 구글이 로그인을 막아요(403 disallowed_useragent). 먼저 Chrome · Safari로 열도록 안내 */
var INAPP=/Instagram|FBAN|FBAV|FB_IAB|FBIOS|Line\/|KAKAOTALK|TikTok|musical_ly|BytedanceWebview|Snapchat|Twitter|LinkedInApp|Pinterest|; wv\)/i.test(navigator.userAgent),IOSD=/iPhone|iPad|iPod/.test(navigator.userAgent);
var GSVG='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.8 6.1C12.3 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.4 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.3.8-4.7l-7.8-6.1C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.8-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.7-4.1-13.6-9.8l-7.8 6.1C6.6 42.6 14.6 48 24 48z"/></svg>';
/* 로그인 화면(coreanayoolmi.com/login, 로그인 안 한 /me도 같음). 2027-01-01 09:09 사장님 시안 1번 '햇살 드는 한지 벽' */
function inappBox(){if(!FL.ia){FL.ia=1;flow('login','inapp',1);if(IOSD&&flQ()&&!/[?&]fv=/.test(location.search))try{history.replaceState(null,'',location.pathname+location.search+(location.search?'&':'?')+flQ()+location.hash);}catch(e){}}var ko=lang==='ko',u=location.origin+'/login',fq=flQ(),it='intent://'+location.host+'/me?go=google'+(fq?'&amp;'+fq:'')+'#Intent;scheme=https;package=com.android.chrome;end';
  return (IOSD?'<p class="lgs">'+(ko?'인스타그램 · 틱톡 안에서는 구글 로그인이 막혀 있어요. Safari에서 열면 바로 돼요.':'Dentro de Instagram o TikTok, Google no deja iniciar sesión. En Safari funciona al instante.')+'</p>'+
    '<ol class="lgo"><li>'+(ko?'오른쪽 위(또는 아래) <b>···</b> 를 눌러요':'Toca <b>···</b> arriba (o abajo) a la derecha')+'</li><li>'+(ko?'<b>외부 브라우저에서 열기</b>를 골라요':'Elige <b>Abrir en el navegador</b>')+'</li></ol>'
   :'<p class="lgs">'+(ko?'누르면 Chrome에서 열리고 바로 이어져요':'Se abrirá en Chrome para que entres')+'</p><a class="gbtn" href="'+it+'">'+GSVG+t('google')+'</a>')+
   '<p class="lgm2"><button class="lk" data-act="cplink" data-u="'+esc(u)+'">'+(ko?'주소 복사하기':'Copiar el enlace')+'</button><button class="lk" data-act="login">'+(ko?'그래도 여기서 해 보기':'Intentar aquí de todos modos')+'</button></p>';}
function vLogin(err,expired){
  document.title=lang==='ko'?'로그인 · Coreana Yoolmi':'Iniciar sesión · Coreana Yoolmi';
  var ko=lang==='ko',home=ko?'/ko':'/',logo='<img class="lgm" src="'+IMG+'me-mark.webp" alt="Coreana Yoolmi" width="160" height="155">';
  return '<div class="login"><div class="lgt"><button data-lang="ko"'+(ko?' class="on"':'')+'>한국어</button><button data-lang="es"'+(ko?'':' class="on"')+'>Español</button></div>'+
    '<div class="card">'+(SA?logo:'<a href="'+home+'" aria-label="'+t('backHome')+'">'+logo+'</a>')+'<h1 class="hand">'+t('loginT')+'</h1>'+
    (INAPP&&!err?inappBox():
      '<p class="lgs">'+(expired?(ko?'로그인 시간이 끝났어요. 다시 들어오면 그대로 이어져요.':'Tu sesión terminó. Vuelve a entrar y sigue donde ibas.'):SA?lc('결제한 구글 계정으로 들어오면 내 수업이 바로 열려요.','Entra con la cuenta de Google con la que pagaste y verás tus clases.'):t('loginP'))+'</p>'+
      '<button class="gbtn" data-act="login">'+GSVG+t('google')+'</button>'+(err?'<div class="err">'+esc(err)+'</div>':''))+
    '</div>'+legal()+'</div>';
}

