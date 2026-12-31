/* 2026-12-21 율미 결정: 내 레벨 자료만 다 보이고, 다른 레벨은 줄여서 잠근 모양으로 */
function myLevels(){var m=mine().map(function(p){return p.level;});return m.length?['LH','SS','GE'].filter(function(l){return m.indexOf(l)>=0;}):[curLevel()];}
var LOCKI='<svg class="lki" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
function lockedLevel(l,kind){
  var ls=lessonsOf(l),n=ls.length,sh=ls.slice(0,3).map(function(x){return '<span>'+esc(title(x))+'</span>';}).join('');
  var cnt=kind==='books'?(lang==='ko'?'교재 '+n+'개':n+' libros'):(lang==='ko'?n+'강':n+' clases');
  return '<div class="lkl">'+lvIcon(l,'lkli')+'<div class="lklt"><b>'+esc(lvName(l))+' <span class="sm">'+cnt+'</span></b>'+
    '<p class="lkls">'+sh+(n>3?'<span>'+(lang==='ko'?'외 '+(n-3)+'개':'y '+(n-3)+' más')+'</span>':'')+'</p>'+
    '<p class="lkla">'+LOCKI+'<span>'+t('locked')+'</span> · <a class="lk" href="#/lesson/'+l+'-1">'+t('lessonN',{n:1})+' '+t('free')+'</a> · <a class="lk" href="#/billing">'+priceHtml(l)+'</a></p></div></div>';
}
function othersBlock(kind){
  var my=myLevels(),ot=['LH','SS','GE'].filter(function(l){return my.indexOf(l)<0;});
  if(!ot.length)return '';
  return '<h2 class="st">'+(lang==='ko'?'다른 레벨':'Otros niveles')+'</h2><div class="lkls-w">'+ot.map(function(l){return lockedLevel(l,kind);}).join('')+'</div>';
}
/* 2026-12-21 교재 보기: 확대·축소(다시 그려서 선명하게) + 세로로 보기 / 한 쪽씩 넘기기 */
var BVZ=[0.5,0.75,1,1.25,1.5,2,2.5,3];
function bvMode(){try{return localStorage.getItem('yl-bkmode')||'scroll';}catch(e){return 'scroll';}}
function pdfSrc(doc){return {n:doc.numPages,draw:function(i,w){return doc.getPage(i).then(function(pg){
  var v1=pg.getViewport({scale:1}),dpr=Math.min(window.devicePixelRatio||1,2),sc=w/v1.width*dpr;
  var mx=Math.sqrt(16e6/(v1.width*v1.height));if(sc>mx)sc=mx;  /* 너무 큰 그림은 휴대폰이 못 그려서 상한 */
  var vp=pg.getViewport({scale:sc}),c=document.createElement('canvas');c.width=Math.floor(vp.width);c.height=Math.floor(vp.height);c.style.width=Math.floor(w)+'px';
  c.setAttribute('aria-label',(lang==='ko'?i+'쪽':'Página '+i));
  return pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise.then(function(){return c;});});}};}
