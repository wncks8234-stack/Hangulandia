function appUsed(){try{var G=gardenState();return G?!!G.used:!!appToday();}catch(e){return false;}}
function appTell(btn){var pc=appDev==='pc',w=document.createElement('div');w.className='tnm apg';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
  w.innerHTML='<div class="tnm-c">'+'<img class="apg-i" src="'+IMG+'app-ic.webp" alt="" style="border-radius:22%">'+'<b class="tnm-t">'+(pc?lc('앱은 휴대폰에서 열어요','La app se abre en tu teléfono'):lc('홈 화면에서 토순이 아이콘을 눌러요','Toca el ícono de Tosuni en tu pantalla de inicio'))+'</b><p class="tnm-s">'+(pc?lc('휴대폰 홈 화면의 토순이 아이콘을 누르면 오늘 미션이 이어져요.','Toca el ícono de Tosuni en tu teléfono y sigue con tu misión de hoy.'):lc('아이폰은 웹에서 앱을 바로 열 수 없어요. 오늘 미션은 앱에 그대로 있어요.','En iPhone la web no puede abrir la app. Tu misión de hoy te espera ahí.'))+'</p><div class="tnm-b"><a class="lk" href="#/app">'+lc('설치하는 법','Cómo instalarla')+'</a><button class="pill" data-tnmx="1">'+lc('알겠어요','Entendido')+'</button></div></div>';
  document.body.appendChild(w);w.querySelector('.pill').focus();
  var x=function(){w.remove();if(btn&&btn.isConnected)btn.focus();};w.addEventListener('click',function(e){if(e.target===w||e.target.closest('[data-tnmx]'))x();});w.addEventListener('keydown',function(e){if(e.key==='Escape')x();});}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href="#/app"]');if(!a||e.defaultPrevented||!isPaid()||appShut()||!a.closest('.htd,.hbr,.hgd,.ntb,.aim,.ax,.rai,.htodo,.hmis,.hmis2,.nxup')||!appUsed())return;
  e.preventDefault();e.stopPropagation();if(appDev==='and'){var w=window.open(APP_GO+(inWin()?'?w=1':''),'_blank','noopener');return;}appTell(a);},true);
/* 2026-12-31 10:50 사장님: '앱 받기'가 앱을 켜면 절대 안 됨. 안드로이드는 앱이 이미 깔려 있으면 앱 주소를 누를 때 앱이 켜지므로, 먼저 깔려 있는지 물어보고(크롬 공식 기능) 깔려 있으면 가지 않고 알려만 줘요.
   이어 주는 곳: me.webmanifest의 related_applications ↔ 앱 주소의 /.well-known/assetlinks.json */
/* 2027-01-01 13:38 사장님: 학생 화면 아이콘과 한글란디아 앱은 완전히 별개. 학생 화면이 앱처럼 열린 창이면 앱 주소를 그 안에서 열지 않고 크롬으로 보냄(크롬이 없으면 w=1 → 앱 쪽이 시작하지 않고 안내) */
function inWin(){try{return SA||(appDev==='and'&&!matchMedia('(display-mode: browser)').matches);}catch(e){return SA;}}
function appOut(h){var q=h.slice(h.indexOf('?')),o=APP_GO.replace(/^https:\/\//,'');return 'intent://'+o+q+'#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent(APP_GO+q+'&w=1')+';end';}
function appIs(){var n=navigator;if(DEMO)return Promise.resolve(/[?&]inst=1/.test(location.search));if(appDev!=='and'||!n.getInstalledRelatedApps)return Promise.resolve(false);
  return Promise.race([n.getInstalledRelatedApps().then(function(a){return !!(a&&a.length);}),new Promise(function(ok){setTimeout(function(){ok(false);},1500);})]).catch(function(){return false;});}
function appHave(btn){var w=document.createElement('div');w.className='tnm apg';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
  w.innerHTML='<div class="tnm-c"><img class="apg-i" src="'+IMG+'app-ic.webp" alt="" style="border-radius:22%"><b class="tnm-t">'+lc('이미 설치돼 있어요','Ya está instalada')+'</b><p class="tnm-s">'+lc('홈 화면이나 앱 목록에서 이 아이콘을 눌러 열어요. 새로 설치하려면 아이콘을 길게 눌러 지운 뒤 다시 눌러 주세요.','Ábrela con este ícono, en tu pantalla de inicio o en la lista de apps. Para instalarla de nuevo, elimínala primero.')+'</p><div class="tnm-b"><button class="pill" data-tnmx="1">'+lc('알겠어요','Entendido')+'</button></div></div>';
  document.body.appendChild(w);w.querySelector('.pill').focus();var x=function(){w.remove();if(btn&&btn.isConnected)btn.focus();if(btn&&btn.dataset.act==='rdapp'&&!RD.steps)rdApp(1);};w.addEventListener('click',function(e){if(e.target===w||e.target.closest('[data-tnmx]'))x();});w.addEventListener('keydown',function(e){if(e.key==='Escape')x();});}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="/app?d="]');if(!a||e.defaultPrevented)return;e.preventDefault();var h=a.getAttribute('href'),nw=a.target==='_blank';
  appIs().then(function(y){if(y)appHave(a);else appAsk(a,h,nw);});},true);
