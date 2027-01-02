/* 재생 코드 주소: 우리 영상 문지기(video/worker.js)면 거기 것, Bunny면 Bunny 것 */
function pjsSrc(u){try{var x=new URL(u);if(!/(^|\.)mediadelivery\.net$/.test(x.hostname))return x.origin+'/_lib/player.min.js';}catch(e){}return 'https://assets.mediadelivery.net/playerjs/player-0.1.0.min.js';}
function plUrl(u){return /mediadelivery\.net/.test(u)?u:u+(u.indexOf('?')<0?'?':'&')+'l='+lang;}
function mountPlayer(L){
  var box=document.getElementById('player');if(!box)return;
  rpc('web_play_v2',{p_lesson:L.id,p_device:devId()}).then(function(r){
    if(r&&r.why==='setup'){logErr('play setup '+L.id);box.innerHTML='<div class="msg">'+(lang==='ko'?'지금 영상을 열 수 없어요. 율미에게 자동으로 알렸어요. 잠시 뒤 다시 와 주세요.':'Ahora no podemos abrir el video. Ya avisamos a Yoolmi. Vuelve en un rato.')+' <button class="lk" data-act="plretry" data-id="'+esc(L.id)+'">'+t('retry')+'</button></div>';return;}
    if(!r||!r.ok){box.innerHTML=cover(L,true)+'<div class="msg">'+(r&&r.why==='locked'?'':img('tosuni-music','','pm'))+esc(r&&r.why==='locked'?t('lockedMsg',{l:lvName(L.level)}):t('playSoon'))+'</div>';return;}
    var f=document.createElement('iframe');
    f.src=plUrl(r.url);f.allow='accelerometer;gyroscope;autoplay;encrypted-media;picture-in-picture;fullscreen';f.allowFullscreen=true;f.title=title(L);
    box.innerHTML='';box.appendChild(f);
    hookProgress(f,L);
  }).catch(function(){box.innerHTML='<div class="msg msgerr">'+t('netErr')+' <button class="lk" data-act="plretry" data-id="'+esc(L.id)+'">'+t('retry')+'</button></div>';});
}
/* 영상 표가 끝나거나 오래 끊겼을 때: 새 표를 받아 보던 곳부터 다시 */
window.addEventListener('message',function(e){var f=document.querySelector('#player iframe'),d;if(!f||e.source!==f.contentWindow)return;try{d=JSON.parse(e.data);}catch(x){return;}if(!d||d.context!=='yoolmi-video'||d.event!=='reopen'||!curPlay)return;var L=S.lessons.filter(function(x){return x.id===curPlay.id;})[0];if(L){if(d.seconds>0)L.seconds=Math.floor(d.seconds);curPl=null;mountPlayer(L);}});
function hookProgress(f,L){
  curPlay={id:L.id};try{wxOpen(L,f);}catch(x){}
  function go(){
    if(!window.playerjs)return;
    var pl=new window.playerjs.Player(f),dur=L.duration||0;
    pl.on('ready',function(){if(!f.isConnected)return;curPl=pl;crPart();
      if(SEG&&SEG.id===L.id){try{pl.setCurrentTime(SEG.at);pl.play();}catch(e){}}else if(L.seconds&&!L.done)try{pl.setCurrentTime(L.seconds);}catch(e){}
      pl.getDuration&&pl.getDuration(function(d){dur=Math.floor(+d||0)||dur;});
      pl.on('timeupdate',function(d){if(!f.isConnected)return;var s=Math.floor(d.seconds||0);try{wxTick(L,+d.seconds||0);}catch(x){}try{segTick(L,+d.seconds||0);}catch(x){}dur=Math.floor(d.duration||dur);dtiSet(s,dur);if(fsOn()){crTick(+d.seconds||0);crFullTick(L,+d.seconds||0);}raiVid('time',L,s,dur);if(Date.now()-saveT>15000)push(L,s,dur);});
      pl.on('play',function(){document.body.classList.add('vplay');try{wxPlay(L);}catch(x){}raiVid('play',L);});
      pl.on('pause',function(){if(!f.isConnected)return;document.body.classList.remove('vplay');try{wxPause(L);}catch(x){}raiVid('pause',L);pl.getCurrentTime(function(s){push(L,Math.floor(s),dur);try{segStop(L,+s||0);}catch(x){}});});
      pl.on('ended',function(){raiVid('ended',L);push(L,dur,dur);if(!SEG)try{showNext(L);}catch(x){}});
    });
  }
  if(window.playerjs)go();else{var s=document.createElement('script');s.src=pjsSrc(f.src);s.onload=go;document.head.appendChild(s);}
}
function push(L,s,d){
  s=Math.floor(+s||0);d=Math.floor(+d||0);/* 서버는 정수만 받아요(영상 길이 2071.067처럼 소수면 22P02 오류) */
  if(s===lastSaved)return;saveT=Date.now();lastSaved=s;
  L.seconds=s;if(d)L.duration=d;var hp=ptOf(L.id);if(d&&s>=d*0.9&&!(hp&&(hp.parts||[]).length))L.done=true;/* 조각이 있는 강의는 조각을 다 봐야(ptAll) */L.seen_at=new Date().toISOString();
  rpc('web_save_progress_v2',{p_lesson:L.id,p_seconds:s,p_duration:d||null}).catch(function(){lastSaved=-1;/* 옛 저장 함수로 넘기지 않음(본 시간 확인이 없었음). 다음 저장 때 다시 보내요 */});
}