function BookView(el,src){
  var ko=lang==='ko',st={z:2,m:bvMode(),p:1,tok:0};
  el.innerHTML='<div class="bvt"><button data-bz="-" aria-label="'+(ko?'축소':'Alejar')+'">−</button><span class="bzv">100%</span><button data-bz="+" aria-label="'+(ko?'확대':'Acercar')+'">+</button><button data-bz="0" class="bzf">'+(ko?'맞춤':'Ajustar')+'</button><span class="bsp"></span>'+
    '<span class="bmd"><button data-bm="scroll">'+(ko?'세로로':'Desplazar')+'</button><button data-bm="page">'+(ko?'한 쪽씩':'Página')+'</button></span></div>'+
    '<div class="bva"></div><div class="bvn"><button data-bp="-1" aria-label="'+(ko?'이전 쪽':'Anterior')+'">‹</button><span class="bpn"></span><button data-bp="1" aria-label="'+(ko?'다음 쪽':'Siguiente')+'">›</button></div>';
  var area=el.querySelector('.bva');
  function base(){return Math.max(200,Math.min(area.clientWidth-16,900));}
  function draw(){
    var tok=++st.tok,w=base()*BVZ[st.z],chain=Promise.resolve();
    el.querySelector('.bzv').textContent=Math.round(BVZ[st.z]*100)+'%';
    [].forEach.call(el.querySelectorAll('[data-bm]'),function(b){b.classList.toggle('on',b.dataset.bm===st.m);});
    el.classList.toggle('pmode',st.m==='page');
    var keep=area.scrollTop/Math.max(1,area.scrollHeight);
    area.innerHTML='';
    if(st.m==='page'){
      el.querySelector('.bpn').textContent=st.p+' / '+src.n;
      return src.draw(st.p,w).then(function(c){if(tok!==st.tok)return;var d=document.createElement('div');d.className='bpg';d.appendChild(c);area.appendChild(d);});
    }
    for(var i=1;i<=src.n;i++)(function(n){var ph=document.createElement('div');ph.className='bpg';ph.style.minHeight=Math.round(w*1.41)+'px';area.appendChild(ph);
      chain=chain.then(function(){if(tok!==st.tok)return;return src.draw(n,w).then(function(c){if(tok!==st.tok)return;ph.style.minHeight='';ph.appendChild(c);});});})(i);
    area.scrollTop=keep*area.scrollHeight;
    return chain;
  }
  function go(dp){var p=Math.max(1,Math.min(src.n,st.p+dp));if(p!==st.p){st.p=p;area.classList.remove('slL','slR');void area.offsetWidth;
    var oc=area.querySelector('canvas');if(!oc||!oc.animate||axReduce()||BVZ[st.z]>1){area.classList.add(dp>0?'slL':'slR');draw();area.scrollTop=0;return;}
    /* 책장 넘기기: 다음 = 지금 쪽이 왼쪽으로 넘어감, 이전 = 앞쪽이 다시 덮임 */
    if(getComputedStyle(area).position==='static')area.style.position='relative';
    var or=oc.getBoundingClientRect(),ar=area.getBoundingClientRect(),f=document.createElement('div'),up=function(){f.style.top=(or.top-ar.top-area.clientTop)+'px';};f.className='bvf'+(dp>0?'':' un');f.style.left=(or.left-ar.left)+'px';f.style.width=or.width+'px';f.style.height=or.height+'px';up();
    var dr=draw();area.scrollTop=0;f.appendChild(oc);area.appendChild(f);var T='cubic-bezier(.45,0,.25,1)';
    if(dp>0)f.animate([{transform:'none',opacity:1},{opacity:1,offset:.9},{transform:'rotateY(-104deg)',opacity:0}],{duration:460,easing:T,fill:'both'}).onfinish=function(){f.remove();};
    else dr.then(function(){var n=area.querySelector('.bpg canvas');if(!n){f.remove();return;}n.style.transformOrigin='0 50%';n.style.position='relative';n.style.zIndex=2;n.animate([{transform:'rotateY(-104deg)',opacity:0},{opacity:1,offset:.1},{transform:'none',opacity:1}],{duration:460,easing:T}).onfinish=function(){f.remove();};});
    setTimeout(function(){f.remove();},2500);}}
  el.addEventListener('click',function(e){var b=e.target.closest('[data-bz],[data-bm],[data-bp]');if(!b||!el.contains(b))return;e.stopPropagation();
    if(b.dataset.bz){st.z=b.dataset.bz==='0'?2:Math.max(0,Math.min(BVZ.length-1,st.z+(b.dataset.bz==='+'?1:-1)));draw();}
    else if(b.dataset.bm){st.m=b.dataset.bm;try{localStorage.setItem('yl-bkmode',st.m);}catch(x){}draw();}
    else go(+b.dataset.bp);});
  var tx=null;area.addEventListener('touchstart',function(e){if(st.m==='page'&&BVZ[st.z]<=1&&e.touches.length===1)tx=e.touches[0].clientX;},{passive:true});
  area.addEventListener('touchend',function(e){if(tx===null)return;var dx=e.changedTouches[0].clientX-tx;tx=null;if(Math.abs(dx)>50)go(dx<0?1:-1);},{passive:true});
  el.tabIndex=0;el.addEventListener('keydown',function(e){if(st.m==='page'&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();go(e.key==='ArrowRight'?1:-1);}if(e.key==='+'||e.key==='='){st.z=Math.min(BVZ.length-1,st.z+1);draw();}if(e.key==='-'){st.z=Math.max(0,st.z-1);draw();}});
  draw();return st;
}
/* 2026-12-21 율미 결정(칠판 시안 2): 강의와 교재를 한 화면에. 위 밝은 칠판에 영상·교재, 컴퓨터에서는 나란히 */
var BD={id:null,v:'v'};
var bookTok=0;
/* 2026-12-25 출시 점검 P1-8: 교재 받는 동안 '교재 여는 중 · 45% · 2.0MB' 보여 줘요 */
function bufProg(r,cb){if(!r.ok)throw new Error('http '+r.status);var tot=+r.headers.get('content-length')||0;if(!r.body||!r.body.getReader||!tot)return r.arrayBuffer();
  var rd=r.body.getReader(),got=0,parts=[];return (function pump(){return rd.read().then(function(x){if(x.done){var u=new Uint8Array(got),o=0;parts.forEach(function(p){u.set(p,o);o+=p.length;});return u.buffer;}parts.push(x.value);got+=x.value.length;try{cb(got,tot);}catch(_){}return pump();});})();}