/* t = 누른 시각. 이미 깔린 앱이 켜져 버렸을 때 앱이 이것을 보고 시작하지 않고 '이미 설치돼 있어요'를 보여 줌(src/shell/install.js) */
/* 2026-12-31 10:52 사장님: 설치하기를 누르면 용량과 걸리는 시간을 알려 주고 정말 할지 묻기. 이어 가는 주소에 ok=1을 붙여서 앱 설치 화면(src/shell/install.js)이 같은 것을 두 번 묻지 않게 해요. 숫자는 src/shell/index.html의 '약 120MB · 1~4분'과 같게 */
function appAsk(btn,h,nw){var w=document.createElement('div');w.className='tnm apg';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label',lc('앱을 설치할까요?','¿Instalamos la app?'));
  w.innerHTML='<div class="tnm-c"><img class="apg-i" src="'+IMG+'app-ic.webp" alt="" style="border-radius:22%"><b class="tnm-t">'+lc('정말 앱을 설치할까요?','¿Quieres instalar la app?')+'</b><dl class="apq"><div><dt>'+lc('용량','Tamaño')+'</dt><dd>'+lc('약 120MB','Unos 120 MB')+'</dd></div><div><dt>'+lc('걸리는 시간','Tiempo')+'</dt><dd>'+lc('와이파이로 1~4분','1 a 4 min con wifi')+'</dd></div></dl><p class="tnm-s">'+lc('처음 열 때 한 번만 받아요','Se descarga una sola vez, al abrirla')+'</p><div class="tnm-b"><button class="lk" data-tnmx="1">'+lc('나중에','Más tarde')+'</button><button class="pill" data-apq="1">'+lc('설치하기','Instalar')+'</button></div></div>';
  document.body.appendChild(w);w.querySelector('.pill').focus();var x=function(){w.remove();if(btn&&btn.isConnected)btn.focus();};
  w.addEventListener('click',function(e){if(e.target.closest('[data-apq]')){x();var wi=appDev==='and'&&inWin();h+='&ok=1'+(wi?'':'&t='+Date.now());if(btn&&btn.dataset.act==='rdapp'){h+='&ob=1';rdApp();}if(wi)location.href=appOut(h);else if(nw)window.open(h,'_blank','noopener');else location.href=h;}else if(e.target===w||e.target.closest('[data-tnmx]'))x();});w.addEventListener('keydown',function(e){if(e.key==='Escape')x();});}
