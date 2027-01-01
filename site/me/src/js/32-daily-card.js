/* ---------- 오늘의 카드 ---------- 기록은 이 기기에만(localStorage) 둬요. 서버에는 저장하지 않아요. */
var DCIMG=IMG+'dc/';
var DCN={A:['응원 한마디','Ánimo'],B:['오늘의 표현','Expresión'],D:['한국 여행 한마디','Viaje a Corea']},DCO={A:0,B:15,D:30};
var DCF={A:"'Gowun Dodum'",B:"'Do Hyeon'",D:"'Yoolmi Hand'"};
var DC={els:[],pick:-1,asp:'p',col:'#3F3129',cur:null};
/* 2026-12-29: 서버가 uid를 안 줘서 모두 'guest'로 저장 → 같은 컴퓨터에서 다른 계정이 뽑은 카드가 보이던 것 */
function dcKey(){return 'yc-dcard-'+(myUid()||'guest');}
function dcLd(){try{return JSON.parse(localStorage.getItem(dcKey())||'{}')||{};}catch(e){return {};}}
function dcSv(o){try{localStorage.setItem(dcKey(),JSON.stringify(o));}catch(e){}}
function dcHas(){var s=dcLd();return s.day===kstISO()&&s.c&&DCD.s[s.c.t]&&DCD.s[s.c.t][s.c.i]?s.c:null;}
/* 2026-12-29 14:49 사장님: PC든 휴대폰이든 그날 한 번 뽑았으면, 다시 들어올 때 그 카드가 그냥 배경으로 있음(12/27의 '기기마다 뒤집기'는 없앰) */
function dcToday(){return dcHas();}
function dcTop(c){return DCD.top[c.t].indexOf(c.i)>-1;}
function dcSrc(c,pc){return DCIMG+c.t+(c.i+1)+(pc?'-p':'')+'.webp';}
function dcNo(c){return 'No. '+String(DCO[c.t]+c.i+1).padStart(2,'0')+' / 45';}
function dcTxt(c){var ko=DCD.s[c.t][c.i][0],es=DCD.s[c.t][c.i][1],sp=ko.indexOf(' → ')>-1?' → ':(ko.indexOf(' · ')>-1?' · ':null);
  if(!sp)return {b:ko,a:'',p:es};var q=ko.split(sp);return {b:q[0],a:(sp===' → '?'→ ':'')+q[1],p:es};}
/* 줄바꿈: 한 글자 낱말은 뒤 낱말과 붙이고, 12자가 넘으면 쉼표·마침표 뒤에서 먼저 나눠요 */
function dcGlue(t){var r=/(^|\s)(\S)\s(?=\S)/g;return t.replace(r,'$1$2\u00a0').replace(r,'$1$2\u00a0');}
function dcSegs(t){return (t.replace(/\s/g,'').length>12?t.split(/(?<=[,.!?])\s+/):[t]).map(dcGlue);}
/* 2026-12-24 율미: 카드에는 한국어만. '스페인어로 보기'를 누르면 같은 자리에 스페인어 뜻이 나와요(저장 그림은 한국어만) */
function dcLab(c){var x=dcTxt(c),n=DCN[c.t],es=DC.es,e=String(x.p).split(' · ');
  if(es)return '<div class="dcl es'+(dcTop(c)?' top':'')+'"><small><span>'+n[1]+'</span><span>'+dcNo(c)+'</span></small><b>'+esc(e[0])+'</b>'+(e[1]?'<em>'+esc(e[1])+'</em>':'')+'</div>';
  return '<div class="dcl'+(dcTop(c)?' top':'')+'"><small><span>'+lc(n[0],n[1])+'</span><span>'+dcNo(c)+'</span></small><b style="font-family:'+DCF[c.t]+",'Yoolmi Hand',sans-serif\">"+dcSegs(x.b).map(esc).join('<br>')+'</b><i class="rr">'+esc(DCD.rr[c.t][c.i]||'')+'</i>'+(x.a?'<em>'+esc(x.a)+'</em>':'')+'</div>';}
function dcFront(c){return '<picture><source media="(min-width:761px)" srcset="'+dcSrc(c,1)+'"><img src="'+dcSrc(c)+'" alt=""></picture>'+dcLab(c);}
function dcFit(root){(root?[root]:[].slice.call(document.querySelectorAll('.dcfr,.dcst'))).forEach(function(r){var lb=r.querySelector('.dcl');if(!lb)return;var b=lb.querySelector('b');b.style.fontSize='';
  var fs=parseFloat(getComputedStyle(b).fontSize),n=0;while(lb.scrollHeight>lb.clientHeight+1&&fs>12&&n<40){fs-=1;b.style.fontSize=fs+'px';n++;}});}