function pdfWait(el){return function(g,tt){if(!el)return;var b=el.querySelector('.pdfw');if(!b){el.innerHTML='<p class="bkmsg pdfw"></p>';b=el.querySelector('.pdfw');}b.textContent=(lang==='ko'?'교재 여는 중 · ':'Abriendo el material · ')+Math.round(g/tt*100)+'% · '+(tt/1048576).toFixed(1)+'MB';};}
/* 2026-12-30 사장님: 교재도 Cloudflare에서. 열 때마다 서버가 이용 중인지 먼저 확인하고(web_book), 받은 교재는 이 기기에 두고 다시 씀(파일 이름이 바뀌면 새로 받음).
   아직 안 켰거나 새 길이 안 되면 옛 길(Supabase 저장소)로 엶 */
var BKC='yl-book';
function bookOld(path){return api('/storage/v1/object/sign/textbooks/'+path.split('/').map(encodeURIComponent).join('/'),{expiresIn:900}).then(function(j){return fetch(SB+'/storage/v1'+(j.signedURL||j.signedUrl));});}
function bookCache(){return window.caches?caches.open(BKC).catch(function(){return null;}):Promise.resolve(null);}
function bookClear(){try{if(window.caches)caches.delete(BKC).catch(function(){});}catch(_){}}
function bookGet(path,cb){var key='https://book.local/'+path;
  return rpc('web_book',{p_path:path}).catch(function(){return null;}).then(function(j){
    if(j&&j.why==='locked'){bookClear();throw new Error('locked');}
    if(!j||!j.ok||!j.url)return bookOld(path).then(function(r){return bufProg(r,cb);});
    return bookCache().then(function(c){return (c?c.match(key).catch(function(){}):Promise.resolve()).then(function(h){
      if(h)return h.arrayBuffer();
      return fetch(j.url).then(function(r){if(!r.ok)throw new Error('r2 '+r.status);return bufProg(r,cb);}).then(function(b){
        if(c)c.keys().then(function(ks){var lv=path.replace(/-\d{8}\.pdf$/,'');ks.forEach(function(q){if(q.url!==key&&q.url.indexOf('https://book.local/'+lv+'-')===0)c.delete(q);});return c.put(key,new Response(b.slice(0),{headers:{'content-type':'application/pdf'}}));}).catch(function(){});
        return b;},function(e){logErr('book r2 '+path+': '+(e&&e.message||e));return bookOld(path).then(function(r){return bufProg(r,cb);});});});});});}
