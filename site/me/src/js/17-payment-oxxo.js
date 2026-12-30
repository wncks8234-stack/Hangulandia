/* ---------- 결제 방법 고르기: 카드 · PayPal = Paddle, OXXO · 계좌이체 = Hotmart (2026-12-30 12:43 사장님) ----------
   서버 pay_hotmart가 켜져 있고(처음에는 관리자에게만) 멕시코에 있는 학생에게만 고르는 창이 나와요. 꺼져 있으면 전처럼 바로 Paddle. */
function hmMx(){var z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}return /^(Mexico\/|America\/(Mexico_City|Tijuana|Ensenada|Monterrey|Merida|Cancun|Chihuahua|Ciudad_Juarez|Ojinaga|Hermosillo|Mazatlan|Matamoros|Bahia_Banderas)$)/.test(z);}
function hmLoad(){if(DEMO)return Promise.resolve(PAY.hm=/[?&]hm=1/.test(location.search)?['LH','SS','GE']:[]);
  /* 2026-12-31 토순이: 서버 파일 08 전에는 함수가 없어서 rpc()가 화면마다 오류 기록(PGRST202)을 남겼어요 → 조용히 묻는 api()로 */
  return api('/rest/v1/rpc/pay_hotmart_open').then(function(a){PAY.hm=Array.isArray(a)?a:[];}).catch(function(){PAY.hm=[];/* 서버에 아직 없으면 카드만 */});}
function hmOn(l){return (PAY.hm||[]).indexOf(l)>=0&&(DEMO||hmMx()||!!S.admin);}
function hmIs(p){return /^Hotmart/.test(p&&p.card||'');}
function hmPend(l){try{var o=JSON.parse(localStorage.getItem('yl-hm')||'null');return o&&o.l===l&&Date.now()-o.t<6*86400000&&!mine().some(function(p){return p.level===l;});}catch(e){return false;}}
function hmWaitT(){return lc('OXXO나 계좌이체로 내면 보통 하루 안에 저절로 열려요. 이 화면은 닫아도 돼요.','Cuando pagues en OXXO o por transferencia, tu nivel se abre solo, normalmente en un día. Ya puedes cerrar esta página.');}
function hmOpen(l,card){
  var row=function(k,b,s){return '<li><button class="hmr" data-hm="'+k+'" data-l="'+l+'"><span><b>'+b+'</b><small>'+s+'</small></span><i aria-hidden="true">→</i></button></li>';};
  var w=document.getElementById('bwm');if(!w){w=document.createElement('div');w.id='bwm';w.className='bmw';document.body.appendChild(w);}
  document.documentElement.classList.add('bmon');
  w.innerHTML='<div class="bmsc" data-bwx></div><div class="bm bw" role="dialog" aria-modal="true" aria-labelledby="bwh"><div class="bmhd"><h2 id="bwh">'+lc('어떻게 낼까요?','¿Cómo quieres pagar?')+'</h2></div><div class="bmbd"><ul class="hmv">'+
    (card?row('card',lc('카드 · PayPal','Tarjeta o PayPal'),lc('내면 바로 열려요','Se abre al momento')):'')+
    row('oxxo',lc('OXXO · 계좌이체(SPEI)','OXXO o transferencia (SPEI)'),lc('돈을 내면 보통 하루 안에 열려요','Se abre normalmente en un día'))+
    '</ul><button class="lk bwn" data-bwx>'+lc('나중에 할게요','Ahora no')+'</button></div></div>';
  w._b=document.activeElement;var g=w.querySelector('.bwn');if(g)g.focus({preventScroll:true});}
function hmGo(l){
  if(PAY.busy)return;PAY.busy=true;PAY.lv=l;
  var w=null;try{w=window.open('about:blank','_blank');if(w)w.opener=null;}catch(e){}/* 누른 바로 그때 열어야 막히지 않음 */
  var bad=function(m){PAY.busy=false;try{w&&w.close();}catch(e){}buyMsg(l,esc(m)+' <a class="lk" href="#/help">'+t('help')+' →</a>');};
  buyMsg(l,esc(lc('결제 화면을 여는 중…','Abriendo el pago…')));
  rpc('pay_hotmart_ticket',{p_level:l,p_terms:TERMSV,p_lang:lang}).then(function(r){
    if(!r||!r.ok||!/^https:\/\/pay\.hotmart\.com\//.test(r.url||'')){bad(r&&r.why==='not_allowed'?t('payNo'):t('payErr'));return;}
    try{localStorage.setItem('yl-hm',JSON.stringify({l:l,t:Date.now()}));}catch(e){}
    PAY.busy=false;
    if(w){w.location.replace(r.url);buyMsg(l,esc(hmWaitT()));hmWatch(l);}else location.href=r.url;
  }).catch(function(){bad(t('payErr'));});
}
/* 화면을 켜 둔 동안만 가끔 확인(20분). 꺼도 서버가 알아서 열어요 */
function hmWatch(l){var end=Date.now()+20*60000,my=PAY.hmw=(PAY.hmw||0)+1;(function tick(){if(my!==PAY.hmw||Date.now()>end)return;
  setTimeout(function(){if(my!==PAY.hmw)return;if(document.hidden||PAY.poll){tick();return;}
    rpc('my_space').then(function(j){if((j.purchases||[]).some(function(p){return p.active&&p.level===l;})){var ad=S.admin;S=j;S.admin=ad;try{localStorage.removeItem('yl-hm');}catch(e){}RD={lv:l,steps:0,done:0};location.hash='#/ready';route();return;}tick();}).catch(tick);},DEMO?600000:15000);})();}
document.addEventListener('click',function(e){var g=e.target.closest&&e.target.closest('[data-hm]');if(!g)return;var l=g.dataset.l;bwClose();if(g.dataset.hm==='card')buy(l,1,1);else hmGo(l);});
