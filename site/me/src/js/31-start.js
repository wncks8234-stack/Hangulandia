function route(){setTimeout(function(){ylNotice(2);},0);
  if(!S)return;
  try{var nx0=sessionStorage.getItem('yl-next');if(nx0){sessionStorage.removeItem('yl-next');if(location.hash!==nx0&&!/^#\/(ready|billing)/.test(location.hash)){location.hash=nx0;return;}}}catch(e){}
  var h=location.hash.replace(/^#\/?/,'')||'home',parts=h.split('/');
  if(parts[0]==='lesson'&&/^p\d+$/.test(parts[2]||'')){if(SEGH!==h){SEGH=h;SEGQ={id:parts[1],no:+parts[2].slice(1),bag:parts[3]==='bag'};}}else SEGH='';
  var v={home:vHome,lessons:function(){var b=BD.id&&byId(BD.id);return vRoom(b&&!b.done&&(b.open||isPaid())?BD.id:null);},books:function(){DK.open.b=1;return vRoom(BD.id);},app:vApp,billing:vBilling,pick:vPick,seed:vSeed,help:vHelp,test:vTest,ai:vAI,print:vPrint,more:vMore,admin:vAdmin,up:vUp,book:vUp,words:function(){PN.k='wd';return vPrint();},exam:function(){return vExam(['LH_FIN','SS_UP','GE_FIN'].indexOf(parts[1])>-1?parts[1]:'SS_UP');},cert:function(){return vCert(['LH','SS','GE'].indexOf(parts[1])>-1?parts[1]:'SS');}}[parts[0]];
  try{var lvn=S&&mine().length?curLevel():'',tn=parts[0]!=='ai'?lvn:'';document.documentElement.setAttribute('data-tint',tn);document.documentElement.setAttribute('data-lvl',lvn);}catch(x){}
  /* 2026-12-25 율미: 처음 AI 고르기는 결제한 학생이 AI 학습 플래너에 처음 들어올 때만 (다른 화면은 막지 않아요) */
  var ov=onbView(parts[0]);
  $root.innerHTML=ov?ov:parts[0]==='ai'&&needOnboard()?shell('ai',vOnboard()):parts[0]==='lesson'?vRoom(parts[1]):(v||vHome)();
  railShape();moSee();hbSee();flowSee(parts[0]);if(parts[0]==='rain')rainOpen();else rainClose();
  if(parts[0]==='ai'&&needOnboard())obEnter();setTimeout(ccUp,document.documentElement.classList.contains('crvt')?700:120);
  document.documentElement.lang=lang;
  document.title=(parts[0]==='lesson'&&byId(parts[1])?title(byId(parts[1]))+' · ':'')+'Coreana Yoolmi';
  window.scrollTo(0,0);
  [40,400,1300].forEach(function(ms){setTimeout(railFit,ms);});
  try{document.documentElement.classList.toggle('free',!isPaid());if(localStorage.getItem('yl-crnb'))document.body.classList.add('crnb');}catch(x){}
  
}
document.addEventListener('click',function(e){
  var el=e.target.closest('[data-act],[data-adin],[data-adbk],[data-ntx],[data-ofr],[data-ofm],[data-ofms],[data-ofc],[data-ofx],[data-ofxa],[data-ofxo],[data-ofxmo],[data-ofxe],[data-ofxq],[data-ofxc],[data-ofxd],[data-ofxu],[data-axo],[data-axtr],[data-tng],[data-tnp],[data-axx],[data-axe],[data-axg],[data-axp],[data-axok],[data-lang],[data-lv],[data-pdf],[data-buy],[data-ai],[data-ob],[data-obmin],[data-goal],[data-min],[data-pick],[data-dev],[data-copy],[data-bv],[data-rt],[data-ads],[data-adul],[data-rai],[data-hae],[data-hai],[data-hah],[data-har],[data-xa],[data-xn],[data-xs],[data-xgo],[data-xj],[data-wbl],[data-wbg],[data-wba],[data-wbo],[data-wby],[data-wbp],[data-wbx],[data-wbw],[data-wbs],[data-wbr],[data-wbk],[data-adset],[data-adop],[data-adclose],[data-adtab],[data-ta],[data-tb],[data-tr],[data-gl],[data-ch],[data-chy],[data-chn],[data-chr],[data-obre]');if(!el)return;
  if(el.dataset.ofr||el.dataset.ofm||el.dataset.ofms||el.dataset.ofc||el.dataset.ofx||el.dataset.ofxa!==undefined||el.dataset.ofxo||el.dataset.ofxmo||el.dataset.ofxe||el.dataset.ofxq||el.dataset.ofxc||el.dataset.ofxd||el.dataset.ofxu){ofClick(el);return;}
  if((el.dataset.tng||el.dataset.tnp||el.dataset.axtr||el.dataset.axo||el.dataset.axx||el.dataset.axe||el.dataset.axg||el.dataset.axp||el.dataset.axok)&&axClick(el))return;
  if(el.dataset.ta!==undefined){testAnswer(+el.dataset.ta);return;}
  if(el.dataset.tb){if(TS.i>0)TS.i--;route();return;}
  if(el.dataset.tr){TS={i:0,a:[],res:null,busy:false};if(location.hash==='#/test'){e.preventDefault();route();}return;}
  if(el.dataset.gl){var gi=document.getElementById('gto');if(gi)GF.to=gi.value;GF.lv=el.dataset.gl;route();var gf=document.querySelector('.gform');if(gf)gf.scrollIntoView({block:'center'});return;}
  if(el.dataset.ch){chPick(el.dataset.ch);return;}
  if(el.dataset.adtab){AD.tab=el.dataset.adtab;if(AD.tab==='ff'){AF.d=null;AF.err=0;}AD.sel=null;OPS.res='';if(AD.tab==='ops')OPS.d=null;if(AD.tab==='pay'||AD.tab==='pl')AD.pay=null;route();scrollTo(0,0);return;}
  if(el.dataset.adin){INB=(INB||[]).filter(function(m){return String(m.id)!==el.dataset.adin;});toast('처리함으로 옮겼어요');route();return;}
  if(el.dataset.xa){exAnswer(+el.dataset.xa);return;}
  if(el.dataset.xn){EX.i=Math.max(0,Math.min(EX.d.total-1,EX.i+(+el.dataset.xn)));route();return;}
  if(el.dataset.xs){exSubmit();return;}
  if(el.dataset.xgo){exGo(el.dataset.xgo);route();return;}
  if(haClick(el))return;
  if(el.dataset.rai){RA.open=!RA.open;var rr=document.querySelector('.rai'),L1=byId(BD.id);if(rr&&L1){var tmp=document.createElement('div');tmp.innerHTML=rmAI(L1);rr.replaceWith(tmp.firstChild);}return;}
  if(el.dataset.xj){EX.i=+el.dataset.xj;route();return;}
  if(el.dataset.adul){adUnlock(AD.sel,el.dataset.adul,el.dataset.adon==='1');return;}
  if(el.dataset.ntx){try{localStorage.setItem('yl-notice-x',el.dataset.ntx);}catch(_){}ylNotice(0);return;}
  if(el.dataset.adbk){var bi=+el.dataset.adbk,bu=AD.sel;if(!el.dataset.go){AD.bkq=bi;route();return;}if(AD.bkb)return;AD.bkb=1;
    rpc('admin_backup_restore',{p_id:bi,p_user:bu}).then(function(r){AD.bkb=0;toast(r&&r.ok?'되돌렸어요':'그 사본은 이미 지워졌어요');adLoad();adLog(bu);}).catch(function(){AD.bkb=0;toast(t('netErr'));});return;}
  if(el.dataset.ads){AD.sel=AD.sel===el.dataset.ads?null:el.dataset.ads;AD.close=null;AD.op={};if(el.dataset.adst)AD.tab='st';if(AD.sel)adLog(AD.sel);route();scrollTo(0,0);return;}
  if(el.dataset.adclose!==undefined){AD.close=el.dataset.adclose?AD.sel+el.dataset.adclose:null;route();return;}
  if(el.dataset.adop){adOpen2(AD.sel,el.dataset.adop,el.dataset.adon==='1');return;}
  if(el.dataset.adset){adSet(AD.sel,el.dataset.adset,el.dataset.adend);return;}
  if(el.dataset.rt){rmSet(el.dataset.rt);return;}
  if(el.dataset.bv){if(el.dataset.sel)BD.id=el.dataset.sel;BD.v=el.dataset.bv;pgSwap(route,0);return;}
  if(el.dataset.dev){appTab=el.dataset.dev;route();return;}
  if(el.dataset.copy){var cpv=el.dataset.copy;(navigator.clipboard?navigator.clipboard.writeText(cpv):Promise.reject()).then(function(){moOk(el,lang==='ko'?'복사했어요':'Copiado');}).catch(function(){prompt('',cpv);});return;}
  if(el.dataset.ob!==undefined){if(el.dataset.ob==='next'&&OB.ai){el.disabled=true;var w=document.getElementById('ob1');if(w)w.classList.add('leave');setTimeout(function(){saveAI(OB.ai,function(){cfgKeep();try{localStorage.setItem('yl-met','web');}catch(x){}AX.anim=true;route();});},axReduce()?0:450);}return;}
  if(el.dataset.obmin){OB.min=+el.dataset.obmin;route();return;}
  if(el.hasAttribute&&el.hasAttribute('data-obre')){obReset();return;}
  if(el.dataset.ai){if(needOnboard()){obPick(el.dataset.ai);return;}if(el.getAttribute('aria-disabled'))return toast(t('aiShop',{n:aiOf(el.dataset.ai).price}));saveAI(el.dataset.ai,function(){pgSwap(route,0);toast(t('saved'));});return;}
  if(el.dataset.goal){savePlan({goal:el.dataset.goal},function(){route();toast(t('saved'));});return;}
  if(el.dataset.min){savePlan({min:+el.dataset.min},function(){route();toast(t('saved'));});return;}
  if(el.dataset.pick!==undefined){if(!el.dataset.pick){S.plan=Object.assign({},S.plan,{pick:null});route();return;}var pk0=el.dataset.pick;savePlan({pick:pk0},function(){HB.anim=true;route();});return;}
  if(el.dataset.act==='login'){login();}
  else if(el.dataset.act==='swacct'){clear();login(1);}
  else if(el.dataset.act==='rdback')rdWebOk();
  else if(el.dataset.act==='rdlater')rdLater();
  else if(el.dataset.act==='wlnext')wlNext();
  else if(el.dataset.act==='wlskip')wlOut();
  else if(el.dataset.act==='inbx'){try{sessionStorage.setItem('yl-inb','x');}catch(e){}route();}
  else if(el.dataset.act==='mnav'){navOpen(!document.documentElement.classList.contains('mnav'));}
  else if(el.dataset.act==='mclose'){navOpen(false);}
  else if(el.dataset.act==='logout'){navOpen(false,1);logout();}
  else if(el.dataset.act==='bill'){if(/^#\/billing/.test(location.hash)){navOpen(false);route();}else if(!navGo('#/billing'))location.hash='#/billing';}
  else if(el.dataset.act==='bp'){if(BP.sel!==el.dataset.l){BP.sel=el.dataset.l;BP.mv=1;var by=scrollY;route();window.scrollTo(0,by);BP.mv=0;var bt=document.querySelector('.lp-t [aria-selected=true]');if(bt)bt.focus({preventScroll:true});}}
  else if(el.dataset.act==='bpmore'){BP.more=!el.parentNode.open;}
  else if(el.dataset.act==='bpgo'){BP.sel=el.dataset.l;location.hash='#/pick';}
  else if(el.dataset.act==='pgt'){PG.tab=el.dataset.t||'pay';route();}
  else if(el.dataset.act==='cplink'){var u=el.dataset.u;(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){toast(lang==='ko'?'주소를 복사했어요. Chrome이나 Safari에 붙여 넣어요.':'Enlace copiado. Pégalo en Chrome o Safari.');}).catch(function(){prompt('',u);});}
  else if(el.dataset.act==='pgretry'){PAYC.ld=0;PAYC.d=null;route();}
  else if(el.dataset.act==='plretry'){var Lr=byId(el.dataset.id);if(Lr){var bx=document.getElementById('player');if(bx)bx.innerHTML='<div class="msg">…</div>';mountPlayer(Lr);}}
  else if(el.dataset.act==='bkretry'){var Lb=byId(el.dataset.id);if(Lb)mountBook(Lb);}
  else if(el.dataset.act==='delopen'){billOpen();BM.del=1;bmDraw();}
  else if(el.dataset.act==='bmx'){billClose();}
  else if(el.dataset.act==='bmgo'){billClose();}
  else if(el.dataset.act==='ext'){bmExtGo(el.dataset.lv);}
  else if(el.dataset.act==='rspick'){var rq=RSN[+el.dataset.i];RS.ko=rq[1];RS.es=rq[2];route();}
  else if(el.dataset.act==='rsoff')rsNotice(false);
  else if(el.dataset.act==='rsgo')rsExtend(1);
  else if(el.dataset.act==='opsre'){OPS.d=null;OPS.res='';route();}
  else if(el.dataset.act==='opsfix'){var tx=el.dataset.txn||((document.getElementById('opsTxn')||{}).value||'').trim();opsFix(tx,el.dataset.do);}
  else if(el.dataset.act==='bmlv'){BM.lv=el.dataset.lv||'';bmDraw();var bd=document.querySelector('.bmbd');if(bd)bd.scrollTop=0;}
  else if(el.dataset.act==='del'){BM.del=1;bmDraw();}
  else if(el.dataset.act==='deln'){billClose();}
  else if(el.dataset.act==='delgo'){delGo();}
  else if(el.dataset.act==='chother'){CH.sel=null;CH.wa=2;CH.ok=0;route();chSee();}
  else if(el.dataset.act==='chok'){CH.ok=1;route();chSee();}
  else if(el.dataset.act==='chno'){CH.wa=1;route();chSee();}
  else if(el.dataset.act==='chtp'){var nt=+el.dataset.tp;CH.wa=0;CH.ok=0;if(CH.tp!==nt)CH.sel=null;CH.tp=nt;CH.more=0;route();chSee();}
  else if(el.dataset.act==='chtpx'){CH.tp=null;CH.wa=0;CH.ok=0;CH.sel=null;CH.more=0;route();}
  else if(el.dataset.act==='chqx'){CH.sel=null;CH.wa=0;CH.ok=0;route();chSee();}
  else if(el.dataset.act==='chmore'){CH.more=1;route();}
  else if(el.dataset.act==='chask'){CH.ask=1;route();var q=document.getElementById('chq');if(q){q.focus();q.scrollIntoView({block:'center'});}}
  else if(el.dataset.lang){lang=el.dataset.lang;try{localStorage.setItem(LANGK,lang);}catch(x){}S?route():boot();}
  else if(el.dataset.lv){tabLv=el.dataset.lv;route();}
  else if(el.dataset.pdf){openPdf(el.dataset.pdf,el);}
  else if(el.dataset.buy){buy(el.dataset.buy);}
});
document.addEventListener('change',function(e){var t0=e.target;if(t0&&t0.dataset&&t0.dataset.hup)haUpload(t0);});
document.addEventListener('submit',function(e){var f=e.target;
  if(f.hasAttribute('data-rsn')){e.preventDefault();RS.ko=f.ko.value;RS.es=f.es.value;rsNotice(true,RS.ko,RS.es);return;}
  if(f.hasAttribute('data-rsx')){e.preventDefault();RS.days=f.days.value;RS.lv=f.lv.value;RS.note=f.note.value.trim();RS.cnt=null;if(!RS.note){RS.msg='이유를 적어 주세요.';route();return;}RS.batch='b'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);rsExtend(0);return;}
  if(f.dataset&&f.dataset.ofxs){e.preventDefault();ofSave(f.dataset.ofxs,f);return;}
  if(f.dataset&&f.dataset.haf){e.preventDefault();haSave(f);return;}
  if(f.dataset.chf){e.preventDefault();var q=f.q.value.trim();window.open(waLink(CH.sel?chQ(CH.sel):'',q),'_blank','noopener');return;}
  if(f.dataset.gf){e.preventDefault();giftBuy(f.to.value);return;}
  if(f.dataset.adq!==undefined){e.preventDefault();AD.q=f.q.value.trim();AD.sel=null;adLoad();return;}
  if(f.dataset.adk){e.preventDefault();var sg=e.submitter&&e.submitter.value==='-1'?-1:1,n=sg*Math.abs(parseInt(f.n.value||'0',10)),note=sg>0?'관리자가 줌':'관리자가 뺌',uid=f.dataset.adk;if(!n){f.n.focus();return;}if(f.dataset.b)return;f.dataset.b=1;
    var bl=f.dataset.k==='b';rpc(bl?'admin_adjust_cafe_coins':'admin_adjust_carrots',{p_user:uid,p_delta:n,p_note:note}).then(function(){toast((bl?'당근 지폐 '+Math.abs(n)+'을 ':'당근 '+Math.abs(n)+'개를 ')+(n>0?'줬어요':'뺐어요'));f.reset();delete f.dataset.b;adLoad();adLog(uid);}).catch(function(){delete f.dataset.b;toast(t('netErr'));});}
});
window.addEventListener('online',function(){document.querySelectorAll('[data-act=plretry],[data-act=bkretry],[data-act=pgretry]').forEach(function(b){b.click();});});
window.addEventListener('hashchange',function(){navOpen(false);if(typeof BM!=='undefined'&&BM.open)billClose();});/* 2026-12-25: 다른 화면으로 가면 결제 관리 창도 닫힘 */
document.addEventListener('click',function(e){var a=e.target.closest('.sb a[href]');if(!a)return;var h=a.getAttribute('href');if(h.charAt(0)==='#'&&!e.defaultPrevented&&!e.ctrlKey&&!e.metaKey&&navGo(h))e.preventDefault();else navOpen(false,1);});
window.addEventListener('popstate',function(){if(!(history.state||{}).mn&&document.documentElement.classList.contains('mnav'))navOpen(false,1);});
(function(){var sx=null,sy=0,op=false,mob=function(){return window.matchMedia('(max-width:760px)').matches&&!document.body.classList.contains('fsm');};
  document.addEventListener('touchstart',function(e){if(e.touches.length!==1||!mob()){sx=null;return;}var x=e.touches[0].clientX;op=document.documentElement.classList.contains('mnav');if(!op&&x>88){sx=null;return;}sx=x;sy=e.touches[0].clientY;},{passive:true});
  document.addEventListener('touchmove',function(e){if(sx===null)return;var dx=e.touches[0].clientX-sx,dy=e.touches[0].clientY-sy;if(Math.abs(dy)>Math.abs(dx)+6){sx=null;return;}if(!op&&dx>36){sx=null;navOpen(true);}else if(op&&dx<-36){sx=null;navOpen(false);}},{passive:true});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&document.documentElement.classList.contains('mnav'))navOpen(false);});
})();
window.addEventListener('hashchange',function(e){var d=document.documentElement,i0=navIdx((e.oldURL||'').split('#')[1]),i1=navIdx(location.hash);var dir=i0>-1&&i1>-1&&i0!==i1?(i1>i0?1:-1):0;pgSwap(function(){if(dir)moCls(dir>0?'mo-r':'mo-l');route();},dir);});
/* 옛 화면과 새 화면을 겹쳐 바꾸고, 새 화면의 칸이 차례로 살짝 들어옴. 움직임은 끝나면 흔적이 남지 않음(칸이 원래 가진 움직임을 건드리지 않음) */
function pgSwap(fn,dir){var d=document.documentElement;
  if(axReduce()||document.hidden||CDR){fn();return;}
  if(document.startViewTransition&&S&&!document.fullscreenElement&&!document.body.classList.contains('fsm')&&Date.now()-(fsSet.t||0)>900){/* 전체 화면이 풀리는 중에는 겹쳐 바꾸기가 걸려서 바로 바꿈 */try{d.classList.add('pgvt');var n=pgSwap.n=(pgSwap.n||0)+1,vt=document.startViewTransition(function(){fn();pgIn(dir,1);});setTimeout(function(){try{vt.skipTransition();}catch(x){}},700);/* 안전장치: 겹쳐 바꾸기가 걸리면 0.7초 뒤 새 화면을 바로 보여 줌(브라우저 기본은 4초) */vt.ready.catch(function(){});vt.finished.then(function(){if(pgSwap.n===n)d.classList.remove('pgvt');},function(){});return;}catch(e){d.classList.remove('pgvt');}}
  fn();pgIn(dir,0);}
function pgIn(dir,vt){if(axReduce())return;var w=document.querySelector('.main>.wrap')||document.querySelector('.wrap');if(!w||!w.animate)return;
  var bg=w.querySelector('.nt2bg'),x=dir&&window.innerWidth<=760?dir*22:0,L=bg?[w.querySelector('.nt2')]:[].slice.call(w.children).filter(function(c){return c.offsetHeight;}).slice(0,6);
  L.forEach(function(c,i){if(!c)return;var a={transform:x?'translateX('+x+'px)':'translateY(10px)'},b={transform:'none'};if(!vt){a.opacity=0;b.opacity=1;}c.animate([a,b],{duration:360+i*30,delay:i*30,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'});});
  if(bg&&!vt)bg.animate([{opacity:0},{opacity:1}],{duration:360,easing:'ease-out'});}

function load(){
  $root.innerHTML=(store()||DEMO?'<div class="skl" aria-hidden="true"><i></i><i></i><i></i><i></i></div>':'')+'<div class="loading boot">…</div>';
  /* 2026-12-25 출시 점검 P1-5: 3초 넘으면 '느려요' 안내, 12초 넘으면 다시 시도 */
  setTimeout(function(){var b=$root.querySelector('.loading.boot');if(b)b.innerHTML='<span class="bt1">…</span><small>'+(lang==='ko'?'연결이 느려요. 조금만 기다려 주세요.':'La conexión está lenta. Espera un momento.')+'</small>';},3000);
  setTimeout(function(){var b=$root.querySelector('.loading.boot');if(b)b.insertAdjacentHTML('beforeend','<button class="pill" onclick="location.reload()">'+t('retry')+'</button>');},12000);
  BOOTED=false;return Promise.all([(DEMO?Promise.resolve(0):rpc('gift_claim').catch(function(){return 0;})).then(function(){return rpc('my_space');}),payCfg(),rpc('web_onb').catch(function(){return null;})]).then(function(a){var j=a[0];S=j;onbSet(a[2]);BOOTED=true;if(!store()&&!DEMO)return;rpc('is_admin').then(function(a){if(a===true&&S){S.admin=true;route();}}).catch(function(){});rpc('my_app_today').then(function(r){if(S){S.appT=r||{};if(/^#\/?ai/.test(location.hash)){if(document.querySelector('.ax-st3'))dgDraw();else route();}}}).catch(function(){});rpc('my_level_badges').then(function(r){BADGE=r||{};if(Object.keys(BADGE).length)route();}).catch(function(){});if(!localStorage.getItem(LANGK)&&j.lang&&(j.lang==='ko'||j.lang==='es'))lang=j.lang;route();})
   .catch(function(e){
     if(String(e.message)==='nologin'){var had=!!store();clear();$root.innerHTML=vLogin(null,had);return;}
     $root.innerHTML='<div class="login"><div class="card"><p>'+t('netErr')+'</p><button class="pill" onclick="location.reload()">'+t('retry')+'</button></div></div>';
   });
}
var DCD={"s":{"A":[["오늘은 한 글자면 충분해요.","Hoy, con una letra basta."],["천천히 가도 결국 도착해요.","Despacio también se llega."],["틀린 만큼 한국어가 내 것이 돼요.","Cada error hace el coreano un poco más tuyo."],["어제의 나보다 한 걸음 앞이에요.","Hoy vas un paso adelante de ayer."],["소리 내어 읽으면 입이 먼저 기억해요.","Si lees en voz alta, tu boca lo recuerda primero."],["쉬는 날도 공부의 한 부분이에요.","Descansar también es parte de aprender."],["모르는 건 부끄러운 게 아니에요. 배울 차례예요.","No saber no es motivo de vergüenza. Es hora de aprender."],["오늘의 5분이 내일의 문장이 돼요.","Tus 5 minutos de hoy serán una frase mañana."],["한글이 눈에 들어오기 시작했다면, 이미 시작한 거예요.","Si ya reconoces el hangul, ya empezaste."],["잊어버려도 괜찮아요. 다시 만나면 더 오래 남아요.","Si lo olvidas, está bien. La próxima vez se queda más."],["비교는 어제의 나하고만 해요.","Compárate solo con tu yo de ayer."],["힘든 날은 짧게, 좋은 날은 조금 더.","Los días difíciles, poquito; los buenos, un poco más."],["이 카드를 뽑은 것도 오늘의 공부예요.","Sacar esta carta también es estudiar hoy."],["작은 한마디가 모여 대화가 돼요.","Las palabras pequeñas, juntas, se vuelven conversación."],["오늘도 와 줘서 고마워요.","Gracias por venir hoy también."]],"B":[["수고했어요 · 일을 마친 사람에게","¡Buen trabajo! · a alguien que terminó algo"],["잘 먹겠습니다 · 밥 먹기 전에","¡Gracias por la comida! · antes de comer"],["잘 먹었습니다 · 다 먹은 뒤에","¡Estuvo delicioso, gracias! · después de comer"],["괜찮아요 · 괜찮다고 할 때, 사양할 때","Está bien · para decir que todo va bien o para rechazar algo"],["화이팅! · 힘내라고 응원할 때","¡Ánimo! · para dar fuerzas"],["대박! · 깜짝 놀라거나 정말 좋을 때","¡Qué genial! · cuando algo te sorprende"],["잠깐만요 · 잠시 기다려 달라고 할 때","Un momentito · para pedir que esperen"],["진짜요? · 놀라서 되물을 때","¿En serio? · cuando algo te sorprende"],["어떡해 · 걱정되거나 당황했을 때","¡Ay, no! ¿Qué hago? · cuando algo te preocupa"],["다음에 또 봐요 · 헤어질 때","Nos vemos la próxima · al despedirte"],["조심히 가요 · 떠나는 사람에게","Ve con cuidado · a alguien que se va"],["축하해요! · 좋은 일이 생겼을 때","¡Felicidades! · cuando pasa algo bueno"],["보고 싶어요 · 그리운 사람에게","Te extraño · a alguien que extrañas"],["맛있어요! · 음식이 맛있을 때","¡Está rico! · cuando la comida está buena"],["좋은 하루 보내세요 · 낮에 헤어질 때","Que tengas un lindo día · al despedirte de día"]],"D":[["이거 주세요 · 메뉴를 가리키며","Esto, por favor · señalando el menú"],["얼마예요? · 값을 물을 때","¿Cuánto cuesta? · para preguntar el precio"],["화장실 어디예요? · 화장실을 찾을 때","¿Dónde está el baño? · cuando buscas el baño"],["계산해 주세요 · 식당에서 계산할 때","La cuenta, por favor · al pagar en el restaurante"],["카드 돼요? · 카드로 낼 때","¿Aceptan tarjeta? · cuando quieres pagar con tarjeta"],["안 맵게 해 주세요 · 매운 음식이 걱정될 때","Que no pique, por favor · si te preocupa el picante"],["여기로 가 주세요 · 택시에서 주소를 보여 줄 때","Lléveme aquí, por favor · en el taxi, mostrando la dirección"],["이거 서울역 가요? · 지하철이나 버스를 탈 때","¿Esto va a la estación de Seúl? · al tomar el metro o el bus"],["사진 좀 찍어 주세요 · 사진을 부탁할 때","¿Me toma una foto, por favor? · para pedir una foto"],["포장해 주세요 · 음식을 가져갈 때","Para llevar, por favor · cuando te llevas la comida"],["하나 더 주세요 · 더 달라고 할 때","Uno más, por favor · para pedir otro"],["와이파이 비밀번호 뭐예요? · 카페에서","¿Cuál es la clave del wifi? · en un café"],["길을 잃었어요 · 도움이 필요할 때","Me perdí · cuando necesitas ayuda"],["뭐가 맛있어요? · 무엇을 고를지 모를 때","¿Qué es lo más rico? · cuando no sabes qué elegir"],["감사합니다, 또 올게요! · 가게를 나설 때","¡Gracias, volveré! · al salir de una tienda"]]},"rr":{"A":["oneureun han geuljamyeon chungbunhaeyo.","cheoncheonhi gado gyeolguk dochakaeyo.","teullin mankeum hangugeoga nae geosi dwaeyo.","eojeui naboda han georeum apieyo.","sori naeeo ilgeumyeon ibi meonjeo gieokaeyo.","swineun naldo gongbuui han bubunieyo.","moreuneun geon bukkeureoun ge anieyo. baeul charyeyeyo.","oneurui obuni naeirui munjangi dwaeyo.","hangeuri nune deureoogi sijakaetdamyeon, imi sijakan geoyeyo.","ijeobeoryeodo gwaenchanayo. dasi mannamyeon deo orae namayo.","bigyoneun eojeui nahagoman haeyo.","himdeun nareun jjalge, joeun nareun jogeum deo.","i kadeureul ppobeun geotdo oneurui gongbuyeyo.","jageun hanmadiga moyeo daehwaga dwaeyo.","oneuldo wa jwoseo gomawoyo."],"B":["sugohaesseoyo","jal meokgetseumnida","jal meogeotseumnida","gwaenchanayo","hwaiting!","daebak!","jamkkanmanyo","jinjjayo?","eotteokae","daeume tto bwayo","josimhi gayo","chukahaeyo!","bogo sipeoyo","masisseoyo!","joeun haru bonaeseyo"],"D":["igeo juseyo","eolmayeyo?","hwajangsil eodiyeyo?","gyesanhae juseyo","kadeu dwaeyo?","an maepge hae juseyo","yeogiro ga juseyo","igeo seoullyeok gayo?","sajin jom jjigeo juseyo","pojanghae juseyo","hana deo juseyo","waipai bimilbeonho mwoyeyo?","gireul ireosseoyo","mwoga masisseoyo?","gamsahamnida, tto olgeyo!"]},"top":{"A":[3,9,13],"B":[2,8,12],"D":[4,10]}};
