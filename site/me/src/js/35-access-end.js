/* ---------- 2026-12-31 15:42 사장님: 이용이 끝날 때의 흐름 (한 곳에 모음) ----------
   무료 늘리기(씨앗 3일 · 새싹 · 꽃잎 5일, 레벨마다 한 번, 끝나기 7일 전부터)는 강의와 교재만. 앱은 처음 날에 닫힘.
   7일 전: 결제 관리에 늘리기 단추 → 3일 전부터 끝날 때까지: 홈에 하루 한 번 AI 말로 안내(endNote) → 늘린 동안: 앱은 닫힘(appShut), 할 일 · 플래너 · 내 수업에서 앱을 뺌 → 끝난 뒤: 홈 · 결제 · 앱 화면이 같은 말(endedT · endedP)
   끝나는 때는 한국 밤 12시라 나라마다 시각이 달라서, 늘 학생 기기의 날짜와 시각으로 말함(endW) */
function appAt(p){return +new Date(p.app_ends_at||p.ends_at);}
/* 앱은 열려 있는 레벨이 하나도 없을 때만 닫힘 → 가장 늦은 날 */
function appEnds(){return (S&&S.purchases||[]).reduce(function(a,p){return Math.max(a,appAt(p));},0);}
function appShut(){return isPaid()&&appEnds()<=Date.now();}
function appKeep(){var d=new Date(appEnds());d.setMonth(d.getMonth()+3);return d;}
/* 끝나는 때를 기기 시각으로. 서버 값은 23:59:59라 1초 뒤의 시각으로 말하고, 자정이면 그날 밤 12시로 */
function endClk(iso){var d=new Date(iso),q=new Date(+d+(d.getSeconds()===59?1000:0)),h=q.getHours(),m=q.getMinutes(),eu=false;if(!h&&!m)return {d:d,t:lc('밤 12시','23:59'),one:false};
  try{eu=/^(Europe|Africa)\//.test(Intl.DateTimeFormat().resolvedOptions().timeZone);}catch(e){}
  return {d:q,t:lang==='ko'?(h<12?'오전 '+(h||12):h===12?'낮 12':'오후 '+(h-12))+'시'+(m?' '+m+'분':''):(eu?h:h%12||12)+':'+('0'+m).slice(-2)+(eu?'':h<12?' a.m.':' p.m.'),one:(eu?h:h%12||12)===1};}
function endW(iso){var c=endClk(iso),n=isoN(localISO(c.d))-isoN(todayISO()),at=(c.one?' a la ':' a las ')+c.t;
  var r=(n===0?lc('오늘','hoy'):n===1?lc('내일','mañana'):lc(fmtMD(c.d),'el '+fmtMD(c.d)))+(lang==='ko'?' '+c.t:at);return lang==='ko'?r.replace(/ /g,'\u00a0'):r.replace(/ (?=\d|a\.m|p\.m)/g,'\u00a0');}
function extN(l){return l==='LH'?3:5;}
function extUsed(l){return !PAYC.d||PAYC.d.err?null:(PAYC.d.buys||[]).filter(function(x){return x.level===l&&x.extended_at;})[0]||false;}
/* 가장 먼저 끝나는 것 하나. k: p 다 같이 끝남 · x 늘려서 앱이 먼저 끝남 · c 앱은 끝났고 강의 · 교재만 */
function endNow(){var g=appEnds(),n=Date.now(),a=mine().map(function(p){var e=+new Date(p.ends_at),x=g<e-6e4;return {p:p,k:!x?'p':g>n?'x':'c',at:x&&g>n?g:e};}).filter(function(x){return x.k==='c'||kstN(x.at)-kstN(n)<=3;});a.sort(function(x,y){return x.at-y.at;});return a[0]||null;}
var ENDT={ai_star:{p:['{L}은 {W}까지 열려 있어요','Tienes {L} hasta {W}'],x:['앱은 {A}까지예요','La app termina {A}'],x2:['강의와 교재는 {W}까지 볼 수 있어요','Clases y material, hasta {W}'],c:['강의와 교재는 {W}까지 볼 수 있어요','Clases y material, hasta {W}'],c2:['앱은 끝났어요. ','La app ya terminó. '],
   e:['이제 시험만 보면 돼요','Ya solo te falta el examen'],o:['{n}강만 보면 시험을 볼 수 있어요','Con la clase {n} ya puedes hacer el examen'],m:['{n}강부터 이어서 봐요','Sigamos con la clase {n}'],z:['다 배웠어요. 완료 종이는 계속 볼 수 있어요','Ya lo viste todo. Tu hoja de logro se queda contigo']},
 ai_bubble:{p:['퐁! {L}은 {W}까지 열려 있어','¡Pop! Tienes {L} hasta {W}'],x:['퐁! 앱은 {A}까지야','¡Pop! La app termina {A}'],x2:['강의와 교재는 {W}까지 볼 수 있어!','¡Clases y material, hasta {W}!'],c:['퐁! 강의와 교재는 {W}까지야','¡Pop! Clases y material, hasta {W}'],c2:['앱은 끝났어. ','La app ya terminó. '],
   e:['이제 시험만 톡 하면 돼!','¡Ya solo falta el examen!'],o:['{n}강만 보면 시험을 볼 수 있어!','¡Con la clase {n} ya puedes hacer el examen!'],m:['{n}강부터 이어서 보자!','¡Sigamos con la clase {n}!'],z:['다 배웠네! 완료 종이는 계속 볼 수 있어','¡Lo viste todo! Tu hoja de logro se queda contigo']},
 ai_firefly:{p:['{L}은 {W}까지 켜져 있어요','{L} brilla hasta {W}'],x:['앱은 {A}까지 켜져 있어요','La app brilla hasta {A}'],x2:['강의와 교재는 {W}까지 켜져 있어요','Clases y material, hasta {W}'],c:['강의와 교재는 {W}까지 켜져 있어요','Clases y material, hasta {W}'],c2:['앱은 끝났어요. ','La app ya terminó. '],
   e:['시험 하나만 남았어요','Solo queda el examen'],o:['{n}강만 켜면 시험을 볼 수 있어요','Con la clase {n} ya puedes hacer el examen'],m:['{n}강부터 천천히 이어 봐요','Sigamos con calma en la clase {n}'],z:['별을 다 켰어요. 완료 종이는 계속 볼 수 있어요','Encendiste todo. Tu hoja de logro se queda contigo']},
 ai_ink:{p:['{L}은 {W}까지 열려 있소','Tiene {L} hasta {W}'],x:['앱은 {A}까지요','La app termina {A}'],x2:['강의와 교재는 {W}까지 볼 수 있소','Clases y material, hasta {W}'],c:['강의와 교재는 {W}까지 볼 수 있소','Clases y material, hasta {W}'],c2:['앱은 끝났소. ','La app ya terminó. '],
   e:['이제 시험만 치르면 되오','Ya solo le falta el examen'],o:['{n}강만 보면 시험을 볼 수 있소','Con la clase {n} ya puede hacer el examen'],m:['{n}강부터 이어 보시오','Siga con la clase {n}'],z:['다 익히셨소. 완료 종이는 계속 볼 수 있소','Ya lo vio todo. Su hoja de logro se queda con usted']}};
/* 홈 안내: 하루 한 번. 본 뒤에 다시 들어오면 그날은 안 나옴(결제 관리에는 늘 있음) */
var ENDN={on:0};
function endKey(){return 'yl-endn-'+(myUid()||'guest');}
function endNote(){var E=endNow();if(!E)return '';if(!ENDN.on){try{if(localStorage.getItem(endKey())===todayISO())return '';}catch(e){}}
  var a=myAI(),T=ENDT[a.id]||ENDT.ai_star,k=lang==='ko'?0:1,l=E.p.level,ls=lessonsOf(l),lf=ls.filter(function(x){return !x.done;}),n=extN(l),u=E.k==='p'?extUsed(l):0;
  if(u===null&&!PAYC.ld)pgLoad();if(!lf.length&&!LU)luLoad();
  var nx=lf.filter(function(x){return x.seconds>0;})[0]||lf[0],w=lf.length?lf.length===1?'o':'m':luCert(l)?'z':'e',f=function(s){return s.replace('{L}',lvName(l)).replace('{W}',endW(E.p.ends_at)).replace('{A}',endW(new Date(appEnds()).toISOString())).replace('{n}',nx?nx.no:'');};
  setTimeout(function(){var e=document.querySelector('.endn');if(!e||!window.IntersectionObserver)return;/* 화면 안에 다 들어왔을 때만 본 것으로(오늘의 카드 아래에 가려 못 본 날은 다시 나옴) */var o=new IntersectionObserver(function(r){if(document.hidden||!r.some(function(x){return x.intersectionRatio>.9;}))return;o.disconnect();ENDN.on=1;try{localStorage.setItem(endKey(),todayISO());}catch(x){}},{threshold:[.95]});o.observe(e);},400);
  return '<div class="note endn">'+aiFace(a,'ny')+'<div><b>'+esc(f(T[E.k][k]))+'</b><p>'+esc(f(E.k==='x'?T.x2[k]:(E.k==='c'?T.c2[k]:'')+T[w][k]))+'</p></div>'+
    (u===false?'<p class="endx"><button class="lk" data-act="ext" data-lv="'+l+'"'+(BM.busy?' disabled':'')+'>'+lc('강의와 교재 '+n+'일 늘리기','Sumar '+n+' días de clases y material')+'</button><small>'+lc('무료예요. 앱은 늘어나지 않아요','Gratis. La app no se extiende')+'</small></p>':'')+'</div>';}
/* 앱이 끝난 학생의 '앱 받기' 화면. 늘린 동안에는 강의로, 다 끝났으면 레벨로 */
function vAppEnd(){var on=isPaid(),g=new Date(appEnds()).toISOString(),k=appKeep(),kp=+k>Date.now(),li=[kp?lc('앱 기록은 '+fmtMD(k)+'까지 그대로 있어요','Guardamos tu progreso de la app hasta el '+fmtMD(k)):lc('앱 기록은 보관 기간이 지났어요','Ya pasó el plazo para guardar tu progreso de la app'),
    kp?lc('다시 시작하면 하던 곳부터 이어져요','Si vuelves, sigues donde lo dejaste'):lc('언제든 새로 시작할 수 있어요','Puedes empezar de nuevo cuando quieras')];
  if(on)li.unshift(lc('강의와 교재는 '+endW(mine()[0].ends_at)+'까지 볼 수 있어요','Tienes clases y material hasta '+endW(mine()[0].ends_at)));
  return shell('app','<section class="lkp"><img src="'+IMG+'app-ic.webp" alt="" width="64" height="64" style="border-radius:22%"><h1>'+lc('앱은 '+fmtMD(endClk(g).d)+'에 끝났어요','Tu app terminó el '+fmtMD(endClk(g).d))+'</h1><ul>'+li.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul><p class="lkp-b">'+
    (on?'<a class="pill" href="#/lessons">'+lc('내 수업 가기','Ir a mis clases')+'</a><a class="lk" href="#/billing">'+lc('레벨 보기','Ver niveles')+'</a>':'<a class="pill" href="#/pick">'+lc('다시 시작하기','Volver a empezar')+'</a>')+'</p></section>');}
