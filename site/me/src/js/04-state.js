/* ---------- state ---------- */
var S=null;
function mine(){return (S.purchases||[]).filter(function(p){return p.active;});}
/* 2026-12-25: 이용 기간이 끝난 학생이 '아직 산 레벨이 없어요'로 보이던 것 → 마지막에 끝난 레벨과 날짜를 알려 줘요 */
function lastEnded(){if(mine().length||S.admin)return null;/* 관리자가 모두 끄면 '끝난 학생'이 아니라 처음 온 학생처럼 */var n=Date.now();return (S.purchases||[]).filter(function(p){return new Date(p.ends_at)<=n;}).sort(function(a,b){return new Date(b.ends_at)-new Date(a.ends_at);})[0]||null;}
function endedT(e){return lc(lvName(e.level)+' 이용이 '+fmtMD(e.ends_at)+'에 끝났어요','Tu acceso a '+lvName(e.level)+' terminó el '+fmtMD(e.ends_at));}
function endedP(){var k=appKeep();return +k>Date.now()?lc('공부 기록과 메모는 '+fmtMD(k)+'까지 그대로 있어요. 다시 시작하면 하던 곳부터 이어져요.','Guardamos tu avance hasta el '+fmtMD(k)+'. Si vuelves, sigues ahí.'):lc('앱 기록과 메모는 보관 기간이 지났어요. 언제든 새로 시작할 수 있어요.','Ya no guardamos tu avance de la app. Puedes empezar de nuevo.');}
function curLevel(){var m=mine();return m.length?m[0].level:'LH';}
function lessonsOf(l){return S.lessons.filter(function(x){return x.level===l;});}
function byId(id){for(var i=0;i<S.lessons.length;i++)if(S.lessons[i].id===id)return S.lessons[i];return null;}
function pct(L){if(L.done)return 100;if(!L.duration)return 0;return Math.min(99,Math.round(L.seconds/L.duration*100));}
function contLesson(l){
  var lv=typeof l==='string'?l:curLevel(),ls=lessonsOf(lv).filter(function(x){return x.open;});
  var seen=ls.filter(function(x){return x.seen_at&&!x.done;}).sort(function(a,b){return a.seen_at<b.seen_at?1:-1;});
  if(seen.length)return seen[0];
  var nd=ls.filter(function(x){return !x.done;});
  return nd[0]||ls[ls.length-1]||S.lessons[0];
}
/* 2026-12-28 사장님: 다음 레벨을 사도 먼저 산 레벨의 강의 · 교재를 같이 봄. 이용 중인 레벨이 둘 이상일 때만 내 수업 위에 레벨 이름 줄.
   13:44 사장님: 레벨은 이 첫 화면에서만 고르고, 들어가면(crPick) 그 레벨 강의 · 교재만. 레벨마다 기간을 밑에 보여 줌. 기본은 지금(가장 높은) 레벨, 오늘 할 일 · AI · 앱은 그대로 지금 레벨 기준 */
function lvGo(l){var a=lessonsOf(l),g=lvDone(l)?a[0]:contLesson(l);return g&&g.level===l?g:a[0];}
function lvPick(L){if(!isPaid())return '';var h=crLevels(L);return h.indexOf('crlv many')>0?h:'';}
function endOf(l){var m=mine().filter(function(p){return p.level===l;});return m.length?m[0].ends_at:null;}

/* ---------- views ---------- */
var NAV=[['home','home'],['lessons','study'],['ai','aiNav'],['print','print'],['help','help']]; /* 2026-12-27 21:16 율미: 인쇄하기를 내 수업에서 빼서 질문하기 위에 따로 */ /* 2026-12-24 율미 결정: AI 코치 → AI 학습 플래너. 결제 관리는 메뉴에서 빼고 왼쪽 계정 칸의 창으로 */ /* 2026-12-23 율미 결정: AI → AI 코치, 결제 → 결제 관리, 앱은 메뉴에서 빼고 AI 코치 · 강의실 앱 창 · 계정 칸에서 */
function lvRing(lv,mob){
  var c=lvCount(lv),w=c[1]?Math.round(c[0]/c[1]*100):0,end=endOf(lv),ls=lessonsOf(lv),m=mine();
  var sec=ls.reduce(function(a,x){return a+(x.seconds||0);},0),last=ls.reduce(function(a,x){return x.seen_at&&(!a||x.seen_at>a)?x.seen_at:a;},null);
  var L=contLesson(),R=52,C=2*Math.PI*R;
  var next=lvDone(lv)?t('nextDone'):(L.seconds&&!L.done?t('nextCont',{n:L.no}):t('nextStart',{n:L.no}));
  var ring='<div class="ring" role="img" aria-label="'+esc(lvName(lv)+' '+w+'%')+'"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="'+R+'" class="rb"/>'+(w?'<circle cx="60" cy="60" r="'+R+'" class="rf'+(w===100?' dn':'')+'" stroke-dasharray="'+(C*w/100).toFixed(1)+' '+C.toFixed(1)+'"/>':'')+'</svg>'+lvIcon(lv,'ri')+'</div>';
  var chips='<div class="chips"><span>'+t('mins',{m:Math.round(sec/60)})+'<small>'+t('chS')+'</small></span><span>'+ago(last)+'<small>'+t('chL')+'</small></span>'+(end?'<span>'+t('days',{d:daysTo(end)})+'<small>'+t('chE')+'</small></span>':'')+'</div>';
  return '<div class="lvr'+(mob?' m':'')+'">'+ring+'<div class="lvrt"><small>'+esc(t('space',{n:S.name||''}))+'</small><b class="hand">'+esc(lvName(lv))+(m.length?'':' <em>'+t('noLevel')+'</em>')+'</b><p>'+t('doneOf',{a:c[0],b:c[1]})+' · <b>'+w+'%</b></p></div>'+chips+
    '<a class="lk nx" href="#/lessons">'+next+' →</a></div>';
}