/* 2026-12-24 율미 결정(시안 2): 홈에는 주제 색 카드 세 장을 따로 놓고, 한 장을 누르면 바로 그 주제 카드를 뽑아요. 크게 보기는 창으로, 꾸미기 · 저장은 휴대폰에서만 */
function homeDCard(){
  if(typeof DCD==='undefined')return '';
  dcPull();
  var c=dcToday(),h='<section class="dc" aria-label="'+lc('오늘의 카드','Carta del día')+'">';
  if(!c&&!DC.ready)return '<section class="dc" aria-busy="true"><div id="dc3"></div></section>';/* 다른 기기에서 이미 뽑았는지 확인하는 동안(보통 0.3초) */
  if(!c){
    h+='<div class="dch"><b>'+lc('오늘의 카드','Carta del día')+'</b><small>'+lc('한 장 골라 뒤집어요 · 하루에 한 장','Elige una y dale la vuelta · Una al día')+'</small></div><div class="dc3'+(function(){var d=kstISO();if(moLs('yl-deal')!==d&&!axReduce()&&!/^#\/?(lesson|help|ai)/.test(location.hash)){moLs('yl-deal',d);MO.deal=Date.now();}var v=moLive('deal',1200);return v?' deal" style="'+v+'"':'"';})()+' id="dc3">'+
      ['A','B','D'].map(function(k){return '<button class="dcm" data-dcd="'+k+'" data-t="'+k+'" aria-label="'+lc(DCN[k][0]+' 카드 뽑기','Sacar carta: '+DCN[k][1])+'"><span class="dcmi"><span class="dcmf dcmb"><img src="'+DCIMG+'back-'+k+'.webp" alt=""></span><span class="dcmf dcmfr"></span></span><b class="dcnm">'+lc(k==='A'?'응원':k==='B'?'표현':'여행',DCN[k][1])+'</b></button>';}).join('')+'</div><p class="dcgate">'+(isPaid()?lc('카드를 뽑으면 오늘 공부가 열려요','Saca tu carta para abrir el estudio de hoy'):lc('카드를 뽑으면 그 그림이 내 배경이 돼요','La carta que saques será tu fondo de hoy'))+'</p>';
  }else{
    var x=dcTxt(c),pos=dcTop(c)?'50% 92%':'50% 12%';
    h+='<div class="dch"><b>'+lc('오늘의 카드','Carta del día')+'</b></div><div class="dcd"><button class="dcth" data-dcv="1" aria-label="'+lc('카드 크게 보기','Ver la carta')+'"><img src="'+dcSrc(c)+'" alt="" style="object-position:'+pos+'"></button><div class="dcdt"><small>'+lc(c.t==='D'?'여행 한마디':DCN[c.t][0],DCN[c.t][1])+' · '+dcNo(c)+'</small>'+
      '<b style="font-family:'+DCF[c.t]+",'Yoolmi Hand',sans-serif\">"+dcSegs(x.b).map(esc).join(' ')+'</b><span class="dcdl"><button class="lk" data-dcv="1">'+lc('카드 크게 보기','Ver la carta')+' ›</button><button class="lk dcmo" data-dce="1">'+lc('꾸미기','Decorar')+' ›</button></span></div></div>'+
      /* 2026-12-24 율미: PC는 뽑은 카드가 홈 맨 위 큰 배너 = 배경. '카드 크게 보기' 없음, 글 쪽은 흐리게 섞음 */
      dcBanner(c,x)+
      /* 2026-12-24 율미 결정: 휴대폰은 뽑은 카드가 그날의 홈 배경. 누르면 뒷면(스페인어 뜻 · 꾸미기 · 내일 또) */
      '<div class="dcbig"><div class="dcbc" data-dcflip="1" role="button" tabindex="0" aria-pressed="false" aria-label="'+lc('카드 뒤집기','Dar la vuelta a la carta')+'"><div class="dcf dcfr">'+dcFront(c)+'</div><div class="dcf dcbk" data-t="'+c.t+'">'+dcBack(c)+'</div></div><p class="dcfhx" aria-hidden="true">↻ '+lc('카드를 누르면 뜻이 보여요','Toca la carta para ver qué significa')+'</p></div>';
    setTimeout(dcWatch,0);
  }
  return h+'</section>';
}
function dcBanner(c,x){var rr=(DCD.rr&&DCD.rr[c.t]&&DCD.rr[c.t][c.i])||'',e=String(x.p).split(' · ');
  return '<div class="dcbn" data-t="'+c.t+'"><img class="dcbni" src="'+DCIMG+c.t+(c.i+1)+'-b.webp" alt=""><div class="dcbnt"><small>'+lc(DCN[c.t][0],DCN[c.t][1])+' · '+dcNo(c)+'</small>'+
    '<b style="font-family:'+DCF[c.t]+",'Yoolmi Hand',sans-serif\">"+dcSegs(x.b).map(esc).join('<br>')+'</b>'+(x.a?'<span class="dcbna">'+esc(x.a)+'</span>':'')+(rr?'<span class="dcbnr">'+esc(rr)+'</span>':'')+
    '<span class="dcbne"><b>'+esc(e[0])+'</b>'+(e[1]?'<em>'+esc(e[1])+'</em>':'')+'</span>'+
    '<span class="dcbnl"><button class="lk" data-dcbes="1" aria-pressed="false">'+lc('스페인어로 보기','Ver en español')+'</button><small>'+lc('내일 또 새 카드를 뽑아요 · 꾸미기는 휴대폰에서','Mañana sacas otra · Decórala desde tu celular')+'</small></span></div></div>';}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-dcbes]');if(!b)return;var bn=b.closest('.dcbn');var on=!bn.classList.contains('es');bn.classList.toggle('es',on);b.setAttribute('aria-pressed',on);b.textContent=on?lc('한국어만 보기','Ver solo coreano'):lc('스페인어로 보기','Ver en español');});
function dcBack(c){var x=dcTxt(c),e=String(x.p).split(' · ');
  return '<div class="dcbi"><small><span>'+DCN[c.t][1]+'</span><span>'+dcNo(c)+'</span></small><b>'+esc(e[0])+'</b>'+(e[1]?'<em>'+esc(e[1])+'</em>':'')+
    '<span class="dcbko" style="font-family:'+DCF[c.t]+",'Yoolmi Hand',sans-serif\">"+esc(x.b)+'</span></div><div class="dcba"><button class="pill" data-dce="1">'+lc('꾸미고 저장하기','Decorar y guardar')+'</button><small>'+lc('내일 또 새 카드를 뽑아요','Mañana sacas otra carta')+'</small><small class="dcbt">'+lc('다시 누르면 앞면','Toca otra vez para volver')+' ↻</small></div>';}
function dcFlip(el){var on=!el.classList.contains('flip');el.classList.toggle('flip',on);el.setAttribute('aria-pressed',on);}
/* 메뉴 기둥 옆으로 폭이 바뀌면 글자 크기를 다시 맞춰요 */
function dcWatch(){[].forEach.call(document.querySelectorAll('.dc .dcfr'),function(e){dcFit(e);if(window.ResizeObserver&&!e._ro){e._ro=new ResizeObserver(function(){dcFit(e);});e._ro.observe(e);}});}
/* 2026-12-24 율미 승인: 뽑기는 서버에서(web_dcard_draw) → PC와 휴대폰에 같은 카드. 이 기기 기록은 빠르게 보여 주려는 사본 */
function dcSet(v){if(!v||!v.day||!v.t||!DCD.s[v.t]||!(v.i>=0&&v.i<15))return false;var s=dcLd();s.day=v.day;s.c={t:v.t,i:+v.i};s.seen=v.seen||s.seen||{};dcSv(s);return true;}
function dcPull(){if(DC.pulled)return;DC.pulled=true;var fin=function(v){var a=JSON.stringify(dcHas()),r=!DC.ready;DC.ready=true;if(v)dcSet(v);if((r&&a==='null'||JSON.stringify(dcHas())!==a)&&!DC.busy&&document.querySelector('.dc'))route();},tm=setTimeout(fin,2500);rpc('web_dcard_get').then(function(v){clearTimeout(tm);fin(v);}).catch(function(){clearTimeout(tm);DC.pulled=false;if(!DC.ready)fin();});}
function dcDraw(tp){if(dcToday()||DC.busy)return;DC.busy=true;
  var box0=document.getElementById('dc3'),t0=Date.now();if(box0){[].forEach.call(box0.querySelectorAll('button'),function(b){b.disabled=true;});box0.classList.add('go','wt');var pk=box0.querySelector('[data-dcd="'+tp+'"]');if(pk)pk.classList.add('pk0','pk');}
  rpc('web_dcard_draw',{p_topic:tp,p_day:kstISO()}).then(function(v){if(!dcSet(v))throw 0;var c=dcToday(),im=new Image(),ok=0,go=function(){if(ok)return;ok=1;DC.busy=false;setTimeout(function(){dcShow(c);},Math.max(0,240-(Date.now()-t0)));};var big=matchMedia('(min-width:761px)').matches,n0=0,one=function(q){(q.decode?q.decode().catch(function(){}):Promise.resolve()).then(function(){if(++n0===2)go();});};im.src=dcSrc(c);one(im);var im2=new Image();im2.src=big?DCIMG+c.t+(c.i+1)+'-b.webp':dcSrc(c);one(im2);setTimeout(go,2500);}).catch(function(){DC.busy=false;if(box0){box0.classList.remove('go','wt');[].forEach.call(box0.querySelectorAll('.pk'),function(b){b.classList.remove('pk0','pk');});}if(box0)[].forEach.call(box0.querySelectorAll('button'),function(b){b.disabled=false;});toast(t('netErr'));});}
/* 2026-12-27 율미: 뽑을 때와 뽑힌 뒤의 움직임.
   고른 카드가 가운데로 와서 → 살짝 숨을 고르고 → 뒤집히고 → 그 그림이 그대로 커지며 홈 배경이 되고 → 글이 한 줄씩 나와요.
   모두 transform · opacity만 써서 가벼워요. '움직임 줄이기'면 바로 바뀌어요 */
function dcAn(el,kf,o){return el&&el.animate?el.animate(kf,Object.assign({fill:'both',easing:'cubic-bezier(.2,.75,.2,1)'},o)):null;}
function dcCenter(btn){var b=btn.getBoundingClientRect(),p=btn.parentNode.getBoundingClientRect();return Math.round(p.left+p.width/2-(b.left+b.width/2));}
function dcShow(c){var box=document.getElementById('dc3'),btn=box&&box.querySelector('[data-dcd="'+c.t+'"]');
  if(!btn){route();return;}
  [].forEach.call(box.querySelectorAll('button'),function(b){b.disabled=true;if(b!==btn)b.classList.remove('pk','pk0');});
  btn.querySelector('.dcmfr').innerHTML='<img src="'+dcSrc(c)+'" alt="">';
  if(axReduce()){box.classList.remove('wt');dcOpenHome(box,btn,c,true);return;}
  box.classList.add('go');btn.classList.add('pk','pk0');
  var dx=dcCenter(btn);
  dcAn(btn,[{transform:'none'},{transform:'translate('+dx+'px,-12px) scale(1.1)'}],{duration:460});
  setTimeout(function(){box.classList.remove('wt');dcAn(btn.querySelector('.dcmi'),[{transform:'rotateY(0) rotateZ(0)'},{transform:'rotateY(-9deg) rotateZ(-1.4deg)',offset:.3},{transform:'rotateY(7deg) rotateZ(1.2deg)',offset:.62},{transform:'rotateY(0) rotateZ(0)'}],{duration:420,easing:'ease-in-out'});},430);
  setTimeout(function(){dcAn(btn.querySelector('.dcmi'),[{transform:'rotateY(0) scale(1)'},{transform:'rotateY(100deg) scale(1.1)',offset:.55},{transform:'rotateY(180deg) scale(1)'}],{duration:680,easing:'cubic-bezier(.45,.05,.25,1)'});},860);
  setTimeout(function(){dcOpenHome(box,btn,c,false);},1880);}
function dcOpenHome(box,btn,c,still){var sec=box.closest('.dc');if(!sec||!sec.isConnected)return;
  var r0=btn.getBoundingClientRect(),tmp=document.createElement('div');tmp.innerHTML=homeDCard();moCls('mo-dc',2200);
  var ns=tmp.firstChild,big=matchMedia('(min-width:761px)').matches;sec.replaceWith(ns);var hm=document.querySelector('.hmis2');if(hm){hm.outerHTML=mine().length?homeMis2():homeFree();hbSee();moSee();}
  if(typeof railFit==='function')setTimeout(railFit,30);window.scrollTo(0,0);
  if(!big)dcWatch();if(still)return;
  if(big)dcToBanner(ns.querySelector('.dcbn'),r0,c);else dcGrow(ns.querySelector('.dcbc'),r0);}
/* 뽑은 작은 카드 자리에서 그대로 커지며 홈 배경 자리로 가요 */
function dcGrow(el,r0){if(!el||!el.animate)return;var r=el.getBoundingClientRect();if(!r.width)return;var k=r0.width/r.width,x=r0.left+r0.width/2-(r.left+r.width/2),y=r0.top+r0.height/2-(r.top+r.height/2);
  el.classList.add('dcin');el.animate([{transform:'translate('+x+'px,'+y+'px) scale('+k+')'},{transform:'none'}],{duration:760,easing:'cubic-bezier(.3,.75,.2,1)'});setTimeout(function(){el.classList.remove('dcin');},1500);}
/* PC: 카드가 위로 떠올라 커지는 동안 배너 그림이 그 자리에서 이어받아요 */
function dcToBanner(bn,r0,c){var im=bn&&bn.querySelector('.dcbni');if(!im||!im.animate)return;
  var r=im.getBoundingClientRect(),k=Math.min(2.1,r.height/r0.height*1.25),f=document.createElement('img');f.src=dcSrc(c);f.alt='';f.className='dcfly';
  f.style.cssText='left:'+r0.left+'px;top:'+r0.top+'px;width:'+r0.width+'px;height:'+r0.height+'px';document.body.appendChild(f);
  var x=r.left+r.width*.58-(r0.left+r0.width/2),y=r.top+r.height/2-(r0.top+r0.height/2);
  dcAn(f,[{transform:'none',opacity:1},{opacity:1,offset:.5},{transform:'translate('+x+'px,'+y+'px) scale('+k+')',opacity:0}],{duration:760,easing:'cubic-bezier(.4,.1,.2,1)'});setTimeout(function(){f.remove();},800);
  im.animate([{opacity:0,transform:'scale(1.07)'},{opacity:1,transform:'none'}],{duration:1300,delay:260,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'});
  [].forEach.call(bn.querySelectorAll('.dcbnt>*'),function(e,i){e.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:560,delay:560+i*110,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'});});}
/* 2026-12-29 16:48 사장님: AI가 인사할 때 색종이가 겹쳐서 뺌 */
/* 크게 보기: 휴대폰은 세로 카드, PC는 가로 배너 */
function dcView(){var c=dcToday();if(!c)return;var v=dc$('dcvw');
  if(!v){v=document.createElement('div');v.id='dcvw';v.className='dcvw';document.body.appendChild(v);
    v.addEventListener('click',function(e){var q=e.target.closest('[data-dcvx],[data-dce]');if(q&&q.dataset.dce){dcViewClose();dcEdOpen();return;}if(q||e.target===v)dcViewClose();});
    v.addEventListener('keydown',function(e){if(e.key==='Escape')dcViewClose();});}
  v.setAttribute('role','dialog');v.setAttribute('aria-label',lc('오늘의 카드','Carta del día'));
  v.innerHTML='<div class="dcvb"><div class="dcc"><div class="dcf dcfr">'+dcFront(c)+'</div></div><div class="dca"><button class="pill dcmo" data-dce="1">'+lc('꾸미고 저장하기','Decorar y guardar')+'</button>'+'<button class="lk dces" data-dces="1">'+(DC.es?lc('한국어로 보기','Ver en coreano'):lc('스페인어로 보기','Ver en español'))+'</button>'+'<small class="dcpo">'+lc('꾸미기와 저장은 휴대폰에서 할 수 있어요','Puedes decorarla y guardarla desde tu celular')+'</small><button class="lk" data-dcvx="1">'+lc('닫기','Cerrar')+'</button></div></div>';
  v.classList.add('on');document.documentElement.style.overflow='hidden';requestAnimationFrame(function(){dcFit(v.querySelector('.dcfr'));var b=v.querySelector('[data-dcvx]');if(b)b.focus();});}
function dcEs(){var c=dcToday();if(!c)return;DC.es=!DC.es;
  [].forEach.call(document.querySelectorAll('.dc .dcfr,#dcvw .dcfr'),function(f){var l=f.querySelector('.dcl');if(l){var tmp=document.createElement('div');tmp.innerHTML=dcLab(c);l.replaceWith(tmp.firstChild);}dcFit(f);});
  [].forEach.call(document.querySelectorAll('[data-dces]'),function(b){b.textContent=DC.es?lc('한국어로 보기','Ver en coreano'):lc('스페인어로 보기','Ver en español');});}
document.addEventListener('keydown',function(e){var el=e.target.closest&&e.target.closest('[data-dcflip]');if(el&&e.target===el&&(e.key==='Enter'||e.key===' ')){e.preventDefault();dcFlip(el);}});
var DAYK=function(){return todayISO()+kstISO();},DAY0=DAYK();function dayTurn(){if(document.hidden||DAY0===DAYK())return;DAY0=DAYK();DC.pulled=false;if(/^#?\/?(home|ai)?$/.test(location.hash.replace(/^#\/?/,'')))route();}
document.addEventListener('visibilitychange',dayTurn);setInterval(dayTurn,6e4);
addEventListener('hashchange',function(){if(typeof dcEdClose==='function')dcEdClose();dcViewClose();var r=dc$('dcrs');if(r)r.classList.remove('on');});
function dcViewClose(){var v=dc$('dcvw');if(v)v.classList.remove('on');document.documentElement.style.overflow='';}
/* 꾸미기 */
var DCV={heart:"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><path d='M20 34C8 26 4 19 4 13a8 8 0 0 1 16-2 8 8 0 0 1 16 2c0 6-4 13-16 21z' fill='#F2B8C6' stroke='#5A3E2B' stroke-width='2.6'/></svg>",
 star:"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><path d='M20 4l4.7 10 10.8 1.2-8 7.3 2.3 10.6L20 27.7 10.2 33l2.3-10.6-8-7.3L15.3 14z' fill='#F4D36B' stroke='#5A3E2B' stroke-width='2.6' stroke-linejoin='round'/></svg>",
 cloud:"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 32'><path d='M12 28a8 8 0 0 1 0-16 11 11 0 0 1 21-3 9 9 0 0 1 3 19z' fill='#FBF9F5' stroke='#5A3E2B' stroke-width='2.6'/></svg>",
 spark:"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><path d='M20 3c1.5 9 5 12.5 14 14-9 1.5-12.5 5-14 14-1.5-9-5-12.5-14-14 9-1.5 12.5-5 14-14z' fill='#FBE7A6' stroke='#5A3E2B' stroke-width='2.4' stroke-linejoin='round'/></svg>",
 flower:"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><g fill='#F9D6E1' stroke='#5A3E2B' stroke-width='2.2'><circle cx='20' cy='10' r='7'/><circle cx='30' cy='18' r='7'/><circle cx='26' cy='30' r='7'/><circle cx='14' cy='30' r='7'/><circle cx='10' cy='18' r='7'/></g><circle cx='20' cy='21' r='5' fill='#F4D36B' stroke='#5A3E2B' stroke-width='2.2'/></svg>",
 leaf:"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><path d='M8 32C8 16 18 7 34 6c0 17-9 26-26 26z' fill='#A9D69A' stroke='#5A3E2B' stroke-width='2.4'/><path d='M10 30 26 14' stroke='#5A3E2B' stroke-width='2' fill='none'/></svg>",
 bubble:"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 40'><path d='M8 4h32a5 5 0 0 1 5 5v16a5 5 0 0 1-5 5H20l-9 7v-7H8a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5z' fill='#fff' stroke='#5A3E2B' stroke-width='2.4' stroke-linejoin='round'/></svg>"};
var DCST=['yoolmi-smile','ym-1','ym-2','tosuni-wave','tosuni-music','ts-1','ts-2','ct-1','lv-LH','lv-SS','lv-GE'].map(function(n){return IMG+n+'.webp';}).concat(Object.keys(DCV).map(function(k){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(DCV[k]);}));
var DCPRE=['오늘도 화이팅','사랑해요','할 수 있어','최고!','행복해요','조금씩 매일','고마워요','한국어 좋아'],DCPRE_ES=['¡Ánimo hoy!','Te quiero','Tú puedes','¡Lo mejor!','Estoy feliz','Un poco cada día','Gracias','Amo el coreano'],DCCOL=['#3F3129','#FBF9F5','#E86F6F','#82601C'];
function dc$(i){return document.getElementById(i);}
function dcEdOpen(){DC.es=false;var c=dcToday();if(!c||matchMedia('(min-width:761px)').matches)return;DC.cur=c;DC.els=[];DC.pick=-1;DC.asp='p';
  var ed=dc$('dced');if(!ed){ed=document.createElement('section');ed.id='dced';ed.className='dced';document.body.appendChild(ed);dcEdWire(ed);}
  ed.setAttribute('aria-label',lc('카드 꾸미기','Decorar la carta'));
  ed.innerHTML='<div class="dcet"><button data-dcx="cancel">'+lc('취소','Cancelar')+'</button><b>'+lc('카드 꾸미기','Decorar la carta')+'</b><button class="sv" data-dcx="save">'+lc('저장','Guardar')+'</button></div>'+
   '<div class="dcew" id="dcew"><div class="dcst" id="dcst"></div></div><div class="dcdr"><div class="grab"></div>'+
   '<div class="dctb" role="tablist"><button class="on" data-dcp="dps">'+lc('스티커','Stickers')+'</button><button data-dcp="dpt">'+lc('글자','Texto')+'</button></div>'+
   '<div class="dcpn on" id="dps"><div class="dcsg">'+DCST.map(function(s,i){return '<button data-dcs="'+i+'" aria-label="'+lc('스티커 ','Sticker ')+(i+1)+'"><img src="'+s+'" alt=""></button>';}).join('')+'</div></div>'+
   '<div class="dcpn" id="dpt"><div class="dcch">'+DCPRE.map(function(p,i){return '<button data-dcw="'+esc(p)+'">'+esc(p)+(lang==='ko'?'':'<small class="dcwes">'+esc(DCPRE_ES[i])+'</small>')+'</button>';}).join('')+'</div>'+
   '<div class="dcti"><input id="dcti" maxlength="20" placeholder="'+lc('한국어로 써 보세요','Escribe en coreano')+'"><button data-dcx="tadd">'+lc('넣기','Agregar')+'</button></div>'+
   '<div class="dccl">'+lc('글자 색','Color')+DCCOL.map(function(c,i){return '<button data-dcc="'+c+'" class="'+(c===DC.col?'on':'')+'" style="background:'+c+'" aria-label="'+lc('색 ','Color ')+(i+1)+'"></button>';}).join('')+'</div></div>'+
   '<div class="dcpn" id="dpz"><div class="dcsz"><button data-dca="p" class="'+(DC.asp==='p'?'on':'')+'"><i style="width:18px;height:32px"></i>'+lc('휴대폰 배경','Fondo de celular')+'</button><button data-dca="l" class="'+(DC.asp==='l'?'on':'')+'"><i style="width:34px;height:20px"></i>'+lc('PC 배경','Fondo de PC')+'</button></div></div></div>';
  ed.classList.add('on');document.documentElement.style.overflow='hidden';dcStWire();dcEdFit();}
function dcEdClose(){var ed=dc$('dced');if(ed)ed.classList.remove('on');document.documentElement.style.overflow='';}
function dcEdFit(){var w=dc$('dcew'),st=dc$('dcst');if(!w||!st)return;var W=w.clientWidth-24,H=w.clientHeight-12,r=DC.asp==='p'?9/16:16/9,sw=W,sh=W/r;if(sh>H){sh=H;sw=H*r;}
  st.style.width=sw+'px';st.style.height=sh+'px';var c=DC.cur,pc=DC.asp==='l';
  st.innerHTML='<img src="'+dcSrc(c,pc)+'" alt="">'+dcLab(c);
  /* 저장 그림과 같은 비율: 휴대폰은 아래 글자 칸, PC는 가운데 띠 */
  var lb=st.querySelector('.dcl'),top=dcTop(c),k=pc?sw/640:sw/360;
  lb.style.cssText=pc?(top?'left:66.5%;right:4.5%;':'left:4.5%;right:66.5%;')+'top:27%;bottom:27%;height:auto':(top?'left:7%;right:7%;top:4.5%;bottom:auto;height:28.5%':'left:7%;right:7%;top:67%;bottom:4.5%;height:auto');
  lb.querySelector('b').style.cssText+='font-size:'+(38*k*(c.t==='A'?.92:1))+'px;margin-top:'+8*k+'px';lb.querySelector('.rr').style.fontSize=11*k+'px';var em=lb.querySelector('em');if(em)em.style.fontSize=13*k+'px';lb.querySelector('small').style.fontSize=11*k+'px';
  var b=lb.querySelector('b'),fs=parseFloat(b.style.fontSize),n=0;while(lb.scrollHeight>lb.clientHeight+1&&fs>8&&n<40){fs-=1;b.style.fontSize=fs+'px';n++;}
  dcPaint();}
function dcPaint(){var st=dc$('dcst');if(!st)return;[].forEach.call(st.querySelectorAll('.dcel'),function(n){n.remove();});var W=st.clientWidth;
  DC.els.forEach(function(e,i){var n=document.createElement('div');n.className='dcel'+(e.k==='t'?' tx':'')+(i===DC.pick?' sel':'');n.dataset.i=i;
    if(e.k==='t'){n.textContent=e.s;n.style.fontSize=e.w*W+'px';n.style.color=e.c;}else{n.innerHTML='<img src="'+e.s+'" alt="">';n.style.width=e.w*W+'px';}
    n.insertAdjacentHTML('beforeend','<span class="x" data-x="1" aria-label="'+lc('지우기','Quitar')+'">×</span><span class="rz" data-rz="1" aria-label="'+lc('크기 · 돌리기','Tamaño y giro')+'">↻</span>');
    st.appendChild(n);dcPlace(n,e);});}
function dcPlace(n,e){var st=dc$('dcst');n.style.transform='translate('+(e.x*st.clientWidth-n.offsetWidth/2)+'px,'+(e.y*st.clientHeight-n.offsetHeight/2)+'px) rotate('+e.r+'deg)';}
function dcAdd(e){e.x+=(Math.random()-.5)*.3;e.y+=(Math.random()-.5)*.2;DC.els.push(e);DC.pick=DC.els.length-1;dcPaint();}
function dcEdWire(ed){
  ed.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset;
    if(d.dcx==='cancel')dcEdClose();else if(d.dcx==='save')dcSave(b);
    else if(d.dcx==='tadd'){var v=dc$('dcti').value.trim();if(v){dcAdd({k:'t',s:v,x:.5,y:.3,w:.09,r:0,c:DC.col});dc$('dcti').value='';}}
    else if(d.dcs!==undefined)dcAdd({k:'i',s:DCST[+d.dcs],x:.5,y:.35,w:.26,r:(Math.random()*16-8)|0});
    else if(d.dcw!==undefined)dcAdd({k:'t',s:d.dcw,x:.5,y:.3,w:.09,r:-4,c:DC.col});
    else if(d.dcc){DC.col=d.dcc;[].forEach.call(ed.querySelectorAll('[data-dcc]'),function(x){x.classList.toggle('on',x===b);});if(DC.pick>-1&&DC.els[DC.pick].k==='t'){DC.els[DC.pick].c=DC.col;dcPaint();}}
    else if(d.dcp){[].forEach.call(ed.querySelectorAll('[data-dcp]'),function(x){x.classList.toggle('on',x===b);});[].forEach.call(ed.querySelectorAll('.dcpn'),function(p){p.classList.toggle('on',p.id===d.dcp);});}
    else if(d.dca){DC.asp=d.dca;[].forEach.call(ed.querySelectorAll('[data-dca]'),function(x){x.classList.toggle('on',x===b);});dcEdFit();}});
  ed.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.id==='dcti'){var b=ed.querySelector('[data-dcx="tadd"]');if(b)b.click();}if(e.key==='Escape')dcEdClose();});}
function dcStWire(){var st=dc$('dcst'),P=new Map(),g=null;
  st.addEventListener('pointerdown',function(e){var r=st.getBoundingClientRect(),n=e.target.closest('.dcel');
    if(e.target.dataset.x&&n){DC.els.splice(+n.dataset.i,1);DC.pick=-1;dcPaint();return;}
    if(!n){if(P.size===0){DC.pick=-1;dcPaint();}return;}
    var i=+n.dataset.i;if(DC.pick!==i){DC.pick=i;dcPaint();}
    st.setPointerCapture(e.pointerId);P.set(e.pointerId,{x:e.clientX,y:e.clientY});
    var el=DC.els[i],cx=r.left+el.x*r.width,cy=r.top+el.y*r.height;
    if(e.target.dataset.rz)g={m:'rz',i:i,cx:cx,cy:cy,d0:Math.hypot(e.clientX-cx,e.clientY-cy),a0:Math.atan2(e.clientY-cy,e.clientX-cx),w0:el.w,r0:el.r};
    else if(P.size===1)g={m:'mv',i:i,sx:e.clientX,sy:e.clientY,x0:el.x,y0:el.y};
    else{var v=Array.from(P.values());g={m:'pz',i:i,d0:Math.hypot(v[0].x-v[1].x,v[0].y-v[1].y),a0:Math.atan2(v[1].y-v[0].y,v[1].x-v[0].x),w0:el.w,r0:el.r};}
    e.preventDefault();});
  st.addEventListener('pointermove',function(e){if(!g||!P.has(e.pointerId))return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});var el=DC.els[g.i];if(!el)return;
    if(g.m==='mv'){el.x=Math.min(1,Math.max(0,g.x0+(e.clientX-g.sx)/st.clientWidth));el.y=Math.min(1,Math.max(0,g.y0+(e.clientY-g.sy)/st.clientHeight));}
    else if(g.m==='rz'){var d=Math.hypot(e.clientX-g.cx,e.clientY-g.cy),a=Math.atan2(e.clientY-g.cy,e.clientX-g.cx);el.w=Math.min(1.2,Math.max(.03,g.w0*d/Math.max(8,g.d0)));el.r=g.r0+(a-g.a0)*180/Math.PI;}
    else if(P.size>1){var v=Array.from(P.values()),d2=Math.hypot(v[0].x-v[1].x,v[0].y-v[1].y),an=Math.atan2(v[1].y-v[0].y,v[1].x-v[0].x);el.w=Math.min(1.2,Math.max(.03,g.w0*d2/Math.max(8,g.d0)));el.r=g.r0+(an-g.a0)*180/Math.PI;}
    var n=st.querySelector('.dcel[data-i="'+g.i+'"]');if(n){if(el.k==='t')n.style.fontSize=el.w*st.clientWidth+'px';else n.style.width=el.w*st.clientWidth+'px';dcPlace(n,el);}});
  var up=function(e){P.delete(e.pointerId);if(P.size===0)g=null;else if(g&&g.m==='pz'){var p=Array.from(P.values())[0],el=DC.els[g.i];g={m:'mv',i:g.i,sx:p.x,sy:p.y,x0:el.x,y0:el.y};}};
  st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);}
/* 저장: 휴대폰 1080×1920, PC 1920×1080 */
function dcImg(s){return new Promise(function(ok,no){var im=new Image();im.onload=function(){ok(im);};im.onerror=no;im.src=s;});}
function dcGreedy(x,t,mw){var ws=t.split(' '),out=[],line='';ws.forEach(function(w){var tr=line?line+' '+w:w;if(x.measureText(tr).width<=mw||!line)line=tr;else{out.push(line);line=w;}});if(line)out.push(line);
  var r=[];out.forEach(function(l){if(x.measureText(l).width<=mw){r.push(l);return;}var c='';Array.from(l).forEach(function(ch){if(x.measureText(c+ch).width>mw&&c){r.push(c);c=ch;}else c+=ch;});if(c)r.push(c);});return r;}
function dcWrap(x,t,mw,bal){var L=dcGreedy(x,t,mw);if(!bal||L.length<2)return L;var lo=mw*.4,hi=mw;for(var i=0;i<14;i++){var m=(lo+hi)/2;if(dcGreedy(x,t,m).length<=L.length)hi=m;else lo=m;}return dcGreedy(x,t,hi);}
function dcRender(){var c=DC.cur,pc=DC.asp==='l',W=pc?1920:1080,H=pc?1080:1920,cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d');
  return Promise.all(["40px 'Yoolmi Hand'","40px 'Gowun Dodum'","40px 'Do Hyeon'"].map(function(f){return document.fonts.load(f).catch(function(){});})).then(function(){return dcImg(dcSrc(c,pc));}).then(function(bg){
    var s=Math.max(W/bg.width,H/bg.height);x.drawImage(bg,(W-bg.width*s)/2,(H-bg.height*s)/2,bg.width*s,bg.height*s);
    var FF=DCF[c.t]+",'Yoolmi Hand',sans-serif",k=pc?W/640:W/360,T=dcTxt(c),TOP=dcTop(c),RT=DCD.rr[c.t][c.i]||'',NS='"Noto Sans KR",sans-serif';
    var bx=pc?(TOP?.665*W:.045*W):.07*W,bw=pc?.29*W:.86*W,fb=38*k*(c.t==='A'?.92:1),fa=13*k,fr=11*k,fp=12*k,fs=11*k;
    var kl,al,rl,el2,th=function(){return fs*1.5+8*k+kl.length*fb*1.15+(rl.length?6*k+rl.length*fr*1.5:0)+(al.length?4*k+al.length*fa*1.4:0)+(el2.length?8*k+el2.length*fp*1.5:0);};
    var lines=function(){x.font=fb+'px '+FF;kl=[];dcSegs(T.b).forEach(function(g){kl=kl.concat(dcWrap(x,g,bw,1));});};
    lines();x.font='700 '+fa+'px '+NS;al=T.a?dcWrap(x,T.a,bw,1):[];x.font=fr+'px '+NS;rl=RT?dcWrap(x,RT,bw):[];x.font='italic 300 '+fp+'px '+NS;el2=lang==='ko'?[]:dcWrap(x,String(T.p).split(' · ')[0],bw);
    var top=pc?H*.27:(TOP?.045*H:.67*H),bot=pc?H*.73:(TOP?.33*H:.955*H);for(var g=0;g<30&&th()>bot-top&&fb>14*k;g++){fb-=1.5*k;lines();}
    var yy=top+Math.max(0,(bot-top-th())/2);x.textBaseline='top';x.fillStyle='#82601C';x.font='700 '+fs+'px '+NS;x.fillText(lc(DCN[c.t][0],DCN[c.t][1]),bx,yy);x.textAlign='right';x.fillText(dcNo(c),bx+bw,yy);x.textAlign='left';yy+=fs*1.5+8*k;
    x.fillStyle='#3F3129';x.font=fb+'px '+FF;kl.forEach(function(l){x.fillText(l,bx,yy);yy+=fb*1.15;});x.fillStyle='#6B5D52';
    if(rl.length){yy+=6*k;x.font=fr+'px '+NS;rl.forEach(function(l){x.fillText(l,bx,yy);yy+=fr*1.5;});}
    if(al.length){yy+=4*k;x.font='700 '+fa+'px '+NS;al.forEach(function(l){x.fillText(l,bx,yy);yy+=fa*1.4;});}
    yy+=8*k;x.font='italic 300 '+fp+'px '+NS;el2.forEach(function(l){x.fillText(l,bx,yy);yy+=fp*1.5;});
    return DC.els.reduce(function(p,e){return p.then(function(){x.save();x.translate(e.x*W,e.y*H);x.rotate(e.r*Math.PI/180);
      if(e.k==='t'){var f=e.w*W;x.font=f+"px 'Yoolmi Hand',sans-serif";x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=f*.14;x.strokeStyle='#fff';x.strokeText(e.s,0,0);x.fillStyle=e.c;x.fillText(e.s,0,0);x.restore();return;}
      return dcImg(e.s).then(function(im){var w=e.w*W,h=w*(im.naturalHeight||im.height)/(im.naturalWidth||im.width);x.drawImage(im,-w/2,-h/2,w,h);x.restore();});});},Promise.resolve()).then(function(){return cv;});});}
function dcSave(b){b.disabled=true;var t0=b.textContent;b.textContent=lc('만드는 중…','Creando…');
  dcRender().then(function(cv){return new Promise(function(r){cv.toBlob(r,'image/png');});}).then(function(blob){var c=DC.cur;dcSaved(blob,'coreanayoolmi-card-'+String(DCO[c.t]+c.i+1).padStart(2,'0')+(DC.asp==='p'?'-phone':'-pc')+'.png',lc('완성한 카드','Tu carta'));}).catch(function(){toast(lc('그림을 만들지 못했어요. 다시 해 주세요.','No pudimos crear la imagen. Inténtalo de nuevo.'));}).then(function(){b.disabled=false;b.textContent=t0;});}
/* 만든 그림을 내려받고 보여 줌(오늘의 카드 · 수료증) */
function dcSaved(blob,name,alt){
    var url=URL.createObjectURL(blob),file=null;
    try{file=new File([blob],name,{type:'image/png'});}catch(e){}
    var share=file&&navigator.canShare&&navigator.canShare({files:[file]});
    var a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
    var rs=dc$('dcrs');if(!rs){rs=document.createElement('div');rs.id='dcrs';rs.className='dcrs';document.body.appendChild(rs);
      rs.addEventListener('click',function(e){var q=e.target.closest('[data-dcr]');if(!q)return;if(q.dataset.dcr==='x')rs.classList.remove('on');else if(q.dataset.dcr==='sh'&&rs._f)navigator.share({files:[rs._f]}).catch(function(){});});}
    rs._f=file;rs.innerHTML='<img src="'+url+'" alt="'+alt+'"><p>'+lc('그림을 저장했어요. 휴대폰은 갤러리(사진첩)의 다운로드에서 볼 수 있어요. 안 보이면 그림을 길게 눌러 저장해요.','¡Listo! La imagen se guardó. En el celular, búscala en la Galería, dentro de la carpeta Descargas. Si no aparece, mantén presionada la imagen y elige Guardar.')+'</p>'+
      '<div class="bt">'+(share?'<button class="ghost" data-dcr="sh">'+lc('공유 · 사진첩에 저장','Compartir o guardar en fotos')+'</button>':'')+'<button data-dcr="x">'+lc('닫기','Cerrar')+'</button></div>';
    rs.classList.add('on');}
document.addEventListener('click',function(e){var es=e.target.closest('[data-dces]');if(es){dcEs();return;}var el=e.target.closest('.dc [data-dcd],.dc [data-dce],.dc [data-dcv],.dc [data-dcflip]');if(!el)return;if(el.dataset.dcflip){dcFlip(el);return;}
  if(el.dataset.dcd){dcDraw(el.dataset.dcd);return;}if(el.dataset.dcv){dcView();return;}if(el.dataset.dce)dcEdOpen();});
addEventListener('resize',function(){var ed=dc$('dced');if(ed&&ed.classList.contains('on'))dcEdFit();else{var v=dc$('dcvw');if(v&&v.classList.contains('on'))dcFit(v.querySelector('.dcfr'));}});
function boot(){
  var h=fromHash();
  if(h&&h.error){$root.innerHTML=vLogin(t('loginErr'));return;}
  if(h)save(h);
  if(store()&&/^\/login\/?$/.test(location.pathname))history.replaceState(null,'','/me'+location.hash); /* 이미 로그인한 학생이 /login으로 오면 바로 학생 화면 */
  if(DEMO||store())load();
  else if(/[?&]go=google/.test(location.search)&&!INAPP)login();
  else $root.innerHTML=vLogin();
}
boot();