/* ---------- pdf ---------- */
var PDFJS='/_me/pdfjs/pdf.min.mjs',pdfjsP=null;
function pdfjs(){if(!pdfjsP)pdfjsP=import(PDFJS).then(function(m){m.GlobalWorkerOptions.workerSrc=PDFJS.replace('pdf.min','pdf.worker.min');return m;});return pdfjsP;}
var PV=null;
function closePdf(){if(!PV)return;try{PV.doc&&PV.doc.destroy();}catch(e){}if(PV.url)URL.revokeObjectURL(PV.url);PV.el.remove();document.body.style.overflow='';if(PV.back)try{PV.back.focus();}catch(e){}PV=null;document.removeEventListener('keydown',pdfKey);}
function pdfKey(e){if(e.key==='Escape')closePdf();}
function openPdf(path,back){
  if(DEMO&&!window.__ylDemoPdf){toast(lang==='ko'?'미리보기에서는 교재가 열리지 않아요':'En la vista previa el material no se abre');return;}
  var L=S.lessons.filter(function(x){return x.pdf===path;})[0];
  var el=document.createElement('div');el.className='pdfv';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',L?title(L):'PDF');
  el.innerHTML='<div class="pvbar"><b>'+esc(L?(lvName(L.level)+' '+t('lessonN',{n:L.no})+' · '+title(L)):'PDF')+'</b><span class="pvn" id="pvn"></span><button class="lk" id="pvpr" disabled>'+lc('바로 인쇄하기','Imprimir ahora')+'</button><button class="lk" id="pvx">'+t('close')+'</button></div><div class="pvpages" id="pvpages"><p class="pvmsg">…</p></div>';
  document.body.appendChild(el);document.body.style.overflow='hidden';
  PV={el:el,back:back};document.addEventListener('keydown',pdfKey);
  el.querySelector('#pvx').onclick=closePdf;el.querySelector('#pvx').focus();
  var box=el.querySelector('#pvpages');
  box.innerHTML='<p class="pvmsg pdfw">'+(lang==='ko'?'교재 여는 중…':'Abriendo el material…')+'</p>';var pw=pdfWait(box);
  var bytes=DEMO?fetch(window.__ylDemoPdf||'').then(function(r){return bufProg(r,pw);}):
    bookGet(path,pw);
  Promise.all([bytes,pdfjs()]).then(function(a){
    if(!PV||PV.el!==el)return;
    var buf=a[0],lib=a[1];
    return lib.getDocument({data:new Uint8Array(buf.slice(0))}).promise.then(function(doc){
      PV.doc=doc;box.innerHTML='';
      el.querySelector('#pvn').textContent=doc.numPages+(lang==='ko'?'쪽':' pág.');
      box.classList.add('bvbox');BookView(box,pdfSrc(doc));var bp=el.querySelector('#pvpr');bp.disabled=false;bp.onclick=function(){printPdf(doc);};
    });
  }).catch(function(e){logErr('pdf '+path+': '+(e&&e.message||e));if(PV&&PV.el===el)box.innerHTML='<p class="pvmsg">'+t('netErr')+'</p>';});
}
/* 인쇄: 페이지를 인쇄용 해상도로 그려서 브라우저 인쇄 창을 연다 (휴대폰 크롬도 됨) */
function printPdf(doc){
  var b=PV.el.querySelector('#pvpr');b.disabled=true;b.textContent=t('preparing');
  var host=document.createElement('div');host.id='pvprint';var chain=Promise.resolve();
  for(var i=1;i<=doc.numPages;i++)(function(n){chain=chain.then(function(){return doc.getPage(n).then(function(pg){
    var vp=pg.getViewport({scale:2}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;
    return pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise.then(function(){var im=new Image();im.src=c.toDataURL('image/jpeg',0.92);host.appendChild(im);return new Promise(function(r){im.onload=r;im.onerror=r;});});});});})(i);
  chain.then(function(){document.body.appendChild(host);document.documentElement.classList.add('printing');
    var done=function(){document.documentElement.classList.remove('printing');host.remove();b.disabled=false;b.textContent=lc('바로 인쇄하기','Imprimir ahora');window.removeEventListener('afterprint',done);};
    window.addEventListener('afterprint',done);setTimeout(function(){window.print();setTimeout(function(){if(document.getElementById('pvprint'))done();},1500);},50);
  }).catch(function(){b.disabled=false;b.textContent=lc('바로 인쇄하기','Imprimir ahora');toast(t('netErr'));});
}