function bookBuf(L,smp,el){return smp?fetch('/_me/free/LH-sample.pdf').then(function(r){return bufProg(r,pdfWait(el));}):bookGet(L.pdf,pdfWait(el));}
/* 2026-12-31 사장님: 맛보기인지는 '무엇이든 산 학생'이 아니라 씨앗이 열려 있는지로 봄(새싹만 산 학생도 씨앗 교재는 맛보기 6쪽). 서버 web_pdf_allowed와 같은 기준 */
function bkSmp(L){return !!(S&&L&&L.level==='LH'&&!mine().some(function(p){return p.level==='LH'||p.pack;}));}
/* 잠긴 교재(화면을 켜 둔 사이에 이용이 끝남 등)는 오류가 아님: 기록하지 않고 여는 길을 보여 줌 */
function bkErr(L,e,btn){if(e&&e.message==='locked'){var n=lvName(L.level);return esc(lc('이 교재는 '+n+'을 결제하면 열려요','Este material se abre con '+n))+'<br><br><a class="pill" href="#/billing">'+esc(lc(n+' 보기','Ver '+n))+'</a>';}
  logErr('book '+L.id+': '+(e&&e.message||e));return t('netErr')+' <button class="lk" '+btn+'="'+esc(L.id)+'">'+t('retry')+'</button>';}
function mountBook(L){
  var el=document.getElementById('bkpane');if(!el)return;var tok=++bookTok;
  if(!L.open){el.innerHTML='<p class="bkmsg">'+t('locked')+'</p>';return;}
  if(!L.pdf){el.innerHTML='<p class="bkmsg">'+t('pdfSoon')+'</p>';return;}
  /* 2026-12-24 율미 결정: 결제 전에는 씨앗 교재 맛보기 6쪽만(공개 파일 _me/free/LH-sample.pdf). 전체 교재는 서버가 결제한 학생에게만 줘요 */
  var smp=bkSmp(L);
  if(DEMO&&!smp){el.innerHTML='<p class="bkmsg">'+(lang==='ko'?'미리보기에서는 교재가 열리지 않아요':'En la vista previa el material no se abre')+'</p>';return;}
  el.innerHTML='<p class="bkmsg pdfw">'+(lang==='ko'?'교재 여는 중…':'Abriendo el material…')+'</p>';Promise.all([bookBuf(L,smp,el),pdfjs()])
   .then(function(a){if(tok!==bookTok)return;return a[1].getDocument({data:new Uint8Array(a[0])}).promise.then(function(doc){
     if(tok!==bookTok)return;BookView(el,pdfSrc(doc));
     if(smp){var ko=lang==='ko';el.insertAdjacentHTML('beforeend','<div class="bksmp">'+lvIcon('LH','')+'<div><b>'+(ko?'맛보기는 6쪽까지예요':'La muestra llega hasta la página 6')+'</b><small>'+(ko?'씨앗을 결제하면 교재 전체(43쪽)와 따라 쓰기 과제가 열려요':'Con Semilla se abre el material completo (43 páginas) y las tareas')+'</small></div><a class="pill" href="#/billing">'+(ko?'씨앗 보기':'Ver Semilla')+'</a></div>');}});})
   .catch(function(e){if(tok!==bookTok)return;el.innerHTML='<p class="bkmsg msgerr">'+bkErr(L,e,'data-act="bkretry" data-id')+'</p>';});
}
/* 2026-12-21 율미 결정(카드 시안 1): 강의·교재 = 2×2 카드 → 누르면 강의실. 강의/교재를 따로 켜고 끔 */
var RM={m:'vb'};
function lcChip(L){var q=pct(L);return L.done?'<span class="lch dn">'+t('watched')+'</span>':(q?'<span class="lch go">'+(lang==='ko'?q+'% · 이어 보기':q+'% · Seguir')+'</span>':'')+(L.open?'':'<span class="lch">'+t('locked')+'</span>');}
/* 2026-12-21 율미 결정(인터넷 컨셉 시안 1): 강의실 = 바탕화면 + 창(강의·교재·앱·AI·질문하기) + 아래 앱 줄 */
var DK={open:{v:1,b:1},lay:'side'};
var DKI={
 v:'<svg class="ic" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/></svg>',
 b:'<svg class="ic" viewBox="0 0 24 24"><path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5v13c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z"/><path d="M12 6v13"/></svg>',
 a:'<svg class="ic" viewBox="0 0 24 24"><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/></svg>',
 ai:'<svg class="ic" viewBox="0 0 24 24"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/></svg>',
 w:'<svg class="ic" viewBox="0 0 24 24"><path d="M7 9V4h10v5"/><rect x="3.5" y="9" width="17" height="8" rx="2"/><path d="M7 14h10v6H7z"/><path d="M17 12h.01"/></svg>',
 q:'<svg class="ic" viewBox="0 0 24 24"><path d="M5 5h14a2 2 0 012 2v8a2 2 0 01-2 2h-8l-4 3v-3H5a2 2 0 01-2-2V7a2 2 0 012-2z"/></svg>',
 side:'<svg class="ic" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M13 5v14"/></svg>',
 stack:'<svg class="ic" viewBox="0 0 24 24"><rect x="3" y="8" width="13" height="11" rx="2"/><path d="M8 8V5h13v11h-5"/></svg>',
 fs:'<svg class="ic" viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
 fsx:'<svg class="ic" viewBox="0 0 24 24"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>'};
