/* ---------- 선물하기 (사는 사람 카드로 결제 → 받는 사람 구글 메일로 열림) ---------- */
var GF={lv:'LH',to:'',done:null,poll:0};
function giftBox(){
  var ko=lang==='ko',gs=S.gifts||[];
  /* 2026-12-23 율미 결정: 선물은 씨앗만 */GF.lv='LH';var lvs='<span class="gone">'+esc(lvName('LH'))+' · '+priceHtml('LH')+'</span>';
  var sent=gs.length?'<ul class="tbl gsent">'+gs.map(function(g){return '<li><span class="t">'+esc(g.to)+'</span><span>'+esc(lvName(g.level))+'</span><span class="sm">'+t('gift_'+g.status)+'</span></li>';}).join('')+'</ul>':'';
  var done=GF.done?'<div class="gdone"><b>'+t('giftDone',{e:esc(GF.done.to),l:esc(lvName(GF.done.lv))})+'</b><p class="sm">'+t('giftTell')+'</p><button class="lk" data-copy="'+esc(giftMsg(GF.done))+'">'+(ko?'안내 문구 복사':'Copiar mensaje')+'</button></div>':'';
  return '<h2 class="st">'+t('giftT')+'</h2><p class="sm" style="margin:0 0 10px">'+t('giftP')+'</p>'+done+
    '<form class="gform" data-gf="1"><div class="glv" role="group">'+lvs+'</div>'+
    '<label class="sm" for="gto">'+t('giftTo')+'</label><input id="gto" name="to" type="email" autocomplete="off" placeholder="nombre@gmail.com" value="'+esc(GF.to)+'" required>'+
    '<p class="sm">'+t('giftCheck')+' '+t('appSeed')+'</p>'+
    (payOpen('LH')?'<button class="pill" type="submit">'+t('giftBtn')+'</button><p class="buymsg" id="buy-gift" role="status" hidden></p>'+termsLine():'<p class="lp-n">'+paySoon('LH')+'</p>')+'</form>'+
    (sent?'<h2 class="st">'+t('giftSent')+'</h2>'+sent:'');
}
function giftMsg(g){
  return lang==='ko'?'선물로 Coreana Yoolmi '+lvName(g.lv)+'을(를) 보냈어요! coreanayoolmi.com/me 에서 '+g.to+' 구글 계정으로 로그인하면 바로 열려요.'
    :'¡Te regalé '+lvName(g.lv)+' de Coreana Yoolmi! Entra en coreanayoolmi.com/me con tu cuenta de Google '+g.to+' y ya estará abierto.';
}
function giftBuy(to){if(!GIFTON)return;
  var l='LH';GF.lv=l;to=String(to||'').trim().toLowerCase();GF.to=to;
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)){buyMsg('gift',esc(t('giftBad')));return;}
  if(S.email&&to===S.email.toLowerCase()){buyMsg('gift',esc(t('giftSelf')));return;}
  if(PAY.busy)return;
  payCfg().then(function(c){
    var pr=c&&c.prices&&c.prices[l],uid=myUid();
    if(!c||!c.token||!pr||!uid){buyMsg('gift',esc(t('buySoon')));return;}
    PAY.busy=true;buyMsg('gift',esc(t('paying')));
    Promise.all([payJs(),rpc('pay_ticket_v2',{p_level:l,p_gift_to:to,p_terms:TERMSV,p_lang:lang})]).then(function(a){var P=a[0],tk=a[1]||{};
      if(!tk.ok){PAY.busy=false;buyMsg('gift',esc(t('payErr')));return;}
      payInit(P,c);PAY.lv='gift';PAY.gift={to:to,lv:l,n:(S.gifts||[]).length};
      P.Checkout.open({items:[{priceId:pr.id,quantity:1}],customer:S.email?{email:S.email}:undefined,
        customData:{user_id:uid,level:l,gift_to:to,ticket:tk.ticket},
        settings:{displayMode:'overlay',theme:'light',locale:lang==='ko'?'ko':'es',allowLogout:false,showAddDiscounts:false}});
    }).catch(function(){PAY.busy=false;buyMsg('gift',esc(t('payErr')));});
  });
}
function giftWatch(){
  var n=0,g=PAY.gift;PAY.poll=1;buyMsg('gift',esc(t('payWait')));
  (function tick(){
    n++;rpc('my_space').then(function(j){
      if((j.gifts||[]).length>g.n){var ad=S.admin;S=j;S.admin=ad;PAY.poll=0;PAY.busy=false;try{window.Paddle.Checkout.close();}catch(e){}GF.done={to:g.to,lv:g.lv};GF.to='';route();var b=document.querySelector('.gdone');if(b)b.scrollIntoView({block:'center'});return;}
      if(n<30)setTimeout(tick,2000);else{PAY.poll=0;PAY.busy=false;buyMsg('gift',esc(t('payLate')));}
    }).catch(function(){if(n<30)setTimeout(tick,3000);});
  })();
}