function vApp(){if(appShut()||lastEnded())return vAppEnd();
  if(!isPaid())return shell('app','<div class="apfree">'+homeApp()+'<p class="lkp-b"><a class="pill" href="#/billing">'+lc('레벨 보기','Ver niveles')+'</a><a class="lk" href="#/lessons">'+lc('무료 강의 7분 먼저 보기','Ver primero 7 min gratis')+'</a></p></div>');
  var ko=lang==='ko',G=GUIDE[appTab][lang],fill=function(x){return x.replace(/\{(\w+)\}/g,function(_,k){return ICO[k]||'';});};
  var tabs='<div class="lvtabs" role="tablist">'+['and','ios'].map(function(k){return '<button role="tab" aria-selected="'+(k===appTab)+'" class="'+(k===appTab?'on':'')+'" data-dev="'+k+'">'+GUIDE[k][lang].n+'</button>';}).join('')+'</div>';
  var steps='<ol class="ins">'+G.s.map(function(x,i){return '<li><span class="no">'+(i+1)+'</span><div class="inst"><b>'+fill(x[0])+'</b><p>'+fill(x[1])+'</p></div>'+mk(appTab,i)+'</li>';}).join('')+'</ol>';
  var addr=esc(APP_URL.replace(/^https:\/\//,'')),top;
  if(appDev==='pc'){
    top='<div class="qrs">'+['and','ios'].map(function(k){return '<div class="qrc">'+APP_QR[k]+'<b>'+GUIDE[k][lang].n+'</b><span class="sm">'+(k==='and'?(ko?'크롬으로 열어요':'Ábrelo en Chrome'):(ko?'사파리로 열어요':'Ábrelo en Safari'))+'</span></div>';}).join('')+
      '<div class="qrt"><b>'+(ko?'휴대폰 카메라로 내 휴대폰 QR을 찍어요':'Escanea el código de tu teléfono con la cámara')+'</b><p class="sm">'+(ko?'열린 화면에서 아래 순서대로 설치해요. QR이 안 열리면 휴대폰 주소창에 직접 입력해요.':'Luego instala con los pasos de abajo. Si no abre, escribe la dirección en tu teléfono.')+'</p><small>'+(ko?'앱 주소':'Dirección de la app')+'</small><b class="ad">'+addr+'</b><button class="lk" data-copy="'+esc(APP_URL)+'">'+(ko?'주소 복사':'Copiar')+'</button></div></div>';
  }else{
    top='<div class="aurl"><div><small>'+(ko?'앱 주소':'Dirección de la app')+'</small><b>'+addr+'</b></div><a class="pill" href="/app?d='+appDev+'">'+t('appBtn')+'</a><button class="lk" data-copy="'+esc(APP_URL)+'">'+(ko?'주소 복사':'Copiar')+'</button></div>';
  }
  var faq='<h2 class="st">'+(ko?'잘 안 될 때':'Si algo no funciona')+'</h2><div class="faq">'+FAQ[lang].map(function(q){return '<details><summary>'+q[0]+'</summary><p>'+q[1]+'</p></details>';}).join('')+'</div>';
  var h='<h1 class="hi hand">'+t('appT')+'</h1><p class="prose">'+t('appP')+'</p>'+top+
    '<h2 class="st">'+(appDev==='pc'?(ko?'QR이 안 될 때 · 직접 설치하는 법':'Si el código no funciona · Instálala a mano'):(ko?'설치하는 법':'Cómo instalarla'))+'</h2>'+tabs+'<p class="sm insb">'+(ko?G.b+'에서 해요':'Usa '+G.b)+'</p>'+steps+faq;
  return shell('app',h);
}
/* 2026-12-23 율미 결정: 결제 화면 시안 B(추천 하나 크게). 내게 맞는 레벨 하나를 큰 카드로, 나머지는 작은 줄로 */
var PBI={vid:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/></svg>',
 cal:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
 lock:'<svg viewBox="0 0 24 24" role="img" aria-label="lock" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
 ok:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/></svg>',
 gift:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M12 9v12M3 13h18"/><path d="M12 9C10 5 6.5 5.5 7.5 8 8 9 12 9 12 9zM12 9c2-4 5.5-3.5 4.5-1-.5 1-4.5 1-4.5 1z"/></svg>'};
function pbLock(l){
  if(l==='GE')return {t:t('lockGE'),a:(LU&&LU.SS_UP&&LU.SS_UP.done?'<a class="lk" href="#/exam/SS_UP">'+lc('꽃잎으로 올라가기','Subir a Pétalo')+' →</a>':(luLoad(),'')),p:t('lockGEP')};
  if(mine().some(function(p){return p.level==='LH';}))return {t:t('lockT'),a:'<a class="lk" href="#/exam/LH_FIN">'+lc('씨앗 수료 시험 보기','Hacer el examen de Semilla')+' →</a>',p:t('lockP')};
  return {t:t('lockT'),a:'<a class="lk" href="#/test" data-tr="1">'+(tdone()?t('testGo2'):t('testGo'))+' →</a>',p:t('lockP')};}
function pbPrice(l,big){return '<b class="'+(big?'pb-amt hand':'')+'" data-amt="'+l+'">'+priceHtml(l,1)+'</b>';}
/* 2026-12-25 율미 결정(시안 2): 결제 관리 = 한 페이지. 레벨 색 이용권 카드 + 탭(결제 내역 · 레벨 결제 · 선물하기).
   창(모달)은 계정 탈퇴에만 써요. 구매 취소는 결제 내역 줄을 눌러야 보여요. 새싹 · 꽃잎은 언제든 이 페이지에서 결제(꽃잎은 올라가기 합격 규칙 그대로) */
var PG={tab:'pay'};
var PASSBG={LH:['#FFE9B0','#F2C866'],SS:['#E3F0D3','#AFD08F'],GE:['#FBE2E8','#EDAFC0']};
function pgLoad(){if(PAYC.ld)return;PAYC.ld=1;
  rpc('my_payments').then(function(r){PAYC.d=r||{buys:[],gifts:[]};BM.data=PAYC.d;if(/^(#\/(home|billing|pick)|#?\/?$)/.test(location.hash))route();}).catch(function(){PAYC.d={buys:[],gifts:[],err:1};if(/^#\/(billing|pick)/.test(location.hash))route();});
}
/* 무료 늘리기는 강의와 교재만(12/31 15:42 사장님) */
function pgExt(p){var n=extN(p.level),d=daysUp(p.ends_at),u=extUsed(p.level),no=lc('앱은 늘어나지 않아요','La app no se extiende'),sm=function(x){return '<small class="pgx1">'+x+'</small>';};
  if(d>365||u===null)return '';
  if(u){var g=appEnds();if(g<+new Date(p.ends_at)-6e4)return '<span class="pgb off">'+lc('강의와 교재를 '+(u.ext_days||n)+'일 늘렸어요','Sumaste '+(u.ext_days||n)+' días de clases y material')+'</span>'+sm(g>Date.now()?lc('앱은 '+endW(new Date(g).toISOString())+'까지예요','La app termina '+endW(new Date(g).toISOString())):lc('앱은 '+fmtMD(endClk(new Date(g).toISOString()).d)+'에 끝났어요','La app terminó el '+fmtMD(endClk(new Date(g).toISOString()).d)));
    return '<span class="pgb off">'+lc('무료 늘리기를 이미 썼어요','Ya usaste tus días gratis')+'</span>';}
  if(d>7){var f=new Date(new Date(p.ends_at).getTime()-7*86400000).toISOString();f=isoN(localISO(endClk(f).d))-isoN(todayISO())<2?endW(f):lc(fmtMD(f),'el '+fmtMD(f));return '<span class="pgb off">'+lc(f+'부터 무료로 '+n+'일 늘리기','+'+n+' días gratis desde '+f)+'</span>'+sm(lc('강의와 교재만 늘어나요. '+no,'Solo clases y material. '+no));}
  return '<button class="pgb" data-act="ext" data-lv="'+p.level+'"'+(BM.busy?' disabled':'')+'>'+lc('강의와 교재를 무료로 '+n+'일 늘리기','Sumar '+n+' días de clases y material')+'</button>'+sm(lc(no,'Gratis. '+no));}
/* 끝나는 날이 같은 레벨은 이용권 한 장으로. 아래 레벨은 '같이 열려 있어요' */
function pgPasses(m){var out=[];m.slice().sort(function(a,b){return LVORD[b.level]-LVORD[a.level];}).forEach(function(p){var s=out.filter(function(x){return String(x.p.ends_at)===String(p.ends_at);})[0];if(s)s.w.unshift(p.level);else out.push({p:p,w:[]});});
  return out.map(function(x){return pgPass(x.p)+(x.w.length?'<p class="pgw">'+x.w.map(function(l){return lvIcon(l,'');}).join('')+'<span>'+lc(x.w.map(lvName).join(' · ')+'도 같이 열려 있어요','También tienes '+x.w.map(lvName).join(' y '))+'</span></p>':'');}).join('');}
function pgPass(p){var c=PASSBG[p.level]||PASSBG.LH,k=BMRC[p.level]||BMRC.LH,d=daysTo(p.ends_at),inf=d>365;
  var dt=function(iso){var x=new Date(iso);return x.getFullYear()+'.'+('0'+(x.getMonth()+1)).slice(-2)+'.'+('0'+x.getDate()).slice(-2);};
  return '<section class="pgpass" style="background:linear-gradient(135deg,'+c[0]+','+c[1]+');color:'+k.ink+'"><div class="pgp1"><div><small class="pgk">'+lc('이용권','Tu acceso')+'</small>'+
    '<span class="pgn">'+lvIcon(p.level,'pgi')+'<b>'+esc(lvName(p.level))+'</b></span><small class="pgd">'+(inf?lc('기간 없음','Sin fecha de fin'):dt(p.starts_at)+' ~ '+dt(endClk(p.ends_at).d)+' <span class="nwr">'+endClk(p.ends_at).t+lc('까지','')+'</span>')+'</small></div>'+
    (inf?'':'<div class="pgdl"><b>'+d+'</b><small>'+lc('일 남았어요',d===1?'día más':'días más')+'</small></div>')+'</div>'+
    '<div class="pgp2">'+pgExt(p)+'</div></section>';}