function dkName(k){var ko=lang==='ko';return {v:ko?'강의':'Clase',b:ko?'교재':'Material',w:ko?'인쇄':'Imprimir',a:ko?'앱':'App',ai:'AI',q:ko?'질문하기':'Preguntar'}[k];}
function vRoom(id){
  dkSave();delete DK.open.w;delete DK.open.q;if(DK.pos){delete DK.pos.w;delete DK.pos.q;}var L=byId(id)||contLesson();BD.id=L.id;if(SEG&&SEG.id!==L.id)SEG=null;curPl=null;
  var ko=lang==='ko',q=pct(L),ai=myAI();
  var lock=L.open?'':'<div class="msg">'+esc(t('lockedMsg',{l:lvName(L.level)}))+'<br><br><a class="pill" href="#/billing">'+t('buy')+'</a></div>';
  var wins={
    v:'<div class="rdt vt"><b></b><button class="crfb" data-crw="v" aria-label="'+lc('강의 전체 화면','Ampliar la clase')+'">'+CRF+'<span>'+lc('전체 화면','Ampliar')+'</span></button></div><div class="player" id="player">'+cover(L,true)+lock+'</div><div class="crsb" id="crsb"></div>'+ptBar(L),
    b:'<div class="bkpane" id="bkpane"></div>', /* 2026-12-28 율미: 여기서는 보기만. 받기 · 인쇄는 '인쇄하기' 메뉴에서 */
    a:'<div class="dka">'+img('tosuni-wave','','')+'<b>'+(ko?'한글 나라':'Hangulandia')+'</b><p>'+(appShut()?lc('앱은 끝났어요. 기록은 '+fmtMD(appKeep())+'까지 그대로 있어요.','La app terminó. Guardamos tu progreso hasta el '+fmtMD(appKeep())+'.'):ko?'같은 구글 계정으로 앱에서 이어서 연습해요.':'Sigue practicando en la app con la misma cuenta de Google.')+'</p>'+(appShut()?'':'<a class="pill" href="#/app">'+(ko?'앱 받기 · 열기':'Descargar · abrir')+'</a>')+'</div>',
    ai:'<div class="dkai"><div class="m">'+aiFace(ai,'gi')+'<p>'+esc(L.done?(ko?t('lessonN',{n:L.no})+'은 다 봤어요. 다음 강으로 가 볼까요?':'Ya viste la clase '+L.no+'. ¿Pasamos a la siguiente?'):(q?(ko?t('lessonN',{n:L.no})+'은 '+q+'%까지 봤어요. 이어서 볼까요?':'Vas en '+q+'% de la clase '+L.no+'. ¿Seguimos?'):(ko?'오늘은 '+t('lessonN',{n:L.no})+'부터 시작해요.':'Hoy empezamos con la clase '+L.no+'.')))+'</p></div><a class="lk" href="#/ai">'+(ko?'AI 관리 열기':'Abrir IA')+' →</a></div>'};
  var order=['v','b','a','ai'],h='<h1 class="sr">'+t('study')+'</h1>'+ntabPage(L,q)+
    dTabs(L.id,null)+
    '<div class="rhd"><h2 class="hand">'+esc(title(L))+'</h2>'+
    '<p class="rmeta">'+[lmin(L)?t('mins',{m:lmin(L)}):'',bookPages(L)?(ko?'교재 ':'Material ')+bookPages(L):'',L.done?'<b class="ok">'+t('watched')+'</b>':(q?'<b>'+(ko?q+'% 들음':q+'% visto')+'</b>':''),L.open?'':t('locked')].filter(Boolean).join(' · ')+'</p><button class="fsb fsb2" data-dfull aria-pressed="false">'+fsLbl(false)+'</button></div>'+
    (EXK[L.level]&&lvDone(L.level)&&!luCert(L.level)?'<p class="exnote">'+lc('강의를 모두 들었어요!','¡Terminaste todas las clases!')+' <a class="lk" href="'+('#/exam/'+EXK[L.level].kind)+'">'+esc(L.level==='SS'?lc('꽃잎으로 올라가기','Subir a Pétalo'):exName(EXK[L.level].kind))+' →</a></p>':'')+
    /* 12/24 고양이: 다시 그릴 때마다 휴대폰에서 한순간 PC 창 모양(아래 독)으로 보이던 것 — 처음부터 휴대폰 모양으로 그려요 */
    '<div class="desk'+(dkMob()?' mob'+(window.innerWidth>window.innerHeight?' land':'')+(DK.mv?' vmini':''):'')+'" id="desk">'+
    order.map(function(k){var tl=dkName(k);
      return '<section class="dwin'+(dkMob()&&(k==='v'||k===(DK.mt||'b'))?' mshow':'')+'" data-k="'+k+'" aria-label="'+esc(tl)+'"><div class="dtb"><span class="dots"><i></i><i></i><i></i></span><b>'+esc(tl)+'</b>'+(k==='v'?'<span class="dti" id="dtiV">'+dtiV(L.seconds||0,L.duration||0)+'</span><i class="dtp" id="dtpV" style="width:'+(L.duration?Math.min(100,Math.round((L.done?L.duration:(L.seconds||0))/L.duration*100)):0)+'%"></i>':k==='b'?'<span class="dti" id="dtiB">'+(BOOK[L.id]?lc(BOOK[L.id]+'쪽',BOOK[L.id]+' págs.'):'')+'</span>':'')+(k==='v'||k==='b'||k==='w'?'<button class="dfs" data-dfs="'+k+'" title="'+(ko?'이 창 크게':'Agrandar')+'" aria-label="'+(ko?'이 창 크게':'Agrandar')+'">'+DKI.fs+'</button>':'')+'<button data-dx="'+k+'">'+(ko?'닫기':'Cerrar')+'</button></div><div class="dbd">'+wins[k]+'</div></section>';}).join('')+
    '<div class="mtabs" role="tablist">'+['b','a'].map(function(k){return '<button role="tab" data-mt="'+k+'"'+(k===(DK.mt||'b')?' class="on" aria-selected="true"':'')+'>'+DKI[k]+(k==='q'?(ko?'질문':'Preguntar'):dkName(k))+'</button>';}).join('')+
      '<button class="mvb mvb1" data-mv></button><button class="mvb" data-mfs aria-label="'+(ko?'크게':'Ampliar')+'">'+DKI.fs+'<span>'+(ko?'크게':'Ampliar')+'</span></button></div>'+    '<div class="dock" id="dock"><div class="dkco">'+rmAI(L)+'</div><span class="sep sep0"></span>'+['v','b','a'].map(function(k){return '<button data-dw="'+k+'"><span class="dki">'+img('dk-'+k,'','')+'</span>'+(k==='q'?(ko?'질문':'Preguntar'):dkName(k))+'</button>';}).join('')+
      '</div></div>'+
    '<div class="rai-mob">'+rmAI(L)+'</div>'+'';
  /* 12/28: 조각 고르기 화면 + 재생 화면의 위 줄 */
  h+='<section class="crpk" id="crpk" aria-label="'+lc('조각 고르기','Elegir parte')+'">'+crPick(L)+'</section>';h=h.replace('<div class="desk','<div class="crtop"><button class="crb crhm" data-crback>'+CREX+'<span>'+lc('나가기','Salir')+'</span></button><button class="crb crld" data-crback aria-label="'+lc('조각 고르기','Elegir parte')+'">'+CRB+'</button><b class="crv-t" id="crtt"></b><span class="crrt"><button class="crb crx" id="crx"></button></span></div><button class="crhot" id="crhot" tabindex="-1" aria-hidden="true"></button><div class="crshd" id="crshd"></div><div class="crmb"><button class="dx" data-crback>'+CREX+'<span>'+lc('나가기','Salir')+'</span></button><button class="crpp" data-crpp aria-label="'+lc('강의 재생 · 멈춤','Reproducir o pausar')+'">'+CRPL+'</button><button class="dv" data-crvw>'+CRTV+'<span>'+lc('영상','Video')+'</span></button><button class="dl" data-crrot aria-label="'+lc('가로 · 세로 바꾸기','Girar la pantalla')+'">'+CRROT+'<span>'+lc('세로','Vertical')+'</span></button><button class="db" data-crbg><span class="o1">'+CRBK+lc('교재','Material')+'</span><span class="o2">'+CR2+lc('같이 보기','Los dos')+'</span></button></div><button class="crvx" data-crvw aria-label="'+lc('전체 화면 닫기','Cerrar pantalla completa')+'">'+CRXX+'</button><div hidden></div><div class="desk');
  setTimeout(function(){var dk0=document.getElementById('desk');if(!dk0||dk0.dataset.mnt)return;if(fsOn())crMode(SEG&&SEG.id===L.id?'play':'pick');dk0.dataset.mnt='1';var tb=document.querySelector('.dtabs'),a=tb&&tb.querySelector('a.on');if(a)tb.scrollLeft=a.offsetLeft-(tb.clientWidth-a.offsetWidth)/2;dkInit();fsUpd();if(L.open)mountPlayer(L);segFromLink(L);RDR.id='';RDR.st=null;if(fsOn()&&CR.v==='play')crOpenBook(L);if(CR.go){CR.go=false;crEnter();}else if(CRQ===L.id)crAim(L.id,'a');CRQ=null;},0);
  return shell('lessons',h);
}

/* 2026-12-24 율미: PC 강의·교재 첫 화면 = 인터넷 새 탭 (시안 3). 위 탭 = 강 고르기, 가운데 줄 = 지금 상황 + [들어가기] → 바로 전체 화면 수업 */

try{window.__nx=function(){showNext(byId(BD.id));};}catch(e){}
